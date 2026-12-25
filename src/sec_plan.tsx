import { useState, useEffect, useRef } from 'react'
import { useLunar, gain } from './store'
import { Card, Empty, Chips } from './ui'
import { fa, todayIso, addDays, fmtJ, isoToJ, jToIso, jMonthLen, JMONTHS, WSHORT, wdIndex, holidayOf, pad } from './jalali'
import { sfx, burst, confetti, floatEmoji } from './fx'
import { Ring, Bars } from './art'
import { Heat } from './Heat'
import { askJson } from './ai'
import { AiBtn } from './AiText'
import { eventsOn, EventList } from './Events'
import { detectTaskCat } from './parse'
import { learnPeakHour, localSubtasks, smartFocusAdvice, smartSchedule } from './smart'
import { ROYA_TASK_CATS } from './profile'

const CATS = ROYA_TASK_CATS
const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function Subs({ t }: { t: any }) {
  const [, up] = useLunar()
  const [v, setV] = useState('')
  const subs = t.subs || []
  const mod = (fn: (k: any) => void) =>
    up(d => {
      const k = d.tasks.find((q: any) => q.id === t.id)
      k.subs = k.subs || []
      fn(k)
    })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const suggestLocal = () => {
    const steps = localSubtasks(t.title)
    mod(k => {
      steps.forEach(x => {
        if (!k.subs.some((q: any) => q.t === x)) k.subs.push({ t: x, done: false })
      })
    })
    sfx.up()
  }

  const suggestAi = async () => {
    setBusy(true)
    setErr('')
    try {
      const j = await askJson(`کار: «${t.title}». ۳ تا ۶ زیرکار کوتاه و عملی بنویس. قالب: {"steps":["..."]}`)
      const st = (j?.steps || []).map((x: any) => String(x).slice(0, 80)).filter(Boolean).slice(0, 6)
      mod(k => {
        st.forEach((x: string) => k.subs.push({ t: x, done: false }))
      })
      sfx.up()
    } catch (e: any) {
      setErr(e?.message || 'خطا')
    } finally {
      setBusy(false)
    }
  }

  const addSub = () => {
    if (!v.trim()) return
    mod(k => k.subs.push({ t: v.trim(), done: false }))
    setV('')
    sfx.tap()
  }

  return (
    <div className="subs slidedown">
      {subs.map((x: any, i: number) => (
        <div className={'sub' + (x.done ? ' done' : '')} key={i}>
          <button
            className="tick"
            onClick={e => {
              const last = !x.done && subs.filter((q: any) => q.done).length + 1 === subs.length
              mod(k => {
                k.subs[i].done = !k.subs[i].done
              })
              sfx.done()
              if (!x.done) burst(e.clientX, e.clientY, '#b9f6ca')
              if (last) {
                sfx.up()
                floatEmoji(e.clientX, e.clientY, '🎉', 8)
                burst(e.clientX, e.clientY, '#ffd978', 30, true)
              }
            }}
          >
            {x.done ? '✓' : ''}
          </button>
          <span className="grow">{x.t}</span>
          <button className="x" onClick={() => mod(k => k.subs.splice(i, 1))}>✕</button>
        </div>
      ))}
      <div className="row">
        <input className="inp" placeholder="زیرکار تازه…" value={v} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSub()} />
        <button className="btn sm" onClick={addSub}>+</button>
        <button className="btn sm ghost" onClick={suggestLocal} title="الگوی آماده">الگو</button>
        <button className="btn sm aibtn" disabled={busy} onClick={suggestAi}>
          {busy ? '…' : '✦ خرد کردن'}
        </button>
      </div>
      {err && <small className="warn">{err}</small>}
    </div>
  )
}

