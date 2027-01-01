import { useState, useRef, useEffect } from 'react'
import { BookOpen, Film, Tv, Search, Plus } from 'lucide-react'
import { useLunar, gain, level, titleOf, frameFor, downloadBackup, restoreFile, usageBytes, backupJson, replace as replaceState, resetAll, quota } from './store'
import { Card, Empty, Chips, shrink } from './ui'
import { fa, en, todayIso, addDays, fmtJ, money, isoToJ, parseIso, JMONTHS } from './jalali'
import { sfx, confetti, burst } from './fx'
import { Ring } from './art'
import { Quests } from './Quests'
import { hashPin } from './Lock'
import { aiAssistant, askJson } from './ai'
import { AiBtn } from './AiText'
import { Lookup, CoverImg } from './Lookup'
import { addBookToLibraryAndShelf, normalizeFaText, removeBookEverywhere, syncBookReadingProgress } from './libraryHelpers'
import { setNoise, noiseKind, setNoiseVol } from './noise'
import { parseAssistant } from './parse'
import { extractShoppingFromMeals, smartLibraryInsights } from './smart'
import { TRACKS, playSynth, playRadio, toggleMusic, pauseMusic, toggleMinMusic, closeMusic, setMusicVolume, setSleepTimer, useMusic, musicState } from './music'
import { CloudAccountCard } from './CloudAccountCard'
export { Finance } from './FinanceSection'

