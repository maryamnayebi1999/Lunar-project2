import { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
  Droplets,
  Dumbbell,
  MoonStar,
  Flower2,
  BookOpen,
  Laptop,
  SunMedium,
  Sparkles,
  PiggyBank,
  PhoneCall,
  Flame,
  Plus,
  Check,
  Pencil,
  ArrowUp,
  ChevronLeft,
  Plane,
  Microscope,
  Syringe,
  Languages,
  HeartPulse,
  Shield,
  BookMarked,
  RotateCcw,
  X,
  Play,
  Square,
  RotateCw,
} from 'lucide-react'
import { useLunar, gain, level, xpFor } from './store'
import { fa, todayIso, addDays } from './jalali'
import { sfx, burst, floatEmoji, emitToast, confetti } from './fx'
import { GoalStatus } from './profile'
import { StatusTag } from './sec_career'
import { ART, ZONE_ART, BannerSceneId } from './assets/art'
import {
  DEFAULT_PLANNER_WIDGETS,
  computeSunArcPoint,
  calculateReadingFinishDays,
  formatMinutesRange,
  computeSleepStats,
} from './plannerDefaults'
import {
  getUnifiedBookshelf,
  addBookToLibraryAndShelf,
  syncBookReadingProgress,
  removeBookEverywhere,
  type UnifiedShelfBook,
} from './libraryHelpers'

export { LandscapeBanner, type LandscapeTheme } from './HeroBannerEngine'

/* --------------------------------------------------------
   Shared Helper: Crisp Miniature Scene Charm for Habits
   -------------------------------------------------------- */
function SceneMiniCharm({ theme, lit, color }: { theme: BannerSceneId; lit: boolean; color: string }) {
  if (theme === 'koi') {
    return (
      <svg viewBox="0 0 28 28" className="habit-mini-charm" aria-hidden="true">
        <path d="M14 14 L24 10 A11 11 0 1 1 22 6 Z" fill={lit ? '#15803d' : 'rgba(22,101,52,0.45)'} />
        <g transform="translate(14,14)">
          {[0, 60, 120, 180, 240, 300].map(a => (
            <ellipse key={a} cx="0" cy="-4.5" rx="2.3" ry="5" fill={lit ? '#fbcfe8' : 'rgba(249,168,212,0.4)'} transform={`rotate(${a})`} />
          ))}
          <circle r="2.2" fill={lit ? '#fde047' : 'rgba(255,255,255,0.4)'} />
        </g>
      </svg>
    )
  }
  if (theme === 'village') {
    return (
      <svg viewBox="0 0 28 28" className="habit-mini-charm" aria-hidden="true">
        <rect x="11" y="2" width="6" height="3" rx="1" fill={lit ? '#ffd978' : '#94a3b8'} />
        <circle cx="14" cy="15" r="9.5" fill={lit ? color : 'rgba(148,163,184,0.28)'} stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
        <ellipse cx="11" cy="11.5" rx="2" ry="3.2" fill="#fff" opacity={lit ? 0.55 : 0.25} transform="rotate(-24 11 11.5)" />
      </svg>
    )
  }
  if (theme === 'galaxy') {
    return (
      <svg viewBox="0 0 28 28" className="habit-mini-charm" aria-hidden="true">
        <path
          d="M14 4 L16.6 10.6 L23.5 11 L18.2 15.6 L19.8 22.4 L14 18.6 L8.2 22.4 L9.8 15.6 L4.5 11 L11.4 10.6 Z"
          fill={lit ? '#fde047' : 'rgba(192,132,252,0.35)'}
          stroke={lit ? '#fffbe6' : 'rgba(255,255,255,0.35)'}
          strokeWidth="0.9"
        />
      </svg>
    )
  }
  if (theme === 'coral') {
    return (
      <svg viewBox="0 0 28 28" className="habit-mini-charm" aria-hidden="true">
        <path d="M5 18 Q14 7 23 18 Q14 23 5 18 Z" fill={lit ? '#f472b6' : 'rgba(148,163,184,0.35)'} />
        <circle cx="14" cy="15" r="4.2" fill={lit ? '#fffbe6' : '#cbd5e1'} />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 28 28" className="habit-mini-charm" aria-hidden="true">
      <path d="M14 26 L14 14" stroke={lit ? '#4ade80' : '#475569'} strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(14,12)">
        {[0, 72, 144, 216, 288].map(a => (
          <ellipse key={a} cx="0" cy="-4.5" rx="3" ry="4.8" fill={lit ? color : 'rgba(255,255,255,0.28)'} transform={`rotate(${a})`} />
        ))}
        <circle r="2.6" fill={lit ? '#fde047' : '#cbd5e1'} />
      </g>
    </svg>
  )
}

/* ========================================================
   Water Glass Widget (With Pouring Carafe & Bobbing Ice)
   ======================================================== */
export function WaterGlassWidget() {
  const [s, up] = useLunar()
  const [pouring, setPouring] = useState(false)
  const t = todayIso()
  const glasses = s.water?.[t] || 0
  const maxGlasses = 8
  const pct = Math.min(100, Math.round((glasses / maxGlasses) * 100))

  const addWater = (amount: number, e: any) => {
    up(d => {
      d.water[t] = Math.max(0, (d.water[t] || 0) + amount)
    })
    sfx.tap()
    burst(e.clientX || 100, e.clientY || 100, '#38bdf8', amount > 0 ? 16 : 8)
    if (amount > 0) {
      setPouring(true)
      sfx.pour()
      window.setTimeout(() => setPouring(false), 950)
      floatEmoji(e.clientX || 100, e.clientY || 100, '💧', 3)
      gain(2)
      emitToast('+۲ XP برای نوشیدن آب', `${fa(glasses + 1)} از ${fa(maxGlasses)} لیوان امروز`, 'xp')
    }
  }

  return (
    <div className="water-glass-card glass">
      <div className="row between" style={{ marginBottom: 8 }}>
        <div>
          <b className="card-kicker">نوشیدن آب</b>
          <small className="num water-sub-meta" style={{ display: 'block' }}>
            {fa(glasses)} از {fa(maxGlasses)} لیوان · {fa(((glasses * 250) / 1000).toFixed(2))} لیتر ·{' '}
            {glasses >= maxGlasses ? 'هدف کامل شد' : `${fa(maxGlasses - glasses)} لیوان مانده`}
          </small>
        </div>
        <span className="water-pct num">{fa(pct)}٪</span>
      </div>

      <div
        className={'water-visual-wrap clickable-bottle' + (pouring ? ' is-pouring' : '')}
        role="button"
        tabIndex={0}
        onClick={e => addWater(1, e)}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && addWater(1, e)}
        title="روی لیوان بزن (+۱ لیوان)"
        aria-label="نوشیدن یک لیوان آب"
      >
        <svg viewBox="0 0 64 56" className="water-carafe" aria-hidden="true">
          <path d="M 16 14 L 40 12 L 48 44 Q 44 50 28 50 Q 14 50 12 44 Z" fill="rgba(224,242,254,.38)" stroke="rgba(255,255,255,.78)" strokeWidth="2" />
          <path d="M 40 12 Q 48 10 52 16" fill="none" stroke="rgba(255,255,255,.78)" strokeWidth="2" strokeLinecap="round" />
          <path d="M 16 20 Q 10 24 10 34 Q 10 40 15 41" fill="none" stroke="rgba(255,255,255,.65)" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 16 28 Q 28 24 41 27 L 45 43 Q 38 47 28 47 Q 16 47 14 42 Z" fill="rgba(56,189,248,.62)" />
        </svg>
        <div className="pour-stream" aria-hidden="true" />

        <div className="glass-tumbler">
          <div className="liquid-level" style={{ height: `${Math.max(8, pct)}%` }}>
            <div className="liquid-surface" />
            <div className="ice-cube ice-1" />
            {pct > 35 && <div className="ice-cube ice-2" />}
            <div className="bubble b1" />
            <div className="bubble b2" />
            <div className="bubble b3" />
          </div>
        </div>
        <span className="tap-bottle-hint">روی لیوان بزن · +۱ لیوان</span>
      </div>

      <div className="water-actions">
        <button type="button" className="btn sm aibtn grow" onClick={e => addWater(1, e)}>
          <Droplets size={14} />
          <span>نوشیدن یک لیوان (+۱)</span>
        </button>
        <button type="button" className="btn sm ghost" onClick={e => addWater(-1, e)} disabled={glasses <= 0} aria-label="کم کردن یک لیوان">
          برگشت
        </button>
        <button
          type="button"
          className="btn sm ghost"
          onClick={() =>
            up(d => {
              d.water[t] = 0
            })
          }
          title="بازنشانی آب امروز"
          aria-label="بازنشانی"
        >
          <RotateCcw size={13} />
        </button>
      </div>
    </div>
  )
}

