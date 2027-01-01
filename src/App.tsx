import {
  Search,
  Undo2,
  Moon as MoonIcon,
  Sun as SunIcon,
  SunMoon,
  Cloud,
  Calendar as CalendarIcon,
  Compass,
  Droplets,
  Wallet,
  BookOpen,
  LayoutGrid,
  Plus,
  X,
  Trophy,
  Sparkles,
  Stethoscope,
  Zap,
  ShieldCheck,
} from 'lucide-react'
import { useEffect, useState, useRef } from 'react'
import { undo, useLunar, level, xpFor, titleOf, frameFor, storageWarn, downloadBackup, get, update } from './store'
import { useCloudSync } from './cloudSync'
import { CloudAccountCard } from './CloudAccountCard'
import { Room, ZONES } from './Room'
import { Widget } from './Widgets'
import { Scene } from './Scene'
import { GlassHome } from './Glass'
import { Stars } from './Stars'
import { QuickAdd } from './QuickAdd'
import { Breathe } from './Breathe'
import { Events, dueMessages } from './Events'
import { Today } from './Today'
import { Insights } from './Insights'
import { Lock } from './Lock'
import { Boundary } from './ui'
import { fxState, burst, sfx, subscribeToast, ToastNotice } from './fx'
import { fa } from './jalali'
import { checkAiStatus } from './ai'
import { ZONE_ART } from './assets/art'
import { SectionIcon } from './SectionIcon'
import { Tasks, Calendar, Focus, Report } from './sec_plan'
import { Journal, Notes, Habits, Goals, Health, Meds, Cycle } from './sec_life'
import { Library, Beauty, Finance, Lists, Assistant, Player, Game, Settings, MiniPlayer } from './sec_more'
import { MedicalCareer, MigrationPhD, ResearchLab } from './sec_career'
import { AestheticAcademy, TechAI, LanguageStudio, RoyaProfileHub } from './sec_academy'
import { LIFE_AREAS } from './profile'

const SECTIONS: Record<string, { fa: string; en: string; ic: string; c: any }> = {
  tasks: { fa: 'کارها', en: 'Tasks', ic: '✅', c: Tasks },
  calendar: { fa: 'تقویم', en: 'Calendar', ic: '🗓️', c: Calendar },
  focus: { fa: 'تمرکز', en: 'Focus', ic: '⏳', c: Focus },
  report: { fa: 'گزارش', en: 'Report', ic: '📊', c: Report },
  journal: { fa: 'ژورنال ۱۸۰', en: 'Journal 180', ic: '📓', c: Journal },
  notes: { fa: 'یادداشت و استیکر', en: 'Notes', ic: '📝', c: Notes },
  habits: { fa: 'عادت‌ها', en: 'Habits', ic: '🌱', c: Habits },
  goals: { fa: 'اهداف', en: 'Goals', ic: '🧭', c: Goals },
  health: { fa: 'سلامت', en: 'Health', ic: '💧', c: Health },
  cycle: { fa: 'چرخه', en: 'Cycle', ic: '🌸', c: Cycle },
  meds: { fa: 'دارو', en: 'Meds', ic: '💊', c: Meds },
  today: { fa: 'امروز من', en: 'Today', ic: '📅', c: Today },
  insights: { fa: 'بینش‌ها', en: 'Insights', ic: '📈', c: Insights },
  events: { fa: 'مناسبت‌ها', en: 'Events', ic: '🎂', c: Events },
  breathe: { fa: 'تنفس', en: 'Breathe', ic: '🫧', c: Breathe },
  library: { fa: 'کتابخانه', en: 'Library', ic: '📚', c: Library },
  beauty: { fa: 'زیبایی', en: 'Beauty', ic: '🪞', c: Beauty },
  finance: { fa: 'مالی', en: 'Finance', ic: '💰', c: Finance },
  lists: { fa: 'لیست‌ها', en: 'Lists', ic: '🛒', c: Lists },
  medical: { fa: 'پزشکی', en: 'Medical', ic: '🩺', c: MedicalCareer },
  research: { fa: 'پژوهش', en: 'Research', ic: '🔬', c: ResearchLab },
  migration: { fa: 'مهاجرت ۲۰۲۸', en: 'PhD 2028', ic: '✈️', c: MigrationPhD },
  languages: { fa: 'زبان‌ها', en: 'Languages', ic: '🗣️', c: LanguageStudio },
  tech: { fa: 'هوش مصنوعی', en: 'Tech & AI', ic: '💻', c: TechAI },
  aesthetic: { fa: 'تزریق زیبایی', en: 'Aesthetics', ic: '💉', c: AestheticAcademy },
  profile: { fa: 'پروفایل رویا', en: 'Roya OS', ic: '👑', c: RoyaProfileHub },
  moon: { fa: 'دستیار ماه', en: 'Moon', ic: '🌙', c: Assistant },
  player: { fa: 'پخش‌کننده', en: 'Player', ic: '🎧', c: Player },
  game: { fa: 'بازی و دستاورد', en: 'Game', ic: '🏆', c: Game },
  settings: { fa: 'تنظیمات', en: 'Settings', ic: '⚙️', c: Settings },
}

