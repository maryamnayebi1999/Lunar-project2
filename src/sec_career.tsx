import { useState } from 'react'
import { useLunar, gain } from './store'
import { Card, Chips, Empty } from './ui'
import { AiBtn } from './AiText'
import { fa, fmtJ, todayIso } from './jalali'
import { sfx, burst } from './fx'
import { GOAL_STATUS_LABELS, GoalStatus } from './profile'

const STATUS_OPTS: [GoalStatus, string][] = [
  ['current', GOAL_STATUS_LABELS.current],
  ['completed', GOAL_STATUS_LABELS.completed],
  ['paused', GOAL_STATUS_LABELS.paused],
  ['future', GOAL_STATUS_LABELS.future],
  ['needs_confirmation', GOAL_STATUS_LABELS.needs_confirmation],
]

export function StatusTag({ status }: { status: GoalStatus }) {
  return <span className={`gst gst-${status}`}>{GOAL_STATUS_LABELS[status] || GOAL_STATUS_LABELS.current}</span>
}

export function MedicalCareer() {
  const [s, up] = useLunar()
  const med = s.roya.medical
  const id = s.roya.identity
  const [errForm, setErrForm] = useState({ topic: '', mistake: '', takeaway: '' })

  const activeTopics = med.topics.filter((t: any) => t.status !== 'mastered')
  const masteredCount = med.topics.length - activeTopics.length
  const nextStudy = activeTopics.slice(0, 3).map((t: any) => t.specialty).join('، ')

  const addError = () => {
    if (!errForm.topic.trim() || !errForm.mistake.trim()) return
    up(d => {
      d.roya.medical.errors.unshift({
        id: Date.now(),
        date: todayIso(),
        topic: errForm.topic.trim(),
        mistake: errForm.mistake.trim(),
        takeaway: errForm.takeaway.trim(),
        reviewed: 0,
      })
    })
    setErrForm({ topic: '', mistake: '', takeaway: '' })
    sfx.done()
    gain(8, 1)
  }

  return (
    <>
      <Card
        title="وضعیت حرفه‌ای و تعهدات (پویا)"
        right={<StatusTag status={id.compulsoryNeedsConfirm || id.commitmentNeedsConfirm ? 'needs_confirmation' : 'current'} />}
      >
        <p style={{ margin: '0 0 6px' }}>
          <b>{id.profession}</b> · معدل کل: <span className="num">{id.gpa}</span>
        </p>
        <div className="warn-box">
          <div className="row between">
            <span>{id.compulsoryServiceNote}</span>
            <button
              type="button"
              className="btn sm ghost"
              onClick={() =>
                up(d => {
                  d.roya.identity.compulsoryNeedsConfirm = !d.roya.identity.compulsoryNeedsConfirm
                })
              }
            >
              {id.compulsoryNeedsConfirm ? 'تأیید وضعیت فعلی' : 'نیازمند بررسی'}
            </button>
          </div>
          <input
            className="inp sm"
            style={{ marginTop: 6 }}
            value={id.compulsoryServiceNote}
            onChange={e =>
              up(d => {
                d.roya.identity.compulsoryServiceNote = e.target.value
              })
            }
          />
          <div className="row between" style={{ marginTop: 8 }}>
            <span>{id.commitmentNote}</span>
            <button
              type="button"
              className="btn sm ghost"
              onClick={() =>
                up(d => {
                  d.roya.identity.commitmentNeedsConfirm = !d.roya.identity.commitmentNeedsConfirm
                })
              }
            >
              {id.commitmentNeedsConfirm ? 'تأیید وضعیت تعهد' : 'نیازمند بررسی'}
            </button>
          </div>
        </div>
        <small>این بخش دفتر یادگیری بالینی شخصی پزشک است؛ هر تمرین هوشمند صرفاً برای مرور آموزشی است و جایگزین گایدلاین رسمی بالینی نیست.</small>
      </Card>

      <Card title="درس و کیس بالینی هوشمند (بدون تکرار تسلط‌یافته‌ها)">
        <small style={{ display: 'block', marginBottom: 6 }} className="num">
          تسلط‌یافته: {fa(masteredCount)} از {fa(med.topics.length)} حوزه · اولویت بعدی: {nextStudy || 'مرور پیشرفته'}
        </small>
        <AiBtn
          label="ساخت ۱ کیس بالینی + تشخیص افتراقی + MCQ"
          title="تمرین بالینی رویا"
          build={() => {
            const list = activeTopics.slice(0, 4).map((t: any) => t.specialty).join('، ') || 'اورژانس و داخلی'
            const mastered = med.topics.filter((t: any) => t.status === 'mastered').map((t: any) => t.specialty).join('، ') || 'ندارد'
            return `یک کیس بالینی عملی در سطح پزشک عمومی درباره یکی از این حوزه‌ها بنویس: ${list}.
مباحثی که قبلاً تسلط یافته‌اند و نباید تکرار شوند: ${mastered}.
ساختار دقیق شامل: ۱) سناریوی بیمار، ۲) تشخیص‌های افتراقی، ۳) علائم هشدار (Red Flags)، ۴) الگوریتم تشخیصی و اصول درمان/داروها (بدون ذکر شماره گایدلاین جعلی؛ در صورت عدم اطمینان صریح بگو به منبع معتبر مراجعه شود)، ۵) جدول خلاصه کاربردی، ۶) یک سؤال چهارگزینه‌ای (MCQ) با پاسخ تحلیلی.`
          }}
        />
      </Card>

      <Card title="حوزه‌های اولویت بالینی (تاریخچهٔ یادگیری)">
        {med.topics.map((t: any) => (
          <div className="item" key={t.id}>
            <div className="grow">
              <b>{t.specialty}</b>
              {t.lastReviewed && <small>آخرین مرور: {fmtJ(t.lastReviewed)}</small>}
            </div>
            <Chips
              opts={[
                ['queued', 'در صف'],
                ['studying', 'در حال یادگیری'],
                ['mastered', 'تسلط ✓'],
              ]}
              val={t.status}
              on={(v: string) => {
                up(d => {
                  const x = d.roya.medical.topics.find((q: any) => q.id === t.id)
                  x.status = v
                  x.lastReviewed = todayIso()
                })
                if (v === 'mastered') {
                  sfx.up()
                  gain(12, 2)
                } else sfx.tap()
              }}
            />
          </div>
        ))}
      </Card>

      <Card title="دفترچهٔ خطاهای بالینی (Error Notebook & Spaced Repetition)">
        <input
          className="inp"
          placeholder="مبحث یا کیس (مثلاً مسمومیت استامینوفن / ECG)"
          value={errForm.topic}
          onChange={e => setErrForm({ ...errForm, topic: e.target.value })}
        />
        <input
          className="inp"
          placeholder="نکته یا خطای رخ‌داده چه بود؟"
          value={errForm.mistake}
          onChange={e => setErrForm({ ...errForm, mistake: e.target.value })}
        />
        <div className="row">
          <input
            className="inp grow"
            placeholder="قانون طلایی / یادگیری کلیدی برای دفعهٔ بعد…"
            value={errForm.takeaway}
            onChange={e => setErrForm({ ...errForm, takeaway: e.target.value })}
            onKeyDown={e => e.key === 'Enter' && addError()}
          />
          <button type="button" className="btn" onClick={addError}>
            ثبت خطا
          </button>
        </div>
        {med.errors.length === 0 ? (
          <Empty t="هنوز خطایی در دفترچه ثبت نشده؛ هر نکتهٔ مهم کشیک یا تست را اینجا ثبت کن تا مرور شود." />
        ) : (
          med.errors.map((er: any) => (
            <div className="item" key={er.id}>
              <div className="grow">
                <b>{er.topic}</b>
                <small>{er.mistake}</small>
                {er.takeaway && <small className="pos">✓ نکتهٔ کلیدی: {er.takeaway}</small>}
                <small className="num">
                  {fmtJ(er.date)} · تعداد مرور: {fa(er.reviewed)}
                </small>
              </div>
              <button
                type="button"
                className="btn sm ghost"
                onClick={e => {
                  up(d => {
                    const x = d.roya.medical.errors.find((q: any) => q.id === er.id)
                    x.reviewed = (x.reviewed || 0) + 1
                  })
                  burst(e.clientX, e.clientY, '#7fd6ff', 10)
                  sfx.done()
                  gain(5)
                }}
              >
                + مرور
              </button>
              <button
                type="button"
                className="x"
                onClick={() =>
                  up(d => {
                    d.roya.medical.errors = d.roya.medical.errors.filter((q: any) => q.id !== er.id)
                  })
                }
              >
                ✕
              </button>
            </div>
          ))
        )}
      </Card>
    </>
  )
}

