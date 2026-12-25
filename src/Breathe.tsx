import { useEffect, useRef, useState } from 'react'
import { Card, Chips } from './ui'
import { gain } from './store'
import { sfx, confetti } from './fx'
import { fa } from './jalali'

const PAT: any = { box: [4, 4, 4, 4], '478': [4, 7, 8, 0], calm: [5, 0, 5, 0] }
const NAMES = ['دم آرام', 'نگه‌دار', 'بازدم آهسته', 'مکث']

export function Breathe() {
  const [pat, setPat] = useState('box')
  const [run, setRun] = useState(false)
  const [ph, setPh] = useState(0)
  const [left, setLeft] = useState(0)
  const [cycles, setCycles] = useState(0)
  const st = useRef({ ph: 0, t: 0, c: 0 })

  useEffect(() => {
    if (!run) return
    const p = PAT[pat]
    st.current = { ph: 0, t: 0, c: 0 }
    setPh(0)
    setLeft(p[0])
    setCycles(0)
    const id = setInterval(() => {
      const s = st.current
      s.t += 1
      const dur = p[s.ph]
      if (s.t >= dur) {
        s.t = 0
        do {
          s.ph = (s.ph + 1) % 4
          if (s.ph === 0) {
            s.c++
            setCycles(s.c)
          }
        } while (!p[s.ph])
        setPh(s.ph)
        sfx.tap()
      }
      setLeft(p[s.ph] - s.t)
    }, 1000)
    return () => clearInterval(id)
  }, [run, pat])

  const stop = () => {
    setRun(false)
    if (st.current.c >= 3) {
      gain(8, 2)
      sfx.up()
      confetti()
    }
  }

  const big = run && (ph === 0 || ph === 1)
  const dur = run ? PAT[pat][ph] || 1 : 0.7
  const scale = run ? (big ? 1.32 : 0.76) : 1

  return (
    <Card title="تنفس آرام">
      <div className="center breathe-stage">
        <div className={'mandala' + (run ? ' on' : '')}>
          <div className="m-ring m-r1" style={{ transform: `scale(${scale * 1.16})`, transition: `transform ${dur}s ease-in-out` }} />
          <div className="m-ring m-r2" style={{ transform: `scale(${scale * 1.06})`, transition: `transform ${dur}s ease-in-out` }} />
          <div className="m-petals" style={{ transform: `scale(${scale}) rotate(${run ? (big ? 45 : 0) : 0}deg)`, transition: `transform ${dur}s ease-in-out` }}>
            {[0, 60, 120, 180, 240, 300].map(deg => (
              <i key={deg} style={{ transform: `rotate(${deg}deg)` }} />
            ))}
          </div>
          <div className="breathe" style={{ transform: `scale(${scale})`, transition: `transform ${dur}s ease-in-out` }}>
            <span className="num">{run ? fa(left) : '🫧'}</span>
          </div>
        </div>
        <h3 style={{ marginTop: 12 }}>{run ? NAMES[ph] : 'آماده‌ای؟'}</h3>
        <small className="num">{fa(cycles)} دور کامل</small>
        <Chips opts={[['box', 'مربعی ۴-۴-۴-۴'], ['478', '۴-۷-۸'], ['calm', 'آرام ۵-۵']]} val={pat} on={(v: string) => { setPat(v); setRun(false) }} />
        <button className="btn" onClick={() => (run ? stop() : setRun(true))}>
          {run ? 'پایان' : 'شروع'}
        </button>
        <p><small>تمرین آرام‌سازی ساده است و جایگزین توصیهٔ پزشکی نیست. با ۳ دور کامل، جایزه می‌گیری.</small></p>
      </div>
    </Card>
  )
}
