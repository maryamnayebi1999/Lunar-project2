export const VALID_SLICE_KEYS = ['core', 'planning', 'life', 'knowledge', 'planner', 'settings'] as const
export type ValidSliceKey = (typeof VALID_SLICE_KEYS)[number]

export const MAX_SLICE_BYTES = 900_000
export const MAX_PAYLOAD_KEYS = 200
export const MAX_REV = 1_000_000_000
export const MAX_SCHEMA_VERSION = 50
export const DEVICE_ID_RE = /^[a-zA-Z0-9_-]+$/

export function sanitizeDeviceId(raw: string | null | undefined): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120)
  return cleaned && DEVICE_ID_RE.test(cleaned) ? cleaned : 'dev_lunar'
}

export function utf8ByteLength(str: string): number {
  return new TextEncoder().encode(str).length
}

export function clampSchemaVersion(v: number): number {
  const n = Math.trunc(Number(v) || 1)
  return Math.min(MAX_SCHEMA_VERSION, Math.max(1, n))
}

export function nextSliceRev(existingRev?: unknown, localRev?: number): number {
  const a = typeof existingRev === 'number' && Number.isFinite(existingRev) ? Math.trunc(existingRev) : 0
  const b = typeof localRev === 'number' && Number.isFinite(localRev) ? Math.trunc(localRev) : 0
  const next = Math.max(a, b, 0) + 1
  return Math.min(MAX_REV, Math.max(1, next))
}

export interface ProfileInput {
  uid: string
  email?: string | null
  displayName?: string | null
  photoURL?: string | null
  schemaVersion: number
  lastDevice?: string | null
}

export function buildUserProfileCreate<T>(input: ProfileInput, timestampToken: T) {
  return {
    ownerId: input.uid,
    email: String(input.email || '').slice(0, 254),
    displayName: String(input.displayName || 'کاربر ماه').slice(0, 120),
    photoURL: String(input.photoURL || '').slice(0, 1000),
    schemaVersion: clampSchemaVersion(input.schemaVersion),
    lastDevice: String(input.lastDevice || 'web').slice(0, 120),
    createdAt: timestampToken,
    updatedAt: timestampToken,
  }
}

export function buildUserProfileUpdate<T>(input: Omit<ProfileInput, 'uid'>, timestampToken: T) {
  return {
    email: String(input.email || '').slice(0, 254),
    displayName: String(input.displayName || 'کاربر ماه').slice(0, 120),
    photoURL: String(input.photoURL || '').slice(0, 1000),
    schemaVersion: clampSchemaVersion(input.schemaVersion),
    lastDevice: String(input.lastDevice || 'web').slice(0, 120),
    updatedAt: timestampToken,
  }
}

export interface SliceInput {
  uid: string
  sliceKey: ValidSliceKey
  payload: Record<string, any>
  rev: number
  deviceId: string
}

export function buildSliceCreate<T>(input: SliceInput, timestampToken: T) {
  return {
    ownerId: input.uid,
    sliceKey: input.sliceKey,
    payload: input.payload,
    rev: nextSliceRev(input.rev - 1, 0),
    deviceId: sanitizeDeviceId(input.deviceId),
    updatedAt: timestampToken,
  }
}

export function buildSliceUpdate<T>(input: Pick<SliceInput, 'payload' | 'rev' | 'deviceId'>, timestampToken: T) {
  return {
    payload: input.payload,
    rev: nextSliceRev(input.rev - 1, 0),
    deviceId: sanitizeDeviceId(input.deviceId),
    updatedAt: timestampToken,
  }
}

