import { useEffect, useState, useRef } from 'react'
import { moonPhase, todayIso, fa } from './jalali'
import { ART } from './assets/art'
import { useLunar, gain } from './store'
import { TRACKS, toggleMusic, playSynth, useMusic } from './music'
import { burst, floatEmoji, sfx } from './fx'

export const ZONES: any[] = [
  {
    id: 'study',
    scene: 'study-bg.jpg',
    hero: 'study.jpg',
    x: 312,
    y: 222,
    e: '🔭',
    fa: 'میز مطالعه',
    en: 'Study',
    color: '#7fd6ff',
    tabs: ['calendar', 'events', 'journal', 'notes', 'finance', 'lists'],
  },
  {
    id: 'shelf',
    scene: 'library.jpg',
    x: 92,
    y: 218,
    e: '📚',
    fa: 'کتابخانه و آکادمی',
    en: 'Academy',
    color: '#ffd978',
    tabs: ['library', 'medical', 'research', 'migration', 'languages', 'habits', 'goals'],
  },
  {
    id: 'bed',
    scene: 'rest.jpg',
    x: 96,
    y: 398,
    e: '🛏️',
    fa: 'سلامت و آرامش',
    en: 'Wellness',
    color: '#c9a8ff',
    tabs: ['health', 'cycle', 'meds', 'breathe'],
  },
  {
    id: 'desk',
    scene: 'workspace.jpg',
    x: 218,
    y: 486,
    e: '🏰',
    fa: 'میز کار و AI',
    en: 'Desk & AI',
    color: '#8dffb8',
    tabs: ['today', 'tasks', 'focus', 'tech', 'report', 'insights'],
  },
  {
    id: 'vanity',
    scene: 'beauty.jpg',
    x: 334,
    y: 405,
    e: '🪞',
    fa: 'زیبایی و کلینیک',
    en: 'Vanity',
    color: '#ff9ad5',
    tabs: ['beauty', 'aesthetic'],
  },
  {
    id: 'moon',
    scene: '',
    x: 200,
    y: 120,
    e: '🌙',
    fa: 'دستیار ماه',
    en: 'Moon',
    color: '#e9d5ff',
    tabs: ['moon', 'profile', 'player', 'game', 'settings'],
  },
]

export function timeOfDay(h: number) {
  return h >= 5 && h < 7.5 ? 'dawn' : h >= 7.5 && h < 17 ? 'day' : h >= 17 && h < 19.5 ? 'dusk' : 'night'
}

const SKY: any = {
  night: ['#0a0728', '#251456', '#3d227d'],
  dawn: ['#2e1d5e', '#7b4988', '#ffb28e'],
  day: ['#4a8ef7', '#89beff', '#e4d6ff'],
  dusk: ['#2a1452', '#7a2f6e', '#ff8070'],
}

const AMBIANCES = [
  ['auto', '✨ خودکار'],
  ['moon', '🌙 مهتابی'],
  ['candle', '🕯️ شمع‌آرایی'],
  ['rain', '🌧️ بارانی'],
  ['dawn', '🌅 طلوع'],
] as const

