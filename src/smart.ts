import { todayIso, addDays, isoToJ, jMonthLen, parseIso, fa, money } from './jalali'
import { upcoming } from './Events'

export function learnPeakHour(s: any): number {
  const counts: Record<number, number> = {}
  for (const t of s.tasks || []) {
    if (t.done && t.time && /^\d\d:\d\d$/.test(t.time)) {
      const h = parseInt(t.time.slice(0, 2), 10)
      if (h >= 6 && h <= 23) counts[h] = (counts[h] || 0) + 1
    }
  }
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1])
  if (entries.length && entries[0][1] >= 2) return Number(entries[0][0])
  return 10
}

export function smartBriefing(s: any, now = new Date()) {
  const t = todayIso()
  const h = now.getHours()
  const todayTasks = (s.tasks || []).filter((x: any) => x.date === t)
  const openToday = todayTasks.filter((x: any) => !x.done)
  const doneToday = todayTasks.length - openToday.length
  const overdue = (s.tasks || []).filter((x: any) => !x.done && x.date < t)
  const water = s.water?.[t] || 0
  const expectedWater = Math.min(8, Math.max(0, Math.floor((h - 7) / 1.75)))
  const habitsOpen = (s.habits || []).filter((x: any) => !x.log?.[t])
  const focusMin = (s.focus || []).filter((f: any) => f.date === t).reduce((a: number, f: any) => a + f.min, 0)
  const nextEv = upcoming(s, 1, 14)[0]
  const expiring = (s.products || []).filter((p: any) => {
    if (!p.exp) return false
    const d = Math.ceil((parseIso(p.exp).getTime() - Date.now()) / 864e5)
    return d >= 0 && d <= 14
  })

  const insights: { text: string; section: string; tone?: 'good' | 'warn' | 'info' }[] = []

  if (overdue.length > 0) {
    insights.push({ text: `${fa(overdue.length)} کار عقب‌افتاده منتظر تصمیم‌گیری است`, section: 'tasks', tone: 'warn' })
  }
  if (openToday.length > 0) {
    const hi = openToday.filter((x: any) => x.pri >= 3).length
    insights.push({
      text: hi
        ? `${fa(openToday.length)} کار باز (${fa(hi)} کار مهم) برای امروز`
        : `${fa(openToday.length)} کار باقی‌مانده از ${fa(todayTasks.length)}`,
      section: 'tasks',
      tone: 'info',
    })
  } else if (todayTasks.length > 0) {
    insights.push({ text: `همهٔ ${fa(doneToday)} کار امروز را تمام کردی`, section: 'tasks', tone: 'good' })
  }
  if (h >= 10 && water + 2 <= expectedWater) {
    insights.push({ text: `برای این ساعت ${fa(expectedWater - water)} لیوان از هدف آب عقبی`, section: 'health', tone: 'warn' })
  }
  if (habitsOpen.length > 0 && h >= 18) {
    insights.push({ text: `${fa(habitsOpen.length)} عادت امروز هنوز ثبت نشده`, section: 'habits', tone: 'info' })
  }
  if (nextEv) {
    insights.push({
      text: nextEv.days === 0 ? `امروز: ${nextEv.e.title}` : `${fa(nextEv.days)} روز تا ${nextEv.e.title}`,
      section: 'events',
      tone: nextEv.days <= 2 ? 'warn' : 'info',
    })
  }
  if (expiring.length > 0) {
    insights.push({ text: `${fa(expiring.length)} محصول مراقبتی نزدیک انقضا`, section: 'beauty', tone: 'warn' })
  }
  if (focusMin >= 50) {
    insights.push({ text: `${fa(focusMin)} دقیقه تمرکز عمیق امروز`, section: 'focus', tone: 'good' })
  }

  let headline = 'همه‌چیز آرام و در دسترس است.'
  if (h < 5) headline = 'وقت استراحت عمیق است؛ فردا را آرام شروع کن.'
  else if (openToday.length === 0 && todayTasks.length > 0) headline = 'روز درخشانی داشتی — همهٔ کارها انجام شد.'
  else if (overdue.length >= 3) headline = 'چند کار جابه‌جایی می‌خواهند تا ذهنت خلوت شود.'
  else if (openToday.some((x: any) => x.pri >= 3)) headline = 'اولین کار مهم را در اوج انرژیت انجام بده.'
  else if (h >= 20) headline = 'مرور شبانه و چند خط ژورنال روز را کامل می‌کند.'
  else if (focusMin === 0 && openToday.length > 0) headline = 'یک جلسهٔ ۲۵ دقیقه‌ای شروع خوبی برای امروز است.'

  return { headline, insights: insights.slice(0, 4), peakHour: learnPeakHour(s) }
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const fromMin = (n: number) => `${pad2(Math.floor(n / 60) % 24)}:${pad2(n % 60)}`

export function smartSchedule(tasks: any[], day: string, peakHour = 10) {
  const today = todayIso()
  const open = tasks
    .filter((t: any) => t.date === day && !t.done && !t.time)
    .sort((a: any, b: any) => b.pri - a.pri || (b.dur || 30) - (a.dur || 30))
  const taken = tasks
    .filter((t: any) => t.date === day && t.time && !t.done)
    .map((t: any) => [toMin(t.time), toMin(t.time) + (t.dur || 30)])

  const nowMin = Math.ceil((new Date().getHours() * 60 + new Date().getMinutes()) / 15) * 15
  const baseStart = day === today ? Math.max(8 * 60, nowMin + 10) : Math.max(8 * 60, (peakHour - 1) * 60)
  const out: { id: any; title: string; time: string; pri: number; peak?: boolean }[] = []
  let cur = baseStart

  for (const t of open) {
    const dur = Math.max(10, t.dur || 30)
    // Prefer peakHour window for high-priority tasks if available
    let tryStart = t.pri >= 3 && day !== today ? Math.max(baseStart, peakHour * 60) : cur
    if (tryStart > 22 * 60) tryStart = baseStart
    let guard = 0
    while (guard++ < 48) {
      const conflict = taken.find(([a, b]) => tryStart < b && tryStart + dur > a)
      if (!conflict) break
      tryStart = conflict[1] + 10
    }
    const peak = Math.abs(Math.floor(tryStart / 60) - peakHour) <= 1
    out.push({ id: t.id, title: t.title, time: fromMin(tryStart), pri: t.pri, peak })
    taken.push([tryStart, tryStart + dur])
    cur = Math.max(cur, tryStart + dur + 10)
  }
  return out
}

export function localSubtasks(title: string): string[] {
  const t = title.trim()
  if (/مقاله|پژوهش|تحقیق|پایان‌نامه|ارائه/.test(t))
    return ['تعیین هدف و پرسش اصلی', 'گردآوری منابع کلیدی', 'یادداشت‌برداری و ساختاردهی', 'نگارش پیش‌نویس اولیه', 'بازخوانی و اصلاح نهایی']
  if (/مطالعه|کتاب|درس|امتحان|جزوه|مرور/.test(t))
    return ['تعیین بخش یا تعداد صفحه', 'مطالعه فعال و خلاصه‌نویسی', 'علامت‌گذاری نکته‌های مهم', 'حل ۲–۳ تمرین یا خودآزمایی']
  if (/جلسه|مصاحبه|ملاقات|تماس/.test(t))
    return ['آماده‌سازی دستور جلسه و سؤال‌ها', 'چک‌کردن زمان و ابزار اتصال', 'یادداشت‌برداری از توافق‌ها', 'ارسال جمع‌بندی و پیگیری']
  if (/خرید|مغازه|سوپر|بازار/.test(t))
    return ['بررسی موجودی خانه', 'تکمیل لیست خرید', 'خرید و نگهداری رسید', 'جای‌گذاری اقلام']
  if (/ورزش|تمرین|باشگاه|دویدن|پیاده/.test(t))
    return ['گرم‌کردن ۵ دقیقه‌ای', 'اجرای تمرین اصلی', 'سردکردن و کشش', 'نوشیدن آب']
  if (/سفر|بلیط|چمدان|پرواز/.test(t))
    return ['بررسی مدارک و رزروها', 'آماده‌سازی چک‌لیست وسایل', 'بستن چمدان', 'شارژ دستگاه‌ها و پاوربانک']
  if (/تمیز|مرتب|خانه|اتاق|آشپزخانه/.test(t))
    return ['جمع‌آوری وسایل پراکنده', 'گردگیری سطوح اصلی', 'شست‌وشو یا جارو', 'مرتب‌سازی نهایی']
  if (/پروژه|کد|سایت|گزارش|فایل/.test(t))
    return ['شفاف‌سازی خروجی نهایی', 'تقسیم به بخش‌های کوچک', 'اجرای هستهٔ اصلی کار', 'بررسی کیفیت و تحویل']
  return ['شروع سریع با ۵ دقیقه آماده‌سازی', 'انجام بخش اصلی کار', 'مرور و تکمیل نهایی']
}

export function smartJournalPrompt(mood: number, energy: number, hour = new Date().getHours()): string {
  if (mood >= 4 && energy >= 4) return 'امروز انرژی و حالت خوب است؛ چه چیز خاصی این حال خوب را ساخت که می‌توانی تکرارش کنی؟'
  if (mood > 0 && mood <= 2) return 'اگر یک دوست صمیمی جای تو بود، الان چه جملهٔ مهربانی به او می‌گفتی؟'
  if (energy > 0 && energy <= 2) return 'امروز چه چیزی بیشترین انرژیت را گرفت و کوچک‌ترین راه برای سبک‌تر کردن فردا چیست؟'
  if (hour < 11) return 'مهم‌ترین نیت تو برای امروز چیست؟ حتی یک جملهٔ کوتاه کافی است.'
  if (hour >= 20) return 'سه لحظهٔ کوچک و آرام امروز را که نمی‌خواهی فراموش شوند بنویس.'
  return 'امروز چه چیزی یاد گرفتی یا چه حس تازه‌ای را تجربه کردی؟'
}

export function analyzeJournalSentiment(text: string): { label: string; tone: 'pos' | 'mid' | 'low'; tags: string[] } {
  const s = text.trim()
  if (!s) return { label: '', tone: 'mid', tags: [] }
  const posHits = (s.match(/خوب|عالی|خوشحال|آرام|لذت|موفق|سپاس|ممنون|دوست|قشنگ|زیبا|امید|انگیزه|خنده|شیرین|سبک/g) || []).length
  const negHits = (s.match(/خسته|غم|ناراحت|استرس|اضطراب|سخت|بد|درد|عصبانی|نگران|تنها|فشار|بی‌حوصله|درگیر/g) || []).length
  const tags: string[] = []
  if (/کار|پروژه|جلسه|دفتر|شغل/.test(s)) tags.push('کار')
  if (/خانواده|مامان|بابا|خواهر|برادر|خانه/.test(s)) tags.push('خانواده')
  if (/دوست|مهمانی|دورهمی|کافه/.test(s)) tags.push('اجتماعی')
  if (/کتاب|مطالعه|فیلم|سریال|درس|دانشگاه/.test(s)) tags.push('رشد')
  if (/خواب|ورزش|پیاده|سلامت|دکتر/.test(s)) tags.push('سلامت')
  if (/سفر|طبیعت|باران|دریا/.test(s)) tags.push('آرامش')
  if (posHits > negHits) return { label: 'لحن مثبت و روشن', tone: 'pos', tags }
  if (negHits > posHits) return { label: 'لحن خسته یا نیازمند مراقبت', tone: 'low', tags }
  return { label: 'لحن متعادل', tone: 'mid', tags }
}

export function smartHabitInsights(s: any) {
  const t = todayIso()
  const y = addDays(t, -1)
  const atRisk = (s.habits || []).filter((h: any) => !h.log?.[t] && h.log?.[y])
  const rates = (s.habits || []).map((h: any) => {
    const hits = Array.from({ length: 30 }, (_, i) => (h.log?.[addDays(t, -i)] ? 1 : 0)).reduce((a: number, b: number) => a + b, 0)
    return { id: h.id, title: h.title, emoji: h.emoji, rate: hits / 30 }
  })
  const best = [...rates].sort((a, b) => b.rate - a.rate)[0]
  const doneToday = (s.habits || []).filter((h: any) => h.log?.[t]).length
  return { atRisk, best, doneToday, total: (s.habits || []).length }
}

export function smartGoalForecast(g: any) {
  const steps = g.steps || []
  const done = steps.filter((x: any) => x.done).length
  const left = steps.length - done
  const days = g.deadline ? Math.ceil((parseIso(g.deadline).getTime() - Date.now()) / 864e5) : null
  if (left === 0 && steps.length > 0) return 'همهٔ قدم‌ها کامل شده — تبریک!'
  if (days !== null && days > 0 && left > 0) {
    const perWeek = Math.max(1, Math.ceil((left / days) * 7))
    return `با انجام هفته‌ای ${fa(perWeek)} قدم سر موعد می‌رسی.`
  }
  if (days !== null && days < 0) return 'مهلت گذشته؛ می‌توانی تاریخ تازه‌ای انتخاب کنی.'
  if (left > 0) return `${fa(left)} قدم تا تکمیل هدف مانده.`
  return 'برای شروع، اولین قدم کوچک را اضافه کن.'
}

export function smartHealthInsights(s: any) {
  const t = todayIso()
  const h = new Date().getHours()
  const water = s.water?.[t] || 0
  const expected = Math.min(8, Math.max(1, Math.round((h - 7) / 1.75)))
  const days7 = Array.from({ length: 7 }, (_, i) => addDays(t, -i))
  const sleeps = days7.map(d => s.health?.[d]?.sleep || 0).filter(Boolean)
  const avgSleep = sleeps.length ? sleeps.reduce((a, b) => a + b, 0) / sleeps.length : 0
  const sleepDebt = sleeps.length ? Math.max(0, sleeps.length * 7.5 - sleeps.reduce((a, b) => a + b, 0)) : 0
  const weights = Array.from({ length: 14 }, (_, i) => s.health?.[addDays(t, i - 13)]?.weight || 0).filter(Boolean)
  const weightDelta = weights.length >= 2 ? weights[weights.length - 1] - weights[0] : null
  const tips: string[] = []
  if (h >= 10 && water < expected) tips.push(`تا این ساعت حدود ${fa(expected)} لیوان مناسب است؛ ${fa(expected - water)} لیوان مانده.`)
  else if (water >= 8) tips.push('هدف آب امروزت کامل شد — عالی!')
  if (avgSleep > 0) tips.push(`میانگین خواب ۷ روز اخیر: ${fa(avgSleep.toFixed(1))} ساعت${sleepDebt >= 3 ? ` (حدود ${fa(sleepDebt.toFixed(1))} ساعت کم‌خوابی انباشته)` : ' (ریتم متعادل)'}`)
  if (weightDelta !== null && Math.abs(weightDelta) >= 0.2) tips.push(`روند وزن دو هفته اخیر: ${weightDelta > 0 ? '+' : ''}${fa(weightDelta.toFixed(1))} کیلو`)
  return { avgSleep, sleepDebt, weightDelta, tips }
}

export function smartFinanceInsights(s: any) {
  const t = todayIso()
  const jm = isoToJ(t)
  const mLen = jMonthLen(jm[0], jm[1])
  const dayOfMonth = jm[2]
  const daysLeft = Math.max(1, mLen - dayOfMonth + 1)
  const mon = (s.fin || []).filter((x: any) => {
    const j = isoToJ(x.date)
    return j[0] === jm[0] && j[1] === jm[1]
  })
  const inc = mon.filter((x: any) => x.type === 'in').reduce((a: number, x: any) => a + x.amount, 0)
  const out = mon.filter((x: any) => x.type === 'out').reduce((a: number, x: any) => a + x.amount, 0)
  const projected = dayOfMonth > 0 ? Math.round((out / dayOfMonth) * mLen) : out
  const totalBudget = Object.values(s.budgets || {}).reduce<number>((a, v: any) => a + (+v || 0), 0)
  const safeDaily = totalBudget > 0 ? Math.max(0, Math.round((totalBudget - out) / daysLeft)) : inc > 0 ? Math.max(0, Math.round((inc - out) / daysLeft)) : 0
  const by: Record<string, number> = {}
  mon.filter((x: any) => x.type === 'out').forEach((x: any) => {
    by[x.cat] = (by[x.cat] || 0) + x.amount
  })
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]
  const savingsRate = inc > 0 ? Math.round(((inc - out) / inc) * 100) : null
  const tips: string[] = []
  if (out > 0 && dayOfMonth >= 2) tips.push(`با ریتم فعلی، پیش‌بینی هزینهٔ کل ماه حدود ${money(projected)} تومان است.`)
  if (safeDaily > 0) tips.push(`سقف ایمن روزانه برای ${fa(daysLeft)} روز باقی‌مانده: ${money(safeDaily)} تومان.`)
  if (top && out > 0 && top[1] / out > 0.35) tips.push(`بیشترین سهم هزینه (${fa(Math.round((top[1] / out) * 100))}٪) مربوط به «${top[0]}» است.`)
  if (savingsRate !== null) {
    tips.push(
      savingsRate >= 20
        ? `نرخ پس‌انداز این ماه ${fa(savingsRate)}٪ است — خیلی خوب پیش می‌روی.`
        : savingsRate < 0
        ? 'این ماه هزینه از درآمد پیشی گرفته؛ می‌توانی دسته‌های غیراضطراری را بررسی کنی.'
        : `نرخ پس‌انداز این ماه ${fa(savingsRate)}٪ است.`
    )
  }
  return { inc, out, projected, safeDaily, savingsRate, daysLeft, dayOfMonth, mLen, tips }
}