export function Library() {
  const [s, up] = useLunar()
  const [tab, setTab] = useState('books')
  const [f, setF] = useState<any>({ title: '', author: '', pages: '', genre: '', cover: '', kind: 'movie' })
  const [shelfFilter, setShelfFilter] = useState('')
  const [showFilter, setShowFilter] = useState('')
  const lib = smartLibraryInsights(s)

  const normFilter = normalizeFaText(shelfFilter)
  const filteredBooks = (s.books || []).filter((b: any) =>
    !normFilter ||
    normalizeFaText(b.title).includes(normFilter) ||
    normalizeFaText(b.author).includes(normFilter) ||
    normalizeFaText(b.genre).includes(normFilter)
  )

  const normShowFilter = normalizeFaText(showFilter)
  const filteredShows = (s.shows || []).filter((b: any) =>
    !normShowFilter ||
    normalizeFaText(b.title).includes(normShowFilter) ||
    normalizeFaText(b.genre).includes(normShowFilter)
  )

  return (
    <>
      <div className="lib-tab-row" role="tablist" aria-label="بخش‌های کتابخانه و تماشا">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'books'}
          className={'chip lib-tab-btn' + (tab === 'books' ? ' on' : '')}
          onClick={() => setTab('books')}
        >
          <BookOpen size={15} />
          <span>کتاب‌ها ({fa((s.books || []).length)})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'shows'}
          className={'chip lib-tab-btn' + (tab === 'shows' ? ' on' : '')}
          onClick={() => setTab('shows')}
        >
          <Film size={15} />
          <span>فیلم و سریال ({fa((s.shows || []).length)})</span>
        </button>
      </div>

      {tab === 'books' ? (
        <>
          <Card title="هدف سالانهٔ مطالعه">
            <div className="row">
              <Ring v={lib.done / (lib.goal || 1)} size={74} label={fa(lib.done)} color="#ffd978" />
              <div className="grow">
                <div className="row" style={{ gap: 6 }}>
                  <span>از</span>
                  <input
                    className="inp num"
                    style={{ width: 68 }}
                    inputMode="numeric"
                    value={fa(s.yearGoal)}
                    onChange={e => up(d => { d.yearGoal = Math.max(1, +en(e.target.value) || 12) })}
                  />
                  <span>کتاب</span>
                </div>
                <small className="num">
                  {lib.left === 0
                    ? 'به هدف سالانه رسیدی!'
                    : `برای رسیدن به هدف، روزی حدود ${fa(lib.dailyPages)} صفحه کافی است (${fa(lib.daysLeft)} روز مانده).`}
                </small>
              </div>
            </div>
            <AiBtn
              compact
              label="پیشنهاد کتاب بر اساس سلیقهٔ من"
              build={() => {
                const titles = (s.books || []).map((b: any) => `${b.title} (${b.author || ''})`).slice(0, 12).join('، ')
                return `کتاب‌های فعلی کاربر: ${titles || 'هنوز ثبت نشده'}. بر این اساس ۳ کتاب خواندنی با ذکر یک جمله دلیل معرفی کن.`
              }}
            />
          </Card>

          <Card title="افزودن کتاب تازه (همگام با قفسهٔ صفحهٔ خانه)">
            <input className="inp" placeholder="نام کتاب…" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} />
            <div className="row" style={{ marginTop: 6 }}>
              <input className="inp" placeholder="نویسنده" value={f.author} onChange={e => setF({ ...f, author: e.target.value })} />
              <input className="inp num" style={{ width: 98 }} placeholder="تعداد صفحه" inputMode="numeric" value={f.pages} onChange={e => setF({ ...f, pages: e.target.value })} />
            </div>
            <div className="row" style={{ marginTop: 6 }}>
              <input className="inp" placeholder="لینک تصویر جلد (اختیاری)" value={f.cover} onChange={e => setF({ ...f, cover: e.target.value })} />
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (!f.title.trim()) return
                  up(d => {
                    addBookToLibraryAndShelf(d, {
                      title: f.title.trim(),
                      author: f.author.trim(),
                      pages: +en(f.pages) || 0,
                      cover: f.cover.trim(),
                    })
                  })
                  sfx.done()
                  setF({ ...f, title: '', author: '', pages: '', cover: '' })
                }}
              >
                <Plus size={15} />
                <span>افزودن به قفسه</span>
              </button>
            </div>
          </Card>

          <Lookup key="book" kind="book" />

          {(s.books || []).length > 0 && (
            <div className="row" style={{ margin: '10px 0 8px', gap: 8 }}>
              <Search size={15} style={{ opacity: 0.7 }} />
              <input
                className="inp sm"
                placeholder="جست‌وجو در قفسهٔ من (نام کتاب یا نویسنده)…"
                value={shelfFilter}
                onChange={e => setShelfFilter(e.target.value)}
              />
            </div>
          )}

          <div className="shelf">
            {filteredBooks.map((b: any) => {
              const pct = b.pages > 0 ? Math.min(100, Math.round(((b.page || 0) / b.pages) * 100)) : 0
              return (
                <div className="bk" key={b.id}>
                  <CoverImg it={b} />
                  <div className="grow">
                    <b>{b.title}</b>
                    <small style={{ display: 'block' }}>{b.author || 'نویسنده ثبت نشده'}</small>
                    {b.summary && <small className="lookup-summary" style={{ marginBottom: 4 }}>{b.summary}</small>}
                    <Chips
                      opts={[['want', 'می‌خوانم'], ['reading', 'در حال'], ['done', 'تمام']]}
                      val={b.status}
                      on={v => {
                        up(d => {
                          const target = d.books.find((k: any) => k.id === b.id)
                          if (target) target.status = v
                          if (v === 'done' && b.pages > 0) {
                            syncBookReadingProgress(d, b.id, b.pages)
                          }
                        })
                        if (v === 'done') {
                          sfx.up()
                          gain(25, 10)
                        }
                      }}
                    />
                    {b.pages > 0 && (
                      <>
                        <div className="meter thin" style={{ margin: '4px 0' }}>
                          <i style={{ width: pct + '%' }} />
                        </div>
                        <div className="row">
                          <input
                            className="inp num"
                            style={{ width: 80 }}
                            inputMode="numeric"
                            value={b.page || ''}
                            placeholder="صفحه"
                            onChange={e =>
                              up(d => {
                                syncBookReadingProgress(d, b.id, Math.min(b.pages, +en(e.target.value) || 0))
                              })
                            }
                          />
                          <small className="num">از {fa(b.pages)} · {fa(pct)}٪</small>
                        </div>
                      </>
                    )}
                    <div className="row">
                      <button
                        type="button"
                        className="x"
                        onClick={() =>
                          up(d => {
                            const k = d.books.find((q: any) => q.id === b.id)
                            if (k) k.fav = !k.fav
                          })
                        }
                      >
                        {b.fav ? '💜' : '🤍'}
                      </button>
                      <button
                        type="button"
                        className="x"
                        onClick={() =>
                          up(d => {
                            removeBookEverywhere(d, b.id)
                          })
                        }
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {(s.books || []).length === 0 ? (
            <Empty t="قفسه هنوز خالی است." />
          ) : filteredBooks.length === 0 ? (
            <Empty t="کتابی با این عنوان یا نویسنده در قفسه پیدا نشد." />
          ) : null}
        </>
      ) : (
        <>
          <Card title="پیشنهاد فیلم و سریال هوشمند">
            <AiBtn
              compact
              label="پیشنهاد فیلم و سریال بر اساس سلیقهٔ من"
              build={() => {
                const titles = (s.shows || []).map((x: any) => `${x.title} (${x.genre || ''})`).slice(0, 12).join('، ')
                return `لیست فیلم و سریال‌های فعلی کاربر: ${titles || 'هنوز ثبت نشده'}. بر این اساس ۴ فیلم یا سریال خوش‌ساخت (با نام فارسی و انگلیسی، ژانر و یک جمله توضیح) پیشنهاد بده.`
              }}
            />
          </Card>

          <Card title="افزودن فیلم یا سریال">
            <Chips
              opts={[['movie', '🎬 فیلم سینمایی'], ['series', '📺 سریال']]}
              val={f.kind || 'movie'}
              on={v => setF({ ...f, kind: v })}
            />
            <input className="inp" style={{ marginTop: 6 }} placeholder="عنوان فیلم یا سریال…" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} />
            <div className="row" style={{ marginTop: 6 }}>
              <input className="inp" placeholder="ژانر یا کارگردان" value={f.genre} onChange={e => setF({ ...f, genre: e.target.value })} />
              <input
                className="inp num"
                style={{ width: 96 }}
                placeholder={f.kind === 'series' ? 'تعداد قسمت' : 'قسمت (۱)'}
                inputMode="numeric"
                value={f.pages}
                onChange={e => setF({ ...f, pages: e.target.value })}
              />
            </div>
            <div className="row" style={{ marginTop: 6 }}>
              <input className="inp" placeholder="لینک پوستر (اختیاری)" value={f.cover} onChange={e => setF({ ...f, cover: e.target.value })} />
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (!f.title.trim()) return
                  up(d => {
                    d.shows.unshift({
                      id: Date.now(),
                      title: f.title.trim(),
                      genre: f.genre.trim(),
                      eps: +en(f.pages) || 1,
                      seen: 0,
                      kind: f.kind || 'movie',
                      cover: f.cover.trim(),
                    })
                  })
                  sfx.done()
                  setF({ ...f, title: '', pages: '', genre: '', cover: '' })
                }}
              >
                <Plus size={15} />
                <span>افزودن</span>
              </button>
            </div>
          </Card>

          <Lookup key="show" kind="show" />

          {(s.shows || []).length > 0 && (
            <div className="row" style={{ margin: '10px 0 8px', gap: 8 }}>
              <Search size={15} style={{ opacity: 0.7 }} />
              <input
                className="inp sm"
                placeholder="جست‌وجو در لیست تماشا (نام یا ژانر)…"
                value={showFilter}
                onChange={e => setShowFilter(e.target.value)}
              />
            </div>
          )}

          <div className="shelf">
            {filteredShows.map((b: any) => (
              <div className="bk" key={b.id}>
                <CoverImg it={b} kind="show" w={86} h={124} />
                <div className="grow">
                  <div className="row" style={{ gap: 6 }}>
                    <b>{b.title}</b>
                    <span className="lookup-kind-pill">
                      {b.kind === 'series' || (b.eps || 1) > 1 ? <Tv size={11} /> : <Film size={11} />}
                      <span>{b.kind === 'series' || (b.eps || 1) > 1 ? 'سریال' : 'فیلم'}</span>
                    </span>
                  </div>
                  <small className="num" style={{ display: 'block' }}>
                    {b.genre || 'بدون ژانر'}
                    {b.year ? ` · ${fa(b.year)}` : ''} · {fa(b.seen)}/{fa(b.eps)} قسمت
                  </small>
                  {b.summary && <small className="lookup-summary">{b.summary}</small>}
                  <div className="meter thin" style={{ margin: '6px 0' }}>
                    <i style={{ width: Math.min(100, (b.seen / Math.max(1, b.eps)) * 100) + '%' }} />
                  </div>
                  <div className="row">
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => {
                        up(d => {
                          const k = d.shows.find((q: any) => q.id === b.id)
                          if (k) k.seen = Math.min(k.eps, k.seen + 1)
                        })
                        sfx.tap()
                      }}
                    >
                      + قسمت
                    </button>
                    <button type="button" className="x" onClick={() => up(d => { d.shows = d.shows.filter((q: any) => q.id !== b.id) })}>حذف</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {(s.shows || []).length === 0 ? (
            <Empty t="هنوز چیزی برای تماشا نیست." />
          ) : filteredShows.length === 0 ? (
            <Empty t="فیلم یا سریالی با این عبارت در لیست شما نیست." />
          ) : null}
        </>
      )}
    </>
  )
}