export function Room({
  onTap,
  lang,
  zoom,
  setZoom,
  img,
  pos,
  edit,
  onMove,
}: {
  onTap: (z: any, e: any) => void
  lang: string
  zoom: number
  setZoom: (f: (z: number) => number) => void
  img?: string
  pos: any
  edit: boolean
  onMove: (id: string, p: number[]) => void
}) {
  const [s] = useLunar()
  const music = useMusic()
  const roomRef = useRef<HTMLDivElement>(null)
  const dragId = useRef('')
  const [fail, setFail] = useState(false)
  const [amb, setAmb] = useState<'auto' | 'moon' | 'candle' | 'rain' | 'dawn'>('auto')
  const [tilt, setTilt] = useState([0, 0])
  const [hoverZone, setHoverZone] = useState<string>('')
  const [purrCount, setPurrCount] = useState(0)

  const src = img || ART.magicRoom
  const pts = useRef<Map<number, { x: number; y: number }>>(new Map())
  const last = useRef(0)
  const dist = () => {
    const a = [...pts.current.values()]
    return a.length === 2 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0
  }
  const clamp = (z: number) => Math.min(3, Math.max(1, +z.toFixed(2)))
  const pd = (e: any) => {
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    last.current = dist()
  }
  const pm = (e: any) => {
    if (!pts.current.has(e.pointerId)) return
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const d = dist()
    if (d && last.current) {
      const k = d / last.current
      if (Math.abs(k - 1) > 0.01) {
        setZoom(z => clamp(z * k))
        last.current = d
      }
    }
  }
  const pu = (e: any) => {
    pts.current.delete(e.pointerId)
    last.current = dist()
  }
  const wh = (e: any) => {
    if (e.ctrlKey) {
      e.preventDefault()
      setZoom(z => clamp(z * (e.deltaY < 0 ? 1.08 : 0.93)))
    }
  }

  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(id)
  }, [])

  const autoTod = timeOfDay(now.getHours() + now.getMinutes() / 60)
  const tod = amb === 'auto' ? autoTod : amb === 'dawn' ? 'dawn' : 'night'
  const sk = SKY[tod]
  const ph = moonPhase(now)
  const R = 28
  const dx = ph < 0.5 ? ph * 2 * R * 2 : (ph * 2 - 2) * R * 2
  const stars = Array.from({ length: 18 }, (_, i) => [146 + ((i * 23) % 108), 52 + ((i * 19) % 116), (i % 3) * 0.5 + 0.9, i])

  // Live metrics from Roya's real planner state
  const t = todayIso()
  const openTasks = s.tasks.filter((x: any) => x.date === t && !x.done).length
  const water = s.water[t] || 0
  const readingBooks = s.books.filter((b: any) => b.status === 'reading').length
  const habitOpen = s.habits.filter((h: any) => !h.log?.[t]).length
  const zoneStatus: Record<string, string> = {
    desk: openTasks ? `${fa(openTasks)} کار باز امروز` : 'همهٔ کارها انجام شد',
    shelf: `${fa(readingBooks)} کتاب جاری · PhD 2028 و پژوهش`,
    study: `ژورنال پروژه ۱۸۰ · مالی و برنامه‌ریز`,
    bed: `💧 ${fa(water)}/۸ لیوان آب · سلامت و خواب`,
    vanity: `پوست و مو + کتابخانه تزریق زیبایی`,
    moon: `${fa(habitOpen)} عادت باز · دستیار هوشمند رویا`,
  }

  const curTrack = TRACKS.find(tr => tr.id === music.trackId) || TRACKS[0]
  const nextTrack = () => {
    const idx = TRACKS.findIndex(tr => tr.id === music.trackId)
    const nxt = TRACKS[(idx + 1) % TRACKS.length]
    playSynth(nxt.id)
    sfx.tap()
  }

  return (
    <div className="room-stage-outer">
      {/* Live Magical Room Control & Music HUD */}
      <div className="glass room-hud">
        <div className="row between" style={{ gap: 8 }}>
          <div className="row" style={{ gap: 6 }}>
            <button
              type="button"
              className={'btn sm ' + (music.playing ? '' : 'aibtn')}
              onClick={() => {
                toggleMusic()
                sfx.tap()
              }}
            >
              {music.playing ? '⏸ مکث موسیقی' : '🎵 پخش موسیقی'}
            </button>
            <button type="button" className="btn sm ghost" onClick={nextTrack} title="تغییر قطعه">
              {curTrack.icon} {curTrack.title} ↻
            </button>
          </div>
          <small className="num">خوش اومدی رویا جان · {zoneStatus[hoverZone] || 'روی بخش‌های اتاق بزن'}</small>
        </div>
        <div className="chips" style={{ margin: '6px 0 0' }}>
          {AMBIANCES.map(([id, label]) => (
            <button key={id} type="button" className={'chip' + (amb === id ? ' on' : '')} onClick={() => setAmb(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={'roomwrap room-3d amb-' + amb}
        data-tod={tod}
        onPointerDown={pd}
        onPointerMove={e => {
          pm(e)
          if (!edit && !s.settings.reduce && roomRef.current) {
            const r = roomRef.current.getBoundingClientRect()
            setTilt([-((e.clientY - r.top) / r.height - 0.5) * 6, ((e.clientX - r.left) / r.width - 0.5) * 6])
          }
        }}
        onPointerUp={pu}
        onPointerCancel={pu}
        onPointerLeave={() => setTilt([0, 0])}
        onWheel={wh}
      >
        <div
          className="room"
          ref={roomRef}
          style={{
            width: zoom * 100 + '%',
            transform: edit || zoom > 1 ? undefined : `perspective(1200px) rotateX(${tilt[0]}deg) rotateY(${tilt[1]}deg)`,
          }}
        >
          {src && !fail ? (
            <img
              src={src}
              alt="اتاق جادویی رویا"
              className="roomsvg roomimg"
              draggable={false}
              referrerPolicy="no-referrer"
              onError={() => setFail(true)}
            />
          ) : (
            <svg viewBox="0 0 400 560" className="roomsvg">
              <defs>
                <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={sk[0]} />
                  <stop offset="0.65" stopColor="#261354" />
                  <stop offset="1" stopColor="#1b0e3e" />
                </linearGradient>
                <linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={sk[0]} />
                  <stop offset="0.55" stopColor={sk[1]} />
                  <stop offset="1" stopColor={sk[2]} />
                </linearGradient>
                <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#38206c" />
                  <stop offset="1" stopColor="#140a32" />
                </linearGradient>
                <clipPath id="winClip">
                  <path d="M132 198 V102 A68 68 0 0 1 268 102 V198Z" />
                </clipPath>
              </defs>
              <rect width="400" height="560" fill="url(#wallG)" />
              <rect y="385" width="400" height="175" fill="url(#floorG)" />
              <path d="M132 198 V102 A68 68 0 0 1 268 102 V198Z" fill="url(#winSky)" />
              <g clipPath="url(#winClip)">
                {tod !== 'day' &&
                  stars.map(st => (
                    <circle key={st[3]} className="tw" style={{ animationDelay: st[3] * 0.25 + 's' }} cx={st[0]} cy={st[1]} r={st[2]} fill="#fff" />
                  ))}
                <circle cx="200" cy="108" r={R} fill="#fff3d1" />
                <circle cx={200 + dx} cy="108" r={R + 0.6} fill={sk[1]} />
              </g>
              <path d="M132 198 V102 A68 68 0 0 1 268 102 V198Z" fill="none" stroke="#e9c8ff" strokeWidth="5" opacity=".9" />
            </svg>
          )}

          {/* Subtle glowing constellation threads linking the room */}
          <svg viewBox="0 0 400 560" className="room-constellation" aria-hidden="true">
            <path
              d="M92 218 L200 120 L312 222 L334 405 L218 486 L96 398 Z"
              fill="none"
              stroke="rgba(225,195,255,.26)"
              strokeWidth="1.2"
              strokeDasharray="5 6"
            />
          </svg>

          {/* Animated Window Moon Glow + Rain Streaks */}
          <div className="room-beam" aria-hidden="true" />
          <div className="room-glow room-glow-vanity" aria-hidden="true" />
          <div className="room-glow room-glow-desk" aria-hidden="true" />
          <div className="room-glow room-glow-orb" aria-hidden="true" />

          {amb === 'rain' && (
            <div className="room-rain" aria-hidden="true">
              {Array.from({ length: 24 }).map((_, i) => (
                <i
                  key={i}
                  style={{
                    left: 28 + ((i * 7) % 44) + '%',
                    animationDelay: (i * 0.13) % 1.4 + 's',
                    animationDuration: 0.75 + (i % 4) * 0.15 + 's',
                  }}
                />
              ))}
            </div>
          )}

          {/* Animated Floating Fairy Stardust & Musical Notes when playing */}
          <div className="room-motes" aria-hidden="true">
            {[...Array(18)].map((_, i) => (
              <i
                key={i}
                style={{
                  left: 10 + ((i * 19) % 82) + '%',
                  top: 10 + ((i * 29) % 78) + '%',
                  animationDelay: i * 0.32 + 's',
                  animationDuration: 3.8 + (i % 4) * 1.1 + 's',
                }}
              />
            ))}
          </div>
          {music.playing && (
            <div className="room-notes" aria-hidden="true">
              {['♪', '♫', '✦', '♬'].map((n, i) => (
                <span key={i} style={{ left: 20 + i * 20 + '%', animationDelay: i * 0.8 + 's' }}>
                  {n}
                </span>
              ))}
            </div>
          )}

          {/* Interactive Cozy Companion on the Bed */}
          {!edit && (
            <button
              type="button"
              className="room-kitty"
              title="ناز کردن گربهٔ ماه (ماهک)"
              onClick={e => {
                e.stopPropagation()
                setPurrCount(c => c + 1)
                sfx.tap()
                burst(e.clientX, e.clientY, '#ffd978', 12)
                floatEmoji(e.clientX, e.clientY, purrCount % 2 ? '💜' : '🐾', 4)
                gain(1)
              }}
            >
              <span>🐈‍⬛</span>
            </button>
          )}

          <div className="tint" />

          {ZONES.map(z => {
            const p = pos?.[z.id] || [z.x, z.y]
            const count = z.id === 'desk' ? openTasks : z.id === 'moon' ? habitOpen : 0
            return (
              <button
                key={z.id}
                className={'hot' + (edit ? ' editing' : '')}
                style={{ left: p[0] / 4 + '%', top: p[1] / 5.6 + '%', ['--c' as any]: z.color, touchAction: edit ? 'none' : undefined }}
                onPointerEnter={() => setHoverZone(z.id)}
                onPointerLeave={() => setHoverZone('')}
                onPointerDown={e => {
                  if (!edit) return
                  e.stopPropagation()
                  e.currentTarget.setPointerCapture(e.pointerId)
                  dragId.current = z.id
                }}
                onPointerMove={e => {
                  if (edit && dragId.current === z.id && roomRef.current) {
                    const r = roomRef.current.getBoundingClientRect()
                    onMove(z.id, [
                      Math.min(400, Math.max(0, ((e.clientX - r.left) / r.width) * 400)),
                      Math.min(560, Math.max(0, ((e.clientY - r.top) / r.height) * 560)),
                    ])
                  }
                }}
                onPointerUp={() => {
                  dragId.current = ''
                }}
                onClick={e => {
                  if (!edit) onTap(z, e)
                }}
              >
                <i className="hot-ring" aria-hidden="true" />
                <span>{z.e}</span>
                {count > 0 && <b className="hot-badge num">{fa(count)}</b>}
                <small>{lang === 'en' ? z.en : z.fa}</small>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
