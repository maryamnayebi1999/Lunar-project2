import { todayIso } from './jalali'

export type GoalStatus = 'current' | 'completed' | 'paused' | 'future' | 'needs_confirmation'

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  current: 'جاری',
  completed: 'تکمیل‌شده',
  paused: 'متوقف موقت',
  future: 'آینده',
  needs_confirmation: 'نیازمند تأیید',
}

export const LIFE_AREAS = [
  { id: 'medical', title: 'پزشکی و بالینی', icon: '🩺', color: '#7fd6ff', focus: 'بالینی روزانه و مرور خطاها' },
  { id: 'migration', title: 'مهاجرت و PhD 2028', icon: '✈️', color: '#b894ff', focus: 'پوزیشن فول‌فاند علوم زیست‌پزشکی' },
  { id: 'research', title: 'پژوهش علمی', icon: '🔬', color: '#a5b4fc', focus: 'استخراج ارزش از پایان‌نامه سرطان پوست' },
  { id: 'aesthetic', title: 'پزشکی زیبایی', icon: '💉', color: '#ff9ad5', focus: 'کتابخانه آموزش تزریق زیبایی' },
  { id: 'tech', title: 'هوش مصنوعی و کد', icon: '💻', color: '#8dffb8', focus: 'پایتون، هوش مصنوعی پزشکی و گیت‌هاب' },
  { id: 'languages', title: 'انگلیسی و اسپانیایی', icon: '🗣️', color: '#ffd978', focus: 'آیلتس آکادمیک، OET و مکالمه اسپانیایی' },
  { id: 'health', title: 'سلامت و تناسب اندام', icon: '🧘‍♀️', color: '#6ee7b7', focus: 'مسیر ۸۰ ← ۶۶ کیلو با ثبات آرام' },
  { id: 'beauty', title: 'مراقبت پوست و مو', icon: '🪞', color: '#f9a8d4', focus: 'کنترل چربی/جوش و ترمیم موی بلوند' },
  { id: 'finance', title: 'استقلال مالی', icon: '💰', color: '#fcd34d', focus: 'بودجه، پس‌انداز و کلینیک آینده' },
  { id: 'culture', title: 'کتاب و سینما', icon: '📚', color: '#c4b5fd', focus: 'مطالعه، نقد فیلم و الهام خلاق' },
  { id: 'personal', title: 'همسر و روابط', icon: '💜', color: '#fda4af', focus: 'زمان باکیفیت و تعادل بدون فرسودگی' },
  { id: 'wellness', title: 'سلامت روان و پروژه ۱۸۰', icon: '🌙', color: '#e9d5ff', focus: 'ژورنال شبانه، عادت‌ها و شکرگزاری' },
] as const

export const ROYA_TASK_CATS = [
  'عمومی',
  'بالینی',
  'پژوهش',
  'مهاجرت و زبان',
  'زیبایی',
  'هوش مصنوعی',
  'سلامت و ورزش',
  'همسر و خانه',
  'مالی',
]

export const CLINICAL_SPECIALTIES = [
  'داخلی (Internal Medicine)',
  'اورژانس (Emergency)',
  'قلب و عروق (Cardiology)',
  'مغز و اعصاب (Neurology)',
  'پوست (Dermatology)',
  'غدد (Endocrinology)',
  'عفونی (Infectious Diseases)',
  'زنان و زایمان (OB/GYN)',
  'اطفال (Pediatrics)',
  'مراقبت‌های ویژه (Critical Care)',
  'پزشکی مبتنی بر شواهد (EBM)',
]

