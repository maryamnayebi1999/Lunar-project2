import { useState } from 'react'
import { useLunar, gain } from './store'
import { Card, Chips, Empty } from './ui'
import { AiBtn } from './AiText'
import { fa, fmtJ, todayIso, parseIso } from './jalali'
import { sfx, burst } from './fx'
import { Ring } from './art'
import { GOAL_STATUS_LABELS, GoalStatus, LIFE_AREAS } from './profile'
import { StatusTag } from './sec_career'

export function AestheticAcademy() {
  const [s, up] = useLunar()
  const ae = s.roya.aesthetic
  const doneCount = ae.curriculum.filter((c: any) => c.done).length

  return (
    <>
      <Card title={ae.brandTitle} right={<StatusTag status="current" />}>
        <small style={{ display: 'block', marginBottom: 8 }}>
          مسیر حرفه‌ای پزشکی زیبایی، کتابخانه آموزشی، پروتکل‌های ایمن و توسعهٔ کلینیک آینده.
        </small>
        <div className="row between" style={{ marginBottom: 6 }}>
          <b>گواهینامه‌ها و دوره‌های تکمیل‌شده</b>
          <StatusTag status="completed" />
        </div>
        <div className="chips">
          {ae.completedCerts.map((c: string) => (
            <span key={c} className="chip on" style={{ display: 'inline-flex', alignItems: 'center' }}>
              ✓ {c}
            </span>
          ))}
        </div>
      </Card>

      <Card
        title="سرفصل‌های پیشرفتهٔ تزریق و ایمنی"
        right={<small className="num gold">{fa(doneCount)} از {fa(ae.curriculum.length)}</small>}
      >
        {ae.curriculum.map((c: any) => (
          <div className={'item' + (c.done ? ' done' : '')} key={c.id}>
            <button
              type="button"
              className="tick"
              onClick={e => {
                up(d => {
                  const x = d.roya.aesthetic.curriculum.find((q: any) => q.id === c.id)
                  x.done = !x.done
                })
                if (!c.done) {
                  burst(e.clientX, e.clientY, '#ff9ad5', 14)
                  sfx.done()
                  gain(12, 2)
                }
              }}
            >
              {c.done ? '✓' : ''}
            </button>
            <div className="grow">
              <b>{c.title}</b>
              <small>سطح: {c.level}</small>
            </div>
          </div>
        ))}
        <AiBtn
          compact
          label="ساخت درس آموزشی مدیریت عوارض یا مشاورهٔ بیمار"
          title="درسنامهٔ زیبایی پزشکی"
          build={() =>
            `یک چارچوب مطالعهٔ علمی و ساختاریافته به فارسی برای پزشک عمومی در حوزه «کتابخانه آموزش تزریق زیبایی» بنویس: نکات کلیدی آناتومی مناطق پرخطر صورت، اصول پیشگیری از عوارض عروقی، و ساختار اسکریپت حرفه‌ای مشاورهٔ بیمار (فقط برای مطالعهٔ پزشکی، بدون دوز قطعی تجویزی).`
          }
        />
      </Card>

      <Card title="دوره‌های بین‌المللی و برآورد مالی کلینیک">
        <h4>مقاصد آموزشی مورد علاقه</h4>
        <div className="row" style={{ marginBottom: 10 }}>
          {ae.courseDestinations.map((c: any) => (
            <button
              key={c.id}
              type="button"
              className={'chip' + (c.status === 'current' ? ' on' : '')}
              onClick={() =>
                up(d => {
                  const x = d.roya.aesthetic.courseDestinations.find((q: any) => q.id === c.id)
                  x.status = x.status === 'future' ? 'current' : x.status === 'current' ? 'completed' : 'future'
                })
              }
            >
              {c.country} ({GOAL_STATUS_LABELS[c.status as GoalStatus]})
            </button>
          ))}
        </div>
        <h4>سناریوهای مالی تاریخی (نیازمند بررسی نرخ روز)</h4>
        {ae.financialScenarios.map((sc: any) => (
          <div className="warn-box" key={sc.id}>
            <div className="row between">
              <b>{sc.title}</b>
              <StatusTag status={sc.status} />
            </div>
            <small style={{ display: 'block', margin: '4px 0 6px' }}>{sc.note}</small>
            <select
              className="inp sm"
              value={sc.status}
              onChange={e =>
                up(d => {
                  d.roya.aesthetic.financialScenarios.find((q: any) => q.id === sc.id).status = e.target.value
                })
              }
            >
              <option value="needs_confirmation">نیازمند تأیید / به‌روزرسانی</option>
              <option value="current">تأییدشده و فعال</option>
              <option value="paused">متوقف موقت</option>
              <option value="future">برنامه آینده</option>
            </select>
          </div>
        ))}
      </Card>
    </>
  )
}

