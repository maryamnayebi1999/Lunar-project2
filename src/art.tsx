import { useId, useState } from 'react'

const hash = (s: string) => {
  let h = 2166136261
  for (const c of s) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
const rnd = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const PAL = [
  ['#24114c', '#7246c9', '#f6c1ff'],
  ['#162655', '#4b72e8', '#ffd978'],
  ['#42164c', '#c956a8', '#ffe7a8'],
  ['#0f2644', '#2e9ec4', '#e8d4ff'],
  ['#2d134a', '#9152dc', '#ffc2e2'],
  ['#1a1040', '#6042b8', '#ffd978'],
]

export function Cover({ title, w = 90, h = 130, kind = 'book' }: { title: string; w?: number; h?: number; kind?: string }) {
  const hs = hash(title || 'x')
  const r = rnd(hs)
  const p = PAL[hs % PAL.length]
  const sym = hs % 5
  const stars = Array.from({ length: 14 }, () => [r() * w, r() * h * 0.68, r() * 1.45 + 0.35])
  const id = 'cov-' + hs + useId().replace(/:/g, '')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="cov-svg" style={{ borderRadius: 10, flex: 'none' }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p[0]} />
          <stop offset="1" stopColor={p[1]} />
        </linearGradient>
        <linearGradient id={id + 'sh'} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="45%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id})`} />
      <rect width={w} height={h} fill={`url(#${id}sh)`} />
      {kind === 'show' ? (
        <>
          <rect x="0" y="0" width={w} height={h * 0.14} fill="#000" opacity=".28" />
          {[0.14, 0.34, 0.54, 0.74, 0.9].map((rx, i) => (
            <rect key={i} x={w * rx - 3} y="3" width="6" height={Math.max(4, h * 0.06)} rx="1.5" fill={p[2]} opacity=".55" />
          ))}
          <g transform={`translate(${w / 2} ${h * 0.44})`}>
            <circle r={w * 0.24} fill="rgba(0,0,0,.28)" stroke={p[2]} strokeOpacity=".6" strokeWidth="1.4" />
            <polygon points={`${-w * 0.07},${-w * 0.11} ${w * 0.13},0 ${-w * 0.07},${w * 0.11}`} fill={p[2]} />
          </g>
        </>
      ) : (
        <>
          <rect x="0" y="0" width={w * 0.085} height={h} fill="#000" opacity=".26" />
          <line x1={w * 0.085} x2={w * 0.085} y1="0" y2={h} stroke={p[2]} strokeOpacity=".35" strokeWidth="1" />
          {stars.map((s, i) => (
            <circle key={i} cx={s[0]} cy={s[1]} r={s[2]} fill={p[2]} opacity=".82" />
          ))}
          <g transform={`translate(${w / 2} ${h * 0.42})`} fill={p[2]} stroke={p[2]}>
            {sym === 0 && (
              <>
                <circle r={w * 0.22} />
                <circle cx={w * 0.1} cy={-w * 0.04} r={w * 0.2} fill={p[0]} stroke="none" />
              </>
            )}
            {sym === 1 && (
              <path
                d={`M0 ${-w * 0.26} L${w * 0.06} ${-w * 0.06} L${w * 0.26} 0 L${w * 0.06} ${w * 0.06} L0 ${w * 0.26} L${-w * 0.06} ${w * 0.06} L${-w * 0.26} 0 L${-w * 0.06} ${-w * 0.06}Z`}
                stroke="none"
              />
            )}
            {sym === 2 &&
              Array.from({ length: 6 }).map((_, i) => (
                <ellipse key={i} rx={w * 0.065} ry={w * 0.17} cy={-w * 0.14} transform={`rotate(${i * 60})`} stroke="none" opacity=".88" />
              ))}
            {sym === 3 && <path d={`M${-w * 0.21} ${w * 0.12} L0 ${-w * 0.22} L${w * 0.21} ${w * 0.12}Z`} fill="none" strokeWidth="2" />}
            {sym === 4 && (
              <>
                <circle r={w * 0.21} fill="none" strokeWidth="2" />
                <circle r={w * 0.08} stroke="none" />
              </>
            )}
          </g>
        </>
      )}
      <text x={w / 2} y={h - 14} textAnchor="middle" fontSize={Math.max(8.5, w / 9.2)} fill="#fff" fontWeight="700">
        {(title || '').slice(0, 16)}
      </text>
      {kind === 'show' && <rect x="4" y="4" width={w - 8} height={h - 8} fill="none" stroke={p[2]} opacity=".45" rx="7" />}
    </svg>
  )
}

