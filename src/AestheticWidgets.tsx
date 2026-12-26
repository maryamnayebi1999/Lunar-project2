import { useState, useRef, useEffect } from 'react'
import { useLunar, gain, level, xpFor, titleOf } from './store'
import { fa, fmtJ, todayIso, moonPhase, pad, addDays, parseIso } from './jalali'
import { sfx, burst, floatEmoji, confetti } from './fx'
import { useMusic, toggleMusic, TRACKS } from './music'
import { GOAL_STATUS_LABELS, GoalStatus } from './profile'
import { StatusTag } from './sec_career'

export type LandscapeTheme = 'bloom' | 'village' | 'galaxy'

export function LandscapeBanner({ onOpenZone }: { onOpenZone?: (zoneId: string, tabId: string) => void }) {
  const [s, up] = useLunar()
  const music = useMusic()
  const [theme, setTheme] = useState<LandscapeTheme>((s.settings?.landscapeTheme as LandscapeTheme) || 'bloom')
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const t = todayIso()
  const h = now.getHours()
  const greeting = h < 5 ? 'شب‌بخیر، رویا جان' : h < 11 ? 'صبح‌بخیر، رویا جان' : h < 17 ? 'روز‌بخیر، رویا جان' : h < 20 ? 'عصر‌بخیر، رویا جان' : 'شب‌بخیر، رویا جان'

  const habits = s.habits || []
  const doneHabits = habits.filter((hab: any) => hab.log?.[t]).length
  const totalHabits = habits.length
  const pStart = s.roya?.project180?.startDate || t
  const pDay = Math.max(1, Math.min(180, Math.floor((parseIso(t).getTime() - parseIso(pStart).getTime()) / 864e5) + 1))

  const curTrack = TRACKS.find(tr => tr.id === music.trackId) || TRACKS[0]
  const lv = level(s.xp)

  const changeTheme = (newTheme: LandscapeTheme) => {
    setTheme(newTheme)
    up(d => {
      d.settings.landscapeTheme = newTheme
    })
    sfx.tap()
  }

  const toggleHabit = (habId: number, e: any) => {
    up(d => {
      const target = d.habits.find((x: any) => x.id === habId)
      if (target) {
        const wasDone = Boolean(target.log[t])
        if (wasDone) delete target.log[t]
        else target.log[t] = true
      }
    })
    sfx.done()
    burst(e.clientX || 200, e.clientY || 200, theme === 'bloom' ? '#f472b6' : theme === 'village' ? '#fbbf24' : '#a855f7', 16)
    floatEmoji(e.clientX || 200, e.clientY || 200, theme === 'bloom' ? '🌸' : theme === 'village' ? '✨' : '⭐', 4)
    gain(5)
  }

  return (
    <div className={`landscape-hero theme-${theme}`}>
      {/* Dynamic Background SVG Canvas */}
      <div className="landscape-canvas" aria-hidden="true">
        {theme === 'bloom' && (
          <svg viewBox="0 0 1000 320" preserveAspectRatio="none" className="landscape-svg">
            <defs>
              <linearGradient id="skyBloom" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#43226a" />
                <stop offset="45%" stopColor="#9b4d89" />
                <stop offset="80%" stopColor="#df7a78" />
                <stop offset="100%" stopColor="#ffb088" />
              </linearGradient>
              <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5f2d72" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#2c1448" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2a164d" />
                <stop offset="100%" stopColor="#140a2b" />
              </linearGradient>
            </defs>
            <rect width="1000" height="320" fill="url(#skyBloom)" />
            {/* Sun Glow */}
            <circle cx="820" cy="190" r="58" fill="#ffe29a" opacity="0.85" filter="blur(6px)" />
            {/* Distant Hills */}
            <path d="M0 210 Q 240 160 520 220 T 1000 200 L 1000 320 L 0 320 Z" fill="url(#hillBack)" />
            {/* Lake Surface with Reflection */}
            <ellipse cx="640" cy="245" rx="320" ry="24" fill="#ffb4a2" opacity="0.32" />
            {/* Front Hill & Meadow */}
            <path d="M0 240 Q 300 205 600 260 T 1000 235 L 1000 320 L 0 320 Z" fill="url(#hillFront)" />
            {/* Hot Air Balloon */}
            <g className="anim-balloon">
              <ellipse cx="730" cy="120" rx="16" ry="22" fill="#ff7690" />
              <path d="M 720 134 Q 730 148 740 134 Z" fill="#ff7690" />
              <rect x="726" y="146" width="8" height="6" fill="#ffd978" rx="1.5" />
              <line x1="724" y1="138" x2="727" y2="146" stroke="#fff" strokeWidth="0.8" opacity="0.6" />
              <line x1="736" y1="138" x2="733" y2="146" stroke="#fff" strokeWidth="0.8" opacity="0.6" />
            </g>
          </svg>
        )}

        {theme === 'village' && (
          <svg viewBox="0 0 1000 320" preserveAspectRatio="none" className="landscape-svg">
            <defs>
              <linearGradient id="skyVillage" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0b0f26" />
                <stop offset="60%" stopColor="#1e274a" />
                <stop offset="100%" stopColor="#2c375e" />
              </linearGradient>
              <linearGradient id="snowGround" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#dbeafe" />
                <stop offset="100%" stopColor="#93c5fd" />
              </linearGradient>
            </defs>
            <rect width="1000" height="320" fill="url(#skyVillage)" />
            {/* Moon in Village */}
            <circle cx="860" cy="65" r="28" fill="#fef08a" opacity="0.9" filter="drop-shadow(0 0 16px #fef08a)" />
            {/* Distant Fir Trees */}
            <path d="M0 240 Q 350 210 700 245 T 1000 230 L 1000 320 L 0 320 Z" fill="#141a36" />
            {/* Village Houses */}
            <g opacity="0.95">
              <polygon points="180,240 215,205 250,240" fill="#3b2d54" />
              <rect x="190" y="240" width="50" height="36" fill="#241b35" />
              <rect x="205" y="248" width="16" height="14" fill="#fbbf24" rx="2" className="anim-candle" />

              <polygon points="420,245 450,215 480,245" fill="#3b2d54" />
              <rect x="428" y="245" width="44" height="32" fill="#241b35" />
              <rect x="442" y="252" width="14" height="12" fill="#fbbf24" rx="2" className="anim-candle" />

              <polygon points="760,242 795,210 830,242" fill="#3b2d54" />
              <rect x="770" y="242" width="50" height="34" fill="#241b35" />
              <rect x="785" y="250" width="16" height="14" fill="#fbbf24" rx="2" className="anim-candle" />
            </g>
            {/* Snow Drifts */}
            <path d="M0 268 Q 280 248 560 274 T 1000 258 L 1000 320 L 0 320 Z" fill="url(#snowGround)" opacity="0.9" />
            {/* Illuminated Christmas Tree */}
            <polygon points="630,265 650,215 670,265" fill="#064e3b" />
            <polygon points="635,245 650,195 665,245" fill="#047857" />
            <polygon points="640,220 650,175 660,220" fill="#10b981" />
            <circle cx="650" cy="172" r="5" fill="#fde047" className="anim-star-glow" />
          </svg>
        )}

        {theme === 'galaxy' && (
          <svg viewBox="0 0 1000 320" preserveAspectRatio="none" className="landscape-svg">
            <defs>
              <linearGradient id="skyGalaxy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#070318" />
                <stop offset="50%" stopColor="#1a0b3a" />
                <stop offset="100%" stopColor="#31125e" />
              </linearGradient>
            </defs>
            <rect width="1000" height="320" fill="url(#skyGalaxy)" />
            {/* Purple Nebula Cloud */}
            <ellipse cx="480" cy="140" rx="280" ry="85" fill="#c084fc" opacity="0.22" filter="blur(32px)" />
            <ellipse cx="640" cy="120" rx="190" ry="60" fill="#f472b6" opacity="0.18" filter="blur(24px)" />
            {/* Luminous Moon */}
            <circle cx="210" cy="90" r="38" fill="#f3e8ff" opacity="0.92" filter="drop-shadow(0 0 24px #e9d5ff)" />
            {/* Mountain Silhouettes */}
            <path d="M0 250 L 180 180 L 340 260 L 520 170 L 710 265 L 890 190 L 1000 240 L 1000 320 L 0 320 Z" fill="#0d0622" />
          </svg>
        )}
      </div>

      {/* Header Overlay Content */}
      <div className="landscape-content">
        <div className="landscape-topbar">
          <div className="landscape-title-wrap">
            <h2 className="editorial-greeting">{greeting}</h2>
            <p className="landscape-subtitle">
              {fmtJ(t, true)} · <span>روز {fa(pDay)} از ۱۸۰</span> ·{' '}
              <b className="bloom-count">
                {fa(doneHabits)} از {fa(totalHabits)} {theme === 'bloom' ? 'شکوفه باز شده است' : theme === 'village' ? 'چراغ ریسه روشن است' : 'ستاره می‌درخشد'}
              </b>
            </p>
          </div>

          <div className="landscape-badges">
            <span className="l-badge fire" title="استمرار روزانه">
              🔥 {fa(s.streak || 1)} روز
            </span>
            <span className="l-badge coin" title="امتیاز و سکه">
              🪙 {fa(s.coins || 0)}
            </span>
            <button
              type="button"
              className={'l-badge music-badge' + (music.playing ? ' active' : '')}
              onClick={() => toggleMusic()}
              title={music.playing ? 'مکث موسیقی' : 'پخش موسیقی'}
            >
              {music.playing ? (
                <span className="playing-eq" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <span style={{ marginLeft: 3 }}>▶</span>
              )}
              <span>{curTrack.icon} {curTrack.title}</span>
            </button>
            <div className="theme-switcher">
              <button
                type="button"
                className={'t-btn' + (theme === 'bloom' ? ' on' : '')}
                onClick={() => changeTheme('bloom')}
                title="باغچهٔ بهاری"
              >
                🌸
              </button>
              <button
                type="button"
                className={'t-btn' + (theme === 'village' ? ' on' : '')}
                onClick={() => changeTheme('village')}
                title="دهکدهٔ زمستانی و چراغ‌ها"
              >
                ❄️
              </button>
              <button
                type="button"
                className={'t-btn' + (theme === 'galaxy' ? ' on' : '')}
                onClick={() => changeTheme('galaxy')}
                title="مهتاب بنفش"
              >
                🌙
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Garland of Habits */}
        <div className="garland-bar">
          <div className="garland-line" />
          <div className="garland-items">
            {habits.slice(0, 10).map((hab: any) => {
              const isDone = Boolean(hab.log?.[t])
              return (
                <button
                  key={hab.id}
                  type="button"
                  className={'garland-bulb' + (isDone ? ' on' : '')}
                  onClick={e => toggleHabit(hab.id, e)}
                  title={`${hab.title} — ${isDone ? 'انجام شد ✓' : 'برای تیک زدن کلیک کن'}`}
                >
                  <span className="bulb-wire" />
                  <span className="bulb-core">
                    {theme === 'bloom' ? (isDone ? '🌸' : '🌱') : theme === 'village' ? (isDone ? '💡' : '🕯️') : (isDone ? '⭐' : '✧')}
                  </span>
                  <small className="bulb-tip ell">{hab.title.split('·')[0].trim()}</small>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export function WaterGlassWidget() {
  const [s, up] = useLunar()
  const t = todayIso()
  const glasses = s.water?.[t] || 0
  const maxGlasses = 8
  const pct = Math.min(100, Math.round((glasses / maxGlasses) * 100))

  const addWater = (amount: number, e: any) => {
    up(d => {
      d.water[t] = Math.max(0, (d.water[t] || 0) + amount)
    })
    sfx.tap()
    burst(e.clientX || 100, e.clientY || 100, '#38bdf8', 14)
    floatEmoji(e.clientX || 100, e.clientY || 100, '💧', 4)
    if (amount > 0) gain(1)
  }

  return (
    <div className="water-glass-card glass">
      <div className="row between" style={{ marginBottom: 8 }}>
        <div>
          <b className="card-kicker">نوشیدن آب (Drink Water)</b>
          <small style={{ display: 'block' }}>
            {fa(glasses)} از {fa(maxGlasses)} لیوان ({fa(glasses * 250)} میلی‌لیتر)
          </small>
        </div>
        <span className="water-pct num">{fa(pct)}٪</span>
      </div>

      <div className="water-visual-wrap">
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
      </div>

      <div className="water-actions">
        <button type="button" className="btn sm aibtn" onClick={e => addWater(1, e)}>
          💧 +۱ لیوان (۲۵۰ml)
        </button>
        <button type="button" className="btn sm ghost" onClick={e => addWater(-1, e)} disabled={glasses <= 0}>
          −۱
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
        >
          بازنشانی
        </button>
      </div>
    </div>
  )
}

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

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6))
  const dayNames = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']

  // Angle calculations for the curved SVG arc (from 140 deg to 40 deg, r=64)
  const arcPct = Math.min(1, hours / 12)
  const angle = 150 - arcPct * 120
  const rad = (angle * Math.PI) / 180
  const cx = 110 + 72 * Math.cos(rad)
  const cy = 90 - 72 * Math.sin(rad)

  return (
    <div className="sleep-arc-card glass">
      <div className="row between" style={{ marginBottom: 4 }}>
        <b className="card-kicker">خواب شبانه (Sleep Tracker)</b>
        <small className="num gold">{hours >= 7 && hours <= 9 ? 'خواب ایده‌آل · Well rested' : 'نیازمند استراحت'}</small>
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
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          {/* Background Track */}
          <path d="M 38 90 A 72 72 0 0 1 182 90" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="12" strokeLinecap="round" />
          {/* Active Fill Track */}
          <path
            d="M 38 90 A 72 72 0 0 1 182 90"
            fill="none"
            stroke="url(#arcGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray="226"
            strokeDashoffset={226 - 226 * arcPct}
          />
          {/* Moon Knob */}
          <g transform={`translate(${cx}, ${cy})`} style={{ cursor: 'pointer' }}>
            <circle r="14" fill="#fef08a" filter="drop-shadow(0 0 8px #fef08a)" />
            <text x="0" y="4" textAnchor="middle" fontSize="12">
              🌙
            </text>
          </g>
        </svg>

        <div className="sleep-readout">
          <span className="big-sleep-num num">{fa(hours)}h</span>
          <small>تنظیم با لغزنده یا دکمه</small>
        </div>
      </div>

      <div className="sleep-presets">
        {[6, 7, 7.5, 8, 8.5, 9].map(hOpt => (
          <button
            key={hOpt}
            type="button"
            className={'chip sm' + (hours === hOpt ? ' on' : '')}
            onClick={() => setSleepValue(hOpt)}
          >
            {fa(hOpt)}h
          </button>
        ))}
      </div>

      <div className="week-sleep-pills">
        {weekDays.map(d => {
          const sVal = s.health?.[d]?.sleep || 0
          const isToday = d === t
          const dIdx = (new Date(d).getDay() + 1) % 7
          return (
            <div key={d} className={'w-sleep-col' + (isToday ? ' today' : '')}>
              <div className="sleep-bar-wrap">
                <div className="sleep-bar-fill" style={{ height: `${Math.min(100, (sVal / 10) * 100)}%` }} />
              </div>
              <small className="num">{sVal > 0 ? fa(sVal) : '—'}</small>
              <span className="w-day-label">{dayNames[dIdx]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function LifeBalanceWidget({ onOpenArea }: { onOpenArea?: (areaId: string) => void }) {
  const [s] = useLunar()
  const t = todayIso()

  // 1. Body: Water + Sleep + Meal/Health
  const waterScore = Math.min(1, (s.water?.[t] || 0) / 8)
  const sleepHours = s.health?.[t]?.sleep || 0
  const sleepScore = sleepHours >= 7 && sleepHours <= 9 ? 1 : sleepHours > 0 ? 0.7 : 0.3
  const bodyPct = Math.round(((waterScore + sleepScore) / 2) * 100)

  // 2. Mind: Mood recorded + Journal entry + Project 180 reflection
  const moodScore = (s.health?.[t]?.mood || 0) > 0 ? 0.5 : 0
  const jScore = s.journal?.[t]?.grat || s.journal?.[t]?.text ? 0.5 : 0
  const mindPct = Math.round((moodScore + jScore) * 100)

  // 3. Life / Career: Today's tasks completion % + Active goals progress
  const tasks = s.tasks.filter((x: any) => x.date === t)
  const doneTasks = tasks.filter((x: any) => x.done).length
  const taskScore = tasks.length > 0 ? doneTasks / tasks.length : 0.6
  const lifePct = Math.round(taskScore * 100)

  const overall = Math.round((bodyPct + mindPct + lifePct) / 3)

  // SVG Concentric Circles: Body (r=56), Mind (r=42), Life (r=28)
  const cBody = 2 * Math.PI * 56
  const cMind = 2 * Math.PI * 42
  const cLife = 2 * Math.PI * 28

  return (
    <div className="life-balance-card glass">
      <div className="row between" style={{ marginBottom: 6 }}>
        <b className="card-kicker">تعادل زندگی (Life Balance)</b>
        <small className="num gold">کل: {fa(overall)}٪</small>
      </div>

      <div className="balance-content-row">
        <div className="tri-rings-stage">
          <svg viewBox="0 0 140 140" className="tri-rings-svg">
            <defs>
              <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#34d399" floodOpacity="0.6" />
              </filter>
              <filter id="glowPurple" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#c084fc" floodOpacity="0.6" />
              </filter>
              <filter id="glowBlue" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#60a5fa" floodOpacity="0.6" />
              </filter>
            </defs>
            {/* Background Tracks */}
            <circle cx="70" cy="70" r="56" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle cx="70" cy="70" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle cx="70" cy="70" r="28" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />

            {/* Active Concentric Rings */}
            <circle
              cx="70"
              cy="70"
              r="56"
              fill="none"
              stroke="#34d399"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={cBody}
              strokeDashoffset={cBody - (cBody * bodyPct) / 100}
              transform="rotate(-90 70 70)"
              filter="url(#glowGreen)"
            />
            <circle
              cx="70"
              cy="70"
              r="42"
              fill="none"
              stroke="#c084fc"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={cMind}
              strokeDashoffset={cMind - (cMind * mindPct) / 100}
              transform="rotate(-90 70 70)"
              filter="url(#glowPurple)"
            />
            <circle
              cx="70"
              cy="70"
              r="28"
              fill="none"
              stroke="#60a5fa"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={cLife}
              strokeDashoffset={cLife - (cLife * lifePct) / 100}
              transform="rotate(-90 70 70)"
              filter="url(#glowBlue)"
            />
          </svg>
          <div className="balance-center-label">
            <b className="num">{fa(overall)}٪</b>
            <small>تعادل</small>
          </div>
        </div>

        <div className="balance-legend">
          <div className="legend-row" onClick={() => onOpenArea?.('health')}>
            <span className="dot dot-body" />
            <span className="grow">بدن و تندرستی (Body)</span>
            <b className="num">{fa(bodyPct)}٪</b>
          </div>
          <div className="legend-row" onClick={() => onOpenArea?.('wellness')}>
            <span className="dot dot-mind" />
            <span className="grow">ذهن و روان (Mind)</span>
            <b className="num">{fa(mindPct)}٪</b>
          </div>
          <div className="legend-row" onClick={() => onOpenArea?.('tasks')}>
            <span className="dot dot-life" />
            <span className="grow">کار و اهداف (Life)</span>
            <b className="num">{fa(lifePct)}٪</b>
          </div>
        </div>
      </div>
    </div>
  )
}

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
      cat: 'مهاجرت و PhD 2028',
      icon: '✈️',
      color: '#b894ff',
      progress: 40,
      note: 'اروپا / سوئیس / کانادا — سلول بنیادی و پوست',
      status: 'current' as GoalStatus,
    },
    {
      id: 'thesis',
      sec: 'research',
      title: 'استخراج مقاله از پایان‌نامه سرطان پوست',
      cat: 'پژوهش علمی',
      icon: '🔬',
      color: '#a5b4fc',
      progress: 60,
      note: 'پالایش داده‌های SPSS و پیش‌نویس انگلیسی',
      status: 'current' as GoalStatus,
    },
    {
      id: 'aesthetic',
      sec: 'aesthetic',
      title: 'کتابخانه آموزش تزریق زیبایی',
      cat: 'پزشکی زیبایی',
      icon: '💉',
      color: '#ff9ad5',
      progress: 50,
      note: 'تسلط بر آناتومی عروقی و پروتکل‌های عوارض',
      status: 'current' as GoalStatus,
    },
    {
      id: 'medai',
      sec: 'tech',
      title: 'هوش مصنوعی پزشکی و پایتون',
      cat: 'کد و AI',
      icon: '💻',
      color: '#8dffb8',
      progress: 25,
      note: 'یادگیری ماشین روی GTX 1050 و ابزارهای باز',
      status: 'current' as GoalStatus,
    },
    {
      id: 'lang',
      sec: 'languages',
      title: 'آیلتس آکادمیک / OET و اسپانیایی',
      cat: 'زبان‌ها',
      icon: '🗣️',
      color: '#ffd978',
      progress: 45,
      note: 'IELTS 7.5 + مکالمه روزمره اسپانیایی',
      status: 'current' as GoalStatus,
    },
    {
      id: 'fitness',
      sec: 'health',
      title: 'مسیر تندرستی ۸۰ ← ۶۶ کیلوگرم',
      cat: 'سلامت و ورزش',
      icon: '🧘‍♀️',
      color: '#6ee7b7',
      progress: 35,
      note: 'ناهار خانگی ۹ صبح و تمرین ملایم مستمر',
      status: 'current' as GoalStatus,
    },
  ]

  return (
    <div className="year-board-card glass">
      <div className="year-board-header">
        <div>
          <span className="year-kicker">چشم‌انداز بزرگ رویا (The Year Board)</span>
          <h2 className="big-year-heading">{selectedYear}</h2>
          <p className="year-subtext">
            {fa(activeCount)} هدف فعال · {fa(completedCount)} هدف محقق‌شده · یک قدم کوچک در هر روز
          </p>
        </div>

        <div className="year-tabs">
          {['2026', '2027', '2028'].map(y => (
            <button
              key={y}
              type="button"
              className={'y-tab' + (selectedYear === y ? ' on' : '')}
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
        {yearPillars.map(p => (
          <div
            key={p.id}
            className="pillar-card"
            style={{ ['--pc' as any]: p.color }}
            onClick={() => onOpenSection?.(p.sec)}
          >
            <div className="row between" style={{ marginBottom: 4 }}>
              <span className="pillar-ic">{p.icon}</span>
              <StatusTag status={p.status} />
            </div>
            <b className="pillar-title">{p.title}</b>
            <small className="pillar-note">{p.note}</small>
            <div className="meter thin" style={{ marginTop: 8 }}>
              <i style={{ width: `${p.progress}%`, background: p.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