export function Beauty() {
  const [s, up] = useLunar()
  const today = todayIso()
  const [btab, setBtab] = useState<'skin' | 'hair' | 'shelf'>('skin')
  const [part, setPart] = useState('am')
  const [np, setNp] = useState({ name: '', exp: '' })
  const [ri, setRi] = useState('')
  const [editId, setEditId] = useState<number | null>(null)
  const [mask, setMask] = useState(0)
  const [anim, setAnim] = useState('')
  const gal = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (mask <= 0) return
    const id = setTimeout(() => setMask(m => m - 1), 1000)
    return () => clearTimeout(id)
  }, [mask])

  const water = s.water[today] || 0
  const sleep = s.health[today]?.sleep || 0
  const ownedNames = (s.products || []).map((p: any) => p.name).join('، ')
  const hair = s.roya.haircare
  const skinNote =
    s.skin[today] && (water < 4 || (sleep > 0 && sleep < 6))
      ? 'امروز آب یا خوابت کمتر بوده؛ مرطوب‌کننده ترمیمی Medicube PDRN و هیالورونیک اسید اولویت دارند.'
      : s.skin[today]
      ? 'پوست چرب و مستعد کومدون/PIH به تداوم ملایم و عدم تداخل اکتیوها نیاز دارد.'
      : ''

  return (
    <>
      <Chips
        opts={[
          ['skin', '🪞 پوست رویا'],
          ['hair', '💇‍♀️ مو و ترمیم'],
          ['shelf', '🧴 کیف محصولات و ماسک'],
        ]}
        val={btab}
        on={setBtab}
      />
      {btab === 'skin' && (
        <>
          <Card title="آینهٔ هوشمند پوست رویا">
            <div className="mirror">
              <span className="candle">🕯️</span>
              <span className="dust" />
              <div style={{ fontSize: 48 }}>🪞</div>
            </div>
            <small style={{ display: 'block', marginTop: 6 }}>
              تمرکز فعلی: کنترل چربی و جوش فک/گونه + کاهش لک (PIH) با محصولات موجود و موجود در ایران.
            </small>
            <Chips opts={['متعادل ✨', 'چرب', 'کومدون/جوش فک', 'حساس/قرمز', 'لک و PIH']} val={s.skin[today]} on={v => up(d => { d.skin[today] = v })} />
            {skinNote && <p className="tip">{skinNote}</p>}
            <AiBtn
              compact
              label="پیشنهاد روتین امشب فقط با محصولات خودم"
              title="روتین اختصاصی رویا"
              build={() =>
                `وضعیت پوست امروز رویا: ${s.skin[today] || 'پوست چرب مستعد جوش/کومدون فک و PIH'}، آب امروز: ${water} لیوان، خواب: ${sleep || 'ثبت نشده'} ساعت.
محصولات موجود در کیف رویا: ${ownedNames}.
قانون قطعی: فقط با همین محصولات موجود برنامه‌ریزی کن (بدون تداخل رتینول/آداپالن/گلایکولیک/اسپری سالیسیلیک در یک شب)، محصولات تکراری نگو و هرگز برند The Ordinary را پیشنهاد نده.`
              }
            />
          </Card>
          <Card title="روتین صبح و شب">
            <Chips opts={[['am', '☀️ صبح'], ['pm', '🌙 شب']]} val={part} on={setPart} />
            {s.routine[part].map((r: string) => {
              const k = today + part + r
              const on = s.routineDone[k]
              const kind = r.includes('قرص') ? 'pill' : r.includes('سرم') || r.includes('💧') ? 'drop' : ''
              return (
                <div className={'item' + (on ? ' done' : '')} key={r}>
                  <button
                    className={'tick ' + kind + (anim === k ? ' pop' : '')}
                    onClick={e => {
                      up(d => {
                        d.routineDone[k] = !d.routineDone[k]
                      })
                      if (!on) {
                        setAnim(k)
                        setTimeout(() => setAnim(''), 700)
                        sfx.done()
                        burst(e.clientX, e.clientY, '#ffd1f0')
                        gain(4)
                      }
                    }}
                  >
                    {on ? (kind === 'pill' ? '◖◗' : kind === 'drop' ? '💧' : '✓') : ''}
                  </button>
                  <span className="grow">{r}</span>
                  <button className="x" onClick={() => up(d => { d.routine[part] = d.routine[part].filter((q: string) => q !== r) })}>✕</button>
                </div>
              )
            })}
            <div className="row" style={{ marginTop: 6 }}>
              <input className="inp" placeholder="مرحلهٔ تازه" value={ri} onChange={e => setRi(e.target.value)} />
              <button
                className="btn sm"
                onClick={() => {
                  if (!ri.trim()) return
                  up(d => {
                    d.routine[part].push(ri.trim())
                  })
                  setRi('')
                }}
              >
                +
              </button>
            </div>
          </Card>
        </>
      )}

      {btab === 'hair' && (
        <Card title="مراقبت و ترمیم موی بلند دکلره‌شده">
          <p className="tip">{hair.profileNote}</p>
          {hair.steps.map((st: string) => {
            const k = today + ':' + st
            const on = !!hair.doneToday?.[k]
            return (
              <div className={'item' + (on ? ' done' : '')} key={st}>
                <button
                  type="button"
                  className="tick"
                  onClick={e => {
                    up(d => {
                      d.roya.haircare.doneToday = d.roya.haircare.doneToday || {}
                      d.roya.haircare.doneToday[k] = !d.roya.haircare.doneToday[k]
                    })
                    if (!on) {
                      sfx.done()
                      burst(e.clientX, e.clientY, '#ff9ad5')
                      gain(4)
                    }
                  }}
                >
                  {on ? '✓' : ''}
                </button>
                <span className="grow">{st}</span>
              </div>
            )
          })}
          <AiBtn
            compact
            label="راهنمای ملایم حفظ ساقه موی دکلره + اسکالپ چرب"
            title="نکات مراقبت مو"
            build={() =>
              `برای موی بلند دکلره‌شده با کف سر چرب و ساقه شکننده/آسیب‌دیده، ۳ نکته ساده شست‌وشو و ترمیم بدون آسیب مکانیکی بنویس (با توجه به دسترسی محصولات در ایران و بدون برند The Ordinary).`
            }
          />
        </Card>
      )}

      {btab === 'shelf' && (
        <>
          <Card title="تایمر ماسک و ریکاوری">
            <div className="center">
              <Ring v={mask ? mask / 600 : 0} size={110} color="#ff9ad5" label={`${fa(Math.floor(mask / 60))}:${fa(String(mask % 60).padStart(2, '0'))}`} />
              <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
                <button className="btn sm" onClick={() => setMask(600)}>۱۰ دقیقه</button>
                <button className="btn sm ghost" onClick={() => setMask(900)}>۱۵ دقیقه</button>
                {mask > 0 && <button className="btn sm ghost" onClick={() => setMask(0)}>توقف</button>}
              </div>
            </div>
          </Card>
          <Card title="محصولات فعلی رویا و تاریخ انقضا">
            <small style={{ display: 'block', marginBottom: 6 }}>لیست محصولات موجود در خانه تا پیشنهاد تکراری نگیری.</small>
            <div className="row">
              <input className="inp" placeholder="نام محصول" value={np.name} onChange={e => setNp({ ...np, name: e.target.value })} />
              <input className="inp" type="date" value={np.exp} onChange={e => setNp({ ...np, exp: e.target.value })} />
              <button
                className="btn sm"
                onClick={() => {
                  if (!np.name.trim()) return
                  up(d => {
                    d.products.push({ id: Date.now(), name: np.name.trim(), exp: np.exp })
                  })
                  setNp({ name: '', exp: '' })
                }}
              >
                +
              </button>
            </div>
            {s.products.map((p: any) => {
              const days = p.exp ? Math.ceil((parseIso(p.exp).getTime() - Date.now()) / 864e5) : null
              return (
                <div className="item" key={p.id}>
                  <div className="grow">
                    <b>{p.name}</b>
                    {p.note && <small>{p.note}</small>}
                    <small className={days !== null && days < 30 ? 'warn' : ''}>
                      {days === null ? 'بدون تاریخ انقضا' : days < 0 ? 'منقضی شده' : fa(days) + ' روز تا انقضا'}
                    </small>
                    {editId === p.id && (
                      <input
                        className="inp sm"
                        type="date"
                        value={p.exp || ''}
                        onChange={e => {
                          up(d => {
                            d.products.find((k: any) => k.id === p.id).exp = e.target.value
                          })
                          setEditId(null)
                        }}
                      />
                    )}
                  </div>
                  <button className="btn sm ghost" onClick={() => up(d => { d.shop.push({ id: Date.now(), t: p.name, done: false }) })} title="افزودن به خرید">🛒</button>
                  <button className="btn sm ghost" onClick={() => setEditId(editId === p.id ? null : p.id)}>تمدید</button>
                  <button className="x" onClick={() => up(d => { d.products = d.products.filter((k: any) => k.id !== p.id) })}>✕</button>
                </div>
              )
            })}
          </Card>
          <Card title="گالری الهام" right={<button className="btn sm" onClick={() => gal.current?.click()}>+ عکس</button>}>
            <input
              ref={gal}
              type="file"
              accept="image/*"
              hidden
              onChange={async e => {
                const f = e.target.files?.[0]
                if (f) {
                  try {
                    const u = await shrink(f, 360)
                    up(d => {
                      d.gallery.push({ id: Date.now(), u })
                    })
                  } catch {}
                }
                e.target.value = ''
              }}
            />
            <div className="gal">
              {s.gallery.map((g: any) => (
                <div key={g.id}>
                  <img src={g.u} alt="تصویر الهام" />
                  <button className="x" onClick={() => up(d => { d.gallery = d.gallery.filter((k: any) => k.id !== g.id) })}>✕</button>
                </div>
              ))}
            </div>
            {s.gallery.length === 0 && <Empty t="چند تصویر الهام‌بخش اضافه کن." />}
          </Card>
        </>
      )}
    </>
  )
}

