import { useSyncExternalStore } from 'react'
import {
  browserPopupRedirectResolver,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  logFirestoreError,
  OperationType,
  testConnection,
} from './firebase'
import {
  applyRemoteSlice,
  extractSlicePayload,
  get,
  onLocalStateChange,
  SLICE_KEYS,
  SliceKey,
  VERSION,
} from './store'
import {
  buildSliceCreate,
  buildSliceUpdate,
  buildUserProfileCreate,
  buildUserProfileUpdate,
  describeAuthError,
  describeFirestoreError,
  MAX_PAYLOAD_KEYS,
  MAX_SLICE_BYTES,
  mergeOfflineSlicePayload,
  nextSliceRev,
  sanitizeDeviceId,
  utf8ByteLength,
} from './cloudSyncHelpers'

export type SyncStatus = 'idle' | 'auth-loading' | 'signed-out' | 'syncing' | 'synced' | 'error'

export interface CloudSyncState {
  authReady: boolean
  user: {
    uid: string
    email: string
    displayName: string
    photoURL: string
  } | null
  status: SyncStatus
  lastSyncedAt: string | null
  error: string | null
  remoteSliceCount: number
}

const DEVICE_ID_KEY = 'lunar:device-id'
const DIRTY_QUEUE_KEY = 'lunar:dirty-slices'
const SYNCED_HASH_KEY = 'lunar:synced-hashes'

function getDeviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY)
    if (!id) {
      id = `dev_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`
      localStorage.setItem(DEVICE_ID_KEY, id)
    }
    return sanitizeDeviceId(id)
  } catch {
    return sanitizeDeviceId(`dev_mem_${Math.random().toString(36).slice(2, 10)}`)
  }
}

function loadDirtyQueue(): Set<SliceKey> {
  try {
    const raw = localStorage.getItem(DIRTY_QUEUE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((k): k is SliceKey => SLICE_KEYS.includes(k)))
  } catch {
    return new Set()
  }
}

function saveDirtyQueue(set: Set<SliceKey>) {
  try {
    if (set.size === 0) {
      localStorage.removeItem(DIRTY_QUEUE_KEY)
    } else {
      localStorage.setItem(DIRTY_QUEUE_KEY, JSON.stringify(Array.from(set)))
    }
  } catch {}
}