const GROUP_OF = (id: string) => ZONES.find(z => z.tabs.includes(id)) || ZONES[0]
type Portal = { zone: any; tab: string; x: number; y: number; phase: 'in' | 'out' }

export default function App() {
  const [s] = useLunar()
  const cloud = useCloudSync()
  const st = s.settings
  const lang = st.lang
  const [portal, setPortal] = useState<Portal | null>(null)
  const [menu, setMenu] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [q, setQ] = useState('')
  const [zoom, setZoom] = useState(1)
  const swipe = useRef<any>(null)
  const [locked, setLocked] = useState(!!get().lock?.hash)
  const [qa, setQa] = useState(false)
  const [step, setStep] = useState(0)
  const [editHot, setEditHot] = useState(false)
  const [drag, setDrag] = useState('')
  const [toast, setToast] = useState('')
  const [xpToast, setXpToast] = useState<ToastNotice | null>(null)

  const startDrag = (id: string, e: any) => {
    e.preventDefault()
    setDrag(id)
    const mv = (ev: PointerEvent) => {
      const to = (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)
        ?.closest('[data-wid]')
        ?.getAttribute('data-wid')
      if (to && to !== id)
        update(d => {
          const a = d.settings.widgets
          const i = a.findIndex((x: any) => x.id === id)
          const j = a.findIndex((x: any) => x.id === to)
          if (i < 0 || j < 0) return
          const [m] = a.splice(i, 1)
          a.splice(j, 0, m)
        })
    }
    const up = () => {
      setDrag('')
      window.removeEventListener('pointermove', mv)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', mv)
    window.addEventListener('pointerup', up)
  }

  useEffect(() => {
    checkAiStatus()
    let timer: number | undefined
    const unsub = subscribeToast(notice => {
      setXpToast(notice)
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => setXpToast(null), 3200)
    })
    return () => {
      if (timer) window.clearTimeout(timer)
      unsub()
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setMenu(m => !m)
      } else if (e.key === 'Escape') {
        if (qa) setQa(false)
        else if (menu) setMenu(false)
        else if (portal) close()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    fxState.sound = st.sound
    fxState.reduce = st.reduce
    document.documentElement.dataset.theme = st.theme
    const mm = window.matchMedia?.('(prefers-color-scheme: dark)')
    const mode = st.mode === 'auto' ? (mm && !mm.matches ? 'light' : 'dark') : st.mode
    document.documentElement.dataset.mode = mode
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', mode === 'light' ? '#f1e7ff' : '#1a1040')
    document.documentElement.style.setProperty('--blur', (st.blur || 24) + 'px')
    document.documentElement.style.setProperty('--fs', (st.fs || 15) + 'px')
    document.documentElement.classList.toggle('reduce', st.reduce)
    document.documentElement.lang = lang === 'en' ? 'en' : 'fa'
  }, [st, lang])

  useEffect(() => {
    let t0 = 0
    const f = () => {
      if (document.hidden) t0 = Date.now()
      else if (t0 && Date.now() - t0 > 60000 && get().lock?.hash) setLocked(true)
    }
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])

  useEffect(() => {
    if (st.mode !== 'auto') return
    const mm = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mm) return
    const f = () => {
      document.documentElement.dataset.mode = mm.matches ? 'dark' : 'light'
    }
    mm.addEventListener?.('change', f)
    return () => mm.removeEventListener?.('change', f)
  }, [st.mode])

  useEffect(() => {
    const u = dueMessages(get())
    if (u.length) {
      setToast(u.slice(0, 3).join(' · '))
      setTimeout(() => setToast(''), 15000)
    }
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      const n = new Date()
      const hm = `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`
      const t = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`
      get().meds.forEach((m: any) => {
        if (m.time === hm && !m.done[t] && m.notified !== t + hm) {
          update(d => {
            d.meds.find((k: any) => k.id === m.id).notified = t + hm
          })
          setToast('وقت ' + m.name + ' است')
          setTimeout(() => setToast(''), 12000)
          sfx.end()
          try {
            if (Notification.permission === 'granted') new Notification('LUNAR', { body: 'وقت ' + m.name })
          } catch {}
        }
      })
    }, 20000)
    return () => clearInterval(id)
  }, [])

  const open = (zone: any, tab: string, e?: any) => {
    const x = e?.clientX ?? innerWidth / 2
    const y = e?.clientY ?? innerHeight / 2
    sfx.portal()
    setPortal({ zone, tab, x, y, phase: 'in' })
  }
  const close = () => {
    if (!portal) return
    setPortal({ ...portal, phase: 'out' })
    setTimeout(() => setPortal(null), 460)
  }
  const tapZone = (z: any, e: any) => {
    burst(e.clientX, e.clientY, z.color)
    sfx.tap()
    open(z, z.tabs[0], e)
  }

  const lv = level(s.xp)
  const prog = (s.xp - xpFor(lv)) / (xpFor(lv + 1) - xpFor(lv))
  const all = Object.entries(SECTIONS).filter(
    ([, v]) => !q || v.fa.includes(q) || v.en.toLowerCase().includes(q.toLowerCase())
  )
  const Cur = portal ? SECTIONS[portal.tab].c : null

  return (
    <div className="app">
      <div className="aurora" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <Stars />
      <header className="top">
        <div className={'avatar sm fr-' + frameFor(lv)} title="LUNAR">
          <img src="./icon-192.png" alt="LUNAR" className="app-brand-icon" />
        </div>
        <div className="grow">
          <div className="row between" style={{ gap: 6, flexWrap: 'nowrap' }}>
            <b style={{ whiteSpace: 'nowrap' }}>{lang === 'en' ? 'LUNAR · Roya' : 'LUNAR رویا'} · {fa(lv)}</b>
            <span className="num ell" style={{ fontSize: 12.5 }}>{titleOf(lv)} · {fa(s.streak)} روز</span>
          </div>
          <div className="meter thin">
            <i style={{ width: Math.max(3, prog * 100) + '%' }} />
          </div>
        </div>
        <button
          type="button"
          className={'x modebtn cloud-nav-btn' + (cloud.user ? ' connected' : '')}
          title="حساب کاربری و همگام‌سازی ابری"
          aria-label="cloud-account"
          onClick={() => setAccountOpen(true)}
        >
          {cloud.user?.photoURL ? (
            <img src={cloud.user.photoURL} alt="" className="top-user-av" referrerPolicy="no-referrer" />
          ) : (
            <Cloud size={17} />
          )}
          {cloud.user && <i className={`cloud-dot ${cloud.status}`} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="x modebtn"
          title="جست‌وجو (Ctrl+K)"
          aria-label="search"
          onClick={() => setMenu(true)}
        >
          <Search size={17} />
        </button>
        <button
          type="button"
          className="x modebtn"
          title="برگرداندن آخرین تغییر"
          aria-label="undo"
          onClick={() => {
            setToast(undo() ? 'آخرین تغییر برگردانده شد' : 'چیزی برای برگرداندن نیست')
            setTimeout(() => setToast(''), 3000)
          }}
        >
          <Undo2 size={17} />
        </button>
        <button
          type="button"
          className="x modebtn"
          title="تغییر حالت روشن/تیره"
          aria-label="mode"
          onClick={() => {
            const n = st.mode === 'dark' ? 'light' : st.mode === 'light' ? 'auto' : 'dark'
            update(d => {
              d.settings.mode = n
            })
            sfx.tap()
          }}
        >
          {st.mode === 'dark' ? <MoonIcon size={17} /> : st.mode === 'light' ? <SunIcon size={17} /> : <SunMoon size={17} />}
        </button>
      </header>

      {toast && (
        <div className="banner toast slidein" onClick={() => setToast('')}>
          {toast}
        </div>
      )}
      {xpToast && (
        <div className={`xp-toast-card glass ${xpToast.tone || 'xp'}`} role="status" onClick={() => setXpToast(null)}>
          <span className="xp-toast-icon">
            {xpToast.tone === 'trophy' ? <Trophy size={16} /> : <Sparkles size={16} />}
          </span>
          <div className="xp-toast-copy">
            <b>{xpToast.title}</b>
            {xpToast.subtitle && <small>{xpToast.subtitle}</small>}
          </div>
        </div>
      )}
      {storageWarn && (
        <div className="banner">
          حافظه رو به پُر شدن است. <button className="btn sm" onClick={downloadBackup}>پشتیبان</button>
        </div>
      )}

      <main>
        {st.layout === 'room' ? (
          <div className="room-layout">
            <div className="room-pane">
              <div className="zoombar">
                <button className="btn sm" onClick={() => setZoom(z => Math.max(1, +(z - 0.25).toFixed(2)))}>−</button>
                <small>{lang === 'en' ? 'Zoom' : 'زوم'}</small>
                <button className="btn sm" onClick={() => setZoom(z => Math.min(3, +(z + 0.25).toFixed(2)))}>+</button>
                <button className={'btn sm ' + (editHot ? '' : 'ghost')} onClick={() => setEditHot(!editHot)}>
                  {editHot ? 'ذخیرهٔ جای نقاط' : 'ویرایش نقاط'}
                </button>
                {editHot && (
                  <button className="btn sm ghost" onClick={() => update(d => { d.hotPos = {} })}>
                    پیش‌فرض
                  </button>
                )}
              </div>
              <Boundary name="room">
                <Room
                  onTap={tapZone}
                  lang={lang}
                  zoom={zoom}
                  setZoom={setZoom}
                  img={s.roomImg || ''}
                  pos={s.hotPos}
                  edit={editHot}
                  onMove={(id: string, p: number[]) =>
                    update(d => {
                      d.hotPos[id] = p
                    })
                  }
                />
              </Boundary>
            </div>
            <div className="widgets room-widgets">
              {st.widgets
                .filter((w: any) => w.on)
                .map((w: any) => (
                  <div
                    key={w.id}
                    data-wid={w.id}
                    className={'wg' + (w.wide ? ' wide' : '') + (w.id === 'sky' ? ' skywg' : '') + (drag === w.id ? ' dragging' : '')}
                  >
                    <div className="wh">
                      <button className="grip" onPointerDown={e => startDrag(w.id, e)} aria-label="move">⠿</button>
                      <button
                        onClick={() =>
                          update(d => {
                            const x = d.settings.widgets.find((q: any) => q.id === w.id)
                            x.wide = !x.wide
                          })
                        }
                      >
                        ↔
                      </button>
                      <button
                        onClick={() =>
                          update(d => {
                            d.settings.widgets.find((q: any) => q.id === w.id).on = false
                          })
                        }
                      >
                        ✕
                      </button>
                    </div>
                    <Boundary>
                      <Widget id={w.id} />
                    </Boundary>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <GlassHome zones={ZONES} sections={SECTIONS} lang={lang} onOpen={(z: any, tab: string, e: any) => open(z, tab, e)} />
        )}
      </main>

      <MiniPlayer />
      {!portal && !menu && !accountOpen && (
        <button className="fab" onClick={() => setQa(true)} aria-label="افزودن سریع" title="افزودن سریع هوشمند">
          <Plus size={24} strokeWidth={2.4} />
        </button>
      )}
      {qa && <QuickAdd onClose={() => setQa(false)} />}

      {accountOpen && (
        <div className="sheet center-sheet" onClick={() => setAccountOpen(false)}>
          <div className="glass account-sheet" onClick={e => e.stopPropagation()}>
            <div className="row between" style={{ marginBottom: 10 }}>
              <b style={{ fontSize: 16 }}>حساب و حافظهٔ ابری</b>
              <button type="button" className="x" onClick={() => setAccountOpen(false)} aria-label="بستن">
                <X size={18} />
              </button>
            </div>
            <CloudAccountCard compact />
          </div>
        </div>
      )}

      {!s.seen && (
        <div className="sheet center-sheet">
          <div className="glass onb">
            <div className="onb-icon-orb">
              {step === 0 && <MoonIcon size={34} />}
              {step === 1 && <Stethoscope size={34} />}
              {step === 2 && <Zap size={34} />}
              {step === 3 && <ShieldCheck size={34} />}
            </div>
            <h3>{['سلام رویا جان — به LUNAR خوش آمدی', 'سیستم زندگی شخصی و آکادمیک تو', 'افزودن سریع با یک جمله', 'داده‌هایت فقط مال توست'][step]}</h3>
            <p>
              {[
                'پلنر اختصاصی رویا با تقویم جلالی، اتاق جادویی زنده، موسیقی آرامش‌بخش داخلی و طراحی الهام‌گرفته از شب پرستاره.',
                'مسیر بالینی، پایان‌نامه سرطان پوست، PhD 2028، کتابخانه تزریق زیبایی، هوش مصنوعی و پروژهٔ ۱۸۰ همه در کنار هم بدون شلوغی.',
                'دکمهٔ ＋ یا میان‌بر Ctrl+K کار، نکتهٔ پزشکی، آب، خرید و یادداشت را فوری پیدا و ثبت می‌کند.',
                'اطلاعات شخصی‌ات روی همین دستگاه ذخیره می‌شود و هر زمان می‌توانی از بخش تنظیمات پشتیبان بگیری.',
              ][step]}
            </p>
            <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
              <button className="btn" onClick={() => (step < 3 ? setStep(step + 1) : update(d => { d.seen = true }))}>
                {step < 3 ? 'بعدی' : 'شروع'}
              </button>
              {step < 3 && (
                <button className="btn ghost" onClick={() => update(d => { d.seen = true })}>
                  رد کردن
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <nav className="dock" aria-label="ناوبری اصلی">
        {[
          { id: 'today', fa: 'امروز', en: 'Today', Icon: CalendarIcon },
          { id: 'goals', fa: 'اهداف', en: 'Goals', Icon: Compass },
          { id: 'health', fa: 'سلامت', en: 'Health', Icon: Droplets },
          { id: 'finance', fa: 'مالی', en: 'Finance', Icon: Wallet },
          { id: 'library', fa: 'کتابخانه', en: 'Library', Icon: BookOpen },
        ].map(({ id, fa: faLabel, en: enLabel, Icon }) => (
          <button
            key={id}
            type="button"
            className="dock-item-btn"
            onClick={e => {
              burst(e.clientX, e.clientY)
              open(GROUP_OF(id), id, e)
            }}
          >
            <Icon size={19} strokeWidth={1.9} />
            <small>{lang === 'en' ? enLabel : faLabel}</small>
          </button>
        ))}
        <button type="button" className="dock-item-btn" onClick={() => setMenu(true)}>
          <LayoutGrid size={19} strokeWidth={1.9} />
          <small>{lang === 'en' ? 'All' : 'همه'}</small>
        </button>
      </nav>

      {menu && (
        <div className="sheet" onClick={() => setMenu(false)}>
          <div className="sheetin" onClick={e => e.stopPropagation()}>
            <div className="sheet-grab" aria-hidden="true" />
            <div className="row between" style={{ marginBottom: 8 }}>
              <h3>همهٔ بخش‌ها و جست‌وجو</h3>
              <button className="x" onClick={() => setMenu(false)}>✕</button>
            </div>
            <input
              className="inp"
              autoFocus
              placeholder={lang === 'en' ? 'Search sections, tasks, notes…' : 'جست‌وجوی بخش‌ها، کارها، یادداشت‌ها، کتاب‌ها…'}
              value={q}
              onChange={e => setQ(e.target.value)}
            />
            {q.trim().length > 1 &&
              (() => {
                const k = q.trim().toLowerCase()
                const hit = (x: any) => String(x || '').toLowerCase().includes(k)
                const R: any[] = [
                  ...s.tasks.filter((x: any) => hit(x.title)).slice(0, 5).map((x: any) => ['✅', x.title, 'کارها', 'tasks']),
                  ...s.notes.filter((x: any) => hit(x.text)).slice(0, 4).map((x: any) => ['📝', x.text, 'یادداشت', 'notes']),
                  ...s.books.filter((x: any) => hit(x.title) || hit(x.author)).slice(0, 4).map((x: any) => ['📚', x.title, 'کتابخانه', 'library']),
                  ...s.shows.filter((x: any) => hit(x.title)).slice(0, 3).map((x: any) => ['🎬', x.title, 'تماشا', 'library']),
                  ...s.goals.filter((x: any) => hit(x.title)).slice(0, 4).map((x: any) => ['🧭', x.title, 'اهداف', 'goals']),
                  ...(s.events || []).filter((x: any) => hit(x.title)).slice(0, 3).map((x: any) => ['🎂', x.title, 'مناسبت‌ها', 'events']),
                  ...(s.shop || []).filter((x: any) => hit(x.t)).slice(0, 3).map((x: any) => ['🛒', x.t, 'خرید', 'lists']),
                  ...Object.entries(s.journal)
                    .filter(([, e]: any) => hit(e.text) || hit(e.mem) || hit(e.grat))
                    .slice(0, 4)
                    .map(([d, e]: any) => ['📓', d + ' — ' + (e.text || e.mem || e.grat).slice(0, 40), 'ژورنال', 'journal']),
                  ...s.fin.filter((x: any) => hit(x.note)).slice(0, 4).map((x: any) => ['💰', x.note, 'مالی', 'finance']),
                  ...(s.roya?.medical?.errors || []).filter((x: any) => hit(x.topic) || hit(x.mistake) || hit(x.takeaway)).slice(0, 4).map((x: any) => ['🩺', x.topic + ' — ' + x.takeaway, 'دفترچه خطاها', 'medical']),
                  ...(s.roya?.research?.papers || []).filter((x: any) => hit(x.title) || hit(x.topic)).slice(0, 4).map((x: any) => ['🔬', x.title, 'پژوهش', 'research']),
                  ...(s.roya?.migration?.applications || []).filter((x: any) => hit(x.university) || hit(x.country) || hit(x.supervisor)).slice(0, 4).map((x: any) => ['✈️', x.university + ' (' + x.country + ')', 'مهاجرت ۲۰۲۸', 'migration']),
                  ...LIFE_AREAS.filter(a => hit(a.title) || hit(a.focus)).slice(0, 4).map(a => [a.icon, a.title + ' — ' + a.focus, '۱۲ حوزه زندگی', 'profile']),
                ]
                return (
                  R.length > 0 && (
                    <div className="card" style={{ marginTop: 10 }}>
                      <small style={{ display: 'block', marginBottom: 4 }}>نتایج در داده‌های تو ({fa(R.length)})</small>
                      {R.map((r, i) => (
                        <button
                          key={i}
                          className="item"
                          style={{ width: '100%', textAlign: 'right' }}
                          onClick={e => {
                            setMenu(false)
                            setQ('')
                            open(GROUP_OF(r[3]), r[3], e)
                          }}
                        >
                          <span className="search-res-ic">
                            <SectionIcon id={r[3]} size={16} />
                          </span>
                          <span className="grow ell">{r[1]}</span>
                          <small>{r[2]}</small>
                        </button>
                      ))}
                    </div>
                  )
                )
              })()}
            <div className="menugrid">
              {all.map(([id, v]) => (
                <button
                  key={id}
                  onClick={e => {
                    setMenu(false)
                    setQ('')
                    open(GROUP_OF(id), id, e)
                  }}
                >
                  <span className="menu-ic-badge" style={{ color: GROUP_OF(id).color }}>
                    <SectionIcon id={id} size={22} color={GROUP_OF(id).color} />
                  </span>
                  <b>{v.fa}</b>
                  <small>{v.en}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {portal && Cur && (
        <div
          className={'portal ' + portal.phase}
          style={{
            backgroundImage: ZONE_ART[portal.zone.id]
              ? `linear-gradient(180deg, rgba(16,8,44,.76), rgba(14,7,40,.92)), url(${ZONE_ART[portal.zone.id].src})`
              : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            ['--px' as any]: portal.x + 'px',
            ['--py' as any]: portal.y + 'px',
            ['--pc' as any]: portal.zone.color,
          }}
        >
          <div className="pin">
            <div className="phead">
              <b className="inline-ic">
                <SectionIcon id={portal.zone.id} size={18} color={portal.zone.color} />
                <span>{lang === 'en' ? portal.zone.en : portal.zone.fa}</span>
              </b>
              <button className="btn ghost sm" onClick={close}>
                {lang === 'en' ? 'Close' : 'بستن'} ✕
              </button>
            </div>
            <div className="tabs">
              {portal.zone.tabs.map((t: string) => (
                <button key={t} className={'tab inline-ic' + (portal.tab === t ? ' on' : '')} onClick={() => setPortal({ ...portal, tab: t })}>
                  <SectionIcon id={t} size={14} />
                  <span>{SECTIONS[t].en && lang === 'en' ? SECTIONS[t].en : SECTIONS[t].fa}</span>
                </button>
              ))}
            </div>
            <div
              className="pbody"
              onTouchStart={e => {
                const t = e.touches[0]
                swipe.current = { x: t.clientX, y: t.clientY, top: (e.currentTarget as HTMLElement).scrollTop === 0 }
              }}
              onTouchEnd={e => {
                const sw = swipe.current
                if (!sw || !portal) return
                const t = e.changedTouches[0]
                const dx = t.clientX - sw.x
                const dy = t.clientY - sw.y
                swipe.current = null
                if ((e.target as HTMLElement).closest('input,textarea,.board,.stk,.week,.tabs')) return
                const tabs = portal.zone.tabs
                const i = tabs.indexOf(portal.tab)
                if (Math.abs(dx) > 80 && Math.abs(dy) < 50) {
                  const n = dx < 0 ? i + 1 : i - 1
                  if (tabs[n]) {
                    sfx.tap()
                    setPortal({ ...portal, tab: tabs[n] })
                  }
                } else if (dy > 130 && Math.abs(dx) < 60 && sw.top) close()
              }}
            >
              {st.layout === 'room' && st.sceneMode !== 'photo' && (
                <Scene zone={portal.zone} onPick={(t: string) => setPortal({ ...portal, tab: t })} />
              )}
              {st.layout === 'room' && st.sceneMode === 'photo' && portal.zone.hero && (
                <div className="hero">
                  <img
                    src={`./scenes/${portal.zone.hero}`}
                    alt={portal.zone.fa}
                    draggable={false}
                    onError={e => {
                      ;(e.currentTarget.parentElement as HTMLElement).style.display = 'none'
                    }}
                  />
                </div>
              )}
              <div key={portal.tab} className="slidein">
                <Boundary>
                  <Cur />
                </Boundary>
              </div>
            </div>
          </div>
        </div>
      )}

      {locked && <Lock onUnlock={() => setLocked(false)} />}
    </div>
  )
}