export function TaskList({ date, catFilter = 'همه' }: { date: string; catFilter?: string }) {
  const [s, up] = useLunar()
  const [open, setOpen] = useState<any>(0)
  const list = s.tasks
    .filter((t: any) => t.date === date && (catFilter === 'همه' || t.cat === catFilter))
    .sort((a: any, b: any) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (a.time || '99:99').localeCompare(b.time || '99:99') || b.pri - a.pri)
  const times = list.filter((t: any) => t.time && !t.done).map((t: any) => t.time)
  const dup = new Set(times.filter((t: string, i: number) => times.indexOf(t) !== i))

  const toggle = (t: any, e: any) => {
    const was = t.done
    up(d => {
      const x = d.tasks.find((k: any) => k.id === t.id)
      x.done = !was
      if (!was && x.repeat !== 'none') {
        const n = x.repeat === 'daily' ? 1 : 7
        d.tasks.push({
          ...x,
          id: Date.now() + Math.random(),
          date: addDays(x.date, n),
          done: false,
          subs: (x.subs || []).map((q: any) => ({ ...q, done: false })),
        })
      }
    })
    if (!was) {
      sfx.done()
      burst(e.clientX, e.clientY, '#ffd978')
      floatEmoji(e.clientX, e.clientY, '⭐', 4)
      if (gain(10 + t.pri * 3, 2)) setTimeout(() => { sfx.up(); confetti() }, 300)
    }
  }

  return (
    <div>
      {list.filter((t: any) => !t.done).length > 6 && (
        <p className="warn">امروز پرکار است؛ شاید بشود چند کار کم‌اهمیت‌تر را به فردا منتقل کرد.</p>
      )}
      {dup.size > 0 && <p className="warn">چند کار هم‌ساعت هستند: {[...dup].map((x: any) => fa(x)).join('، ')}</p>}
      {list.length === 0 && <Empty t="برای این روز کاری نیست. آرام باش." />}
      {list.map((t: any) => (
        <div key={t.id}>
          <div className={'item' + (t.done ? ' done' : '')}>
            <button className="tick" onClick={e => toggle(t, e)}>
              {t.done ? '✓' : ''}
            </button>
            <div className="grow">
              <b>{t.title}</b>
              <small className="num">
                {t.time ? fa(t.time) + ' · ' : ''}
                {fa(t.dur)} دقیقه · {t.cat}
                {t.repeat !== 'none' ? ' · تکراری' : ''}
              </small>
            </div>
            <span className={'pri-txt p' + t.pri}>{['', 'کم', 'متوسط', 'مهم'][t.pri]}</span>
            <button className="x" onClick={() => setOpen(open === t.id ? 0 : t.id)} aria-label="زیرکارها">
              {(t.subs || []).length ? fa((t.subs || []).filter((q: any) => q.done).length) + '/' + fa(t.subs.length) : '☰'}
            </button>
            <button className="x" onClick={() => up(d => { d.tasks = d.tasks.filter((k: any) => k.id !== t.id) })} aria-label="حذف">
              ✕
            </button>
          </div>
          {(t.subs || []).length > 0 && (
            <div className="meter thin">
              <i style={{ width: (t.subs.filter((q: any) => q.done).length / t.subs.length) * 100 + '%' }} />
            </div>
          )}
          {open === t.id && <Subs t={t} />}
        </div>
      ))}
    </div>
  )
}

function Matrix() {
  const [s] = useLunar()
  const t = todayIso()
  const lim = addDays(t, 7)
  const open = s.tasks.filter((x: any) => !x.done && x.date <= lim)
  const q = (u: boolean, i: boolean) => open.filter((x: any) => (x.date <= addDays(t, 1)) === u && (x.pri >= 3) === i)
  const Q = [
    [true, true, 'همین حالا', '#ff7b9c'],
    [false, true, 'برنامه‌ریزی', '#ffd978'],
    [true, false, 'سریع انجام بده', '#7fd6ff'],
    [false, false, 'شاید بعداً', '#b690ff'],
  ] as any[]
  return (
    <div className="matrix">
      {Q.map(([u, i, n, c]) => (
        <div key={n} className="mq" style={{ ['--c' as any]: c }}>
          <b>{n}</b>
          {q(u, i).slice(0, 6).map((x: any) => (
            <small key={x.id}>• {x.title}</small>
          ))}
          {q(u, i).length === 0 && <small style={{ opacity: 0.5 }}>—</small>}
        </div>
      ))}
    </div>
  )
}

