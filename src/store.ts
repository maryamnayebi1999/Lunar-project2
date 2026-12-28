import { useSyncExternalStore } from 'react'
import { todayIso, addDays } from './jalali'
import { ROYA_PROFILE_DEFAULT } from './profile'
import { DEFAULT_PLANNER_WIDGETS } from './plannerDefaults'
import { CAT_LIST } from './parse'
import { normalizeFinCats, normalizeInstallments } from './financeHelpers'

export const KEY = 'lunar:state'
export const VERSION = 5
export type S = any

export type SliceKey = 'core' | 'planning' | 'life' | 'knowledge' | 'planner' | 'settings'
export const SLICE_KEYS: SliceKey[] = ['core', 'planning', 'life', 'knowledge', 'planner', 'settings']

const SLICE_FIELDS: Record<SliceKey, string[]> = {
  core: ['v', 'xp', 'coins', 'streak', 'best', 'lastDay', 'ach', 'owned', 'frame', 'pet', 'claimed', 'countdown', 'city', 'seen', 'quick'],
  planning: ['tasks', 'events', 'goals', 'focus', 'reviews', 'shop', 'meals'],
  life: ['journal', 'notes', 'stickers', 'habits', 'health', 'water', 'meds', 'cycle', 'skin', 'routine', 'routineDone', 'products'],
  knowledge: ['books', 'shows', 'follows', 'yearGoal', 'fin', 'finCats', 'budgets', 'installments', 'savings', 'roya'],
  planner: ['planner'],
  settings: ['settings', 'hotPos', 'objPos'],
}

export function sliceOfField(field: string): SliceKey | null {
  for (const k of SLICE_KEYS) {
    if (SLICE_FIELDS[k].includes(field)) return k
  }
  return null
}

function stripUndefined(val: any): any {
  if (val === undefined) return null
  if (typeof val === 'number') return Number.isFinite(val) ? val : null
  if (val === null || typeof val !== 'object') return val
  if (Array.isArray(val)) return val.map(item => (item === undefined ? null : stripUndefined(item)))
  const out: Record<string, any> = {}
  for (const [k, v] of Object.entries(val)) {
    if (v === undefined) continue
    out[k] = stripUndefined(v)
  }
  return out
}

export function extractSlicePayload(s: S, sliceKey: SliceKey): Record<string, any> {
  const payload: Record<string, any> = {}
  for (const f of SLICE_FIELDS[sliceKey]) {
    if (s[f] !== undefined) {
      payload[f] = stripUndefined(s[f])
    }
  }
  // Never sync local-only secret keys or huge raw image blobs to Firestore
  if (sliceKey === 'settings' && payload.settings) {
    payload.settings = { ...payload.settings }
  }
  return payload
}

const ROYA_DEFAULT_PRODUCTS = [
  { id: 101, name: 'گلایکولیک اسید ویتالیر (Vitalayer)', exp: '', note: 'سفارش لایه‌بردار شیمیایی شبانه' },
  { id: 102, name: 'سرم نیاسینامید + زینک (موجود)', exp: '', note: 'کنترل چربی و منافذ (غیر از The Ordinary)' },
  { id: 103, name: 'سرم هیالورونیک اسید', exp: '', note: 'آبرسانی ملایم' },
  { id: 104, name: 'اسپری سالیسیلیک اسید + آزلائیک اسید', exp: '', note: 'ضدکومدون و التهاب' },
  { id: 105, name: 'رتینول', exp: '', note: 'پروتکل شب با احتیاط' },
  { id: 106, name: 'آداپالن (Adapalene)', exp: '', note: 'شب‌های غیرتداخلی' },
  { id: 107, name: 'ترانگزامیک اسید', exp: '', note: 'لک و PIH' },
  { id: 108, name: 'مرطوب‌کننده Medicube PDRN', exp: '', note: 'ترمیم سد پوستی' },
  { id: 109, name: 'ضدآفتاب Beauty of Joseon', exp: '', note: 'محافظت روزانه صبح' },
  { id: 110, name: 'کرم اوره (Urea Moisturizer)', exp: '', note: 'نرم‌کننده نواحی خشک' },
  { id: 111, name: 'میسلار واتر سبوما (Sebuma)', exp: '', note: 'پاک‌سازی ملایم پوست چرب' },
]

