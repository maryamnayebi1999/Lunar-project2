import { todayIso, fmtJ } from './jalali'
import { get } from './store'
import { buildProfilePromptSummary, ROYA_TASK_CATS } from './profile'

let _ready: boolean | null = null
let _checking: Promise<boolean> | null = null
const listeners = new Set<() => void>()

export const aiReady = () => _ready !== false

export async function checkAiStatus(): Promise<boolean> {
  if (_checking) return _checking
  _checking = fetch('/api/ai/status')
    .then(r => (r.ok ? r.json() : { configured: false }))
    .then(j => {
      _ready = Boolean(j?.configured)
      listeners.forEach(f => f())
      return _ready
    })
    .catch(() => {
      _ready = false
      listeners.forEach(f => f())
      return false
    })
    .finally(() => {
      _checking = null
    })
  return _checking
}

export function onAiStatus(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export async function askText(
  prompt: string,
  opts?: { history?: { role: string; text: string }[]; thinking?: 'minimal' | 'low' | 'medium' }
): Promise<string> {
  const r = await fetch('/api/ai/text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      todayIso: todayIso(),
      jalaliDate: fmtJ(todayIso(), true),
      history: opts?.history,
      thinking: opts?.thinking || 'low',
      profileContext: buildProfilePromptSummary(get()),
    }),
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) {
    throw new Error(j?.error || `خطای ${r.status} در ارتباط با هوش مصنوعی`)
  }
  return String(j?.text || '').trim()
}

export async function askJson<T = any>(prompt: string, schema?: Record<string, any>): Promise<T> {
  const r = await fetch('/api/ai/json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      schema,
      todayIso: todayIso(),
      jalaliDate: fmtJ(todayIso(), true),
      profileContext: buildProfilePromptSummary(get()),
    }),
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) {
    throw new Error(j?.error || `خطای ${r.status} در ارتباط با هوش مصنوعی`)
  }
  return j?.data as T
}

const ok = (x: any, re: RegExp) => typeof x === 'string' && re.test(x)

export function applyActions(d: any, acts: any[]) {
  const t = todayIso()
  let id = Date.now()
  for (const a of acts.slice(0, 10)) {
    switch (a?.type) {
      case 'task':
        d.tasks.push({
          id: id++,
          title: String(a.title || 'کار').slice(0, 120),
          date: ok(a.date, /^\d{4}-\d\d-\d\d$/) ? a.date : t,
          time: ok(a.time, /^\d\d:\d\d$/) ? a.time : '',
          dur: Math.min(600, Math.max(5, +a.dur || 30)),
          pri: [1, 2, 3].includes(+a.pri) ? +a.pri : 2,
          cat: String(a.cat || 'عمومی').slice(0, 20),
          repeat: 'none',
          done: false,
          subs: [],
        })
        break
      case 'note':
        d.notes.unshift({ id: id++, text: String(a.text || '').slice(0, 600), date: t, pin: false })
        break
      case 'water':
        d.water[t] = (d.water[t] || 0) + Math.max(1, Math.min(10, +a.n || 1))
        break
      case 'weight':
        if (+a.v > 20 && +a.v < 400) d.health[t] = { ...(d.health[t] || {}), weight: +a.v }
        break
      case 'sleep':
        if (+a.v > 0 && +a.v < 24) d.health[t] = { ...(d.health[t] || {}), sleep: +a.v }
        break
      case 'mood':
        if (+a.v >= 1 && +a.v <= 5) d.health[t] = { ...(d.health[t] || {}), mood: Math.round(+a.v) }
        break
      case 'fin':
        if (+a.amount > 0)
          d.fin.unshift({
            id: id++,
            date: ok(a.date, /^\d{4}-\d\d-\d\d$/) ? a.date : t,
            type: a.kind === 'in' ? 'in' : 'out',
            amount: +a.amount,
            cat: String(a.cat || (a.kind === 'in' ? 'درآمد' : 'سایر')).slice(0, 20),
            note: String(a.note || a.cat || '').slice(0, 60),
          })
        break
      case 'med':
        if (ok(a.time, /^\d\d:\d\d$/)) d.meds.push({ id: id++, name: String(a.name || 'دارو').slice(0, 40), time: a.time, done: {} })
        break
      case 'shop':
        if (a.text) d.shop.push({ id: id++, t: String(a.text).slice(0, 80), done: false })
        break
      case 'habit':
        if (a.title) d.habits.push({ id: id++, title: String(a.title).slice(0, 60), emoji: String(a.emoji || '🌿').slice(0, 4), log: {} })
        break
      case 'goal':
        if (a.title) d.goals.push({ id: id++, title: String(a.title).slice(0, 80), cat: String(a.cat || 'شخصی'), deadline: ok(a.date, /^\d{4}-\d\d-\d\d$/) ? a.date : '', steps: [] })
        break
      case 'event':
        d.events = d.events || []
        d.events.push({
          id: id++,
          title: String(a.title || 'مناسبت').slice(0, 60),
          type: ['birthday', 'anniv', 'occasion', 'other'].includes(a.kind) ? a.kind : 'other',
          jm: Math.min(12, Math.max(1, +a.jm || 1)),
          jd: Math.min(31, Math.max(1, +a.jd || 1)),
          jy: +a.jy || 0,
          yearly: true,
          remind: a.kind === 'birthday' ? 3 : 0,
          gifts: [],
          note: '',
        })
        break
    }
  }
}