function loadSyncedHashes(uid: string): Partial<Record<SliceKey, string>> {
  try {
    const raw = localStorage.getItem(`${SYNCED_HASH_KEY}:${uid}`)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function saveSyncedHash(uid: string, sk: SliceKey, json: string) {
  try {
    const cur = loadSyncedHashes(uid)
    cur[sk] = String(json.length) + ':' + json.slice(0, 64) + ':' + json.slice(-64)
    localStorage.setItem(`${SYNCED_HASH_KEY}:${uid}`, JSON.stringify(cur))
  } catch {}
}

function hashOf(json: string): string {
  return String(json.length) + ':' + json.slice(0, 64) + ':' + json.slice(-64)
}

function getDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'web'
  const ua = navigator.userAgent || ''
  if (/iPad|Tablet/i.test(ua)) return 'tablet'
  if (/iPhone|Android|Mobile/i.test(ua)) return 'mobile'
  return 'desktop'
}

const DEVICE_ID = typeof window !== 'undefined' ? getDeviceId() : 'server'
const DEVICE_LABEL = getDeviceLabel()

let cloudState: CloudSyncState = {
  authReady: false,
  user: null,
  status: 'auth-loading',
  lastSyncedAt: null,
  error: null,
  remoteSliceCount: 0,
}

const listeners = new Set<() => void>()
function emit(patch: Partial<CloudSyncState>) {
  cloudState = { ...cloudState, ...patch }
  listeners.forEach(fn => fn())
}

export function useCloudSync(): CloudSyncState {
  return useSyncExternalStore(
    cb => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => cloudState
  )
}

let unsubSnapshot: (() => void) | null = null
let unsubLocal: (() => void) | null = null
let onlineHandler: (() => void) | null = null
let currentUid: string | null = null
let profileEnsuredUid: string | null = null
let dirtySlices = typeof window !== 'undefined' ? loadDirtyQueue() : new Set<SliceKey>()
let flushTimer: ReturnType<typeof setTimeout> | null = null
let authTimeout: ReturnType<typeof setTimeout> | null = null
let lastSentJson: Partial<Record<SliceKey, string>> = {}
let sliceRevs: Partial<Record<SliceKey, number>> = {}
let initialized = false

function userProfileRef(uid: string) {
  return doc(db, 'users', uid)
}

function sliceRef(uid: string, sliceKey: SliceKey) {
  return doc(db, 'users', uid, 'slices', sliceKey)
}

async function ensureUserProfile(user: User, force = false) {
  if (!force && profileEnsuredUid === user.uid) return
  const ref = userProfileRef(user.uid)
  const path = `users/${user.uid}`
  try {
    const snap = await getDoc(ref)
    if (!snap.exists()) {
      await setDoc(
        ref,
        buildUserProfileCreate(
          {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            schemaVersion: VERSION,
            lastDevice: DEVICE_LABEL,
          },
          serverTimestamp()
        )
      )
    } else {
      await updateDoc(
        ref,
        buildUserProfileUpdate(
          {
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            schemaVersion: VERSION,
            lastDevice: DEVICE_LABEL,
          },
          serverTimestamp()
        )
      )
    }
    profileEnsuredUid = user.uid
  } catch (err) {
    profileEnsuredUid = null
    handleFirestoreError(err, OperationType.WRITE, path)
  }
}

async function pushSlice(uid: string, sliceKey: SliceKey, force = false): Promise<boolean> {
  const user = auth.currentUser
  if (user && user.uid === uid && profileEnsuredUid !== uid) {
    await ensureUserProfile(user)
  }

  const payload = extractSlicePayload(get(), sliceKey)
  if (Object.keys(payload).length > MAX_PAYLOAD_KEYS) {
    emit({ error: `تعداد کلیدهای بخش ${sliceKey} بیش از حد مجاز است.` })
    return false
  }
  const json = JSON.stringify(payload)
  if (utf8ByteLength(json) > MAX_SLICE_BYTES) {
    emit({ error: `حجم بخش ${sliceKey} برای فضای ابری بیش از حد مجاز است.` })
    return false
  }
  if (!force && lastSentJson[sliceKey] === json) {
    dirtySlices.delete(sliceKey)
    saveDirtyQueue(dirtySlices)
    return false
  }

  const ref = sliceRef(uid, sliceKey)
  const path = `users/${uid}/slices/${sliceKey}`
  try {
    const existing = await getDoc(ref)
    if (!existing.exists()) {
      const rev = nextSliceRev(0, sliceRevs[sliceKey])
      await setDoc(
        ref,
        buildSliceCreate(
          { uid, sliceKey, payload, rev, deviceId: DEVICE_ID },
          serverTimestamp()
        )
      )
      sliceRevs[sliceKey] = rev
    } else {
      const existingData = existing.data()
      const rev = nextSliceRev(existingData?.rev, sliceRevs[sliceKey])
      await updateDoc(
        ref,
        buildSliceUpdate({ payload, rev, deviceId: DEVICE_ID }, serverTimestamp())
      )
      sliceRevs[sliceKey] = rev
    }
    lastSentJson[sliceKey] = json
    saveSyncedHash(uid, sliceKey, json)
    dirtySlices.delete(sliceKey)
    saveDirtyQueue(dirtySlices)
    return true
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path)
  }
}

async function flushDirtySlices() {
  if (!currentUid || !dirtySlices.size) return
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    emit({ status: 'error', error: 'اتصال اینترنت برقرار نیست؛ تغییرات پس از اتصال همگام می‌شوند.' })
    return
  }
  const uid = currentUid
  const batch = Array.from(dirtySlices)
  emit({ status: 'syncing', error: null })
  try {
    for (const sk of batch) {
      await pushSlice(uid, sk, false)
    }
    emit({ status: 'synced', lastSyncedAt: new Date().toISOString(), error: null })
  } catch (err) {
    // Keep dirtySlices intact so queued offline edits retry automatically when online
    emit({ status: 'error', error: describeFirestoreError(err, 'همگام‌سازی ناموفق بود. هنگام اتصال دوباره تلاش می‌شود.') })
  }
}

function schedulePush(slices: SliceKey[]) {
  for (const sk of slices) dirtySlices.add(sk)
  saveDirtyQueue(dirtySlices)
  if (!currentUid) return
  if (flushTimer) clearTimeout(flushTimer)
  flushTimer = setTimeout(() => {
    flushDirtySlices().catch(() => {})
  }, 1400)
}

