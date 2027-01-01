import { en, fa, todayIso, addDays, wdIndex, fmtJ } from './jalali'

const UNITS: Record<string, number> = { میلیارد: 1e9, میلیون: 1e6, هزار: 1e3 }

export function parseAmount(t: string) {
  const s = en(t).replace(/[,٬]/g, '').replace(/(\d+)\s+و\s+نیم\s*(میلیارد|میلیون|هزار)/g, (_, n, u) => `${+n + 0.5} ${u}`)
  let total = 0
  let found = false
  const re = /(\d+(?:\.\d+)?)\s*(میلیارد|میلیون|هزار)?/g
  let m
  while ((m = re.exec(s))) {
    found = true
    total += parseFloat(m[1]) * (m[2] ? UNITS[m[2]] : 1)
  }
  return found ? total : 0
}

const CATS: [string, RegExp][] = [
  ['خوراک', /ناهار|شام|صبحانه|غذا|رستوران|کافه|قهوه|چای|میوه|نان|شیرینی|پیتزا|ساندویچ|سوپر/],
  ['حمل‌ونقل', /تاکسی|اسنپ|تپسی|بنزین|مترو|اتوبوس|بلیط|پارکینگ|تعمیر/],
  ['زیبایی', /آرایش|کرم|عطر|سلمانی|ناخن|مو|روتین|ضدآفتاب|ماسک|پوست/],
  ['سلامت', /دارو|دکتر|ویزیت|ویتامین|آزمایش|داروخانه|دندان|قرص/],
  ['آموزش', /کتاب|کلاس|دوره|دانشگاه|شهریه|جزوه|زبان|آیلتس|مقاله/],
  ['تفریح', /سینما|فیلم|بازی|سفر|کنسرت|باشگاه|ورزش|کافی‌شاپ/],
  ['قبض', /قبض|اجاره|اینترنت|شارژ|برق|گاز|آب|بسته|موبایل/],
]

export function detectTaskCat(t: string): string {
  if (/جلسه|پروژه|ایمیل|گزارش|مشتری|دفتر|رزومه|کار/.test(t)) return 'کار'
  if (/درس|مطالعه|مقاله|کتاب|کلاس|امتحان|تمرین|دانشگاه|پژوهش|تکلیف/.test(t)) return 'درس'
  if (/دکتر|دارو|ورزش|پیاده|باشگاه|خواب|ویتامین|آزمایش|سلامت/.test(t)) return 'سلامت'
  if (/خرید|تمیز|مرتب|شست|غذا|آشپز|خانه|اتاق|قبض/.test(t)) return 'خانه'
  if (/روتین|ماسک|پوست|مو|ژورنال|مدیتیشن|تنفس/.test(t)) return 'شخصی'
  return 'عمومی'
}