export function Tasks() {
  const [mat, setMat] = useState(false)
  const [catFlt, setCatFlt] = useState('همه')
  const [s, up] = useLunar()
  const [day, setDay] = useState(todayIso())
  const [f, setF] = useState<any>({ title: '', time: '', dur: 30, pri: 2, cat: 'عمومی', repeat: 'none', subs: '' })
  const [plan, setPlan] = useState<any[] | null>(null)
  const today = todayIso()
  const peak = learnPeakHour(s)
  const over = s.tasks.filter((t: any) => !t.done && t.date < today)

  const add = () => {
    if (!f.title.trim()) return
    const autoCat = f.cat === 'عمومی' ? detectTaskCat(f.title) : f.cat
    up(d => {
      d.tasks.push({
        ...f,
        cat: autoCat,
        subs: String(f.subs)
          .split('\n')
          .map((x: string) => x.trim())
          .filter(Boolean)
          .map((x: string) => ({ t: x, done: false })),
        title: f.title.trim(),
        dur: +f.dur || 30,
        date: day,
        done: false,
        id: Date.now(),
      })
    })
    setF({ ...f, title: '', time: '', subs: '' })
    sfx.tap()
  }

  const suggest = () => {
    setPlan(smartSchedule(s.tasks, day, peak))
    sfx.tap()
  }

  return (
    <>
      <Card
        title={fmtJ(day, true)}
        right={
          <div className="row" style={{ gap: 4 }}>
            <button className="btn sm ghost" onClick={() => setDay(addDays(day, -1))}>›</button>
            <button className="btn sm ghost" onClick={() => setDay(today)}>امروز</button>
            <button className="btn sm ghost" onClick={() => setDay(addDays(day, 1))}>‹</button>
          </div>
        }
      >
        {holidayOf(day) && <p className="gold">{holidayOf(day)}</p>}
        <Chips opts={['همه', ...new Set([...CATS, ...s.tasks.filter((t: any) => t.date === day).map((t: any) => t.cat).filter(Boolean)])]} val={catFlt} on={setCatFlt} />
        <EventList date={day} />
        <TaskList date={day} catFilter={catFlt} />
      </Card>

      {over.length > 0 && (
        <Card title={`عقب‌افتاده‌ها (${fa(over.length)})`}>
          <div className="row" style={{ marginBottom: 8 }}>
            <button className="btn sm" onClick={() => up(d => d.tasks.forEach((t: any) => { if (!t.done && t.date < today) t.date = today }))}>
              همه به امروز
            </button>
            <button className="btn sm ghost" onClick={() => up(d => d.tasks.forEach((t: any) => { if (!t.done && t.date < today) t.date = addDays(today, 1) }))}>
              همه به فردا
            </button>
          </div>
          {over.slice(0, 5).map((t: any) => (
            <div key={t.id} className="item">
              <div className="grow">
                <b>{t.title}</b>
                <small>{fmtJ(t.date)}</small>
              </div>
              <button className="btn sm" onClick={() => up(d => { d.tasks.find((k: any) => k.id === t.id).date = today })}>امروز</button>
              <button className="btn sm ghost" onClick={() => up(d => { d.tasks.find((k: any) => k.id === t.id).date = addDays(today, 1) })}>فردا</button>
            </div>
          ))}
        </Card>
      )}

      <Card title="کار تازه">
        <input
          className="inp"
          placeholder="چه کاری؟ (دسته خودکار تشخیص داده می‌شود)"
          value={f.title}
          onChange={e => setF({ ...f, title: e.target.value })}
          onKeyDown={e => e.key === 'Enter' && add()}
        />
        <div className="row">
          <input className="inp" type="time" value={f.time} onChange={e => setF({ ...f, time: e.target.value })} />
          <input className="inp" type="number" min="5" step="5" style={{ width: 92 }} value={f.dur} onChange={e => setF({ ...f, dur: e.target.value })} />
          <small>دقیقه</small>
        </div>
        <Chips opts={[[1, 'کم'], [2, 'متوسط'], [3, 'مهم']]} val={f.pri} on={v => setF({ ...f, pri: v })} />
        <Chips opts={CATS} val={f.cat} on={v => setF({ ...f, cat: v })} />
        <Chips opts={[['none', 'یک‌بار'], ['daily', 'هر روز'], ['weekly', 'هر هفته']]} val={f.repeat} on={v => setF({ ...f, repeat: v })} />
        <textarea className="inp" rows={2} placeholder="زیرکارها (هر خط یک مورد، اختیاری)" value={f.subs} onChange={e => setF({ ...f, subs: e.target.value })} />
        <div className="row">
          <button className="btn" onClick={add}>افزودن</button>
          <button className="btn ghost" onClick={suggest}>چیدمان هوشمند روز</button>
        </div>
      </Card>

      {plan && (
        <Card title="پیشنهاد زمان‌بندی هوشمند">
          {plan.length === 0 ? (
            <Empty t="کار بدون ساعتی برای چیدن نیست." />
          ) : (
            plan.map(p => (
              <div key={p.id} className="item">
                <b className="num" style={{ minWidth: 50 }}>{fa(p.time)}</b>
                <span className="grow">{p.title}</span>
                {p.peak && <small className="gold">اوج تمرکز</small>}
              </div>
            ))
          )}
          <small>بر اساس ساعت اوج تمرکز ({fa(peak)}:۰۰) و ۱۰ دقیقه استراحت بین کارها.</small>
          <div className="row" style={{ marginTop: 8 }}>
            <button
              className="btn sm"
              onClick={() => {
                up(d => {
                  plan.forEach(p => {
                    d.tasks.find((t: any) => t.id === p.id).time = p.time
                  })
                })
                setPlan(null)
              }}
            >
              تأیید و اعمال
            </button>
            <button className="btn sm ghost" onClick={() => setPlan(null)}>بی‌خیال</button>
          </div>
        </Card>
      )}

      <Card title="ماتریس اولویت (آیزنهاور)" right={<button className="btn sm ghost" onClick={() => setMat(!mat)}>{mat ? 'بستن' : 'نمایش'}</button>}>
        {mat ? <Matrix /> : <small>کارهای باز هفتهٔ آینده را بر اساس فوریت و اهمیت دسته‌بندی می‌کند.</small>}
      </Card>
      <Card title="خط زمان روز">
        <Timeline date={day} />
      </Card>
    </>
  )
}

