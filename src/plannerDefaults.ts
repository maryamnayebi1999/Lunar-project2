export type FlowerKind = 'sakura' | 'lavender' | 'tulip' | 'lotus' | 'daisy' | 'sunflower'

export interface FocusFlower {
  id: number
  day: string
  kind: FlowerKind
  color: string
  note?: string
  minutes?: number
  x: number
  scale?: number
}

export interface SummitStep {
  id: number
  text: string
  done: boolean
}

export interface SummitGoal {
  id: string
  title: string
  category: string
  targetDate: string
  accent: string
  steps: SummitStep[]
}

export interface TravelCard {
  id: string
  destination: string
  date: string
  daysLeft: number
  theme: 'coast' | 'rose' | 'alpine' | 'city'
  luggage: { id: number; item: string; packed: boolean }[]
}

export interface PiggyState {
  title: string
  saved: number
  target: number
  deadlineLabel: string
  daysLeft: number
  deposits: { id: number; amount: number; date: string }[]
}

export interface PlantItem {
  id: number
  name: string
  species: string
  daysUntil: number
  interval: number
  moisture: number
  lastWatered?: string
  tone: 'emerald' | 'teal' | 'sage'
  kind?: 'monstera' | 'cactus' | 'pothos' | 'pilea'
}

export interface BirthdayItem {
  id: number
  name: string
  date: string
  daysLeft: number
  candlesLit: number
  accent: string
  age?: number
}

export interface DailyCheckListItem {
  id: number
  text: string
  done: boolean
}

export interface DailyCheckListGroup {
  id: string
  title: string
  accent: string
  items: DailyCheckListItem[]
}

export interface TimelineBlock {
  id: number
  title: string
  startMin: number
  durationMin: number
  color: string
  category: string
}

export interface BookshelfBook {
  id: number
  title: string
  faTitle: string
  author: string
  total: number
  read: number
  color1: string
  color2: string
  cat: string
  quote?: string
}

export interface SavingsJar {
  id: string
  title: string
  subtitle: string
  saved: number
  target: number
  weeklyTarget: number
  color: string
  deadline: string
  daysLeft: number
  lastDeposit?: number
}

export interface UpcomingBill {
  id: number
  title: string
  amount: number
  dueDays: number
  paid: boolean
}

export interface WeeklyReviewState {
  weekLabel: string
  wentWell: string
  toImprove: string
}

export interface FocusTimerState {
  mode: 'sprint' | 'deep'
  sessionsDone: number
  sessionsTarget: number
  totalMinutesToday: number
  activeTaskTitle: string
}

export interface DailyBudgetState {
  spent: number
  limit: number
}

export interface PlannerWidgetsState {
  top3: { id: string; title: string; done: boolean; cat: string }[]
  summitGoals: SummitGoal[]
  activeSummitIndex: number
  travelCards: TravelCard[]
  piggy: PiggyState
  savingsJars: SavingsJar[]
  upcomingBills: UpcomingBill[]
  weeklyReview: WeeklyReviewState
  focusTimer: FocusTimerState
  dailyBudget: DailyBudgetState
  chores: { text: string; color: string }[]
  lastChore: string
  birthdays: BirthdayItem[]
  plants: PlantItem[]
  gardenFlowers: FocusFlower[]
  pixelMoods: Record<string, 'great' | 'good' | 'normal' | 'hard'>
  timelineBlocks: TimelineBlock[]
  dailyLists: DailyCheckListGroup[]
  stepsByDay: Record<string, number>
  stepsTarget: number
  bookshelf: BookshelfBook[]
}