export function parseFin(t: string) {
  const amount = parseAmount(t)
  if (!amount) return null
  const income = /درآمد|حقوق|دریافت|واریز|فروش|عیدی|پاداش|سود|دستمزد/.test(t)
  const cat = income ? 'درآمد' : CATS.find(c => c[1].test(t))?.[0] || 'سایر'
  const note = en(t)
    .replace(/\d+(\.\d+)?/g, '')
    .replace(/میلیارد|میلیون|هزار|تومان|تومن|و نیم|و |خرج|هزینه|درآمد|پرداخت|خریدم|دادم/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return { type: income ? 'in' : 'out', amount, cat, note: note || cat }
}

export const CAT_LIST = ['خوراک', 'حمل‌ونقل', 'زیبایی', 'سلامت', 'آموزش', 'تفریح', 'قبض', 'سایر']

export function parseWhen(raw: string) {
  let t =
    ' ' +
    en(raw)
      .replace(/\u200c/g, ' ')
      .replace(/(صبح|ظهر|عصر|شب|بعد ?از ?ظهر) ساعت (\d{1,2}(?:[:٫.]\d{2})?)/g, 'ساعت $2 $1')
      .replace(/(\d{1,2}) و نیم/g, '$1:30')
      .replace(/\s+/g, ' ') +
    ' '
  const today = todayIso()
  let date = ''
  let time = ''
  let dur = 0
  let pri = 0
  const cut = (re: RegExp) => {
    const m = t.match(re)
    if (m) t = t.replace(m[0], ' ')
    return m
  }
  let m: any
  if (cut(/ پس ?فردا /)) date = addDays(today, 2)
  else if (cut(/ فردا /)) date = addDays(today, 1)
  else if (cut(/ امروز /)) date = today
  else if ((m = cut(/ (\d+) روز (?:دیگر|بعد) /))) date = addDays(today, +m[1])
  else if (cut(/ هفته ?(?:ی )?(?:بعد|آینده) /)) date = addDays(today, 7)
  else if (cut(/ آخر هفته /)) date = addDays(today, (5 - wdIndex(today) + 7) % 7 || 7)
  else {
    const WD: [number, RegExp][] = [
      [1, / یک ?شنبه /],
      [2, / دو ?شنبه /],
      [3, / سه ?شنبه /],
      [4, / چهار ?شنبه /],
      [5, / پنج ?شنبه /],
      [0, / شنبه /],
      [6, / جمعه /],
    ]
    for (const [i, re] of WD) {
      if (cut(re)) {
        date = addDays(today, (i - wdIndex(today) + 7) % 7 || 7)
        break
      }
    }
  }
  if ((m = cut(/ ساعت (\d{1,2})(?:[:٫.](\d{2}))? ?(صبح|ظهر|بعد ?از ?ظهر|عصر|شب)? /))) {
    let h = +m[1]
    const p = m[3] || ''
    if (/صبح/.test(p)) {
      if (h === 12) h = 0
    } else if (/ظهر/.test(p) && !/بعد/.test(p)) {
      if (h < 5) h += 12
    } else if (/بعد|عصر/.test(p)) {
      if (h < 12) h += 12
    } else if (/شب/.test(p)) {
      if (h === 12) h = 0
      else if (h >= 5 && h < 12) h += 12
    }
    if (h < 24) time = `${String(h).padStart(2, '0')}:${m[2] || '00'}`
  }
  if (cut(/ نیم ساعت /)) dur = 30
  else if ((m = cut(/ (\d+) دقیقه /))) dur = +m[1]
  else if ((m = cut(/ (\d+(?:\.\d+)?) ساعت(?:ه)? /))) dur = Math.round(+m[1] * 60)
  else if ((m = cut(/ (یک|دو|سه|چهار|پنج) ساعت(?:ه)? /))) dur = ({ یک: 1, دو: 2, سه: 3, چهار: 4, پنج: 5 } as any)[m[1]] * 60
  if (cut(/ (?:خیلی )?(?:مهم|فوری|ضروری|حیاتی) /)) pri = 3
  else if (cut(/ (?:کم ?اهمیت|بی ?اهمیت|معمولی) /)) pri = 1
  t = t.replace(/ (?:لطفا|لطفاً|یادم بنداز(?: که)?|یادآوری کن(?: که)?|برام|برایم|اضافه کن|ثبت کن) /g, ' ')
  return { date, time, dur, pri, rest: t.replace(/\s+/g, ' ').trim() }
}

export type Reply = { text: string; kind?: string; meta?: string[]; apply?: (d: any) => void; confirm?: string }

export function parseAssistant(raw: string, s: any): Reply {
  const t = en(raw).trim()
  const today = todayIso()
  const W = parseWhen(raw)
  const time = W.time

  if (/یادآوری|دارو|ویتامین|قرص/.test(t) && time) {
    const name = W.rest.replace(/یادآوری|برای/g, '').trim() || 'دارو'
    return {
      kind: 'دارو',
      meta: [fa(time)],
      text: `یادآور «${name}» ساعت ${fa(time)} اضافه شود؟`,
      apply: d => {
        d.meds.push({ id: Date.now(), name, time, done: {} })
      },
    }
  }

  const wm = t.match(/(\d+|یک|دو|سه|چهار)?\s*لیوان\s*آب|آب\s*خوردم/)
  if (wm) {
    const map: any = { یک: 1, دو: 2, سه: 3, چهار: 4 }
    const n = wm[1] ? map[wm[1]] || Math.min(8, Math.max(1, +wm[1] || 1)) : 1
    return {
      kind: 'آب',
      meta: [`+${fa(n)} لیوان`],
      text: `${fa(n)} لیوان آب ثبت شود؟`,
      apply: d => {
        d.water[today] = (d.water[today] || 0) + n
      },
    }
  }

  const w = t.match(/وزن(?:م)?\s*(\d+(?:\.\d+)?)/)
  if (w)
    return {
      kind: 'سلامت',
      meta: [`${fa(w[1])} کیلو`],
      text: `وزن ${fa(w[1])} کیلو ثبت شود؟`,
      apply: d => {
        d.health[today] = { ...(d.health[today] || {}), weight: +w[1] }
      },
    }

  const sl = t.match(/خواب(?:یدم|م)?\s*(\d+(?:\.\d+)?)/)
  if (sl)
    return {
      kind: 'خواب',
      meta: [`${fa(sl[1])} ساعت`],
      text: `خواب ${fa(sl[1])} ساعت ثبت شود؟`,
      apply: d => {
        d.health[today] = { ...(d.health[today] || {}), sleep: +sl[1] }
      },
    }

  const ex = t.match(/ورزش\s*(\d+)/)
  if (ex)
    return {
      kind: 'ورزش',
      meta: [`${fa(ex[1])} دقیقه`],
      text: `${fa(ex[1])} دقیقه ورزش برای امروز ثبت شود؟`,
      apply: d => {
        d.health[today] = { ...(d.health[today] || {}), exercise: +ex[1] }
      },
    }

  if (/حالم (?:خیلی )?(?:عالیه|خوبه|فوق‌العاده|شاده)|خوشحالم/.test(t))
    return {
      kind: 'خلق',
      meta: ['🤩'],
      text: 'حال خوبت برای امروز ثبت شود؟',
      apply: d => {
        d.health[today] = { ...(d.health[today] || {}), mood: /خیلی|عالی|فوق/.test(t) ? 5 : 4 }
      },
    }
  if (/خسته‌ام|حالم بد|ناراحتم|بی‌حوصله|غمگین/.test(t))
    return {
      kind: 'خلق',
      meta: ['😕'],
      text: 'حالت برای امروز ثبت شود؟ به خودت کمی استراحت بده.',
      apply: d => {
        d.health[today] = { ...(d.health[today] || {}), mood: /بد|غمگین/.test(t) ? 1 : 2 }
      },
    }

  const shop = t.match(/^(?:خرید|لیست خرید)\s+(.+)/)
  if (shop && !/تومان|تومن|هزار|میلیون|خرج|هزینه/.test(t)) {
    const items = shop[1].split(/[،,و]/).map(x => x.trim()).filter(Boolean)
    if (items.length)
      return {
        kind: 'خرید',
        meta: [`${fa(items.length)} مورد`],
        text: `به لیست خرید اضافه شود: ${items.join('، ')}`,
        apply: d => {
          items.forEach((it, i) => d.shop.push({ id: Date.now() + i, t: it, done: false }))
        },
      }
  }

  const hab = t.match(/^عادت\s+(.+)/)
  if (hab)
    return {
      kind: 'عادت',
      meta: ['روزانه'],
      text: `عادت جدید «${hab[1].trim()}» ساخته شود؟`,
      apply: d => {
        d.habits.push({ id: Date.now(), title: hab[1].trim(), emoji: '🌿', log: {} })
      },
    }

  const goal = t.match(/^هدف\s+(.+)/)
  if (goal)
    return {
      kind: 'هدف',
      meta: ['شخصی'],
      text: `هدف «${goal[1].trim()}» اضافه شود؟`,
      apply: d => {
        d.goals.push({ id: Date.now(), title: goal[1].trim(), cat: 'شخصی', deadline: '', steps: [] })
      },
    }

  if (/شروع پریود|شروع دوره/.test(t))
    return {
      kind: 'چرخه',
      meta: ['امروز'],
      text: 'شروع دوره برای امروز ثبت شود؟',
      apply: d => {
        if (!d.cycle.starts.includes(today)) d.cycle.starts.push(today)
      },
    }

  if (/برنامهٔ? ?امروز|برنامه امروز|کارهای امروز/.test(t)) {
    const ts = s.tasks.filter((x: any) => x.date === today && !x.done).sort((a: any, b: any) => (a.time || '99').localeCompare(b.time || '99'))
    return {
      kind: 'برنامه',
      text: ts.length
        ? 'برنامهٔ امروز:\n' + ts.map((x: any) => `• ${x.time ? fa(x.time) + ' ' : ''}${x.title}`).join('\n')
        : 'امروز کار باز نداری. به خودت مهربان باش 🌙',
    }
  }

  if (/گزارش هفته|آمار هفته/.test(t)) {
    let done = 0
    let foc = 0
    for (let i = 0; i < 7; i++) {
      const dd = addDays(today, -i)
      done += s.tasks.filter((x: any) => x.date === dd && x.done).length
      foc += s.focus.filter((f: any) => f.date === dd).reduce((a: number, f: any) => a + f.min, 0)
    }
    return {
      kind: 'گزارش',
      text: `این هفته ${fa(done)} کار انجام دادی و ${fa(foc)} دقیقه تمرکز داشتی. سری روزهات: ${fa(s.streak)} ✨`,
    }
  }

  const isQuestionOrAiRequest =
    /[؟?]|پیشنهاد|توصیه|تحلیل|معرفی|بچین|توضیح|راهنمایی|راهنما|چیه|چیست|چطور|چگونه|چرا|کدام|کدوم|بگو|بنویس|کمکم|بررسی|مقایسه|کیس|(\s|^)بده(\s|$)/.test(
      t
    )

  if (!isQuestionOrAiRequest && (W.time || W.date || W.dur) && W.rest) {
    const date = W.date || today
    const title = W.rest
    const dur = W.dur || 30
    const cat = detectTaskCat(title)
    const label = date === today ? 'امروز' : date === addDays(today, 1) ? 'فردا' : fmtJ(date)
    const meta = [label, cat, `${fa(dur)} دقیقه`]
    if (W.time) meta.splice(1, 0, fa(W.time))
    if (W.pri === 3) meta.push('مهم')
    return {
      kind: 'کار',
      meta,
      text: `کار «${title}» اضافه شود؟`,
      apply: d => {
        d.tasks.push({ id: Date.now(), title, date, time: W.time, dur, pri: W.pri || 2, cat, repeat: 'none', done: false, subs: [] })
      },
    }
  }

  return {
    text: 'هنوز این را نمی‌فهمم 🌙 مثلاً بنویس: «فردا ساعت ۱۰ مرور مقاله ۴۵ دقیقه مهم»، «۲ لیوان آب»، «خرید شیر و نان»، «وزنم ۷۸» یا «۵۰ هزار قهوه».',
  }
}
