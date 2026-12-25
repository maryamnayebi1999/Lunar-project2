import { useState, useRef } from 'react'
import { useLunar, gain } from './store'
import { Card, Empty, Chips, Scale, shrink } from './ui'
import { fa, en, todayIso, addDays, fmtJ, WSHORT, wdIndex, parseIso } from './jalali'
import { sfx, burst, confetti } from './fx'
import { Glass, Ring, Bars, Sparkline } from './art'
import { askJson } from './ai'
import { AiBtn } from './AiText'
import {
  analyzeJournalSentiment,
  smartGoalForecast,
  smartHabitInsights,
  smartHealthInsights,
  smartJournalPrompt,
} from './smart'
import { GOAL_STATUS_LABELS, GoalStatus, ROYA_TASK_CATS } from './profile'
import { StatusTag } from './sec_career'

const MOODS = ['😞', '😕', '😐', '🙂', '🤩']
const ENERGY = ['🪫', '😴', '🔋', '⚡', '🚀']

export function Journal() {
  const [s, up] = useLunar()
  const [day, setDay] = useState(todayIso())
  const [flip, setFlip] = useState(0)
  const e = s.journal[day] || { mood: 0, energy: 0, grat: '', ach: ['', '', ''], hard: '', tomorrow: '', mem: '', text: '' }
  const set = (p: any) =>
    up(d => {
      d.journal[day] = { ...e, ...p }
    })
  const go = (n: number) => {
    setFlip(f => f + 1)
    setDay(addDays(day, n))
  }
  const wrote = !!(e.grat || e.text || e.mem || e.tomorrow)
  const prompt = smartJournalPrompt(e.mood, e.energy)
  const analysis = analyzeJournalSentiment([e.grat, e.hard, e.mem, e.text].join(' '))

  // Project 180 day counter & daily habit adherence %
  const pStart = s.roya?.project180?.startDate || day
  const pDay = Math.max(1, Math.min(180, Math.floor((parseIso(day).getTime() - parseIso(pStart).getTime()) / 864e5) + 1))
  const totalHab = (s.habits || []).length
  const doneHab = (s.habits || []).filter((h: any) => h.log?.[day]).length
  const habitPct = totalHab ? Math.round((doneHab / totalHab) * 100) : 0

  return (
    <>
      <div className="row between" style={{ marginBottom: 8 }}>
        <button className="btn sm ghost" onClick={() => go(-1)}>›</button>
        <b>{fmtJ(day, true)}</b>
        <button className="btn sm ghost" onClick={() => go(1)}>‹</button>
      </div>
      <div className="tip" style={{ marginBottom: 8 }}>
        <small style={{ display: 'block', opacity: 0.8 }}>پیشنهاد نوشتن پروژه ۱۸۰</small>
        <span>{prompt}</span>
      </div>
      <div className="book" key={flip}>
        <div className="book-head">
          <b className="num">🌙 پروژهٔ ۱۸۰ · روز {fa(pDay)} از ۱۸۰</b>
          <span className="num" style={{ fontSize: 13 }}>
            🌿 پایبندی عادت‌های این روز: <b>{fa(habitPct)}٪</b> ({fa(doneHab)}/{fa(totalHab)})
          </span>
        </div>
        <div className="page">
          <h4>حال و انرژی امروز</h4>
          <Scale v={e.mood} on={v => set({ mood: v })} icons={MOODS} />
          <Scale v={e.energy} on={v => set({ energy: v })} icons={ENERGY} />
          <h4>۳ موفقیت امروز</h4>
          {[0, 1, 2].map(i => (
            <input
              key={i}
              className="inp"
              placeholder={`موفقیت ${fa(i + 1)}…`}
              value={e.ach[i] || ''}
              onChange={ev => {
                const a = [...e.ach]
                a[i] = ev.target.value
                set({ ach: a })
              }}
            />
          ))}
          <h4>سپاسگزاری امروز</h4>
          <textarea className="inp" rows={2} value={e.grat} onChange={ev => set({ grat: ev.target.value })} />
        </div>
        <div className="page">
          <h4>یک مانع امروز</h4>
          <textarea className="inp" rows={2} value={e.hard} onChange={ev => set({ hard: ev.target.value })} />
          <h4>پیشنهاد و اصلاح فردا</h4>
          <textarea className="inp" rows={2} placeholder="فردا چه چیز کوچکی را راحت‌تر و بهتر می‌سازم؟" value={e.tomorrow || ''} onChange={ev => set({ tomorrow: ev.target.value })} />
          <h4>خاطره و یادداشت دفترچه</h4>
          <textarea className="inp" rows={2} value={e.mem} onChange={ev => set({ mem: ev.target.value })} />
          <h4>نوشتهٔ آزاد</h4>
          <textarea className="inp" rows={4} value={e.text} onChange={ev => set({ text: ev.target.value })} />
        </div>
      </div>
      {analysis.label && (
        <Card>
          <div className="meta-line">
            <b className={analysis.tone === 'pos' ? 'pos' : analysis.tone === 'low' ? 'warn' : ''}>{analysis.label}</b>
            {analysis.tags.length > 0 && (
              <>
                <span className="sep">·</span>
                <span>موضوعات: {analysis.tags.join('، ')}</span>
              </>
            )}
          </div>
          <AiBtn
            compact
            label="بازتاب هوشمند روی نوشتهٔ امروز"
            title="بازتاب ماه"
            build={() =>
              `یادداشت پروژه ۱۸۰ رویا (روز ${pDay}، پایبندی عادت ${habitPct}٪):\nموفقیت‌ها: ${e.ach.filter(Boolean).join('، ') || '—'}\nمانع: ${e.hard || '—'}\nپیشنهاد فردا: ${e.tomorrow || '—'}\nسپاسگزاری: ${e.grat || '—'}\nمتن آزاد: ${e.text || '—'}\nدر ۳ جملهٔ گرم، دارک‌آکادمیا و بدون سرزنش یک بازتاب الهام‌بخش بنویس.`
            }
          />
        </Card>
      )}
      <small>{wrote ? 'ذخیره شد · داده‌هایت فقط روی همین دستگاه می‌ماند.' : 'حتی یک جملهٔ کوتاه هم ارزشمند است.'}</small>
    </>
  )
}

