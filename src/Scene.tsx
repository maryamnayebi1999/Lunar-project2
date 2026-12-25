import { useRef, useState } from 'react'
import { useLunar } from './store'
import { burst, sfx } from './fx'
import { ZONE_ART } from './assets/art'

const PAL: any = {
  study: ['#14214f', '#4b3aa8', '#7fd6ff'],
  shelf: ['#2e1450', '#6b3f2a', '#ffd978'],
  bed: ['#25144f', '#8a4fa8', '#c9a8ff'],
  desk: ['#10303f', '#4a2f8a', '#8dffb8'],
  vanity: ['#3d1450', '#c0609a', '#ff9ad5'],
  moon: ['#090828', '#33257e', '#e9d5ff'],
}

export const OBJ: any = {
  study: [['🔮', 'تقویم', 'calendar', 20, 56], ['📓', 'ژورنال ۱۸۰', 'journal', 50, 62], ['📝', 'یادداشت', 'notes', 78, 54], ['💰', 'مالی', 'finance', 32, 28], ['🛒', 'غذا و خرید', 'lists', 68, 28], ['🎂', 'رویداد و دونفره', 'events', 84, 72]],
  shelf: [['📚', 'کتاب و سینما', 'library', 20, 42], ['🩺', 'پزشکی', 'medical', 48, 32], ['🔬', 'پژوهش', 'research', 76, 36], ['✈️', 'مهاجرت ۲۰۲۸', 'migration', 30, 70], ['🗣️', 'زبان‌ها', 'languages', 60, 68], ['🧭', 'اهداف', 'goals', 85, 68]],
  bed: [['💧', 'آب و تندرستی', 'health', 26, 62], ['🌸', 'چرخه', 'cycle', 60, 62], ['💊', 'دارو', 'meds', 82, 36], ['🫧', 'تنفس و یوگا', 'breathe', 44, 34]],
  desk: [['✅', 'کارها', 'tasks', 22, 58], ['⏳', 'تمرکز', 'focus', 48, 44], ['💻', 'هوش مصنوعی و کد', 'tech', 76, 38], ['📊', 'گزارش', 'report', 76, 68], ['📈', 'بینش‌ها', 'insights', 36, 26]],
  vanity: [['🪞', 'پوست و مو', 'beauty', 36, 48], ['💉', 'تزریق زیبایی', 'aesthetic', 68, 48], ['🕯️', '', null, 14, 32], ['🌹', '', null, 86, 34]],
  moon: [['🌙', 'دستیار رویا', 'moon', 50, 34], ['🪪', 'پروفایل ۱۲ حوزه', 'profile', 24, 32], ['🎧', 'موسیقی', 'player', 24, 66], ['🏆', 'بازی', 'game', 76, 64], ['⚙️', 'تنظیمات', 'settings', 84, 28]],
}

function Decor({ id }: { id: string }) {
  const zArt = ZONE_ART[id]
  const p = PAL[id] || PAL.moon
  if (zArt && id !== 'desk' && id !== 'moon') {
    return (
      <div className="scene-art-wrap">
        <img
          src={zArt.src}
          alt=""
          referrerPolicy="no-referrer"
          className="scene-art-img"
          style={{
            objectPosition: zArt.pos || 'center',
            transform: zArt.zoom ? `scale(${zArt.zoom})` : undefined,
          }}
        />
        <div className="scene-art-scrim" style={{ ['--sc' as any]: p[2] }} />
      </div>
    )
  }
  const stars = Array.from({ length: 28 }, (_, i) => [(i * 89) % 400, (i * 47) % 170, (i % 3) * 0.55 + 0.85, i])
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="scenesvg">
      <defs>
        <linearGradient id={'sg' + id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p[0]} />
          <stop offset="1" stopColor={p[1]} />
        </linearGradient>
        <radialGradient id={'gl' + id}>
          <stop offset="0" stopColor={p[2]} stopOpacity=".6" />
          <stop offset="1" stopColor={p[2]} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#sg${id})`} />
      {stars.map(s => (
        <circle key={s[3]} className="tw" style={{ animationDelay: s[3] * 0.22 + 's' }} cx={s[0]} cy={s[1]} r={s[2]} fill="#fff" />
      ))}
      <circle cx="330" cy="60" r="78" fill={`url(#gl${id})`} />
      <circle cx="330" cy="60" r="28" fill="#fff1c9" />
      <circle cx="342" cy="54" r="25" fill={p[0]} />
      {id === 'desk' && (
        <g>
          <rect x="96" y="88" width="208" height="122" rx="14" fill="#ffffff12" stroke="#8dffb8" strokeWidth="2.5" />
          <path d="M110 198 L142 152 L168 176 L204 114 L236 168 L268 134 L290 198Z" fill="#8dffb848" />
          <path d="M110 198 L142 152 L168 176 L204 114 L236 168 L268 134 L290 198" fill="none" stroke="#8dffb8" strokeWidth="2" />
        </g>
      )}
      {id === 'moon' && (
        <g>
          <circle cx="200" cy="108" r="88" fill="none" stroke={p[2]} strokeOpacity=".25" strokeDasharray="5 6" />
          <circle cx="200" cy="108" r="64" fill="#fff4d4" />
          <circle cx="226" cy="96" r="60" fill={p[0]} opacity=".92" />
          <ellipse cx="90" cy="195" rx="76" ry="18" fill="#ffffff20" />
          <ellipse cx="320" cy="176" rx="64" ry="16" fill="#ffffff18" />
        </g>
      )}
      <polygon points="0,300 70,236 330,236 400,300" fill={p[1]} opacity=".8" />
      <polygon points="0,300 70,236 330,236 400,300" fill="#000" opacity=".25" />
      <line x1="70" y1="236" x2="330" y2="236" stroke={p[2]} strokeWidth="2.5" opacity=".7" />
    </svg>
  )
}