const MEALS = ['صبحانه', 'ناهار', 'شام']
const WD = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']

export function Lists() {
  const [s, up] = useLunar()
  const [t, setT] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const extracted = extractShoppingFromMeals(s.meals, s.shop)

  const genMeals = async () => {
    setBusy(true)
    setMsg('')
    try {
      const j = await askJson<{ plan?: Record<string, string> }>(
        `یک برنامهٔ غذایی ایرانی واقعی، سالم و متعادل (با تمرکز بر تناسب اندام، مناسب برای پخت ناهار دو نفره حدود ۹ صبح، با مصرف کمتر ماهی و تن) برای ۳ روز اول هفته (شنبه، یکشنبه، دوشنبه) پیشنهاد بده. قالب JSON: {"plan":{"شنبهصبحانه":"","شنبهناهار":"","شنبهشام":"","یکشنبهصبحانه":"","یکشنبهناهار":"","یکشنبهشام":"","دوشنبهصبحانه":"","دوشنبهناهار":"","دوشنبهشام":""}}`
      )
      if (j?.plan) {
        up(d => {
          Object.entries(j.plan!).forEach(([k, v]) => {
            if (v) d.meals[k] = String(v).slice(0, 60)
          })
        })
        sfx.up()
        setMsg('پیشنهاد سه‌روزه اضافه شد.')
      }
    } catch (e: any) {
      setMsg(e?.message || 'خطا در تولید برنامه غذایی')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Card title="لیست خرید هوشمند">
        <div className="row">
          <input
            className="inp"
            placeholder="مورد تازه…"
            value={t}
            onChange={e => setT(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && t.trim()) {
                up(d => {
                  d.shop.push({ id: Date.now(), t: t.trim(), done: false })
                })
                setT('')
              }
            }}
          />
          <button
            className="btn"
            onClick={() => {
              if (t.trim()) {
                up(d => {
                  d.shop.push({ id: Date.now(), t: t.trim(), done: false })
                })
                setT('')
              }
            }}
          >
            +
          </button>
        </div>
        {extracted.length > 0 && (
          <button
            className="btn sm ghost"
            style={{ marginTop: 8 }}
            onClick={() => {
              up(d => {
                extracted.forEach((x, i) => d.shop.push({ id: Date.now() + i, t: x, done: false }))
              })
              sfx.tap()
            }}
          >
            استخراج {fa(extracted.length)} مورد از برنامهٔ غذایی
          </button>
        )}
        {s.shop.map((x: any) => (
          <div key={x.id} className={'item' + (x.done ? ' done' : '')}>
            <button
              className="tick"
              onClick={() => {
                up(d => {
                  const k = d.shop.find((q: any) => q.id === x.id)
                  k.done = !k.done
                })
                sfx.tap()
              }}
            >
              {x.done ? '✓' : ''}
            </button>
            <span className="grow">{x.t}</span>
            <button className="x" onClick={() => up(d => { d.shop = d.shop.filter((q: any) => q.id !== x.id) })}>✕</button>
          </div>
        ))}
        {s.shop.some((x: any) => x.done) && (
          <button className="btn sm ghost" style={{ marginTop: 8 }} onClick={() => up(d => { d.shop = d.shop.filter((q: any) => !q.done) })}>
            پاک‌کردن خریده‌شده‌ها
          </button>
        )}
      </Card>
      <Card
        title="برنامهٔ غذایی هفته"
        right={
          <button className="btn sm aibtn" disabled={busy} onClick={genMeals}>
            {busy ? '…' : '✦ پیشنهاد هوشمند'}
          </button>
        }
      >
        {msg && <small style={{ display: 'block', marginBottom: 6 }}>{msg}</small>}
        {WD.map(d => (
          <div key={d} className="meal">
            <b>{d}</b>
            {MEALS.map(m => (
              <input key={m} className="inp sm" placeholder={m} value={s.meals[d + m] || ''} onChange={e => up(x => { x.meals[d + m] = e.target.value })} />
            ))}
          </div>
        ))}
      </Card>
    </>
  )
}

