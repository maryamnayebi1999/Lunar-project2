import { useEffect, useState } from 'react'
import { useLunar, gain, level, xpFor, titleOf } from './store'
import { fa, fmtJ, todayIso, moonPhase, pad } from './jalali'
import { sfx, burst, confetti, floatEmoji } from './fx'
import { Ring, MoonOrb } from './art'
import { Heat } from './Heat'
import { Quests } from './Quests'
import { upcoming, evLabel } from './Events'
import { smartBriefing } from './smart'
import { ART, ZONE_ART } from './assets/art'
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
} from './VideoPlannerWidgets'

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
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(i)
  }, [])
  const h = now.getHours()
  const hi = h < 5 ? 'شب‌بخیر' : h < 11 ? 'صبح‌بخیر' : h < 17 ? 'روز‌بخیر' : h < 20 ? 'عصر‌بخیر' : 'شب‌بخیر'
  const todayT = s.tasks.filter((x: any) => x.date === t)
  const done = todayT.filter((x: any) => x.done).length
  const next = todayT.filter((x: any) => !x.done).sort((a: any, b: any) => (a.time || '99').localeCompare(b.time || '99') || b.pri - a.pri)[0]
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
  const tilt = (e: any) => {
    const el = e.currentTarget as HTMLElement
    const r = el.getBoundingClientRect()
    el.style.transform = `perspective(560px) rotateX(${-((e.clientY - r.top) / r.height - 0.5) * 12}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 12}deg) translateY(-2px) scale(1.03)`
  }
  const untilt = (e: any) => {
    ;(e.currentTarget as HTMLElement).style.transform = ''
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
      {/* Top Landscape Panorama Banner from Reference Video */}
      <LandscapeBanner onOpenZone={handleOpenZone} />

      {/* Aesthetic Habits Grid with Pastel Cards (Directly matching video 00:03 - 00:05) */}
      <AestheticHabitsGrid onOpenHabits={() => handleOpenSection('habits')} />

      {/* Desktop Left Column: Aesthetic Health, Schedule & Vision Showcase */}
      <div className="gcol">
        {/* Interactive Schedule Timeline (Video 00:10 - 00:14) */}
        <InteractiveScheduleTimelineWidget onOpenTasks={() => handleOpenSection('tasks')} />

        {/* Goal Mountain Summit Tracker (Video 00:15 - 00:17) */}
        <GoalMountainSummitWidget onOpenGoals={() => handleOpenSection('goals')} />

        {/* 3D Flippable Travel & Packing Luggage Cards (Video 00:18 - 00:21) */}
        <TravelPackingCardsWidget />

        {/* Emergency Piggy Bank with Gold Coins (Video 00:03, 00:27 - 00:30) */}
        <EmergencyPiggyBankWidget onOpenFinance={() => handleOpenSection('finance')} />

        {/* Walking Steps Elevation Tracker (Video 00:23 - 00:24) */}
        <WalkingStepsElevationWidget />

        {/* Aesthetic Interactive Lifestyle & Health Widgets */}
        <div className="aesthetic-widget-grid">
          <WaterGlassWidget />
          <SleepArcWidget />
        </div>

        {/* Daily Top 3 & Schedule Timeline (Matching video 00:06) */}
        <DailyScheduleWidget onOpenTasks={() => handleOpenSection('tasks')} />

        {/* Life Balance Concentric Tri-Rings */}
        <LifeBalanceWidget onOpenArea={(area) => handleOpenSection(area === 'mind' ? 'journal' : area === 'body' ? 'health' : 'career')} />

        {/* Polaroid Vision Board (Matching video 00:13) */}
        <VisionBoardWidget onOpenSection={handleOpenSection} />

        {/* The Year Board (2026 - 2028 goals) */}
        <YearBoardWidget onOpenSection={handleOpenSection} />

        {/* Smart Briefing Insights */}
        {brief.insights.length > 0 && (
          <div className="glass brief-card" style={{ ['--i' as any]: 1 }}>
            <div className="row between" style={{ marginBottom: 6 }}>
              <b className="card-kicker">خلاصهٔ هوشمند امروز</b>
              <small className="num">اوج تمرکز: حدود ساعت {fa(brief.peakHour)}</small>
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
                  <span aria-hidden="true" className="brief-arr">←</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="glass panel-pad" style={{ ['--i' as any]: 9 }}>
          <b className="card-kicker" style={{ display: 'block', marginBottom: 6 }}>ماموریت‌های امروز</b>
          <Quests />
        </div>

        <div className="glass panel-pad" style={{ ['--i' as any]: 10 }}>
          <b className="card-kicker" style={{ display: 'block', marginBottom: 6 }}>فعالیت ۳۵ روز اخیر</b>
          <Heat />
        </div>
      </div>

      {/* Desktop Right Column: Clock, Forest Tree, Bookshelf, Breathe & Zones */}
      <div className="gcol">
        <div className="glass hero2 hero-art neon" style={{ ['--i' as any]: 0 }}>
          <img
            src={ART.heroSky}
            alt=""
            aria-hidden="true"
            className="hero-bg-img"
            referrerPolicy="no-referrer"
          />
          <div className="hero-scrim" aria-hidden="true" />
          <div className="hero-dust" aria-hidden="true">
            {[...Array(10)].map((_, i) => (
              <i
                key={i}
                style={{
                  left: (i * 19 + 8) % 94 + '%',
                  top: (i * 23 + 12) % 80 + '%',
                  animationDelay: i * 0.45 + 's',
                  animationDuration: 3.5 + (i % 4) + 's',
                }}
              />
            ))}
          </div>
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
              <span className="num">🪙 {fa(s.coins)}</span>
              <span className="sep">·</span>
              <span className="num">🔥 {fa(s.streak)}</span>
            </div>
            <div className="meter thin" style={{ marginTop: 8 }}>
              <i style={{ width: Math.max(4, xp * 100) + '%' }} />
            </div>
          </div>
          <div className="hero-fg">
            <MoonOrb phase={moonPhase(now)} size={102} />
          </div>
        </div>

        {/* House Chores Spinning Wheel (Video 00:05, 00:33 - 00:34) */}
        <ChoresWheelWidget />

        {/* Family Birthdays with Candle Lighting (Video 00:31 - 00:32) */}
        <BirthdayCelebrationWidget />

        {/* Indoor Plants Care & Watering (Video 00:35 - 00:36) */}
        <PlantsWateringWidget />

        {/* Focus Meadow Garden (Video 00:06, 00:47 - 00:48) */}
        <FocusGardenWidget />

        {/* Year in Pixels Mood Grid (Video 00:07, 00:44 - 00:46) */}
        <YearInPixelsWidget />

        {/* Forest / Tree of Growth (Matching video 00:13, 00:14) */}
        <ForestTreeWidget />

        {/* 3D Wooden Bookshelf Widget with Cat & Candle (Matching video 00:09, 00:10) */}
        <WoodenBookshelfWidget onOpenLibrary={() => handleOpenSection('library')} />

        {/* Interactive Zen Breathe Lotus Mandala (Matching video 00:13) */}
        <BreatheMandalaWidget />


        <div className="stats">
          <button
            type="button"
            className="glass stat-btn"
            style={{ ['--i' as any]: 2 }}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            onClick={e => onOpen(zoneOf('tasks'), 'tasks', e)}
          >
            <Ring v={todayT.length ? done / todayT.length : 0} size={70} color="#8dffb8" label={fa(done)} />
            <small>کار انجام‌شده</small>
          </button>
          <button
            type="button"
            className="glass stat-btn"
            style={{ ['--i' as any]: 3 }}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            onClick={e => {
              up(d => {
                d.water[t] = (d.water[t] || 0) + 1
              })
              sfx.tap()
              burst(e.clientX, e.clientY, '#9fdcff')
              floatEmoji(e.clientX, e.clientY, '💧', 4)
              gain(1)
            }}
          >
            <Ring v={Math.min(1, (s.water[t] || 0) / 8)} size={70} color="#7fd6ff" label={fa(s.water[t] || 0)} />
            <small>لیوان آب (+۱)</small>
          </button>
          <button
            type="button"
            className="glass stat-btn"
            style={{ ['--i' as any]: 4 }}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            onClick={e => onOpen(zoneOf('today'), 'today', e)}
          >
            <Ring v={dayP} size={70} color="#ffd978" label={fa(Math.round(dayP * 100)) + '٪'} />
            <small>سپری‌شده از روز</small>
          </button>
        </div>

        <div className="glass nextcard sheen-hover" style={{ ['--i' as any]: 5 }}>
          {next ? (
            <>
              <div className="grow">
                <div className="meta-line">
                  <span>اقدام بعدی</span>
                  {next.time && (
                    <>
                      <span className="sep">·</span>
                      <span className="num">{fa(next.time)}</span>
                    </>
                  )}
                  <span className="sep">·</span>
                  <span>{next.cat || 'عمومی'}</span>
                </div>
                <b style={{ display: 'block', marginTop: 2 }}>{next.title}</b>
              </div>
              <button
                type="button"
                className="btn sm"
                onClick={e => {
                  up(d => {
                    d.tasks.find((k: any) => k.id === next.id).done = true
                  })
                  sfx.done()
                  burst(e.clientX, e.clientY, '#ffd978', 22)
                  floatEmoji(e.clientX, e.clientY, '⭐', 6)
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
                <small>با ریتم آرام پیش برو</small>
              </div>
              <button type="button" className="btn sm ghost" onClick={e => onOpen(zoneOf('tasks'), 'tasks', e)}>
                + کار تازه
              </button>
            </>
          )}
        </div>

        <div className="quick">
          {[
            ['کار تازه', '✅', (e: any) => onOpen(zoneOf('tasks'), 'tasks', e)],
            [
              'لیوان آب',
              '💧',
              (e: any) => {
                up(d => {
                  d.water[t] = (d.water[t] || 0) + 1
                })
                sfx.tap()
                burst(e.clientX, e.clientY, '#9fdcff')
                floatEmoji(e.clientX, e.clientY, '💧', 5)
                gain(1)
              },
            ],
            ['ژورنال', '📓', (e: any) => onOpen(zoneOf('journal'), 'journal', e)],
            ['دستیار ماه', '🌙', (e: any) => onOpen(zoneOf('moon'), 'moon', e)],
          ].map(([l, ic, f]: any, i: number) => (
            <button key={l} type="button" className="glass qbtn sheen-hover" style={{ ['--i' as any]: 6 + i }} onClick={f}>
              <span className="qic">{ic}</span>
              <small>{l}</small>
            </button>
          ))}
        </div>

        <div className="glass moodcard" style={{ ['--i' as any]: 8 }}>
          <div className="row between" style={{ marginBottom: 6 }}>
            <b className="card-kicker">حالت امروز چطور است؟</b>
            <small>{['', 'نیازمند آرامش', 'کمی خسته', 'متعادل', 'خوب', 'عالی'][s.health[t]?.mood || 0]}</small>
          </div>
          <div className="mood-row">
            {['😞', '😕', '😐', '🙂', '🤩'].map((m, i) => (
              <button
                key={m}
                type="button"
                className={'chip big mood-btn' + ((s.health[t]?.mood || 0) === i + 1 ? ' on' : '')}
                onClick={e => {
                  up(d => {
                    d.health[t] = { ...(d.health[t] || {}), mood: i + 1 }
                  })
                  sfx.tap()
                  burst(e.clientX, e.clientY, '#ffd978', 12)
                  floatEmoji(e.clientX, e.clientY, m, 3)
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {memKey && (
          <div className="glass panel-pad mem-card" style={{ ['--i' as any]: 2 }}>
            <small className="gold">از خاطرات تو · {fmtJ(memKey)}</small>
            <p style={{ margin: '6px 0 0' }}>«{(s.journal[memKey].mem || s.journal[memKey].grat).slice(0, 140)}»</p>
          </div>
        )}
        {nextEvs.length > 0 && (
          <div className="glass panel-pad" style={{ ['--i' as any]: 3 }}>
            <div className="row between" style={{ marginBottom: 4 }}>
              <b className="card-kicker">مناسبت‌های نزدیک</b>
              <button type="button" className="iconbtn" onClick={e => onOpen(zoneOf('events'), 'events', e)}>
                مشاهده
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
        <div className="zones-stack">
          {zones.map((z, gi) => {
            const zArt = ZONE_ART[z.id]
            return (
              <div key={z.id} className="glass grp grp-art" style={{ ['--c' as any]: z.color, ['--i' as any]: 4 + gi }}>
                {zArt && (
                  <div className="grp-banner" aria-hidden="true">
                    <img
                      src={zArt.src}
                      alt=""
                      referrerPolicy="no-referrer"
                      style={{
                        objectPosition: zArt.pos || 'center',
                        transform: zArt.zoom ? `scale(${zArt.zoom})` : undefined,
                      }}
                    />
                    <div className="grp-banner-scrim" />
                  </div>
                )}
                <div className="grp-inner">
                  <div className="grphead">
                    <span className="gi">{z.e}</span>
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
                          onPointerMove={tilt}
                          onPointerLeave={untilt}
                          onPointerUp={untilt}
                          onClick={e => {
                            burst(e.clientX, e.clientY, z.color, 18)
                            floatEmoji(e.clientX, e.clientY, v.ic, 3)
                            sfx.tap()
                            onOpen(z, id, e)
                          }}
                        >
                          {b ? <i className="badge num">{typeof b === 'number' ? fa(b) : b}</i> : null}
                          <span className="tile-ic">{v.ic}</span>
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
      </div>
    </div>
  )
}