const ROYA_DEFAULT_GOALS = () => [
  {
    id: 201,
    title: 'دریافت پوزیشن دکتری فول‌فاند علوم زیست‌پزشکی (تا ۲۰۲۸)',
    cat: 'مهاجرت و زبان',
    status: 'current',
    deadline: '2028-03-01',
    steps: [
      { t: 'جمع‌بندی رزومه آکادمیک و خروجی پایان‌نامه سرطان پوست', done: false },
      { t: 'رسیدن به هدف IELTS Academic / OET Medicine', done: false },
      { t: 'مکاتبه هدفمند با اساتید اروپا، سوئیس، کانادا و استرالیا', done: false },
    ],
  },
  {
    id: 202,
    title: 'استخراج حداکثری ارزش و مقاله از پایان‌نامه سرطان پوست',
    cat: 'پژوهش',
    status: 'current',
    deadline: '',
    steps: [
      { t: 'مرور نسخهٔ انگلیسی و جداول SPSS پایان‌نامه', done: false },
      { t: 'تدوین نسخهٔ قابل ارسال مقاله پیش از شروع پژوهش تازه', done: false },
    ],
  },
  {
    id: 203,
    title: 'ساخت کتابخانه آموزش تزریق زیبایی و مهارت پیشرفته',
    cat: 'زیبایی',
    status: 'current',
    deadline: '',
    steps: [
      { t: 'تسلط بر آناتومی عروقی صورت و MD Codes', done: false },
      { t: 'تدوین پروتکل مدیریت عوارض و اسکریپت مشاوره بیمار', done: false },
    ],
  },
  {
    id: 204,
    title: 'مسیر تندرستی و کاهش وزن پایدار (۸۰ ← ۶۶ کیلو)',
    cat: 'سلامت و ورزش',
    status: 'current',
    deadline: '',
    steps: [
      { t: 'پخت ناهار خانگی متعادل حدود ۹ صبح و نوشیدن ۸ لیوان آب', done: false },
      { t: 'یوگا، کشش یا تمرین قدرتی خانگی ۳ تا ۴ بار در هفته', done: false },
    ],
  },
]

const ROYA_DEFAULT_HABITS = [
  { id: 301, title: 'پروژه ۱۸۰ · مرور و ثبت شبانه', emoji: '🌙', log: {} },
  { id: 302, title: 'زبان انگلیسی (IELTS/OET) یا اسپانیایی', emoji: '🗣️', log: {} },
  { id: 303, title: 'یوگا / حرکت بدنی ملایم', emoji: '🧘‍♀️', log: {} },
  { id: 304, title: 'روتین پوستی صبح + ضدآفتاب', emoji: '🧴', log: {} },
]

