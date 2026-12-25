import { useState } from 'react'
import { useLunar } from './store'
import { Card, Empty } from './ui'
import { Bars } from './art'
import { fa, money, isoToJ, todayIso, JMONTHS } from './jalali'
import { parseAmount } from './parse'
import { sfx, floatEmoji, confetti } from './fx'
import { AiBtn } from './AiText'

const COL = ['#b690ff', '#ff9ad5', '#ffd978', '#7fd6ff', '#8dffb8', '#ff9a6b', '#c0a0ff', '#9fb4ff']

export function FinExtra() {
  const [s, up] = useLunar()
  const [g, setG] = useState({ n: '', t: '' })
  const [add, setAdd] = useState<Record<number, string>>({})
  const jm = isoToJ(todayIso())
  const key = (d: string) => {
    const j = isoToJ(d)
    return j[0] * 12 + j[1]
  }
  const cur = jm[0] * 12 + jm[1]
  const months = Array.from({ length: 6 }, (_, i) => cur - 5 + i)
  const sum = (k: number, type: string) => s.fin.filter((x: any) => x.type === type && key(x.date) === k).reduce((a: number, x: any) => a + x.amount, 0)
  const outs = months.map(k => sum(k, 'out'))
  const ins = months.map(k => sum(k, 'in'))
  const lbl = months.map(k => JMONTHS[(k - 1) % 12].slice(0, 4))
  const by: Record<string, number> = {}
  s.fin.filter((x: any) => x.type === 'out' && key(x.date) === cur).forEach((x: any) => {
    by[x.cat] = (by[x.cat] || 0) + x.amount
  })
  const ent = Object.entries(by).sort((a, b) => b[1] - a[1])
  const tot = ent.reduce((a, x) => a + x[1], 0)
  let acc = 0
  const R = 52
  const C = 2 * Math.PI * R
  const goals = s.savings || []

  return (
    <>
      <Card title="سهم هزینه‌ها (این ماه)">
        {tot === 0 ? (
          <Empty t="هنوز هزینه‌ای این ماه نیست." />
        ) : (
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <svg width="132" height="132" viewBox="0 0 130 130" style={{ flex: 'none' }}>
              <g transform="rotate(-90 65 65)">
                {ent.map(([c, v], i) => {
                  const len = (v / tot) * C
                  const off = -acc
                  acc += len
                  return (
                    <circle
                      key={c}
                      className="donut"
                      cx="65"
                      cy="65"
                      r={R}
                      fill="none"
                      stroke={COL[i % COL.length]}
                      strokeWidth="18"
                      strokeDasharray={`${len} ${C - len}`}
                      strokeDashoffset={off}
                      style={{ animationDelay: i * 100 + 'ms' }}
                    />
                  )
                })}
              </g>
              <text x="65" y="61" textAnchor="middle" fill="currentColor" fontSize="11">جمع</text>
              <text x="65" y="78" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="700" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {fa(Math.round(tot / 1000))}هـ
              </text>
            </svg>
            <div className="grow">
              {ent.map(([c, v], i) => (
                <div key={c} className="row between" style={{ padding: '2px 0' }}>
                  <span>
                    <i className="ldot" style={{ background: COL[i % COL.length] }} /> {c}
                  </span>
                  <small className="num">{fa(Math.round((v / tot) * 100))}٪</small>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
      <Card title="تحلیل هوشمند هزینه‌ها">
        <AiBtn
          label="تحلیل روند و پیشنهاد صرفه‌جویی"
          build={() =>
            `هزینه‌های این ماه به تومان به تفکیک دسته: ${ent.map(([c, v]) => c + ' ' + v).join('، ') || '—'}. هزینهٔ ماه‌های اخیر: ${outs.join('، ')}. درآمد ماه‌های اخیر: ${ins.join('، ')}. بودجه‌های تعیین‌شده: ${Object.entries(s.budgets || {}).filter(([, v]) => v).map(([c, v]) => c + ' ' + v).join('، ') || 'ندارد'}. در ۴ تا ۵ جمله روند را تحلیل کن و دو پیشنهاد عملی برای صرفه‌جویی بده.`
          }
        />
      </Card>
      <Card title="روند ۶ ماه (هزار تومان)">
        <Bars data={outs.map(v => Math.round(v / 1000))} labels={lbl} color="#ff9ab0" />
        <small>هزینه</small>
        <Bars data={ins.map(v => Math.round(v / 1000))} labels={lbl} color="#8dffb8" />
        <small>درآمد</small>
      </Card>
      <Card title="هدف‌های پس‌انداز">
        <div className="row">
          <input className="inp" style={{ flex: 2 }} placeholder="هدف (مثلاً لپ‌تاپ)" value={g.n} onChange={e => setG({ ...g, n: e.target.value })} />
          <input className="inp num" style={{ flex: 2 }} inputMode="numeric" placeholder="مبلغ هدف" value={g.t} onChange={e => setG({ ...g, t: e.target.value })} />
          <button
            className="btn sm"
            onClick={() => {
              const t = parseAmount(g.t)
              if (!g.n.trim() || !t) return
              up(d => {
                d.savings = d.savings || []
                d.savings.push({ id: Date.now(), n: g.n.trim(), t, s: 0 })
              })
              setG({ n: '', t: '' })
              sfx.tap()
            }}
          >
            +
          </button>
        </div>
        {goals.map((x: any) => {
          const p = Math.min(1, x.s / x.t)
          return (
            <div key={x.id} className="catrow">
              <div className="row between">
                <b>{x.n}</b>
                <small className="num">
                  {money(x.s)} / {money(x.t)}
                </small>
              </div>
              <div className="meter">
                <i style={{ width: p * 100 + '%' }} />
              </div>
              <div className="row">
                <input className="inp sm num" style={{ flex: 1 }} inputMode="numeric" placeholder="مبلغ واریزی" value={add[x.id] || ''} onChange={e => setAdd({ ...add, [x.id]: e.target.value })} />
                <button
                  className="btn sm"
                  onClick={ev => {
                    const a = parseAmount(add[x.id] || '')
                    if (!a) return
                    up(d => {
                      d.savings.find((k: any) => k.id === x.id).s += a
                    })
                    setAdd({ ...add, [x.id]: '' })
                    sfx.done()
                    floatEmoji(ev.clientX, ev.clientY, '🪙', 4)
                    if (x.s + a >= x.t) {
                      sfx.up()
                      confetti()
                    }
                  }}
                >
                  واریز
                </button>
                <button className="x" onClick={() => up(d => { d.savings = d.savings.filter((k: any) => k.id !== x.id) })}>✕</button>
              </div>
              {p >= 1 && <small className="gold">به هدف رسیدی!</small>}
            </div>
          )
        })}
      </Card>
    </>
  )
}