export const DEFAULT_PLANNER_WIDGETS = (): PlannerWidgetsState => ({
  top3: [
    { id: 't1', title: 'پیش‌نویس متدولوژی پایان‌نامه سرطان پوست', done: false, cat: 'پژوهش' },
    { id: 't2', title: 'تمرین ۲۰ دقیقه واژگان تخصصی اسپانیایی', done: true, cat: 'زبان' },
    { id: 't3', title: 'تکمیل فرم رزومه برای PhD 2028', done: false, cat: 'مهاجرت' },
  ],
  activeSummitIndex: 0,
  summitGoals: [
    {
      id: 'phd2028',
      title: 'پذیرش دکتری فول‌فاند علوم زیست‌پزشکی (۲۰۲۸)',
      category: 'پژوهش و مهاجرت',
      targetDate: 'اسفند ۱۴۰۶',
      accent: '#a78bfa',
      steps: [
        { id: 1, text: 'جمع‌بندی جداول SPSS و خروجی پایان‌نامه', done: true },
        { id: 2, text: 'نهایی‌سازی ساختار رزومه آکادمیک (CV)', done: true },
        { id: 3, text: 'تدوین و ارسال مقاله به ژورنال بین‌المللی', done: false },
        { id: 4, text: 'کسب نمره هدف IELTS / OET Medicine', done: false },
        { id: 5, text: 'مکاتبه با اساتید اروپا و دریافت پذیرش', done: false },
      ],
    },
    {
      id: 'wellness66',
      title: 'تندرستی و رسیدن به وزن ایده‌آل ۶۶ کیلو',
      category: 'سلامت و استقامت',
      targetDate: 'تابستان ۱۴۰۶',
      accent: '#34d399',
      steps: [
        { id: 1, text: 'تنظیم روتین نوشیدن ۸ لیوان آب روزانه', done: true },
        { id: 2, text: 'پخت ناهار متعادل خانگی حدود ساعت ۹ صبح', done: true },
        { id: 3, text: '۴ جلسه یوگا یا تمرین قدرتی در هفته', done: true },
        { id: 4, text: 'رسیدن به میانگین ۸٬۰۰۰ قدم در روز', done: false },
        { id: 5, text: 'تثبیت وزن هدف ۶۶ کیلوگرم', done: false },
      ],
    },
  ],
  travelCards: [
    {
      id: 'gilan',
      destination: 'سفر به گیلان',
      date: '۲۲ دی',
      daysLeft: 23,
      theme: 'coast',
      luggage: [
        { id: 1, item: 'خرید بلیت رفت و برگشت', packed: true },
        { id: 2, item: 'عینک آفتابی و ضدآفتاب Beauty of Joseon', packed: true },
        { id: 3, item: 'پاوربانک و شارژر تبلت', packed: true },
        { id: 4, item: 'دانلود نقشه آفلاین جاده', packed: false },
        { id: 5, item: 'کیف لوازم پوستی و مراقبتی', packed: false },
      ],
    },
    {
      id: 'clinic',
      destination: 'همایش پوست و زیبایی',
      date: '۱۹ بهمن',
      daysLeft: 50,
      theme: 'rose',
      luggage: [
        { id: 1, item: 'ثبت‌نام و چاپ کارت ورود', packed: true },
        { id: 2, item: 'آماده‌سازی نوت‌بوک یادداشت نکات تزریق', packed: true },
        { id: 3, item: 'هماهنگی پوشش رسمی همایش', packed: false },
        { id: 4, item: 'مرور پروتکل MD Codes و عوارض', packed: false },
      ],
    },
  ],
  piggy: {
    title: 'صندوق روز مبادا و پژوهش',
    saved: 56900000,
    target: 60000000,
    deadlineLabel: '۳ بهمن',
    daysLeft: 34,
    deposits: [
      { id: 1, amount: 1500000, date: '۱ دی' },
      { id: 2, amount: 2400000, date: '۳ دی' },
      { id: 3, amount: 1000000, date: '۵ دی' },
    ],
  },
  chores: [
    { text: 'مرتب‌سازی میز کار', color: '#7c3aed' },
    { text: 'جارو کشیدن', color: '#db2777' },
    { text: 'شستن لباس‌ها', color: '#2563eb' },
    { text: 'آبیاری گیاهان', color: '#059669' },
    { text: 'خرید خانه', color: '#d97706' },
    { text: 'گردگیری اتاق', color: '#9333ea' },
    { text: 'چیدن قفسه کتاب', color: '#0d9488' },
    { text: 'استراحت و دمنوش', color: '#e11d48' },
  ],
  lastChore: '',
  birthdays: [
    { id: 1, name: 'آنا', date: '۱۱ دی', daysLeft: 11, candlesLit: 3, accent: '#f472b6', age: 27 },
    { id: 2, name: 'ثنا', date: '۲۶ دی', daysLeft: 27, candlesLit: 2, accent: '#38bdf8', age: 24 },
    { id: 3, name: 'رضا', date: '۱۲ اسفند', daysLeft: 74, candlesLit: 1, accent: '#a78bfa', age: 31 },
  ],
  plants: [
    { id: 1, name: 'پیله‌آ (سکه)', species: 'Pilea peperomioides', daysUntil: 4, interval: 5, moisture: 72, tone: 'emerald', kind: 'monstera' },
    { id: 2, name: 'کاکتوس طلایی', species: 'Echinocactus', daysUntil: 9, interval: 14, moisture: 86, tone: 'sage', kind: 'cactus' },
    { id: 3, name: 'پوتوس قلبی', species: 'Epipremnum aureum', daysUntil: 1, interval: 3, moisture: 38, tone: 'teal', kind: 'pothos' },
  ],
  gardenFlowers: [
    { id: 1, day: 'شنبه', kind: 'sakura', color: '#f472b6', note: 'مرور مقاله سلول‌های بنیادی', minutes: 45, x: 14, scale: 1.05 },
    { id: 2, day: 'یکشنبه', kind: 'lavender', color: '#a78bfa', note: 'مطالعه زبان انگلیسی', minutes: 35, x: 30, scale: 0.96 },
    { id: 3, day: 'دوشنبه', kind: 'sunflower', color: '#fbbf24', note: 'جمع‌بندی جداول SPSS', minutes: 60, x: 48, scale: 1.12 },
    { id: 4, day: 'سه‌شنبه', kind: 'lotus', color: '#38bdf8', note: 'مدیتیشن و یوگای صبحگاهی', minutes: 25, x: 66, scale: 1.0 },
    { id: 5, day: 'چهارشنبه', kind: 'tulip', color: '#fb7185', note: 'مرور پروتکل زیبایی', minutes: 40, x: 82, scale: 0.98 },
  ],
  pixelMoods: {},
  timelineBlocks: [
    { id: 1, title: 'یوگا، صبحانه و شروع آرام', startMin: 8 * 60, durationMin: 90, color: '#10b981', category: 'سلامت' },
    { id: 2, title: 'کار عمیق: پایان‌نامه و پژوهش', startMin: 10 * 60, durationMin: 120, color: '#8b5cf6', category: 'پژوهش' },
    { id: 3, title: 'استراحت و ناهار خانگی', startMin: 13 * 60, durationMin: 60, color: '#f59e0b', category: 'زندگی' },
    { id: 4, title: 'زبان انگلیسی / اسپانیایی', startMin: 16 * 60, durationMin: 75, color: '#3b82f6', category: 'زبان' },
    { id: 5, title: 'ژورنال شب و روتین پوستی', startMin: 21 * 60, durationMin: 60, color: '#ec4899', category: 'آرامش' },
  ],
  dailyLists: [
    {
      id: 'morning-prep',
      title: 'آماده‌سازی امروز',
      accent: '#38bdf8',
      items: [
        { id: 1, text: 'ضدآفتاب و روتین پوستی صبح', done: true },
        { id: 2, text: 'آماده‌سازی فایل‌های SPSS برای مرور', done: false },
        { id: 3, text: 'نوشیدن یک لیوان آب پیش از مطالعه', done: true },
      ],
    },
    {
      id: 'errands',
      title: 'خرید و پیگیری‌ها',
      accent: '#a78bfa',
      items: [
        { id: 11, text: 'شارژ اینترنت فیبر نوری', done: false },
        { id: 12, text: 'مرور ۲۰ فلش‌کارت اسپانیایی', done: false },
      ],
    },
  ],
  stepsByDay: {
    sat: 4200,
    sun: 6850,
    mon: 5400,
    tue: 7300,
    wed: 6200,
    thu: 4900,
    today: 5640,
  },
  stepsTarget: 8000,
  bookshelf: [
    {
      id: 1,
      title: 'Tomorrow & Tomorrow',
      faTitle: 'فردا، و فردا، و فردا',
      author: 'Gabrielle Zevin',
      total: 418,
      read: 258,
      color1: '#2563eb',
      color2: '#172554',
      cat: 'رمان',
      quote: 'بازی ساختن یعنی فرصتی تازه برای دوباره شروع کردن.',
    },
    {
      id: 2,
      title: 'Four Thousand Weeks',
      faTitle: 'چهار هزار هفته',
      author: 'Oliver Burkeman',
      total: 288,
      read: 96,
      color1: '#d97706',
      color2: '#78350f',
      cat: 'مدیریت زمان',
      quote: 'ارزش زمان به انجام همه کارها نیست، به انتخاب آگاهانه است.',
    },
    {
      id: 3,
      title: 'The Creative Act',
      faTitle: 'عمل خلاقانه',
      author: 'Rick Rubin',
      total: 432,
      read: 180,
      color1: '#dc2626',
      color2: '#7f1d1d',
      cat: 'خلاقیت',
      quote: 'توجه عمیق خودِ آفرینش است.',
    },
    {
      id: 4,
      title: 'Stem Cells & Skin',
      faTitle: 'سلول‌های بنیادی و پوست',
      author: 'Academic Ref',
      total: 520,
      read: 310,
      color1: '#059669',
      color2: '#064e3b',
      cat: 'پژوهش PhD',
      quote: 'نوسازی اپیدرم به تعادل میکرو-محیط سلولی وابسته است.',
    },
    {
      id: 5,
      title: 'Aesthetic Anatomy',
      faTitle: 'آناتومی بالینی زیبایی',
      author: 'Medical Atlas',
      total: 340,
      read: 215,
      color1: '#db2777',
      color2: '#500724',
      cat: 'پزشکی زیبایی',
      quote: 'شناخت لایه‌های عروقی ایمن‌ترین مسیر زیبایی طبیعی است.',
    },
    {
      id: 6,
      title: 'Atomic Habits',
      faTitle: 'عادت‌های اتمی',
      author: 'James Clear',
      total: 320,
      read: 290,
      color1: '#475569',
      color2: '#0f172a',
      cat: 'رشد فردی',
      quote: 'هویت تو از رأی‌های کوچک هر روز ساخته می‌شود.',
    },
  ],
  savingsJars: [
    {
      id: 'emergency',
      title: 'صندوق روز مبادا',
      subtitle: 'پشتیبان آرامش و پژوهش',
      saved: 56900000,
      target: 60000000,
      weeklyTarget: 1500000,
      color: '#10b981',
      deadline: '۳ بهمن',
      daysLeft: 34,
    },
    {
      id: 'trip',
      title: 'سفر گیلان و تفریح',
      subtitle: 'برنامه‌ریزی سفر',
      saved: 11200000,
      target: 15000000,
      weeklyTarget: 800000,
      color: '#38bdf8',
      deadline: '۲۲ دی',
      daysLeft: 23,
    },
    {
      id: 'workspace',
      title: 'ارتقای تجهیزات و لپ‌تاپ',
      subtitle: 'آینده پژوهش PhD',
      saved: 18500000,
      target: 55000000,
      weeklyTarget: 1200000,
      color: '#a78bfa',
      deadline: 'بهار ۱۴۰۷',
      daysLeft: 89,
    },
  ],
  upcomingBills: [
    { id: 1, title: 'اینترنت پرسرعت فیبر', amount: 380000, dueDays: 2, paid: false },
    { id: 2, title: 'باشگاه یوگا و تندرستی', amount: 1400000, dueDays: 6, paid: false },
    { id: 3, title: 'قبض موبایل و فضای ابری', amount: 420000, dueDays: 11, paid: false },
  ],
  weeklyReview: {
    weekLabel: 'بازبینی هفتهٔ جاری',
    wentWell: '',
    toImprove: '',
  },
  focusTimer: {
    mode: 'sprint',
    sessionsDone: 2,
    sessionsTarget: 6,
    totalMinutesToday: 50,
    activeTaskTitle: 'پیش‌نویس متدولوژی پایان‌نامه سرطان پوست',
  },
  dailyBudget: {
    spent: 350000,
    limit: 1200000,
  },
})

