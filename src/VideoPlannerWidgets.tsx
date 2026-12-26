import { useState, useRef, useEffect } from 'react'
import { useLunar, gain } from './store'
import { fa, todayIso } from './jalali'
import { sfx, burst, floatEmoji, confetti } from './fx'

/* ========================================================
   1. Goal Mountain Summit Tracker (Video 00:15 - 00:17)
   "برنامه‌ها / قدم‌به‌قدم تا هدف"
   ======================================================== */
export function GoalMountainSummitWidget({ onOpenGoals }: { onOpenGoals?: () => void }) {
  const [activeGoalIndex, setActiveGoalIndex] = useState(0)
  const [newStepText, setNewStepText] = useState('')
  const [showAddStep, setShowAddStep] = useState(false)

  const goals = [
    {
      id: 'marathon',
      title: 'دویدن نیمه‌ماراتن (هدف‌های ۱۴۰۵)',
      category: 'تندرستی و استقامت',
      summitDays: 251,
      peakIcon: '🏃‍♀️',
      steps: [
        { id: 1, text: 'برای مسابقه ثبت‌نام کن', done: true },
        { id: 2, text: 'مسیر تمرین را تا اینجا برو', done: true },
        { id: 3, text: '۵۰ کیلومتر دو در ماه', done: true },
        { id: 4, text: 'مسیر اصلی را تمرین کن', done: false },
        { id: 5, text: 'روز مسابقه و فتح قله', done: false },
      ],
      camps: [
        { label: '۲۹۱ روز پیش: تصمیم اولیه', alt: 25 },
        { label: '۲۷۱ روز: صندوق تجهیزات', alt: 50 },
        { label: '۲۵۱ روز: تمرین استقامتی', alt: 75 },
      ],
    },
    {
      id: 'phd2028',
      title: 'پذیرش PhD بیومدیکال اروپا ۲۰۲۸',
      category: 'پژوهش و آینده',
      summitDays: 480,
      peakIcon: '🎓',
      steps: [
        { id: 1, text: 'نهایی‌سازی پروپوزال سلول‌های بنیادی', done: true },
        { id: 2, text: 'آزمون تخصصی زبان و نمره هدف', done: true },
        { id: 3, text: 'ارسال مقاله به ژورنال بین‌المللی', done: false },
        { id: 4, text: 'مکاتبه با ۳ استاد راهنما', done: false },
        { id: 5, text: 'پذیرش رسمی و اخذ ویزا', done: false },
      ],
      camps: [
        { label: 'پایگاه ۱: رزومه علمی', alt: 30 },
        { label: 'پایگاه ۲: مقاله پژوهشی', alt: 60 },
        { label: 'پایگاه ۳: مصاحبه دانشگاه', alt: 85 },
      ],
    },
  ]

  const curGoal = goals[activeGoalIndex]
  const [stepsState, setStepsState] = useState(curGoal.steps)

  useEffect(() => {
    setStepsState(goals[activeGoalIndex].steps)
  }, [activeGoalIndex])

  const toggleStep = (stepId: number, e: any) => {
    setStepsState(prev =>
      prev.map(s => {
        if (s.id === stepId) {
          const willBe = !s.done
          if (willBe) {
            sfx.done()
            burst(e.clientX || 200, e.clientY || 200, '#ffd978', 16)
            gain(20)
          } else {
            sfx.tap()
          }
          return { ...s, done: willBe }
        }
        return s
      })
    )
  }

  const handleAddStep = (e: any) => {
    e.preventDefault()
    if (!newStepText.trim()) return
    const newS = { id: Date.now(), text: newStepText.trim(), done: false }
    setStepsState([...stepsState, newS])
    setNewStepText('')
    setShowAddStep(false)
    sfx.tap()
  }

  const doneCount = stepsState.filter(s => s.done).length
  const progressPct = Math.round((doneCount / Math.max(1, stepsState.length)) * 100)

  return (
    <div className="glass mountain-summit-card">
      <div className="row between" style={{ marginBottom: 10 }}>
        <div>
          <b className="card-kicker">برنامه‌ها — قدم‌به‌قدم تا هدف</b>
          <h3 className="mountain-goal-title">{curGoal.title}</h3>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button
            type="button"
            className="chip sm"
            onClick={() => setActiveGoalIndex(i => (i === 0 ? 1 : 0))}
          >
            تغییر هدف ⟲
          </button>
          <button type="button" className="iconbtn" onClick={onOpenGoals}>
            همه اهداف ←
          </button>
        </div>
      </div>

      <div className="mountain-stage-wrap">
        {/* Mountain Panorama SVG */}
        <svg viewBox="0 0 460 170" className="mountain-svg" aria-hidden="true">
          <defs>
            <linearGradient id="mtnGrad1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="60%" stopColor="#2e1065" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="mtnSnow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#c7d2fe" />
            </linearGradient>
            <linearGradient id="skyTrail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Distant Hills */}
          <path d="M 0 170 L 60 110 L 150 145 L 240 90 L 360 150 L 460 100 L 460 170 Z" fill="#1e1b4b" opacity="0.6" />

          {/* Majestic Summit Peak */}
          <path d="M 40 170 L 220 30 L 420 170 Z" fill="url(#mtnGrad1)" />
          {/* Snowy Peak Cap */}
          <path d="M 185 58 L 220 30 L 255 58 L 235 68 L 220 62 L 205 70 Z" fill="url(#mtnSnow)" />

          {/* Elevation Trail Line */}
          <path
            d="M 60 160 Q 120 140 160 110 T 220 40"
            fill="none"
            stroke="url(#skyTrail)"
            strokeWidth="3"
            strokeDasharray="5,4"
          />

          {/* Camps along the trail */}
          <circle cx="95" cy="148" r="5" fill="#38bdf8" />
          <circle cx="150" cy="116" r="5" fill="#a855f7" />
          <circle cx="188" cy="80" r="5" fill="#f472b6" />

          {/* Summit Flag */}
          <line x1="220" y1="36" x2="220" y2="14" stroke="#fbbf24" strokeWidth="2.5" />
          <polygon points="220,14 246,21 220,28" fill="#fbbf24" />
          <circle cx="220" cy="14" r="3.5" fill="#fff" />
        </svg>

        {/* Floating Summit Badge */}
        <div className="summit-elevation-badge">
          <span className="badge-flag">🚩 {curGoal.peakIcon}</span>
          <span className="badge-text num">{fa(progressPct)}٪ فتح شده</span>
        </div>
      </div>

      {/* Checklist to Summit */}
      <div className="summit-checklist">
        {stepsState.map((step, idx) => (
          <div
            key={step.id}
            className={'summit-step-row' + (step.done ? ' done' : '')}
            onClick={e => toggleStep(step.id, e)}
          >
            <button type="button" className={'tick' + (step.done ? ' on' : '')}>
              {step.done ? '✓' : ''}
            </button>
            <span className="step-num num">{fa(idx + 1)}.</span>
            <span className="step-text ell grow">{step.text}</span>
          </div>
        ))}
      </div>

      {/* Add Step Action */}
      {showAddStep ? (
        <form onSubmit={handleAddStep} className="row add-step-form" style={{ marginTop: 8 }}>
          <input
            type="text"
            className="inp sm grow"
            placeholder="عنوان گام جدید برای رسیدن به قله..."
            value={newStepText}
            onChange={e => setNewStepText(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn sm aibtn">
            ثبت گام
          </button>
          <button type="button" className="btn sm ghost" onClick={() => setShowAddStep(false)}>
            انصراف
          </button>
        </form>
      ) : (
        <div className="row between" style={{ marginTop: 10 }}>
          <button
            type="button"
            className="btn sm ghost"
            onClick={() => setShowAddStep(true)}
          >
            + افزودن گام
          </button>
          <small className="num gold">
            {fa(doneCount)} از {fa(stepsState.length)} گام انجام شد
          </small>
        </div>
      )}
    </div>
  )
}

/* ========================================================
   2. 3D Flippable Travel & Packing Cards (Video 00:18 - 00:21)
   "سفرها و رویدادها / کارت سفر رو برگردون"
   ======================================================== */
export function TravelPackingCardsWidget() {
  const [trips, setTrips] = useState([
    {
      id: 'gilan',
      destination: 'سفر به گیلان',
      date: '۲۲ دی',
      daysLeft: 23,
      coverColor: 'linear-gradient(135deg, #0d9488 0%, #115e59 100%)',
      sceneIcon: '🌊',
      flipped: false,
      luggage: [
        { id: 1, item: 'خرید بلیت رفت و برگشت', packed: true },
        { id: 2, item: 'برداشتن کلاه آفتابی و عینک', packed: true },
        { id: 3, item: 'برداشتن لباس شنا و حوله', packed: true },
        { id: 4, item: 'دانلود نقشه آفلاین جاده', packed: true },
        { id: 5, item: 'آماده کردن کیف و دوربین', packed: false },
        { id: 6, item: 'چک کردن رزرو اقامتگاه', packed: false },
      ],
    },
    {
      id: 'wedding',
      destination: 'عروسی ثنا',
      date: '۱۹ بهمن',
      daysLeft: 50,
      coverColor: 'linear-gradient(135deg, #ec4899 0%, #9d174d 100%)',
      sceneIcon: '🏰',
      flipped: false,
      luggage: [
        { id: 1, item: 'پرو و آماده‌سازی لباس مجلسی', packed: true },
        { id: 2, item: 'هماهنگی آرایشگاه و میکاپ', packed: true },
        { id: 3, item: 'خرید کادوی عروسی', packed: false },
        { id: 4, item: 'کفش پاشنه‌دار و اکسسوری', packed: false },
      ],
    },
  ])

  const [newLuggageItem, setNewLuggageItem] = useState('')
  const [activeAddId, setActiveAddId] = useState<string | null>(null)

  const flipCard = (tripId: string) => {
    sfx.tap()
    setTrips(prev =>
      prev.map(t => (t.id === tripId ? { ...t, flipped: !t.flipped } : t))
    )
  }

  const toggleLuggage = (tripId: string, itemId: number, e: any) => {
    e.stopPropagation()
    setTrips(prev =>
      prev.map(t => {
        if (t.id !== tripId) return t
        const updated = t.luggage.map(l => {
          if (l.id === itemId) {
            const willBe = !l.packed
            if (willBe) {
              sfx.done()
              burst(e.clientX || 200, e.clientY || 200, '#38bdf8', 12)
            } else {
              sfx.tap()
            }
            return { ...l, packed: willBe }
          }
          return l
        })
        return { ...t, luggage: updated }
      })
    )
  }

  const addLuggageItem = (tripId: string, e: any) => {
    e.preventDefault()
    if (!newLuggageItem.trim()) return
    setTrips(prev =>
      prev.map(t => {
        if (t.id !== tripId) return t
        return {
          ...t,
          luggage: [
            ...t.luggage,
            { id: Date.now(), item: newLuggageItem.trim(), packed: false },
          ],
        }
      })
    )
    setNewLuggageItem('')
    setActiveAddId(null)
    sfx.tap()
  }

  return (
    <div className="glass travel-packing-card">
      <div className="row between" style={{ marginBottom: 12 }}>
        <div>
          <b className="card-kicker">سفرها و رویدادها (Travel & Events)</b>
          <small style={{ display: 'block' }}>کارت سفر را برگردان تا فهرست چمدان را ببینی</small>
        </div>
        <span className="travel-header-badge">✈️ چمدان هوشمند</span>
      </div>

      <div className="travel-cards-grid">
        {trips.map(trip => {
          const total = trip.luggage.length
          const packedCount = trip.luggage.filter(l => l.packed).length
          const pct = Math.round((packedCount / Math.max(1, total)) * 100)
          const allPacked = total > 0 && packedCount === total

          return (
            <div
              key={trip.id}
              className={'flip-container' + (trip.flipped ? ' is-flipped' : '')}
            >
              <div className="flipper">
                {/* Front Side: Postcard Cover */}
                <div
                  className="card-front"
                  style={{ background: trip.coverColor }}
                  onClick={() => flipCard(trip.id)}
                >
                  <div className="stamp-badge">
                    <span>💌</span>
                  </div>
                  <div className="card-scene-icon">{trip.sceneIcon}</div>
                  <div className="card-front-info">
                    <span className="trip-date num">{trip.date}</span>
                    <h4 className="trip-dest">{trip.destination}</h4>
                    <div className="trip-countdown-pill num">
                      {fa(trip.daysLeft)} روز مانده ↺
                    </div>
                  </div>
                </div>

                {/* Back Side: Luggage Packing Checklist */}
                <div className="card-back" onClick={e => e.stopPropagation()}>
                  <div className="row between back-header">
                    <div>
                      <b className="ell">{trip.destination}</b>
                      <small className="num">
                        {fa(packedCount)} از {fa(total)} آماده ({fa(pct)}٪)
                      </small>
                    </div>
                    <button
                      type="button"
                      className="iconbtn sm"
                      onClick={() => flipCard(trip.id)}
                      title="برگشت به کارت"
                    >
                      ↺ برگشت
                    </button>
                  </div>

                  <div className="luggage-list">
                    {trip.luggage.map(item => (
                      <div
                        key={item.id}
                        className={'luggage-row' + (item.packed ? ' packed' : '')}
                        onClick={e => toggleLuggage(trip.id, item.id, e)}
                      >
                        <button type="button" className={'tick sm' + (item.packed ? ' on' : '')}>
                          {item.packed ? '✓' : ''}
                        </button>
                        <span className="luggage-text ell grow">{item.item}</span>
                      </div>
                    ))}
                  </div>

                  {activeAddId === trip.id ? (
                    <form onSubmit={e => addLuggageItem(trip.id, e)} className="row luggage-add-form">
                      <input
                        type="text"
                        className="inp sm grow"
                        placeholder="آیتم جدید چمدان..."
                        value={newLuggageItem}
                        onChange={e => setNewLuggageItem(e.target.value)}
                        autoFocus
                      />
                      <button type="submit" className="btn sm aibtn">
                        +
                      </button>
                      <button
                        type="button"
                        className="btn sm ghost"
                        onClick={() => setActiveAddId(null)}
                      >
                        ✕
                      </button>
                    </form>
                  ) : (
                    <div className="row between back-footer">
                      <button
                        type="button"
                        className="btn sm ghost"
                        onClick={() => setActiveAddId(trip.id)}
                      >
                        + افزودن به چمدان
                      </button>
                      {allPacked && <span className="packed-ready-tag">آماده شد ✓</span>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ========================================================
   3. Interactive Emergency Piggy Bank (Video 00:03, 00:27 - 00:30)
   "صندوق روز مبادا - قلکت رو پر کن"
   ======================================================== */
export function EmergencyPiggyBankWidget({ onOpenFinance }: { onOpenFinance?: () => void }) {
  const [savedAmount, setSavedAmount] = useState(56900000)
  const targetAmount = 60000000
  const daysLeft = 34
  const [coinAnimating, setCoinAnimating] = useState(false)

  const pct = Math.min(120, Math.round((savedAmount / targetAmount) * 100))
  const isGoalReached = savedAmount >= targetAmount

  const addDeposit = (amount: number, e: any) => {
    const nextVal = savedAmount + amount
    setSavedAmount(nextVal)
    setCoinAnimating(true)
    setTimeout(() => setCoinAnimating(false), 800)

    sfx.coin()
    const rect = e.currentTarget?.getBoundingClientRect?.()
    const x = e.clientX || (rect ? rect.left + rect.width / 2 : 200)
    const y = e.clientY || (rect ? rect.top + rect.height / 2 : 200)

    burst(x, y, '#ffd700', 16)
    floatEmoji(x, y, '🪙', 4)
    gain(10)

    if (nextVal >= targetAmount && savedAmount < targetAmount) {
      confetti()
    }
  }

  return (
    <div className="glass piggy-bank-card">
      <div className="row between" style={{ marginBottom: 8 }}>
        <div>
          <b className="card-kicker">صندوق روز مبادا (Emergency Fund)</b>
          <small style={{ display: 'block' }}>
            {fa(daysLeft)} روز مانده تا هدف · ۳ بهمن
          </small>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <span className="piggy-pct-tag num">{fa(pct)}٪</span>
          <button type="button" className="iconbtn" onClick={onOpenFinance}>
            مالی ←
          </button>
        </div>
      </div>

      <div className="piggy-jar-stage">
        {/* Glass Jar Graphic */}
        <div className="piggy-glass-jar">
          <div className="jar-lid" />
          <div className="jar-neck" />
          <div className="jar-body">
            {/* Coins Fill Liquid & Level */}
            <div
              className="jar-fill"
              style={{ height: `${Math.min(94, Math.max(15, pct))}%` }}
            >
              <div className="coins-sparkle" />
            </div>

            {/* Floating / Dropping Coin */}
            {coinAnimating && <div className="dropping-coin">🪙</div>}

            {/* Golden Coins Pile inside */}
            <div className="jar-coins-pile">
              <span>🪙</span>
              <span>🪙</span>
              <span>🪙</span>
              <span>🪙</span>
            </div>

            {/* Success Label if filled */}
            {isGoalReached && (
              <div className="jar-goal-reached">
                <b>تکمیل شد!</b>
                <small>به هدف پس‌انداز رسیدی 🎉</small>
              </div>
            )}
          </div>
        </div>

        {/* Amount Display */}
        <div className="piggy-amount-column">
          <span className="amount-label">موجودی فعلی صندوق</span>
          <div className="amount-display num">
            <b>{fa(savedAmount.toLocaleString('fa-IR'))}</b>
            <span className="unit">تومان</span>
          </div>
          <div className="meter thin" style={{ margin: '8px 0' }}>
            <i style={{ width: `${Math.min(100, pct)}%` }} />
          </div>
          <div className="row between num" style={{ fontSize: 11.5, opacity: 0.85 }}>
            <span>هدف: {fa(targetAmount.toLocaleString('fa-IR'))} تومان</span>
            <span>{isGoalReached ? 'هدف رد شد ✓' : `${fa((targetAmount - savedAmount).toLocaleString('fa-IR'))} مانده`}</span>
          </div>
        </div>
      </div>

      {/* Quick Deposit Buttons */}
      <div className="piggy-deposit-buttons">
        <button
          type="button"
          className="btn sm aibtn deposit-btn"
          onClick={e => addDeposit(250000, e)}
        >
          + ۲۵۰,۰۰۰ تومان
        </button>
        <button
          type="button"
          className="btn sm aibtn deposit-btn"
          onClick={e => addDeposit(1000000, e)}
        >
          + ۱,۰۰۰,۰۰۰ تومان
        </button>
        <button
          type="button"
          className="btn sm aibtn deposit-btn"
          onClick={e => addDeposit(2000000, e)}
        >
          + ۲,۰۰۰,۰۰۰ تومان
        </button>
      </div>
    </div>
  )
}

/* ========================================================
   4. House Chores Spinning Wheel (Video 00:05, 00:33 - 00:34)
   "گردونه کارهای خانه / نوبت کیه؟"
   ======================================================== */
export function ChoresWheelWidget() {
  const chores = [
    { text: 'شستن ماشین', color: '#6366f1' },
    { text: 'جارو کشیدن', color: '#ec4899' },
    { text: 'شستن لباس‌ها', color: '#3b82f6' },
    { text: 'تمیز کردن حمام', color: '#10b981' },
    { text: 'مرتب کردن پکیج', color: '#f59e0b' },
    { text: 'خرید خانه', color: '#8b5cf6' },
    { text: 'گردگیری', color: '#14b8a6' },
    { text: 'تمیز کردن پنجره', color: '#f43f5e' },
  ]

  const [rotation, setRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [selectedChore, setSelectedChore] = useState<string | null>(null)

  const spinWheel = () => {
    if (isSpinning) return
    setIsSpinning(true)
    setSelectedChore(null)
    sfx.spin()

    // Random slices to spin
    const fullSpins = 5 + Math.floor(Math.random() * 4) // 5 to 8 rotations
    const sliceAngle = 360 / chores.length
    const targetSlice = Math.floor(Math.random() * chores.length)
    const extraAngle = targetSlice * sliceAngle + sliceAngle / 2
    const totalRotation = rotation + fullSpins * 360 + extraAngle

    setRotation(totalRotation)

    setTimeout(() => {
      setIsSpinning(false)
      const normalizedAngle = (360 - (totalRotation % 360)) % 360
      const winIndex = Math.floor(normalizedAngle / sliceAngle) % chores.length
      const chosen = chores[winIndex].text
      setSelectedChore(chosen)
      sfx.done()
      burst(window.innerWidth / 2, window.innerHeight / 2, '#a855f7', 20)
      gain(5)
    }, 3800)
  }

  return (
    <div className="glass chores-wheel-card">
      <div className="row between" style={{ marginBottom: 8 }}>
        <div>
          <b className="card-kicker">گردونهٔ کارهای خانه (Chores Wheel)</b>
          <small style={{ display: 'block' }}>بگذار گردونه کار بعدی را منصفانه انتخاب کند!</small>
        </div>
        <span className="wheel-badge">🎡 نوبت کیه؟</span>
      </div>

      <div className="wheel-stage-wrap">
        {/* Top Pointer Needle */}
        <div className="wheel-needle" />

        {/* Spinning Wheel */}
        <div
          className="wheel-disc"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning
              ? 'transform 3.8s cubic-bezier(0.12, 0.8, 0.2, 1)'
              : 'none',
          }}
        >
          <svg viewBox="0 0 240 240" className="wheel-svg">
            {chores.map((chore, idx) => {
              const slice = 360 / chores.length
              const startAngle = idx * slice
              const endAngle = (idx + 1) * slice
              const startRad = ((startAngle - 90) * Math.PI) / 180
              const endRad = ((endAngle - 90) * Math.PI) / 180
              const x1 = 120 + 115 * Math.cos(startRad)
              const y1 = 120 + 115 * Math.sin(startRad)
              const x2 = 120 + 115 * Math.cos(endRad)
              const y2 = 120 + 115 * Math.sin(endRad)
              const pathData = `M 120 120 L ${x1} ${y1} A 115 115 0 0 1 ${x2} ${y2} Z`

              const midAngle = startAngle + slice / 2
              const midRad = ((midAngle - 90) * Math.PI) / 180
              const tx = 120 + 72 * Math.cos(midRad)
              const ty = 120 + 72 * Math.sin(midRad)

              return (
                <g key={idx}>
                  <path d={pathData} fill={chore.color} stroke="#1e1b4b" strokeWidth="2" />
                  <text
                    x={tx}
                    y={ty}
                    fill="#ffffff"
                    fontSize="9.5"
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
            {/* Center Pin */}
            <circle cx="120" cy="120" r="22" fill="#1e1b4b" stroke="#ffd700" strokeWidth="3" />
            <circle cx="120" cy="120" r="10" fill="#ffd700" />
          </svg>
        </div>

        {/* Center Spin Trigger Button */}
        <button
          type="button"
          className="btn sm aibtn wheel-spin-btn"
          disabled={isSpinning}
          onClick={spinWheel}
        >
          {isSpinning ? 'در حال چرخش...' : 'بچرخون! 🎯'}
        </button>
      </div>

      {/* Selected Result Banner */}
      {selectedChore && (
        <div className="wheel-result-banner glass">
          <span>✨ کار انتخابی گردونه:</span>
          <b>{selectedChore}</b>
        </div>
      )}
    </div>
  )
}

/* ========================================================
   5. Family Birthdays with Lit Candles (Video 00:31 - 00:32)
   "تولدها یادت می‌مونه / شمع‌ها را روشن کن"
   ======================================================== */
export function BirthdayCelebrationWidget() {
  const [birthdays, setBirthdays] = useState([
    { id: 1, name: 'آنا', date: '۱۱ دی', daysLeft: 11, candlesLit: 3, age: 24, cakeColor: '#f472b6' },
    { id: 2, name: 'کیکی', date: '۲۶ دی', daysLeft: 27, candlesLit: 2, age: 26, cakeColor: '#38bdf8' },
    { id: 3, name: 'رضا', date: '۱۲ اسفند', daysLeft: 74, candlesLit: 1, age: 30, cakeColor: '#a855f7' },
  ])

  const lightCandle = (id: number, e: any) => {
    sfx.done()
    burst(e.clientX || 200, e.clientY || 200, '#ffd700', 16)
    floatEmoji(e.clientX || 200, e.clientY || 200, '🎂', 3)
    gain(5)

    setBirthdays(prev =>
      prev.map(b => (b.id === id ? { ...b, candlesLit: (b.candlesLit % 3) + 1 } : b))
    )
  }

  return (
    <div className="glass birthday-widget-card">
      <div className="row between" style={{ marginBottom: 10 }}>
        <div>
          <b className="card-kicker">تولدها یادت می‌مونه (Birthdays)</b>
          <small style={{ display: 'block' }}>شمع‌ها را روشن کن و روزهای مانده را جشن بگیر</small>
        </div>
        <span className="birthday-badge">🎂 تولدهای آینده</span>
      </div>

      <div className="birthdays-list">
        {birthdays.map(b => (
          <div key={b.id} className="birthday-card-item">
            <div className="cake-stage" onClick={e => lightCandle(b.id, e)} title="روی کیک بزن تا شمع‌ها روشن شوند!">
              <div className="cake-candles-row">
                {[...Array(3)].map((_, i) => (
                  <span
                    key={i}
                    className={'cake-candle' + (i < b.candlesLit ? ' lit' : '')}
                  >
                    <i className="candle-flame-dot" />
                    <i className="candle-stick" />
                  </span>
                ))}
              </div>
              <div className="cake-body" style={{ background: b.cakeColor }}>
                <span className="cake-frosting" />
              </div>
            </div>

            <div className="birthday-info grow">
              <div className="row between">
                <b className="bday-name">{b.name}</b>
                <span className="bday-days num">{fa(b.daysLeft)} روز مانده</span>
              </div>
              <small className="bday-date num">{b.date} · {fa(b.daysLeft)} روز تا جشن مانده</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ========================================================
   6. Plants Watering Care (Video 00:35 - 00:36)
   "گیاهان خانگی / به گلدون‌ها آب بده"
   ======================================================== */
export function PlantsWateringWidget() {
  const [plants, setPlants] = useState([
    { id: 1, name: 'موشی (پیله‌آ)', daysUntil: 4, interval: 5, icon: '🪴', hydrated: false },
    { id: 2, name: 'پوتوس قلبی', daysUntil: 1, interval: 3, icon: '🌿', hydrated: false },
    { id: 3, name: 'سانسوریا نقره‌ای', daysUntil: 6, interval: 7, icon: '🌱', hydrated: false },
  ])

  const waterPlant = (id: number, e: any) => {
    sfx.pour()
    burst(e.clientX || 200, e.clientY || 200, '#38bdf8', 16)
    floatEmoji(e.clientX || 200, e.clientY || 200, '💧', 4)
    gain(5)

    setPlants(prev =>
      prev.map(p =>
        p.id === id ? { ...p, daysUntil: p.interval, hydrated: true } : p
      )
    )
  }

  return (
    <div className="glass plants-care-card">
      <div className="row between" style={{ marginBottom: 10 }}>
        <div>
          <b className="card-kicker">گیاهان خانگی (Indoor Plants)</b>
          <small style={{ display: 'block' }}>به گلدون‌ها آب بده تا همیشه شاداب باشند</small>
        </div>
        <span className="plants-badge">🌿 باغبانی آرام</span>
      </div>

      <div className="plants-grid">
        {plants.map(plant => (
          <div key={plant.id} className={'plant-card-item' + (plant.hydrated ? ' watered' : '')}>
            <div className="plant-avatar">
              <span className="plant-emoji">{plant.icon}</span>
              {plant.hydrated && <span className="plant-sparkle">✨</span>}
            </div>
            <div className="plant-info">
              <b className="plant-name ell">{plant.name}</b>
              <small className="plant-schedule num">
                {plant.hydrated
                  ? 'آب داده شد ✓'
                  : `${fa(plant.daysUntil)} روز تا آبیاری`}
              </small>
              <button
                type="button"
                className="btn sm aibtn water-btn"
                onClick={e => waterPlant(plant.id, e)}
              >
                آبیاری ثبت شد 💧
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ========================================================
   7. Focus Garden Widget (Video 00:06, 00:47 - 00:48)
   "روزنوشت / باغ تمرکز — هر تمرکز، یک گل تازه رویید"
   ======================================================== */
export function FocusGardenWidget() {
  const [flowers, setFlowers] = useState([
    { id: 1, day: 'جمعه', color: '#f472b6', x: 18, delay: 0 },
    { id: 2, day: 'شنبه', color: '#c084fc', x: 38, delay: 0.2 },
    { id: 3, day: 'یکشنبه', color: '#fbbf24', x: 58, delay: 0.4 },
    { id: 4, day: 'دوشنبه', color: '#38bdf8', x: 78, delay: 0.6 },
  ])

  const plantSeed = (e: any) => {
    sfx.chime()
    const colors = ['#f472b6', '#c084fc', '#fbbf24', '#38bdf8', '#34d399', '#fb7185']
    const pickColor = colors[Math.floor(Math.random() * colors.length)]
    const newF = {
      id: Date.now(),
      day: 'امروز',
      color: pickColor,
      x: 15 + Math.floor(Math.random() * 70),
      delay: 0,
    }
    setFlowers(prev => [...prev, newF])
    burst(e.clientX || 200, e.clientY || 200, pickColor, 18)
    floatEmoji(e.clientX || 200, e.clientY || 200, '🌸', 5)
    gain(20)
  }

  return (
    <div className="glass focus-garden-card">
      <div className="row between" style={{ marginBottom: 8 }}>
        <div>
          <b className="card-kicker">باغ تمرکز (Focus Garden)</b>
          <small style={{ display: 'block' }}>هر جلسهٔ کار عمیق و تمرکز، یک گل تازه می‌رویاند</small>
        </div>
        <button type="button" className="btn sm aibtn" onClick={plantSeed}>
          + کاشت بذر تمرکز 🌱
        </button>
      </div>

      <div className="meadow-canvas">
        {/* Sky and gentle sun */}
        <div className="meadow-sun" />

        {/* Grass Terrain */}
        <div className="meadow-ground" />

        {/* Blooming Flowers in Meadow */}
        <div className="meadow-flowers">
          {flowers.map((fl, idx) => (
            <div
              key={fl.id}
              className="meadow-flower"
              style={{
                left: `${fl.x}%`,
                animationDelay: `${fl.delay}s`,
              }}
            >
              <div className="flower-head">
                <svg viewBox="0 0 36 36" className="flower-svg">
                  <circle cx="18" cy="18" r="7" fill={fl.color} />
                  {[0, 60, 120, 180, 240, 300].map(deg => (
                    <circle
                      key={deg}
                      cx="18"
                      cy="9"
                      r="5"
                      fill={fl.color}
                      opacity="0.85"
                      transform={`rotate(${deg} 18 18)`}
                    />
                  ))}
                  <circle cx="18" cy="18" r="4" fill="#fef08a" />
                </svg>
              </div>
              <div className="flower-stem" />
              <span className="flower-day-tag">{fl.day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ========================================================
   8. Year in Pixels Mood Grid (Video 00:07, 00:44 - 00:46)
   "روزنوشت / یک سال در پیکسل‌ها — هر مربع یک روز"
   ======================================================== */
export function YearInPixelsWidget() {
  const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
  const [hoveredCell, setHoveredCell] = useState<{ m: string; d: number; mood: string; memo: string } | null>(null)

  // Mood types
  const moods = [
    { key: 'great', label: 'عالی', color: '#10b981', count: 64 },
    { key: 'good', label: 'خوب', color: '#38bdf8', count: 52 },
    { key: 'normal', label: 'معمولی', color: '#f59e0b', count: 48 },
    { key: 'hard', label: 'سخت', color: '#f43f5e', count: 24 },
  ]

  // Deterministic cell colors
  const getCellColor = (mIdx: number, dIdx: number) => {
    const seed = (mIdx * 31 + dIdx * 7) % 100
    if (seed < 40) return '#10b981'
    if (seed < 70) return '#38bdf8'
    if (seed < 88) return '#f59e0b'
    return '#f43f5e'
  }

  return (
    <div className="glass year-pixels-card">
      <div className="row between" style={{ marginBottom: 10 }}>
        <div>
          <b className="card-kicker">یک سال در پیکسل‌ها (Year in Pixels)</b>
          <small style={{ display: 'block' }}>هر مربع حال‌وهوای یک روز رویا جان</small>
        </div>
        <div className="mood-legend-row">
          {moods.map(m => (
            <span key={m.key} className="mood-chip">
              <i className="mood-dot" style={{ background: m.color }} />
              <small>{m.label}</small>
            </span>
          ))}
        </div>
      </div>

      <div className="pixels-grid-scroll">
        <div className="pixels-grid-table">
          {/* Header Row: Month Names */}
          <div className="pixels-month-header">
            {months.map(m => (
              <span key={m} className="month-label">
                {m}
              </span>
            ))}
          </div>

          {/* 30 Days Rows */}
          <div className="pixels-matrix">
            {[...Array(28)].map((_, day) => (
              <div key={day} className="pixels-matrix-row">
                {months.map((m, mIdx) => {
                  const col = getCellColor(mIdx, day)
                  return (
                    <div
                      key={mIdx}
                      className="pixel-box"
                      style={{ background: col }}
                      onMouseEnter={() =>
                        setHoveredCell({
                          m,
                          d: day + 1,
                          mood: col === '#10b981' ? 'عالی' : col === '#38bdf8' ? 'خوب' : col === '#f59e0b' ? 'معمولی' : 'سخت',
                          memo: `${day + 1} ${m}: جلسه کار عمیق و گفت‌وگو با همراهان`,
                        })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {hoveredCell && (
        <div className="pixel-tooltip glass">
          <b>{hoveredCell.d} {hoveredCell.m} · حال‌وهوا: {hoveredCell.mood}</b>
          <small>{hoveredCell.memo}</small>
        </div>
      )}
    </div>
  )
}

/* ========================================================
   9. Interactive Daytime Schedule Timeline (Video 00:10 - 00:14)
   "برنامه امروز / ساعتش رو عوض کن - برنامه‌هات رو بکش و جابجا کن"
   ======================================================== */
export function InteractiveScheduleTimelineWidget({ onOpenTasks }: { onOpenTasks?: () => void }) {
  const [blocks, setBlocks] = useState([
    { id: 1, title: 'کار عمیق: ارائه طرح', start: '۱۱:۰۰', end: '۱۳:۰۰', hours: 2, color: '#8b5cf6', category: 'پژوهش' },
    { id: 2, title: 'بازبینی مدارک و ایمیل‌ها', start: '۱۳:۰۰', end: '۱۴:۰۰', hours: 1, color: '#ec4899', category: 'اداری' },
    { id: 3, title: 'ناهار با ثنا', start: '۱۴:۰۰', end: '۱۵:۰۰', hours: 1, color: '#f59e0b', category: 'زندگی' },
    { id: 4, title: 'باشگاه و تمرین ورزشی', start: '۱۸:۰۰', end: '۱۹:۳۰', hours: 1.5, color: '#3b82f6', category: 'سلامت' },
    { id: 5, title: 'ژورنال شب و ریلکسیشن', start: '۲۱:۰۰', end: '۲۲:۰۰', hours: 1, color: '#10b981', category: 'آرامش' },
  ])

  const [activeBlockId, setActiveBlockId] = useState<number | null>(null)

  const shiftDuration = (id: number, deltaMinutes: number) => {
    sfx.tap()
    setBlocks(prev =>
      prev.map(b => (b.id === id ? { ...b, hours: Math.max(0.5, b.hours + deltaMinutes / 60) } : b))
    )
  }

  const plannedHours = blocks.reduce((sum, b) => sum + b.hours, 0)
  const freeHours = Math.max(0, 16 - plannedHours)

  return (
    <div className="glass timeline-editor-card">
      <div className="row between" style={{ marginBottom: 8 }}>
        <div>
          <b className="card-kicker">خط زمانی امروز (Interactive Day Timeline)</b>
          <small style={{ display: 'block' }}>ساعتش رو عوض کن · روی هر بلاک بزن تا تغییر کنه</small>
        </div>
        <button type="button" className="iconbtn" onClick={onOpenTasks}>
          ویرایش برنامه‌ها ←
        </button>
      </div>

      <div className="timeline-stat-chips">
        <span className="timeline-stat planned">
          برنامه‌ریزی شده: <b>{fa(plannedHours.toFixed(1))} ساعت</b>
        </span>
        <span className="timeline-stat free">
          زمان آزاد: <b>{fa(freeHours.toFixed(1))} ساعت</b>
        </span>
      </div>

      {/* Horizontal Daytime Track */}
      <div className="timeline-hours-track">
        <div className="hours-ruler">
          {['۰۸', '۱۰', '۱۲', '۱۴', '۱۶', '۱۸', '۲۰', '۲۲'].map(h => (
            <span key={h} className="hour-tick num">
              {h}:۰۰
            </span>
          ))}
        </div>

        <div className="schedule-blocks-row">
          {blocks.map(b => (
            <div
              key={b.id}
              className={'timeline-block-chip' + (activeBlockId === b.id ? ' active' : '')}
              style={{
                flex: b.hours,
                background: b.color,
              }}
              onClick={() => {
                setActiveBlockId(activeBlockId === b.id ? null : b.id)
                sfx.tap()
              }}
            >
              <b className="block-title ell">{b.title}</b>
              <small className="block-time num">{b.start} - {b.end}</small>
            </div>
          ))}
        </div>
      </div>

      {/* Time Adjuster Drawer */}
      {activeBlockId && (
        <div className="block-adjust-panel glass">
          {(() => {
            const cur = blocks.find(b => b.id === activeBlockId)
            if (!cur) return null
            return (
              <div className="row between">
                <span className="ell grow">
                  <b>{cur.title}</b> ({fa(cur.hours.toFixed(1))} ساعت)
                </span>
                <div className="row" style={{ gap: 6 }}>
                  <button
                    type="button"
                    className="chip sm"
                    onClick={() => shiftDuration(cur.id, -15)}
                  >
                    -۱۵ دقیقه
                  </button>
                  <button
                    type="button"
                    className="chip sm"
                    onClick={() => shiftDuration(cur.id, +15)}
                  >
                    +۱۵ دقیقه
                  </button>
                  <button
                    type="button"
                    className="chip sm ghost"
                    onClick={() => setActiveBlockId(null)}
                  >
                    تایید ✓
                  </button>
                </div>
              </div>
            )
          })()}
        </div>
      )}
    </div>
  )
}

/* ========================================================
   10. Steps & Elevation Curve Widget (Video 00:23 - 00:24)
   "سلامتی / قدم‌هات رو ثبت کن — مسیر تپه‌ای و نمودار هفتگی"
   ======================================================== */
export function WalkingStepsElevationWidget() {
  const [steps, setSteps] = useState(5280)
  const targetSteps = 8000
  const days = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'امروز']

  const addSteps = (n: number, e: any) => {
    setSteps(s => s + n)
    sfx.done()
    burst(e.clientX || 200, e.clientY || 200, '#34d399', 14)
    gain(8)
  }

  const remaining = Math.max(0, targetSteps - steps)

  return (
    <div className="glass walking-steps-card">
      <div className="row between" style={{ marginBottom: 6 }}>
        <div>
          <b className="card-kicker">قدم‌شمار و تپه تندرستی (Steps Tracker)</b>
          <small style={{ display: 'block' }}>
            {fa(remaining.toLocaleString('fa-IR'))} قدم تا هدف روزانه ({fa(targetSteps.toLocaleString('fa-IR'))})
          </small>
        </div>
        <button
          type="button"
          className="btn sm aibtn"
          onClick={e => addSteps(1000, e)}
        >
          +۱,۰۰۰ قدم بیشتر 👟
        </button>
      </div>

      <div className="steps-count-row">
        <span className="steps-huge num">{fa(steps.toLocaleString('fa-IR'))}</span>
        <span className="steps-unit">قدم امروز</span>
      </div>

      {/* Hill Elevation Trajectory SVG */}
      <div className="steps-elevation-svg-wrap">
        <svg viewBox="0 0 300 70" className="elevation-svg" aria-hidden="true">
          <defs>
            <linearGradient id="hillSlopeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d="M 0 50 Q 80 55 140 32 T 260 18 L 300 12 L 300 70 L 0 70 Z"
            fill="url(#hillSlopeGrad)"
          />
          <path
            d="M 0 50 Q 80 55 140 32 T 260 18 L 300 12"
            fill="none"
            stroke="#34d399"
            strokeWidth="2.5"
            strokeDasharray="4,3"
          />
          <circle cx="200" cy="22" r="5" fill="#34d399" />
          <text x="210" y="24" fill="#34d399" fontSize="10" fontWeight="bold">
            موقعیت رویا 🚶‍♀️
          </text>
        </svg>
      </div>

      {/* Weekly Steps Bar Chart */}
      <div className="weekly-steps-bars">
        {[4200, 6800, 5400, 7100, 6200, 4800, steps].map((val, idx) => {
          const hPct = Math.min(100, Math.round((val / targetSteps) * 100))
          return (
            <div key={idx} className="step-bar-col">
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    height: `${hPct}%`,
                    background: idx === 6 ? '#34d399' : 'rgba(52,211,153,0.5)',
                  }}
                />
              </div>
              <span className="bar-day">{days[idx]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