export function smartLibraryInsights(s: any) {
  const j = isoToJ(todayIso())
  const daysElapsed = (j[1] - 1) * 30 + j[2]
  const daysLeft = Math.max(1, 365 - daysElapsed)
  const done = (s.books || []).filter((b: any) => b.status === 'done').length
  const goal = s.yearGoal || 12
  const left = Math.max(0, goal - done)
  const reading = (s.books || []).filter((b: any) => b.status === 'reading')
  const pagesLeft = reading.reduce((a: number, b: any) => a + Math.max(0, (b.pages || 0) - (b.page || 0)), 0)
  const dailyPages = left > 0 ? Math.ceil((pagesLeft || left * 250) / daysLeft) : 0
  return { done, goal, left, daysLeft, pagesLeft, dailyPages, readingCount: reading.length }
}

export function smartFocusAdvice(s: any, hour = new Date().getHours()) {
  const today = todayIso()
  const recent = (s.focus || []).filter((f: any) => f.date >= addDays(today, -7))
  const avgMin = recent.length ? Math.round(recent.reduce((a: number, f: any) => a + f.min, 0) / recent.length) : 25
  if (hour >= 22 || hour < 6) return { mins: 15, reason: 'ساعت دیر است؛ یک جلسهٔ کوتاه ۱۵ دقیقه‌ای سبک‌تر است.' }
  if (hour >= 8 && hour <= 12) return { mins: avgMin >= 40 ? 50 : 25, reason: 'صبح زمان طلایی تمرکز عمیق است.' }
  return { mins: 25, reason: 'ریتم کلاسیک ۲۵ دقیقه‌ای تعادل خوبی بین تمرکز و استراحت می‌دهد.' }
}

export function extractShoppingFromMeals(meals: Record<string, string>, existing: any[]): string[] {
  const have = new Set(existing.map(x => String(x.t || '').trim().toLowerCase()))
  const found = new Set<string>()
  for (const val of Object.values(meals || {})) {
    if (!val?.trim()) continue
    for (const part of val.split(/[،,و+]/)) {
      const clean = part.trim()
      if (clean.length >= 2 && !have.has(clean.toLowerCase())) found.add(clean)
    }
  }
  return [...found].slice(0, 12)
}