const QUICK_PROMPTS = [
  'برنامهٔ متعادل امروز رو بچین',
  'یک کیس بالینی اورژانس و MCQ بده',
  'پیشنهاد ناهار ۹ صبح ایرانی دو نفره',
  'وضعیت هدف PhD 2028 و پروژه ۱۸۰ من چیه؟',
]

export function Assistant() {
  const [s, up] = useLunar()
  const [t, setT] = useState('')
  const [voiceMsg, setVoiceMsg] = useState('')
  const [msgs, setMsgs] = useState<any[]>([
    { me: false, text: 'سلام رویا جان 🌙 من ماه هستم؛ با پروفایل کامل پزشکی، پژوهش، مهاجرت ۲۰۲۸، زیبایی، زبان، سلامت و پروژهٔ ۱۸۰ همراهتم. چه کمکی ازم برمیاد؟' },
  ])
  const [listen, setListen] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const snaps = useRef<Record<number, string>>({})

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs])

  const send = async (raw: string) => {
    if (!raw.trim()) return
    const r = parseAssistant(raw, s)
    setT('')
    const id = Date.now()
    if (r.apply || !r.text.startsWith('هنوز')) {
      setMsgs(m => [...m, { me: true, text: raw }, { me: false, text: r.text, apply: r.apply, id }])
      return
    }
    setMsgs(m => [...m, { me: true, text: raw }, { me: false, text: 'در حال فکر کردن…', id, thinking: true }])
    try {
      const history = msgs.slice(-6).map(x => ({ role: x.me ? 'user' : 'model', text: x.text }))
      const o = await aiAssistant(raw, s, history)
      setMsgs(m => m.map(q => (q.id === id ? { ...q, text: o.reply, apply: o.apply, thinking: false } : q)))
    } catch (e: any) {
      setMsgs(m =>
        m.map(q =>
          q.id === id
            ? {
                ...q,
                text: `ارتباط با هوش مصنوعی برقرار نشد: ${e?.message || 'خطا'}. دستورهای سریع آفلاین مثل «۲ لیوان آب» یا «وزنم ۷۸» همچنان فعال‌اند.`,
                thinking: false,
              }
            : q
        )
      )
    }
  }

  const apply = (m: any) => {
    snaps.current[m.id] = backupJson()
    up(d => m.apply(d))
    gain(2)
    sfx.done()
    setMsgs(x => x.map(q => (q.id === m.id ? { ...q, applied: true } : q)))
  }

  const undo = (m: any) => {
    try {
      const j = JSON.parse(snaps.current[m.id])
      replaceState(j.data)
      setMsgs(x => x.map(q => (q.id === m.id ? { ...q, applied: false, undone: true } : q)))
    } catch {}
  }

  const voice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) {
      setVoiceMsg('ورودی صوتی در این مرورگر پشتیبانی نمی‌شود.')
      return
    }
    setVoiceMsg('')
    const r = new SR()
    r.lang = 'fa-IR'
    r.onresult = (e: any) => setT(e.results[0][0].transcript)
    r.onend = () => setListen(false)
    setListen(true)
    r.start()
  }

  return (
    <div className="chat">
      <div className="moonav">
        <div className="moonspin">🌙</div>
      </div>
      <div className="msgs">
        {msgs.map((m, i) => (
          <div key={i} className={'bub' + (m.me ? ' me' : '') + (m.thinking ? ' thinking' : '')}>
            {m.text.split('\n').map((l: string, j: number) => (
              <div key={j}>{l}</div>
            ))}
            {m.apply && !m.applied && !m.undone && (
              <div className="row" style={{ marginTop: 6 }}>
                <button className="btn sm" onClick={() => apply(m)}>تأیید و ثبت</button>
              </div>
            )}
            {m.applied && (
              <div className="row" style={{ marginTop: 4 }}>
                <small className="pos">انجام شد</small>
                <button className="btn sm ghost" onClick={() => undo(m)}>برگردان</button>
              </div>
            )}
            {m.undone && <small>برگردانده شد</small>}
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="sample-row">
        {QUICK_PROMPTS.map(p => (
          <button key={p} type="button" className="sample-btn" onClick={() => send(p)}>
            {p}
          </button>
        ))}
      </div>
      {voiceMsg && <small className="warn">{voiceMsg}</small>}
      <div className="row">
        <button className={'btn ghost' + (listen ? ' rec' : '')} onClick={voice} aria-label="ورودی صوتی">🎙️</button>
        <input className="inp" value={t} placeholder="با ماه صحبت کن…" onChange={e => setT(e.target.value)} onKeyDown={e => e.key === 'Enter' && send(t)} />
        <button className="btn" onClick={() => send(t)} aria-label="ارسال">➤</button>
      </div>
    </div>
  )
}

const STATIONS = [
  ['SomaFM Drone Zone', 'https://ice1.somafm.com/dronezone-128-mp3'],
  ['SomaFM Deep Space One', 'https://ice1.somafm.com/deepspaceone-128-mp3'],
  ['SomaFM Space Station', 'https://ice1.somafm.com/spacestation-128-mp3'],
  ['SomaFM Groove Salad', 'https://ice1.somafm.com/groovesalad-128-mp3'],
]

export function Viz({ on }: { on: boolean }) {
  return (
    <div className={'viz' + (on ? ' on' : '')}>
      {Array.from({ length: 16 }).map((_, i) => (
        <i key={i} style={{ animationDelay: ((i * 83) % 700) + 'ms' }} />
      ))}
    </div>
  )
}

export function Player() {
  const music = useMusic()
  const [s, up] = useLunar()
  const [nv, setNv] = useState(0.25)
  const [, bump] = useState(0)
  const [q, setQ] = useState('')
  const [rs, setRs] = useState<any[]>([])
  const [busy, setBusy] = useState('')
  const search = async () => {
    if (!q.trim()) return
    setBusy('در حال جست‌وجو…')
    try {
      const r = await fetch('https://itunes.apple.com/search?media=podcast&limit=12&term=' + encodeURIComponent(q))
      const j = await r.json()
      setRs(j.results || [])
      setBusy('')
    } catch {
      setBusy('اتصال برقرار نشد (این بخش اینترنت می‌خواهد).')
    }
  }

  return (
    <>
      <Card title="موسیقی کیهانی داخلی (آفلاین و تضمینی)">
        <div className="row between" style={{ marginBottom: 6 }}>
          <Viz on={music.playing} />
          <button
            type="button"
            className="btn sm"
            onClick={() => {
              toggleMusic()
              sfx.tap()
            }}
          >
            {music.playing ? '⏸ مکث' : '▶ پخش'}
          </button>
        </div>
        {TRACKS.map(tr => {
          const active = music.playing && music.mode === 'synth' && music.trackId === tr.id
          return (
            <div className="item" key={tr.id}>
              <span style={{ fontSize: 22 }}>{tr.icon}</span>
              <div className="grow">
                <b>{tr.title}</b>
                <small>{tr.sub}</small>
              </div>
              <button
                type="button"
                className={'btn sm ' + (active ? '' : 'ghost')}
                onClick={() => {
                  if (active) pauseMusic()
                  else playSynth(tr.id)
                  sfx.tap()
                }}
              >
                {active ? '⏸' : '▶'}
              </button>
            </div>
          )
        })}
        <label style={{ display: 'block', marginTop: 8 }}>
          بلندی موسیقی: {fa(Math.round(music.vol * 100))}٪
          <input
            type="range"
            min="0.05"
            max="0.9"
            step="0.03"
            value={music.vol}
            style={{ width: '100%' }}
            onChange={e => setMusicVolume(+e.target.value)}
          />
        </label>
        <div className="row" style={{ marginTop: 6 }}>
          <small>تایمر خواب:</small>
          {[0, 15, 30, 60].map(m => (
            <button key={m} type="button" className="chip" onClick={() => setSleepTimer(m)}>
              {m ? fa(m) + ' دقیقه' : 'خاموش'}
            </button>
          ))}
        </div>
        {music.sleepAt > 0 && (
          <small className="num">پایان پخش: {fa(new Date(music.sleepAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }))}</small>
        )}
        {music.error && <small className="tip" style={{ display: 'block', marginTop: 6 }}>{music.error}</small>}
      </Card>

      <Card title="رادیوی آرام آنلاین (با جایگزین خودکار)">
        {STATIONS.map(([n, u]) => (
          <div className="item" key={u}>
            <span className="grow">{n}</span>
            <button type="button" className="btn sm ghost" onClick={() => playRadio(n, u)}>▶</button>
          </div>
        ))}
      </Card>

      <Card title="صدای محیط (آفلاین)">
        <Chips
          opts={[['', 'خاموش'], ['white', 'سفید'], ['pink', 'صورتی'], ['brown', 'قهوه‌ای'], ['rain', 'باران'], ['ocean', 'اقیانوس']]}
          val={noiseKind}
          on={(v: string) => {
            setNoise(v, nv)
            bump(x => x + 1)
          }}
        />
        <label>
          بلندی
          <input type="range" min="0.02" max="0.6" step="0.02" defaultValue="0.25" onChange={e => { setNv(+e.target.value); setNoiseVol(+e.target.value) }} />
        </label>
        <small>صدا مستقیم درون مرورگر ساخته می‌شود و اینترنت نمی‌خواهد.</small>
      </Card>
      <Card title="پادکست">
        <div className="row">
          <input className="inp" placeholder="جست‌وجو" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()} />
          <button className="btn" onClick={search}>جست‌وجو</button>
        </div>
        {busy && <small>{busy}</small>}
        {rs.map(r => (
          <div className="item" key={r.collectionId}>
            {r.artworkUrl60 && <img src={r.artworkUrl60} width={44} alt={r.collectionName} referrerPolicy="no-referrer" style={{ borderRadius: 8 }} />}
            <div className="grow">
              <b>{r.collectionName}</b>
              <small>{r.artistName}</small>
            </div>
            <button
              className="btn sm"
              onClick={() =>
                up(d => {
                  if (!d.follows.find((f: any) => f.id === r.collectionId))
                    d.follows.push({ id: r.collectionId, name: r.collectionName, url: r.collectionViewUrl, feed: r.feedUrl })
                })
              }
            >
              دنبال‌کردن
            </button>
          </div>
        ))}
      </Card>
      {s.follows.length > 0 && (
        <Card title="دنبال‌شده‌ها">
          {s.follows.map((f: any) => (
            <div className="item" key={f.id}>
              <a className="grow" href={f.url} target="_blank" rel="noreferrer">
                {f.name}
              </a>
              <button className="x" onClick={() => up(d => { d.follows = d.follows.filter((k: any) => k.id !== f.id) })}>✕</button>
            </div>
          ))}
        </Card>
      )}
    </>
  )
}

