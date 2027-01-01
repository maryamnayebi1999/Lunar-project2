import { useState, useMemo, useEffect } from 'react'
import {
  Flag,
  Plus,
  Check,
  RotateCcw,
  Plane,
  Coins,
  Sparkles,
  Cake,
  Droplets,
  Sprout,
  Clock,
  Footprints,
  ChevronLeft,
  Compass,
  CalendarHeart,
  Flower2,
  Grid3x3,
  Trash2,
  ArrowRightLeft,
  Timer,
  Play,
  Pause,
  BookOpen,
  Wallet,
  Bell,
  Undo2,
  NotebookPen,
  Pencil,
  ListChecks,
  X,
} from 'lucide-react'
import { useLunar, gain } from './store'
import { fa, todayIso } from './jalali'
import { getUnifiedBookshelf } from './libraryHelpers'
import { sfx, burst, floatEmoji, confetti, emitToast } from './fx'
import {
  DEFAULT_PLANNER_WIDGETS,
  FlowerKind,
  FocusFlower,
  formatMinutesRange,
  PlannerWidgetsState,
  computeHourlyOccupancy,
  formatTimerMmSs,
  SavingsJar,
  UpcomingBill,
  DailyCheckListGroup,
} from './plannerDefaults'

function getPlanner(s: any): PlannerWidgetsState {
  return s?.planner || DEFAULT_PLANNER_WIDGETS()
}

/* ========================================================
   1. Goal Mountain Summit Tracker (Persisted to s.planner)
   ======================================================== */