/* ========================================================
   Sleep Arc Slider Widget (Night Sky + Moon Knob + Capsules)
   ======================================================== */
export function SleepArcWidget() {
  const [s, up] = useLunar()
  const t = todayIso()
  const todaySleep = s.health?.[t]?.sleep || 0
  const [hours, setHours] = useState(todaySleep || 8)

  useEffect(() => {
    if (todaySleep > 0) setHours(todaySleep)
  }, [todaySleep])

  const setSleepValue = (val: number) => {
    const clamped = Math.max(0, Math.min(14, Math.round(val * 10) / 10))
    setHours(clamped)
    up(d => {
      d.health[t] = { ...(d.health[t] || {}), sleep: clamped }
    })
    sfx.tap()
  }

  const updateFromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = (rect.width * 110) / 220
    const centerY = (rect.height * 90) / 125
    const dx = x - centerX
    const dy = centerY - y
    const angleRad = Math.atan2(dy, dx)
    const angleDeg = (angleRad * 180) / Math.PI
    const clamped = Math.max(30, Math.min(150, angleDeg))
    const pct = (150 - clamped) / 120
    const val = Math.round(pct * 12 * 2) / 2
    setSleepValue(Math.max(4, Math.min(12, val)))
  }

  const todayDow = (new Date(t).getDay() + 1) % 7
  const dayNames = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
  const weekDays = dayNames.map((lbl, idx) => ({ lbl, d: addDays(t, idx - todayDow) }))
  const sleepValues = weekDays.map(w => (w.d === t ? hours : s.health?.[w.d]?.sleep || 0))
  const stats = computeSleepStats(sleepValues)

  const arcPct = Math.min(1, hours / 12)
  const angle = 150 - arcPct * 120
  const rad = (angle * Math.PI) / 180
  const cx = 110 + 72 * Math.cos(rad)
  const cy = 90 - 72 * Math.sin(rad)

  return (
    <div className="sleep-arc-card glass">
      <div className="row between" style={{ marginBottom: 4 }}>
        <div>
          <b className="card-kicker">خواب شبانه</b>
          <small className="num" style={{ display: 'block', opacity: 0.78 }}>
            میانگین {fa(stats.avgHours || hours)} ساعت · هدف {fa(stats.goalMin)} تا {fa(stats.goalMax)}
          </small>
        </div>
        <small className="num gold">{hours >= 7 && hours <= 9 ? 'خواب کافی و آرام' : 'نیازمند استراحت بیشتر'}</small>
      </div>

      <div className="sleep-arc-stage">
        <svg
          viewBox="0 0 220 125"
          className="sleep-arc-svg"
          onPointerDown={updateFromPointer}
          onPointerMove={e => e.buttons === 1 && updateFromPointer(e)}
        >
          <defs>
            <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#fda4af" />
            </linearGradient>
            <radialGradient id="sleepMoonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff9cc" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#fde047" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </radialGradient>
          </defs>

          {[
            [26, 28, 1.3, 0],
            [52, 16, 1, 0.8],
            [170, 22, 1.4, 1.4],
            [196, 40, 1, 0.3],
            [18, 66, 1.1, 1.9],
            [200, 74, 1.2, 2.2],
          ].map(([sx, sy, sr, sd], i) => (
            <circle key={i} cx={sx} cy={sy} r={sr} fill="#fef3c7" className="l-twinkle" style={{ animationDelay: `${sd}s`, animationDuration: '3.2s' }} />
          ))}

          {/* Dotted outer guide ticks */}
          <path d="M 38 90 A 72 72 0 0 1 182 90" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="12" strokeLinecap="round" />
          <path d="M 52 90 A 58 58 0 0 1 168 90" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
          <path
            d="M 38 90 A 72 72 0 0 1 182 90"
            fill="none"
            stroke="url(#arcGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray="226"
            strokeDashoffset={226 - 226 * arcPct}
            style={{ transition: 'stroke-dashoffset .45s cubic-bezier(.22,1,.36,1)' }}
          />
          <g transform={`translate(${cx}, ${cy})`} style={{ cursor: 'pointer', transition: 'transform .35s cubic-bezier(.22,1,.36,1)' }}>
            <circle r="24" fill="url(#sleepMoonGlow)" className="l-halo-pulse" />
            <circle r="13.5" fill="#fffdf0" stroke="#e9d5ff" strokeWidth="1.4" />
            <path d="M 2.5 -5.5 A 6.5 6.5 0 1 0 2.5 5.5 A 5 5 0 1 1 2.5 -5.5 Z" fill="#6366f1" />
          </g>
        </svg>

        <div className="sleep-readout">
          <span className="big-sleep-num num">{fa(hours)}h</span>
          <small>ماه را بکش یا تنظیم کن</small>
        </div>
      </div>

      {/* Smooth Sleep Duration Slider (Video 00:08) */}
      <div className="sleep-slider-box">
        <div className="row between" style={{ marginBottom: 4 }}>
          <label htmlFor="sleep-range-input">دیشب {fa(hours)} ساعت خوابیدم</label>
          <span className="num gold">{fa(hours)}h</span>
        </div>
        <input
          id="sleep-range-input"
          type="range"
          min="4"
          max="12"
          step="0.5"
          value={hours}
          onChange={e => setSleepValue(parseFloat(e.target.value))}
          className="sleep-range-inp"
          aria-label="ساعات خواب دیشب"
        />
      </div>

      <div className="sleep-presets">
        {[6, 7, 7.5, 8, 8.5, 9].map(hOpt => (
          <button key={hOpt} type="button" className={'chip sm' + (hours === hOpt ? ' on' : '')} onClick={() => setSleepValue(hOpt)}>
            {fa(hOpt)}h
          </button>
        ))}
      </div>

      <div className="week-sleep-pills">
        {weekDays.map(({ d, lbl }) => {
          const sVal = d === t ? hours : s.health?.[d]?.sleep || 0
          const isToday = d === t
          const lowSleep = sVal > 0 && sVal < 7
          return (
            <div key={d} className={'w-sleep-col' + (isToday ? ' today' : '')}>
              <div className="sleep-bar-wrap">
                <div
                  className="sleep-bar-fill"
                  style={{
                    height: `${Math.min(100, (sVal / 10) * 100)}%`,
                    background: lowSleep ? 'linear-gradient(180deg, #fde047, #f59e0b)' : undefined,
                  }}
                />
              </div>
              <small className="num">{sVal > 0 ? fa(sVal) : '—'}</small>
              <span className="w-day-label">{lbl}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ========================================================
   Life Balance Tri-Rings Widget
   ======================================================== */
export function LifeBalanceWidget({ onOpenArea }: { onOpenArea?: (areaId: string) => void }) {
  const [s] = useLunar()
  const t = todayIso()

  const waterScore = Math.min(1, (s.water?.[t] || 0) / 8)
  const sleepHours = s.health?.[t]?.sleep || 0
  const sleepScore = sleepHours >= 7 && sleepHours <= 9 ? 1 : sleepHours > 0 ? 0.7 : 0.3
  const bodyPct = Math.round(((waterScore + sleepScore) / 2) * 100)

  const moodScore = (s.health?.[t]?.mood || 0) > 0 ? 0.5 : 0
  const jScore = s.journal?.[t]?.grat || s.journal?.[t]?.text ? 0.5 : 0
  const mindPct = Math.round((moodScore + jScore) * 100)

  const tasks = s.tasks.filter((x: any) => x.date === t)
  const doneTasks = tasks.filter((x: any) => x.done).length
  const taskScore = tasks.length > 0 ? doneTasks / tasks.length : 0.6
  const lifePct = Math.round(taskScore * 100)

  const overall = Math.round((bodyPct + mindPct + lifePct) / 3)

  const cBody = 2 * Math.PI * 56
  const cMind = 2 * Math.PI * 42
  const cLife = 2 * Math.PI * 28

  return (
    <div className="life-balance-card glass">
      <div className="row between" style={{ marginBottom: 6 }}>
        <b className="card-kicker">تعادل زندگی</b>
        <small className="num gold">کل: {fa(overall)}٪</small>
      </div>

      <div className="balance-content-row">
        <div className="tri-rings-stage">
          <svg viewBox="0 0 140 140" className="tri-rings-svg">
            <circle cx="70" cy="70" r="56" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8.5" />
            <circle cx="70" cy="70" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8.5" />
            <circle cx="70" cy="70" r="28" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8.5" />

            <circle
              cx="70"
              cy="70"
              r="56"
              fill="none"
              stroke="#fb923c"
              strokeWidth="8.5"
              strokeLinecap="round"
              strokeDasharray={cBody}
              strokeDashoffset={cBody - (cBody * bodyPct) / 100}
              transform="rotate(-90 70 70)"
              style={{ transition: 'stroke-dashoffset .75s cubic-bezier(.22,1,.36,1)' }}
            />
            <circle
              cx="70"
              cy="70"
              r="42"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="8.5"
              strokeLinecap="round"
              strokeDasharray={cMind}
              strokeDashoffset={cMind - (cMind * mindPct) / 100}
              transform="rotate(-90 70 70)"
              style={{ transition: 'stroke-dashoffset .75s cubic-bezier(.22,1,.36,1) .08s' }}
            />
            <circle
              cx="70"
              cy="70"
              r="28"
              fill="none"
              stroke="#facc15"
              strokeWidth="8.5"
              strokeLinecap="round"
              strokeDasharray={cLife}
              strokeDashoffset={cLife - (cLife * lifePct) / 100}
              transform="rotate(-90 70 70)"
              style={{ transition: 'stroke-dashoffset .75s cubic-bezier(.22,1,.36,1) .16s' }}
            />
          </svg>
          <div className="balance-center-label">
            <b className="num">{fa(overall)}٪</b>
            <small>تعادل</small>
          </div>
        </div>

        <div className="balance-legend">
          <button type="button" className="legend-row" onClick={() => onOpenArea?.('body')}>
            <span className="dot" style={{ background: '#fb923c' }} />
            <span className="grow">بدن و تندرستی</span>
            <b className="num">{fa(bodyPct)}٪</b>
          </button>
          <button type="button" className="legend-row" onClick={() => onOpenArea?.('mind')}>
            <span className="dot" style={{ background: '#a78bfa' }} />
            <span className="grow">ذهن و آرامش</span>
            <b className="num">{fa(mindPct)}٪</b>
          </button>
          <button type="button" className="legend-row" onClick={() => onOpenArea?.('life')}>
            <span className="dot" style={{ background: '#facc15' }} />
            <span className="grow">کار و اهداف</span>
            <b className="num">{fa(lifePct)}٪</b>
          </button>
        </div>
      </div>
    </div>
  )
}

/* ========================================================
   The Year Board (Clean Lucide Icons + Goal Status)
   ======================================================== */
export function YearBoardWidget({ onOpenSection }: { onOpenSection?: (sectionId: string) => void }) {
  const [s] = useLunar()
  const [selectedYear, setSelectedYear] = useState('2028')

  const goals = s.goals || []
  const activeCount = goals.filter((g: any) => (g.status || 'current') === 'current').length
  const completedCount = goals.filter((g: any) => g.status === 'completed').length

  const yearPillars = [
    {
      id: 'phd',
      sec: 'migration',
      title: 'دکتری فول‌فاند علوم زیست‌پزشکی',
      note: 'اروپا / سوئیس / کانادا — سلول بنیادی و پوست',
      Icon: Plane,
      color: '#b894ff',
      progress: 40,
      status: 'current' as GoalStatus,
    },
    {
      id: 'thesis',
      sec: 'research',
      title: 'استخراج مقاله از پایان‌نامه سرطان پوست',
      note: 'پالایش داده‌های SPSS و پیش‌نویس انگلیسی',
      Icon: Microscope,
      color: '#a5b4fc',
      progress: 60,
      status: 'current' as GoalStatus,
    },
    {
      id: 'aesthetic',
      sec: 'aesthetic',
      title: 'کتابخانه آموزش تزریق زیبایی',
      note: 'تسلط بر آناتومی عروقی و پروتکل‌های عوارض',
      Icon: Syringe,
      color: '#ff9ad5',
      progress: 50,
      status: 'current' as GoalStatus,
    },
    {
      id: 'medai',
      sec: 'tech',
      title: 'هوش مصنوعی پزشکی و پایتون',
      note: 'یادگیری ماشین روی GTX 1050 و ابزارهای باز',
      Icon: Laptop,
      color: '#8dffb8',
      progress: 25,
      status: 'current' as GoalStatus,
    },
    {
      id: 'lang',
      sec: 'languages',
      title: 'آیلتس آکادمیک / OET و اسپانیایی',
      note: 'IELTS 7.5 + مکالمه روزمره اسپانیایی',
      Icon: Languages,
      color: '#ffd978',
      progress: 45,
      status: 'current' as GoalStatus,
    },
    {
      id: 'fitness',
      sec: 'health',
      title: 'مسیر تندرستی ۸۰ ← ۶۶ کیلوگرم',
      note: 'ناهار خانگی ۹ صبح و تمرین ملایم مستمر',
      Icon: HeartPulse,
      color: '#6ee7b7',
      progress: 35,
      status: 'current' as GoalStatus,
    },
  ]

  return (
    <div className="year-board-card glass">
      <div className="year-board-header">
        <div>
          <span className="year-kicker">چشم‌انداز بزرگ رویا</span>
          <h2 className="big-year-heading num">{selectedYear}</h2>
          <p className="year-subtext">
            {fa(activeCount)} هدف فعال · {fa(completedCount)} هدف محقق‌شده · یک قدم کوچک در هر روز
          </p>
        </div>

        <div className="year-tabs">
          {['2026', '2027', '2028'].map(y => (
            <button
              key={y}
              type="button"
              className={'y-tab num' + (selectedYear === y ? ' on' : '')}
              onClick={() => {
                setSelectedYear(y)
                sfx.tap()
              }}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      <div className="year-pillars-grid">
        {yearPillars.map(({ id, sec, title, note, Icon, color, progress, status }) => (
          <button key={id} type="button" className="pillar-card" style={{ ['--pc' as any]: color }} onClick={() => onOpenSection?.(sec)}>
            <div className="row between" style={{ marginBottom: 6 }}>
              <span className="pillar-icon-badge" style={{ color, background: `${color}1f` }}>
                <Icon size={17} />
              </span>
              <StatusTag status={status} />
            </div>
            <b className="pillar-title">{title}</b>
            <small className="pillar-note">{note}</small>
            <div className="meter thin" style={{ marginTop: 8 }}>
              <i style={{ width: `${progress}%`, background: color }} />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ========================================================
   Aesthetic Habits Board (Scene Bead-Chain + Lucide + Mini Charm)
   ======================================================== */
const HABIT_SPECS = [
  { id: 1, title: 'نوشیدن آب', metric: '۸ لیوان', Icon: Droplets, xp: 15, streak: 28, bg: 'rgba(56,189,248,0.12)', border: 'rgba(56,189,248,0.28)', glow: '#38bdf8' },
  { id: 2, title: 'ورزش و تحرک', metric: '۴۵ دقیقه', Icon: Dumbbell, xp: 25, streak: 14, bg: 'rgba(244,63,94,0.12)', border: 'rgba(244,63,94,0.28)', glow: '#f43f5e' },
  { id: 3, title: 'خواب باکیفیت', metric: '۸ ساعت', Icon: MoonStar, xp: 20, streak: 9, bg: 'rgba(168,85,247,0.12)', border: 'rgba(168,85,247,0.28)', glow: '#a855f7' },
  { id: 4, title: 'مدیتیشن و تنفس', metric: '۱۲ دقیقه', Icon: Flower2, xp: 15, streak: 17, bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.28)', glow: '#22c55e' },
  { id: 5, title: 'مطالعه کتاب', metric: '۲۰ صفحه', Icon: BookOpen, xp: 20, streak: 10, bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.28)', glow: '#f97316' },
  { id: 6, title: 'کار عمیق و پژوهش', metric: '۹۰ دقیقه', Icon: Laptop, xp: 30, streak: 16, bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.28)', glow: '#6366f1' },
  { id: 7, title: 'روتین پوستی صبح', metric: 'ضدآفتاب و سرم', Icon: SunMedium, xp: 10, streak: 47, bg: 'rgba(236,72,153,0.12)', border: 'rgba(236,72,153,0.28)', glow: '#ec4899' },
  { id: 8, title: 'روتین پوستی شب', metric: 'ترمیم و مرطوب‌کننده', Icon: Sparkles, xp: 10, streak: 19, bg: 'rgba(147,51,234,0.12)', border: 'rgba(147,51,234,0.28)', glow: '#9333ea' },
  { id: 9, title: 'روز بدون هزینه اضافه', metric: 'پس‌انداز هدفمند', Icon: PiggyBank, xp: 15, streak: 6, bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.28)', glow: '#10b981' },
  { id: 10, title: 'تماس با خانواده', metric: 'کیفیت رابطه', Icon: PhoneCall, xp: 15, streak: 12, bg: 'rgba(244,114,182,0.12)', border: 'rgba(244,114,182,0.28)', glow: '#f472b6' },
]

export function AestheticHabitsGrid({ onOpenHabits }: { onOpenHabits?: () => void }) {
  const [s, up] = useLunar()
  const t = todayIso()
  const sceneTheme: BannerSceneId = (s.settings?.landscapeTheme as BannerSceneId) || 'bloom'
  const [adding, setAdding] = useState(false)
  const [newTitle, setNewTitle] = useState('')

  const habits = s.habits || []
  const mergedCards = useMemo(() => {
    const claimedIds = new Set<any>()
    const findMatch = (sp: (typeof HABIT_SPECS)[number]) => {
      const byExactId = habits.find((h: any) => !claimedIds.has(h.id) && h.id === sp.id)
      if (byExactId) return byExactId
      const words = sp.title.split(' ').filter(w => w.length > 2)
      const byBestWords = habits.find((h: any) => {
        if (claimedIds.has(h.id) || !h.title) return false
        if (sp.id === 7) return h.title.includes('صبح') || h.title.includes('ضدآفتاب')
        if (sp.id === 8) return h.title.includes('شب') || h.title.includes('ترمیم')
        return words.some(w => h.title.includes(w))
      })
      return byBestWords
    }

    const base = HABIT_SPECS.map((sp, i) => {
      const matched = findMatch(sp)
      if (matched) claimedIds.add(matched.id)
      return {
        ...sp,
        id: matched?.id ?? sp.id,
        title: matched?.title || sp.title,
        done: Boolean(matched?.log?.[t]),
        metric: sp.id === 1 ? `${fa(s.water?.[t] || 0)}/۸ لیوان` : sp.id === 3 ? `${fa(s.health?.[t]?.sleep || 8)} ساعت` : sp.metric,
        idx: i,
      }
    })
    const extra = habits
      .filter((h: any) => !claimedIds.has(h.id))
      .map((h: any, i: number) => ({
        id: h.id,
        title: h.title,
        metric: 'عادت شخصی',
        Icon: Sparkles,
        xp: 15,
        streak: Object.keys(h.log || {}).length || 1,
        bg: 'rgba(167,139,250,0.12)',
        border: 'rgba(167,139,250,0.28)',
        glow: '#a78bfa',
        done: Boolean(h.log?.[t]),
        idx: HABIT_SPECS.length + i,
      }))
    return [...base, ...extra]
  }, [habits, s.water, s.health, t])

  const doneCount = mergedCards.filter(c => c.done).length

  const toggleTile = (item: any, e: any) => {
    const target = habits.find((h: any) => h.id === item.id)
    const willBeDone = target ? !target.log?.[t] : true

    up(d => {
      let hObj = d.habits.find((h: any) => h.id === item.id)
      if (!hObj) {
        hObj = { id: item.id, title: item.title, log: {} }
        d.habits.push(hObj)
      }
      if (hObj.log[t]) delete hObj.log[t]
      else hObj.log[t] = true
    })

    if (willBeDone) {
      sfx.done()
      burst(e.clientX || 200, e.clientY || 200, item.glow, 18)
      gain(item.xp, 2)
      emitToast(`+${fa(item.xp)} XP · عادت ثبت شد`, item.title, 'xp')
    } else {
      sfx.tap()
    }
  }

  const handleAddHabit = (e: any) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    up(d => {
      d.habits.push({ id: Date.now(), title: newTitle.trim(), log: {} })
    })
    setNewTitle('')
    setAdding(false)
    sfx.tap()
  }

  return (
    <div className="glass aesthetic-habits-panel">
      <div className="row between habits-header-row">
        <div>
          <b className="card-kicker">عادت‌های روزانه</b>
          <small className="num" style={{ display: 'block' }}>
            {fa(doneCount)} از {fa(mergedCards.length)} عادت امروز کامل شده است
          </small>
        </div>

        {/* Mini Bead-Chain matching active header theme (from reference videos) */}
        <div className="habits-bead-chain" aria-hidden="true">
          <span className="bead-line" />
          {mergedCards.slice(0, 10).map(c => (
            <span
              key={c.id}
              className={'bead-node' + (c.done ? ' on' : '')}
              style={{ ['--bglow' as any]: c.glow }}
              title={c.title}
            />
          ))}
        </div>

        <div className="row" style={{ gap: 6 }}>
          <button type="button" className="btn sm ghost" onClick={() => setAdding(a => !a)} title="افزودن عادت تازه">
            <Plus size={14} />
            <span>افزودن</span>
          </button>
          <button type="button" className="iconbtn" onClick={onOpenHabits}>
            <span>مدیریت</span>
            <ChevronLeft size={14} />
          </button>
        </div>
      </div>

      {adding && (
        <form onSubmit={handleAddHabit} className="row" style={{ gap: 6, marginBottom: 12 }}>
          <input className="inp sm grow" placeholder="عنوان عادت تازه…" value={newTitle} onChange={e => setNewTitle(e.target.value)} autoFocus />
          <button type="submit" className="btn sm">ذخیره</button>
          <button type="button" className="btn sm ghost" onClick={() => setAdding(false)}>لغو</button>
        </form>
      )}

      <div className="aesthetic-habits-grid">
        {mergedCards.map(it => {
          const IconComp = it.Icon
          return (
            <div
              key={`${it.id}-${it.idx}`}
              className={'pastel-habit-card' + (it.done ? ' done' : '')}
              style={{
                ['--hbg' as any]: it.bg,
                ['--hborder' as any]: it.border,
                ['--hglow' as any]: it.glow,
              }}
              onClick={e => toggleTile(it, e)}
            >
              <div className="habit-card-top">
                <span className="habit-ic-badge" style={{ color: it.glow, background: `${it.glow}1f` }}>
                  <IconComp size={16} />
                </span>
                <span className="habit-streak-meta num">
                  <Flame size={12} />
                  <span>{fa(it.streak)}</span>
                </span>
                <button
                  type="button"
                  className={'habit-check-btn' + (it.done ? ' on' : '')}
                  onClick={e => {
                    e.stopPropagation()
                    toggleTile(it, e)
                  }}
                  aria-label={it.title}
                >
                  {it.done && <Check size={13} strokeWidth={3} />}
                </button>
              </div>

              <div className="habit-card-bottom">
                <div className="grow" style={{ minWidth: 0 }}>
                  <b className="habit-title ell">{it.title}</b>
                  <small className="habit-metric ell">{it.done ? 'انجام شد' : it.metric}</small>
                </div>
                <SceneMiniCharm theme={sceneTheme} lit={it.done} color={it.glow} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ========================================================
   3D Wooden Bookshelf + Two-Page Open Book Modal (Persisted)
   ======================================================== */
export function WoodenBookshelfWidget({ onOpenLibrary }: { onOpenLibrary?: () => void }) {
  const [s, up] = useLunar()
  const books: UnifiedShelfBook[] = useMemo(
    () => getUnifiedBookshelf(s.books, s.planner?.bookshelf),
    [s.books, s.planner?.bookshelf]
  )
  const [activeBookId, setActiveBookId] = useState<number | null>(null)
  const [candleLit, setCandleLit] = useState(true)
  const [catBlink, setCatBlink] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newAuthor, setNewAuthor] = useState('')
  const [newPages, setNewPages] = useState('300')

  useEffect(() => {
    const id = setInterval(() => {
      setCatBlink(true)
      setTimeout(() => setCatBlink(false), 220)
    }, 4200)
    return () => clearInterval(id)
  }, [])

  const activeBook = useMemo(() => books.find(b => b.id === activeBookId) || null, [books, activeBookId])
  const finishedCount = books.filter(b => b.read >= b.total).length + 6
  const featuredBooks = books.slice(0, 2)
  const spineBooks = books.slice(2)

  const setPages = (bookId: number, nextRead: number, e?: any) => {
    const book = books.find(b => b.id === bookId)
    if (!book) return
    const clamped = Math.max(0, Math.min(book.total, Math.round(nextRead)))
    const delta = clamped - book.read
    up(d => {
      syncBookReadingProgress(d, bookId, clamped)
    })
    sfx.page()
    if (delta > 0) {
      if (e) burst(e.clientX || 240, e.clientY || 240, '#ffd978', 12)
      gain(delta >= 20 ? 15 : 8)
      emitToast(`+${fa(delta)} صفحه ثبت شد`, book.faTitle, 'xp')
      if (clamped >= book.total && book.read < book.total) {
        confetti()
        emitToast('تبریک! کتاب تمام شد', book.faTitle, 'trophy')
      }
    }
  }

  const updateQuote = (bookId: number, quote: string) => {
    const book = books.find(b => b.id === bookId)
    if (!book) return
    up(d => {
      syncBookReadingProgress(d, bookId, book.read, quote)
    })
  }

  const addBook = (e: any) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const total = Math.max(20, parseInt(newPages, 10) || 280)
    up(d => {
      addBookToLibraryAndShelf(d, {
        title: newTitle.trim(),
        author: newAuthor.trim() || 'کتابخانه رویا',
        pages: total,
      })
    })
    setNewTitle('')
    setNewAuthor('')
    setNewPages('300')
    setAdding(false)
    sfx.tap()
    emitToast('کتاب به قفسه و کتابخانه اضافه شد', newTitle.trim(), 'xp')
  }

  const paceInfo = activeBook ? calculateReadingFinishDays(activeBook.total, activeBook.read, 20) : null

  return (
    <div className="glass wooden-bookshelf-card">
      <div className="row between" style={{ marginBottom: 8, padding: '0 4px' }}>
        <div>
          <b className="card-kicker">قفسهٔ کتاب‌های رویا</b>
          <small className="num" style={{ display: 'block' }}>
            {fa(finishedCount)} کتاب مطالعه شده · روی هر کتاب برای ثبت صفحات کلیک کن
          </small>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className="btn sm ghost" onClick={() => setAdding(a => !a)}>
            <Plus size={14} />
            <span>کتاب جدید</span>
          </button>
          <button type="button" className="iconbtn" onClick={onOpenLibrary}>
            <span>کتابخانه</span>
            <ChevronLeft size={14} />
          </button>
        </div>
      </div>

      {adding && (
        <form onSubmit={addBook} className="inline-add-box" style={{ marginBottom: 12 }}>
          <input className="inp sm" placeholder="نام کتاب…" value={newTitle} onChange={e => setNewTitle(e.target.value)} autoFocus />
          <input className="inp sm" placeholder="نویسنده" value={newAuthor} onChange={e => setNewAuthor(e.target.value)} />
          <input className="inp sm num" type="number" min="20" placeholder="تعداد صفحات" value={newPages} onChange={e => setNewPages(e.target.value)} />
          <button type="submit" className="btn sm">افزودن</button>
        </form>
      )}

      {/* Dual Timber Bookshelf Stage (Top Featured Covers + Bottom Spines, Plaque, Candle, Cat) */}
      <div className="bookshelf-stage">
        {/* TOP SHELF: Featured Front-Facing Books + Side Spines + Plant */}
        <div className="shelf-tier top-tier">
          <div className="shelf-featured-row">
            {featuredBooks.map(fb => {
              const pct = Math.round((fb.read / Math.max(1, fb.total)) * 100)
              return (
                <button
                  key={fb.id}
                  type="button"
                  className="featured-book-item"
                  onClick={() => {
                    setActiveBookId(fb.id)
                    sfx.tap()
                  }}
                >
                  <div className="featured-book-cover" style={{ background: `linear-gradient(155deg, ${fb.color1}, ${fb.color2})` }}>
                    {fb.cover && (
                      <img src={fb.cover} alt="" className="featured-cover-photo" referrerPolicy="no-referrer" loading="lazy" />
                    )}
                    <span className="cover-ribbon" />
                    <b className="cover-name">{fb.title}</b>
                    <small className="cover-author ell">{fb.author}</small>
                    <div className="cover-waves" aria-hidden="true" />
                  </div>
                  <div className="featured-book-meta">
                    <b className="ell">{fb.faTitle}</b>
                    <small className="num">صفحه {fa(fb.read)} از {fa(fb.total)} ({fa(pct)}٪)</small>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
        <div className="wooden-shelf-plank">
          <div className="plank-highlight" />
          <div className="plank-shadow" />
        </div>

        {/* BOTTOM SHELF: Spines + Annual Goal Frame + Candle + Black Cat */}
        <div className="shelf-books-row">
          {spineBooks.map(b => (
            <button
              key={b.id}
              type="button"
              className="shelf-book-spine"
              style={{ background: `linear-gradient(180deg, ${b.color1}, ${b.color2})` }}
              onClick={() => {
                setActiveBookId(b.id)
                sfx.tap()
              }}
              title={`${b.faTitle} — ${fa(b.read)}/${fa(b.total)} صفحه`}
            >
              <div className="spine-ribbon" />
              <span className="spine-title">{b.title}</span>
              <span className="spine-pages num">{fa(Math.round((b.read / Math.max(1, b.total)) * 100))}%</span>
            </button>
          ))}

          {/* Shelf Decor: Goal Plaque + Glowing Candle SVG + Blinking Cat SVG */}
          <div className="shelf-accessories">
            <div className="shelf-goal-plaque" title="هدف مطالعه امسال">
              <strong className="num">{fa(finishedCount)}</strong>
              <small className="num">از ۱۲ هدف</small>
            </div>

            <button
              type="button"
              className={'shelf-candle' + (candleLit ? ' lit' : '')}
              onClick={() => {
                setCandleLit(!candleLit)
                sfx.tap()
              }}
              title="روشن و خاموش کردن شمع مطالعه"
              aria-label="شمع مطالعه"
            >
              <svg viewBox="0 0 32 48" className="candle-svg" aria-hidden="true">
                {candleLit && (
                  <>
                    <circle cx="16" cy="11" r="10" fill="rgba(251,191,36,0.34)" className="l-halo-pulse" />
                    <path d="M16 4 C19 9 19.5 14 16 15.5 C12.5 14 13 9 16 4 Z" fill="#fde047" className="candle-flame-anim" />
                  </>
                )}
                <line x1="16" y1="15" x2="16" y2="19" stroke="#334155" strokeWidth="1.5" />
                <rect x="9" y="19" width="14" height="25" rx="3" fill="#fef3c7" />
                <path d="M9 22 Q13 26 16 22 Q19 25 23 22 L23 19 L9 19 Z" fill="#fffbeb" />
              </svg>
            </button>

            <button
              type="button"
              className="shelf-cat"
              onClick={e => {
                sfx.tap()
                burst(e.clientX || 150, e.clientY || 150, '#ffd978', 12)
                floatEmoji(e.clientX || 150, e.clientY || 150, '🐾', 3)
                gain(1)
              }}
              title="ناز کردن ماهک"
              aria-label="گربه ماهک"
            >
              <svg viewBox="0 0 40 42" className="cat-svg" aria-hidden="true">
                {/* Tail */}
                <path d="M 30 35 Q 38 30 35 20" fill="none" stroke="#1e1b2e" strokeWidth="3.5" strokeLinecap="round" />
                {/* Body & Head */}
                <ellipse cx="20" cy="30" rx="11" ry="10" fill="#1e1b2e" />
                <circle cx="20" cy="17" r="8.5" fill="#1e1b2e" />
                {/* Ears */}
                <polygon points="12.5,14 11,4 18,10" fill="#1e1b2e" />
                <polygon points="27.5,14 29,4 22,10" fill="#1e1b2e" />
                <polygon points="13.2,12 12.2,6.5 16.5,10" fill="#f472b6" opacity="0.45" />
                <polygon points="26.8,12 27.8,6.5 23.5,10" fill="#f472b6" opacity="0.45" />
                {/* Blinking Amber Eyes */}
                <ellipse cx="16.8" cy="17" rx="1.6" ry={catBlink ? 0.25 : 1.7} fill="#fde047" />
                <ellipse cx="23.2" cy="17" rx="1.6" ry={catBlink ? 0.25 : 1.7} fill="#fde047" />
                {/* Nose */}
                <polygon points="19,19.5 21,19.5 20,20.8" fill="#f9a8d4" />
              </svg>
            </button>
          </div>
        </div>

        <div className="wooden-shelf-plank">
          <div className="plank-highlight" />
          <div className="plank-shadow" />
        </div>
      </div>

      {/* Two-Page Open Book Spread Modal rendered in document.body to avoid glass overflow clipping */}
      {activeBook && paceInfo && createPortal(
        <div className="book-spread-overlay" onClick={() => setActiveBookId(null)}>
          <div className="book-spread-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label={activeBook.faTitle}>
            <button type="button" className="spread-close-btn" onClick={() => setActiveBookId(null)} aria-label="بستن کتاب">
              <X size={16} />
            </button>

            {/* Left Page: Quote & Reflection */}
            <div className="book-page book-page-left">
              <div className="page-header-box">
                <BookMarked size={18} />
                <span>از کتابخانهٔ تو</span>
                <b className="num">{fa(paceInfo.pct)}٪ مطالعه شده</b>
              </div>
              <label className="page-quote-label" htmlFor="book-quote-input">
                چه جمله یا فکری از این کتاب با تو ماند؟
              </label>
              <textarea
                id="book-quote-input"
                className="page-lined-textarea"
                placeholder="جمله‌ای که دوست داشتی یا نکتهٔ کلیدی را اینجا بنویس…"
                value={activeBook.quote || ''}
                onChange={e => updateQuote(activeBook.id, e.target.value)}
              />
            </div>

            {/* Right Page: Big Page Counter, Slider & Increments */}
            <div className="book-page book-page-right">
              <div>
                <h3 className="spread-book-title">{activeBook.faTitle}</h3>
                <small className="spread-book-author">{activeBook.title} · {activeBook.author}</small>
              </div>

              <div className="spread-page-counter num">
                <strong>{fa(activeBook.read)}</strong>
                <span>از {fa(activeBook.total)} صفحه</span>
              </div>

              <input
                type="range"
                min={0}
                max={activeBook.total}
                value={activeBook.read}
                onChange={e => setPages(activeBook.id, Number(e.target.value))}
                className="spread-range"
                aria-label="تعداد صفحات خوانده شده"
              />

              <div className="spread-quick-btns">
                {[5, 10, 25].map(step => (
                  <button key={step} type="button" className="spread-step-btn num" onClick={e => setPages(activeBook.id, activeBook.read + step, e)}>
                    +{fa(step)}
                  </button>
                ))}
              </div>

              <p className="spread-pace-note num">
                {paceInfo.remaining === 0
                  ? 'این کتاب را با موفقیت تمام کرده‌ای!'
                  : `${fa(paceInfo.remaining)} صفحه مانده؛ با روزی ۲۰ صفحه تا ${fa(paceInfo.daysLeft)} روز دیگر تمام می‌شود.`}
              </p>

              <div className="spread-footer-actions row" style={{ gap: 8 }}>
                <button
                  type="button"
                  className="spread-finish-btn"
                  style={{ flex: 1 }}
                  onClick={e => setPages(activeBook.id, activeBook.total, e)}
                  disabled={paceInfo.remaining === 0}
                >
                  {paceInfo.remaining === 0 ? 'تمام شده ✓' : 'علامت‌گذاری به‌عنوان تمام‌شده'}
                </button>
                <button
                  type="button"
                  className="btn sm ghost"
                  onClick={() => {
                    const idToRemove = activeBook.id
                    setActiveBookId(null)
                    up(d => {
                      removeBookEverywhere(d, idToRemove)
                    })
                  }}
                >
                  حذف از قفسه
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

/* ========================================================
   Forest / Orchard of Growth Widget (With Generated Backdrop)
   ======================================================== */
export function ForestTreeWidget() {
  const [s] = useLunar()
  const lv = level(s.xp)
  const currentLevelXp = s.xp - xpFor(lv)
  const nextLevelXp = xpFor(lv + 1) - xpFor(lv)
  const pct = Math.min(100, Math.round((currentLevelXp / Math.max(1, nextLevelXp)) * 100))
  const [flutter, setFlutter] = useState(false)

  const tapTree = (e: any) => {
    setFlutter(true)
    setTimeout(() => setFlutter(false), 900)
    sfx.chime()
    burst(e.clientX || 200, e.clientY || 200, '#ff9ec4', 18)
    gain(2)
  }

  return (
    <div className="glass forest-tree-card" onClick={tapTree} title="روی درخت بزن تا شکوفه‌ها ببارند">
      <img src={ART.orchardGrove} alt="" aria-hidden="true" className="forest-backdrop-img" referrerPolicy="no-referrer" />
      <div className="forest-backdrop-scrim" aria-hidden="true" />

      <div className="forest-fg">
        <div className="row between" style={{ marginBottom: 4 }}>
          <div>
            <b className="card-kicker">باغ و درخت رشد</b>
            <small className="num" style={{ display: 'block' }}>
              سطح {fa(lv)} · {fa(Math.max(0, nextLevelXp - currentLevelXp))} XP تا شکوفایی بعدی
            </small>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <span className="forest-stat num">
              <Flame size={13} /> {fa(s.streak || 1)}
            </span>
            <span className="forest-stat num">
              <Shield size={13} /> {fa(Math.max(1, Math.floor(lv / 2)))}
            </span>
          </div>
        </div>

        <div className={'forest-tree-stage' + (flutter ? ' fluttering' : '')}>
          <svg viewBox="0 0 200 160" className="tree-svg" aria-hidden="true">
            <defs>
              <radialGradient id="treeCrownG" cx="50%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#ffb3cc" />
                <stop offset="50%" stopColor="#f472b6" />
                <stop offset="100%" stopColor="#db2777" />
              </radialGradient>
              <radialGradient id="treeShadow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(0,0,0,0.3)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0)" />
              </radialGradient>
            </defs>

            <ellipse cx="100" cy="148" rx="60" ry="8" fill="url(#treeShadow)" />
            <path d="M 94 148 L 96 108 Q 88 92 78 84 L 84 82 Q 95 90 98 104 L 102 104 Q 106 88 120 78 L 124 82 Q 112 90 104 108 L 106 148 Z" fill="#5c3826" />
            <circle cx="100" cy="62" r="38" fill="url(#treeCrownG)" opacity="0.96" />
            <circle cx="70" cy="74" r="28" fill="#ff9ec4" opacity="0.92" />
            <circle cx="130" cy="72" r="28" fill="#f472b6" opacity="0.92" />
            <circle cx="86" cy="48" r="24" fill="#ffd1e3" opacity="0.95" />
            <circle cx="116" cy="50" r="22" fill="#ffd1e3" opacity="0.95" />

            {[
              [76, 56], [98, 42], [122, 58], [64, 82], [102, 78], [136, 76], [88, 70], [114, 68],
            ].map(([bx, by], i) => (
              <circle key={i} cx={bx} cy={by} r="3.2" fill="#fff5f8" className="l-twinkle" style={{ animationDelay: `${i * 0.3}s` }} />
            ))}
          </svg>

          <div className="sakura-petals-wrap" aria-hidden="true">
            {[...Array(6)].map((_, i) => (
              <span key={i} className="sakura-svg-petal" style={{ left: `${18 + i * 13}%`, animationDelay: `${i * 0.75}s` }} />
            ))}
          </div>
        </div>

        <div className="forest-xp-meter-wrap">
          <div className="row between num" style={{ fontSize: 12, marginBottom: 4 }}>
            <span>{fa(currentLevelXp)} از {fa(nextLevelXp)} XP</span>
            <b className="gold">{fa(pct)}٪</b>
          </div>
          <div className="meter thin">
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ========================================================
   Interactive Zen Breathe Mandala Widget (Live Countdown)
   ======================================================== */
export function BreatheMandalaWidget() {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in')
  const [durationMin, setDurationMin] = useState(1)
  const [running, setRunning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(60)

  useEffect(() => {
    if (!running) {
      setSecondsLeft(durationMin * 60)
      return
    }
    const phaseId = setInterval(() => {
      setPhase(p => (p === 'in' ? 'hold' : p === 'hold' ? 'out' : 'in'))
    }, 4000)
    const secId = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setRunning(false)
          sfx.chime()
          gain(10)
          emitToast('یک دقیقه آرامش کامل شد', '+۱۰ XP برای تنفس آگاهانه', 'xp')
          return durationMin * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      clearInterval(phaseId)
      clearInterval(secId)
    }
  }, [running, durationMin])

  const phaseLabel = phase === 'in' ? 'دم عمیق…' : phase === 'hold' ? 'مکث آرام…' : 'بازدم رها…'
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="glass breathe-mandala-card">
      <div className="row between" style={{ marginBottom: 6 }}>
        <div>
          <b className="card-kicker">تنفس و آرامش</b>
          <small style={{ display: 'block' }}>یک دقیقه کافی است · {fa(mm)}:{fa(ss)}</small>
        </div>
        <div className="breathe-dur-chips">
          {[1, 3, 5].map(m => (
            <button
              key={m}
              type="button"
              className={'chip sm num' + (durationMin === m ? ' on' : '')}
              onClick={() => {
                setDurationMin(m)
                setRunning(false)
                setSecondsLeft(m * 60)
              }}
            >
              {fa(m)} دقیقه
            </button>
          ))}
        </div>
      </div>

      <div className="breathe-mandala-stage">
        <div className={'mandala-circle-wrap ' + (running ? `phase-${phase}` : 'idle')}>
          <svg viewBox="0 0 120 120" className="breathe-mandala-svg">
            <defs>
              <linearGradient id="petalG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="50%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="48" fill="rgba(192,132,252,0.15)" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map(ang => (
              <ellipse key={ang} cx="60" cy="38" rx="14" ry="22" fill="url(#petalG)" opacity="0.6" transform={`rotate(${ang} 60 60)`} />
            ))}
            <circle cx="60" cy="60" r="16" fill="#fff" opacity="0.92" />
          </svg>
        </div>

        <div className="breathe-prompt">
          <b>{running ? phaseLabel : 'برای شروع تنفس آگاهانه کلیک کن'}</b>
          <button
            type="button"
            className="btn sm aibtn"
            style={{ marginTop: 8 }}
            onClick={() => {
              setRunning(r => !r)
              sfx.tap()
            }}
          >
            {running ? <Square size={13} /> : <Play size={13} />}
            <span>{running ? 'توقف' : 'شروع تنفس'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

/* ========================================================
   Top 3 Today & Sun-Path Schedule Sky Curve (Persisted!)
   ======================================================== */
export function DailyScheduleWidget({ onOpenTasks }: { onOpenTasks?: () => void }) {
  const [s, up] = useLunar()
  const top3 = s.planner?.top3?.length ? s.planner.top3 : DEFAULT_PLANNER_WIDGETS().top3
  const blocks = s.planner?.timelineBlocks?.length ? s.planner.timelineBlocks : DEFAULT_PLANNER_WIDGETS().timelineBlocks
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [addingTop3, setAddingTop3] = useState(false)
  const [newTop3, setNewTop3] = useState('')

  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const sunPt = computeSunArcPoint(nowMinutes)

  const toggleTask = (id: string, e: any) => {
    let becameDone = false
    up(d => {
      const target = d.planner.top3.find((k: any) => k.id === id)
      if (!target) return
      becameDone = !target.done
      target.done = becameDone
    })
    if (becameDone) {
      sfx.done()
      burst(e.clientX || 200, e.clientY || 200, '#ffd978', 16)
      gain(15, 2)
      emitToast('+۱۵ XP · اقدام طلایی تکمیل شد', 'آفرین رویا جان', 'xp')
    } else {
      sfx.tap()
    }
  }

  const startEdit = (id: string, curTitle: string, e: any) => {
    e.stopPropagation()
    setEditingId(id)
    setEditText(curTitle)
  }

  const saveEdit = (id: string, e: any) => {
    e.preventDefault()
    if (editText.trim()) {
      up(d => {
        const target = d.planner.top3.find((k: any) => k.id === id)
        if (target) target.title = editText.trim()
      })
    }
    setEditingId(null)
    sfx.tap()
  }

  const promoteUp = (idx: number, e: any) => {
    e.stopPropagation()
    if (idx <= 0) return
    up(d => {
      const arr = d.planner.top3
      const [moved] = arr.splice(idx, 1)
      arr.splice(idx - 1, 0, moved)
    })
    sfx.tap()
  }

  const handleAddTop3 = (e: any) => {
    e.preventDefault()
    if (!newTop3.trim()) return
    up(d => {
      d.planner.top3.push({ id: `t${Date.now()}`, title: newTop3.trim(), done: false, cat: 'امروز' })
    })
    setNewTop3('')
    setAddingTop3(false)
    sfx.tap()
  }

  const doneCount = top3.filter(k => k.done).length
  const goCount = Math.max(0, top3.length - doneCount)

  return (
    <div className="glass daily-schedule-card">
      <div className="schedule-split-row">
        {/* Top 3 Priorities Checklist (Persisted) */}
        <div className="top3-column">
          <div className="row between" style={{ marginBottom: 8 }}>
            <div>
              <b className="card-kicker">۳ اقدام طلایی امروز</b>
              <small className="num" style={{ display: 'block' }}>
                {fa(doneCount)} انجام‌شده · {fa(goCount)} باقی‌مانده
              </small>
            </div>
            {/* Warm Sunrise Horizon SVG from Video 1 */}
            <svg viewBox="0 0 40 24" width="36" height="22" aria-hidden="true">
              <path d="M 6 19 A 14 14 0 0 1 34 19" fill="none" stroke="#fbbf24" strokeWidth="1.5" opacity="0.5" />
              <circle cx="20" cy="18" r="6.5" fill="#fde047" />
              <line x1="2" y1="19" x2="38" y2="19" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>

          <div className="top3-list">
            {top3.slice(0, 4).map((item, idx) => (
              <div
                key={item.id}
                className={'top3-item' + (idx === 0 && !item.done ? ' hero-priority' : '') + (item.done ? ' done' : '')}
                onClick={e => editingId !== item.id && toggleTask(item.id, e)}
              >
                <button
                  type="button"
                  className={'tick' + (item.done ? ' on' : '')}
                  onClick={e => {
                    e.stopPropagation()
                    toggleTask(item.id, e)
                  }}
                  aria-label={item.title}
                >
                  {item.done ? <Check size={12} strokeWidth={3} /> : <span className="num" style={{ fontSize: 11 }}>{fa(idx + 1)}</span>}
                </button>

                {editingId === item.id ? (
                  <form onSubmit={e => saveEdit(item.id, e)} className="row grow" style={{ gap: 4 }} onClick={e => e.stopPropagation()}>
                    <input className="inp sm grow" value={editText} onChange={e => setEditText(e.target.value)} autoFocus />
                    <button type="submit" className="btn sm">ذخیره</button>
                  </form>
                ) : (
                  <>
                    <div className="grow" style={{ minWidth: 0 }}>
                      <span className="top3-text ell">{item.title}</span>
                      <small className="top3-cat">{item.cat}</small>
                    </div>
                    <div className="top3-mini-actions">
                      {idx > 0 && (
                        <button type="button" className="x sm" onClick={e => promoteUp(idx, e)} title="اولویت بالاتر" aria-label="اولویت بالاتر">
                          <ArrowUp size={13} />
                        </button>
                      )}
                      <button type="button" className="x sm" onClick={e => startEdit(item.id, item.title, e)} title="ویرایش" aria-label="ویرایش">
                        <Pencil size={13} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {addingTop3 ? (
            <form onSubmit={handleAddTop3} className="row" style={{ gap: 5, marginTop: 8 }}>
              <input className="inp sm grow" placeholder="اولویت تازه…" value={newTop3} onChange={e => setNewTop3(e.target.value)} autoFocus />
              <button type="submit" className="btn sm">ثبت</button>
              <button type="button" className="btn sm ghost" onClick={() => setAddingTop3(false)}>لغو</button>
            </form>
          ) : (
            top3.length < 4 && (
              <button type="button" className="btn sm ghost" style={{ marginTop: 8 }} onClick={() => setAddingTop3(true)}>
                <Plus size={13} />
                <span>افزودن اولویت</span>
              </button>
            )
          )}
        </div>

        {/* Today's Schedule — Sun-Path Sky Arc from Video 1 & 2 */}
        <div className="timeline-column">
          <div className="row between" style={{ marginBottom: 8 }}>
            <div>
              <b className="card-kicker">برنامهٔ آسمان امروز</b>
              <small className="num" style={{ display: 'block' }}>{fa(blocks.length)} بلاک زمانی فعال</small>
            </div>
            <button type="button" className="iconbtn" onClick={onOpenTasks}>
              <span>همه کارها</span>
              <ChevronLeft size={14} />
            </button>
          </div>

          <div className="sunpath-sky-card" onClick={onOpenTasks}>
            <svg viewBox="0 0 320 154" preserveAspectRatio="none" className="sunpath-bg-svg" aria-hidden="true">
              <defs>
                <linearGradient id="daySkyArc" x1="0" y1="0" x2="1" y2="0.4">
                  <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.65" />
                  <stop offset="48%" stopColor="#fde68a" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#4c1d95" stopOpacity="0.82" />
                </linearGradient>
                <radialGradient id="sunOrbGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fffbeb" stopOpacity="1" />
                  <stop offset="45%" stopColor="#fde047" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="320" height="154" fill="url(#daySkyArc)" rx="14" />
              {/* Rolling green hills at bottom */}
              <path d="M 0 124 Q 90 108 180 122 T 320 116 L 320 154 L 0 154 Z" fill="#15803d" opacity="0.65" />
              <path d="M 0 132 Q 110 120 220 134 T 320 128 L 320 154 L 0 154 Z" fill="#16a34a" opacity="0.82" />
              {/* Vertical meridian guide line at sun position */}
              <line
                x1={(sunPt.xPct / 100) * 320}
                y1={(sunPt.yPct / 100) * 154}
                x2={(sunPt.xPct / 100) * 320}
                y2="136"
                stroke="rgba(255,255,255,0.68)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {/* Glowing Sun/Moon Orb */}
              <circle cx={(sunPt.xPct / 100) * 320} cy={(sunPt.yPct / 100) * 154} r="18" fill="url(#sunOrbGlow)" />
              <circle cx={(sunPt.xPct / 100) * 320} cy={(sunPt.yPct / 100) * 154} r="6.5" fill="#fef08a" />
            </svg>

            {/* Floating Schedule Cards on the Sky */}
            <div className="sunpath-events-overlay">
              {blocks.slice(0, 3).map((b, i) => (
                <div
                  key={b.id}
                  className="sunpath-chip"
                  style={{
                    top: `${12 + i * 25}%`,
                    insetInlineStart: `${Math.min(44, Math.max(5, 5 + ((b.startMin - 480) / 840) * 40))}%`,
                    borderColor: `${b.color}66`,
                  }}
                >
                  <i className="chip-dot" style={{ background: b.color }} />
                  <div style={{ minWidth: 0 }}>
                    <b className="ell">{b.title}</b>
                    <small className="num">{fa(formatMinutesRange(b.startMin, b.durationMin))}</small>
                  </div>
                </div>
              ))}
            </div>

            <div className="sunpath-hours-bar num" aria-hidden="true">
              <span>۰۹:۰۰</span>
              <span>۱۲:۰۰</span>
              <span>۱۵:۰۰</span>
              <span>۱۸:۰۰</span>
              <span>۲۱:۰۰</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ========================================================
   Polaroid Vision Board (Real Artwork Photos + Washi Tape)
   ======================================================== */
export function VisionBoardWidget({ onOpenSection }: { onOpenSection?: (sec: string) => void }) {
  const polaroids = [
    {
      id: 'phd',
      title: 'PhD Biomedical Sciences 2028',
      subtitle: 'اروپا / سوئیس — سلول‌های بنیادی',
      img: ZONE_ART.moon.src,
      Icon: Plane,
      color: '#c084fc',
      sec: 'migration',
      tape: 'tape-pink',
    },
    {
      id: 'aesthetic',
      title: 'کلینیک و آکادمی پوست و زیبایی',
      subtitle: 'پزشک زیبایی مستقل و ماهر',
      img: ZONE_ART.vanity.src,
      Icon: Sparkles,
      color: '#f472b6',
      sec: 'aesthetic',
      tape: 'tape-gold',
    },
    {
      id: 'travel',
      title: 'اسپانیایی، سفر و پژوهش',
      subtitle: 'IELTS 7.5 + مکالمه اسپانیایی',
      img: ZONE_ART.study.src,
      Icon: Languages,
      color: '#38bdf8',
      sec: 'languages',
      tape: 'tape-blue',
    },
    {
      id: 'fitness',
      title: 'تندرستی و وزن ایده‌آل ۶۶kg',
      subtitle: 'پوست شاداب، انرژی بالا و آرامش',
      img: ART.orchardGrove,
      Icon: HeartPulse,
      color: '#34d399',
      sec: 'health',
      tape: 'tape-green',
    },
  ]

  return (
    <div className="glass vision-board-card">
      <div className="row between" style={{ marginBottom: 10 }}>
        <div>
          <b className="card-kicker">تابلوی الهام و چشم‌انداز</b>
          <small style={{ display: 'block' }}>تصویر زندگی ایده‌آل رویا در افق ۲۰۲۶–۲۰۲۸</small>
        </div>
        <span className="num gold" style={{ fontSize: 12, fontWeight: 700 }}>۲۰۲۸</span>
      </div>

      <div className="polaroid-grid">
        {polaroids.map(({ id, title, subtitle, img, Icon, color, sec, tape }) => (
          <button key={id} type="button" className={`polaroid-card ${tape}`} onClick={() => onOpenSection?.(sec)}>
            <div className="washi-tape-strip" />
            <div className="polaroid-image-area">
              <img src={img} alt="" className="polaroid-photo" referrerPolicy="no-referrer" />
              <span className="polaroid-corner-ic" style={{ background: color }}>
                <Icon size={13} color="#fff" />
              </span>
            </div>
            <div className="polaroid-caption">
              <b className="ell">{title}</b>
              <small className="ell">{subtitle}</small>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