function attachRealtime(uid: string) {
  if (unsubSnapshot) {
    unsubSnapshot()
    unsubSnapshot = null
  }
  const q = query(collection(db, 'users', uid, 'slices'), where('ownerId', '==', uid), limit(20))
  unsubSnapshot = onSnapshot(
    q,
    snapshot => {
      emit({ remoteSliceCount: snapshot.size })
      if (snapshot.metadata.hasPendingWrites) return
      let appliedAny = false
      snapshot.docChanges().forEach(change => {
        if (change.type !== 'added' && change.type !== 'modified') return
        const data = change.doc.data()
        const sk = data?.sliceKey as SliceKey
        if (SLICE_KEYS.includes(sk) && typeof data?.rev === 'number') {
          sliceRevs[sk] = Math.max(sliceRevs[sk] || 0, Math.trunc(data.rev))
        }
        if (!data || data.deviceId === DEVICE_ID) return
        if (!SLICE_KEYS.includes(sk)) return
        // Never overwrite slices that have unpushed offline local edits
        if (dirtySlices.has(sk)) return
        if (data.payload && typeof data.payload === 'object') {
          const json = JSON.stringify(data.payload)
          lastSentJson[sk] = json
          saveSyncedHash(uid, sk, json)
          applyRemoteSlice(sk, data.payload)
          appliedAny = true
        }
      })
      if (appliedAny) {
        emit({ status: 'synced', lastSyncedAt: new Date().toISOString(), error: null })
      }
    },
    err => {
      logFirestoreError(err, OperationType.LIST, `users/${uid}/slices`)
      emit({ status: 'error', error: describeFirestoreError(err, 'اتصال همگام‌سازی لحظه‌ای قطع شد.') })
    }
  )
}

async function bootstrapUserSync(user: User) {
  currentUid = user.uid
  emit({
    user: {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'کاربر ماه',
      photoURL: user.photoURL || '',
    },
    status: 'syncing',
    error: null,
  })
  try {
    await ensureUserProfile(user, true)
    const q = query(collection(db, 'users', user.uid, 'slices'), where('ownerId', '==', user.uid), limit(20))
    const snap = await getDocs(q)
    const syncedHashes = loadSyncedHashes(user.uid)

    if (snap.empty) {
      for (const sk of SLICE_KEYS) {
        await pushSlice(user.uid, sk, true)
      }
      emit({
        status: 'synced',
        lastSyncedAt: new Date().toISOString(),
        remoteSliceCount: SLICE_KEYS.length,
        error: null,
      })
    } else {
      const present = new Set<SliceKey>()
      const slicesToPush: SliceKey[] = []

      snap.forEach(d => {
        const data = d.data()
        const sk = data.sliceKey as SliceKey
        if (!SLICE_KEYS.includes(sk)) return
        present.add(sk)
        if (typeof data.rev === 'number') {
          sliceRevs[sk] = Math.max(sliceRevs[sk] || 0, Math.trunc(data.rev))
        }
        if (!data.payload || typeof data.payload !== 'object') return

        const localPayload = extractSlicePayload(get(), sk)
        const localJson = JSON.stringify(localPayload)
        const remoteJson = JSON.stringify(data.payload)
        const lastKnownHash = syncedHashes[sk]
        const remoteHash = hashOf(remoteJson)
        const localModified =
          dirtySlices.has(sk) || (lastKnownHash ? hashOf(localJson) !== lastKnownHash : localJson !== remoteJson)

        if (localModified && localJson !== remoteJson) {
          if (lastKnownHash && lastKnownHash === remoteHash) {
            // Only this device changed while offline (remote is unchanged): keep local additions & deletions intact
            slicesToPush.push(sk)
          } else {
            // Concurrent edits or first merge: combine local offline data with remote data without losing entries
            const merged = mergeOfflineSlicePayload(localPayload, data.payload)
            applyRemoteSlice(sk, merged)
            slicesToPush.push(sk)
          }
        } else {
          lastSentJson[sk] = remoteJson
          saveSyncedHash(user.uid, sk, remoteJson)
          applyRemoteSlice(sk, data.payload)
        }
      })

      for (const sk of slicesToPush) {
        await pushSlice(user.uid, sk, true)
      }

      // Upload any slices that don't exist in Firestore yet
      for (const sk of SLICE_KEYS) {
        if (!present.has(sk)) {
          await pushSlice(user.uid, sk, true)
          present.add(sk)
        }
      }

      emit({
        status: 'synced',
        lastSyncedAt: new Date().toISOString(),
        remoteSliceCount: present.size,
        error: null,
      })
    }
    attachRealtime(user.uid)
  } catch (err) {
    emit({
      status: 'error',
      error: describeFirestoreError(err, 'خطا در اتصال اولیه به فضای ابری.'),
    })
  }
}