export function MiniPlayer() {
  const music = useMusic()
  if (!music.open) return null
  return (
    <div className={'mini' + (music.min ? ' min' : '')}>
      <button
        type="button"
        className="x"
        aria-label="تغییر اندازه پخش‌کننده"
        onClick={() => toggleMinMusic()}
      >
        {music.min ? '🎵' : '—'}
      </button>
      {!music.min && (
        <>
          <span className="grow ell">{music.name}</span>
          <Viz on={music.playing} />
          <button type="button" className="btn sm" onClick={() => toggleMusic()}>{music.playing ? '⏸' : '▶'}</button>
          <button type="button" className="x" aria-label="بستن پخش‌کننده" onClick={() => closeMusic()}>✕</button>
        </>
      )}
    </div>
  )
}

const SHOP = [['frame1', 'قاب رز', 30, 'rose'], ['frame2', 'قاب طلایی', 60, 'gold'], ['frame3', 'قاب رنگین‌کمان', 120, 'rainbow']]
const PET = ['🥚', '🐣', '🐥', '🦉', '🦄', '🐉']

export function Game() {
  const [s, up] = useLunar()
  const lv = level(s.xp)
  const today = todayIso()
  const wk = Array.from({ length: 7 }, (_, i) => addDays(today, -i))
  const dmg = wk.reduce((a, d) => a + s.tasks.filter((t: any) => t.date === d && t.done).length * 10 + s.focus.filter((f: any) => f.date === d).length * 15, 0)
  const hp = 200
  const beaten = dmg >= hp
  const ACH = [
    ['اولین کار', s.tasks.filter((t: any) => t.done).length >= 1],
    ['ده کار', s.tasks.filter((t: any) => t.done).length >= 10],
    ['سری ۷ روز', s.best >= 7],
    ['نوشتن در ژورنال', Object.keys(s.journal).length >= 1],
    ['یک ساعت تمرکز', s.focus.reduce((a: number, f: any) => a + f.min, 0) >= 60],
    ['سطح ۵', lv >= 5],
  ]
  const pet = PET[Math.min(PET.length - 1, Math.floor(lv / 2))]
  return (
    <>
      <Card title="پروفایل">
        <div className="row">
          <div className={'avatar fr-' + frameFor(lv)}>🧙‍♀️</div>
          <div>
            <b>سطح {fa(lv)} · {titleOf(lv)}</b>
            <small className="num" style={{ display: 'block' }}>{fa(s.xp)} XP · 🪙 {fa(s.coins)} · 🔥 {fa(s.streak)} روز</small>
          </div>
        </div>
      </Card>
      <Card title="ماموریت‌های امروز"><Quests /></Card>
      <Card title="همراه جادویی">
        <div className="center">
          <div style={{ fontSize: 64 }} className="pet">{pet}</div>
          <b>{s.pet.name}</b>
          <small style={{ display: 'block', marginBottom: 8 }}>با پیشرفت تو بزرگ می‌شود</small>
          <button
            className="btn sm"
            disabled={s.coins < 3}
            onClick={() => {
              if (s.coins < 3) return
              up(d => {
                d.coins -= 3
                d.pet.fed++
              })
              sfx.tap()
            }}
          >
            غذا 🍓 (۳ سکه)
          </button>
        </div>
      </Card>
      <Card title="باس هفته: غول فراموشی">
        <div className="meter"><i style={{ width: Math.min(100, (dmg / hp) * 100) + '%', background: '#ff7b9c' }} /></div>
        <small className="num">
          {beaten ? 'شکستش دادی!' : `${fa(Math.max(0, hp - dmg))} جان باقی مانده؛ هر کار ۱۰ و هر جلسهٔ تمرکز ۱۵ ضربه است.`}
        </small>
      </Card>
      <Card title="دستاوردها">
        {ACH.map(([n, ok]: any) => (
          <div key={n} className={'item' + (ok ? '' : ' dim')}>
            <span style={{ fontSize: 20 }}>{ok ? '🏅' : '🔒'}</span>
            <span className="grow">{n}</span>
          </div>
        ))}
      </Card>
      <Card title="فروشگاه سکه">
        {SHOP.map(([id, n, c]: any) => {
          const own = s.owned.includes(id)
          return (
            <div className="item" key={id}>
              <span className="grow">{n}</span>
              {own ? (
                <small className="pos">داری</small>
              ) : (
                <button
                  className="btn sm"
                  disabled={s.coins < c}
                  onClick={() => {
                    if (s.coins < c) return
                    up(d => {
                      d.coins -= c
                      d.owned.push(id)
                    })
                    sfx.up()
                  }}
                >
                  🪙 {fa(c)}
                </button>
              )}
            </div>
          )
        })}
      </Card>
    </>
  )
}