export function formatMinutesRange(startMin: number, durationMin: number): string {
  const fmt = (m: number) => {
    const clamped = ((m % 1440) + 1440) % 1440
    const hh = String(Math.floor(clamped / 60)).padStart(2, '0')
    const mm = String(clamped % 60).padStart(2, '0')
    return `${hh}:${mm}`
  }
  return `${fmt(startMin)} - ${fmt(startMin + durationMin)}`
}

export function computeSunArcPoint(minuteOfDay: number): { progress: number; xPct: number; yPct: number; isDay: boolean } {
  const start = 7 * 60
  const end = 22 * 60
  const clamped = Math.max(start, Math.min(end, minuteOfDay))
  const progress = (clamped - start) / (end - start)
  const xPct = 8 + progress * 84
  // Parabolic arc peaking cleanly at midday (progress = 0.45)
  const yPct = 76 - Math.sin(progress * Math.PI) * 52
  return {
    progress,
    xPct: Math.round(xPct * 10) / 10,
    yPct: Math.round(yPct * 10) / 10,
    isDay: minuteOfDay >= 6 * 60 && minuteOfDay < 19 * 60,
  }
}

export function calculateReadingFinishDays(total: number, read: number, pagesPerDay = 20): { remaining: number; daysLeft: number; pct: number } {
  const safeTotal = Math.max(1, total)
  const safeRead = Math.max(0, Math.min(safeTotal, read))
  const remaining = safeTotal - safeRead
  const daysLeft = remaining === 0 ? 0 : Math.ceil(remaining / Math.max(1, pagesPerDay))
  const pct = Math.round((safeRead / safeTotal) * 100)
  return { remaining, daysLeft, pct }
}

