import { useState } from 'react'
import { useLunar, gain } from './store'
import { Card, Empty } from './ui'
import { TaskList } from './sec_plan'
import { Quests } from './Quests'
import { eventsOn, EV_TYPES } from './Events'
import { fa, todayIso, fmtJ, holidayOf } from './jalali'
import { sfx, burst, floatEmoji } from './fx'
import { askJson } from './ai'
import { learnPeakHour, smartBriefing, smartSchedule } from './smart'

function DayPlanner() {
  const [s, up] = useLunar()
  const t = todayIso()
  const [plan, setPlan] = useState<any>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const open = s.tasks.filter((x: any) => x.date === t && !x.done)
  if (open.length === 0) return null
  const peak = learnPeakHour(s)

  const runLocal = () => {
    setErr('')
    const p = smartSchedule(s.tasks, t, peak)
    if (!p.length) {
      setErr('همهٔ کارهای امروز از قبل ساعت دارند.')
      return
    }
    setPlan({ p, tip: `بر اساس الگوی کارهایت، اوج تمرکزت حدود ساعت ${fa(peak)} است و بین کارها ۱۰ دقیقه استراحت گذاشته شد.`, mode: 'local' })
    sfx.tap()
  }

  const runAi = async () => {
    setBusy(true)
    setErr('')
    try {
      const list = open.map((x: any) => `${x.id}|${x.title}|${x.dur}دقیقه|اولویت${x.pri}|${x.time || 'بدون ساعت'}`).join('\n')
      const now = new Date().toTimeString().slice(0, 5)
      const j = await askJson(
        `ساعت الان ${now} و اوج تمرکز کاربر حدود ساعت ${peak} است. کارهای باز امروز (شناسه|عنوان|مدت|اولویت|ساعت):\n${list}\nبرای هر کار ساعت پیشنهادی بده؛ کارهای مهم‌تر در اوج انرژی، ۱۰ دقیقه استراحت بین کارها، بدون هم‌پوشانی، همه بعد از ساعت الان و پیش از ۲۲:۳۰. قالب: {"plan":[{"id":123,"time":"HH:MM"}],"tip":"یک جملهٔ مهربان"}`
      )
      const ids = new Set(open.map((x: any) => String(x.id)))
      const p = (j?.plan || []).filter((x: any) => ids.has(String(x.id)) && /^\d\d:\d\d$/.test(x.time))
      setPlan({ p, tip: j?.tip || '', mode: 'ai' })
      sfx.done()
    } catch (e: any) {
      setErr(e?.message || 'خطا در برنامه‌ریزی هوشمند')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card title="برنامه‌ریز هوشمند روز">
      <small style={{ display: 'block', marginBottom: 8 }}>چیدمان خودکار کارها بر اساس اولویت، مدت و ساعت اوج تمرکز ({fa(peak)}:۰۰).</small>
      <div className="row">
        <button type="button" className="btn sm" onClick={runLocal}>
          چیدمان سریع
        </button>
        <button type="button" className="btn sm aibtn" disabled={busy} onClick={runAi}>
          {busy ? 'در حال چیدمان…' : '✦ چیدمان هوشمند با ماه'}
        </button>
      </div>
      {err && <small className="warn" style={{ display: 'block', marginTop: 6 }}>{err}</small>}
      {plan && (
        <div className="slidein" style={{ marginTop: 10 }}>
          {plan.p.map((x: any) => {
            const k = open.find((q: any) => String(q.id) === String(x.id))
            return (
              <div className="item" key={x.id}>
                <b className="num" style={{ minWidth: 50 }}>{fa(x.time)}</b>
                <span className="grow">{k?.title}</span>
              </div>
            )
          })}
          {plan.tip && <p className="tip" style={{ marginTop: 8 }}>{plan.tip}</p>}
          <div className="row" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn sm"
              onClick={() => {
                up(d => {
                  plan.p.forEach((x: any) => {
                    const k = d.tasks.find((q: any) => String(q.id) === String(x.id))
                    if (k) k.time = x.time
                  })
                })
                setPlan(null)
                sfx.up()
              }}
            >
              تأیید و اعمال
            </button>
            <button type="button" className="btn sm ghost" onClick={() => setPlan(null)}>
              بی‌خیال
            </button>
          </div>
        </div>
      )}
    </Card>
  )
}

export function Today() {
  const [s, up] = useLunar()
  const t = todayIso()
  const brief = smartBriefing(s)
  const items: any[] = [
    ...s.tasks.filter((x: any) => x.date === t && x.time).map((x: any) => ({ k: 't' + x.id, time: x.time, ic: '✅', title: x.title, done: x.done, sub: fa(x.dur) + ' دقیقه' })),
    ...s.meds.map((m: any) => ({ k: 'm' + m.id, time: m.time, ic: '💊', title: m.name, done: !!m.done[t], sub: 'دارو / ویتامین' })),
  ].sort((a, b) => a.time.localeCompare(b.time))
  const evs = eventsOn(s, t)
  const nowHM = new Date().toTimeString().slice(0, 5)
  const hab = s.habits

  return (
    <>
      <Card title={fmtJ(t, true)}>
        <p className="tip" style={{ marginTop: 0 }}>{brief.headline}</p>
        {holidayOf(t) && <p className="gold">{holidayOf(t)}</p>}
        {evs.map((e: any) => (
          <p key={e.id} className="gold">
            {EV_TYPES[e.type][0]} {e.title}
          </p>
        ))}
        {items.length === 0 ? (
          <Empty t="برنامهٔ ساعت‌دار نداری؛ روز آزاد است." />
        ) : (
          <div className="agenda">
            {items.map(i => (
              <div key={i.k} className={'ag' + (i.done ? ' done' : '') + (!i.done && i.time < nowHM ? ' late' : '')}>
                <b className="num">{fa(i.time)}</b>
                <span className="dot" />
                <div className="grow">
                  {i.ic} {i.title}
                  <small>{i.sub}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
      <DayPlanner />
      <Card title="همهٔ کارهای امروز">
        <TaskList date={t} />
      </Card>
      {hab.length > 0 && (
        <Card title="عادت‌های امروز">
          <div className="chips">
            {hab.map((h: any) => (
              <button
                key={h.id}
                className={'chip big' + (h.log[t] ? ' on' : '')}
                onClick={e => {
                  const was = h.log[t]
                  up(d => {
                    const k = d.habits.find((q: any) => q.id === h.id)
                    if (was) delete k.log[t]
                    else k.log[t] = 1
                  })
                  if (!was) {
                    sfx.done()
                    burst(e.clientX, e.clientY, '#b9f6ca')
                    floatEmoji(e.clientX, e.clientY, h.emoji, 3)
                    gain(8, 1)
                  }
                }}
              >
                {h.emoji} <small>{h.title}</small>
              </button>
            ))}
          </div>
        </Card>
      )}
      <Card title="ماموریت‌ها">
        <Quests />
      </Card>
    </>
  )
}