export function Calendar() {
  const [s] = useLunar()
  const today = todayIso()
  const tj = isoToJ(today)
  const [ym, setYm] = useState<[number, number]>([tj[0], tj[1]])
  const [sel, setSel] = useState(today)
  const [mode, setMode] = useState('month')
  const first = jToIso(ym[0], ym[1], 1)
  const off = wdIndex(first)
  const len = jMonthLen(ym[0], ym[1])
  const cells: (string | null)[] = [...Array(off).fill(null), ...Array.from({ length: len }, (_, i) => jToIso(ym[0], ym[1], i + 1))]
  const nav = (n: number) => {
    let m = ym[1] + n
    let y = ym[0]
    if (m > 12) {
      m = 1
      y++
    }
    if (m < 1) {
      m = 12
      y--
    }
    setYm([y, m])
  }
  const ws = addDays(sel, -wdIndex(sel))
  const cell = (d: string) => {
    const n = s.tasks.filter((t: any) => t.date === d).length + eventsOn(s, d).length
    return (
      <button key={d} className={'day num' + (d === today ? ' today' : '') + (d === sel ? ' sel' : '') + (holidayOf(d) || wdIndex(d) === 6 ? ' hol' : '')} onClick={() => setSel(d)}>
        {fa(isoToJ(d)[2])}
        {n > 0 && <i />}
      </button>
    )
  }
  return (
    <>
      <Card
        title={mode === 'month' ? JMONTHS[ym[1] - 1] + ' ' + fa(ym[0]) : 'هفتهٔ ' + fmtJ(ws)}
        right={
          <div className="row" style={{ gap: 4 }}>
            <button className="btn sm ghost" onClick={() => (mode === 'month' ? nav(-1) : setSel(addDays(sel, -7)))}>›</button>
            <button className="btn sm ghost" onClick={() => { setSel(today); setYm([tj[0], tj[1]]) }}>امروز</button>
            <button className="btn sm ghost" onClick={() => (mode === 'month' ? nav(1) : setSel(addDays(sel, 7)))}>‹</button>
          </div>
        }
      >
        <Chips opts={[['month', 'ماه'], ['week', 'هفته'], ['day', 'روز']]} val={mode} on={setMode} />
        {mode !== 'day' && (
          <div className="grid7">
            {WSHORT.map(w => (
              <small key={w}>{w}</small>
            ))}
            {mode === 'month' ? cells.map((c, i) => (c ? cell(c) : <span key={i} />)) : Array.from({ length: 7 }, (_, i) => cell(addDays(ws, i)))}
          </div>
        )}
      </Card>
      <Card title={fmtJ(sel, true)}>
        {holidayOf(sel) && <p className="gold">{holidayOf(sel)}</p>}
        <EventList date={sel} />
        <TaskList date={sel} />
      </Card>
    </>
  )
}

