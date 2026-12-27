import { useSyncExternalStore } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth'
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
import { auth, db, googleProvider, handleFirestoreError, OperationType, testConnection } from './firebase'
import { applyRemoteSlice, extractSlicePayload, get, onLocalStateChange, SLICE_KEYS, SliceKey } from './store'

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
function getDeviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY)
    if (!id) {
      id = `dev_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`
      localStorage.setItem(DEVICE_ID_KEY, id)
    }
    return id
  } catch {
    return `dev_mem_${Math.random().toString(36).slice(2, 10)}`
  }
}

const DEVICE_ID = typeof window !== 'undefined' ? getDeviceId() : 'server'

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
let currentUid: string | null = null
let dirtySlices = new Set<SliceKey>()
let flushTimer: any = null
let lastSentJson: Partial<Record<SliceKey, string>> = {}
let initialized = false

function userProfileRef(uid: string) {
  return doc(db, 'users', uid)
}

function sliceRef(uid: string, sliceKey: SliceKey) {
  return doc(db, 'users', uid, 'slices', sliceKey)
}

async function ensureUserProfile(user: User) {
  const ref = userProfileRef(user.uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, {
      ownerId: user.uid,
      email: user.email || '',
      displayName: (user.displayName || 'کاربر ماه').slice(0, 80),
      photoURL: (user.photoURL || '').slice(0, 400),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  } else {
    await updateDoc(ref, {
      displayName: (user.displayName || 'کاربر ماه').slice(0, 80),
      photoURL: (user.photoURL || '').slice(0, 400),
      updatedAt: serverTimestamp(),
    })
  }
}

async function pushSlice(uid: string, sliceKey: SliceKey, force = false): Promise<boolean> {
  const payload = extractSlicePayload(get(), sliceKey)
  const json = JSON.stringify(payload)
  // Firestore doc hard limit guard (keep comfortably under 950 KB)
  if (json.length > 900_000) {
    emit({ error: `حجم بخش ${sliceKey} زیاد است؛ خلاصه‌تر ذخیره می‌شود.` })
    return false
  }
  if (!force && lastSentJson[sliceKey] === json) return false

  const ref = sliceRef(uid, sliceKey)
  try {
    const existing = await getDoc(ref)
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        sliceKey,
        payload,
        deviceId: DEVICE_ID,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    } else {
      await updateDoc(ref, {
        payload,
        deviceId: DEVICE_ID,
        updatedAt: serverTimestamp(),
      })
    }
    lastSentJson[sliceKey] = json
    return true
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/slices/${sliceKey}`)
    throw err
  }
}

async function flushDirtySlices() {
  if (!currentUid || !dirtySlices.size) return
  const uid = currentUid
  const batch = Array.from(dirtySlices)
  dirtySlices.clear()
  emit({ status: 'syncing', error: null })
  try {
    for (const sk of batch) {
      await pushSlice(uid, sk, false)
    }
    emit({ status: 'synced', lastSyncedAt: new Date().toISOString(), error: null })
  } catch {
    emit({ status: 'error', error: 'همگام‌سازی ناموفق بود. هنگام اتصال دوباره تلاش می‌شود.' })
  }
}

function schedulePush(slices: SliceKey[]) {
  if (!currentUid) return
  for (const sk of slices) dirtySlices.add(sk)
  clearTimeout(flushTimer)
  flushTimer = setTimeout(() => {
    flushDirtySlices().catch(() => {})
  }, 1600)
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
        if (!data || data.deviceId === DEVICE_ID) return
        const sk = data.sliceKey as SliceKey
        if (!SLICE_KEYS.includes(sk)) return
        if (data.payload && typeof data.payload === 'object') {
          lastSentJson[sk] = JSON.stringify(data.payload)
          applyRemoteSlice(sk, data.payload)
          appliedAny = true
        }
      })
      if (appliedAny) {
        emit({ status: 'synced', lastSyncedAt: new Date().toISOString(), error: null })
      }
    },
    err => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/slices`)
      emit({ status: 'error', error: 'اتصال همگام‌سازی لحظه‌ای قطع شد.' })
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
    await ensureUserProfile(user)
    const q = query(collection(db, 'users', user.uid, 'slices'), where('ownerId', '==', user.uid), limit(20))
    const snap = await getDocs(q)
    if (snap.empty) {
      // First device upload: push all local slices
      for (const sk of SLICE_KEYS) {
        await pushSlice(user.uid, sk, true)
      }
      emit({ status: 'synced', lastSyncedAt: new Date().toISOString(), remoteSliceCount: SLICE_KEYS.length })
    } else {
      // Existing cloud account: pull all slices first
      snap.forEach(d => {
        const data = d.data()
        const sk = data.sliceKey as SliceKey
        if (SLICE_KEYS.includes(sk) && data.payload && typeof data.payload === 'object') {
          lastSentJson[sk] = JSON.stringify(data.payload)
          applyRemoteSlice(sk, data.payload)
        }
      })
      emit({ status: 'synced', lastSyncedAt: new Date().toISOString(), remoteSliceCount: snap.size })
    }
    attachRealtime(user.uid)
  } catch (err: any) {
    emit({
      status: 'error',
      error: err?.message?.includes('permission') ? 'دسترسی پایگاه‌داده تأیید نشد.' : 'خطا در اتصال اولیه به ابر.',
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

  onAuthStateChanged(auth, user => {
    emit({ authReady: true })
    if (user) {
      bootstrapUserSync(user).catch(() => {})
    } else {
      currentUid = null
      lastSentJson = {}
      dirtySlices.clear()
      clearTimeout(flushTimer)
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
    await signInWithPopup(auth, googleProvider)
  } catch (err: any) {
    const code = err?.code || ''
    if (code === 'auth/popup-closed-by-user') {
      emit({ status: currentUid ? 'synced' : 'signed-out', error: null })
      return
    }
    emit({
      status: 'error',
      error: code === 'auth/unauthorized-domain' ? 'دامنهٔ فعلی در تنظیمات Firebase مجاز نیست.' : 'ورود با حساب گوگل انجام نشد.',
    })
  }
}

export async function signOutCloud() {
  clearTimeout(flushTimer)
  if (unsubSnapshot) {
    unsubSnapshot()
    unsubSnapshot = null
  }
  await signOut(auth)
}

export async function pushCloudNow() {
  if (!currentUid) return
  emit({ status: 'syncing', error: null })
  try {
    await ensureUserProfile(auth.currentUser!)
    for (const sk of SLICE_KEYS) {
      await pushSlice(currentUid, sk, true)
    }
    emit({ status: 'synced', lastSyncedAt: new Date().toISOString(), error: null })
  } catch {
    emit({ status: 'error', error: 'ذخیره در ابر با خطا مواجه شد.' })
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
        lastSentJson[sk] = JSON.stringify(data.payload)
        applyRemoteSlice(sk, data.payload)
        count++
      }
    })
    emit({ status: 'synced', lastSyncedAt: new Date().toISOString(), remoteSliceCount: count, error: null })
  } catch {
    emit({ status: 'error', error: 'بازیابی از ابر انجام نشد.' })
  }
}

export function disposeCloudSync() {
  unsubSnapshot?.()
  unsubLocal?.()
  clearTimeout(flushTimer)
}