export function Settings() {
  const [s, up] = useLunar()
  const fr = useRef<HTMLInputElement>(null)
  const roomRef = useRef<HTMLInputElement>(null)
  const [pn, setPn] = useState('')
  const [msg, setMsg] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmUnlock, setConfirmUnlock] = useState(false)
  const u = usageBytes()
  const pct = Math.round((u / quota) * 100)
  const st = s.settings
  const set = (p: any) => up(d => { Object.assign(d.settings, p) })
  const W: Record<string, string> = {
    sky: 'آسمان و ساعت',
    weather: 'آب‌وهوا',
    today: 'کارهای امروز',
    water: 'آب',
    waterCup: 'لیوان شیشه‌ای آب',
    sleepArc: 'کمان خواب و ماه',
    balance: 'حلقه‌های تعادل زندگی',
    yearBoard: 'بورد اهداف سال',
    mood: 'حال امروز',
    focus: 'تمرکز',
    habits: 'عادت‌ها',
    week: 'نمودار هفته',
    book: 'کتاب',
    fin: 'مالی',
    count: 'شمارش معکوس',
    quick: 'یادداشت سریع',
    quote: 'جملهٔ روز',
    events: 'مناسبت‌ها',
    player: 'پخش‌کننده',
  }
  const move = (i: number, n: number) =>
    up(d => {
      const a = d.settings.widgets
      const j = i + n
      if (j < 0 || j >= a.length) return
      ;[a[i], a[j]] = [a[j], a[i]]
    })
  const ALL = [
    ['tasks', 'کارها'],
    ['journal', 'ژورنال ۱۸۰'],
    ['medical', 'پزشکی'],
    ['research', 'پژوهش'],
    ['migration', 'مهاجرت ۲۰۲۸'],
    ['languages', 'زبان‌ها'],
    ['tech', 'هوش مصنوعی'],
    ['aesthetic', 'تزریق زیبایی'],
    ['profile', 'پروفایل رویا'],
    ['health', 'سلامت'],
    ['moon', 'دستیار'],
    ['focus', 'تمرکز'],
    ['finance', 'مالی'],
    ['player', 'پخش'],
    ['library', 'کتابخانه'],
    ['beauty', 'زیبایی'],
    ['habits', 'عادت‌ها'],
    ['breathe', 'تنفس'],
  ]

  return (
    <>
      <CloudAccountCard />
      <Card title="ظاهر و تجربه">
        <small>چیدمان خانه</small>
        <Chips opts={[['glass', 'داشبورد شیشه‌ای'], ['room', 'اتاق جادویی']]} val={st.layout} on={v => set({ layout: v })} />
        <small>تصویر اتاق‌ها (فقط چیدمان اتاق)</small>
        <Chips opts={[['lunar', 'گرافیک زنده LUNAR'], ['photo', 'تصاویر آپلودشده']]} val={st.sceneMode} on={v => set({ sceneMode: v })} />
        <small>تم رنگی</small>
        <Chips opts={[['purple', 'بنفش'], ['rose', 'رز'], ['midnight', 'نیمه‌شب'], ['sunset', 'غروب'], ['forest', 'جنگل']]} val={st.theme} on={v => set({ theme: v })} />
        <label>
          شدت شیشه‌ای: {fa(st.blur || 24)}
          <input type="range" min="6" max="40" value={st.blur || 24} onChange={e => set({ blur: +e.target.value })} />
        </label>
        <label>
          اندازهٔ متن: {fa(st.fs || 15)}
          <input type="range" min="13" max="19" value={st.fs || 15} onChange={e => set({ fs: +e.target.value })} />
        </label>
        <small>حالت نمایش</small>
        <Chips opts={[['dark', 'تیره'], ['light', 'روشن'], ['auto', 'خودکار']]} val={st.mode} on={v => set({ mode: v })} />
        <small>زبان ناوبری</small>
        <Chips opts={[['fa', 'فارسی'], ['en', 'English']]} val={st.lang} on={v => set({ lang: v })} />
        <label className="row"><input type="checkbox" checked={st.sound} onChange={e => set({ sound: e.target.checked })} /> صدای لمس</label>
        <label className="row"><input type="checkbox" checked={st.reduce} onChange={e => set({ reduce: e.target.checked })} /> کاهش حرکت</label>
      </Card>

      <Card title="میان‌بر نوار پایین">
        <small>چهار بخش دلخواه انتخاب کن</small>
        <div className="chips">
          {ALL.map(([id, n]) => (
            <button
              key={id}
              className={'chip' + (st.shortcuts.includes(id) ? ' on' : '')}
              onClick={() => {
                let a = [...st.shortcuts]
                a = a.includes(id) ? a.filter((x: string) => x !== id) : [...a, id].slice(-4)
                set({ shortcuts: a })
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </Card>

      <Card title="ویجت‌های خانه">
        {st.widgets.map((w: any, i: number) => (
          <div className="item" key={w.id}>
            <span className="grow">{W[w.id]}</span>
            <button className="x" onClick={() => move(i, -1)}>▲</button>
            <button className="x" onClick={() => move(i, 1)}>▼</button>
            <button className="x" onClick={() => up(d => { d.settings.widgets[i].wide = !d.settings.widgets[i].wide })}>{w.wide ? 'پهن' : 'باریک'}</button>
            <button className="x" onClick={() => up(d => { d.settings.widgets[i].on = !d.settings.widgets[i].on })}>{w.on ? 'نمایش' : 'مخفی'}</button>
          </div>
        ))}
      </Card>

      <Card title="تصویر اتاق">
        <small>می‌توانی تصویر دلخواه اتاق را جایگزین کنی.</small>
        <div className="row" style={{ marginTop: 6 }}>
          <button className="btn ghost" onClick={() => roomRef.current?.click()}>انتخاب تصویر</button>
          {s.roomImg && <button className="btn ghost" onClick={() => up(d => { d.roomImg = '' })}>بازگشت به پیش‌فرض</button>}
        </div>
        <input
          ref={roomRef}
          type="file"
          accept="image/*"
          hidden
          onChange={async e => {
            const f = e.target.files?.[0]
            if (f) {
              try {
                const u = await shrink(f, 1400)
                up(d => {
                  d.roomImg = u
                })
              } catch {}
            }
            e.target.value = ''
          }}
        />
      </Card>

      <Card title="شمارش معکوس">
        <div className="row">
          <input className="inp" placeholder="عنوان" value={s.countdown.title} onChange={e => up(d => { d.countdown.title = e.target.value })} />
          <input className="inp" type="date" value={s.countdown.date} onChange={e => up(d => { d.countdown.date = e.target.value })} />
        </div>
      </Card>

      <Card title="پشتیبان و بازیابی">
        <div className="meter"><i style={{ width: Math.min(100, pct) + '%', background: pct > 80 ? '#ff7b9c' : '' }} /></div>
        <small className="num">حافظهٔ استفاده‌شده: حدود {fa(Math.round((u / 1048576) * 10) / 10)} مگابایت از {fa(Math.round(quota / 1048576))} مگابایت</small>
        <div className="row" style={{ marginTop: 8 }}>
          <button className="btn" onClick={downloadBackup}>دانلود پشتیبان</button>
          <button className="btn ghost" onClick={() => fr.current?.click()}>بازیابی فایل</button>
        </div>
        <input
          ref={fr}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async e => {
            const f = e.target.files?.[0]
            if (f) {
              try {
                await restoreFile(f)
                setMsg('بازیابی شد.')
              } catch {
                setMsg('فایل معتبر نبود.')
              }
            }
            e.target.value = ''
          }}
        />
        {msg && <p style={{ margin: '6px 0 0' }}>{msg}</p>}
      </Card>

      <Card title="هوش مصنوعی داخلی">
        <small>
          تحلیل‌های هوشمند در همهٔ بخش‌ها (چیدمان روز، خرد کردن کارها، بازتاب ژورنال، تحلیل هزینه، پیشنهاد کتاب و غذا و دستیار ماه) به‌صورت خودکار و امن از طریق سرور برنامه متصل هستند. اطلاعات شخصی‌ات همچنان روی همین دستگاه ذخیره می‌شود.
        </small>
      </Card>

      <Card title="نسخهٔ آنلاین و استقرار GitHub Pages">
        <small>
          آدرس دائمی وبگاه شما روی گیت‌هاب پس از هر تغییر به‌صورت خودکار توسط GitHub Actions بیلد و منتشر می‌شود:
        </small>
        <div className="row" style={{ marginTop: 8, alignItems: 'center', gap: 10 }}>
          <a
            href="https://maryamnayebi1999.github.io/Lunar-project2/"
            target="_blank"
            rel="noreferrer"
            className="btn sm"
            style={{ textDecoration: 'none' }}
          >
            🌐 مشاهده سایت گیت‌هاب
          </a>
          <span className="num" style={{ fontSize: 12, opacity: 0.85, direction: 'ltr', wordBreak: 'break-all' }}>
            maryamnayebi1999.github.io/Lunar-project2/
          </span>
        </div>
      </Card>

      <Card title="قفل برنامه">
        <small>رمز ۴ تا ۶ رقمی برای جلوگیری از دسترسی دیگران هنگام بازکردن برنامه.</small>
        {s.lock ? (
          confirmUnlock ? (
            <div className="row" style={{ marginTop: 6 }}>
              <button className="btn sm" onClick={() => { up(d => { d.lock = null }); setConfirmUnlock(false) }}>تأیید حذف قفل</button>
              <button className="btn sm ghost" onClick={() => setConfirmUnlock(false)}>انصراف</button>
            </div>
          ) : (
            <button className="btn ghost" style={{ marginTop: 6 }} onClick={() => setConfirmUnlock(true)}>برداشتن قفل</button>
          )
        ) : (
          <div className="row" style={{ marginTop: 6 }}>
            <input className="inp num" type="password" inputMode="numeric" maxLength={6} placeholder="رمز (اعداد انگلیسی)" value={pn} onChange={e => setPn(e.target.value.replace(/\D/g, ''))} />
            <button
              className="btn"
              onClick={async () => {
                if (pn.length < 4) return
                const salt = Math.random().toString(36).slice(2)
                const hash = await hashPin(pn, salt)
                up(d => {
                  d.lock = { hash, salt, len: pn.length }
                })
                setPn('')
                setMsg('قفل فعال شد.')
              }}
            >
              فعال‌سازی
            </button>
          </div>
        )}
      </Card>

      <Card title="بازنشانی داده‌ها">
        {confirmReset ? (
          <div className="row">
            <button className="btn" onClick={resetAll}>تأیید پاک‌کردن همه</button>
            <button className="btn ghost" onClick={() => setConfirmReset(false)}>انصراف</button>
          </div>
        ) : (
          <button className="btn ghost" onClick={() => setConfirmReset(true)}>پاک‌کردن همهٔ داده‌ها</button>
        )}
      </Card>
    </>
  )
}