export const ROYA_PROFILE_DEFAULT = () => ({
  identity: {
    name: 'رویا (Roya)',
    age: 27,
    ageNeedsConfirm: true,
    profession: 'پزشک عمومی (General Practitioner)',
    gpa: '16.09 / 20',
    compulsoryServiceNote: 'سابقه اورژانس / بیمارستان امام حسن داراب — وضعیت طرح و مرخصی پویا',
    compulsoryNeedsConfirm: true,
    commitmentNote: 'تعهد ۷ ساله آموزش رایگان پزشکی — نیازمند بررسی وضعیت به‌روز',
    commitmentNeedsConfirm: true,
    hardware: 'لپ‌تاپ ویندوز (16GB RAM, GTX 1050) · آیفون · آیپد ایر ۱۱ اینچ + Apple Pencil',
    lunchPrepTime: '09:00',
    heightCm: 164,
    startWeightKg: 80,
    targetWeightKg: 66,
    lumiAcademyUrl: 'https://maryamnayebi1999.github.io/lumi-academy/#/',
  },
  project180: {
    startDate: todayIso(),
    targetDays: 180,
  },
  medical: {
    topics: CLINICAL_SPECIALTIES.map((name, i) => ({
      id: 'med-' + i,
      specialty: name,
      title: `مرور گایدلاین و کیس بالینی ${name.split('(')[0].trim()}`,
      status: 'queued' as 'queued' | 'studying' | 'mastered',
      lastReviewed: '',
      nextDue: '',
      notes: '',
    })),
    errors: [] as { id: number; date: string; topic: string; mistake: string; takeaway: string; reviewed: number }[],
  },
  migration: {
    targetYear: 2028,
    primaryGoal: 'دکتری فول‌فاند علوم زیست‌پزشکی (Biomedical Sciences)',
    primaryStatus: 'current' as GoalStatus,
    routes: [
      { id: 'phd-eu', title: 'PhD فول‌فاند اروپا و سوئیس', region: 'اروپا / سوئیس', status: 'current' as GoalStatus, notes: 'تمرکز: سلول‌های بنیادی، ترمیم پوست و سرطان پوست + Medical AI' },
      { id: 'phd-au', title: 'PhD یا مسیر بالینی استرالیا', region: 'استرالیا', status: 'future' as GoalStatus, notes: 'مقصد بلندمدت' },
      { id: 'phd-ca', title: 'PhD فول‌فاند کانادا', region: 'کانادا', status: 'current' as GoalStatus, notes: 'بررسی دانشگاه‌ها و سوپروایزرهای Tissue Engineering' },
      { id: 'oman-gp', title: 'اشتغال پزشکی در عمان (مسیر کوتاه‌مدت)', region: 'عمان', status: 'needs_confirmation' as GoalStatus, notes: 'گزینهٔ کوتاه‌مدت — نیازمند تأیید فعال‌سازی' },
    ],
    englishScores: {
      currentLevel: 'Intermediate (B1)',
      ieltsTarget: '7.5 Academic',
      ieltsCurrent: '',
      oetTarget: 'Grade B (Medicine)',
      oetCurrent: '',
    },
    docs: [
      { id: 'cv', title: 'رزومهٔ آکادمیک به‌روز (Academic CV)', done: false },
      { id: 'thesis-en', title: 'استخراج خلاصه و دستاوردهای پایان‌نامه سرطان پوست', done: false },
      { id: 'sop', title: 'انگیزه‌نامه (SOP) متمرکز بر پوست، بازسازی بافت و هوش مصنوعی', done: false },
      { id: 'rec', title: '۲ تا ۳ توصیه‌نامهٔ آکادمیک (Recommendation Letters)', done: false },
      { id: 'lang', title: 'مدرک زبان (IELTS Academic / OET Medicine)', done: false },
    ],
    applications: [] as {
      id: number
      university: string
      country: string
      supervisor: string
      program: string
      funding: string
      deadline: string
      status: 'researching' | 'contacted' | 'preparing' | 'submitted' | 'paused'
      notes: string
    }[],
  },
  research: {
    thesis: {
      title: 'پایان‌نامه پزشکی: سرطان پوست (Skin Cancer)',
      ruleNote: 'اولویت فعلی: استخراج حداکثری ارزش و مقاله از پایان‌نامهٔ فعلی پیش از شروع مقالهٔ کاملاً جدید.',
      assets: [
        { id: 'en-ver', title: 'نسخهٔ انگلیسی پایان‌نامه موجود', ready: true },
        { id: 'main-file', title: 'فایل اصلی پایان‌نامه موجود', ready: true },
        { id: 'spss', title: 'جداول و داده‌های SPSS موجود', ready: true },
        { id: 'ethics', title: 'کد اخلاق پژوهش موجود', ready: true },
        { id: 'team', title: 'همکاری در تیم پژوهشی', ready: true },
      ],
      milestones: [
        { id: 'm1', title: 'مرور و پالایش خروجی‌های SPSS پایان‌نامه', done: false },
        { id: 'm2', title: 'تدوین پیش‌نویس مقاله استخراج‌شده به انگلیسی', done: false },
        { id: 'm3', title: 'انتخاب ژورنال هدف و سابمیت نهایی', done: false },
      ],
    },
    scopingIdea: {
      title: 'Potentially Harmful Errors in AI-Generated Medical Advice for Patients: A Scoping Review',
      status: 'paused' as GoalStatus,
      notes: 'ایدهٔ پژوهشی ثبت‌شده — در انتظار تکمیل مرحلهٔ اول استخراج مقاله از پایان‌نامه.',
    },
    skills: [
      { id: 'pubmed', title: 'جست‌وجوی حرفه‌ای PubMed و مرور سیستماتیک', pct: 35 },
      { id: 'scoping', title: 'متدولوژی Scoping Review و ارزیابی نقادانه', pct: 25 },
      { id: 'spss', title: 'آمار زیستی و SPSS برای پژوهش پزشکی', pct: 40 },
      { id: 'pymed', title: 'Python برای پژوهش و تحلیل داده پزشکی', pct: 15 },
      { id: 'writing', title: 'نگارش علمی (Scientific Writing) و رفرنس‌دهی', pct: 30 },
    ],
    papers: [] as { id: number; title: string; year: string; topic: string; summary: string; status: 'to_read' | 'reading' | 'summarized' }[],
  },
  aesthetic: {
    brandTitle: 'کتابخانه آموزش تزریق زیبایی',
    completedCerts: ['بوتاکس (Botox)', 'فیلرهای پوستی (Dermal Fillers)', 'مزوتراپی', 'مزوژل', 'PRP'],
    curriculum: [
      { id: 'anat', title: 'آناتومی کاربردی صورت و لایه‌های عروقی', level: 'پیشرفته', done: false, notes: '' },
      { id: 'mdcodes', title: 'تکنیک‌های MD Codes و فیلر پیشرفته', level: 'پیشرفته', done: false, notes: '' },
      { id: 'comp', title: 'مدیریت عوارض (انسداد عروقی، هیالورونیداز، ندول)', level: 'حیاتی', done: false, notes: '' },
      { id: 'bio', title: 'بایواستیمولاتورها، PLLA و اسکین‌بوسترها', level: 'تخصصی', done: false, notes: '' },
      { id: 'laser', title: 'لیزر درمانی و زیبایی بازساختی (Regenerative)', level: 'تخصصی', done: false, notes: '' },
      { id: 'consult', title: 'ارزیابی چهره، اسکریپت مشاوره و ثبت قبل/بعد', level: 'بالینی', done: false, notes: '' },
    ],
    courseDestinations: [
      { id: 'tr', country: 'ترکیه', status: 'future' as GoalStatus },
      { id: 'ae', country: 'امارات (دبی)', status: 'future' as GoalStatus },
      { id: 'am', country: 'ارمنستان', status: 'future' as GoalStatus },
    ],
    financialScenarios: [
      { id: 'eq100', title: 'برآورد تجهیزات اولیه کلینیک زیبایی (~۱۰۰ میلیون تومان)', status: 'needs_confirmation' as GoalStatus, note: 'عدد برنامه‌ریزی تاریخی — نیازمند تأیید سرمایه فعلی' },
      { id: 'inv300', title: 'سناریوی سرمایه‌گذاری یک‌ساله (~۳۰۰ میلیون تومان)', status: 'needs_confirmation' as GoalStatus, note: 'عدد برنامه‌ریزی تاریخی — نیازمند تأیید سرمایه فعلی' },
    ],
  },
  tech: {
    level: 'مبتدی تا پیشرفته (Beginner → Medical AI)',
    stack: [
      { id: 'py', title: 'پایتون پایه و ساختارهای داده (رایگان / محلی)', stage: 'پایه', progress: 20, done: false },
      { id: 'ds', title: 'تحلیل داده پزشکی و مصورسازی (Pandas / Matplotlib)', stage: 'میانی', progress: 10, done: false },
      { id: 'ml', title: 'مبانی هوش مصنوعی و یادگیری ماشین (Scikit-learn)', stage: 'میانی', progress: 5, done: false },
      { id: 'dl', title: 'یادگیری عمیق و Medical AI (تصویربرداری پوست / PyTorch GTX 1050)', stage: 'پیشرفته', progress: 0, done: false },
      { id: 'web', title: 'توسعه وب (HTML/CSS/JS/React/TypeScript) و گیت‌هاب', stage: 'پروژه‌ها', progress: 25, done: false },
    ],
    projects: [
      { id: 'lumi', title: 'LUMI Academy (کهکشان آموزشی)', repo: 'maryamnayebi1999/lumi-academy', url: 'https://maryamnayebi1999.github.io/lumi-academy/#/', status: 'current' as GoalStatus },
      { id: 'lunar', title: 'LUNAR / Purple Moon (سیستم زندگی رویا)', repo: 'maryamnayebi1999/Lunar-project2', url: '', status: 'current' as GoalStatus },
    ],
  },
  languages: {
    englishTrack: 'B1 ← IELTS Academic / OET Medicine / نگارش علمی',
    spanishTrack: 'اسپانیایی: گرامر، واژگان و مکالمه روزمره تا سطح متوسط',
    englishCards: [
      { id: 'e1', q: 'Systematic vs. Scoping Review', a: 'Scoping review maps breadth of evidence; systematic review synthesizes focused clinical questions with bias appraisal.', box: 1 },
      { id: 'e2', q: 'OET Referral Letter Opening', a: 'I am writing to refer [Patient], who presented with…, for specialist dermatological assessment.', box: 1 },
      { id: 'e3', q: 'Post-inflammatory hyperpigmentation (PIH)', a: 'لک‌های تیرهٔ باقی‌مانده پس از التهاب یا جوش، نیازمند ضدآفتاب منظم و اکتیوهای ملایم غیرتحریک‌کننده.', box: 1 },
    ],
    spanishCards: [
      { id: 's1', q: '¿Cómo te sientes hoy?', a: 'امروز چه حسی داری؟ (Me siento tranquila y enfocada = احساس آرامش و تمرکز دارم)', box: 1 },
      { id: 's2', q: 'Necesito descansar un poco', a: 'نیاز دارم کمی استراحت کنم.', box: 1 },
      { id: 's3', q: 'Vamos paso a paso', a: 'قدم‌به‌قدم پیش می‌رویم.', box: 1 },
    ],
  },
  haircare: {
    profileNote: 'موی بلند دکلره‌شده، کف سر چرب و ساقه آسیب‌دیده/کشسان/نازک — هدف: ترمیم ساقه، کاهش شکستگی و سلامت اسکالپ.',
    steps: ['شست‌وشوی متعادل کف سر چرب', 'ماسک/پروتئین ملایم ساقه (بدون تماس با ریشه)', 'سرم حرارتی و آبرسان ساقه', 'ماساژ آرام اسکالپ', 'شانه‌زدن ملایم با دندانه درشت'],
    doneToday: {} as Record<string, boolean>,
  },
  personalLife: {
    husbandNote: 'حفظ زمان باکیفیت با همسر، تعادل کار و زندگی، تفریح و استراحت بدون احساس گناه.',
    dateIdeas: ['شام دنج و پیاده‌روی شبانه', 'تماشای فیلم منتخب با خوراکی خانگی', 'کافه‌گردی آخر هفته بدون کار و گوشی', 'برنامه‌ریزی سفر یا طبیعت‌گردی کوتاه'],
    qualityLog: [] as { id: number; date: string; title: string; mood: string }[],
  },
})