export function Scene({ zone, onPick }: { zone: any; onPick: (tab: string) => void }) {
  const [s, up] = useLunar()
  const [edit, setEdit] = useState(false)
  const [tl, setTl] = useState([0, 0])
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef('')
  const list = OBJ[zone.id] || []
  const key = (i: number) => zone.id + ':' + i
  return (
    <div className="scenebox">
      <div
        className="scene"
        ref={box}
        onPointerMove={e => {
          if (edit || s.settings.reduce || !box.current) return
          const r = box.current.getBoundingClientRect()
          setTl([-((e.clientY - r.top) / r.height - 0.5) * 14, ((e.clientX - r.left) / r.width - 0.5) * 16])
        }}
        onPointerLeave={() => setTl([0, 0])}
      >
        <div className="tilt" style={{ transform: edit ? 'none' : `rotateX(${tl[0]}deg) rotateY(${tl[1]}deg)` }}>
          <div className="layer">
            <Decor id={zone.id} />
          </div>
          <div className="room-motes scene-motes" aria-hidden="true">
            {[...Array(10)].map((_, i) => (
              <i
                key={i}
                style={{
                  left: 10 + ((i * 23) % 82) + '%',
                  top: 12 + ((i * 19) % 72) + '%',
                  animationDelay: i * 0.4 + 's',
                  animationDuration: 3.8 + (i % 3) + 's',
                }}
              />
            ))}
          </div>
          {list.map((o: any, i: number) => {
            const p = s.objPos?.[key(i)] || [o[3], o[4]]
            return (
              <button
                key={i}
                className={'obj' + (edit ? ' editing' : '')}
                style={{ left: p[0] + '%', top: p[1] + '%', touchAction: edit ? 'none' : undefined }}
                onPointerDown={e => {
                  if (!edit) return
                  e.currentTarget.setPointerCapture(e.pointerId)
                  drag.current = key(i)
                }}
                onPointerMove={e => {
                  if (!edit || drag.current !== key(i) || !box.current) return
                  const r = box.current.getBoundingClientRect()
                  const x = Math.min(95, Math.max(5, ((e.clientX - r.left) / r.width) * 100))
                  const y = Math.min(92, Math.max(8, ((e.clientY - r.top) / r.height) * 100))
                  up(d => {
                    d.objPos = d.objPos || {}
                    d.objPos[key(i)] = [x, y]
                  })
                }}
                onPointerUp={() => {
                  drag.current = ''
                }}
                onClick={e => {
                  if (edit) return
                  burst(e.clientX, e.clientY, zone.color, 18)
                  sfx.tap()
                  if (o[2]) onPick(o[2])
                }}
              >
                <i className="oshadow" />
                <span>{o[0]}</span>
                {o[1] && <small>{o[1]}</small>}
              </button>
            )
          })}
        </div>
        <button className="sedit" onClick={() => setEdit(!edit)}>
          {edit ? '✓ ذخیره' : '✎ جابه‌جایی'}
        </button>
        {edit && (
          <button
            className="sedit sreset"
            onClick={() =>
              up(d => {
                Object.keys(d.objPos || {})
                  .filter(k => k.startsWith(zone.id + ':'))
                  .forEach(k => delete d.objPos[k])
              })
            }
          >
            پیش‌فرض
          </button>
        )}
      </div>
    </div>
  )
}