export async function aiAssistant(raw: string, s: any, history: { role: string; text: string }[] = []) {
  const t = todayIso()
  const open = s.tasks
    .filter((x: any) => !x.done && x.date >= t)
    .slice(0, 12)
    .map((x: any) => `${x.date} ${x.time || ''} ${x.title}`)
    .join('؛ ')
  const monthOut = s.fin
    .filter((x: any) => x.type === 'out' && x.date.slice(0, 7) === t.slice(0, 7))
    .reduce((a: number, x: any) => a + x.amount, 0)
  const prompt = `سابقه کوتاه:\n${history.slice(-4).map(m => `${m.role === 'user' ? 'کاربر' : 'ماه'}: ${m.text}`).join('\n') || '—'}
وضعیت امروز کاربر: آب=${s.water[t] || 0} لیوان، خلق=${s.health[t]?.mood || 'ثبت نشده'}، خواب=${s.health[t]?.sleep || 'ثبت نشده'}، هزینه ماه=${monthOut} تومان، کارهای باز=${open || '—'}.
پیام کاربر: «${raw}»
اگر کاربر می‌خواهد چیزی ثبت/ایجاد شود، آرایه actions را پر کن و در reply خلاصه را بنویس؛ وگرنه فقط reply بده و actions را خالی بگذار.
انواع action مجاز:
- {"type":"task","title":"","date":"YYYY-MM-DD","time":"HH:MM یا خالی","dur":30,"pri":2,"cat":"${ROYA_TASK_CATS.join('|')}"}
- {"type":"note","text":""}
- {"type":"water","n":1}
- {"type":"weight","v":0}
- {"type":"sleep","v":0}
- {"type":"mood","v":4}
- {"type":"fin","kind":"in|out","amount":0,"cat":"","note":""}
- {"type":"med","name":"","time":"HH:MM"}
- {"type":"shop","text":""}
- {"type":"habit","title":"","emoji":"🌿"}
- {"type":"goal","title":"","cat":"${ROYA_TASK_CATS.join('|')}","date":""}
- {"type":"event","title":"","kind":"birthday|anniv|occasion|other","jm":1,"jd":1,"jy":0}
مبالغ به تومان، تاریخ‌ها میلادی ISO و jm/jd ماه و روز جلالی‌اند.`
  const j = await askJson<{ reply?: string; actions?: any[] }>(prompt)
  const acts = Array.isArray(j?.actions) ? j.actions : []
  return {
    reply: String(j?.reply || 'انجام شد 🌙'),
    actions: acts,
    apply: acts.length ? (d: any) => applyActions(d, acts) : undefined,
  }
}
