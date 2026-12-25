import { useEffect, useState, useRef } from 'react'
import { moonPhase } from './jalali'
import { ART } from './assets/art'

export const ZONES: any[] = [
  { id: 'study', scene: 'study-bg.jpg', hero: 'study.jpg', x: 312, y: 222, e: '🔭', fa: 'میز مطالعه', en: 'Study', color: '#7fd6ff', tabs: ['calendar', 'events', 'journal', 'notes', 'finance', 'lists'] },
  { id: 'shelf', scene: 'library.jpg', x: 92, y: 218, e: '📚', fa: 'قفسهٔ کتاب', en: 'Library', color: '#ffd978', tabs: ['library', 'habits', 'goals'] },
  { id: 'bed', scene: 'rest.jpg', x: 96, y: 398, e: '🛏️', fa: 'تخت', en: 'Bed', color: '#c9a8ff', tabs: ['health', 'cycle', 'meds', 'breathe'] },
  { id: 'desk', scene: 'workspace.jpg', x: 218, y: 486, e: '🏰', fa: 'میز کار', en: 'Desk', color: '#8dffb8', tabs: ['today', 'tasks', 'focus', 'report', 'insights'] },
  { id: 'vanity', scene: 'beauty.jpg', x: 334, y: 405, e: '🪞', fa: 'میز آرایش', en: 'Vanity', color: '#ff9ad5', tabs: ['beauty'] },
  { id: 'moon', scene: '', x: 200, y: 120, e: '🌙', fa: 'دستیار ماه', en: 'Moon', color: '#e9d5ff', tabs: ['moon', 'player', 'game', 'settings'] },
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
  const roomRef = useRef<HTMLDivElement>(null)
  const dragId = useRef('')
  const [fail, setFail] = useState(false)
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
  const tod = timeOfDay(now.getHours() + now.getMinutes() / 60)
  const sk = SKY[tod]
  const ph = moonPhase(now)
  const R = 28
  const dx = ph < 0.5 ? ph * 2 * R * 2 : (ph * 2 - 2) * R * 2
  const stars = Array.from({ length: 18 }, (_, i) => [146 + ((i * 23) % 108), 52 + ((i * 19) % 116), (i % 3) * 0.5 + 0.9, i])

  return (
    <div className="roomwrap" data-tod={tod} onPointerDown={pd} onPointerMove={pm} onPointerUp={pu} onPointerCancel={pu} onWheel={wh}>
      <div className="room" ref={roomRef} style={{ width: zoom * 100 + '%' }}>
        {src && !fail ? (
          <img
            src={src}
            alt="اتاق جادویی لونار"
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
                stars.map(s => (
                  <circle key={s[3]} className="tw" style={{ animationDelay: s[3] * 0.25 + 's' }} cx={s[0]} cy={s[1]} r={s[2]} fill="#fff" />
                ))}
              <circle cx="200" cy="108" r={R} fill="#fff3d1" />
              <circle cx={200 + dx} cy="108" r={R + 0.6} fill={sk[1]} />
            </g>
            <path d="M132 198 V102 A68 68 0 0 1 268 102 V198Z" fill="none" stroke="#e9c8ff" strokeWidth="5" opacity=".9" />
          </svg>
        )}

        {/* Live atmospheric animations over the illustrated room */}
        <div className="room-beam" aria-hidden="true" />
        <div className="room-glow room-glow-vanity" aria-hidden="true" />
        <div className="room-glow room-glow-desk" aria-hidden="true" />
        <div className="room-glow room-glow-orb" aria-hidden="true" />
        <div className="room-motes" aria-hidden="true">
          {[...Array(16)].map((_, i) => (
            <i
              key={i}
              style={{
                left: 14 + ((i * 19) % 74) + '%',
                top: 12 + ((i * 29) % 76) + '%',
                animationDelay: i * 0.35 + 's',
                animationDuration: 4 + (i % 4) * 1.1 + 's',
              }}
            />
          ))}
        </div>

        <div className="tint" />
        {ZONES.map(z => {
          const p = pos?.[z.id] || [z.x, z.y]
          return (
            <button
              key={z.id}
              className={'hot' + (edit ? ' editing' : '')}
              style={{ left: p[0] / 4 + '%', top: p[1] / 5.6 + '%', ['--c' as any]: z.color, touchAction: edit ? 'none' : undefined }}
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
              <small>{lang === 'en' ? z.en : z.fa}</small>
            </button>
          )
        })}
      </div>
    </div>
  )
}
