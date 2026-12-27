import { useEffect, useState } from 'react'
import {
  Sun,
  Compass,
  Flower2,
  Home,
  CheckCircle2,
  Droplets,
  BookOpen,
  Moon,
  ChevronLeft,
  Flame,
  Coins,
  Plus,
} from 'lucide-react'
import { useLunar, gain, level, xpFor, titleOf } from './store'
import { fa, fmtJ, todayIso, moonPhase, pad, addDays } from './jalali'
import { sfx, burst, confetti, floatEmoji } from './fx'
import { Ring, MoonOrb } from './art'
import { Heat } from './Heat'
import { Quests } from './Quests'
import { upcoming, evLabel } from './Events'
import { smartBriefing } from './smart'
import { ART, ZONE_ART } from './assets/art'
import { SectionIcon } from './SectionIcon'
import {
  LandscapeBanner,
  WaterGlassWidget,
  SleepArcWidget,
  LifeBalanceWidget,
  YearBoardWidget,
  AestheticHabitsGrid,
  WoodenBookshelfWidget,
  ForestTreeWidget,
  BreatheMandalaWidget,
  DailyScheduleWidget,
  VisionBoardWidget,
} from './AestheticWidgets'
import {
  GoalMountainSummitWidget,
  TravelPackingCardsWidget,
  EmergencyPiggyBankWidget,
  ChoresWheelWidget,
  BirthdayCelebrationWidget,
  PlantsWateringWidget,
  FocusGardenWidget,
  YearInPixelsWidget,
  InteractiveScheduleTimelineWidget,
  WalkingStepsElevationWidget,
  FocusTimerWidget,
  WeeklyReviewWidget,
  PlannerKpiStripWidget,
  DailyListsWidget,
} from './VideoPlannerWidgets'

type HomeTab = 'today' | 'goals' | 'garden' | 'home'

const HOME_TABS: { id: HomeTab; fa: string; en: string; Icon: any }[] = [
  { id: 'today', fa: 'نمای امروز', en: 'Today', Icon: Sun },
  { id: 'goals', fa: 'اهداف و سفر', en: 'Goals & Travel', Icon: Compass },
  { id: 'garden', fa: 'باغ و آرامش', en: 'Garden & Calm', Icon: Flower2 },
  { id: 'home', fa: 'خانه و مالی', en: 'Home & Finance', Icon: Home },
]

const MOOD_OPTIONS = [
  { level: 1, label: 'سخت', fill: '#fecdd3', stroke: '#f43f5e', ink: '#881337' },
  { level: 2, label: 'خسته', fill: '#fed7aa', stroke: '#f97316', ink: '#7c2d12' },
  { level: 3, label: 'معمولی', fill: '#bfdbfe', stroke: '#3b82f6', ink: '#1e3a8a' },
  { level: 4, label: 'خوب', fill: '#bbf7d0', stroke: '#10b981', ink: '#064e3b' },
  { level: 5, label: 'عالی', fill: '#fef08a', stroke: '#eab308', ink: '#713f12' },
] as const

function MoodFaceSvg({ level: lv, fill, stroke, ink }: { level: number; fill: string; stroke: string; ink: string }) {
  return (
    <svg viewBox="0 0 40 40" className="mood-face-svg" aria-hidden="true">
      <circle cx="20" cy="20" r="17" fill={fill} stroke={stroke} strokeWidth="1.6" />
      <circle cx="14.2" cy="16" r="1.8" fill={ink} />
      <circle cx="25.8" cy="16" r="1.8" fill={ink} />
      {lv === 1 && <path d="M13 27 Q20 21.5 27 27" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />}
      {lv === 2 && <path d="M14 25.5 Q20 23 26 25.5" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />}
      {lv === 3 && <line x1="14" y1="24.5" x2="26" y2="24.5" stroke={ink} strokeWidth="2" strokeLinecap="round" />}
      {lv === 4 && <path d="M13.5 23.5 Q20 28.5 26.5 23.5" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />}
      {lv === 5 && (
        <>
          <path d="M12.5 22.5 Q20 30.5 27.5 22.5" fill="none" stroke={ink} strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="11" cy="20.5" r="2.2" fill="#fb7185" opacity="0.4" />
          <circle cx="29" cy="20.5" r="2.2" fill="#fb7185" opacity="0.4" />
        </>
      )}
    </svg>
  )
}