export function Focus() {
  const [s, up] = useLunar()
  const advice = smartFocusAdvice(s)
  const [mins, setMins] = useState(advice.mins)
  const [left, setLeft] = useState(advice.mins * 60)
  const [run, setRun] = useState(false)
  const [goalTask, setGoalTask] = useState('')
  const end = useRef(0)
  const openTasks = s.tasks.filter((t: any) => !t.done && t.date === todayIso())

  useEffect(() => {
    if (!run) return
    const id = setInterval(() => {
      const l = Math.round((end.current - Date.now()) / 1000)
      if (l <= 0) {
        clearInterval(id)
        setLeft(0)
        setRun(false)
        sfx.end()
        up(d => {
          d.focus.push({ date: todayIso(), min: mins, task: goalTask || undefined })
        })
        if (gain(20, 5)) confetti()
      } else setLeft(l)
    }, 500)
    return () => clearInterval(id)
  }, [run, mins, goalTask])

  const pick = (m: number) => {
    setMins(m)
    setLeft(m * 60)
    setRun(false)
  }
  const prog = 1 - left / (mins * 60)
  const stage = prog >= 1 ? '🏰' : prog > 0.66 ? '🏛️' : prog > 0.33 ? '🧱' : prog > 0 ? '🪨' : '🌙'
  const story = prog >= 1 ? 'قلعهٔ تمرکز کامل شد!' : prog > 0.66 ? 'برج‌ها بالا می‌روند…' : prog > 0.33 ? 'دیوارها شکل می‌گیرند…' : prog > 0 ? 'اولین سنگ‌ها چیده شد' : advice.reason

  return (
    <Card title="تایمر تمرکز هوشمند">
      <div className="center">
        <Ring v={prog} size={184} label={fa(pad(Math.floor(left / 60)) + ':' + pad(left % 60))} color="#ffd978" />
        <div style={{ fontSize: 44, margin: '8px 0', minHeight: 56 }}>{stage}</div>
        <p style={{ margin: '0 0 8px' }}>{story}</p>
        {openTasks.length > 0 && (
          <select className="inp sm" style={{ maxWidth: 280, margin: '0 auto 8px' }} value={goalTask} onChange={e => setGoalTask(e.target.value)}>
            <option value="">اتصال به یک کار امروز (اختیاری)</option>
            {openTasks.map((t: any) => (
              <option key={t.id} value={t.title}>
                {t.title}
              </option>
            ))}
          </select>
        )}
        <Chips opts={[[15, '۱۵ دقیقه'], [25, '۲۵ دقیقه'], [50, '۵۰ دقیقه'], [5, 'استراحت ۵']]} val={mins} on={pick} />
        <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
          <button
            className="btn"
            onClick={() => {
              if (!run) end.current = Date.now() + left * 1000
              setRun(!run)
            }}
          >
            {run ? 'مکث' : 'شروع تمرکز'}
          </button>
          <button className="btn ghost" onClick={() => pick(mins)}>از نو</button>
        </div>
      </div>
    </Card>
  )
}