export function GoalMountainSummitWidget({ onOpenGoals }: { onOpenGoals?: () => void }) {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const goals = p.summitGoals?.length ? p.summitGoals : DEFAULT_PLANNER_WIDGETS().summitGoals
  const activeIdx = Math.min(Math.max(0, p.activeSummitIndex || 0), goals.length - 1)
  const curGoal = goals[activeIdx]

  const [newStepText, setNewStepText] = useState('')
  const [showAddStep, setShowAddStep] = useState(false)

  const doneCount = curGoal.steps.filter(st => st.done).length
  const totalSteps = Math.max(1, curGoal.steps.length)
  const progressPct = Math.round((doneCount / totalSteps) * 100)

  const switchGoal = () => {
    sfx.tap()
    up(d => {
      const nextIdx = ((d.planner?.activeSummitIndex || 0) + 1) % goals.length
      d.planner.activeSummitIndex = nextIdx
    })
  }

  const toggleStep = (stepId: number, e: any) => {
    let willBe = false
    up(d => {
      const g = d.planner.summitGoals[activeIdx]
      const target = g?.steps.find((st: any) => st.id === stepId)
      if (!target) return
      willBe = !target.done
      target.done = willBe
    })
    if (willBe) {
      sfx.done()
      burst(e.clientX || 240, e.clientY || 240, curGoal.accent || '#ffd978', 16)
      gain(15, 3)
    } else {
      sfx.tap()
    }
  }

  const handleAddStep = (e: any) => {
    e.preventDefault()
    if (!newStepText.trim()) return
    up(d => {
      const g = d.planner.summitGoals[activeIdx]
      g.steps.push({ id: Date.now(), text: newStepText.trim(), done: false })
    })
    setNewStepText('')
    setShowAddStep(false)
    sfx.tap()
  }

  const trailLen = 210
  const dashOffset = trailLen - (trailLen * progressPct) / 100

  return (
    <section className="glass vcard mountain-summit-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Flag size={13} />
            <span>نقشهٔ فتح قله</span>
          </span>
          <h3 className="vcard-title">{curGoal.title}</h3>
          <div className="meta-line">
            <span>{curGoal.category}</span>
            <span className="sep">·</span>
            <span>هدف: {curGoal.targetDate}</span>
          </div>
        </div>
        <div className="vcard-actions">
          <button type="button" className="btn sm ghost" onClick={switchGoal} title="تغییر قله">
            <ArrowRightLeft size={14} />
            <span>هدف بعدی</span>
          </button>
          {onOpenGoals && (
            <button type="button" className="iconbtn" onClick={onOpenGoals}>
              <span>همه</span>
              <ChevronLeft size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="mountain-stage-wrap">
        <svg viewBox="0 0 460 165" className="mountain-svg" aria-hidden="true">
          <defs>
            <linearGradient id="mtnSkyV2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#3b2667" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="mtnPeakV2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={curGoal.accent || '#a78bfa'} />
              <stop offset="55%" stopColor="#312e81" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="mtnSnowV2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e0e7ff" />
            </linearGradient>
          </defs>
          <rect width="460" height="165" fill="url(#mtnSkyV2)" rx="14" />
          {/* Ambient stars */}
          <circle cx="58" cy="30" r="1.4" fill="#fff" opacity="0.7" />
          <circle cx="110" cy="48" r="1" fill="#fde68a" opacity="0.6" />
          <circle cx="342" cy="28" r="1.5" fill="#fff" opacity="0.75" />
          <circle cx="406" cy="54" r="1.2" fill="#e9d5ff" opacity="0.65" />
          {/* Far mountain silhouettes */}
          <path d="M 0 165 L 88 94 L 166 140 L 298 86 L 392 138 L 460 100 L 460 165 Z" fill="#1e1b4b" opacity="0.65" />
          {/* Hero peak */}
          <path d="M 38 165 L 228 24 L 422 165 Z" fill="url(#mtnPeakV2)" />
          <path d="M 228 24 L 315 165 L 422 165 Z" fill="#0f172a" opacity="0.28" />
          {/* Snow cap */}
          <path d="M 190 52 L 228 24 L 266 52 L 245 62 L 228 54 L 210 64 Z" fill="url(#mtnSnowV2)" />
          {/* Base dashed path */}
          <path d="M 76 154 Q 140 132 168 104 T 228 38" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="3" strokeDasharray="5 5" />
          {/* Active lit trail */}
          <path
            d="M 76 154 Q 140 132 168 104 T 228 38"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={trailLen}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(.22,1,.36,1)' }}
          />
          {/* Dynamic camp nodes */}
          {[
            { cx: 108, cy: 140, th: 25 },
            { cx: 156, cy: 112, th: 50 },
            { cx: 194, cy: 76, th: 75 },
          ].map((c, idx) => (
            <circle
              key={idx}
              cx={c.cx}
              cy={c.cy}
              r={progressPct >= c.th ? 5.5 : 4}
              fill={progressPct >= c.th ? '#fbbf24' : 'rgba(255,255,255,0.35)'}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}
          {/* Summit Flag */}
          <line x1="228" y1="32" x2="228" y2="10" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="228,10 256,17 228,24" fill="#fbbf24" />
        </svg>

        <div className="summit-elevation-badge">
          <span className="num">{fa(progressPct)}٪</span>
          <small>فتح‌شده</small>
        </div>
      </div>

      <div className="summit-checklist">
        {curGoal.steps.map((step, idx) => (
          <button
            key={step.id}
            type="button"
            className={'summit-step-row' + (step.done ? ' done' : '')}
            onClick={e => toggleStep(step.id, e)}
          >
            <span className={'tick' + (step.done ? ' on' : '')}>
              {step.done && <Check size={12} strokeWidth={3} />}
            </span>
            <span className="step-num num">{fa(idx + 1)}.</span>
            <span className="step-text ell grow">{step.text}</span>
          </button>
        ))}
      </div>

      {showAddStep ? (
        <form onSubmit={handleAddStep} className="row" style={{ marginTop: 10, gap: 6 }}>
          <input
            type="text"
            className="inp sm grow"
            placeholder="گام تازه تا قله…"
            value={newStepText}
            onChange={e => setNewStepText(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn sm">ثبت</button>
          <button type="button" className="btn sm ghost" onClick={() => setShowAddStep(false)}>لغو</button>
        </form>
      ) : (
        <div className="row between" style={{ marginTop: 10 }}>
          <button type="button" className="btn sm ghost" onClick={() => setShowAddStep(true)}>
            <Plus size={14} />
            <span>افزودن گام</span>
          </button>
          <small className="num gold">
            {fa(doneCount)} از {fa(curGoal.steps.length)} گام
          </small>
        </div>
      )}
    </section>
  )
}

/* ========================================================
   2. 3D Flippable Travel & Packing Cards (Persisted)
   ======================================================== */
const TRAVEL_THEMES: Record<string, { bg: string; wave: string; accent: string }> = {
  coast: { bg: 'linear-gradient(145deg, #0f766e 0%, #115e59 55%, #134e4a 100%)', wave: '#5eead4', accent: '#99f6e4' },
  rose: { bg: 'linear-gradient(145deg, #be185d 0%, #9d174d 55%, #500724 100%)', wave: '#f9a8d4', accent: '#fbcfe8' },
  alpine: { bg: 'linear-gradient(145deg, #3730a3 0%, #312e81 60%, #1e1b4b 100%)', wave: '#c7d2fe', accent: '#e0e7ff' },
  city: { bg: 'linear-gradient(145deg, #6d28d9 0%, #4c1d95 60%, #2e1065 100%)', wave: '#d8b4fe', accent: '#f3e8ff' },
}

export function TravelPackingCardsWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const trips = p.travelCards?.length ? p.travelCards : DEFAULT_PLANNER_WIDGETS().travelCards
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({})
  const [newLuggageItem, setNewLuggageItem] = useState('')
  const [activeAddId, setActiveAddId] = useState<string | null>(null)
  const [addingTrip, setAddingTrip] = useState(false)
  const [tripDest, setTripDest] = useState('')
  const [tripDate, setTripDate] = useState('')
  const [tripDays, setTripDays] = useState('21')
  const [tripTheme, setTripTheme] = useState<'coast' | 'rose' | 'alpine' | 'city'>('alpine')

  const flipCard = (id: string) => {
    sfx.page()
    setFlippedIds(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const toggleLuggage = (tripId: string, itemId: number, e: any) => {
    e.stopPropagation()
    let packedNow = false
    up(d => {
      const tr = d.planner.travelCards.find((x: any) => x.id === tripId)
      const it = tr?.luggage.find((l: any) => l.id === itemId)
      if (!it) return
      packedNow = !it.packed
      it.packed = packedNow
    })
    if (packedNow) {
      sfx.done()
      burst(e.clientX || 200, e.clientY || 200, '#5eead4', 12)
    } else {
      sfx.tap()
    }
  }

  const addLuggageItem = (tripId: string, e: any) => {
    e.preventDefault()
    if (!newLuggageItem.trim()) return
    up(d => {
      const tr = d.planner.travelCards.find((x: any) => x.id === tripId)
      if (tr) tr.luggage.push({ id: Date.now(), item: newLuggageItem.trim(), packed: false })
    })
    setNewLuggageItem('')
    setActiveAddId(null)
    sfx.tap()
  }

  const removeLuggageItem = (tripId: string, itemId: number, e: any) => {
    e.stopPropagation()
    up(d => {
      const tr = d.planner.travelCards.find((x: any) => x.id === tripId)
      if (tr) tr.luggage = tr.luggage.filter((l: any) => l.id !== itemId)
    })
    sfx.tap()
  }

  const addTrip = (e: any) => {
    e.preventDefault()
    if (!tripDest.trim()) return
    up(d => {
      d.planner.travelCards.push({
        id: `trip-${Date.now()}`,
        destination: tripDest.trim(),
        date: tripDate.trim() || 'به‌زودی',
        daysLeft: Math.max(1, parseInt(tripDays, 10) || 14),
        theme: tripTheme,
        luggage: [
          { id: Date.now() + 1, item: 'مدارک شناسایی و بلیت', packed: false },
          { id: Date.now() + 2, item: 'شارژر و پاوربانک', packed: false },
        ],
      })
    })
    setTripDest('')
    setTripDate('')
    setTripDays('21')
    setAddingTrip(false)
    sfx.done()
    gain(5)
  }

  const removeTrip = (tripId: string) => {
    if (trips.length <= 1) return
    up(d => {
      d.planner.travelCards = d.planner.travelCards.filter((x: any) => x.id !== tripId)
    })
    sfx.tap()
  }

  return (
    <section className="glass vcard travel-packing-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Plane size={13} />
            <span>سفرها و رویدادها</span>
          </span>
          <h3 className="vcard-title">کارت‌های چمدان هوشمند</h3>
          <small style={{ opacity: 0.78 }}>روی هر کارت بزن تا فهرست وسایل باز شود</small>
        </div>
        <button type="button" className="btn sm ghost" onClick={() => setAddingTrip(a => !a)}>
          <Plus size={14} />
          <span>سفر جدید</span>
        </button>
      </div>

      {addingTrip && (
        <form onSubmit={addTrip} className="inline-add-box" style={{ marginBottom: 10 }}>
          <input className="inp sm" placeholder="مقصد سفر یا رویداد…" value={tripDest} onChange={e => setTripDest(e.target.value)} autoFocus />
          <input className="inp sm" placeholder="تاریخ (مثلاً ۱۵ فروردین)" value={tripDate} onChange={e => setTripDate(e.target.value)} />
          <input className="inp sm num" type="number" min="1" placeholder="روز مانده" value={tripDays} onChange={e => setTripDays(e.target.value)} />
          <div className="row" style={{ gap: 5 }}>
            {(['coast', 'rose', 'alpine', 'city'] as const).map(th => (
              <button
                key={th}
                type="button"
                className={'chip sm' + (tripTheme === th ? ' on' : '')}
                onClick={() => setTripTheme(th)}
                style={{ background: TRAVEL_THEMES[th].bg, color: '#fff' }}
              >
                {th === 'coast' ? 'ساحل' : th === 'rose' ? 'رویداد' : th === 'alpine' ? 'کوه' : 'شهر'}
              </button>
            ))}
          </div>
          <button type="submit" className="btn sm">ذخیره سفر</button>
        </form>
      )}

      <div className="travel-cards-grid">
        {trips.map(trip => {
          const isFlipped = !!flippedIds[trip.id]
          const pal = TRAVEL_THEMES[trip.theme] || TRAVEL_THEMES.coast
          const total = trip.luggage.length
          const packedCount = trip.luggage.filter(l => l.packed).length
          const pct = Math.round((packedCount / Math.max(1, total)) * 100)

          return (
            <div key={trip.id} className={'flip-container' + (isFlipped ? ' is-flipped' : '')}>
              <div className="flipper">
                <div className="card-front" style={{ background: pal.bg }} onClick={() => flipCard(trip.id)}>
                  <svg viewBox="0 0 260 120" className="postcard-art" aria-hidden="true">
                    <circle cx="205" cy="34" r="22" fill={pal.accent} opacity="0.22" />
                    <path d="M0 92 Q65 66 130 88 T260 76 L260 120 L0 120 Z" fill={pal.wave} opacity="0.22" />
                    <path d="M0 104 Q75 84 150 100 T260 92 L260 120 L0 120 Z" fill={pal.wave} opacity="0.34" />
                  </svg>
                  <div className="postcard-top">
                    <span className="trip-date num">{trip.date}</span>
                    <Compass size={18} style={{ opacity: 0.85 }} />
                  </div>
                  <div className="postcard-bottom">
                    <h4 className="trip-dest">{trip.destination}</h4>
                    <div className="meta-line" style={{ color: pal.accent }}>
                      <span className="num">{fa(trip.daysLeft)} روز مانده</span>
                      <span className="sep">·</span>
                      <span className="num">{fa(pct)}٪ آماده</span>
                    </div>
                  </div>
                </div>

                <div className="card-back" onClick={e => e.stopPropagation()}>
                  <div className="row between back-header">
                    <div className="grow" style={{ minWidth: 0 }}>
                      <b className="ell">{trip.destination}</b>
                      <small className="num" style={{ display: 'block', opacity: 0.78 }}>
                        {fa(packedCount)} از {fa(total)} آماده ({fa(pct)}٪)
                      </small>
                    </div>
                    <div className="row" style={{ gap: 4 }}>
                      {trips.length > 1 && (
                        <button type="button" className="iconbtn sm" onClick={() => removeTrip(trip.id)} title="حذف سفر" aria-label={`حذف ${trip.destination}`}>
                          <Trash2 size={12} />
                        </button>
                      )}
                      <button type="button" className="iconbtn sm" onClick={() => flipCard(trip.id)}>
                        <RotateCcw size={13} />
                        <span>برگشت</span>
                      </button>
                    </div>
                  </div>

                  <div className="luggage-list">
                    {trip.luggage.map(item => (
                      <div key={item.id} className={'luggage-row' + (item.packed ? ' packed' : '')}>
                        <button
                          type="button"
                          className="row grow"
                          style={{ gap: 8, background: 'none', border: 'none', padding: 0, minHeight: 'unset', textAlign: 'right', color: 'inherit' }}
                          onClick={e => toggleLuggage(trip.id, item.id, e)}
                        >
                          <span className={'tick sm' + (item.packed ? ' on' : '')}>
                            {item.packed && <Check size={11} strokeWidth={3} />}
                          </span>
                          <span className="luggage-text ell grow">{item.item}</span>
                        </button>
                        <button
                          type="button"
                          className="x"
                          style={{ padding: 2 }}
                          onClick={e => removeLuggageItem(trip.id, item.id, e)}
                          aria-label={`حذف ${item.item}`}
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {activeAddId === trip.id ? (
                    <form onSubmit={e => addLuggageItem(trip.id, e)} className="row" style={{ gap: 5, marginTop: 6 }}>
                      <input
                        type="text"
                        className="inp sm grow"
                        placeholder="وسیله جدید…"
                        value={newLuggageItem}
                        onChange={e => setNewLuggageItem(e.target.value)}
                        autoFocus
                      />
                      <button type="submit" className="btn sm">+</button>
                      <button type="button" className="btn sm ghost" onClick={() => setActiveAddId(null)}>×</button>
                    </form>
                  ) : (
                    <button type="button" className="btn sm ghost" style={{ marginTop: 6 }} onClick={() => setActiveAddId(trip.id)}>
                      <Plus size={13} />
                      <span>افزودن به چمدان</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ========================================================
   3. Multi-Jar Savings & Upcoming Bills (Llena el frasco + Pagos)
   ======================================================== */
export function EmergencyPiggyBankWidget({ onOpenFinance }: { onOpenFinance?: () => void }) {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const def = DEFAULT_PLANNER_WIDGETS()
  const jars: SavingsJar[] = p.savingsJars?.length ? p.savingsJars : def.savingsJars
  const bills: UpcomingBill[] = p.upcomingBills?.length ? p.upcomingBills : def.upcomingBills
  const [selectedJarId, setSelectedJarId] = useState<string>(jars[0]?.id || 'emergency')
  const [droppingJarId, setDroppingJarId] = useState<string | null>(null)
  const [editingJar, setEditingJar] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editTarget, setEditTarget] = useState('')
  const [editWeekly, setEditWeekly] = useState('')
  const [addingBill, setAddingBill] = useState(false)
  const [billTitle, setBillTitle] = useState('')
  const [billAmount, setBillAmount] = useState('')
  const [billDays, setBillDays] = useState('5')

  const activeJar = jars.find(j => j.id === selectedJarId) || jars[0]
  const activePct = Math.min(120, Math.round((activeJar.saved / Math.max(1, activeJar.target)) * 100))

  const startEditJar = () => {
    setEditTitle(activeJar.title)
    setEditTarget(String(Math.round(activeJar.target / 1000000)))
    setEditWeekly(String(Math.round((activeJar.weeklyTarget || 1000000) / 1000)))
    setEditingJar(e => !e)
  }

  const saveJarEdit = (e: any) => {
    e.preventDefault()
    up(d => {
      const tj = d.planner.savingsJars?.find((x: any) => x.id === activeJar.id)
      if (!tj) return
      if (editTitle.trim()) tj.title = editTitle.trim()
      const tm = parseFloat(editTarget)
      if (Number.isFinite(tm) && tm > 0) tj.target = Math.round(tm * 1000000)
      const wk = parseFloat(editWeekly)
      if (Number.isFinite(wk) && wk > 0) tj.weeklyTarget = Math.round(wk * 1000)
    })
    setEditingJar(false)
    sfx.tap()
  }

  const addBill = (e: any) => {
    e.preventDefault()
    if (!billTitle.trim()) return
    const amt = Math.max(10000, (parseInt(billAmount, 10) || 300) * 1000)
    up(d => {
      if (!Array.isArray(d.planner.upcomingBills)) d.planner.upcomingBills = []
      d.planner.upcomingBills.push({
        id: Date.now(),
        title: billTitle.trim(),
        amount: amt,
        dueDays: Math.max(1, parseInt(billDays, 10) || 5),
        paid: false,
      })
    })
    setBillTitle('')
    setBillAmount('')
    setBillDays('5')
    setAddingBill(false)
    sfx.tap()
  }

  const removeBill = (billId: number) => {
    up(d => {
      d.planner.upcomingBills = (d.planner.upcomingBills || []).filter((x: any) => x.id !== billId)
    })
    sfx.tap()
  }

  const depositToJar = (jarId: string, amount: number, e: any) => {
    const cur = jars.find(j => j.id === jarId) || activeJar
    const prev = cur.saved
    const nextVal = prev + amount
    setSelectedJarId(jarId)
    up(d => {
      const targetJar = d.planner.savingsJars?.find((x: any) => x.id === jarId)
      if (targetJar) {
        targetJar.saved = Math.max(0, nextVal)
        targetJar.lastDeposit = amount
      }
      if (jarId === 'emergency' && d.planner.piggy) {
        d.planner.piggy.saved = Math.max(0, nextVal)
        d.planner.piggy.deposits = [
          { id: Date.now(), amount, date: 'امروز' },
          ...(d.planner.piggy.deposits || []).slice(0, 5),
        ]
      }
    })
    setDroppingJarId(jarId)
    window.setTimeout(() => setDroppingJarId(prevId => (prevId === jarId ? null : prevId)), 700)
    sfx.coin()
    const rect = e.currentTarget?.getBoundingClientRect?.()
    const x = e.clientX || (rect ? rect.left + rect.width / 2 : 200)
    const y = e.clientY || (rect ? rect.top + rect.height / 2 : 200)
    burst(x, y, cur.color || '#fbbf24', 16)
    floatEmoji(x, y, '🪙', 3)
    gain(10, 2)
    if (nextVal >= cur.target && prev < cur.target) {
      confetti()
      emitToast('هدف شیشهٔ پس‌انداز کامل شد!', cur.title, 'trophy')
    }
  }

  const undoLastDeposit = () => {
    const amt = activeJar.lastDeposit || 0
    if (!amt) return
    up(d => {
      const targetJar = d.planner.savingsJars?.find((x: any) => x.id === activeJar.id)
      if (targetJar) {
        targetJar.saved = Math.max(0, targetJar.saved - amt)
        targetJar.lastDeposit = 0
      }
      if (activeJar.id === 'emergency' && d.planner.piggy) {
        d.planner.piggy.saved = Math.max(0, d.planner.piggy.saved - amt)
      }
    })
    sfx.tap()
  }

  const toggleBill = (billId: number, e: any) => {
    let becamePaid = false
    up(d => {
      const b = d.planner.upcomingBills?.find((x: any) => x.id === billId)
      if (b) {
        becamePaid = !b.paid
        b.paid = becamePaid
      }
    })
    if (becamePaid) {
      sfx.done()
      burst(e.clientX || 200, e.clientY || 200, '#34d399', 14)
      gain(8)
    } else {
      sfx.tap()
    }
  }

  const pendingBillsCount = bills.filter(b => !b.paid).length

  return (
    <section className="glass vcard piggy-bank-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Coins size={13} />
            <span>شیشه‌های پس‌انداز و مالی</span>
          </span>
          <h3 className="vcard-title">شیشه را پر کن</h3>
          <small style={{ opacity: 0.78 }}>روی هر شیشه بزن یا سریع واریز کن</small>
        </div>
        <div className="vcard-actions">
          {onOpenFinance && (
            <button type="button" className="iconbtn" onClick={onOpenFinance}>
              <span>جزئیات مالی</span>
              <ChevronLeft size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Multi-Jar Cards Grid */}
      <div className="multi-jars-grid">
        {jars.map(jar => {
          const pct = Math.min(100, Math.round((jar.saved / Math.max(1, jar.target)) * 100))
          const isSelected = jar.id === activeJar.id
          const isDropping = droppingJarId === jar.id
          return (
            <div
              key={jar.id}
              className={'mini-jar-card' + (isSelected ? ' selected' : '')}
              style={{ ['--jar-c' as any]: jar.color }}
              onClick={() => {
                setSelectedJarId(jar.id)
                setEditingJar(false)
                sfx.tap()
              }}
            >
              <div className="jar-card-head">
                <b className="jar-title-ell" title={jar.title}>{jar.title}</b>
                <span className="jar-pct-pill num" style={{ color: jar.color, borderColor: `${jar.color}55` }}>
                  {fa(pct)}٪
                </span>
              </div>

              <div className="mini-jar-stage">
                <div className="piggy-glass-jar compact">
                  <div className="jar-lid" />
                  <div className="jar-neck" />
                  <div className="jar-body">
                    <div
                      className="jar-fill"
                      style={{
                        height: `${Math.min(94, Math.max(10, pct))}%`,
                        background: `linear-gradient(180deg, ${jar.color}, ${jar.color}aa)`,
                      }}
                    />
                    {isDropping && <span className="dropping-coin">🪙</span>}
                  </div>
                </div>
                <div className="mini-jar-meta num">
                  <strong>{fa((jar.saved / 1000000).toFixed(1))}M</strong>
                  <small>از {fa((jar.target / 1000000).toFixed(1))}M</small>
                  <span className="jar-deadline">{fa(jar.daysLeft)} روز مانده</span>
                  <span className="jar-weekly-rate">+{fa(Math.round((jar.weeklyTarget || 1000000) / 1000))}k / هفته</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Active Jar Controls */}
      <div className="active-jar-panel">
        <div className="row between" style={{ marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
          <div>
            <b style={{ fontSize: 13 }}>{activeJar.title}</b>
            <small className="num" style={{ display: 'block', opacity: 0.78 }}>
              {fa(activeJar.saved.toLocaleString('fa-IR'))} از {fa(activeJar.target.toLocaleString('fa-IR'))} تومان ({fa(activePct)}٪)
            </small>
          </div>
          <div className="row" style={{ gap: 6 }}>
            {activeJar.lastDeposit ? (
              <button type="button" className="btn sm ghost" onClick={undoLastDeposit} title="برگرداندن آخرین واریز">
                <Undo2 size={13} />
                <span>بازگشت</span>
              </button>
            ) : null}
            <button type="button" className="btn sm ghost" onClick={startEditJar} title="ویرایش هدف شیشه">
              <Pencil size={13} />
              <span>ویرایش</span>
            </button>
          </div>
        </div>

        {editingJar && (
          <form onSubmit={saveJarEdit} className="inline-add-box" style={{ marginBottom: 10 }}>
            <input className="inp sm" placeholder="نام شیشه" value={editTitle} onChange={e => setEditTitle(e.target.value)} />
            <input className="inp sm num" type="number" step="0.5" placeholder="هدف (میلیون)" value={editTarget} onChange={e => setEditTarget(e.target.value)} />
            <input className="inp sm num" type="number" step="50" placeholder="هفتگی (هزار ت)" value={editWeekly} onChange={e => setEditWeekly(e.target.value)} />
            <button type="submit" className="btn sm">ذخیره</button>
          </form>
        )}

        <div className="piggy-deposit-buttons">
          {[
            { amount: 250000, label: '+۲۵۰ هزار' },
            { amount: 500000, label: '+۵۰۰ هزار' },
            { amount: 1500000, label: '+۱٫۵ میلیون' },
          ].map(opt => (
            <button key={opt.amount} type="button" className="btn sm" onClick={e => depositToJar(activeJar.id, opt.amount, e)}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Upcoming Bills / Pagos próximos */}
      <div className="upcoming-bills-box">
        <div className="row between" style={{ marginBottom: 8 }}>
          <span className="vcard-eyebrow" style={{ marginBottom: 0 }}>
            <Bell size={13} />
            <span>پرداخت‌های پیش‌رو</span>
          </span>
          <div className="row" style={{ gap: 8 }}>
            <small className="num" style={{ opacity: 0.78 }}>
              {pendingBillsCount === 0 ? 'همه تسویه شد' : `${fa(pendingBillsCount)} مورد در انتظار`}
            </small>
            <button type="button" className="btn sm ghost" onClick={() => setAddingBill(a => !a)}>
              <Plus size={12} />
              <span>پرداخت</span>
            </button>
          </div>
        </div>

        {addingBill && (
          <form onSubmit={addBill} className="inline-add-box" style={{ marginBottom: 8 }}>
            <input className="inp sm" placeholder="عنوان قبض یا هزینه…" value={billTitle} onChange={e => setBillTitle(e.target.value)} autoFocus />
            <input className="inp sm num" type="number" placeholder="مبلغ (هزار تومان)" value={billAmount} onChange={e => setBillAmount(e.target.value)} />
            <input className="inp sm num" type="number" min="1" placeholder="روز تا سررسید" value={billDays} onChange={e => setBillDays(e.target.value)} />
            <button type="submit" className="btn sm">افزودن</button>
          </form>
        )}

        <div className="bills-list">
          {bills.map(bill => (
            <div key={bill.id} className={'bill-row' + (bill.paid ? ' paid' : '')}>
              <button
                type="button"
                className={'tick sm' + (bill.paid ? ' on' : '')}
                onClick={e => toggleBill(bill.id, e)}
                aria-label={bill.title}
              >
                {bill.paid && <Check size={11} strokeWidth={3} />}
              </button>
              <div className="grow" style={{ minWidth: 0 }}>
                <b className="bill-title ell">{bill.title}</b>
                <small className="num" style={{ opacity: 0.75 }}>
                  {bill.paid ? 'پرداخت‌شده' : `سررسید تا ${fa(bill.dueDays)} روز دیگر`}
                </small>
              </div>
              <span className="bill-amount num">{fa(bill.amount.toLocaleString('fa-IR'))} ت</span>
              <button type="button" className="x" onClick={() => removeBill(bill.id)} aria-label={`حذف ${bill.title}`}>
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ========================================================
   4. House Chores Spinning Wheel (Persisted)
   ======================================================== */
const WHEEL_PALETTE = ['#7c3aed', '#db2777', '#2563eb', '#059669', '#d97706', '#9333ea', '#0d9488', '#e11d48']

export function ChoresWheelWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const chores = p.chores?.length ? p.chores : DEFAULT_PLANNER_WIDGETS().chores

  const [rotation, setRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [editing, setEditing] = useState(false)
  const [newChore, setNewChore] = useState('')

  const spinWheel = () => {
    if (isSpinning || !chores.length) return
    setIsSpinning(true)
    sfx.spin()

    const fullSpins = 5 + Math.floor(Math.random() * 3)
    const sliceAngle = 360 / chores.length
    const targetSlice = Math.floor(Math.random() * chores.length)
    const extraAngle = targetSlice * sliceAngle + sliceAngle / 2
    const totalRotation = rotation + fullSpins * 360 + extraAngle

    setRotation(totalRotation)

    setTimeout(() => {
      setIsSpinning(false)
      const normalized = (360 - (totalRotation % 360)) % 360
      const winIndex = Math.floor(normalized / sliceAngle) % chores.length
      const chosen = chores[winIndex].text
      up(d => {
        d.planner.lastChore = chosen
      })
      sfx.done()
      burst(window.innerWidth / 2, window.innerHeight / 2, '#c084fc', 20)
      gain(5)
    }, 3600)
  }

  const addChore = (e: any) => {
    e.preventDefault()
    if (!newChore.trim() || chores.length >= 12) return
    up(d => {
      d.planner.chores.push({
        text: newChore.trim().slice(0, 22),
        color: WHEEL_PALETTE[d.planner.chores.length % WHEEL_PALETTE.length],
      })
    })
    setNewChore('')
    sfx.tap()
  }

  const removeChore = (idx: number) => {
    if (chores.length <= 2) return
    up(d => {
      d.planner.chores.splice(idx, 1)
    })
    sfx.tap()
  }

  return (
    <section className="glass vcard chores-wheel-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Sparkles size={13} />
            <span>گردونهٔ انتخاب</span>
          </span>
          <h3 className="vcard-title">نوبت کدوم کاره؟</h3>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className={'btn sm ghost' + (editing ? ' on' : '')} onClick={() => setEditing(e => !e)}>
            <Pencil size={13} />
            <span>ویرایش</span>
          </button>
          <button type="button" className="btn sm" disabled={isSpinning} onClick={spinWheel}>
            {isSpinning ? 'در حال چرخش…' : 'بچرخون'}
          </button>
        </div>
      </div>

      <div className="wheel-stage-wrap">
        <div className="wheel-needle" aria-hidden="true" />
        <div
          className="wheel-disc"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning ? 'transform 3.6s cubic-bezier(0.12, 0.82, 0.2, 1)' : 'none',
          }}
        >
          <svg viewBox="0 0 240 240" className="wheel-svg">
            {chores.map((chore, idx) => {
              const slice = 360 / chores.length
              const startRad = ((idx * slice - 90) * Math.PI) / 180
              const endRad = (((idx + 1) * slice - 90) * Math.PI) / 180
              const x1 = 120 + 114 * Math.cos(startRad)
              const y1 = 120 + 114 * Math.sin(startRad)
              const x2 = 120 + 114 * Math.cos(endRad)
              const y2 = 120 + 114 * Math.sin(endRad)
              const pathData = `M 120 120 L ${x1} ${y1} A 114 114 0 0 1 ${x2} ${y2} Z`
              const midAngle = idx * slice + slice / 2
              const midRad = ((midAngle - 90) * Math.PI) / 180
              const tx = 120 + 70 * Math.cos(midRad)
              const ty = 120 + 70 * Math.sin(midRad)
              return (
                <g key={idx}>
                  <path d={pathData} fill={chore.color} stroke="rgba(15,10,36,0.75)" strokeWidth="1.8" />
                  <text
                    x={tx}
                    y={ty}
                    fill="#fff"
                    fontSize="9"
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${midAngle + 90} ${tx} ${ty})`}
                  >
                    {chore.text}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
        {/* Center interactive spin hub overlapping rotated SVG */}
        <button
          type="button"
          className="wheel-center-hub"
          disabled={isSpinning}
          onClick={spinWheel}
          aria-label="چرخاندن گردونه"
          title="برای چرخش کلیک کن"
        >
          <Play size={16} fill="currentColor" />
        </button>
      </div>

      {p.lastChore && (
        <div className="wheel-result-banner">
          <small>انتخاب گردونه:</small>
          <b>{p.lastChore}</b>
        </div>
      )}

      {editing && (
        <div className="wheel-edit-chips">
          {chores.map((ch, idx) => (
            <span key={idx} className="wheel-edit-chip" style={{ borderColor: ch.color }}>
              <span>{ch.text}</span>
              {chores.length > 2 && (
                <button type="button" className="x" onClick={() => removeChore(idx)} aria-label={`حذف ${ch.text}`}>
                  <X size={11} />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      <form onSubmit={addChore} className="row" style={{ marginTop: 10, gap: 6 }}>
        <input
          className="inp sm grow"
          placeholder="افزودن گزینهٔ تازه به گردونه…"
          value={newChore}
          onChange={e => setNewChore(e.target.value)}
        />
        <button type="submit" className="btn sm ghost" aria-label="افزودن">
          <Plus size={14} />
        </button>
      </form>
    </section>
  )
}

/* ========================================================
   5. Family Birthdays with Lit Candles (Persisted)
   ======================================================== */
export function BirthdayCelebrationWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const birthdays = p.birthdays || []
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [daysLeft, setDaysLeft] = useState('')
  const [age, setAge] = useState('')

  const lightCandle = (id: number, e: any) => {
    sfx.chime()
    burst(e.clientX || 200, e.clientY || 200, '#fbbf24', 14)
    floatEmoji(e.clientX || 200, e.clientY || 200, '✨', 3)
    gain(3)
    up(d => {
      const b = d.planner.birthdays.find((x: any) => x.id === id)
      if (b) b.candlesLit = (b.candlesLit % 3) + 1
    })
  }

  const handleAdd = (e: any) => {
    e.preventDefault()
    if (!name.trim()) return
    const accents = ['#f472b6', '#38bdf8', '#a78bfa', '#fbbf24', '#34d399']
    const parsedAge = parseInt(age, 10)
    up(d => {
      d.planner.birthdays.push({
        id: Date.now(),
        name: name.trim(),
        date: date.trim() || 'به‌زودی',
        daysLeft: Math.max(1, parseInt(daysLeft, 10) || 30),
        candlesLit: 1,
        accent: accents[d.planner.birthdays.length % accents.length],
        ...(Number.isFinite(parsedAge) && parsedAge > 0 ? { age: parsedAge } : {}),
      })
    })
    setName('')
    setDate('')
    setDaysLeft('')
    setAge('')
    setAdding(false)
    sfx.tap()
  }

  return (
    <section className="glass vcard birthday-widget-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Cake size={13} />
            <span>تولدها و جشن‌ها</span>
          </span>
          <h3 className="vcard-title">شمع‌ها را روشن کن</h3>
        </div>
        <button type="button" className="btn sm ghost" onClick={() => setAdding(a => !a)}>
          <Plus size={14} />
          <span>تولد جدید</span>
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="inline-add-box">
          <input className="inp sm" placeholder="نام" value={name} onChange={e => setName(e.target.value)} autoFocus />
          <input className="inp sm" placeholder="تاریخ (مثلاً ۱۲ اردیبهشت)" value={date} onChange={e => setDate(e.target.value)} />
          <input className="inp sm num" type="number" min="1" placeholder="روز مانده" value={daysLeft} onChange={e => setDaysLeft(e.target.value)} />
          <input className="inp sm num" type="number" min="1" placeholder="سن (اختیاری)" value={age} onChange={e => setAge(e.target.value)} />
          <button type="submit" className="btn sm">ذخیره</button>
        </form>
      )}

      <div className="birthdays-list">
        {birthdays.map(b => (
          <div key={b.id} className="birthday-card-item">
            <button type="button" className="cake-stage" onClick={e => lightCandle(b.id, e)} title="روشن کردن شمع‌ها">
              <div className="cake-candles-row">
                {[0, 1, 2].map(i => (
                  <span key={i} className={'cake-candle' + (i < b.candlesLit ? ' lit' : '')}>
                    <i className="candle-flame-dot" />
                    <i className="candle-stick" />
                  </span>
                ))}
              </div>
              <div className="cake-body" style={{ background: b.accent }}>
                <span className="cake-frosting" />
              </div>
            </button>
            <div className="grow">
              <div className="row between">
                <b>{b.name}</b>
                <span className="num gold" style={{ fontSize: 13 }}>{fa(b.daysLeft)} روز</span>
              </div>
              <div className="meta-line">
                <CalendarHeart size={12} />
                <span>{b.date}{b.age ? ` · تولد ${fa(b.age)} سالگی` : ''}</span>
              </div>
            </div>
            <button
              type="button"
              className="x"
              aria-label={`حذف تولد ${b.name}`}
              onClick={() => up(d => { d.planner.birthdays = d.planner.birthdays.filter((x: any) => x.id !== b.id) })}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ========================================================
   6. Indoor Plants Watering Care (Distinct Botanical SVGs + Creation)
   ======================================================== */
function PottedPlantSvg({ tone, moisture, kind }: { tone: string; moisture: number; kind?: string }) {
  const leaf = tone === 'teal' ? '#14b8a6' : tone === 'sage' ? '#4ade80' : '#10b981'
  const dark = tone === 'teal' ? '#0f766e' : tone === 'sage' ? '#15803d' : '#047857'
  const lift = moisture >= 60 ? 0 : 2
  const resolvedKind = kind || (tone === 'sage' ? 'cactus' : tone === 'teal' ? 'pothos' : 'monstera')

  return (
    <svg viewBox="0 0 64 70" className="plant-svg" aria-hidden="true">
      {/* Pot */}
      <polygon points="18,46 46,46 42,64 22,64" fill={resolvedKind === 'cactus' ? '#c2410c' : '#b45309'} opacity="0.92" />
      <rect x="15" y="42" width="34" height="6" rx="2.5" fill={resolvedKind === 'cactus' ? '#ea580c' : '#d97706'} />
      <ellipse cx="32" cy="48" rx="12" ry="1.5" fill="#78350f" opacity="0.35" />

      {resolvedKind === 'cactus' && (
        <g transform={`translate(0, ${lift})`}>
          {/* Ribbed Saguaro Cactus + Coral Flower Bud */}
          <rect x="26" y="13" width="12" height="30" rx="6" fill={leaf} />
          <path d="M 26 27 Q 17 27 17 19 L 17 17 Q 17 14 20 14 Q 23 14 23 17 L 23 21 Q 23 23 26 23" fill={dark} />
          <path d="M 38 23 Q 47 23 47 16 L 47 14 Q 47 11 44 11 Q 41 11 41 14 L 41 18 Q 41 19 38 19" fill={leaf} />
          <line x1="32" y1="15" x2="32" y2="41" stroke={dark} strokeWidth="1.3" strokeDasharray="2 3" />
          <circle cx="32" cy="11" r="3.4" fill="#fb7185" />
          <circle cx="32" cy="11" r="1.4" fill="#fde047" />
        </g>
      )}

      {resolvedKind === 'pothos' && (
        <g transform={`translate(0, ${lift})`}>
          {/* Cascading Vine Pothos */}
          <path d="M32 42 Q22 24 14 34 Q10 42 15 52" fill="none" stroke={dark} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 42 Q42 22 50 32 Q53 40 47 50" fill="none" stroke={dark} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 42 Q32 22 31 15" fill="none" stroke={dark} strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="31" cy="14" rx="7" ry="8.5" fill={leaf} />
          <ellipse cx="16" cy="28" rx="6.5" ry="5" fill={leaf} transform="rotate(-24 16 28)" />
          <ellipse cx="14" cy="48" rx="5.5" ry="4.5" fill={dark} transform="rotate(-12 14 48)" />
          <ellipse cx="48" cy="27" rx="6.5" ry="5" fill={leaf} transform="rotate(24 48 27)" />
          <ellipse cx="48" cy="46" rx="5.5" ry="4.5" fill={dark} transform="rotate(14 48 46)" />
          <circle cx="29" cy="12" r="2" fill="#99f6e4" opacity="0.65" />
        </g>
      )}

      {(resolvedKind === 'monstera' || resolvedKind === 'pilea') && (
        <g transform={`translate(0, ${lift})`}>
          {/* Broad Pilea / Monstera Coins */}
          <path d="M32 42 Q24 27 17 20" fill="none" stroke={dark} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M32 42 Q40 26 47 18" fill="none" stroke={dark} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M32 42 L32 14" fill="none" stroke={dark} strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="17" cy="19" r="8" fill={leaf} />
          <circle cx="47" cy="18" r="8" fill={leaf} />
          <circle cx="32" cy="13" r="9" fill={leaf} stroke="#a7f3d0" strokeWidth="0.8" />
          <circle cx="32" cy="13" r="2" fill="#d1fae5" opacity="0.8" />
        </g>
      )}
    </svg>
  )
}

export function PlantsWateringWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const plants = p.plants || []
  const today = todayIso()
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newInterval, setNewInterval] = useState('7')
  const [newKind, setNewKind] = useState<'monstera' | 'cactus' | 'pothos'>('monstera')

  const waterPlant = (id: number, e: any) => {
    sfx.pour()
    burst(e.clientX || 200, e.clientY || 200, '#38bdf8', 16)
    floatEmoji(e.clientX || 200, e.clientY || 200, '💧', 4)
    gain(5)
    up(d => {
      const target = d.planner.plants.find((x: any) => x.id === id)
      if (!target) return
      target.daysUntil = target.interval
      target.moisture = 100
      target.lastWatered = today
    })
  }

  const addPlant = (e: any) => {
    e.preventDefault()
    if (!newName.trim()) return
    const interval = Math.max(1, parseInt(newInterval, 10) || 7)
    const toneMap = { monstera: 'emerald', cactus: 'sage', pothos: 'teal' } as const
    up(d => {
      d.planner.plants.push({
        id: Date.now(),
        name: newName.trim(),
        species: 'Botanical',
        daysUntil: interval,
        interval,
        moisture: 88,
        tone: toneMap[newKind],
        kind: newKind,
      })
    })
    setNewName('')
    setNewInterval('7')
    setAdding(false)
    sfx.tap()
  }

  return (
    <section className="glass vcard plants-care-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Sprout size={13} />
            <span>باغبانی خانگی</span>
          </span>
          <h3 className="vcard-title">مراقبت از گیاهان</h3>
        </div>
        <button type="button" className="btn sm ghost" onClick={() => setAdding(a => !a)}>
          <Plus size={14} />
          <span>گیاه جدید</span>
        </button>
      </div>

      {adding && (
        <form onSubmit={addPlant} className="inline-add-box" style={{ marginBottom: 10 }}>
          <input className="inp sm" placeholder="نام گیاه (مثلاً فیکوس)…" value={newName} onChange={e => setNewName(e.target.value)} autoFocus />
          <input className="inp sm num" type="number" min="1" placeholder="دوره آبیاری (روز)" value={newInterval} onChange={e => setNewInterval(e.target.value)} />
          <div className="row" style={{ gap: 5 }}>
            {(['monstera', 'cactus', 'pothos'] as const).map(k => (
              <button key={k} type="button" className={'chip sm' + (newKind === k ? ' on' : '')} onClick={() => setNewKind(k)}>
                {k === 'monstera' ? 'برگ‌پهن' : k === 'cactus' ? 'کاکتوس' : 'رونده'}
              </button>
            ))}
          </div>
          <button type="submit" className="btn sm">ذخیره</button>
        </form>
      )}

      <div className="plants-grid">
        {plants.map(plant => {
          const wateredToday = plant.lastWatered === today
          return (
            <div key={plant.id} className={'plant-card-item' + (wateredToday ? ' watered' : '')}>
              <PottedPlantSvg tone={plant.tone} moisture={plant.moisture} kind={plant.kind} />
              <div className="plant-info">
                <b className="ell plant-name">{plant.name}</b>
                <small className="num plant-schedule">
                  {wateredToday ? 'امروز آبیاری شد' : `${fa(plant.daysUntil)} روز تا آبیاری`}
                </small>
                <div className="meter thin" style={{ margin: '4px 0 8px' }}>
                  <i style={{ width: `${Math.min(100, plant.moisture)}%`, background: 'linear-gradient(90deg,#38bdf8,#34d399)' }} />
                </div>
                <button type="button" className="btn sm ghost water-btn" onClick={e => waterPlant(plant.id, e)}>
                  <Droplets size={13} />
                  <span>{wateredToday ? 'آبیاری دوباره' : 'آبیاری'}</span>
                </button>
                <small className="plant-interval-pill num">هر {fa(plant.interval)} روز</small>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ========================================================
   7. Focus Botanical Meadow Garden (Upgraded Hero Feature)
   ======================================================== */
const SPECIES_OPTIONS: { kind: FlowerKind; label: string; color: string }[] = [
  { kind: 'sakura', label: 'شکوفه', color: '#f472b6' },
  { kind: 'lavender', label: 'اسطوخودوس', color: '#a78bfa' },
  { kind: 'sunflower', label: 'آفتابگردان', color: '#fbbf24' },
  { kind: 'lotus', label: 'نیلوفر', color: '#38bdf8' },
  { kind: 'tulip', label: 'لاله', color: '#fb7185' },
  { kind: 'daisy', label: 'بابونه', color: '#f8fafc' },
]

function BotanicalFlowerSvg({ flower }: { flower: FocusFlower }) {
  const c = flower.color || '#f472b6'
  return (
    <svg viewBox="0 0 46 68" className="botanical-flower-svg" aria-hidden="true">
      {/* Stem & leaves */}
      <path d="M23 67 Q21 48 23 26" fill="none" stroke="#15803d" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M22 50 Q11 45 10 38 Q18 40 22 46 Z" fill="#22c55e" />
      <path d="M24 44 Q35 39 36 32 Q28 35 24 41 Z" fill="#16a34a" />

      {flower.kind === 'lavender' && (
        <g>
          {[14, 19, 24, 29].map((cy, i) => (
            <g key={cy}>
              <ellipse cx={20} cy={cy} rx="3.4" ry="2.6" fill={c} opacity={0.95 - i * 0.08} transform={`rotate(-22 20 ${cy})`} />
              <ellipse cx={26} cy={cy + 2} rx="3.4" ry="2.6" fill="#c4b5fd" opacity={0.92 - i * 0.08} transform={`rotate(22 26 ${cy + 2})`} />
            </g>
          ))}
          <ellipse cx="23" cy="10" rx="3" ry="4" fill="#ddd6fe" />
        </g>
      )}

      {flower.kind === 'tulip' && (
        <g>
          <path d="M13 24 C13 10 23 6 23 6 C23 6 33 10 33 24 C33 31 28 34 23 34 C18 34 13 31 13 24 Z" fill={c} />
          <path d="M18 28 Q23 12 28 28" fill="#fda4af" opacity="0.55" />
        </g>
      )}

      {flower.kind === 'lotus' && (
        <g>
          {[-42, -20, 0, 20, 42].map(deg => (
            <ellipse key={deg} cx="23" cy="19" rx="5.5" ry="12" fill={c} opacity="0.88" transform={`rotate(${deg} 23 28)`} />
          ))}
          <ellipse cx="23" cy="24" rx="5" ry="3.2" fill="#fde047" />
        </g>
      )}

      {flower.kind === 'sunflower' && (
        <g>
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => (
            <ellipse key={deg} cx="23" cy="11" rx="3.2" ry="7.2" fill={c} transform={`rotate(${deg} 23 22)`} />
          ))}
          <circle cx="23" cy="22" r="7.5" fill="#713f12" />
          <circle cx="21" cy="20" r="2" fill="#a16207" opacity="0.7" />
        </g>
      )}

      {(flower.kind === 'sakura' || flower.kind === 'daisy') && (
        <g>
          {[0, 72, 144, 216, 288].map(deg => (
            <ellipse
              key={deg}
              cx="23"
              cy="12"
              rx={flower.kind === 'daisy' ? 4.4 : 6}
              ry={flower.kind === 'daisy' ? 9 : 8.5}
              fill={c}
              stroke={flower.kind === 'daisy' ? 'rgba(148,163,184,0.45)' : 'rgba(255,255,255,0.4)'}
              strokeWidth="0.6"
              transform={`rotate(${deg} 23 22)`}
            />
          ))}
          <circle cx="23" cy="22" r="5" fill="#fde047" />
        </g>
      )}
    </svg>
  )
}

export function FocusGardenWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const flowers = p.gardenFlowers || []
  const [selectedSpecies, setSelectedSpecies] = useState<FlowerKind>('sakura')
  const [focusNote, setFocusNote] = useState('')
  const [activeFlowerId, setActiveFlowerId] = useState<number | null>(null)

  const activeFlower = useMemo(
    () => flowers.find(f => f.id === activeFlowerId) || null,
    [flowers, activeFlowerId]
  )

  const totalMin = useMemo(
    () => flowers.reduce((acc, f) => acc + (f.minutes || 30), 0),
    [flowers]
  )

  const plantSeed = (e: any) => {
    const spec = SPECIES_OPTIONS.find(sp => sp.kind === selectedSpecies) || SPECIES_OPTIONS[0]
    const id = Date.now()
    const nextX = 8 + ((flowers.length * 19 + 11) % 82)
    up(d => {
      d.planner.gardenFlowers.push({
        id,
        day: 'امروز',
        kind: spec.kind,
        color: spec.color,
        note: focusNote.trim() || 'جلسه تمرکز عمیق',
        minutes: 30,
        x: nextX,
        scale: 0.94 + Math.random() * 0.22,
      })
    })
    setFocusNote('')
    setActiveFlowerId(id)
    sfx.chime()
    burst(e.clientX || 260, e.clientY || 260, spec.color, 20)
    floatEmoji(e.clientX || 260, e.clientY || 260, '🌸', 5)
    gain(20, 4)
  }

  return (
    <section className="glass vcard focus-garden-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Flower2 size={13} />
            <span>باغ تمرکز</span>
          </span>
          <h3 className="vcard-title">هر تمرکز، یک گل تازه</h3>
          <div className="meta-line num">
            <span>{fa(flowers.length)} گل شکفته</span>
            <span className="sep">·</span>
            <span>{fa(totalMin)} دقیقه تمرکز</span>
          </div>
        </div>
        <button type="button" className="btn sm" onClick={plantSeed}>
          <Sprout size={14} />
          <span>کاشت گل</span>
        </button>
      </div>

      <div className="meadow-canvas-v2">
        {/* Sky, sunbeams, clouds, rolling hills */}
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMidYMax slice" className="meadow-bg-svg" aria-hidden="true">
          <defs>
            <linearGradient id="meadowSkyV2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="48%" stopColor="#4c1d95" stopOpacity="0.82" />
              <stop offset="82%" stopColor="#f472b6" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#fde68a" stopOpacity="0.55" />
            </linearGradient>
            <radialGradient id="meadowSunV2" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef9c3" stopOpacity="1" />
              <stop offset="40%" stopColor="#fde047" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hillBackV2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#15803d" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
            <linearGradient id="hillFrontV2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="55%" stopColor="#15803d" />
              <stop offset="100%" stopColor="#052e16" />
            </linearGradient>
          </defs>
          <rect width="600" height="220" fill="url(#meadowSkyV2)" />
          {/* Soft sun & rays */}
          <circle cx="472" cy="64" r="68" fill="url(#meadowSunV2)" />
          <circle cx="472" cy="64" r="22" fill="#fef9c3" />
          <polygon points="460,64 260,220 340,220" fill="#fef9c3" opacity="0.06" />
          <polygon points="478,64 390,220 470,220" fill="#fef9c3" opacity="0.05" />
          {/* Clouds */}
          <g className="meadow-cloud-a" fill="#fff" opacity="0.22">
            <path d="M58 64 Q82 40 120 48 Q154 34 184 56 Q204 54 214 68 Z" />
          </g>
          <g className="meadow-cloud-b" fill="#fce7f3" opacity="0.18">
            <path d="M270 46 Q292 26 322 36 Q348 24 374 44 Z" />
          </g>
          {/* Rolling botanical hills */}
          <path d="M0 156 Q160 118 330 154 T600 138 L600 220 L0 220 Z" fill="url(#hillBackV2)" />
          <path d="M0 174 Q190 144 390 176 T600 162 L600 220 L0 220 Z" fill="url(#hillFrontV2)" />
          {/* Grass crest shimmer */}
          <path d="M0 174 Q190 144 390 176 T600 162" fill="none" stroke="#86efac" strokeWidth="1.4" opacity="0.45" />
        </svg>

        {/* Animated Butterflies */}
        <span className="meadow-butterfly b1" aria-hidden="true">🦋</span>
        <span className="meadow-butterfly b2" aria-hidden="true">✨</span>

        {/* Interactive Flowers */}
        <div className="meadow-flowers-layer">
          {flowers.slice(-14).map((fl, idx) => (
            <button
              key={fl.id}
              type="button"
              className={'meadow-flower' + (activeFlowerId === fl.id ? ' selected' : '')}
              style={{
                left: `${fl.x}%`,
                bottom: `${16 + (idx % 3) * 14}px`,
                transform: `translateX(-50%) scale(${fl.scale || 1})`,
                animationDelay: `${(idx * 0.35) % 2.4}s`,
              }}
              onClick={() => {
                setActiveFlowerId(fl.id === activeFlowerId ? null : fl.id)
                sfx.tap()
              }}
              title={fl.note || fl.day}
            >
              <BotanicalFlowerSvg flower={fl} />
            </button>
          ))}
        </div>

        {activeFlower && (
          <div className="meadow-tooltip">
            <b>{activeFlower.day} · {fa(activeFlower.minutes || 30)} دقیقه</b>
            <span>{activeFlower.note || 'جلسه تمرکز'}</span>
          </div>
        )}
      </div>

      {/* Species picker & note input */}
      <div className="garden-controls">
        <div className="species-row" role="radiogroup" aria-label="نوع گل">
          {SPECIES_OPTIONS.map(sp => (
            <button
              key={sp.kind}
              type="button"
              className={'species-chip' + (selectedSpecies === sp.kind ? ' on' : '')}
              onClick={() => {
                setSelectedSpecies(sp.kind)
                sfx.tap()
              }}
            >
              <i style={{ background: sp.color }} />
              <span>{sp.label}</span>
            </button>
          ))}
        </div>
        <input
          className="inp sm"
          placeholder="بابت چه کاری این گل را می‌کاری؟ (اختیاری)"
          value={focusNote}
          onChange={e => setFocusNote(e.target.value)}
        />
      </div>
    </section>
  )
}

/* ========================================================
   8. Year in Pixels Mood Grid (Interactive & Persisted)
   ======================================================== */
const PIXEL_MOODS: { key: 'great' | 'good' | 'normal' | 'hard'; label: string; color: string }[] = [
  { key: 'great', label: 'عالی', color: '#10b981' },
  { key: 'good', label: 'خوب', color: '#38bdf8' },
  { key: 'normal', label: 'معمولی', color: '#f59e0b' },
  { key: 'hard', label: 'سخت', color: '#f43f5e' },
]

export function YearInPixelsWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const overrides = p.pixelMoods || {}
  const months = ['فرو', 'ارد', 'خرد', 'تیر', 'مرد', 'شهر', 'مهر', 'آبا', 'آذر', 'دی', 'بهم', 'اسف']
  const [selectedCell, setSelectedCell] = useState<{ key: string; label: string; mood: string } | null>(null)

  const getMood = (mIdx: number, dIdx: number): 'great' | 'good' | 'normal' | 'hard' => {
    const k = `${mIdx}-${dIdx}`
    if (overrides[k]) return overrides[k]
    const seed = (mIdx * 31 + dIdx * 7) % 100
    if (seed < 42) return 'great'
    if (seed < 72) return 'good'
    if (seed < 89) return 'normal'
    return 'hard'
  }

  const counts = useMemo(() => {
    const c = { great: 0, good: 0, normal: 0, hard: 0 }
    for (let m = 0; m < 12; m++) {
      for (let d = 0; d < 24; d++) c[getMood(m, d)]++
    }
    return c
  }, [overrides])

  const totalCells = 12 * 24

  const cycleCell = (mIdx: number, dIdx: number) => {
    const k = `${mIdx}-${dIdx}`
    const cur = getMood(mIdx, dIdx)
    const order: ('great' | 'good' | 'normal' | 'hard')[] = ['great', 'good', 'normal', 'hard']
    const next = order[(order.indexOf(cur) + 1) % order.length]
    up(d => {
      d.planner.pixelMoods[k] = next
    })
    sfx.tap()
    setSelectedCell({
      key: k,
      label: `${fa(dIdx + 1)} ${months[mIdx]}`,
      mood: PIXEL_MOODS.find(x => x.key === next)?.label || '',
    })
  }

  return (
    <section className="glass vcard year-pixels-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Grid3x3 size={13} />
            <span>یک سال در پیکسل‌ها</span>
          </span>
          <h3 className="vcard-title">نقشهٔ حال‌وهوا</h3>
          <small style={{ opacity: 0.75 }}>روی هر مربع بزن تا حال‌وهوای آن روز ثبت شود</small>
        </div>
        <div className="mood-legend-row">
          {PIXEL_MOODS.map(m => (
            <span key={m.key} className="mood-chip">
              <i className="mood-dot" style={{ background: m.color }} />
              <small>{m.label}</small>
            </span>
          ))}
        </div>
      </div>

      {/* Proportion bar chart */}
      <div className="pixel-ratio-bar" aria-hidden="true">
        {PIXEL_MOODS.map(m => (
          <span
            key={m.key}
            style={{ width: `${(counts[m.key] / totalCells) * 100}%`, background: m.color }}
            title={`${m.label}: ${Math.round((counts[m.key] / totalCells) * 100)}٪`}
          />
        ))}
      </div>

      <div className="pixels-grid-scroll">
        <div className="pixels-grid-table">
          <div className="pixels-month-header">
            {months.map(m => (
              <span key={m} className="month-label">{m}</span>
            ))}
          </div>
          <div className="pixels-matrix">
            {[...Array(24)].map((_, day) => (
              <div key={day} className="pixels-matrix-row">
                {months.map((_, mIdx) => {
                  const mood = getMood(mIdx, day)
                  const col = PIXEL_MOODS.find(x => x.key === mood)?.color || '#10b981'
                  return (
                    <button
                      key={mIdx}
                      type="button"
                      className={'pixel-box' + (selectedCell?.key === `${mIdx}-${day}` ? ' active' : '')}
                      style={{ background: col }}
                      aria-label={`${day + 1} ${months[mIdx]}`}
                      onClick={() => cycleCell(mIdx, day)}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedCell && (
        <div className="pixel-tooltip">
          <b>{selectedCell.label}</b>
          <span>حال‌وهوا: {selectedCell.mood}</span>
        </div>
      )}
    </section>
  )
}

/* ========================================================
   9. Interactive Daytime Schedule Timeline + Hourly Occupancy Chart
   ======================================================== */
export function InteractiveScheduleTimelineWidget({ onOpenTasks }: { onOpenTasks?: () => void }) {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const blocks = p.timelineBlocks || []
  const [activeBlockId, setActiveBlockId] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(id)
  }, [])

  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const occupancy = useMemo(() => computeHourlyOccupancy(blocks, nowMinutes, 8, 22), [blocks, nowMinutes])
  const needlePct = Math.max(0, Math.min(100, ((nowMinutes - 8 * 60) / (15 * 60)) * 100))

  const shiftDuration = (id: number, deltaMinutes: number) => {
    sfx.tap()
    up(d => {
      const b = d.planner.timelineBlocks.find((x: any) => x.id === id)
      if (b) b.durationMin = Math.max(30, Math.min(300, b.durationMin + deltaMinutes))
    })
  }

  const shiftStart = (id: number, deltaMinutes: number) => {
    sfx.tap()
    up(d => {
      const b = d.planner.timelineBlocks.find((x: any) => x.id === id)
      if (b) b.startMin = Math.max(6 * 60, Math.min(22 * 60, b.startMin + deltaMinutes))
    })
  }

  const addBlock = (e: any) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const colors = ['#8b5cf6', '#ec4899', '#10b981', '#3b82f6', '#f59e0b']
    up(d => {
      d.planner.timelineBlocks.push({
        id: Date.now(),
        title: newTitle.trim(),
        startMin: 18 * 60,
        durationMin: 60,
        color: colors[d.planner.timelineBlocks.length % colors.length],
        category: 'برنامه',
      })
    })
    setNewTitle('')
    setAdding(false)
    sfx.tap()
  }

  const plannedHours = occupancy.plannedMinutes / 60
  const freeHours = occupancy.freeMinutes / 60
  const doneHours = occupancy.completedMinutes / 60
  const activeBlock = blocks.find(b => b.id === activeBlockId) || null

  return (
    <section className="glass vcard timeline-editor-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Clock size={13} />
            <span>روز تو و زمان‌بندی</span>
          </span>
          <h3 className="vcard-title">چینش ساعت‌به‌ساعت</h3>
        </div>
        <div className="vcard-actions">
          <button type="button" className="btn sm ghost" onClick={() => setAdding(a => !a)}>
            <Plus size={14} />
            <span>بلاک</span>
          </button>
          {onOpenTasks && (
            <button type="button" className="iconbtn" onClick={onOpenTasks}>
              <span>کارها</span>
              <ChevronLeft size={14} />
            </button>
          )}
        </div>
      </div>

      {adding && (
        <form onSubmit={addBlock} className="row" style={{ marginBottom: 10, gap: 6 }}>
          <input className="inp sm grow" placeholder="عنوان برنامه…" value={newTitle} onChange={e => setNewTitle(e.target.value)} autoFocus />
          <button type="submit" className="btn sm">ثبت</button>
        </form>
      )}

      <div className="timeline-hours-track">
        <div className="hours-ruler">
          {['۰۸:۰۰', '۱۱:۰۰', '۱۴:۰۰', '۱۷:۰۰', '۲۰:۰۰', '۲۳:۰۰'].map(h => (
            <span key={h} className="hour-tick num">{h}</span>
          ))}
        </div>

        <div className="schedule-blocks-stage">
          {/* Live current-time vertical crimson needle */}
          <div className="timeline-now-needle" style={{ insetInlineStart: `${needlePct}%` }} aria-hidden="true">
            <span className="needle-dot" />
          </div>

          <div className="schedule-blocks-row">
            {blocks.map(b => (
              <button
                key={b.id}
                type="button"
                className={'timeline-block-chip' + (activeBlockId === b.id ? ' active' : '')}
                style={{ flex: Math.max(0.6, b.durationMin / 60), background: b.color }}
                onClick={() => {
                  setActiveBlockId(activeBlockId === b.id ? null : b.id)
                  sfx.tap()
                }}
              >
                <b className="block-title ell">{b.title}</b>
                <small className="block-time num">{fa(formatMinutesRange(b.startMin, b.durationMin))}</small>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hourly Occupancy Bar Chart (from video 00:00) */}
      <div className="occupancy-box">
        <div className="row between" style={{ marginBottom: 6 }}>
          <small style={{ opacity: 0.78, fontWeight: 700 }}>اشغال هر ساعت</small>
          <small className="num" style={{ opacity: 0.72 }}>۰۸:۰۰ تا ۲۲:۰۰</small>
        </div>
        <div className="occupancy-bars-grid" aria-label="نمودار اشغال هر ساعت">
          {occupancy.slots.map(slot => (
            <div key={slot.hour} className="occ-col" title={`${fa(slot.label)}:۰۰ — ${fa(slot.minutesOccupied)} دقیقه`}>
              <div className="occ-track">
                <div
                  className="occ-fill"
                  style={{
                    height: `${Math.max(10, slot.pct)}%`,
                    background: slot.minutesOccupied > 0 ? slot.color : 'rgba(148,163,184,0.2)',
                  }}
                />
              </div>
              <span className="occ-lbl num">{fa(slot.label)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4 Live Timeline KPI Pills */}
      <div className="timeline-kpis-row num">
        <div className="tl-kpi-pill">
          <small>برنامه‌ریزی</small>
          <b>{fa(plannedHours.toFixed(1))}h</b>
        </div>
        <div className="tl-kpi-pill">
          <small>زمان آزاد</small>
          <b>{fa(freeHours.toFixed(1))}h</b>
        </div>
        <div className="tl-kpi-pill accent-emerald">
          <small>انجام‌شده</small>
          <b>{fa(doneHours.toFixed(1))}h</b>
        </div>
        <div className="tl-kpi-pill accent-violet">
          <small>بلاک‌ها</small>
          <b>{fa(occupancy.blockCount)}</b>
        </div>
      </div>

      {activeBlock && (
        <div className="block-adjust-panel">
          <div className="row between" style={{ marginBottom: 6 }}>
            <b className="ell">{activeBlock.title}</b>
            <span className="num" style={{ fontSize: 12, opacity: 0.85 }}>
              {fa(formatMinutesRange(activeBlock.startMin, activeBlock.durationMin))}
            </span>
          </div>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="btn sm ghost" onClick={() => shiftStart(activeBlock.id, -30)}>شروع −۳۰د</button>
            <button type="button" className="btn sm ghost" onClick={() => shiftStart(activeBlock.id, 30)}>شروع +۳۰د</button>
            <button type="button" className="btn sm ghost" onClick={() => shiftDuration(activeBlock.id, -15)}>مدت −۱۵د</button>
            <button type="button" className="btn sm ghost" onClick={() => shiftDuration(activeBlock.id, 15)}>مدت +۱۵د</button>
            <button
              type="button"
              className="btn sm ghost"
              onClick={() => {
                up(d => { d.planner.timelineBlocks = d.planner.timelineBlocks.filter((x: any) => x.id !== activeBlock.id) })
                setActiveBlockId(null)
              }}
            >
              حذف
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

/* ========================================================
   10. Steps & Smooth Elevation Curve Widget (Persisted)
   ======================================================== */
export function WalkingStepsElevationWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const targetSteps = p.stepsTarget || 8000
  const map = p.stepsByDay || {}
  const values = [map.sat || 0, map.sun || 0, map.mon || 0, map.tue || 0, map.wed || 0, map.thu || 0, map.today || 0]
  const steps = map.today || 0
  const days = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'امروز']

  const pct = Math.min(100, Math.round((steps / targetSteps) * 100))
  const remaining = Math.max(0, targetSteps - steps)

  const addSteps = (n: number, e: any) => {
    up(d => {
      d.planner.stepsByDay.today = (d.planner.stepsByDay.today || 0) + n
    })
    sfx.done()
    burst(e.clientX || 200, e.clientY || 200, '#34d399', 14)
    gain(6)
  }

  // Smooth curve coordinates scaled to progress
  const dotX = 24 + (pct / 100) * 252
  const dotY = 54 - Math.sin((pct / 100) * Math.PI * 0.65) * 34

  return (
    <section className="glass vcard walking-steps-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <Footprints size={13} />
            <span>قدم‌شمار و تپه تندرستی</span>
          </span>
          <div className="steps-count-row">
            <span className="steps-huge num">{fa(steps.toLocaleString('fa-IR'))}</span>
            <span className="steps-unit">از {fa(targetSteps.toLocaleString('fa-IR'))} قدم</span>
          </div>
          <small className="num" style={{ opacity: 0.78 }}>
            {remaining === 0 ? 'به هدف روزانه رسیدی!' : `${fa(remaining.toLocaleString('fa-IR'))} قدم تا هدف`}
          </small>
        </div>
        <div className="vcard-actions">
          <button type="button" className="btn sm ghost" onClick={e => addSteps(500, e)}>+۵۰۰</button>
          <button type="button" className="btn sm" onClick={e => addSteps(1000, e)}>+۱٬۰۰۰</button>
        </div>
      </div>

      <div className="steps-elevation-svg-wrap">
        <svg viewBox="0 0 300 72" className="elevation-svg" aria-hidden="true">
          <defs>
            <linearGradient id="hillSlopeV2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d="M 10 56 C 72 56 122 36 196 24 C 236 18 268 18 290 18 L 290 72 L 10 72 Z" fill="url(#hillSlopeV2)" />
          <path d="M 10 56 C 72 56 122 36 196 24 C 236 18 268 18 290 18" fill="none" stroke="#34d399" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx={dotX} cy={dotY} r="9" fill="#34d399" opacity="0.22" />
          <circle cx={dotX} cy={dotY} r="5" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.5" />
        </svg>
      </div>

      <div className="weekly-steps-bars">
        {values.map((val, idx) => {
          const hPct = Math.min(100, Math.round((val / targetSteps) * 100))
          return (
            <div key={idx} className="step-bar-col" title={`${fa(val.toLocaleString('fa-IR'))} قدم`}>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    height: `${Math.max(6, hPct)}%`,
                    background: idx === 6 ? 'linear-gradient(180deg,#6ee7b7,#10b981)' : 'rgba(52,211,153,0.42)',
                  }}
                />
              </div>
              <span className="bar-day">{days[idx]}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ========================================================
   11. Focus Sprint Ring Timer (Video 00:03 - 00:04)
   ======================================================== */
export function FocusTimerWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const ft = p.focusTimer || DEFAULT_PLANNER_WIDGETS().focusTimer
  const mode = ft.mode === 'deep' ? 'deep' : 'sprint'
  const totalSec = mode === 'deep' ? 50 * 60 : 25 * 60

  const [running, setRunning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(totalSec)

  useEffect(() => {
    if (!running) {
      setSecondsLeft(mode === 'deep' ? 50 * 60 : 25 * 60)
    }
  }, [mode, running])

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setRunning(false)
          const mins = mode === 'deep' ? 50 : 25
          up(d => {
            if (d.planner.focusTimer) {
              d.planner.focusTimer.sessionsDone = Math.min(d.planner.focusTimer.sessionsTarget || 6, (d.planner.focusTimer.sessionsDone || 0) + 1)
              d.planner.focusTimer.totalMinutesToday = (d.planner.focusTimer.totalMinutesToday || 0) + mins
            }
          })
          sfx.chime()
          confetti()
          gain(25, 5)
          emitToast('جلسه تمرکز کامل شد! +۲۵ XP', ft.activeTaskTitle || 'تمرکز عمیق', 'trophy')
          return mode === 'deep' ? 50 * 60 : 25 * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running, mode, ft.activeTaskTitle, up])

  const switchMode = (nextMode: 'sprint' | 'deep') => {
    setRunning(false)
    setSecondsLeft(nextMode === 'deep' ? 50 * 60 : 25 * 60)
    up(d => {
      if (d.planner.focusTimer) d.planner.focusTimer.mode = nextMode
    })
    sfx.tap()
  }

  const taskOptions = useMemo(() => {
    const items: string[] = []
    for (const item of p.top3 || []) {
      if (item.title && !items.includes(item.title)) items.push(item.title)
    }
    for (const tsk of s.tasks || []) {
      if (tsk.title && !tsk.done && !items.includes(tsk.title)) items.push(tsk.title)
    }
    if (ft.activeTaskTitle && !items.includes(ft.activeTaskTitle)) items.unshift(ft.activeTaskTitle)
    return items.slice(0, 8)
  }, [p.top3, s.tasks, ft.activeTaskTitle])

  const r = 64
  const circ = 2 * Math.PI * r
  const elapsedPct = Math.max(0, Math.min(1, (totalSec - secondsLeft) / Math.max(1, totalSec)))
  const strokeOffset = running ? circ * (1 - (1 - elapsedPct)) : 0
  const sessionsDone = Math.min(ft.sessionsTarget || 6, ft.sessionsDone || 0)

  return (
    <section className="glass vcard focus-timer-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow" style={{ color: '#34d399' }}>
            <Timer size={13} />
            <span>تایمر تمرکز</span>
          </span>
          <h3 className="vcard-title">جلسهٔ کار عمیق</h3>
          <small className="num" style={{ opacity: 0.78 }}>
            {fa(sessionsDone)} از {fa(ft.sessionsTarget || 6)} جلسه · {fa(ft.totalMinutesToday || 0)} دقیقه امروز
          </small>
        </div>

        <div className="focus-session-dots" aria-hidden="true">
          {Array.from({ length: ft.sessionsTarget || 6 }, (_, i) => (
            <span key={i} className={'session-seg' + (i < sessionsDone ? ' done' : '')} />
          ))}
        </div>
      </div>

      {/* Mode Switch */}
      <div className="focus-mode-switch" role="tablist" aria-label="مدت تایمر">
        <button
          type="button"
          className={'focus-mode-btn' + (mode === 'sprint' ? ' active' : '')}
          onClick={() => switchMode('sprint')}
        >
          اسپرینت ۲۵ دقیقه‌ای
        </button>
        <button
          type="button"
          className={'focus-mode-btn' + (mode === 'deep' ? ' active' : '')}
          onClick={() => switchMode('deep')}
        >
          تمرکز عمیق ۵۰ دقیقه‌ای
        </button>
      </div>

      {/* Circular Emerald Countdown Ring */}
      <div className="focus-ring-stage">
        <svg viewBox="0 0 160 160" className="focus-ring-svg">
          <defs>
            <linearGradient id="focusRingGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#2dd4bf" />
            </linearGradient>
          </defs>
          <circle cx="80" cy="80" r={r} fill="rgba(16,185,129,0.06)" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
          <circle
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke="url(#focusRingGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={running ? circ * elapsedPct : strokeOffset}
            transform="rotate(-90 80 80)"
            style={{ transition: 'stroke-dashoffset 0.6s linear' }}
          />
        </svg>
        <div className="focus-ring-readout">
          <span className={'focus-state-tag' + (running ? ' running' : '')}>
            {running ? 'در حال تمرکز' : 'آماده'}
          </span>
          <b className="focus-time-big num">{fa(formatTimerMmSs(secondsLeft))}</b>
          <small className="num">از {fa(mode === 'deep' ? 50 : 25)} دقیقه</small>
        </div>
      </div>

      {/* Task Selector */}
      <div className="focus-task-picker">
        <label htmlFor="focus-task-sel">در حال کار روی…</label>
        <select
          id="focus-task-sel"
          className="inp sm"
          value={ft.activeTaskTitle}
          onChange={e => {
            const val = e.target.value
            up(d => {
              if (d.planner.focusTimer) d.planner.focusTimer.activeTaskTitle = val
            })
            sfx.tap()
          }}
        >
          {taskOptions.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="focus-cta-row">
        <button
          type="button"
          className={'focus-start-btn' + (running ? ' is-running' : '')}
          onClick={() => {
            setRunning(r => !r)
            sfx.tap()
          }}
        >
          {running ? <Pause size={16} /> : <Play size={16} />}
          <span>{running ? 'توقف موقت' : 'شروع تمرکز'}</span>
        </button>
        <button
          type="button"
          className="btn sm ghost focus-reset-btn"
          onClick={() => {
            setRunning(false)
            setSecondsLeft(totalSec)
            sfx.tap()
          }}
          title="بازنشانی تایمر"
          aria-label="بازنشانی تایمر"
        >
          <RotateCcw size={15} />
        </button>
      </div>
    </section>
  )
}

/* ========================================================
   12. Weekly Review Reflection Card (Video 00:06 - 00:07)
   ======================================================== */
export function WeeklyReviewWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const wr = p.weeklyReview || DEFAULT_PLANNER_WIDGETS().weeklyReview

  return (
    <section className="glass vcard weekly-review-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <NotebookPen size={13} />
            <span>بازبینی هفتگی</span>
          </span>
          <h3 className="vcard-title">{wr.weekLabel}</h3>
          <small style={{ opacity: 0.78 }}>چند خط آرام در پایان هفته بنویس</small>
        </div>
      </div>

      <div className="weekly-review-grid">
        <div className="review-box">
          <label htmlFor="wr-well">چه چیزی این هفته خوب پیش رفت؟</label>
          <textarea
            id="wr-well"
            className="inp review-area"
            placeholder="دستاوردها، عادت‌های ماندگار یا لحظه‌های خوب…"
            value={wr.wentWell}
            onChange={e => {
              const v = e.target.value
              up(d => {
                if (d.planner.weeklyReview) d.planner.weeklyReview.wentWell = v
              })
            }}
          />
        </div>
        <div className="review-box">
          <label htmlFor="wr-improve">چه چیزی را می‌توانم بهبود دهم؟</label>
          <textarea
            id="wr-improve"
            className="inp review-area"
            placeholder="تغییر کوچک یا تمرکز هفتهٔ آینده…"
            value={wr.toImprove}
            onChange={e => {
              const v = e.target.value
              up(d => {
                if (d.planner.weeklyReview) d.planner.weeklyReview.toImprove = v
              })
            }}
          />
        </div>
      </div>
    </section>
  )
}

/* ========================================================
   13. Top 5-Card KPI Overview Ribbon (Video 00:00)
   ======================================================== */
export function PlannerKpiStripWidget({
  onNavigateTab,
  onOpenSection,
}: {
  onNavigateTab?: (tab: 'today' | 'goals' | 'garden' | 'home') => void
  onOpenSection?: (sec: string) => void
}) {
  const [s, up] = useLunar()
  const t = todayIso()
  const p = getPlanner(s)
  const glasses = s.water?.[t] || 0
  const steps = p.stepsByDay?.today || 0
  const stepsTarget = p.stepsTarget || 8000
  const books = getUnifiedBookshelf(s.books, p.bookshelf)
  const leadBook = books[0]
  const readPct = leadBook ? Math.round((leadBook.read / Math.max(1, leadBook.total)) * 100) : 0
  const budget = p.dailyBudget || { spent: 350000, limit: 1200000 }
  const budgetLeft = Math.max(0, budget.limit - budget.spent)
  const nextTrip = p.travelCards?.[0]

  return (
    <div className="planner-kpi-strip" aria-label="خلاصه وضعیت امروز">
      <button
        type="button"
        className="kpi-pill-card"
        onClick={e => {
          up(d => { d.water[t] = (d.water[t] || 0) + 1 })
          sfx.pour()
          burst(e.clientX || 120, e.clientY || 280, '#38bdf8', 12)
          gain(1)
        }}
        title="کلیک برای ثبت +۱ لیوان آب"
      >
        <div className="kpi-icon kpi-sky"><Droplets size={16} /></div>
        <div className="kpi-copy">
          <small>آب امروز (+۱)</small>
          <b className="num">{fa(glasses)} / ۸ لیوان</b>
        </div>
      </button>

      <button
        type="button"
        className="kpi-pill-card"
        onClick={() => {
          sfx.tap()
          onNavigateTab?.('home')
        }}
      >
        <div className="kpi-icon kpi-emerald"><Footprints size={16} /></div>
        <div className="kpi-copy">
          <small>قدم‌های امروز</small>
          <b className="num">{fa(steps.toLocaleString('fa-IR'))} / {fa(stepsTarget.toLocaleString('fa-IR'))}</b>
        </div>
      </button>

      <button
        type="button"
        className="kpi-pill-card"
        onClick={() => {
          sfx.tap()
          onNavigateTab?.('garden')
        }}
      >
        <div className="kpi-icon kpi-amber"><BookOpen size={16} /></div>
        <div className="kpi-copy">
          <small>مطالعه کتاب</small>
          <b className="num">{fa(readPct)}٪ · {leadBook?.faTitle?.split('،')[0] || 'کتاب'}</b>
        </div>
      </button>

      <button
        type="button"
        className="kpi-pill-card"
        onClick={() => {
          sfx.tap()
          onOpenSection ? onOpenSection('finance') : onNavigateTab?.('home')
        }}
      >
        <div className="kpi-icon kpi-rose"><Wallet size={16} /></div>
        <div className="kpi-copy">
          <small>بودجه مانده</small>
          <b className="num">{fa((budgetLeft / 1000).toLocaleString('fa-IR'))} هزار ت</b>
        </div>
      </button>

      <button
        type="button"
        className="kpi-pill-card"
        onClick={() => {
          sfx.tap()
          onNavigateTab?.('goals')
        }}
      >
        <div className="kpi-icon kpi-violet"><CalendarHeart size={16} /></div>
        <div className="kpi-copy">
          <small>{nextTrip?.destination || 'رویداد نزدیک'}</small>
          <b className="num">{fa(nextTrip?.daysLeft || 11)} روز مانده</b>
        </div>
      </button>
    </div>
  )
}

/* ========================================================
   14. Daily Checklists Card ("Listas del día" — Video 00:00)
   ======================================================== */
export function DailyListsWidget() {
  const [s, up] = useLunar()
  const p = getPlanner(s)
  const lists: DailyCheckListGroup[] = p.dailyLists?.length ? p.dailyLists : DEFAULT_PLANNER_WIDGETS().dailyLists
  const [activeListId, setActiveListId] = useState<string>(lists[0]?.id || 'morning-prep')
  const [newItemText, setNewItemText] = useState('')

  const curList = lists.find(l => l.id === activeListId) || lists[0]
  const doneCount = curList.items.filter(i => i.done).length

  const toggleItem = (itemId: number, e: any) => {
    let checked = false
    up(d => {
      const grp = d.planner.dailyLists?.find((g: any) => g.id === curList.id)
      const it = grp?.items.find((x: any) => x.id === itemId)
      if (!it) return
      checked = !it.done
      it.done = checked
    })
    if (checked) {
      sfx.done()
      burst(e.clientX || 200, e.clientY || 200, curList.accent || '#38bdf8', 12)
      gain(5)
    } else {
      sfx.tap()
    }
  }

  const addItem = (e: any) => {
    e.preventDefault()
    if (!newItemText.trim()) return
    up(d => {
      if (!Array.isArray(d.planner.dailyLists)) d.planner.dailyLists = DEFAULT_PLANNER_WIDGETS().dailyLists
      const grp = d.planner.dailyLists.find((g: any) => g.id === curList.id)
      grp?.items.push({ id: Date.now(), text: newItemText.trim(), done: false })
    })
    setNewItemText('')
    sfx.tap()
  }

  const removeItem = (itemId: number) => {
    up(d => {
      const grp = d.planner.dailyLists?.find((g: any) => g.id === curList.id)
      if (grp) grp.items = grp.items.filter((x: any) => x.id !== itemId)
    })
    sfx.tap()
  }

  return (
    <section className="glass vcard daily-lists-card">
      <div className="vcard-head">
        <div>
          <span className="vcard-eyebrow">
            <ListChecks size={13} />
            <span>چک‌لیست‌های روز</span>
          </span>
          <h3 className="vcard-title">فهرست‌های روزانه</h3>
        </div>
        <small className="num gold">
          {fa(doneCount)} از {fa(curList.items.length)} انجام‌شده
        </small>
      </div>

      <div className="daily-list-tabs" role="tablist" aria-label="انتخاب فهرست">
        {lists.map(grp => (
          <button
            key={grp.id}
            type="button"
            role="tab"
            aria-selected={grp.id === curList.id}
            className={'chip sm' + (grp.id === curList.id ? ' on' : '')}
            onClick={() => {
              setActiveListId(grp.id)
              sfx.tap()
            }}
          >
            {grp.title}
          </button>
        ))}
      </div>

      <div className="daily-list-items">
        {curList.items.map(it => (
          <div key={it.id} className={'daily-list-row' + (it.done ? ' done' : '')}>
            <button
              type="button"
              className={'tick sm' + (it.done ? ' on' : '')}
              onClick={e => toggleItem(it.id, e)}
              aria-label={it.text}
            >
              {it.done && <Check size={11} strokeWidth={3} />}
            </button>
            <span className="daily-list-txt ell grow">{it.text}</span>
            <button type="button" className="x" onClick={() => removeItem(it.id)} aria-label={`حذف ${it.text}`}>
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={addItem} className="row" style={{ gap: 6, marginTop: 10 }}>
        <input
          className="inp sm grow"
          placeholder="افزودن مورد به فهرست…"
          value={newItemText}
          onChange={e => setNewItemText(e.target.value)}
        />
        <button type="submit" className="btn sm ghost" aria-label="افزودن مورد">
          <Plus size={14} />
        </button>
      </form>
    </section>
  )
}