export const defaults = (): S => ({
  v: VERSION,
  xp: 0,
  coins: 0,
  streak: 0,
  best: 0,
  lastDay: '',
  tasks: [],
  journal: {},
  notes: [],
  stickers: [],
  habits: ROYA_DEFAULT_HABITS,
  health: {},
  water: {},
  goals: ROYA_DEFAULT_GOALS(),
  books: [],
  shows: [],
  products: ROYA_DEFAULT_PRODUCTS,
  routine: {
    am: ['🫧 میسلار سبوما / شست‌وشوی ملایم', '💧 سرم نیاسینامید + زینک', '💧 سرم هیالورونیک اسید', '🧈 مرطوب‌کننده Medicube PDRN', '☀️ ضدآفتاب Beauty of Joseon'],
    pm: ['🫧 پاک‌سازی کامل صورت', '✨ اسپری سالیسیلیک + آزلائیک (شب‌های متناوب)', '🌙 رتینول / آداپالن / گلایکولیک (یک اکتیو در شب)', '🧈 مرطوب‌کننده ترمیمی PDRN'],
  },
  routineDone: {},
  skin: {},
  gallery: [],
  fin: [],
  finCats: [...CAT_LIST],
  budgets: {},
  installments: [],
  shop: [],
  meals: {},
  meds: [],
  cycle: { starts: [], len: 28, symptoms: {} },
  focus: [],
  pet: { name: 'ماهک', fed: 0 },
  ach: [],
  owned: ['frame0'],
  frame: 'frame0',
  follows: [],
  yearGoal: 12,
  quick: '',
  roomImg: '',
  hotPos: {},
  seen: false,
  ai: { preset: 'openai', url: 'https://api.openai.com/v1/chat/completions', key: '', model: 'gpt-4o-mini' },
  savings: [],
  lock: null,
  events: [],
  claimed: {},
  reviews: {},
  objPos: {},
  countdown: { title: 'دکتری فول‌فاند ۲۰۲۸', date: '2028-03-01' },
  city: 'tehran',
  roya: ROYA_PROFILE_DEFAULT(),
  planner: DEFAULT_PLANNER_WIDGETS(),
  settings: {
    blur: 24,
    fs: 15,
    layout: 'glass',
    sceneMode: 'lunar',
    theme: 'purple',
    mode: 'dark',
    sound: true,
    reduce: false,
    lang: 'fa',
    homeTab: 'today',
    shortcuts: ['tasks', 'journal', 'medical', 'moon'],
    widgets: [
      { id: 'sky', on: true, wide: true },
      { id: 'weather', on: true, wide: false },
      { id: 'today', on: true, wide: false },
      { id: 'water', on: true, wide: false },
      { id: 'waterCup', on: true, wide: false },
      { id: 'sleepArc', on: true, wide: false },
      { id: 'balance', on: true, wide: true },
      { id: 'yearBoard', on: true, wide: true },
      { id: 'mood', on: true, wide: false },
      { id: 'focus', on: true, wide: false },
      { id: 'habits', on: true, wide: false },
      { id: 'week', on: true, wide: true },
      { id: 'book', on: true, wide: false },
      { id: 'fin', on: true, wide: false },
      { id: 'count', on: true, wide: false },
      { id: 'quick', on: true, wide: true },
      { id: 'quote', on: true, wide: true },
      { id: 'events', on: true, wide: true },
      { id: 'player', on: true, wide: false },
    ],
  },
})

function mergeDeep(def: any, cur: any): any {
  if (Array.isArray(def)) return Array.isArray(cur) ? cur : def
  if (def && typeof def === 'object') {
    const out: any = { ...def, ...(cur && typeof cur === 'object' && !Array.isArray(cur) ? cur : {}) }
    for (const k of Object.keys(def)) {
      if (def[k] && typeof def[k] === 'object' && !Array.isArray(def[k])) {
        out[k] = mergeDeep(def[k], cur?.[k])
      } else if (Array.isArray(def[k]) && !Array.isArray(out[k])) {
        out[k] = def[k]
      }
    }
    return out
  }
  return cur !== undefined ? cur : def
}

export function migrate(o: any): S {
  const d = defaults()
  if (!o || typeof o !== 'object') return d
  const m: any = { ...d, ...o, settings: { ...d.settings, ...(o.settings || {}) } }
  for (const k of Object.keys(d)) {
    if (Array.isArray(d[k]) && !Array.isArray(m[k])) m[k] = d[k]
    else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && (typeof m[k] !== 'object' || Array.isArray(m[k]) || m[k] === null))
      m[k] = d[k]
  }
  const isLegacyV3 = !o.roya
  if (isLegacyV3) {
    if (!m.products?.length) m.products = ROYA_DEFAULT_PRODUCTS
    if (!m.goals?.length) m.goals = ROYA_DEFAULT_GOALS()
    if (!m.habits?.length) m.habits = ROYA_DEFAULT_HABITS
    if (!m.countdown?.title) m.countdown = d.countdown
  }
  m.roya = mergeDeep(d.roya, o.roya)
  m.planner = mergeDeep(d.planner, o.planner)
  m.finCats = o.finCats !== undefined ? normalizeFinCats(o.finCats) : [...CAT_LIST]
  m.installments = normalizeInstallments(o.installments)
  const ids = new Set((m.settings.widgets || []).map((x: any) => x.id))
  for (const w of d.settings.widgets) if (!ids.has(w.id)) m.settings.widgets.push(w)
  m.cycle = { ...d.cycle, ...m.cycle }
  m.v = VERSION
  return m
}

export let storageWarn = false
export let quota = 50 * 1024 * 1024
let used = 0,
  size = 0,
  timer: any = null

const DB = 'lunar-db',
  DB_VERSION = 2,
  ST = 'kv',
  ST_SLICES = 'slices'