export function Notes() {
  const [s, up] = useLunar()
  const [t, setT] = useState('')
  const [q, setQ] = useState('')
  const list = [...s.notes]
    .filter((n: any) => !q.trim() || n.text.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a: any, b: any) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0))
  return (
    <>
      <Card title="یادداشت سریع">
        <div className="row">
          <input
            className="inp"
            value={t}
            placeholder="چیزی به ذهنت رسید…"
            onChange={e => setT(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && t.trim()) {
                up(d => {
                  d.notes.unshift({ id: Date.now(), text: t.trim(), date: todayIso(), pin: false })
                })
                setT('')
                sfx.tap()
              }
            }}
          />
          <button
            className="btn"
            onClick={() => {
              if (!t.trim()) return
              up(d => {
                d.notes.unshift({ id: Date.now(), text: t.trim(), date: todayIso(), pin: false })
              })
              setT('')
              sfx.tap()
            }}
          >
            +
          </button>
        </div>
        {s.notes.length > 3 && (
          <input className="inp sm" style={{ marginTop: 6 }} placeholder="جست‌وجو در یادداشت‌ها…" value={q} onChange={e => setQ(e.target.value)} />
        )}
        {list.length === 0 && <Empty t="هنوز یادداشتی نیست." />}
        {list.map((n: any) => (
          <div className="item" key={n.id}>
            <div className="grow">
              {n.text}
              <small>{fmtJ(n.date)}</small>
            </div>
            <button
              className="x"
              onClick={() =>
                up(d => {
                  const x = d.notes.find((k: any) => k.id === n.id)
                  x.pin = !x.pin
                })
              }
            >
              {n.pin ? '📌' : '📍'}
            </button>
            <button className="x" onClick={() => up(d => { d.notes = d.notes.filter((k: any) => k.id !== n.id) })}>✕</button>
          </div>
        ))}
      </Card>
      <Stickers />
    </>
  )
}