export function TechAI() {
  const [s, up] = useLunar()
  const tech = s.roya.tech

  return (
    <>
      <Card title="آکادمی هوش مصنوعی، کدنویسی و پروژه‌ها" right={<StatusTag status="current" />}>
        <small style={{ display: 'block', marginBottom: 6 }}>
          متناسب با سخت‌افزار فعلی: <b>{s.roya.identity.hardware}</b> (اولویت ابزارهای رایگان و متن‌باز).
        </small>
        {tech.stack.map((st: any) => (
          <div key={st.id} style={{ marginBottom: 12 }}>
            <div className="row between">
              <b>{st.title}</b>
              <small className="num gold">{fa(st.progress)}٪</small>
            </div>
            <small style={{ display: 'block', marginBottom: 4 }}>مرحله: {st.stage}</small>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={st.progress}
              style={{ width: '100%' }}
              onChange={e =>
                up(d => {
                  const x = d.roya.tech.stack.find((q: any) => q.id === st.id)
                  x.progress = +e.target.value
                  x.done = x.progress >= 100
                })
              }
            />
          </div>
        ))}
        <AiBtn
          compact
          label="ساخت تمرین پایتون / Medical AI متناسب با GTX 1050"
          title="پروژهٔ کوچک امروز"
          build={() =>
            `برای رویا (پزشک عمومی، مسلط به مبانی پژوهش با SPSS، سطح مبتدی رو به میانی در پایتون و دارای لپ‌تاپ ویندوز 16GB RAM با GPU GTX 1050)، یک تمرین کدنویسی کوچک و رایگان ۳۰ دقیقه‌ای مرتبط با تحلیل داده بالینی یا طبقه‌بندی تصویر ضایعات پوستی پیشنهاد بده که سبک باشد و روی سیستم خودش یا Colab رایگان اجرا شود.`
          }
        />
      </Card>

      <Card title="پروژه‌های فعال و گیت‌هاب">
        {tech.projects.map((p: any) => (
          <div className="item" key={p.id}>
            <div className="grow">
              <b>{p.title}</b>
              <small dir="ltr" style={{ textAlign: 'left' }}>
                {p.repo}
              </small>
            </div>
            <StatusTag status={p.status} />
            {p.url && (
              <a className="btn sm" href={p.url} target="_blank" rel="noreferrer">
                باز کردن ↗
              </a>
            )}
          </div>
        ))}
      </Card>
    </>
  )
}