export function buildProfilePromptSummary(s: any): string {
  const r = s?.roya || ROYA_PROFILE_DEFAULT()
  const activeGoals = (s?.goals || []).filter((g: any) => (g.status || 'current') === 'current').slice(0, 6).map((g: any) => g.title).join('، ')
  const ownedProducts = (s?.products || []).map((p: any) => p.name).slice(0, 14).join('، ')
  const wLog = Object.entries(s?.health || {})
    .filter(([, v]: any) => v?.weight > 0)
    .sort()
  const curW = wLog.length ? (wLog[wLog.length - 1][1] as any).weight : r.identity.startWeightKg
  return `پروفایل کاربر: رویا (Roya)، پزشک عمومی ۲۷ ساله ایرانی (معدل ۱۶.۰۹).
اهداف کلیدی: دکتری فول‌فاند علوم زیست‌پزشکی تا ۲۰۲۸ (اروپا/استرالیا/کانادا/سوئیس؛ محور پوست، سلول‌های بنیادی، ترمیم، سرطان پوست و Medical AI)، ارتقای بالینی بدون تکرار مباحث تسلط‌یافته، استخراج ارزش از پایان‌نامه سرطان پوست پیش از مقالهٔ جدید، پروژهٔ زیبایی «کتابخانه آموزش تزریق زیبایی»، یادگیری پایتون و هوش مصنوعی پزشکی روی لپ‌تاپ GTX 1050 (ابزارهای رایگان)، انگلیسی (B1 به IELTS/OET) و اسپانیایی.
تندرستی و سبک زندگی: قد ${r.identity.heightCm}، وزن فعلی/ثبت‌شده حدود ${curW} و هدف ${r.identity.targetWeightKg} کیلو با ثبات آرام؛ آشپزی ناهار حدود ۹ صبح برای دو نفر، غذای ایرانی واقعی، مصرف کمتر ماهی و تن، علاقه به یوگا و تمرین خانگی.
پوست و مو: پوست چرب مستعد کومدون/جوش فک و گونه و PIH؛ موی بلند دکلره‌شده با ریشه چرب و ساقه شکننده. محصولات فعلی: ${ownedProducts || 'فهرست موجود رویا'}. هرگز برند The Ordinary یا محصولات تکراری را پیشنهاد نده.
تعادل و روان: پروژه ۱۸۰ (۳ موفقیت + ۱ مانع + درصد عادت + پیشنهاد فردا)، حفاظت از زمان باکیفیت با همسر و دوری از فرسودگی.
اهداف جاری ثبت‌شده: ${activeGoals || '—'}.
اصول پاسخگویی: اطلاعات تاریخی مثل اعداد سرمایه کلینیک یا وضعیت طرح را بدون تأیید فعلی فرض نگیر؛ هرگز رفرنس علمی یا گایدلاین پزشکی جعلی نساز.`
}