const idb = (): Promise<IDBDatabase> =>
  new Promise((res, rej) => {
    const r = indexedDB.open(DB, DB_VERSION)
    r.onupgradeneeded = () => {
      const db = r.result
      if (!db.objectStoreNames.contains(ST)) db.createObjectStore(ST)
      if (!db.objectStoreNames.contains(ST_SLICES)) db.createObjectStore(ST_SLICES)
    }
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })

async function idbGet(store: string, k: string): Promise<any> {
  const db = await idb()
  return new Promise((res, rej) => {
    const q = db.transaction(store).objectStore(store).get(k)
    q.onsuccess = () => res(q.result)
    q.onerror = () => rej(q.error)
  })
}

async function idbSet(store: string, k: string, v: any) {
  const db = await idb()
  return new Promise<void>((res, rej) => {
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).put(v, k)
    tx.oncomplete = () => res()
    tx.onerror = () => rej(tx.error)
  })
}

async function refreshQuota() {
  try {
    const e = await navigator.storage.estimate()
    if (e.quota) quota = e.quota
    used = e.usage || 0
    storageWarn = used / quota > 0.85
    subs.forEach(f => f())
  } catch {}
}

let state: S = defaults()
const subs = new Set<() => void>()
const localChangeListeners = new Set<(dirty: SliceKey[]) => void>()

export function onLocalStateChange(cb: (dirty: SliceKey[]) => void): () => void {
  localChangeListeners.add(cb)
  return () => localChangeListeners.delete(cb)
}

function notifyLocalChange(dirty: SliceKey[]) {
  if (!dirty.length) return
  localChangeListeners.forEach(cb => {
    try {
      cb(dirty)
    } catch {}
  })
}

export async function initStore() {
  let raw: any = null
  const sliceMap: Partial<Record<SliceKey, any>> = {}
  let hasPartitioned = false
  try {
    for (const sk of SLICE_KEYS) {
      const part = await idbGet(ST_SLICES, sk)
      if (part && typeof part === 'object') {
        sliceMap[sk] = part
        hasPartitioned = true
      }
    }
  } catch {}
  try {
    raw = await idbGet(ST, KEY)
  } catch {}
  if (raw == null) {
    try {
      raw = localStorage.getItem(KEY)
    } catch {}
  }
  try {
    if (raw) {
      const parsed = JSON.parse(raw)
      if (hasPartitioned) {
        const merged = { ...parsed }
        for (const sk of SLICE_KEYS) {
          if (sliceMap[sk]) Object.assign(merged, sliceMap[sk])
        }
        state = migrate(merged)
      } else {
        state = migrate(parsed)
      }
    } else if (hasPartitioned) {
      const merged: any = {}
      for (const sk of SLICE_KEYS) {
        if (sliceMap[sk]) Object.assign(merged, sliceMap[sk])
      }
      state = migrate(merged)
    } else {
      state = defaults()
    }
  } catch {
    try {
      await idbSet(ST, KEY + ':corrupt', raw)
    } catch {}
    state = defaults()
  }
  // Support bypassing onboarding modal via ?autostart=1 for testing/demo links
  if (typeof window !== 'undefined' && window.location?.search?.includes('autostart=1')) {
    state.seen = true
  }
  try {
    await navigator.storage?.persist?.()
  } catch {}
  await flush(SLICE_KEYS)
  refreshQuota()
}

let pendingSlices = new Set<SliceKey>()

async function flush(forceSlices?: SliceKey[]) {
  const toWrite = forceSlices || Array.from(pendingSlices)
  pendingSlices.clear()
  const j = JSON.stringify(state)
  size = j.length * 2
  try {
    await idbSet(ST, KEY, j)
    // Persist partitioned slices in high-capacity IndexedDB v2 store
    for (const sk of toWrite) {
      await idbSet(ST_SLICES, sk, extractSlicePayload(state, sk))
    }
    try {
      localStorage.removeItem(KEY)
    } catch {}
    refreshQuota()
  } catch {
    storageWarn = true
    try {
      localStorage.setItem(KEY, j)
    } catch {}
  }
}

function persist(dirty: SliceKey[] = SLICE_KEYS) {
  for (const sk of dirty) pendingSlices.add(sk)
  clearTimeout(timer)
  timer = setTimeout(() => flush(), 250)
}

if (typeof addEventListener === 'function' && typeof document !== 'undefined') {
  addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(timer)
      flush()
    }
  })
}