export interface HourlyOccupancySlot {
  hour: number
  label: string
  minutesOccupied: number
  pct: number
  color: string
}

export function computeHourlyOccupancy(
  blocks: TimelineBlock[],
  nowMinutes = 12 * 60,
  startHour = 8,
  endHour = 22
): {
  slots: HourlyOccupancySlot[]
  plannedMinutes: number
  freeMinutes: number
  completedMinutes: number
  blockCount: number
} {
  const slots: HourlyOccupancySlot[] = []
  const spanMinutes = Math.max(60, (endHour - startHour + 1) * 60)
  let plannedMinutes = 0
  let completedMinutes = 0

  for (const b of blocks || []) {
    const dur = Math.max(0, b.durationMin || 0)
    plannedMinutes += dur
    const endMin = (b.startMin || 0) + dur
    if (endMin <= nowMinutes) {
      completedMinutes += dur
    } else if ((b.startMin || 0) < nowMinutes) {
      completedMinutes += Math.max(0, nowMinutes - (b.startMin || 0))
    }
  }

  for (let hr = startHour; hr <= endHour; hr++) {
    const hStart = hr * 60
    const hEnd = hStart + 60
    let occupied = 0
    let dominantColor = 'rgba(148,163,184,0.22)'
    let bestOverlap = 0

    for (const b of blocks || []) {
      const bStart = b.startMin || 0
      const bEnd = bStart + Math.max(0, b.durationMin || 0)
      const overlap = Math.max(0, Math.min(hEnd, bEnd) - Math.max(hStart, bStart))
      if (overlap > 0) {
        occupied += overlap
        if (overlap >= bestOverlap) {
          bestOverlap = overlap
          dominantColor = b.color || '#8b5cf6'
        }
      }
    }

    const clampedOccupied = Math.min(60, occupied)
    slots.push({
      hour: hr,
      label: String(hr).padStart(2, '0'),
      minutesOccupied: clampedOccupied,
      pct: Math.round((clampedOccupied / 60) * 100),
      color: dominantColor,
    })
  }

  return {
    slots,
    plannedMinutes,
    freeMinutes: Math.max(0, spanMinutes - plannedMinutes),
    completedMinutes: Math.min(plannedMinutes, completedMinutes),
    blockCount: (blocks || []).length,
  }
}

export function formatTimerMmSs(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const mm = String(Math.floor(safe / 60)).padStart(2, '0')
  const ss = String(safe % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

export function computeSleepStats(sleepValues: number[]): {
  avgHours: number
  goalMin: number
  goalMax: number
  inGoal: boolean
} {
  const valid = (sleepValues || []).filter(v => typeof v === 'number' && Number.isFinite(v) && v > 0)
  if (!valid.length) {
    return { avgHours: 0, goalMin: 7, goalMax: 9, inGoal: false }
  }
  const avg = Math.round((valid.reduce((acc, v) => acc + v, 0) / valid.length) * 10) / 10
  return {
    avgHours: avg,
    goalMin: 7,
    goalMax: 9,
    inGoal: avg >= 7 && avg <= 9,
  }
}