export function MoonOrb({ phase, size = 94 }: { phase: number; size?: number }) {
  const id = 'mo-' + useId().replace(/:/g, '')
  const r = 38
  const lit = 1 - Math.abs(phase - 0.5) * 2
  const shift = phase < 0.5 ? (1 - phase * 2) * r * 1.9 : -((phase - 0.5) * 2) * r * 1.9
  return (
    <div className="moonorb-wrap" style={{ width: size, height: size }}>
      <div className="moonorb-halo" aria-hidden="true" />
      <div className="orbit" aria-hidden="true">
        <i />
      </div>
      <div className="orbit orbit-2" aria-hidden="true">
        <i />
      </div>
      <svg width={size} height={size} viewBox="0 0 100 100" className="moonorb-svg" aria-label={`فاز ماه ${Math.round(lit * 100)}٪`}>
        <defs>
          <radialGradient id={id + 'g'} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#fffef5" />
            <stop offset="48%" stopColor="#f3e6ff" />
            <stop offset="100%" stopColor="#aa89ea" />
          </radialGradient>
          <radialGradient id={id + 'h'} cx="50%" cy="50%" r="50%">
            <stop offset="52%" stopColor="#ebd6ff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ebd6ff" stopOpacity="0" />
          </radialGradient>
          <clipPath id={id + 'c'}>
            <circle cx="50" cy="50" r={r} />
          </clipPath>
        </defs>
        <circle cx="50" cy="50" r="50" fill={`url(#${id}h)`} />
        <g clipPath={`url(#${id}c)`}>
          <circle cx="50" cy="50" r={r} fill={`url(#${id}g)`} />
          <g fill="#8c6fc6" opacity="0.24">
            <circle cx="35" cy="38" r="7.5" />
            <circle cx="63" cy="57" r="9.5" />
            <circle cx="44" cy="68" r="4.5" />
            <circle cx="58" cy="32" r="4.2" />
            <circle cx="30" cy="58" r="3.6" />
          </g>
          <circle cx={50 + shift} cy="50" r={r * 1.04} fill="#140c36" opacity={0.93} style={{ transition: 'cx 1s ease' }} />
        </g>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="1.2" />
      </svg>
    </div>
  )
}

export function Glass({ pct, goal }: { pct: number; goal?: boolean }) {
  const id = 'gl-' + useId().replace(/:/g, '')
  const y = 104 - Math.min(1, Math.max(0, pct)) * 84
  return (
    <svg width="142" height="170" viewBox="0 0 120 150" className={goal ? 'glass-win' : 'glass-svg'}>
      <defs>
        <clipPath id={id + 'c'}>
          <path d="M21 12 H99 L91 138 Q60 146 29 138Z" />
        </clipPath>
        <linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a8e8ff" />
          <stop offset="55%" stopColor="#5ab6ff" />
          <stop offset="100%" stopColor="#2e74e8" />
        </linearGradient>
      </defs>
      <path d="M20 10 H100 L92 140 Q60 148 28 140Z" fill="rgba(255,255,255,.07)" stroke="rgba(215,240,255,.78)" strokeWidth="2.5" />
      {[36, 62, 88, 114].map(ly => (
        <line key={ly} x1="28" x2="36" y1={ly} y2={ly} stroke="rgba(255,255,255,.32)" strokeWidth="1.5" strokeLinecap="round" />
      ))}
      <g clipPath={`url(#${id}c)`}>
        <g style={{ transform: `translateY(${y - 12}px)`, transition: 'transform .78s cubic-bezier(.16,1,.3,1)' }}>
          <path className="wave" d="M-40 20 Q-20 7 0 20 T40 20 T80 20 T120 20 T160 20 V170 H-40Z" fill={`url(#${id}w)`} opacity=".92" />
          <path className="wave2" d="M-40 24 Q-20 12 0 24 T40 24 T80 24 T120 24 T160 24 V170 H-40Z" fill="#d8f5ff" opacity=".48" />
        </g>
        {pct > 0 &&
          [0, 1, 2, 3, 4].map(i => (
            <circle key={i} className="bub" style={{ animationDelay: i * 0.52 + 's' }} cx={36 + i * 12} cy="132" r={i % 2 ? 2.2 : 3.4} fill="#fff" opacity=".8" />
          ))}
      </g>
      <path d="M27 18 L34 132" stroke="rgba(255,255,255,.4)" strokeWidth="3" strokeLinecap="round" />
      <path d="M92 22 L87 68" stroke="rgba(255,255,255,.18)" strokeWidth="2" strokeLinecap="round" />
      {goal && (
        <g className="goal-flare">
          <circle cx="60" cy="76" r="24" fill="rgba(255,217,120,.28)" />
          <text x="60" y="84" textAnchor="middle" fontSize="26">✨</text>
        </g>
      )}
    </svg>
  )
}