export function LanguageStudio() {
  const [s, up] = useLunar()
  const lang = s.roya.languages
  const [deck, setDeck] = useState<'english' | 'spanish'>('english')
  const [idx, setIdx] = useState(0)
  const [flip, setFlip] = useState(false)
  const [nf, setNf] = useState({ q: '', a: '' })

  const cards = deck === 'english' ? lang.englishCards : lang.spanishCards
  const cur = cards[idx % Math.max(1, cards.length)]

  const rateCard = (delta: number, e: any) => {
    if (!cur) return
    up(d => {
      const list = deck === 'english' ? d.roya.languages.englishCards : d.roya.languages.spanishCards
      const item = list.find((x: any) => x.id === cur.id)
      if (item) item.box = Math.max(1, Math.min(5, (item.box || 1) + delta))
    })
    setFlip(false)
    setIdx(i => (i + 1) % cards.length)
    sfx.tap()
    if (delta > 0) {
      burst(e.clientX, e.clientY, '#ffd978', 10)
      gain(4)
    }
  }

  const addCard = () => {
    if (!nf.q.trim() || !nf.a.trim()) return
    up(d => {
      const list = deck === 'english' ? d.roya.languages.englishCards : d.roya.languages.spanishCards
      list.push({ id: String(Date.now()), q: nf.q.trim(), a: nf.a.trim(), box: 1 })
    })
    setNf({ q: '', a: '' })
    sfx.done()
  }

  return (
    <>
      <Card title="استودیو زبان (انگلیسی آکادمیک/OET و اسپانیایی)">
        <Chips
          opts={[
            ['english', '🇬🇧 انگلیسی (IELTS / OET)'],
            ['spanish', '🇪🇸 اسپانیایی'],
          ]}
          val={deck}
          on={(v: any) => {
            setDeck(v)
            setIdx(0)
            setFlip(false)
          }}
        />
        <small style={{ display: 'block', marginBottom: 8 }}>
          {deck === 'english' ? lang.englishTrack : lang.spanishTrack}
        </small>
        {cur ? (
          <>
            <button type="button" className="flashcard" style={{ width: '100%' }} onClick={() => setFlip(f => !f)}>
              <small className="gold num">
                کارت {fa((idx % cards.length) + 1)} از {fa(cards.length)} · جعبه مرور {fa(cur.box || 1)}
              </small>
              <b style={{ fontSize: 17 }}>{cur.q}</b>
              {flip ? <p style={{ margin: '6px 0 0', opacity: 0.92 }}>{cur.a}</p> : <small>برای دیدن معنی / پاسخ لمس کن ↻</small>}
            </button>
            <div className="row" style={{ justifyContent: 'center', marginTop: 10 }}>
              <button type="button" className="btn sm ghost" onClick={e => rateCard(-1, e)}>
                سخت بود (دوباره)
              </button>
              <button type="button" className="btn sm" onClick={e => rateCard(1, e)}>
                بلدم ✓ (+XP)
              </button>
            </div>
          </>
        ) : (
          <Empty t="کارتی در این دسته نیست." />
        )}
        <AiBtn
          compact
          label={deck === 'english' ? 'تمرین مکالمه / رایتینگ OET و IELTS' : 'تمرین مکالمهٔ روزمره اسپانیایی'}
          title="مربی زبان رویا"
          build={() =>
            deck === 'english'
              ? 'یک مینی‌تمرین ۱۰ دقیقه‌ای IELTS Academic / OET Medicine برای سطح B1 رو به بالا طراحی کن: ۳ واژه یا ساختار کلیدی در نگارش علمی پزشکی، یک جمله نمونه معرفی پژوهش و یک پرسش کوتاه برای پاسخگویی.'
              : 'یک مینی‌درس کوتاه و دلنشین اسپانیایی برای سطح مبتدی-متوسط بساز: ۴ عبارت کاربردی روزمره با تلفظ تقریبی و معنی فارسی و یک تمرین ۲ جمله‌ای.'
          }
        />
      </Card>

      <Card title="افزودن فلش‌کارت جدید">
        <input className="inp" placeholder="عبارت / کلمه / سوال" value={nf.q} onChange={e => setNf({ ...nf, q: e.target.value })} />
        <div className="row">
          <input className="inp grow" placeholder="پاسخ / توضیح" value={nf.a} onChange={e => setNf({ ...nf, a: e.target.value })} onKeyDown={e => e.key === 'Enter' && addCard()} />
          <button type="button" className="btn" onClick={addCard}>
            افزودن
          </button>
        </div>
      </Card>
    </>
  )
}