export function GlassHome({
  zones,
  sections,
  onOpen,
  lang,
}: {
  zones: any[]
  sections: any
  onOpen: (zone: any, tab: string, e: any) => void
  lang: string
}) {
  const [s, up] = useLunar()
  const t = todayIso()
  const [now, setNow] = useState(new Date())
  const tab: HomeTab = HOME_TABS.some(x => x.id === s.settings?.homeTab) ? s.settings.homeTab : 'today'

  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(i)
  }, [])

  const setTab = (next: HomeTab) => {
    sfx.tap()
    up(d => {
      d.settings.homeTab = next
    })
  }

  const h = now.getHours()
  const hi = h < 5 ? 'شب‌بخیر' : h < 11 ? 'صبح‌بخیر' : h < 17 ? 'روز‌بخیر' : h < 20 ? 'عصر‌بخیر' : 'شب‌بخیر'
  const todayT = s.tasks.filter((x: any) => x.date === t)
  const done = todayT.filter((x: any) => x.done).length
  const next = todayT
    .filter((x: any) => !x.done)
    .sort((a: any, b: any) => (a.time || '99').localeCompare(b.time || '99') || b.pri - a.pri)[0]
  const dayP = (h * 3600 + now.getMinutes() * 60 + now.getSeconds()) / 86400
  const lv = level(s.xp)
  const xp = (s.xp - xpFor(lv)) / (xpFor(lv + 1) - xpFor(lv))
  const zoneOf = (id: string) => zones.find(z => z.tabs.includes(id))
  const brief = smartBriefing(s, now)
  const badge: Record<string, any> = {
    tasks: todayT.length - done || 0,
    meds: s.meds.filter((m: any) => !m.done[t]).length,
    habits: s.habits.filter((x: any) => !x.log[t]).length,
    journal: s.journal[t] ? 0 : '•',
    library: s.books.filter((b: any) => b.status === 'reading').length,
    health: (s.water[t] || 0) < 8 ? 8 - (s.water[t] || 0) : 0,
  }

  const glare = (e: any) => {
    const el = (e.target as HTMLElement).closest('.glass,.tile') as HTMLElement | null
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', e.clientX - r.left + 'px')
    el.style.setProperty('--my', e.clientY - r.top + 'px')
  }

  const memories = Object.keys(s.journal)
    .filter(k => k < t && (s.journal[k].mem || s.journal[k].grat))
    .sort()
  const memKey = memories.length ? memories[Math.floor(Date.now() / 864e5) % memories.length] : ''
  const nextEvs = upcoming(s, 3, 30)

  const handleOpenZone = (zoneId: string, tabId: string) => {
    const z = zones.find(zone => zone.id === zoneId) || zoneOf(tabId) || zones[0]
    onOpen(z, tabId, {} as any)
  }
  const handleOpenSection = (sectionId: string) => {
    const z = zoneOf(sectionId) || zones[0]
    onOpen(z, sectionId, {} as any)
  }

  return (
    <div className="ghome" onPointerMove={glare} onPointerDown={glare}>
      {/* Full-width Illustrated Panorama Banner */}
      <div className="ghome-span">
        <LandscapeBanner onOpenZone={handleOpenZone} />
      </div>

      {/* 5-Card Quick Status KPI Strip */}
      <div className="ghome-span">
        <PlannerKpiStripWidget onNavigateTab={setTab} onOpenSection={handleOpenSection} />
      </div>

      {/* Full-width Clean Segmented Workspace Tabs */}
      <div className="ghome-span home-seg-wrap">
        <div className="home-seg" role="tablist" aria-label="بخش‌های خانه">
          {HOME_TABS.map(({ id, fa: faLabel, en: enLabel, Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                className={'home-seg-btn' + (active ? ' active' : '')}
                onClick={() => setTab(id)}
              >
                <Icon size={16} />
                <span>{lang === 'en' ? enLabel : faLabel}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* TAB 1: TODAY — Airy & Focused Daily Command Center */}
      {tab === 'today' && (
        <>
          <div className="gcol">
            <div className="glass hero2 hero-art neon">
              <img src={ART.heroSky} alt="" aria-hidden="true" className="hero-bg-img" referrerPolicy="no-referrer" />
              <div className="hero-scrim" aria-hidden="true" />
              <div className="grow hero-fg">
                <div className="meta-line hero-meta" style={{ marginBottom: 4 }}>
                  <span>{fmtJ(t, true)}</span>
                  <span className="sep">·</span>
                  <span>{hi}</span>
                </div>
                <div className="bigclock num">
                  {fa(pad(h))}
                  <b className="clock-colon">:</b>
                  {fa(pad(now.getMinutes()))}
                  <span>{fa(pad(now.getSeconds()))}</span>
                </div>
                <p className="hero-brief">{brief.headline}</p>
                <div className="meta-line hero-meta" style={{ marginTop: 10 }}>
                  <span>سطح {fa(lv)} · {titleOf(lv)}</span>
                  <span className="sep">·</span>
                  <span className="num inline-ic"><Coins size={13} /> {fa(s.coins)}</span>
                  <span className="sep">·</span>
                  <span className="num inline-ic"><Flame size={13} /> {fa(s.streak)}</span>
                </div>
                <div className="meter thin" style={{ marginTop: 8 }}>
                  <i style={{ width: Math.max(4, xp * 100) + '%' }} />
                </div>
              </div>
              <div className="hero-fg">
                <MoonOrb phase={moonPhase(now)} size={96} />
              </div>
            </div>

            <div className="stats">
              <button type="button" className="glass stat-btn" onClick={e => onOpen(zoneOf('tasks'), 'tasks', e)}>
                <Ring v={todayT.length ? done / todayT.length : 0} size={66} color="#8dffb8" label={fa(done)} />
                <small>کار انجام‌شده</small>
              </button>
              <button
                type="button"
                className="glass stat-btn"
                onClick={e => {
                  up(d => { d.water[t] = (d.water[t] || 0) + 1 })
                  sfx.tap()
                  burst(e.clientX, e.clientY, '#9fdcff')
                  floatEmoji(e.clientX, e.clientY, '💧', 3)
                  gain(1)
                }}
              >
                <Ring v={Math.min(1, (s.water[t] || 0) / 8)} size={66} color="#7fd6ff" label={fa(s.water[t] || 0)} />
                <small>لیوان آب (+۱)</small>
              </button>
              <button type="button" className="glass stat-btn" onClick={e => onOpen(zoneOf('today'), 'today', e)}>
                <Ring v={dayP} size={66} color="#ffd978" label={fa(Math.round(dayP * 100)) + '٪'} />
                <small>سپری‌شده از روز</small>
              </button>
            </div>

            <div className="glass nextcard sheen-hover">
              {next ? (
                <>
                  <div className="grow">
                    <div className="meta-line">
                      <span>اقدام بعدی</span>
                      {next.time && (<><span className="sep">·</span><span className="num">{fa(next.time)}</span></>)}
                      <span className="sep">·</span>
                      <span>{next.cat || 'عمومی'}</span>
                    </div>
                    <b style={{ display: 'block', marginTop: 2 }}>{next.title}</b>
                  </div>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={e => {
                      up(d => { d.tasks.find((k: any) => k.id === next.id).done = true })
                      sfx.done()
                      burst(e.clientX, e.clientY, '#ffd978', 18)
                      if (gain(10 + next.pri * 3, 2)) {
                        sfx.up()
                        confetti()
                      }
                    }}
                  >
                    انجام شد
                  </button>
                </>
              ) : (
                <>
                  <div className="grow">
                    <b>{todayT.length ? 'همهٔ کارهای امروز تمام شد' : 'امروز هنوز کاری ثبت نشده'}</b>
                    <small style={{ display: 'block', opacity: 0.78 }}>با ریتم آرام پیش برو</small>
                  </div>
                  <button type="button" className="btn sm ghost" onClick={e => onOpen(zoneOf('tasks'), 'tasks', e)}>
                    <Plus size={14} />
                    <span>کار تازه</span>
                  </button>
                </>
              )}
            </div>

            <div className="quick">
              {[
                { label: 'کار تازه', Icon: CheckCircle2, action: (e: any) => onOpen(zoneOf('tasks'), 'tasks', e) },
                {
                  label: 'لیوان آب',
                  Icon: Droplets,
                  action: (e: any) => {
                    up(d => { d.water[t] = (d.water[t] || 0) + 1 })
                    sfx.tap()
                    burst(e.clientX, e.clientY, '#9fdcff')
                    gain(1)
                  },
                },
                { label: 'ژورنال', Icon: BookOpen, action: (e: any) => onOpen(zoneOf('journal'), 'journal', e) },
                { label: 'دستیار ماه', Icon: Moon, action: (e: any) => onOpen(zoneOf('moon'), 'moon', e) },
              ].map(({ label, Icon, action }) => (
                <button key={label} type="button" className="glass qbtn sheen-hover" onClick={action}>
                  <Icon size={20} className="qic-svg" />
                  <small>{label}</small>
                </button>
              ))}
            </div>

            <div className="glass moodcard">
              <div className="row between" style={{ marginBottom: 8 }}>
                <b className="card-kicker">حالت امروز چطور است؟</b>
                <small>{['', 'سخت و نیازمند آرامش', 'کمی خسته', 'متعادل', 'حس خوب', 'عالی و پرانرژی'][s.health[t]?.mood || 0]}</small>
              </div>
              <div className="mood-row">
                {MOOD_OPTIONS.map(m => {
                  const active = (s.health[t]?.mood || 0) === m.level
                  return (
                    <button
                      key={m.level}
                      type="button"
                      className={'mood-face-btn' + (active ? ' on' : '')}
                      onClick={e => {
                        up(d => { d.health[t] = { ...(d.health[t] || {}), mood: m.level } })
                        sfx.tap()
                        burst(e.clientX, e.clientY, m.stroke, 12)
                      }}
                      aria-label={`حالت ${m.label}`}
                    >
                      <MoodFaceSvg level={m.level} fill={m.fill} stroke={m.stroke} ink={m.ink} />
                      <span>{m.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Weekly Sat-Fri Mood Dots Strip */}
              <div className="weekly-mood-dots" aria-label="روند حال‌وهوای هفته">
                {(() => {
                  const dayNames = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
                  const todayDow = (new Date(t).getDay() + 1) % 7
                  return dayNames.map((lbl, idx) => {
                    const dIso = addDays(t, idx - todayDow)
                    const dayMood = s.health?.[dIso]?.mood || 0
                    const opt = MOOD_OPTIONS.find(x => x.level === dayMood)
                    return (
                      <div key={dIso} className={'w-mood-item' + (dIso === t ? ' today' : '')}>
                        <span
                          className="w-mood-dot"
                          style={{
                            background: opt ? opt.stroke : 'transparent',
                            borderColor: opt ? opt.stroke : 'rgba(255,255,255,0.28)',
                          }}
                          title={`${lbl}: ${opt ? opt.label : 'ثبت‌نشده'}`}
                        />
                        <small>{lbl}</small>
                      </div>
                    )
                  })
                })()}
              </div>
            </div>

            <DailyListsWidget />

            {brief.insights.length > 0 && (
              <div className="glass brief-card">
                <div className="row between" style={{ marginBottom: 6 }}>
                  <b className="card-kicker">خلاصهٔ هوشمند امروز</b>
                  <small className="num">اوج تمرکز: ساعت {fa(brief.peakHour)}</small>
                </div>
                <div className="brief-list">
                  {brief.insights.map((ins, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`brief-row ${ins.tone || 'info'}`}
                      onClick={e => onOpen(zoneOf(ins.section), ins.section, e)}
                    >
                      <span className="grow">{ins.text}</span>
                      <ChevronLeft size={15} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="gcol">
            <InteractiveScheduleTimelineWidget onOpenTasks={() => handleOpenSection('tasks')} />

            <FocusTimerWidget />

            <div className="aesthetic-widget-grid">
              <WaterGlassWidget />
              <SleepArcWidget />
            </div>

            <DailyScheduleWidget onOpenTasks={() => handleOpenSection('tasks')} />

            <div className="glass panel-pad">
              <b className="card-kicker" style={{ display: 'block', marginBottom: 6 }}>ماموریت‌های امروز</b>
              <Quests />
            </div>

            <div className="glass panel-pad">
              <b className="card-kicker" style={{ display: 'block', marginBottom: 6 }}>فعالیت ۳۵ روز اخیر</b>
              <Heat />
            </div>
          </div>

          <div className="ghome-span">
            <AestheticHabitsGrid onOpenHabits={() => handleOpenSection('habits')} />
          </div>
        </>
      )}

      {/* TAB 2: GOALS & TRAVEL */}
      {tab === 'goals' && (
        <>
          <div className="gcol">
            <GoalMountainSummitWidget onOpenGoals={() => handleOpenSection('goals')} />
            <LifeBalanceWidget onOpenArea={area => handleOpenSection(area === 'mind' ? 'journal' : area === 'body' ? 'health' : 'goals')} />
          </div>
          <div className="gcol">
            <TravelPackingCardsWidget />
            <WeeklyReviewWidget />
            <VisionBoardWidget onOpenSection={handleOpenSection} />
          </div>
          <div className="ghome-span">
            <YearBoardWidget onOpenSection={handleOpenSection} />
          </div>
        </>
      )}

      {/* TAB 3: GARDEN & CALM */}
      {tab === 'garden' && (
        <>
          <div className="ghome-span">
            <FocusGardenWidget />
          </div>
          <div className="gcol">
            <YearInPixelsWidget />
            <BreatheMandalaWidget />
          </div>
          <div className="gcol">
            <ForestTreeWidget />
            <WoodenBookshelfWidget onOpenLibrary={() => handleOpenSection('library')} />
          </div>
        </>
      )}

      {/* TAB 4: HOME & FINANCE */}
      {tab === 'home' && (
        <>
          <div className="gcol">
            <EmergencyPiggyBankWidget onOpenFinance={() => handleOpenSection('finance')} />
            <PlantsWateringWidget />
            {memKey && (
              <div className="glass panel-pad mem-card">
                <small className="gold">از خاطرات تو · {fmtJ(memKey)}</small>
                <p style={{ margin: '6px 0 0' }}>«{(s.journal[memKey].mem || s.journal[memKey].grat).slice(0, 140)}»</p>
              </div>
            )}
          </div>
          <div className="gcol">
            <WalkingStepsElevationWidget />
            <ChoresWheelWidget />
            <BirthdayCelebrationWidget />
            {nextEvs.length > 0 && (
              <div className="glass panel-pad">
                <div className="row between" style={{ marginBottom: 4 }}>
                  <b className="card-kicker">مناسبت‌های نزدیک</b>
                  <button type="button" className="iconbtn" onClick={e => onOpen(zoneOf('events'), 'events', e)}>
                    <span>مشاهده</span>
                    <ChevronLeft size={14} />
                  </button>
                </div>
                {nextEvs.map((x: any) => (
                  <div key={x.e.id} className="row between ev-mini">
                    <span>{evLabel(x)}</span>
                    <span className={x.days === 0 ? 'gold num' : 'num'} style={{ fontSize: 13 }}>
                      {x.days === 0 ? 'امروز' : fa(x.days) + ' روز'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="ghome-span zones-grid-clean">
            {zones.map(z => {
              const zArt = ZONE_ART[z.id]
              return (
                <div key={z.id} className="glass grp grp-art" style={{ ['--c' as any]: z.color }}>
                  {zArt && (
                    <div className="grp-banner" aria-hidden="true">
                      <img src={zArt.src} alt="" referrerPolicy="no-referrer" />
                      <div className="grp-banner-scrim" />
                    </div>
                  )}
                  <div className="grp-inner">
                    <div className="grphead">
                      <span className="gi-svg" style={{ color: z.color }}>
                        <SectionIcon id={z.id} size={18} color={z.color} />
                      </span>
                      <b>{lang === 'en' ? z.en : z.fa}</b>
                      <small style={{ marginRight: 'auto' }}>{fa(z.tabs.length)} بخش</small>
                    </div>
                    <div className="tiles">
                      {z.tabs.map((id: string) => {
                        const v = sections[id]
                        const b = badge[id]
                        return (
                          <button
                            key={id}
                            type="button"
                            className="tile"
                            onClick={e => {
                              burst(e.clientX, e.clientY, z.color, 14)
                              sfx.tap()
                              onOpen(z, id, e)
                            }}
                          >
                            {b ? <i className="badge num">{typeof b === 'number' ? fa(b) : b}</i> : null}
                            <span className="tile-ic-svg" style={{ color: z.color }}>
                              <SectionIcon id={id} size={22} color={z.color} />
                            </span>
                            <small>{lang === 'en' ? v.en : v.fa}</small>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
