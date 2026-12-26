import { useState, useEffect, useMemo } from 'react'
import { useLunar, gain, level, xpFor, titleOf } from './store'
import { fa, fmtJ, todayIso, addDays, parseIso } from './jalali'
import { sfx, burst, floatEmoji, confetti } from './fx'
import { useMusic, toggleMusic, TRACKS } from './music'
import { GoalStatus } from './profile'
import { StatusTag } from './sec_career'

export type LandscapeTheme = 'bloom' | 'village' | 'galaxy'

const BLOOM_COLORS = [
  { p: '#ff9ec4', p2: '#ff6ba3', c: '#ffe88a', g: 'rgba(255,158,196,.72)' },
  { p: '#c7a4ff', p2: '#9b72f5', c: '#fff0a8', g: 'rgba(199,164,255,.72)' },
  { p: '#ffb594', p2: '#f4845f', c: '#fff4c2', g: 'rgba(255,181,148,.72)' },
  { p: '#ffe184', p2: '#f6b93b', c: '#fff8db', g: 'rgba(255,225,132,.75)' },
  { p: '#92d8ff', p2: '#5bb4f0', c: '#fff3a1', g: 'rgba(146,216,255,.72)' },
]

const ORNAMENT_COLORS = [
  { a: '#ffe4a3', b: '#f59e0b', g: 'rgba(255,212,112,.78)', shape: 'round' as const },
  { a: '#ffd1e3', b: '#ec4899', g: 'rgba(255,155,198,.72)', shape: 'drop' as const },
  { a: '#c7f0ff', b: '#38bdf8', g: 'rgba(125,211,252,.72)', shape: 'round' as const },
  { a: '#e5d4ff', b: '#a855f7', g: 'rgba(192,132,252,.72)', shape: 'lantern' as const },
  { a: '#c9ffe5', b: '#34d399', g: 'rgba(110,231,183,.7)', shape: 'drop' as const },
  { a: '#ffd4c4', b: '#f97316', g: 'rgba(251,146,60,.72)', shape: 'round' as const },
]

const GALAXY_COLORS = [
  { a: '#fff4cc', b: '#fbbf24', g: 'rgba(255,224,122,.82)', shape: 'star' as const },
  { a: '#efe1ff', b: '#c084fc', g: 'rgba(192,132,252,.78)', shape: 'moon' as const },
  { a: '#d4f4ff', b: '#67e8f9', g: 'rgba(103,232,249,.75)', shape: 'planet' as const },
  { a: '#ffd9ec', b: '#f472b6', g: 'rgba(244,114,182,.75)', shape: 'drop' as const },
]

function shortTitle(t: string) {
  return (t || '').split('·')[0].trim()
}