export function initCloudSync() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  testConnection().catch(() => {})

  unsubLocal = onLocalStateChange(dirty => {
    schedulePush(dirty)
  })

  onlineHandler = () => {
    if (!currentUid) return
    if (dirtySlices.size > 0) {
      flushDirtySlices().catch(() => {})
    } else if (auth.currentUser) {
      bootstrapUserSync(auth.currentUser).catch(() => {})
    }
  }
  window.addEventListener('online', onlineHandler)

  // Unlock sign-in UI if Firebase Auth takes unusually long on restricted networks
  authTimeout = setTimeout(() => {
    if (!cloudState.authReady) {
      emit({ authReady: true, status: 'signed-out' })
    }
  }, 4000)

  onAuthStateChanged(auth, user => {
    if (authTimeout) {
      clearTimeout(authTimeout)
      authTimeout = null
    }
    emit({ authReady: true })
    if (user) {
      bootstrapUserSync(user).catch(() => {})
    } else {
      currentUid = null
      profileEnsuredUid = null
      lastSentJson = {}
      sliceRevs = {}
      // Keep dirtySlices queued in localStorage so edits made before signing in/reconnecting aren't lost
      if (flushTimer) {
        clearTimeout(flushTimer)
        flushTimer = null
      }
      if (unsubSnapshot) {
        unsubSnapshot()
        unsubSnapshot = null
      }
      emit({
        user: null,
        status: 'signed-out',
        error: null,
        remoteSliceCount: 0,
      })
    }
  })
}

export async function signInWithGoogle() {
  emit({ status: 'syncing', error: null })
  try {
    await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver)
  } catch (err: any) {
    const code = String(err?.code || '')
    console.error('Google Sign-In Error:', code, err?.message || err)
    const info = describeAuthError(code, typeof window !== 'undefined' ? window.location.hostname : '')
    if (info.silent) {
      emit({ status: currentUid ? 'synced' : 'signed-out', error: null })
      return
    }
    emit({ status: 'error', error: info.message })
  }
}

export async function signOutCloud() {
  if (flushTimer) {
    clearTimeout(flushTimer)
    flushTimer = null
  }
  if (unsubSnapshot) {
    unsubSnapshot()
    unsubSnapshot = null
  }
  currentUid = null
  profileEnsuredUid = null
  lastSentJson = {}
  sliceRevs = {}
  await signOut(auth)
}

export async function pushCloudNow() {
  const user = auth.currentUser
  if (!user || !currentUid) {
    emit({ status: 'signed-out', error: 'ابتدا با حساب گوگل وارد شو.' })
    return
  }
  emit({ status: 'syncing', error: null })
  try {
    await ensureUserProfile(user, true)
    for (const sk of SLICE_KEYS) {
      await pushSlice(currentUid, sk, true)
    }
    emit({
      status: 'synced',
      lastSyncedAt: new Date().toISOString(),
      remoteSliceCount: SLICE_KEYS.length,
      error: null,
    })
  } catch (err) {
    emit({ status: 'error', error: describeFirestoreError(err, 'ذخیره در فضای ابری با خطا مواجه شد.') })
  }
}

export async function pullCloudNow() {
  if (!currentUid) return
  emit({ status: 'syncing', error: null })
  try {
    const q = query(collection(db, 'users', currentUid, 'slices'), where('ownerId', '==', currentUid), limit(20))
    const snap = await getDocs(q)
    let count = 0
    snap.forEach(d => {
      const data = d.data()
      const sk = data.sliceKey as SliceKey
      if (SLICE_KEYS.includes(sk) && data.payload && typeof data.payload === 'object') {
        if (typeof data.rev === 'number') {
          sliceRevs[sk] = Math.max(sliceRevs[sk] || 0, Math.trunc(data.rev))
        }
        const json = JSON.stringify(data.payload)
        lastSentJson[sk] = json
        saveSyncedHash(currentUid!, sk, json)
        applyRemoteSlice(sk, data.payload)
        dirtySlices.delete(sk)
        count++
      }
    })
    saveDirtyQueue(dirtySlices)
    emit({ status: 'synced', lastSyncedAt: new Date().toISOString(), remoteSliceCount: count, error: null })
  } catch (err) {
    emit({ status: 'error', error: describeFirestoreError(err, 'بازیابی از فضای ابری انجام نشد.') })
  }
}

export function disposeCloudSync() {
  unsubSnapshot?.()
  unsubLocal?.()
  if (onlineHandler && typeof window !== 'undefined') {
    window.removeEventListener('online', onlineHandler)
  }
  if (flushTimer) clearTimeout(flushTimer)
  if (authTimeout) clearTimeout(authTimeout)
}