export function describeAuthError(code: string, hostname = ''): { silent: boolean; message: string } {
  switch (code) {
    case 'auth/popup-closed-by-user':
      return { silent: true, message: '' }
    case 'auth/cancelled-popup-request':
      return { silent: true, message: '' }
    case 'auth/unauthorized-domain':
      return {
        silent: false,
        message: hostname
          ? `دامنهٔ «${hostname}» در فهرست دامنه‌های مجاز Firebase نیست.`
          : 'دامنهٔ فعلی در تنظیمات Firebase مجاز نیست.',
      }
    case 'auth/popup-blocked':
      return {
        silent: false,
        message: 'مرورگر پنجرهٔ ورود گوگل را مسدود کرد. اجازهٔ Pop-up را برای این صفحه فعال کن و دوباره بزن.',
      }
    case 'auth/operation-not-allowed':
      return {
        silent: false,
        message: 'ورود با حساب گوگل در تنظیمات Firebase فعال نشده است.',
      }
    case 'auth/network-request-failed':
      return {
        silent: false,
        message: 'ارتباط شبکه با سرویس ورود گوگل برقرار نشد. اینترنت یا اتصال را بررسی کن.',
      }
    case 'auth/web-storage-unsupported':
      return {
        silent: false,
        message: 'مرورگر اجازهٔ دسترسی به حافظهٔ ورود را نمی‌دهد (حالت ناشناس یا محدودیت کوکی).',
      }
    case 'auth/invalid-api-key':
      return {
        silent: false,
        message: 'کلید تنظیمات Firebase معتبر نیست.',
      }
    case 'auth/too-many-requests':
      return {
        silent: false,
        message: 'تعداد تلاش‌های ورود زیاد بوده است. چند دقیقه بعد دوباره تلاش کن.',
      }
    default:
      return {
        silent: false,
        message: code
          ? `ورود با حساب گوگل انجام نشد (${code}).`
          : 'ورود با حساب گوگل انجام نشد.',
      }
  }
}

export function describeFirestoreError(err: unknown, fallback = 'ذخیره در فضای ابری با خطا مواجه شد.'): string {
  const raw = err instanceof Error ? err.message : String(err || '')
  const code = typeof (err as any)?.code === 'string' ? (err as any).code : ''
  const lower = `${code} ${raw}`.toLowerCase()

  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'دسترسی ذخیره در فضای ابری رد شد (تأیید ایمیل یا ساختار داده بررسی شود).'
  }
  if (lower.includes('unauthenticated')) {
    return 'نشست حساب گوگل منقضی شده است. دوباره وارد حساب شو.'
  }
  if (lower.includes('offline') || lower.includes('unavailable') || lower.includes('network')) {
    return 'اتصال اینترنت برقرار نیست؛ تغییرات پس از اتصال همگام می‌شوند.'
  }
  if (lower.includes('resource-exhausted') || lower.includes('quota')) {
    return 'سهمیهٔ موقت فضای ابری پر شده است. کمی بعد دوباره تلاش کن.'
  }
  if (lower.includes('exceeds the maximum allowed size') || lower.includes('invalid argument')) {
    return 'ساختار یا حجم یکی از بخش‌ها برای ذخیره در ابر مناسب نیست.'
  }
  return fallback
}

function mergeArrayByKey(
  localArr: any[],
  remoteArr: any[],
  keyOf: (item: any) => string | null
): any[] {
  const out: any[] = []
  const seen = new Set<string>()
  for (const item of localArr) {
    const k = keyOf(item)
    if (k !== null) {
      if (seen.has(k)) continue
      seen.add(k)
    }
    out.push(item)
  }
  for (const item of remoteArr) {
    const k = keyOf(item)
    if (k !== null) {
      if (seen.has(k)) continue
      seen.add(k)
    }
    out.push(item)
  }
  return out
}

function mergeRecord(localObj: Record<string, any>, remoteObj: Record<string, any>, depth = 0): Record<string, any> {
  if (depth > 3) return { ...remoteObj, ...localObj }
  const out: Record<string, any> = { ...remoteObj }
  for (const [k, v] of Object.entries(localObj)) {
    const rv = out[k]
    if (Array.isArray(v) && Array.isArray(rv)) {
      out[k] = mergeArrayByKey(v, rv, item => {
        if (item && typeof item === 'object' && 'id' in item) return `id:${String(item.id)}`
        if (typeof item === 'string' || typeof item === 'number') return `v:${String(item)}`
        return null
      })
    } else if (v && typeof v === 'object' && !Array.isArray(v) && rv && typeof rv === 'object' && !Array.isArray(rv)) {
      out[k] = mergeRecord(v, rv, depth + 1)
    } else {
      out[k] = v
    }
  }
  return out
}

/**
 * Merges a locally modified (offline) slice payload with the remote cloud payload,
 * preserving offline additions/edits on top of remote records instead of wiping them.
 */
export function mergeOfflineSlicePayload(
  localPayload: Record<string, any>,
  remotePayload: Record<string, any>
): Record<string, any> {
  return mergeRecord(localPayload || {}, remotePayload || {}, 0)
}