const EMO = ['🌙', '⭐', '✨', '🔮', '🕯️', '🌸', '🦋', '📚', '💜', '🍄', '🪐', '☕']
export function Stickers() {
  const [s, up] = useLunar()
  const [sel, setSel] = useState<number | null>(null)
  const drag = useRef<any>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const cur = s.stickers.find((x: any) => x.id === sel)
  const patch = (id: number, p: any) =>
    up(d => {
      Object.assign(d.stickers.find((x: any) => x.id === id), p)
    })
  const add = (o: any) => {
    const id = Date.now()
    up(d => {
      d.stickers.push({ x: 120, y: 80, sz: 56, rot: 0, z: d.stickers.length, fav: false, ...o, id })
    })
    setSel(id)
  }
  const maxZ = Math.max(0, ...s.stickers.map((x: any) => x.z))
  return (
    <Card title="استودیوی استیکر">
      <div
        className="board"
        onPointerMove={e => {
          const dr = drag.current
          if (!dr) return
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
          patch(dr.id, { x: e.clientX - r.left - dr.dx, y: e.clientY - r.top - dr.dy })
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        {s.stickers.map((st: any) => (
          <div
            key={st.id}
            className={'stk' + (sel === st.id ? ' sel' : '')}
            style={{ left: st.x, top: st.y, zIndex: st.z, fontSize: st.sz, width: st.img ? st.sz : undefined, transform: `rotate(${st.rot}deg)` }}
            onPointerDown={e => {
              e.stopPropagation()
              setSel(st.id)
              const r = (e.currentTarget as HTMLElement).parentElement!.getBoundingClientRect()
              drag.current = { id: st.id, dx: e.clientX - r.left - st.x, dy: e.clientY - r.top - st.y }
            }}
          >
            {st.img ? <img src={st.img} width={st.sz} alt="" draggable={false} /> : st.emoji}
            {st.fav && <b className="favdot">★</b>}
          </div>
        ))}
      </div>
      <div className="chips">
        {EMO.map(e => (
          <button key={e} className="chip big" onClick={() => add({ emoji: e })}>
            {e}
          </button>
        ))}
        <button className="chip big" onClick={() => fileRef.current?.click()}>🖼️</button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={async e => {
          const f = e.target.files?.[0]
          if (f) {
            try {
              add({ img: await shrink(f, 200) })
            } catch {}
          }
          e.target.value = ''
        }}
      />
      {cur && (
        <div className="stack">
          <label>
            اندازه
            <input type="range" min="24" max="160" value={cur.sz} onChange={e => patch(cur.id, { sz: +e.target.value })} />
          </label>
          <label>
            چرخش
            <input type="range" min="-180" max="180" value={cur.rot} onChange={e => patch(cur.id, { rot: +e.target.value })} />
          </label>
          <div className="row">
            <button className="btn sm" onClick={() => patch(cur.id, { z: maxZ + 1 })}>جلو</button>
            <button className="btn sm" onClick={() => patch(cur.id, { z: -1 })}>عقب</button>
            <button className="btn sm" onClick={() => add({ ...cur, id: undefined, x: cur.x + 20, y: cur.y + 20, z: maxZ + 1 })}>کپی</button>
            <button className="btn sm" onClick={() => patch(cur.id, { fav: !cur.fav })}>★</button>
            <button
              className="btn sm ghost"
              onClick={() => {
                up(d => {
                  d.stickers = d.stickers.filter((x: any) => x.id !== cur.id)
                })
                setSel(null)
              }}
            >
              حذف
            </button>
          </div>
        </div>
      )}
    </Card>
  )
}

export function Habits() {
  const [s, up] = useLunar()
  const [t, setT] = useState('')
  const [em, setEm] = useState('🌿')
  const today = todayIso()
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const ins = smartHabitInsights(s)
  const streak = (h: any) => {
    let n = 0
    let d = today
    if (!h.log[d]) d = addDays(d, -1)
    while (h.log[d]) {
      n++
      d = addDays(d, -1)
    }
    return n
  }
  const best = (h: any) => {
    let b = 0
    let c = 0
    for (let i = 364; i >= 0; i--) {
      if (h.log[addDays(today, -i)]) {
        c++
        b = Math.max(b, c)
      } else c = 0
    }
    return b
  }
  const rate = (h: any) =>
    Array.from({ length: 30 }, (_, i) => (h.log[addDays(today, -i)] ? 1 : 0)).reduce((a: number, b: number) => a + b, 0) / 30

  return (
    <>
      {ins.atRisk.length > 0 && (
        <div className="banner">
          برای حفظ زنجیره، امروز {ins.atRisk.map((h: any) => `${h.emoji} ${h.title}`).join('، ')} را ثبت کن.
        </div>
      )}
      <Card title="عادت تازه">
        <div className="row">
          <input className="inp" style={{ width: 60, textAlign: 'center' }} value={em} onChange={e => setEm(e.target.value)} />
          <input
            className="inp"
            placeholder="مثلاً مطالعهٔ شبانه"
            value={t}
            onChange={e => setT(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && t.trim()) {
                up(d => {
                  d.habits.push({ id: Date.now(), title: t.trim(), emoji: em || '✨', log: {} })
                })
                setT('')
              }
            }}
          />
          <button
            className="btn"
            onClick={() => {
              if (!t.trim()) return
              up(d => {
                d.habits.push({ id: Date.now(), title: t.trim(), emoji: em || '✨', log: {} })
              })
              setT('')
            }}
          >
            +
          </button>
        </div>
        {ins.total > 0 && (
          <small className="num" style={{ display: 'block', marginTop: 6 }}>
            امروز {fa(ins.doneToday)} از {fa(ins.total)} عادت تکمیل شده{ins.best ? ` · پایدارترین: ${ins.best.title} (${fa(Math.round(ins.best.rate * 100))}٪)` : ''}
          </small>
        )}
      </Card>
      {s.habits.length === 0 && <Empty t="اولین عادتت را بساز." />}
      {s.habits.map((h: any) => {
        const r = Math.round(rate(h) * 100)
        return (
          <Card key={h.id}>
            <div className="row between">
              <b>{h.emoji} {h.title}</b>
              <span className="gold num">🔥 {fa(streak(h))} روز</span>
            </div>
            <div className="meter thin" style={{ margin: '6px 0' }}>
              <i style={{ width: r + '%' }} />
            </div>
            <small className="num">بهترین سری: {fa(best(h))} روز · پایداری ۳۰ روز: {fa(r)}٪</small>
            <div className="row between" style={{ marginTop: 8 }}>
              <div className="week">
                {days.map(d => (
                  <button
                    key={d}
                    className={'wd' + (h.log[d] ? ' on' : '')}
                    onClick={e => {
                      const was = h.log[d]
                      up(x => {
                        const k = x.habits.find((q: any) => q.id === h.id)
                        if (was) delete k.log[d]
                        else k.log[d] = 1
                      })
                      if (!was) {
                        sfx.done()
                        burst(e.clientX, e.clientY, '#b9f6ca')
                        if (d === today && gain(8, 1)) confetti()
                      }
                    }}
                  >
                    {WSHORT[wdIndex(d)]}
                  </button>
                ))}
              </div>
              <button className="x" onClick={() => up(d => { d.habits = d.habits.filter((q: any) => q.id !== h.id) })}>حذف</button>
            </div>
          </Card>
        )
      })}
    </>
  )
}

export function Goals() {
  const [s, up] = useLunar()
  const [t, setT] = useState('')
  const [dl, setDl] = useState('')
  const [cat, setCat] = useState('مهاجرت و زبان')
  const [status, setStatus] = useState<GoalStatus>('current')
  const [flt, setFlt] = useState<'all' | GoalStatus>('all')
  const CATS = [...new Set([...ROYA_TASK_CATS.slice(1), 'شخصی', 'دانشگاه', ...s.goals.map((g: any) => g.cat).filter(Boolean)])]
  return (
    <>
      <Card title="هدف تازه">
        <input className="inp" placeholder="هدف" value={t} onChange={e => setT(e.target.value)} />
        <Chips opts={CATS} val={cat} on={setCat} />
        <Chips
          opts={Object.entries(GOAL_STATUS_LABELS).map(([k, l]) => [k, l])}
          val={status}
          on={(v: GoalStatus) => setStatus(v)}
        />
        <div className="row">
          <input className="inp" type="date" value={dl} onChange={e => setDl(e.target.value)} />
          <button
            className="btn"
            onClick={() => {
              if (!t.trim()) return
              up(d => {
                d.goals.push({ id: Date.now(), title: t.trim(), cat, status, deadline: dl, steps: [] })
              })
              setT('')
            }}
          >
            افزودن
          </button>
        </div>
      </Card>
      <Chips
        opts={[['all', 'همه'], ...Object.entries(GOAL_STATUS_LABELS).map(([k, l]) => [k, l])]}
        val={flt}
        on={(v: any) => setFlt(v)}
      />
      {CATS.map(c => {
        const gs = s.goals.filter((g: any) => g.cat === c && (flt === 'all' || (g.status || 'current') === flt))
        if (!gs.length) return null
        return (
          <div key={c}>
            <h4 className="sec">{c}</h4>
            {gs.map((g: any) => (
              <Goal key={g.id} g={g} />
            ))}
          </div>
        )
      })}
    </>
  )
}

function Goal({ g }: { g: any }) {
  const [, up] = useLunar()
  const [st, setSt] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const suggest = async () => {
    setBusy(true)
    setErr('')
    try {
      const j = await askJson(`هدف: «${g.title}»${g.deadline ? ' با مهلت ' + g.deadline : ''}. ۴ تا ۷ قدم کوچک و مشخص به ترتیب بنویس. قالب: {"steps":["..."]}`)
      const arr = (j?.steps || []).map((x: any) => String(x).slice(0, 90)).filter(Boolean).slice(0, 7)
      up(d => {
        const k = d.goals.find((q: any) => q.id === g.id)
        arr.forEach((x: string) => k.steps.push({ t: x, done: false }))
      })
      sfx.up()
    } catch (e: any) {
      setErr(e?.message || 'خطا')
    } finally {
      setBusy(false)
    }
  }
  const done = g.steps.filter((x: any) => x.done).length
  const p = g.steps.length ? done / g.steps.length : 0
  const days = g.deadline ? Math.ceil((parseIso(g.deadline).getTime() - Date.now()) / 864e5) : null
  const forecast = smartGoalForecast(g)
  const gst: GoalStatus = g.status || 'current'

  return (
    <Card>
      <div className="row between">
        <div className="grow">
          <div className="row" style={{ gap: 6 }}>
            <b>{g.title}</b>
            <StatusTag status={gst} />
          </div>
          <small style={{ display: 'block' }}>{forecast}</small>
          {days !== null && <small>{days >= 0 ? fa(days) + ' روز تا مهلت (' + fmtJ(g.deadline) + ')' : 'مهلت گذشته'}</small>}
        </div>
        <Ring v={p} size={58} label={fa(Math.round(p * 100)) + '٪'} color="#8dffb8" />
      </div>
      <select
        className="inp sm"
        style={{ margin: '6px 0' }}
        value={gst}
        onChange={e =>
          up(d => {
            d.goals.find((k: any) => k.id === g.id).status = e.target.value
          })
        }
      >
        {Object.entries(GOAL_STATUS_LABELS).map(([k, l]) => (
          <option key={k} value={k}>
            وضعیت: {l}
          </option>
        ))}
      </select>
      {g.steps.map((x: any, i: number) => (
        <div key={i} className={'item' + (x.done ? ' done' : '')}>
          <button
            className="tick"
            onClick={() => {
              up(d => {
                const q = d.goals.find((k: any) => k.id === g.id).steps[i]
                q.done = !q.done
              })
              if (!x.done) {
                sfx.done()
                gain(6, 1)
              }
            }}
          >
            {x.done ? '✓' : ''}
          </button>
          <span className="grow">{x.t}</span>
        </div>
      ))}
      <div className="row" style={{ marginTop: 6 }}>
        <input className="inp" placeholder="قدم کوچک بعدی…" value={st} onChange={e => setSt(e.target.value)} />
        <button className="btn sm aibtn" disabled={busy} onClick={suggest}>
          {busy ? '…' : '✦ نقشه راه'}
        </button>
        <button
          className="btn sm"
          onClick={() => {
            if (!st.trim()) return
            up(d => {
              d.goals.find((k: any) => k.id === g.id).steps.push({ t: st.trim(), done: false })
            })
            setSt('')
          }}
        >
          +
        </button>
        <button className="x" onClick={() => up(d => { d.goals = d.goals.filter((k: any) => k.id !== g.id) })}>✕</button>
      </div>
      {err && <small className="warn">{err}</small>}
    </Card>
  )
}

export function Health() {
  const [s, up] = useLunar()
  const today = todayIso()
  const h = s.health[today] || {}
  const wat = s.water[today] || 0
  const goal = 8
  const set = (p: any) =>
    up(d => {
      d.health[today] = { ...(d.health[today] || {}), ...p }
    })
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const hi = smartHealthInsights(s)
  const wEntries = Object.entries(s.health || {})
    .filter(([, v]: any) => v?.weight > 0)
    .sort()
  const latestW = h.weight || (wEntries.length ? (wEntries[wEntries.length - 1][1] as any).weight : 80)
  const startW = s.roya?.identity?.startWeightKg || 80
  const targetW = s.roya?.identity?.targetWeightKg || 66
  const wProg = Math.min(1, Math.max(0, (startW - latestW) / Math.max(1, startW - targetW)))

  return (
    <>
      <Card title="مسیر تندرستی و تناسب اندام رویا">
        <div className="row between" style={{ marginBottom: 6 }}>
          <div>
            <b className="num">{fa(startW)} ← {fa(targetW)} کیلوگرم</b>
            <small style={{ display: 'block' }}>
              قد {fa(s.roya?.identity?.heightCm || 164)} سانتی‌متر · آخرین وزن: {fa(latestW)} کیلو (بدون عجله و با ثبات آرام)
            </small>
          </div>
          <Ring v={wProg} size={62} color="#6ee7b7" label={fa(Math.round(wProg * 100)) + '٪'} />
        </div>
        <div className="tip">
          🍳 یادآور روزانه: آماده‌سازی ناهار خانگی دو نفره حدود ساعت ۹ صبح (غذای ایرانی متعادل، مصرف کمتر ماهی و تن) + یوگا / تمرین در خانه.
        </div>
        <div className="chips">
          {[
            ['یوگا ۲۰ دقیقه', 20],
            ['تمرین قدرتی خانه ۳۰ دقیقه', 30],
            ['پیاده‌روی ۴۰ دقیقه', 40],
          ].map(([label, mins]: any) => (
            <button
              key={label}
              type="button"
              className="chip"
              onClick={() => {
                set({ exercise: (h.exercise || 0) + mins })
                sfx.done()
                gain(8)
              }}
            >
              🧘‍♀️ +{label}
            </button>
          ))}
        </div>
      </Card>
      <Card title="آب امروز">
        <div className="center">
          <Glass pct={Math.min(1, wat / goal)} goal={wat >= goal} />
          <p className="num">
            {fa(wat)} از {fa(goal)} لیوان
          </p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button
              className="btn"
              onClick={e => {
                up(d => {
                  d.water[today] = (d.water[today] || 0) + 1
                })
                sfx.tap()
                burst(e.clientX, e.clientY, '#9fdcff')
                if (wat + 1 === goal) {
                  sfx.up()
                  confetti()
                  gain(15, 5)
                }
              }}
            >
              + یک لیوان
            </button>
            <button className="btn ghost" onClick={() => up(d => { d.water[today] = Math.max(0, (d.water[today] || 0) - 1) })}>−</button>
          </div>
        </div>
      </Card>
      {hi.tips.length > 0 && (
        <Card title="تحلیل هوشمند سلامت">
          {hi.tips.map((t, i) => (
            <p key={i} className="tip">
              {t}
            </p>
          ))}
          <AiBtn
            compact
            label="پیشنهاد سبک زندگی هوشمند"
            build={() => `داده‌های ۷ روزه: میانگین خواب ${hi.avgSleep.toFixed(1)} ساعت، آب امروز ${wat} لیوان از ۸، خلق امروز ${h.mood || 'ثبت نشده'}، ورزش امروز ${h.exercise || 0} دقیقه. دو پیشنهاد عمومی و مهربان سبک زندگی بده (بدون توصیهٔ پزشکی).`}
          />
        </Card>
      )}
      <Card title="ثبت روزانه">
        <h4>خلق</h4>
        <Scale v={h.mood || 0} on={v => set({ mood: v })} icons={MOODS} />
        <h4>انرژی</h4>
        <Scale v={h.energy || 0} on={v => set({ energy: v })} icons={ENERGY} />
        <div className="grid2">
          <label>
            خواب (ساعت)
            <input className="inp num" inputMode="decimal" value={h.sleep ?? ''} onChange={e => set({ sleep: +en(e.target.value) || 0 })} />
          </label>
          <label>
            وزن (کیلو)
            <input className="inp num" inputMode="decimal" value={h.weight ?? ''} onChange={e => set({ weight: +en(e.target.value) || 0 })} />
          </label>
          <label>
            ورزش (دقیقه)
            <input className="inp num" inputMode="numeric" value={h.exercise ?? ''} onChange={e => set({ exercise: +en(e.target.value) || 0 })} />
          </label>
        </div>
      </Card>
      <Card title="روند خلق (۱۴ روز)">
        <Sparkline data={Array.from({ length: 14 }, (_, i) => s.health[addDays(today, i - 13)]?.mood || 0)} color="#ffd978" h={48} />
        <Bars data={Array.from({ length: 14 }, (_, i) => s.health[addDays(today, i - 13)]?.mood || 0)} labels={Array.from({ length: 14 }, (_, i) => WSHORT[wdIndex(addDays(today, i - 13))])} color="#ffd978" />
      </Card>
      <Card title="خواب هفته (ساعت)">
        <Bars data={days.map(d => s.health[d]?.sleep || 0)} labels={days.map(d => WSHORT[wdIndex(d)])} color="#9fb4ff" />
      </Card>
      <Card title="وزن هفته (کیلو)">
        <Bars data={days.map(d => s.health[d]?.weight || 0)} labels={days.map(d => WSHORT[wdIndex(d)])} color="#ffb6dd" />
      </Card>
    </>
  )
}

export function Meds() {
  const [s, up] = useLunar()
  const [n, setN] = useState('')
  const [t, setT] = useState('08:00')
  const today = todayIso()
  return (
    <>
      <Card title="یادآور دارو و ویتامین">
        <div className="row">
          <input className="inp" placeholder="نام" value={n} onChange={e => setN(e.target.value)} />
          <input className="inp" type="time" value={t} onChange={e => setT(e.target.value)} />
          <button
            className="btn"
            onClick={() => {
              if (!n.trim()) return
              up(d => {
                d.meds.push({ id: Date.now(), name: n.trim(), time: t, done: {} })
              })
              setN('')
            }}
          >
            +
          </button>
        </div>
        <div className="row between" style={{ marginTop: 6 }}>
          <small>یادآور داخل برنامه فعال است (توصیهٔ پزشکی نیست).</small>
          <button className="btn sm ghost" onClick={() => { try { Notification.requestPermission() } catch {} }}>
            اجازهٔ اعلان
          </button>
        </div>
      </Card>
      {s.meds.length === 0 && <Empty t="هنوز چیزی ثبت نشده." />}
      {s.meds.map((m: any) => (
        <div className={'item' + (m.done[today] ? ' done' : '')} key={m.id}>
          <button
            className="tick"
            onClick={() => {
              up(d => {
                const x = d.meds.find((k: any) => k.id === m.id)
                x.done[today] = !x.done[today]
              })
              sfx.done()
            }}
          >
            {m.done[today] ? '✓' : ''}
          </button>
          <div className="grow">
            <b>{m.name}</b>
            <small className="num">{fa(m.time)}</small>
          </div>
          <button className="x" onClick={() => up(d => { d.meds = d.meds.filter((k: any) => k.id !== m.id) })}>✕</button>
        </div>
      ))}
    </>
  )
}

const SYM = ['گرفتگی', 'سردرد', 'خستگی', 'نفخ', 'تغییر خلق', 'هوس شیرینی', 'بی‌خوابی', 'حالِ خوب']
export function Cycle() {
  const [s, up] = useLunar()
  const c = s.cycle
  const today = todayIso()
  const [sd, setSd] = useState(today)
  const starts = [...c.starts].sort()
  const last = starts[starts.length - 1]
  const diff = (a: string, b: string) => Math.round((parseIso(b).getTime() - parseIso(a).getTime()) / 864e5)
  const len = starts.length > 1 ? Math.round(starts.slice(1).reduce((a: number, x: string, i: number) => a + diff(starts[i], x), 0) / (starts.length - 1)) : c.len
  const day = last ? (diff(last, today) % len) + 1 : 0
  const phase = !last ? '' : day <= 5 ? 'ریزش (تخمینی)' : day <= 13 ? 'پیش از تخمک‌گذاری (تخمینی)' : day <= 16 ? 'نزدیک تخمک‌گذاری (تخمینی)' : 'پیش از دوره (تخمینی)'
  const next = last
    ? (() => {
        const d = parseIso(last)
        d.setDate(d.getDate() + len * (Math.floor(diff(last, today) / len) + 1))
        return d.toISOString().slice(0, 10)
      })()
    : ''
  const sym = c.symptoms[today] || []
  const symFreq: Record<string, number> = {}
  Object.values(c.symptoms || {}).forEach((arr: any) => (arr || []).forEach((x: string) => (symFreq[x] = (symFreq[x] || 0) + 1)))
  const topSyms = Object.entries(symFreq).sort((a, b) => b[1] - a[1]).slice(0, 3)

  return (
    <>
      <Card title="چرخهٔ ماهانه">
        <div className="center">
          {last ? (
            <>
              <Ring v={day / len} size={146} color="#ff9ad5" label={fa(day)} />
              <p><b>{phase}</b></p>
              <p>دورهٔ بعدی (تخمین): {fmtJ(next)}</p>
            </>
          ) : (
            <Empty t="تاریخ شروع آخرین دوره را ثبت کن." />
          )}
        </div>
        <div className="row">
          <input className="inp" type="date" value={sd} onChange={e => setSd(e.target.value)} />
          <button className="btn" onClick={() => up(d => { if (!d.cycle.starts.includes(sd)) d.cycle.starts.push(sd) })}>
            ثبت شروع
          </button>
        </div>
        <div className="row" style={{ marginTop: 6 }}>
          <small>طول چرخه (میانگین):</small>
          <input className="inp num" style={{ width: 70 }} inputMode="numeric" value={fa(c.len)} onChange={e => up(d => { d.cycle.len = Math.min(45, Math.max(20, +en(e.target.value) || 28)) })} />
        </div>
        <small>اعداد فوق فقط تخمین ساده‌اند و جایگزین مشاورهٔ پزشکی نیستند.</small>
      </Card>
      <Card title="علائم امروز">
        <div className="chips">
          {SYM.map(x => (
            <button
              key={x}
              className={'chip' + (sym.includes(x) ? ' on' : '')}
              onClick={() =>
                up(d => {
                  const a = d.cycle.symptoms[today] || []
                  d.cycle.symptoms[today] = a.includes(x) ? a.filter((q: string) => q !== x) : [...a, x]
                })
              }
            >
              {x}
            </button>
          ))}
        </div>
        {topSyms.length > 0 && (
          <small style={{ display: 'block', marginTop: 8 }}>
            پرتکرارترین علائم ثبت‌شده: {topSyms.map(([k, v]) => `${k} (${fa(v)})`).join(' · ')}
          </small>
        )}
      </Card>
      {starts.length > 0 && (
        <Card title="شروع‌های ثبت‌شده">
          {[...starts].reverse().slice(0, 6).map((x: string) => (
            <div className="item" key={x}>
              <span className="grow">{fmtJ(x)}</span>
              <button className="x" onClick={() => up(d => { d.cycle.starts = d.cycle.starts.filter((q: string) => q !== x) })}>✕</button>
            </div>
          ))}
        </Card>
      )}
    </>
  )
}