export function RoyaProfileHub() {
  const [s, up] = useLunar()
  const r = s.roya
  const id = r.identity
  const today = todayIso()
  const start = r.project180.startDate || today
  const pDays = Math.max(1, Math.min(180, Math.floor((parseIso(today).getTime() - parseIso(start).getTime()) / 864e5) + 1))
  const [logTxt, setLogTxt] = useState('')

  const statusCounts = (Object.entries(GOAL_STATUS_LABELS) as [GoalStatus, string][]).map(([k, label]) => ({
    k,
    label,
    n: (s.goals || []).filter((g: any) => (g.status || 'current') === k).length,
  }))

  return (
    <>
      <Card title={`هویت و سیستم زندگی ${id.name}`}>
        <div className="row between" style={{ marginBottom: 8 }}>
          <div>
            <b>{id.profession}</b>
            <small style={{ display: 'block' }}>
              معدل: <span className="num">{id.gpa}</span> · سن ثبت‌شده:{' '}
              <span className="num">{fa(id.age)}</span> {id.ageNeedsConfirm && <StatusTag status="needs_confirmation" />}
            </small>
          </div>
          <Ring v={pDays / 180} size={74} color="#ffd978" label={fa(pDays)} />
        </div>
        <div className="row" style={{ gap: 6, marginBottom: 8 }}>
          <input
            className="inp sm num"
            style={{ width: 84 }}
            inputMode="numeric"
            value={id.age}
            onChange={e =>
              up(d => {
                d.roya.identity.age = +e.target.value || 27
                d.roya.identity.ageNeedsConfirm = false
              })
            }
          />
          <button
            type="button"
            className="btn sm ghost"
            onClick={() =>
              up(d => {
                d.roya.identity.ageNeedsConfirm = !d.roya.identity.ageNeedsConfirm
              })
            }
          >
            {id.ageNeedsConfirm ? 'تأیید سن فعلی' : 'سن تأییدشده ✓'}
          </button>
        </div>
        <small style={{ display: 'block' }}>
          پروژه ۱۸۰ روزه: روز <b>{fa(pDays)}</b> از ۱۸۰ · وضعیت اهداف:{' '}
          {statusCounts.map(x => `${x.label} (${fa(x.n)})`).join(' · ')}
        </small>
      </Card>

      <Card title="۱۲ ستون چشم‌انداز بزرگ زندگی رویا">
        <div className="roya-grid">
          {LIFE_AREAS.map(a => (
            <div className="life-tile" key={a.id} style={{ ['--c' as any]: a.color }}>
              <span style={{ fontSize: 22 }}>{a.icon}</span>
              <b>{a.title}</b>
              <small>{a.focus}</small>
            </div>
          ))}
        </div>
      </Card>

      <Card title="تعادل کار، زندگی و زمان باکیفیت با همسر">
        <p className="tip">{r.personalLife.husbandNote}</p>
        <div className="chips">
          {r.personalLife.dateIdeas.map((idea: string) => (
            <button
              key={idea}
              type="button"
              className="chip"
              onClick={() => setLogTxt(idea)}
            >
              💜 {idea}
            </button>
          ))}
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <input
            className="inp grow"
            placeholder="ثبت یک لحظه خوب یا قرار دونفره…"
            value={logTxt}
            onChange={e => setLogTxt(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && logTxt.trim()) {
                up(d => {
                  d.roya.personalLife.qualityLog.unshift({ id: Date.now(), date: today, title: logTxt.trim(), mood: '💜' })
                })
                setLogTxt('')
                sfx.done()
                gain(6)
              }
            }}
          />
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (!logTxt.trim()) return
              up(d => {
                d.roya.personalLife.qualityLog.unshift({ id: Date.now(), date: today, title: logTxt.trim(), mood: '💜' })
              })
              setLogTxt('')
              sfx.done()
              gain(6)
            }}
          >
            ثبت
          </button>
        </div>
        {r.personalLife.qualityLog.map((q: any) => (
          <div className="item" key={q.id}>
            <span className="grow">
              {q.mood} {q.title}
              <small>{fmtJ(q.date)}</small>
            </span>
            <button
              type="button"
              className="x"
              onClick={() =>
                up(d => {
                  d.roya.personalLife.qualityLog = d.roya.personalLife.qualityLog.filter((x: any) => x.id !== q.id)
                })
              }
            >
              ✕
            </button>
          </div>
        ))}
      </Card>
    </>
  )
}