export function Ring({ v, size = 90, color = '#c9a8ff', label }: { v: number; size?: number; color?: string; label?: string }) {
  const sw = Math.max(5.5, size * 0.088)
  const r = size / 2 - sw
  const c = 2 * Math.PI * r
  const clamped = Math.min(1, Math.max(0, v))
  const angle = -Math.PI / 2 + clamped * Math.PI * 2
  const tipX = size / 2 + Math.cos(angle) * r
  const tipY = size / 2 + Math.sin(angle) * r
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ring-svg">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeOpacity="0.12" strokeWidth={sw} fill="none" />
      <circle
        className="ringfg"
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={sw}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - clamped)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ filter: clamped > 0 ? `drop-shadow(0 0 8px ${color}88)` : undefined }}
      />
      {clamped > 0.02 && (
        <circle
          cx={tipX}
          cy={tipY}
          r={sw * 0.52}
          fill="#fff"
          className="ring-tip"
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      )}
      <text
        x="50%"
        y="52%"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="currentColor"
        fontSize={size / 4.15}
        fontWeight="700"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {label}
      </text>
    </svg>
  )
}

export function Bars({ data, labels, color = '#c9a8ff', h = 90 }: { data: number[]; labels?: string[]; color?: string; h?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  const m = Math.max(1, ...data)
  return (
    <div className="bars-wrap">
      <div className="bars" style={{ height: h + 30 }}>
        {data.map((v, i) => {
          const bh = Math.max(5, (v / m) * h)
          return (
            <div
              key={i}
              className={`bcol${hover === i ? ' act' : ''}`}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
            >
              <span className="bval" style={{ opacity: hover === i || v > 0 ? (hover === i ? 1 : 0.72) : 0 }}>
                {v > 0 ? v : ''}
              </span>
              <div
                className="bar"
                style={{
                  height: bh,
                  background: `linear-gradient(180deg, #fff 0%, ${color} 18%, color-mix(in srgb, ${color} 38%, transparent) 100%)`,
                  boxShadow: hover === i ? `0 0 18px ${color}88` : `0 4px 12px ${color}33`,
                  animationDelay: i * 48 + 'ms',
                }}
              />
              <small>{labels?.[i]}</small>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function Sparkline({ data, color = '#b690ff', h = 42 }: { data: number[]; color?: string; h?: number }) {
  const id = 'sp-' + useId().replace(/:/g, '')
  if (!data.length) return null
  const w = 160
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = Math.max(1, max - min)
  const pts = data.map((v, i) => {
    const x = data.length === 1 ? w / 2 : (i / (data.length - 1)) * (w - 8) + 4
    const y = h - 6 - ((v - min) / range) * (h - 12)
    return [x, y] as const
  })
  const d = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ')
  const area = `${d} L${pts[pts.length - 1][0]},${h} L${pts[0][0]},${h}Z`
  const last = pts[pts.length - 1]
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="sparkline">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.46" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} className="sp-area" />
      <path d={d} fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="sp-line" pathLength="1" />
      <circle cx={last[0]} cy={last[1]} r="6.5" fill={color} opacity="0.28" className="sp-pulse" />
      <circle cx={last[0]} cy={last[1]} r="3.4" fill="#fff" stroke={color} strokeWidth="1.5" />
    </svg>
  )
}