export function LandscapeBanner({ onOpenZone: _onOpenZone }: { onOpenZone?: (zoneId: string, tabId: string) => void }) {
  const [s, up] = useLunar()
  const music = useMusic()
  const [theme, setTheme] = useState<LandscapeTheme>((s.settings?.landscapeTheme as LandscapeTheme) || 'bloom')
  const [now, setNow] = useState(new Date())
  const [hoveredId, setHoveredId] = useState<number | null>(null)
  const [justToggledId, setJustToggledId] = useState<number | null>(null)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const t = todayIso()
  const h = now.getHours()
  const greeting = h < 5 ? 'شب‌بخیر، رویا جان' : h < 11 ? 'صبح‌بخیر، رویا جان' : h < 17 ? 'روز‌بخیر، رویا جان' : h < 20 ? 'عصر‌بخیر، رویا جان' : 'شب‌بخیر، رویا جان'

  const habits = s.habits || []
  const displayHabits = habits.slice(0, 8)
  const doneHabits = habits.filter((hab: any) => hab.log?.[t]).length
  const totalHabits = habits.length
  const allDone = totalHabits > 0 && doneHabits === totalHabits
  const pStart = s.roya?.project180?.startDate || t
  const pDay = Math.max(1, Math.min(180, Math.floor((parseIso(t).getTime() - parseIso(pStart).getTime()) / 864e5) + 1))
  const curTrack = TRACKS.find(tr => tr.id === music.trackId) || TRACKS[0]

  // Deterministic ambient stars, snow, motes, grass so renders never flicker
  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        x: ((i * 197 + 41) % 980) + 10,
        y: ((i * 73 + 19) % 165) + 8,
        r: i % 7 === 0 ? 2.1 : i % 3 === 0 ? 1.4 : 0.9,
        d: (i * 0.37) % 4,
        dur: 2.2 + (i % 5) * 0.65,
        spark: i % 9 === 0,
      })),
    []
  )

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 32 }, (_, i) => ({
        left: ((i * 31 + 7) % 100) + '%',
        size: i % 5 === 0 ? 6 : i % 3 === 0 ? 4 : 2.6,
        dur: 6.5 + (i % 6) * 1.6,
        delay: -((i * 1.37) % 12),
        drift: i % 2 === 0 ? 18 : -16,
        op: i % 5 === 0 ? 0.85 : i % 3 === 0 ? 0.68 : 0.48,
        blur: i % 6 === 0 ? 1.2 : 0,
      })),
    []
  )

  const motes = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: 6 + ((i * 71) % 88) + '%',
        bottom: 12 + ((i * 29) % 48) + '%',
        size: i % 3 === 0 ? 5 : 3.2,
        dur: 4.5 + (i % 4) * 1.4,
        delay: -((i * 0.9) % 6),
      })),
    []
  )

  const changeTheme = (newTheme: LandscapeTheme) => {
    setTheme(newTheme)
    setHoveredId(null)
    up(d => {
      d.settings.landscapeTheme = newTheme
    })
    sfx.tap()
  }

  const toggleHabit = (habId: number, e: any) => {
    const target = habits.find((x: any) => x.id === habId)
    const willBeDone = !target?.log?.[t]
    up(d => {
      const item = d.habits.find((x: any) => x.id === habId)
      if (item) {
        if (item.log?.[t]) delete item.log[t]
        else item.log[t] = true
      }
    })
    setJustToggledId(habId)
    window.setTimeout(() => setJustToggledId(prev => (prev === habId ? null : prev)), 700)
    sfx.done()
    const rect = e.currentTarget?.getBoundingClientRect?.()
    const x = e.clientX || (rect ? rect.left + rect.width / 2 : 240)
    const y = e.clientY || (rect ? rect.top + rect.height / 2 : 160)
    burst(
      x,
      y,
      theme === 'bloom' ? (willBeDone ? '#ff9ec4' : '#c7a4ff') : theme === 'village' ? '#ffd978' : '#d8b4fe',
      willBeDone ? 20 : 10
    )
    if (willBeDone) {
      floatEmoji(x, y, theme === 'bloom' ? '🌸' : theme === 'village' ? '✨' : '⭐', 5)
      gain(5)
    }
  }

  const statusText = allDone
    ? theme === 'bloom'
      ? 'تمام شکوفه‌ها باز شدند'
      : theme === 'village'
      ? 'همهٔ چراغ‌ها و ستاره روشن شدند'
      : 'تمام ستاره‌های امشب می‌درخشند'
    : `${fa(doneHabits)} از ${fa(totalHabits)} ${theme === 'bloom' ? 'شکوفه باز شده است' : theme === 'village' ? 'چراغ ریسه روشن است' : 'ستاره می‌درخشد'}`

  const hoveredHabit = displayHabits.find((hab: any) => hab.id === hoveredId)

  // Parabolic sag curve for catenary garland string in village & galaxy themes
  // y(u) = y0 + sag * (1 - (2u-1)^2), u in [0,1]
  const catenaryY = (u: number, y0 = 18, sag = 42) => y0 + sag * (1 - Math.pow(2 * u - 1, 2))
  const count = Math.max(1, displayHabits.length)

  return (
    <div className={`landscape-hero theme-${theme}${allDone ? ' all-lit' : ''}`}>
      {/* Full-bleed Living Illustrated Sky & Terrain Canvas */}
      <div className="landscape-canvas" aria-hidden="true">
        {theme === 'bloom' && (
          <svg viewBox="0 0 1000 320" preserveAspectRatio="xMidYMax slice" className="landscape-svg">
            <defs>
              <linearGradient id="skyBloom" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f3e78" />
                <stop offset="30%" stopColor="#8d6296" />
                <stop offset="56%" stopColor="#d48c92" />
                <stop offset="78%" stopColor="#f7b999" />
                <stop offset="100%" stopColor="#ffe4b5" />
              </linearGradient>
              <radialGradient id="sunHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff8d6" stopOpacity="1" />
                <stop offset="32%" stopColor="#ffe39d" stopOpacity="0.88" />
                <stop offset="65%" stopColor="#ffbc8a" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#ffbc8a" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="lakeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffd1b3" stopOpacity="0.82" />
                <stop offset="45%" stopColor="#d89aa6" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#6a4d82" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9b6a8e" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#5d3f6e" stopOpacity="0.94" />
              </linearGradient>
              <linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#54386e" />
                <stop offset="100%" stopColor="#2e214d" />
              </linearGradient>
              <linearGradient id="meadowFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2c4a46" />
                <stop offset="38%" stopColor="#1e313e" />
                <stop offset="100%" stopColor="#151b32" />
              </linearGradient>
              <linearGradient id="balloonStripe" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ff88a2" />
                <stop offset="35%" stopColor="#ffe4ec" />
                <stop offset="65%" stopColor="#ff7494" />
                <stop offset="100%" stopColor="#ffd2a6" />
              </linearGradient>
            </defs>

            <rect width="1000" height="320" fill="url(#skyBloom)" />

            {/* Soft Sunset Stars high in violet sky */}
            {stars.slice(0, 14).map((st, idx) => (
              <circle
                key={idx}
                cx={st.x}
                cy={st.y * 0.55}
                r={st.r * 0.85}
                fill="#fff6e0"
                className="l-twinkle"
                style={{ animationDelay: `${st.d}s`, animationDuration: `${st.dur + 1}s`, opacity: 0.48 }}
              />
            ))}

            {/* Drifting Pastel Sunset Clouds */}
            <g className="l-cloud c-slow">
              <path d="M 60 92 Q 86 68 122 76 Q 152 54 192 72 Q 222 68 238 92 Z" fill="#ffe1dc" opacity="0.28" />
            </g>
            <g className="l-cloud c-med">
              <path d="M 430 68 Q 456 46 492 54 Q 524 36 558 58 Q 588 54 606 72 Z" fill="#ffd9c9" opacity="0.24" />
            </g>
            <g className="l-cloud c-fast">
              <path d="M 760 112 Q 782 94 812 100 Q 838 86 864 104 Q 886 102 898 116 Z" fill="#fff0d9" opacity="0.22" />
            </g>

            {/* Radiant Low Sun with Atmospheric Breathing Halo */}
            <g className="l-sun-wrap">
              <circle cx="520" cy="182" r="95" fill="url(#sunHalo)" className="l-halo-pulse" />
              <circle cx="520" cy="182" r="32" fill="#fff7d6" opacity="0.96" />
            </g>

            {/* Tiny Gliding Birds */}
            <g className="l-bird-flight">
              <path d="M 465 92 Q 470 86 475 92 Q 480 86 485 92" fill="none" stroke="#48295c" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
              <path d="M 493 104 Q 497 99 501 104 Q 505 99 509 104" fill="none" stroke="#48295c" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
            </g>

            {/* Distant Rolling Hills */}
            <path d="M0 198 Q 160 148 330 182 Q 490 156 670 190 Q 830 142 1000 176 L 1000 260 L 0 260 Z" fill="url(#hillFar)" />

            {/* Calm Mirror Lake */}
            <rect x="0" y="196" width="1000" height="68" fill="url(#lakeGrad)" />
            {/* Animated Shimmering Sun Reflection on Water */}
            <g className="l-water-shimmer">
              <ellipse cx="520" cy="204" rx="54" ry="3.2" fill="#fff6cf" opacity="0.72" />
              <ellipse cx="520" cy="213" rx="76" ry="3.6" fill="#ffe6a8" opacity="0.58" />
              <ellipse cx="520" cy="223" rx="46" ry="2.8" fill="#ffe6a8" opacity="0.46" />
              <ellipse cx="520" cy="233" rx="64" ry="2.4" fill="#ffccb0" opacity="0.34" />
              <ellipse cx="520" cy="242" rx="34" ry="1.8" fill="#ffe4c4" opacity="0.28" />
            </g>

            {/* Mid-ground Shore Ridge */}
            <path d="M0 226 Q 210 192 405 228 L 0 278 Z" fill="url(#hillMid)" opacity="0.88" />
            <path d="M 610 240 Q 770 188 1000 218 L 1000 280 L 610 280 Z" fill="url(#hillMid)" opacity="0.92" />

            {/* Cozy Lakeside Cottage on Mid-Left Shore (Visible on Desktop & Mobile) */}
            <g transform="translate(342, 178)">
              {/* Smoke puffs */}
              <circle cx="48" cy="-4" r="3.5" fill="#fff3ec" opacity="0.45" className="l-smoke s1" />
              <circle cx="51" cy="-10" r="4.5" fill="#fff3ec" opacity="0.35" className="l-smoke s2" />
              <circle cx="46" cy="-16" r="5" fill="#fff3ec" opacity="0.25" className="l-smoke s3" />
              {/* Chimney */}
              <rect x="44" y="0" width="8" height="16" fill="#3b264f" rx="1" />
              {/* Roof & Body */}
              <polygon points="-4,22 28,2 60,22" fill="#3b264f" />
              <rect x="4" y="22" width="48" height="26" fill="#2a193f" rx="1" />
              {/* Warm glowing windows */}
              <rect x="13" y="29" width="11" height="10" fill="#ffd978" rx="1.5" className="l-candle" />
              <rect x="33" y="29" width="10" height="10" fill="#ffd978" rx="1.5" className="l-candle" />
              <rect x="25" y="34" width="6" height="14" fill="#4f2d4c" rx="1" />
              {/* Little pine trees beside cottage */}
              <polygon points="-14,48 -6,26 2,48" fill="#1e2d3b" />
              <polygon points="62,48 70,22 78,48" fill="#1b303a" />
            </g>

            {/* Graceful Hot Air Balloon in Clear Open Sky */}
            <g className="l-balloon-drift">
              <g transform="translate(596, 126) scale(0.95)">
                {/* Subtle balloon glow */}
                <circle cx="0" cy="24" r="24" fill="#ffb899" opacity="0.22" />
                {/* Envelope */}
                <path d="M 0 -28 C 22 -28 24 -2 14 14 L 8 22 L -8 22 L -14 14 C -24 -2 -22 -28 0 -28 Z" fill="url(#balloonStripe)" />
                {/* Curved vertical rib lines */}
                <path d="M 0 -28 Q -7 -2 -3 22" fill="none" stroke="rgba(110,45,70,.24)" strokeWidth="1" />
                <path d="M 0 -28 Q 7 -2 3 22" fill="none" stroke="rgba(110,45,70,.24)" strokeWidth="1" />
                {/* Burner flame */}
                <ellipse cx="0" cy="25" rx="3" ry="4" fill="#ffe680" className="l-candle" />
                {/* Ropes */}
                <line x1="-6" y1="22" x2="-4" y2="30" stroke="#ffe4c4" strokeWidth="0.9" opacity="0.8" />
                <line x1="6" y1="22" x2="4" y2="30" stroke="#ffe4c4" strokeWidth="0.9" opacity="0.8" />
                {/* Wicker Basket */}
                <rect x="-5.5" y="30" width="11" height="8" rx="2" fill="#8b5a42" stroke="#ffd2a6" strokeWidth="0.6" />
              </g>
            </g>

            {/* Foreground Rolling Meadow */}
            <path d="M0 248 Q 220 226 480 250 Q 740 230 1000 246 L 1000 320 L 0 320 Z" fill="url(#meadowFront)" />
            {/* Soft golden rim highlight along the grass crest */}
            <path d="M0 248 Q 220 226 480 250 Q 740 230 1000 246" fill="none" stroke="#a6e3b6" strokeWidth="1.4" opacity="0.26" />
            {/* Delicate Silhouette Grass Tufts */}
            <g opacity="0.5" stroke="#18332f" strokeWidth="2.2" fill="none" strokeLinecap="round">
              <path d="M 38 308 Q 34 290 28 282" />
              <path d="M 44 308 Q 48 286 54 278" />
              <path d="M 185 312 Q 182 294 176 286" />
              <path d="M 340 310 Q 346 288 352 280" />
              <path d="M 520 314 Q 515 296 509 289" />
              <path d="M 690 310 Q 696 290 704 284" />
              <path d="M 860 312 Q 854 292 848 284" />
              <path d="M 945 308 Q 952 288 960 282" />
            </g>
          </svg>
        )}

        {theme === 'village' && (
          <svg viewBox="0 0 1000 320" preserveAspectRatio="xMidYMax slice" className="landscape-svg">
            <defs>
              <linearGradient id="skyVillage" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0d1733" />
                <stop offset="48%" stopColor="#1b2d56" />
                <stop offset="82%" stopColor="#2e4575" />
                <stop offset="100%" stopColor="#46608e" />
              </linearGradient>
              <radialGradient id="moonGlowV" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fffce8" stopOpacity="1" />
                <stop offset="32%" stopColor="#fef0c7" stopOpacity="0.65" />
                <stop offset="68%" stopColor="#b8d4ff" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#b8d4ff" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="snowBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b9cee8" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#4b648f" stopOpacity="0.72" />
              </linearGradient>
              <linearGradient id="snowMid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d7e6f7" />
                <stop offset="100%" stopColor="#8ba9cf" />
              </linearGradient>
              <linearGradient id="snowFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#eef5ff" />
                <stop offset="55%" stopColor="#c9dcf5" />
                <stop offset="100%" stopColor="#8eaad0" />
              </linearGradient>
              <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffe58f" stopOpacity="0.82" />
                <stop offset="45%" stopColor="#fbbf24" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="1000" height="320" fill="url(#skyVillage)" />

            {/* Crisp Twinkling Starfield */}
            {stars.map((st, idx) => (
              <g key={idx}>
                <circle
                  cx={st.x}
                  cy={st.y}
                  r={st.r}
                  fill={idx % 4 === 0 ? '#fef3c7' : '#e0eeff'}
                  className="l-twinkle"
                  style={{ animationDelay: `${st.d}s`, animationDuration: `${st.dur}s` }}
                />
                {st.spark && (
                  <path
                    d={`M ${st.x} ${st.y - 6} L ${st.x + 1.2} ${st.y - 1.2} L ${st.x + 6} ${st.y} L ${st.x + 1.2} ${st.y + 1.2} L ${st.x} ${st.y + 6} L ${st.x - 1.2} ${st.y + 1.2} L ${st.x - 6} ${st.y} L ${st.x - 1.2} ${st.y - 1.2} Z`}
                    fill="#fffbe6"
                    className="l-twinkle"
                    style={{ animationDelay: `${st.d + 0.6}s`, animationDuration: `${st.dur + 1}s`, opacity: 0.72 }}
                  />
                )}
              </g>
            ))}

            {/* Glowing Full Moon in Clear Open Night Sky */}
            <g>
              <circle cx="565" cy="88" r="82" fill="url(#moonGlowV)" className="l-halo-pulse" />
              <circle cx="565" cy="88" r="24" fill="#fffbe8" />
              <circle cx="558" cy="82" r="4" fill="#e5d7b0" opacity="0.35" />
              <circle cx="573" cy="94" r="3" fill="#e5d7b0" opacity="0.28" />
            </g>

            {/* Distant Snowy Alpine Ridge */}
            <path d="M0 210 Q 140 162 290 202 Q 460 154 640 198 Q 820 164 1000 198 L 1000 280 L 0 280 Z" fill="url(#snowBack)" />

            {/* Soft Pine Forest Silhouettes */}
            <g fill="#22365c" opacity="0.72">
              {[58, 92, 132, 285, 315, 595, 622, 718, 855, 892, 928, 962].map((px, i) => {
                const ph = 34 + (i % 3) * 14
                const py = 228 + (i % 2) * 8
                return (
                  <g key={px}>
                    <polygon points={`${px},${py - ph} ${px - 14},${py} ${px + 14},${py}`} />
                    <polygon points={`${px},${py - ph} ${px - 7},${py - ph * 0.56} ${px + 7},${py - ph * 0.56}`} fill="#dbeafe" opacity="0.45" />
                  </g>
                )
              })}
            </g>

            {/* Mid-ground Snow Hills */}
            <path d="M0 238 Q 240 212 520 238 Q 780 214 1000 236 L 1000 320 L 0 320 Z" fill="url(#snowMid)" />

            {/* Village Houses with Glowing Amber Windows & Chimney Smoke */}
            {[
              { x: 162, y: 204, w: 62, h: 42, roof: '#34476e', wall: '#202b48' },
              { x: 348, y: 208, w: 58, h: 40, roof: '#3c4368', wall: '#242742' },
              { x: 618, y: 210, w: 58, h: 38, roof: '#2f4569', wall: '#1d2b45' },
              { x: 778, y: 202, w: 66, h: 44, roof: '#3d4066', wall: '#252642' },
            ].map((hs, idx) => (
              <g key={hs.x} transform={`translate(${hs.x}, ${hs.y})`}>
                {/* Chimney smoke */}
                <circle cx={hs.w - 10} cy="-8" r="3" fill="#e2eeff" opacity="0.42" className="l-smoke s1" style={{ animationDelay: `${idx * 0.8}s` }} />
                <circle cx={hs.w - 6} cy="-16" r="4" fill="#e2eeff" opacity="0.32" className="l-smoke s2" style={{ animationDelay: `${idx * 0.8 + 0.6}s` }} />
                {/* Chimney */}
                <rect x={hs.w - 15} y="-2" width="9" height="18" fill="#1b243b" rx="1" />
                {/* House Wall */}
                <rect x="4" y="18" width={hs.w - 8} height={hs.h - 14} fill={hs.wall} rx="1.5" />
                {/* Pitched Roof */}
                <polygon points={`-4,20 ${hs.w / 2},-4 ${hs.w + 4},20`} fill={hs.roof} />
                {/* Snow Cap on Roof */}
                <path d={`M -6 20 L ${hs.w / 2} -6 L ${hs.w + 6} 20 Q ${hs.w - 6} 24 ${hs.w / 2} 19 Q 8 24 -6 20 Z`} fill="#eef6ff" />
                {/* Cozy Candlelight Windows */}
                <rect x="13" y="26" width="12" height="12" rx="1.5" fill="#ffd978" className="l-candle" style={{ animationDelay: `${idx * 0.5}s` }} />
                <line x1="19" y1="26" x2="19" y2="38" stroke="#854d0e" strokeWidth="1" opacity="0.55" />
                <line x1="13" y1="32" x2="25" y2="32" stroke="#854d0e" strokeWidth="1" opacity="0.55" />
                <rect x={hs.w - 25} y="26" width="12" height="12" rx="1.5" fill="#ffd978" className="l-candle" style={{ animationDelay: `${idx * 0.5 + 0.7}s` }} />
                <line x1={hs.w - 19} y1="26" x2={hs.w - 19} y2="38" stroke="#854d0e" strokeWidth="1" opacity="0.55" />
                {/* Little Door */}
                <rect x={hs.w / 2 - 4.5} y={hs.h - 10} width="9" height="14" rx="2" fill="#4f332c" />
                {/* Warm Pool on Snow */}
                <ellipse cx={hs.w / 2} cy={hs.h + 5} rx={hs.w * 0.45} ry="5" fill="#fde08d" opacity="0.22" />
              </g>
            ))}

            {/* Vintage Lamppost with Soft Golden Cone */}
            <g transform="translate(432, 224)">
              <circle cx="0" cy="-2" r="24" fill="url(#lampGlow)" className="l-halo-pulse" />
              <line x1="0" y1="0" x2="0" y2="42" stroke="#1e293b" strokeWidth="2.8" />
              <circle cx="0" cy="-2" r="4.5" fill="#fff4bd" />
              <path d="M -5 -6 L 5 -6 L 3 -10 L -3 -10 Z" fill="#1e293b" />
            </g>

            {/* Grand Illuminated Spruce / Christmas Tree (Centered for Desktop & Mobile) */}
            <g transform="translate(495, 266)">
              {/* Ground Shadow & Light Pool */}
              <ellipse cx="0" cy="4" rx="44" ry="8" fill={allDone ? '#ffe48f' : '#9cc3e8'} opacity={allDone ? 0.36 : 0.25} />
              {/* Trunk */}
              <rect x="-5" y="-12" width="10" height="16" fill="#4b3124" rx="1" />
              {/* Layered Pine Tiers */}
              <polygon points="0,-108 -34,-12 34,-12" fill="#0d4a44" />
              <polygon points="0,-124 -27,-42 27,-42" fill="#116154" />
              <polygon points="0,-138 -20,-74 20,-74" fill="#157a65" />
              {/* Snow Dusting on Tier Edges */}
              <path d="M -20 -74 Q 0 -66 20 -74 L 16 -80 Q 0 -74 -16 -80 Z" fill="#eaf4ff" opacity="0.55" />
              <path d="M -27 -42 Q 0 -32 27 -42 L 22 -48 Q 0 -41 -22 -48 Z" fill="#eaf4ff" opacity="0.52" />
              {/* Twinkling Garland Lights on Tree */}
              {[
                [-10, -88, '#ffd978'],
                [6, -94, '#ff9ec4'],
                [-16, -64, '#9be2ff'],
                [2, -62, '#ffd978'],
                [16, -58, '#ff9ec4'],
                [-22, -32, '#ffd978'],
                [-6, -34, '#ff9ec4'],
                [10, -28, '#9be2ff'],
                [24, -26, '#ffd978'],
              ].map(([lx, ly, lc]: any, i) => (
                <circle
                  key={i}
                  cx={lx}
                  cy={ly}
                  r={allDone ? 3.2 : 2.5}
                  fill={lc}
                  className="l-twinkle"
                  style={{ animationDelay: `${i * 0.28}s`, animationDuration: `${1.8 + (i % 3) * 0.5}s` }}
                />
              ))}
              {/* Glowing Star Topper */}
              <circle cx="0" cy="-140" r={allDone ? 20 : 12} fill="url(#lampGlow)" className="l-halo-pulse" />
              <path
                d="M 0 -150 L 2.8 -142.8 L 10.5 -142.5 L 4.4 -137.8 L 6.5 -130.5 L 0 -135 L -6.5 -130.5 L -4.4 -137.8 L -10.5 -142.5 L -2.8 -142.8 Z"
                fill={allDone ? '#fff7bd' : '#fde047'}
                className="l-star-pulse"
              />
            </g>

            {/* Foreground Rolling Snowdrifts */}
            <path d="M0 264 Q 260 246 540 268 Q 780 250 1000 262 L 1000 320 L 0 320 Z" fill="url(#snowFront)" />
            {/* Tiny Snowman beside Pine Tree */}
            <g transform="translate(566, 260)">
              <circle cx="0" cy="0" r="8" fill="#f8fbff" />
              <circle cx="0" cy="-11" r="6" fill="#f8fbff" />
              <circle cx="0" cy="-20" r="4.5" fill="#fff" />
              <rect x="-5" y="-16" width="10" height="3" rx="1.5" fill="#e11d48" />
              <polygon points="0,-20 6,-19 0,-18" fill="#f97316" />
              <circle cx="-1.6" cy="-21.2" r="0.8" fill="#1e293b" />
              <circle cx="1.6" cy="-21.2" r="0.8" fill="#1e293b" />
            </g>
          </svg>
        )}

        {theme === 'galaxy' && (
          <svg viewBox="0 0 1000 320" preserveAspectRatio="xMidYMax slice" className="landscape-svg">
            <defs>
              <linearGradient id="skyGalaxy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#09041c" />
                <stop offset="44%" stopColor="#1d0d42" />
                <stop offset="78%" stopColor="#3c1b6f" />
                <stop offset="100%" stopColor="#5d2d80" />
              </linearGradient>
              <radialGradient id="nebulaA" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#c084fc" stopOpacity="0.34" />
                <stop offset="60%" stopColor="#9333ea" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#9333ea" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="nebulaB" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f472b6" stopOpacity="0.26" />
                <stop offset="60%" stopColor="#7dd3fc" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="moonHaloG" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f5ecff" stopOpacity="1" />
                <stop offset="32%" stopColor="#d8b4fe" stopOpacity="0.58" />
                <stop offset="70%" stopColor="#a855f7" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="lakeG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#46226f" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#12072b" stopOpacity="0.98" />
              </linearGradient>
            </defs>

            <rect width="1000" height="320" fill="url(#skyGalaxy)" />

            {/* Breathing Cosmic Nebula Curtains */}
            <ellipse cx="440" cy="118" rx="330" ry="86" fill="url(#nebulaA)" className="l-nebula-sway" />
            <ellipse cx="670" cy="100" rx="230" ry="70" fill="url(#nebulaB)" className="l-nebula-sway alt" />

            {/* Twinkling Deep-Space Stars */}
            {stars.map((st, idx) => (
              <g key={idx}>
                <circle
                  cx={st.x}
                  cy={st.y}
                  r={st.r}
                  fill={idx % 3 === 0 ? '#fce7f3' : '#ede9fe'}
                  className="l-twinkle"
                  style={{ animationDelay: `${st.d}s`, animationDuration: `${st.dur}s` }}
                />
                {st.spark && (
                  <path
                    d={`M ${st.x} ${st.y - 6.5} L ${st.x + 1.2} ${st.y - 1.2} L ${st.x + 6.5} ${st.y} L ${st.x + 1.2} ${st.y + 1.2} L ${st.x} ${st.y + 6.5} L ${st.x - 1.2} ${st.y + 1.2} L ${st.x - 6.5} ${st.y} L ${st.x - 1.2} ${st.y - 1.2} Z`}
                    fill="#f5e1ff"
                    className="l-twinkle"
                    style={{ animationDelay: `${st.d}s`, animationDuration: `${st.dur + 0.8}s` }}
                  />
                )}
              </g>
            ))}

            {/* Graceful Periodic Shooting Stars */}
            <line x1="760" y1="26" x2="824" y2="-4" stroke="url(#moonHaloG)" strokeWidth="2" strokeLinecap="round" className="l-shooting-star s-one" />
            <line x1="510" y1="54" x2="564" y2="30" stroke="url(#moonHaloG)" strokeWidth="1.5" strokeLinecap="round" className="l-shooting-star s-two" />

            {/* Signature Luminous Purple Moon in Open Central Sky */}
            <g>
              <circle cx="530" cy="96" r="88" fill="url(#moonHaloG)" className="l-halo-pulse" />
              <circle cx="530" cy="96" r="30" fill="#f7eeff" />
              <circle cx="521" cy="88" r="5" fill="#d8c0f0" opacity="0.45" />
              <circle cx="540" cy="105" r="4" fill="#d8c0f0" opacity="0.38" />
              <circle cx="538" cy="84" r="2.5" fill="#d8c0f0" opacity="0.35" />
            </g>

            {/* Distant Violet Peaks */}
            <path d="M0 228 L 130 162 L 260 222 L 420 154 L 580 228 L 740 166 L 880 218 L 1000 182 L 1000 264 L 0 264 Z" fill="#220f48" opacity="0.9" />

            {/* Calm Mirror Lake with Moon Shimmer */}
            <rect x="0" y="228" width="1000" height="92" fill="url(#lakeG)" />
            <g className="l-water-shimmer">
              <ellipse cx="530" cy="240" rx="58" ry="3.2" fill="#e9d5ff" opacity="0.56" />
              <ellipse cx="530" cy="252" rx="42" ry="2.6" fill="#d8b4fe" opacity="0.42" />
              <ellipse cx="530" cy="264" rx="28" ry="2" fill="#fbcfe8" opacity="0.3" />
            </g>

            {/* Foreground Dark Silhouetted Ridge */}
            <path d="M0 268 Q 220 242 490 272 Q 760 244 1000 266 L 1000 320 L 0 320 Z" fill="#100626" />
          </svg>
        )}

        {/* Ambient Floating Depth Layer (Snow for Village, Fireflies/Pollen for Bloom & Galaxy) */}
        {theme === 'village' && (
          <div className="snow-layer">
            {snowflakes.map((fl, i) => (
              <span
                key={i}
                className="snowflake"
                style={{
                  left: fl.left,
                  width: fl.size,
                  height: fl.size,
                  opacity: fl.op,
                  filter: fl.blur ? `blur(${fl.blur}px)` : undefined,
                  animationDuration: `${fl.dur}s`,
                  animationDelay: `${fl.delay}s`,
                  ['--sway' as any]: `${fl.drift}px`,
                }}
              />
            ))}
          </div>
        )}

        {(theme === 'bloom' || theme === 'galaxy') && (
          <div className="motes-layer">
            {motes.map((m, i) => (
              <span
                key={i}
                className="firefly-mote"
                style={{
                  left: m.left,
                  bottom: m.bottom,
                  width: m.size,
                  height: m.size,
                  animationDuration: `${m.dur}s`,
                  animationDelay: `${m.delay}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Foreground Overlay Content */}
      <div className="landscape-content">
        <div className="landscape-topbar">
          <div className="landscape-title-wrap">
            <h2 className="editorial-greeting">{greeting}</h2>
            <p className="landscape-subtitle">
              {fmtJ(t, true)} · <span>روز {fa(pDay)} از ۱۸۰</span> · <b className="bloom-count">{statusText}</b>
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
              <span>
                {curTrack.icon} {curTrack.title}
              </span>
            </button>
            <div className="theme-switcher" role="group" aria-label="انتخاب منظره هدر">
              <button type="button" className={'t-btn' + (theme === 'bloom' ? ' on' : '')} onClick={() => changeTheme('bloom')} title="باغچهٔ بهاری">
                🌸
              </button>
              <button type="button" className={'t-btn' + (theme === 'village' ? ' on' : '')} onClick={() => changeTheme('village')} title="دهکدهٔ زمستانی و چراغ‌ها">
                ❄️
              </button>
              <button type="button" className={'t-btn' + (theme === 'galaxy' ? ' on' : '')} onClick={() => changeTheme('galaxy')} title="مهتاب بنفش">
                🌙
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Living Scene Habits: Flowers in Bloom / Hanging Glass Ornaments in Village & Galaxy */}
        {theme === 'bloom' ? (
          <div className="scene-garden" aria-label="باغچه عادت‌های امروز">
            {displayHabits.map((hab: any, idx: number) => {
              const isDone = Boolean(hab.log?.[t])
              const pal = BLOOM_COLORS[idx % BLOOM_COLORS.length]
              const stemH = 38 + ((idx * 17) % 24)
              const swayDur = 3.2 + (idx % 4) * 0.55
              const pop = justToggledId === hab.id
              return (
                <button
                  key={hab.id}
                  type="button"
                  className={'flower-btn' + (isDone ? ' bloomed' : ' bud') + (pop ? ' pop' : '')}
                  onClick={e => toggleHabit(hab.id, e)}
                  onMouseEnter={() => setHoveredId(hab.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(hab.id)}
                  onBlur={() => setHoveredId(null)}
                  style={{ ['--sway-dur' as any]: `${swayDur}s`, ['--sway-del' as any]: `${-idx * 0.45}s`, ['--glow' as any]: pal.g }}
                  title={`${shortTitle(hab.title)} — ${isDone ? 'شکوفا شده ✓' : 'برای تیک زدن کلیک کن'}`}
                  aria-label={`${shortTitle(hab.title)} (${isDone ? 'انجام شد' : 'انجام نشده'})`}
                >
                  <svg viewBox="0 0 64 98" className="flower-svg" style={{ height: 58 + stemH * 0.52 }}>
                    {/* Curving Stem & Leaves */}
                    <path
                      d={`M 32 96 Q ${idx % 2 === 0 ? 27 : 37} ${96 - stemH * 0.5} 32 ${96 - stemH}`}
                      fill="none"
                      stroke={isDone ? '#48a87e' : '#3a7c66'}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M 31 ${96 - stemH * 0.36} Q 18 ${96 - stemH * 0.46} 14 ${96 - stemH * 0.54} Q 25 ${96 - stemH * 0.5} 31 ${96 - stemH * 0.38} Z`}
                      fill="#4fb384"
                      opacity="0.92"
                    />
                    <path
                      d={`M 33 ${96 - stemH * 0.25} Q 46 ${96 - stemH * 0.36} 50 ${96 - stemH * 0.42} Q 40 ${96 - stemH * 0.4} 33 ${96 - stemH * 0.27} Z`}
                      fill="#3fa176"
                      opacity="0.9"
                    />

                    {/* Head: Closed Bud vs Luminous Bloomed Flower */}
                    {isDone ? (
                      <g transform={`translate(32, ${96 - stemH})`} className="flower-head-bloom">
                        <circle r="22" fill={pal.g} opacity="0.5" className="l-halo-pulse" />
                        {[0, 72, 144, 216, 288].map(ang => (
                          <ellipse
                            key={ang}
                            cx="0"
                            cy="-10"
                            rx="7.5"
                            ry="11"
                            fill={pal.p}
                            stroke={pal.p2}
                            strokeWidth="0.6"
                            transform={`rotate(${ang})`}
                          />
                        ))}
                        <circle r="6" fill={pal.c} />
                        <circle r="2.6" fill="#fff" opacity="0.7" cx="-1.5" cy="-1.5" />
                      </g>
                    ) : (
                      <g transform={`translate(32, ${96 - stemH})`} className="flower-head-bud">
                        <path d="M 0 -13 C 8 -8 8 4 0 6 C -8 4 -8 -8 0 -13 Z" fill={pal.p} opacity="0.55" />
                        <path d="M -5 5 Q 0 -3 5 5 Q 0 9 -5 5 Z" fill="#469e74" />
                      </g>
                    )}
                  </svg>
                  <span className="scene-label ell">{shortTitle(hab.title)}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="scene-catenary" aria-label="ریسه عادت‌های امروز">
            {/* Draped Curved SVG String + Fairy Mini-Lights */}
            <svg viewBox="0 0 1000 108" preserveAspectRatio="none" className="catenary-wire-svg" aria-hidden="true">
              <path
                d="M 0 16 Q 500 104 1000 16"
                fill="none"
                stroke={theme === 'village' ? 'rgba(255,244,210,.58)' : 'rgba(233,213,255,.52)'}
                strokeWidth="2"
              />
              {Array.from({ length: 19 }, (_, i) => {
                const u = (i + 0.5) / 19
                const x = u * 1000
                const y = catenaryY(u, 16, 44)
                return (
                  <g key={i}>
                    <circle
                      cx={x}
                      cy={y + 1.5}
                      r={allDone ? 5.5 : 4}
                      fill={theme === 'village' ? '#fde68a' : '#e9d5ff'}
                      opacity={allDone ? 0.55 : 0.3}
                      className="l-twinkle"
                      style={{ animationDelay: `${i * 0.18}s`, animationDuration: '2.4s' }}
                    />
                    <circle cx={x} cy={y + 1.5} r="2" fill={theme === 'village' ? '#fff7d6' : '#f5e8ff'} />
                  </g>
                )
              })}
            </svg>

            {/* Swinging Illustrated Hanging Ornaments / Celestial Charms */}
            <div className="catenary-ornaments">
              {displayHabits.map((hab: any, idx: number) => {
                const isDone = Boolean(hab.log?.[t])
                // Spread symmetrically from 0.11 to 0.89 along the curve (note RTL visually reverses flex, so compute left%)
                const u = count === 1 ? 0.5 : 0.11 + (idx / (count - 1)) * 0.78
                const dropY = catenaryY(u, 16, 44)
                const wireLen = 14 + (idx % 3) * 9
                const pal = theme === 'village' ? ORNAMENT_COLORS[idx % ORNAMENT_COLORS.length] : GALAXY_COLORS[idx % GALAXY_COLORS.length]
                const pop = justToggledId === hab.id
                return (
                  <button
                    key={hab.id}
                    type="button"
                    className={'ornament-btn' + (isDone ? ' lit' : '') + (pop ? ' swing-kick' : '')}
                    style={{
                      left: `${u * 100}%`,
                      top: `${dropY}px`,
                      ['--sway-dur' as any]: `${3.4 + (idx % 4) * 0.5}s`,
                      ['--sway-del' as any]: `${-idx * 0.6}s`,
                      ['--glow' as any]: pal.g,
                    }}
                    onClick={e => toggleHabit(hab.id, e)}
                    onMouseEnter={() => setHoveredId(hab.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(hab.id)}
                    onBlur={() => setHoveredId(null)}
                    title={`${shortTitle(hab.title)} — ${isDone ? 'روشن شد ✓' : 'برای روشن کردن کلیک کن'}`}
                    aria-label={`${shortTitle(hab.title)} (${isDone ? 'روشن' : 'خاموش'})`}
                  >
                    <span className="orn-thread" style={{ height: wireLen }} />
                    <svg viewBox="0 0 44 48" className="orn-svg">
                      <defs>
                        <radialGradient id={`og-${theme}-${idx}`} cx="35%" cy="30%" r="70%">
                          <stop offset="0%" stopColor={isDone ? '#fffbe6' : 'rgba(255,255,255,.45)'} />
                          <stop offset="48%" stopColor={isDone ? pal.a : 'rgba(180,198,235,.28)'} />
                          <stop offset="100%" stopColor={isDone ? pal.b : 'rgba(40,54,94,.52)'} />
                        </radialGradient>
                      </defs>
                      {/* Hanging halo when lit */}
                      {isDone && <circle cx="22" cy="27" r="20" fill={pal.g} opacity="0.52" className="l-halo-pulse" />}
                      {/* Cap */}
                      <rect x="17" y="4" width="10" height="5" rx="1.5" fill={isDone ? '#ffd978' : '#94a3b8'} />

                      {pal.shape === 'round' && (
                        <>
                          <circle
                            cx="22"
                            cy="26"
                            r="15"
                            fill={`url(#og-${theme}-${idx})`}
                            stroke={isDone ? 'rgba(255,255,255,.78)' : 'rgba(255,255,255,.28)'}
                            strokeWidth="1.2"
                          />
                          <ellipse cx="16.5" cy="19.5" rx="3.8" ry="5.5" fill="#fff" opacity={isDone ? 0.52 : 0.25} transform="rotate(-28 16.5 19.5)" />
                        </>
                      )}
                      {pal.shape === 'drop' && (
                        <>
                          <path
                            d="M 22 9 C 35 16 36 32 22 44 C 8 32 9 16 22 9 Z"
                            fill={`url(#og-${theme}-${idx})`}
                            stroke={isDone ? 'rgba(255,255,255,.78)' : 'rgba(255,255,255,.28)'}
                            strokeWidth="1.2"
                          />
                          <ellipse cx="17" cy="22" rx="3" ry="5" fill="#fff" opacity={isDone ? 0.48 : 0.22} transform="rotate(-20 17 22)" />
                        </>
                      )}
                      {pal.shape === 'lantern' && (
                        <>
                          <path
                            d="M 12 14 L 32 14 L 35 28 L 22 42 L 9 28 Z"
                            fill={`url(#og-${theme}-${idx})`}
                            stroke={isDone ? 'rgba(255,255,255,.78)' : 'rgba(255,255,255,.28)'}
                            strokeWidth="1.2"
                          />
                          <rect x="16" y="20" width="12" height="10" rx="2" fill={isDone ? '#fffbe6' : 'rgba(255,255,255,.12)'} opacity="0.72" />
                        </>
                      )}
                      {pal.shape === 'star' && (
                        <path
                          d="M 22 8 L 26 20 L 39 21 L 29 29 L 32 42 L 22 35 L 12 42 L 15 29 L 5 21 L 18 20 Z"
                          fill={`url(#og-${theme}-${idx})`}
                          stroke={isDone ? '#fffbe6' : 'rgba(255,255,255,.32)'}
                          strokeWidth="1.2"
                        />
                      )}
                      {pal.shape === 'moon' && (
                        <path
                          d="M 26 11 A 14 14 0 1 0 26 41 A 11 11 0 1 1 26 11 Z"
                          fill={`url(#og-${theme}-${idx})`}
                          stroke={isDone ? '#fffbe6' : 'rgba(255,255,255,.32)'}
                          strokeWidth="1.2"
                        />
                      )}
                      {pal.shape === 'planet' && (
                        <>
                          <circle cx="22" cy="26" r="10.5" fill={`url(#og-${theme}-${idx})`} stroke={isDone ? '#fffbe6' : 'rgba(255,255,255,.3)'} strokeWidth="1.1" />
                          <ellipse cx="22" cy="26" rx="18" ry="5" fill="none" stroke={isDone ? '#e9d5ff' : 'rgba(255,255,255,.32)'} strokeWidth="2" transform="rotate(-18 22 26)" />
                        </>
                      )}
                    </svg>
                    <span className="scene-label ell orn-lbl">{shortTitle(hab.title)}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Quiet Floating Hover Caption inside bottom edge */}
        {hoveredHabit && (
          <div className="scene-hover-caption" role="status">
            <span>{shortTitle(hoveredHabit.title)}</span>
            <span aria-hidden="true">·</span>
            <b className={hoveredHabit.log?.[t] ? 'gold' : ''}>
              {hoveredHabit.log?.[t] ? 'انجام شد ✓' : 'برای تیک زدن کلیک کن'}
            </b>
          </div>
        )}
      </div>
    </div>
  )
}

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
      floatEmoji(e.clientX || 100, e.clientY || 100, '💧', 4)
      gain(1)
    }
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

      <div className={'water-visual-wrap' + (pouring ? ' is-pouring' : '')}>
        {/* Animated Pouring Glass Carafe from Video 1 */}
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
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
            <radialGradient id="sleepMoonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff9cc" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#fde047" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle Twinkling Stars inside Sleep Arc Card */}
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
            style={{ transition: 'stroke-dashoffset .45s cubic-bezier(.22,1,.36,1)' }}
          />
          {/* Moon Knob with Ambient Halo */}
          <g transform={`translate(${cx}, ${cy})`} style={{ cursor: 'pointer', transition: 'transform .35s cubic-bezier(.22,1,.36,1)' }}>
            <circle r="24" fill="url(#sleepMoonGlow)" className="l-halo-pulse" />
            <circle r="13.5" fill="#fff7cc" />
            <text x="0" y="4.5" textAnchor="middle" fontSize="12">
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
          <button key={hOpt} type="button" className={'chip sm' + (hours === hOpt ? ' on' : '')} onClick={() => setSleepValue(hOpt)}>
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
            <circle cx="70" cy="70" r="56" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle cx="70" cy="70" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle cx="70" cy="70" r="28" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />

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
              style={{ transition: 'stroke-dashoffset .75s cubic-bezier(.22,1,.36,1)' }}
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
              style={{ transition: 'stroke-dashoffset .75s cubic-bezier(.22,1,.36,1) .08s' }}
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
              style={{ transition: 'stroke-dashoffset .75s cubic-bezier(.22,1,.36,1) .16s' }}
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
          <div key={p.id} className="pillar-card" style={{ ['--pc' as any]: p.color }} onClick={() => onOpenSection?.(p.sec)}>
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

/* ========================================================
   1. Aesthetic Habits Grid (Matches Video 00:03 - 00:05)
   ======================================================== */
export function AestheticHabitsGrid({ onOpenHabits }: { onOpenHabits?: () => void }) {
  const [s, up] = useLunar()
  const t = todayIso()

  const habitTemplates = [
    { id: 1, key: 'water', title: 'نوشیدن آب', en: 'Drink water', metric: `${fa(s.water[t] || 0)}/۸ لیوان`, ic: '💧', xp: 15, bg: 'rgba(56,189,248,0.12)', border: 'rgba(56,189,248,0.3)', glow: '#38bdf8' },
    { id: 2, key: 'workout', title: 'ورزش و تحرک', en: 'Gym / workout', metric: '۴۵ دقیقه', ic: '🏋️‍♀️', xp: 25, bg: 'rgba(244,63,94,0.12)', border: 'rgba(244,63,94,0.3)', glow: '#f43f5e' },
    { id: 3, key: 'sleep', title: 'خواب باکیفیت', en: 'Sleep', metric: `${fa(s.health[t]?.sleep || 8)} ساعت`, ic: '😴', xp: 20, bg: 'rgba(168,85,247,0.12)', border: 'rgba(168,85,247,0.3)', glow: '#a855f7' },
    { id: 4, key: 'meditation', title: 'مدیتیشن و تنفس', en: 'Meditation', metric: '۱۲ دقیقه', ic: '🧘', xp: 15, bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.3)', glow: '#22c55e' },
    { id: 5, key: 'read', title: 'مطالعه کتاب', en: 'Read', metric: '۸/۲۰ صفحه', ic: '📖', xp: 20, bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)', glow: '#f97316' },
    { id: 6, key: 'deepwork', title: 'کار عمیق و پژوهش', en: 'Deep work', metric: '۱h ۲۰m', ic: '💻', xp: 30, bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.3)', glow: '#6366f1' },
    { id: 7, key: 'skincare_am', title: 'روتین پوستی صبح', en: 'Skincare AM', metric: 'ضدآفتاب و سرم', ic: '🧴', xp: 10, bg: 'rgba(236,72,153,0.12)', border: 'rgba(236,72,153,0.3)', glow: '#ec4899' },
    { id: 8, key: 'skincare_pm', title: 'روتین پوستی شب', en: 'Skincare PM', metric: 'مرطوب‌کننده و خواب', ic: '🌙', xp: 10, bg: 'rgba(147,51,234,0.12)', border: 'rgba(147,51,234,0.3)', glow: '#9333ea' },
    { id: 9, key: 'nospend', title: 'روز بدون هزینه اضافه', en: 'No-spend day', metric: 'پس‌انداز هدفمند', ic: '💸', xp: 15, bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', glow: '#10b981' },
    { id: 10, key: 'family', title: 'تماس با خانواده', en: 'Call family', metric: 'کیفیت رابطه', ic: '📞', xp: 15, bg: 'rgba(244,114,182,0.12)', border: 'rgba(244,114,182,0.3)', glow: '#f472b6' },
  ]

  const habits = s.habits || []
  const doneCount = habits.filter((h: any) => h.log?.[t]).length

  const toggleTile = (item: any, e: any) => {
    // Match with user habit or generic habit slot
    let target = habits.find((h: any) => h.id === item.id || h.title?.includes(item.title.split(' ')[0]))
    const willBeDone = target ? !target.log?.[t] : true

    up(d => {
      let hObj = d.habits.find((h: any) => h.id === item.id || h.title?.includes(item.title.split(' ')[0]))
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
      floatEmoji(e.clientX || 200, e.clientY || 200, item.ic, 4)
      gain(item.xp)
    } else {
      sfx.tap()
    }
  }

  return (
    <div className="glass aesthetic-habits-panel">
      <div className="row between habits-header-row">
        <div>
          <b className="card-kicker">عادت‌های روزانه (Habits Board)</b>
          <small style={{ display: 'block' }}>
            {fa(doneCount)} از {fa(habitTemplates.length)} عادت امروز کامل شده است
          </small>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className="iconbtn" onClick={onOpenHabits}>
            مدیریت عادت‌ها ←
          </button>
        </div>
      </div>

      <div className="aesthetic-habits-grid">
        {habitTemplates.map(it => {
          const userHabit = habits.find((h: any) => h.id === it.id || h.title?.includes(it.title.split(' ')[0]))
          const isDone = Boolean(userHabit?.log?.[t])

          return (
            <div
              key={it.id}
              className={'pastel-habit-card' + (isDone ? ' done' : '')}
              style={{
                ['--hbg' as any]: it.bg,
                ['--hborder' as any]: it.border,
                ['--hglow' as any]: it.glow,
              }}
              onClick={e => toggleTile(it, e)}
            >
              <div className="row between habit-card-top">
                <span className="habit-ic">{it.ic}</span>
                <span className="habit-xp-pill">+{fa(it.xp)} XP</span>
              </div>
              <div className="habit-card-body">
                <b className="habit-title ell">{it.title}</b>
                <span className="habit-en-title ell">{it.en}</span>
                <small className="habit-metric ell">{isDone ? 'انجام شد ✓' : it.metric}</small>
              </div>
              <button
                type="button"
                className={'habit-check-btn' + (isDone ? ' on' : '')}
                onClick={e => {
                  e.stopPropagation()
                  toggleTile(it, e)
                }}
                aria-label={it.title}
              >
                {isDone ? '✓' : ''}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ========================================================
   2. 3D Wooden Bookshelf Widget (Matches Video 00:09, 00:10)
   ======================================================== */
export function WoodenBookshelfWidget({ onOpenLibrary }: { onOpenLibrary?: () => void }) {
  const [s, up] = useLunar()
  const [activeBook, setActiveBook] = useState<any | null>(null)
  const [catPurrs, setCatPurrs] = useState(0)
  const [candleLit, setCandleLit] = useState(true)

  const booksList = [
    { id: 1, title: 'Tomorrow, and Tomorrow', faTitle: 'فردا، و فردا، و فردا', author: 'Gabrielle Zevin', total: 418, read: 258, color: '#1e3a8a', spine: 'linear-gradient(180deg, #1e40af, #172554)', gold: true, cat: 'رمان و بازی' },
    { id: 2, title: 'Four Thousand Weeks', faTitle: 'چهار هزار هفته', author: 'Oliver Burkeman', total: 288, read: 74, color: '#b45309', spine: 'linear-gradient(180deg, #d97706, #78350f)', gold: true, cat: 'مدیریت زمان آرام' },
    { id: 3, title: 'The Creative Act', faTitle: 'عمل خلاقانه', author: 'Rick Rubin', total: 432, read: 180, color: '#b91c1c', spine: 'linear-gradient(180deg, #dc2626, #7f1d1d)', gold: true, cat: 'خلاقیت و هنر' },
    { id: 4, title: 'Stem Cells & Skin', faTitle: 'سلول‌های بنیادی و پوست', author: 'Academic Reference', total: 520, read: 310, color: '#047857', spine: 'linear-gradient(180deg, #059669, #064e3b)', gold: true, cat: 'پژوهش PhD ۲۰۲۸' },
    { id: 5, title: 'Aesthetic Anatomy', faTitle: 'آناتومی بالینی زیبایی', author: 'Medical Atlas', total: 340, read: 215, color: '#831843', spine: 'linear-gradient(180deg, #be185d, #500724)', gold: true, cat: 'پزشکی زیبایی' },
    { id: 6, title: 'Atomic Habits', faTitle: 'عادت‌های اتمی', author: 'James Clear', total: 320, read: 290, color: '#334155', spine: 'linear-gradient(180deg, #475569, #0f172a)', gold: true, cat: 'رشد فردی' },
  ]

  const addPages = (pages: number, e: any) => {
    if (!activeBook) return
    const newPages = Math.min(activeBook.total, activeBook.read + pages)
    activeBook.read = newPages
    setActiveBook({ ...activeBook })
    sfx.page()
    burst(e.clientX || 200, e.clientY || 200, '#ffd978', 14)
    gain(pages >= 25 ? 15 : 8)
  }

  return (
    <div className="glass wooden-bookshelf-card">
      <div className="row between" style={{ marginBottom: 8, padding: '0 4px' }}>
        <div>
          <b className="card-kicker">قفسهٔ کتاب‌های رویا (Library Shelf)</b>
          <small style={{ display: 'block' }}>مطالعه آرام و پیوسته · کلیک روی هر کتاب برای پیشرفت</small>
        </div>
        <button type="button" className="iconbtn" onClick={onOpenLibrary}>
          کتابخانه ←
        </button>
      </div>

      <div className="bookshelf-stage">
        {/* Books Array standing vertically */}
        <div className="shelf-books-row">
          {booksList.map(b => (
            <div
              key={b.id}
              className="shelf-book-spine"
              style={{ background: b.spine }}
              onClick={() => {
                setActiveBook(b)
                sfx.tap()
              }}
              title={`${b.faTitle} — ${fa(b.read)}/${fa(b.total)} صفحه`}
            >
              <div className="spine-ribbon" />
              <span className="spine-title">{b.title}</span>
              <span className="spine-pages num">{fa(Math.round((b.read / b.total) * 100))}%</span>
            </div>
          ))}

          {/* Shelf Accessories: Candle, Cute Cat, and Mini Clock */}
          <div className="shelf-accessories">
            <button
              type="button"
              className={'shelf-candle' + (candleLit ? ' lit' : '')}
              onClick={() => {
                setCandleLit(!candleLit)
                sfx.tap()
              }}
              title="روشن/خاموش کردن شمع"
            >
              <span className="candle-flame" />
              <span className="candle-body">🕯️</span>
            </button>
            <button
              type="button"
              className="shelf-cat"
              onClick={e => {
                setCatPurrs(c => c + 1)
                sfx.tap()
                burst(e.clientX || 150, e.clientY || 150, '#ffd978', 12)
                floatEmoji(e.clientX || 150, e.clientY || 150, catPurrs % 2 ? '💜' : '🐾', 3)
                gain(1)
              }}
              title="ناز کردن گربه ماه (ماهک)"
            >
              🐈‍⬛
            </button>
          </div>
        </div>

        {/* Realistic Wooden Shelf Surface */}
        <div className="wooden-shelf-plank">
          <div className="plank-highlight" />
          <div className="plank-shadow" />
        </div>
      </div>

      {/* Floating Book Detail Drawer when a book is picked (Matching Video 00:10) */}
      {activeBook && (
        <div className="book-inspection-modal glass" onClick={e => e.stopPropagation()}>
          <div className="row between" style={{ marginBottom: 6 }}>
            <span className="book-modal-tag">{activeBook.cat}</span>
            <button type="button" className="x" onClick={() => setActiveBook(null)}>
              ✕
            </button>
          </div>
          <h3 className="book-modal-title">{activeBook.faTitle}</h3>
          <small className="book-modal-author">{activeBook.title} · {activeBook.author}</small>
          <div className="book-modal-pages row between num" style={{ marginTop: 8 }}>
            <span>{fa(activeBook.read)} از {fa(activeBook.total)} صفحه</span>
            <b className="gold">{fa(Math.round((activeBook.read / activeBook.total) * 100))}%</b>
          </div>
          <div className="meter thin" style={{ margin: '6px 0 12px' }}>
            <i style={{ width: `${(activeBook.read / activeBook.total) * 100}%` }} />
          </div>
          <div className="row between">
            <button type="button" className="btn sm aibtn" onClick={e => addPages(10, e)}>
              +۱۰ صفحه
            </button>
            <button type="button" className="btn sm aibtn" onClick={e => addPages(25, e)}>
              +۲۵ صفحه
            </button>
            <button type="button" className="btn sm ghost" onClick={() => setActiveBook(null)}>
              بستن
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ========================================================
   3. Forest / Tree of Growth Widget (Matches Video 00:13, 00:14)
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
    burst(e.clientX || 200, e.clientY || 200, '#ff9ec4', 20)
    floatEmoji(e.clientX || 200, e.clientY || 200, '🌸', 6)
    gain(2)
  }

  return (
    <div className="glass forest-tree-card" onClick={tapTree} title="روی درخت بزن تا شکوفه‌ها ببارند!">
      <div className="row between" style={{ marginBottom: 4 }}>
        <div>
          <b className="card-kicker">جنگل و درخت رشد (Forest)</b>
          <small style={{ display: 'block' }}>
            سطح {fa(lv)} · {fa(Math.max(0, nextLevelXp - currentLevelXp))} XP تا شکوفایی مرحله بعد
          </small>
        </div>
        <span className="forest-badge num">🌱 سطح {fa(lv)}</span>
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

          {/* Ground Shadow */}
          <ellipse cx="100" cy="148" rx="60" ry="8" fill="url(#treeShadow)" />

          {/* Trunk & Branches */}
          <path
            d="M 94 148 L 96 108 Q 88 92 78 84 L 84 82 Q 95 90 98 104 L 102 104 Q 106 88 120 78 L 124 82 Q 112 90 104 108 L 106 148 Z"
            fill="#5c3826"
          />

          {/* Lush Cloud Foliage Canopy */}
          <circle cx="100" cy="62" r="38" fill="url(#treeCrownG)" opacity="0.95" />
          <circle cx="70" cy="74" r="28" fill="#ff9ec4" opacity="0.9" />
          <circle cx="130" cy="72" r="28" fill="#f472b6" opacity="0.9" />
          <circle cx="86" cy="48" r="24" fill="#ffd1e3" opacity="0.92" />
          <circle cx="116" cy="50" r="22" fill="#ffd1e3" opacity="0.92" />

          {/* Cherry Blossom Highlights */}
          {[
            [76, 56], [98, 42], [122, 58], [64, 82], [102, 78], [136, 76], [88, 70], [114, 68]
          ].map(([bx, by], i) => (
            <circle key={i} cx={bx} cy={by} r="3.2" fill="#fff5f8" className="l-twinkle" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </svg>

        {/* Floating Sakura Petals */}
        <div className="sakura-petals-wrap" aria-hidden="true">
          {[...Array(6)].map((_, i) => (
            <span key={i} className="sakura-petal" style={{ left: `${20 + i * 14}%`, animationDelay: `${i * 0.7}s` }}>
              🌸
            </span>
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
  )
}

/* ========================================================
   4. Interactive Zen Breathe Mandala Widget (Matches Video 00:13)
   ======================================================== */
export function BreatheMandalaWidget() {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in')
  const [activeDuration, setActiveDuration] = useState('1m')
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const interval = setInterval(() => {
      setPhase(p => (p === 'in' ? 'hold' : p === 'hold' ? 'out' : 'in'))
    }, 4000)
    return () => clearInterval(interval)
  }, [running])

  const phaseLabel = phase === 'in' ? 'دم عمیق (Breathe in)' : phase === 'hold' ? 'مکث و آرامش (Hold)' : 'بازدم آرام (Breathe out)'

  return (
    <div className="glass breathe-mandala-card">
      <div className="row between" style={{ marginBottom: 6 }}>
        <div>
          <b className="card-kicker">تنفس و آرامش (Breathe)</b>
          <small style={{ display: 'block' }}>یک دقیقه کافی است · A minute is enough</small>
        </div>
        <div className="breathe-dur-chips">
          {['1m', '3m', '5m'].map(d => (
            <button
              key={d}
              type="button"
              className={'chip sm' + (activeDuration === d ? ' on' : '')}
              onClick={() => setActiveDuration(d)}
            >
              {d}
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
              <ellipse
                key={ang}
                cx="60"
                cy="38"
                rx="14"
                ry="22"
                fill="url(#petalG)"
                opacity="0.6"
                transform={`rotate(${ang} 60 60)`}
              />
            ))}
            <circle cx="60" cy="60" r="16" fill="#fff" opacity="0.9" />
          </svg>
        </div>

        <div className="breathe-prompt">
          <b>{running ? phaseLabel : 'برای شروع آرامش کلیک کن'}</b>
          <button
            type="button"
            className="btn sm aibtn"
            style={{ marginTop: 8 }}
            onClick={() => {
              setRunning(!running)
              sfx.tap()
            }}
          >
            {running ? 'توقف' : 'شروع تنفس (Begin)'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ========================================================
   5. Top 3 Today & Schedule Widget (Matches Video 00:06)
   ======================================================== */
export function DailyScheduleWidget({ onOpenTasks }: { onOpenTasks?: () => void }) {
  const [s, up] = useLunar()
  const t = todayIso()

  const defaultTop3 = [
    { id: 't1', title: 'پیش‌نویس متدولوژی پایان‌نامه سرطان پوست', done: false, cat: 'پژوهش' },
    { id: 't2', title: 'تمرین ۲۰ دقیقه واژگان تخصصی اسپانیایی', done: true, cat: 'زبان' },
    { id: 't3', title: 'تکمیل فرم رزومه برای PhD 2028', done: false, cat: 'مهاجرت' },
  ]

  const scheduleTimeline = [
    { time: '۰۸:۳۰', title: 'صبحگاه آرام، یوگا و صبحانه', icon: '🧘‍♀️', color: '#34d399' },
    { time: '۱۰:۰۰', title: 'کشیک درمانی / مطالعه بالینی کیس‌ها', icon: '🩺', color: '#60a5fa' },
    { time: '۱۶:۰۰', title: 'مرور روتین پوست و مطالعه تزریق زیبایی', icon: '💉', color: '#f472b6' },
    { time: '۲۱:۰۰', title: 'ژورنال پروژه ۱۸۰ و ریلکسیشن شب', icon: '📓', color: '#c084fc' },
  ]

  const [top3, setTop3] = useState(defaultTop3)

  const toggleTask = (id: string, e: any) => {
    setTop3(tasks =>
      tasks.map(k => {
        if (k.id === id) {
          const willBe = !k.done
          if (willBe) {
            sfx.done()
            burst(e.clientX || 200, e.clientY || 200, '#ffd978', 16)
            gain(15)
          } else {
            sfx.tap()
          }
          return { ...k, done: willBe }
        }
        return k
      })
    )
  }

  const doneCount = top3.filter(k => k.done).length

  return (
    <div className="glass daily-schedule-card">
      <div className="schedule-split-row">
        {/* Top 3 Priorities Checklist */}
        <div className="top3-column">
          <div className="row between" style={{ marginBottom: 6 }}>
            <b className="card-kicker">۳ اقدام طلایی امروز (Top 3)</b>
            <span className="num gold">{fa(doneCount)} از ۳</span>
          </div>
          <div className="top3-list">
            {top3.map(item => (
              <div
                key={item.id}
                className={'top3-item' + (item.done ? ' done' : '')}
                onClick={e => toggleTask(item.id, e)}
              >
                <button type="button" className={'tick' + (item.done ? ' on' : '')}>
                  {item.done ? '✓' : ''}
                </button>
                <div className="grow">
                  <span className="top3-text ell">{item.title}</span>
                  <small className="top3-cat">{item.cat}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Schedule Timeline */}
        <div className="timeline-column">
          <div className="row between" style={{ marginBottom: 6 }}>
            <b className="card-kicker">برنامه روز (Today's Timeline)</b>
            <button type="button" className="iconbtn" onClick={onOpenTasks}>
              همه کارها ←
            </button>
          </div>
          <div className="timeline-chips-list">
            {scheduleTimeline.map((item, idx) => (
              <div key={idx} className="timeline-chip-row" style={{ ['--tc' as any]: item.color }}>
                <span className="tl-time num">{item.time}</span>
                <span className="tl-ic">{item.icon}</span>
                <span className="tl-title ell">{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ========================================================
   6. Polaroid Vision Board Widget (Matches Video 00:13)
   ======================================================== */
export function VisionBoardWidget({ onOpenSection }: { onOpenSection?: (sec: string) => void }) {
  const polaroids = [
    { id: 'phd', title: 'PhD Biomedical Sciences 2028', subtitle: 'اروپا / سوئیس — سلول‌های بنیادی', icon: '✈️', color: '#c084fc', sec: 'migration', tape: 'tape-pink' },
    { id: 'aesthetic', title: 'کلینیک و آکادمی پوست و زیبایی', subtitle: 'پزشک زیبایی مستقل و ماهر', icon: '💉', color: '#f472b6', sec: 'aesthetic', tape: 'tape-gold' },
    { id: 'travel', title: 'اسپانیایی، سفر و هنر', subtitle: 'IELTS 7.5 + مکالمه اسپانیایی', icon: '🗣️', color: '#38bdf8', sec: 'languages', tape: 'tape-blue' },
    { id: 'fitness', title: 'تندرستی و وزن ایده‌آل ۶۶kg', subtitle: 'پوست شاداب، انرژی بالا و آرامش', icon: '🧘‍♀️', color: '#34d399', sec: 'health', tape: 'tape-green' },
  ]

  return (
    <div className="glass vision-board-card">
      <div className="row between" style={{ marginBottom: 10 }}>
        <div>
          <b className="card-kicker">تابلوی الهام و چشم‌انداز (Vision Board)</b>
          <small style={{ display: 'block' }}>تصویر زندگی ایده‌آل رویا جان در افق ۲۰۲۶–۲۰۲۸</small>
        </div>
        <span className="vision-badge">✨ رویاهای ۲۰۲۸</span>
      </div>

      <div className="polaroid-grid">
        {polaroids.map(p => (
          <div
            key={p.id}
            className={`polaroid-card ${p.tape}`}
            onClick={() => onOpenSection?.(p.sec)}
          >
            <div className="washi-tape-strip" />
            <div className="polaroid-image-area" style={{ background: `linear-gradient(135deg, ${p.color}22, rgba(255,255,255,0.06))` }}>
              <span className="polaroid-big-icon">{p.icon}</span>
            </div>
            <div className="polaroid-caption">
              <b className="ell">{p.title}</b>
              <small className="ell">{p.subtitle}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