export function Review() {
  const [s, up] = useLunar()
  const t = todayIso()
  const ws = addDays(t, -wdIndex(t))
  const calc = (from: string) => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(from, i))
    const done = days.reduce((a, d) => a + s.tasks.filter((x: any) => x.date === d && x.done).length, 0)
    const foc = days.reduce((a, d) => a + s.focus.filter((f: any) => f.date === d).reduce((q: number, f: any) => q + f.min, 0), 0)
    const act = days.filter(d => s.tasks.some((x: any) => x.date === d && x.done) || s.habits.some((h: any) => h.log[d]) || s.journal[d]).length
    const moods = days.map(d => s.health[d]?.mood).filter(Boolean)
    return { done, foc, act, mood: moods.length ? moods.reduce((a: number, b: number) => a + b, 0) / moods.length : 0 }
  }
  const a = calc(ws)
  const b = calc(addDays(ws, -7))
  const dl = (x: number, y: number) => (x === y ? '—' : x > y ? '▲ ' + fa(x - y) : '▼ ' + fa(y - x))
  const note = s.reviews[ws] || ''

  return (
    <Card title="مرور هوشمند هفته">
      <div className="grid2">
        <div>
          <small>کار انجام‌شده</small>
          <h3 className="num">{fa(a.done)} <small>{dl(a.done, b.done)}</small></h3>
        </div>
        <div>
          <small>دقیقهٔ تمرکز</small>
          <h3 className="num">{fa(a.foc)} <small>{dl(a.foc, b.foc)}</small></h3>
        </div>
        <div>
          <small>روز فعال</small>
          <h3 className="num">{fa(a.act)} <small>{dl(a.act, b.act)}</small></h3>
        </div>
        <div>
          <small>میانگین خلق</small>
          <h3 className="num">{a.mood ? fa(a.mood.toFixed(1)) : '—'}</h3>
        </div>
      </div>
      <AiBtn
        label="خلاصهٔ هوشمند هفته"
        title="مرور ماه"
        build={() =>
          `آمار این هفته (در مقابل هفتهٔ قبل): کار انجام‌شده ${a.done} (قبل ${b.done})، دقیقهٔ تمرکز ${a.foc} (قبل ${b.foc})، روز فعال ${a.act} (قبل ${b.act})، میانگین خلق ${a.mood.toFixed(1)} از ۵. در ۴ تا ۵ جملهٔ مهربان و کوتاه جمع‌بندی کن، یک نکتهٔ مثبت و یک پیشنهاد کوچک برای هفتهٔ بعد بده.`
        }
      />
      <h4>این هفته چه چیزی خوب بود؟ هفتهٔ بعد چه چیزی را آسان‌تر می‌کنی؟</h4>
      <textarea className="inp" rows={3} value={note} onChange={e => up(d => { d.reviews[ws] = e.target.value })} />
    </Card>
  )
}

export function Timeline({ date }: { date: string }) {
  const [s] = useLunar()
  const list = s.tasks.filter((t: any) => t.date === date && t.time)
  const H = 44
  const now = new Date()
  const nowMin = now.getHours() * 60 + now.getMinutes()
  return (
    <div className="tl" style={{ height: 18 * H }}>
      {Array.from({ length: 18 }, (_, i) => (
        <div key={i} className="tlh" style={{ top: i * H, height: H }}>
          <small className="num">{fa(pad(i + 6) + ':00')}</small>
        </div>
      ))}
      {list.map((t: any) => {
        const m = toMin(t.time)
        return (
          <div key={t.id} className={'tlb p' + t.pri + (t.done ? ' done' : '')} style={{ top: ((m - 360) / 60) * H, height: Math.max(28, (t.dur / 60) * H) }}>
            <b>{t.title}</b>
            <small className="num">{fa(t.time)} · {fa(t.dur)}د</small>
          </div>
        )
      })}
      {date === todayIso() && nowMin >= 360 && <i className="tlnow" style={{ top: ((nowMin - 360) / 60) * H }} />}
    </div>
  )
}

export function Report() {
  const [s] = useLunar()
  const t = todayIso()
  const days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6))
  const foc = days.map(d => s.focus.filter((f: any) => f.date === d).reduce((a: number, f: any) => a + f.min, 0))
  const done = days.map(d => s.tasks.filter((x: any) => x.date === d && x.done).length)
  const lab = days.map(d => WSHORT[wdIndex(d)])
  return (
    <>
      <Card title="دقیقه‌های تمرکز این هفته">
        <Bars data={foc} labels={lab} color="#ffd978" />
        <small className="num">جمع: {fa(foc.reduce((a: number, b: number) => a + b, 0))} دقیقه</small>
      </Card>
      <Review />
      <Card title="نقشهٔ فعالیت">
        <Heat days={70} />
      </Card>
      <Card title="کارهای انجام‌شده">
        <Bars data={done} labels={lab} color="#8dffb8" />
        <small className="num">جمع: {fa(done.reduce((a: number, b: number) => a + b, 0))} کار</small>
      </Card>
    </>
  )
}