export function MigrationPhD() {
  const [s, up] = useLunar()
  const mig = s.roya.migration
  const [appF, setAppF] = useState({ university: '', country: '', supervisor: '', program: 'Biomedical Sciences PhD', funding: 'Full Scholarship', deadline: '', notes: '' })

  const addApp = () => {
    if (!appF.university.trim()) return
    up(d => {
      d.roya.migration.applications.unshift({
        id: Date.now(),
        ...appF,
        university: appF.university.trim(),
        status: 'researching',
      })
    })
    setAppF({ university: '', country: '', supervisor: '', program: 'Biomedical Sciences PhD', funding: 'Full Scholarship', deadline: '', notes: '' })
    sfx.done()
    gain(10, 2)
  }

  return (
    <>
      <Card title={`هدف اصلی تا ${fa(mig.targetYear)}`} right={<StatusTag status={mig.primaryStatus} />}>
        <p style={{ margin: '0 0 8px' }}>
          <b>{mig.primaryGoal}</b> (شهریه + هزینه زندگی + بودجهٔ پژوهش)
        </p>
        <small>محورهای پژوهشی: سلول‌های بنیادی، پزشکی بازساختی، مهندسی بافت، بازسازی و جوان‌سازی پوست، سرطان پوست و هوش مصنوعی پزشکی.</small>
        <div style={{ marginTop: 10 }}>
          {mig.routes.map((r: any) => (
            <div className="item" key={r.id}>
              <div className="grow">
                <div className="row" style={{ gap: 6 }}>
                  <b>{r.title}</b>
                  <StatusTag status={r.status} />
                </div>
                <small>{r.notes}</small>
              </div>
              <select
                className="inp sm"
                style={{ width: 132 }}
                value={r.status}
                onChange={e =>
                  up(d => {
                    d.roya.migration.routes.find((q: any) => q.id === r.id).status = e.target.value
                  })
                }
              >
                {STATUS_OPTS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </Card>

      <Card title="نمرات زبان آکادمیک و پزشکی">
        <small style={{ display: 'block', marginBottom: 6 }}>سطح فعلی: {mig.englishScores.currentLevel}</small>
        <div className="grid2">
          <label>
            IELTS Academic (هدف: {mig.englishScores.ieltsTarget})
            <input
              className="inp num"
              placeholder="نمره ماک یا رسمی فعلی"
              value={mig.englishScores.ieltsCurrent}
              onChange={e =>
                up(d => {
                  d.roya.migration.englishScores.ieltsCurrent = e.target.value
                })
              }
            />
          </label>
          <label>
            OET Medicine (هدف: {mig.englishScores.oetTarget})
            <input
              className="inp num"
              placeholder="وضعیت فعلی"
              value={mig.englishScores.oetCurrent}
              onChange={e =>
                up(d => {
                  d.roya.migration.englishScores.oetCurrent = e.target.value
                })
              }
            />
          </label>
        </div>
      </Card>

      <Card title="چک‌لیست مدارک اپلای و CV">
        {mig.docs.map((doc: any) => (
          <div className={'item' + (doc.done ? ' done' : '')} key={doc.id}>
            <button
              type="button"
              className="tick"
              onClick={e => {
                up(d => {
                  const x = d.roya.migration.docs.find((q: any) => q.id === doc.id)
                  x.done = !x.done
                })
                if (!doc.done) {
                  burst(e.clientX, e.clientY, '#8dffb8', 12)
                  sfx.done()
                  gain(10, 2)
                }
              }}
            >
              {doc.done ? '✓' : ''}
            </button>
            <span className="grow">{doc.title}</span>
          </div>
        ))}
        <AiBtn
          compact
          label="طراحی ایمیل سرد (Cold Email) به سوپروایزر PhD"
          title="پیش‌نویس ایمیل به استاد"
          build={() =>
            `یک پیش‌نویس ایمیل حرفه‌ای و کوتاه به انگلیسی برای مکاتبه رویا (پزشک عمومی ایرانی با معدل ۱۶.۰۹/۲۰ و پایان‌نامه سرطان پوست به انگلیسی با داده‌های SPSS) با استاد در حوزه بازسازی پوست / سرطان پوست / Medical AI بنویس، به‌همراه ترجمه کوتاه نکات برای شخصی‌سازی هر دانشگاه.`
          }
        />
      </Card>

      <Card title="ردیاب دانشگاه‌ها، سوپروایزرها و بورسیه‌ها">
        <div className="grid2">
          <input className="inp" placeholder="نام دانشگاه / مرکز" value={appF.university} onChange={e => setAppF({ ...appF, university: e.target.value })} />
          <input className="inp" placeholder="کشور (مثلاً سوئیس / کانادا)" value={appF.country} onChange={e => setAppF({ ...appF, country: e.target.value })} />
          <input className="inp" placeholder="نام سوپروایزر (PI)" value={appF.supervisor} onChange={e => setAppF({ ...appF, supervisor: e.target.value })} />
          <input className="inp" placeholder="نوع فاند / اسکالرشیپ" value={appF.funding} onChange={e => setAppF({ ...appF, funding: e.target.value })} />
        </div>
        <div className="row">
          <input className="inp" type="date" value={appF.deadline} onChange={e => setAppF({ ...appF, deadline: e.target.value })} />
          <button type="button" className="btn" onClick={addApp}>
            + افزودن پوزیشن
          </button>
        </div>
        {mig.applications.length === 0 ? (
          <Empty t="هنوز دانشگاه یا سوپروایزری ثبت نشده." />
        ) : (
          mig.applications.map((a: any) => (
            <div className="item" key={a.id}>
              <div className="grow">
                <b>
                  {a.university} {a.country ? `(${a.country})` : ''}
                </b>
                <small>
                  {a.supervisor ? `استاد: ${a.supervisor} · ` : ''}
                  {a.funding} {a.deadline ? `· ددلاین: ${fmtJ(a.deadline)}` : ''}
                </small>
              </div>
              <select
                className="inp sm"
                style={{ width: 120 }}
                value={a.status}
                onChange={e =>
                  up(d => {
                    d.roya.migration.applications.find((q: any) => q.id === a.id).status = e.target.value
                  })
                }
              >
                <option value="researching">بررسی</option>
                <option value="contacted">ایمیل زده شد</option>
                <option value="preparing">آماده‌سازی</option>
                <option value="submitted">ارسال‌شده</option>
                <option value="paused">متوقف</option>
              </select>
              <button
                type="button"
                className="x"
                onClick={() =>
                  up(d => {
                    d.roya.migration.applications = d.roya.migration.applications.filter((q: any) => q.id !== a.id)
                  })
                }
              >
                ✕
              </button>
            </div>
          ))
        )}
      </Card>
    </>
  )
}

export function ResearchLab() {
  const [s, up] = useLunar()
  const res = s.roya.research
  const [pf, setPf] = useState({ title: '', year: '', topic: '' })

  const addPaper = () => {
    if (!pf.title.trim()) return
    up(d => {
      d.roya.research.papers.unshift({ id: Date.now(), title: pf.title.trim(), year: pf.year, topic: pf.topic, summary: '', status: 'to_read' })
    })
    setPf({ title: '', year: '', topic: '' })
    sfx.tap()
  }

  return (
    <>
      <Card title={res.thesis.title} right={<StatusTag status="current" />}>
        <p className="tip">{res.thesis.ruleNote}</p>
        <h4>دارایی‌های آمادهٔ پایان‌نامه</h4>
        {res.thesis.assets.map((a: any) => (
          <div className={'item' + (a.ready ? ' done' : '')} key={a.id}>
            <button
              type="button"
              className="tick"
              onClick={() =>
                up(d => {
                  const x = d.roya.research.thesis.assets.find((q: any) => q.id === a.id)
                  x.ready = !x.ready
                })
              }
            >
              {a.ready ? '✓' : ''}
            </button>
            <span className="grow">{a.title}</span>
          </div>
        ))}
        <h4>مراحل استخراج مقاله از پایان‌نامه</h4>
        {res.thesis.milestones.map((m: any) => (
          <div className={'item' + (m.done ? ' done' : '')} key={m.id}>
            <button
              type="button"
              className="tick"
              onClick={e => {
                up(d => {
                  const x = d.roya.research.thesis.milestones.find((q: any) => q.id === m.id)
                  x.done = !x.done
                })
                if (!m.done) {
                  burst(e.clientX, e.clientY, '#a5b4fc', 14)
                  sfx.up()
                  gain(15, 3)
                }
              }}
            >
              {m.done ? '✓' : ''}
            </button>
            <span className="grow">{m.title}</span>
          </div>
        ))}
        <AiBtn
          compact
          label="راهنمای تبدیل پایان‌نامه سرطان پوست به مقاله"
          title="نقشهٔ استخراج مقاله"
          build={() =>
            `کاربر پایان‌نامه سرطان پوست به زبان انگلیسی، جداول SPSS و کد اخلاق دارد و می‌خواهد قبل از شروع مقاله جدید، حداکثر ارزش پژوهشی را از آن استخراج کند. یک چک‌لیست ۵ مرحله‌ای عملی از پالایش SPSS تا نگارش IMRaD و آماده‌سازی سابمیت بده (بدون ذکر اسم ژورنال یا ایمپکت‌فکتور نامطمئن).`
          }
        />
      </Card>

      <Card title="ایدهٔ پژوهشی ثبت‌شده" right={<StatusTag status={res.scopingIdea.status} />}>
        <b dir="ltr" style={{ display: 'block', textAlign: 'left', marginBottom: 6 }}>
          {res.scopingIdea.title}
        </b>
        <small style={{ display: 'block', marginBottom: 8 }}>{res.scopingIdea.notes}</small>
        <select
          className="inp sm"
          value={res.scopingIdea.status}
          onChange={e =>
            up(d => {
              d.roya.research.scopingIdea.status = e.target.value
            })
          }
        >
          {STATUS_OPTS.map(([v, l]) => (
            <option key={v} value={v}>
              وضعیت: {l}
            </option>
          ))}
        </select>
      </Card>

      <Card title="مهارت‌های پژوهشی">
        {res.skills.map((sk: any) => (
          <div key={sk.id} style={{ marginBottom: 10 }}>
            <div className="row between">
              <span>{sk.title}</span>
              <small className="num gold">{fa(sk.pct)}٪</small>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={sk.pct}
              style={{ width: '100%' }}
              onChange={e =>
                up(d => {
                  d.roya.research.skills.find((q: any) => q.id === sk.id).pct = +e.target.value
                })
              }
            />
          </div>
        ))}
      </Card>

      <Card title="پایگاه مقالات و مطالعهٔ علمی">
        <div className="row">
          <input className="inp grow" placeholder="عنوان مقاله / DOI" value={pf.title} onChange={e => setPf({ ...pf, title: e.target.value })} />
          <input className="inp num" style={{ width: 76 }} placeholder="سال" value={pf.year} onChange={e => setPf({ ...pf, year: e.target.value })} />
          <button type="button" className="btn sm" onClick={addPaper}>
            +
          </button>
        </div>
        {res.papers.length === 0 ? (
          <Empty t="مقالاتی که در PubMed پیدا می‌کنی اینجا ذخیره کن." />
        ) : (
          res.papers.map((p: any) => (
            <div className="item" key={p.id}>
              <div className="grow">
                <b>{p.title}</b>
                <small>{p.year || '—'}</small>
              </div>
              <select
                className="inp sm"
                style={{ width: 112 }}
                value={p.status}
                onChange={e =>
                  up(d => {
                    d.roya.research.papers.find((q: any) => q.id === p.id).status = e.target.value
                  })
                }
              >
                <option value="to_read">برای مطالعه</option>
                <option value="reading">در حال خواندن</option>
                <option value="summarized">خلاصه‌شده ✓</option>
              </select>
              <button
                type="button"
                className="x"
                onClick={() =>
                  up(d => {
                    d.roya.research.papers = d.roya.research.papers.filter((q: any) => q.id !== p.id)
                  })
                }
              >
                ✕
              </button>
            </div>
          ))
        )}
      </Card>
    </>
  )
}