export async function resetAll() {
  try {
    indexedDB.deleteDatabase(DB)
  } catch {}
  try {
    localStorage.removeItem(KEY)
  } catch {}
  location.reload()
}

export const get = () => state
const hist: string[] = []
let lastPush = 0
export const canUndo = () => hist.length > 0

function detectDirtySlices(prev: S, next: S): SliceKey[] {
  const dirty = new Set<SliceKey>()
  for (const sk of SLICE_KEYS) {
    for (const field of SLICE_FIELDS[sk]) {
      if (prev[field] !== next[field]) {
        dirty.add(sk)
        break
      }
    }
  }
  return Array.from(dirty)
}

export function update(fn: (d: S) => void) {
  const now = Date.now()
  if (now - lastPush > 1200) {
    try {
      const j = JSON.stringify(state)
      if (j.length < 900000) {
        hist.push(j)
        if (hist.length > 25) hist.shift()
      }
    } catch {}
  }
  lastPush = now
  const prev = state
  const d = structuredClone(state)
  fn(d)
  state = d
  const dirty = detectDirtySlices(prev, nextRef(d))
  persist(dirty.length ? dirty : SLICE_KEYS)
  notifyLocalChange(dirty)
  subs.forEach(f => f())
}

function nextRef(s: S) {
  return s
}

export function applyRemoteSlice(sliceKey: SliceKey, payload: Record<string, any>) {
  if (!payload || typeof payload !== 'object') return
  const next: any = structuredClone(state)
  for (const field of SLICE_FIELDS[sliceKey]) {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      next[field] = payload[field]
    }
  }
  state = migrate(next)
  persist([sliceKey])
  // Intentionally do NOT call notifyLocalChange to prevent echo loops
  subs.forEach(f => f())
}

export function undo() {
  const j = hist.pop()
  if (!j) return false
  state = migrate(JSON.parse(j))
  persist(SLICE_KEYS)
  notifyLocalChange(SLICE_KEYS)
  subs.forEach(f => f())
  return true
}

export function replace(s: S) {
  state = migrate(s)
  persist(SLICE_KEYS)
  notifyLocalChange(SLICE_KEYS)
  subs.forEach(f => f())
}

export function useLunar(): [S, typeof update] {
  const s = useSyncExternalStore(
    f => {
      subs.add(f)
      return () => {
        subs.delete(f)
      }
    },
    () => state
  )
  return [s, update]
}

export const usageBytes = () => used || size
export const level = (xp: number) => Math.floor(Math.sqrt(xp / 40)) + 1
export const xpFor = (lv: number) => (lv - 1) * (lv - 1) * 40
export const TITLES = ['نوآموز ماه', 'رهگذر ستاره', 'نگهبان شمع', 'کتابدار شب', 'جادوگر بنفش', 'پیک ماه', 'فرمانروای رؤیا', 'افسانهٔ آسمان']
export const titleOf = (lv: number) => TITLES[Math.min(TITLES.length - 1, Math.floor((lv - 1) / 3))]
export const frameFor = (lv: number) => (lv >= 10 ? 'rainbow' : lv >= 6 ? 'gold' : lv >= 3 ? 'rose' : 'plain')

export function touchStreak(d: S) {
  const t = todayIso()
  if (d.lastDay === t) return
  d.streak = d.lastDay === addDays(t, -1) ? d.streak + 1 : 1
  d.best = Math.max(d.best || 0, d.streak)
  d.lastDay = t
}

export function gain(xp: number, coins = 0): boolean {
  let up = false
  update(d => {
    const a = level(d.xp)
    d.xp += xp
    d.coins += coins
    touchStreak(d)
    up = level(d.xp) > a
  })
  return up
}

export function backupJson() {
  return JSON.stringify({ app: 'lunar', exportedAt: new Date().toISOString(), data: state })
}

export function downloadBackup() {
  const o = JSON.parse(backupJson())
  if (o.data && o.data.ai) o.data.ai = { ...o.data.ai, key: '' }
  const b = new Blob([JSON.stringify(o)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(b)
  a.download = `lunar-backup-${todayIso()}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export async function restoreFile(f: File) {
  const j = JSON.parse(await f.text())
  const data = j && j.app === 'lunar' ? j.data : j
  if (!data || typeof data !== 'object') throw new Error('bad')
  replace(data)
}
