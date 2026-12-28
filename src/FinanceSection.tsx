import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useLunar, gain } from './store'
import { Card, Empty } from './ui'
import { fa, en, todayIso, fmtJ, money, isoToJ, JMONTHS } from './jalali'
import { sfx, confetti, floatEmoji } from './fx'
import { FinExtra } from './FinExtra'
import { CAT_LIST, parseAmount } from './parse'
import { smartFinanceInsights } from './smart'
import {
  addFinCat,
  computeBudgetEntries,
  InstallmentItem,
  normalizeFinCats,
  normalizeInstallments,
  parseFinWithCats,
  removeFinCat,
  stepInstallmentPaid,
  summarizeInstallments,
  validateInstallmentDraft,
} from './financeHelpers'

function evalMath(expr: string): string {
  const s = en(expr).replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '')
  if (!/^[0-9+\-*/().]+$/.test(s)) return 'نامعتبر'
  try {
    let i = 0
    const parseExpr = (): number => {
      let v = parseTerm()
      while (s[i] === '+' || s[i] === '-') {
        const op = s[i++]
        const r = parseTerm()
        v = op === '+' ? v + r : v - r
      }
      return v
    }
    const parseTerm = (): number => {
      let v = parseFactor()
      while (s[i] === '*' || s[i] === '/') {
        const op = s[i++]
        const r = parseFactor()
        v = op === '*' ? v * r : v / r
      }
      return v
    }
    const parseFactor = (): number => {
      if (s[i] === '(') {
        i++
        const v = parseExpr()
        if (s[i++] !== ')') throw new Error('paren')
        return v
      }
      if (s[i] === '-') {
        i++
        return -parseFactor()
      }
      const m = s.slice(i).match(/^\d+(?:\.\d+)?/)
      if (!m) throw new Error('num')
      i += m[0].length
      return parseFloat(m[0])
    }
    const val = parseExpr()
    if (i !== s.length || !Number.isFinite(val)) return 'نامعتبر'
    return fa(Number(val.toFixed(4)).toString())
  } catch {
    return 'نامعتبر'
  }
}

type FinanceTab = 'all' | 'tx' | 'budgets' | 'installments' | 'analytics'

export function Finance() {
  const [s, up] = useLunar()
  const [tab, setTab] = useState<FinanceTab>('all')

  // Quick Transaction state
  const [txt, setTxt] = useState('')
  const [txType, setTxType] = useState<'auto' | 'out' | 'in'>('auto')
  const [txCat, setTxCat] = useState('')
  const [err, setErr] = useState('')
  const [txFilterCat, setTxFilterCat] = useState('')

  // Custom Topics state
  const [newCat, setNewCat] = useState('')
  const [catErr, setCatErr] = useState('')

  // Add Budget state
  const [budgetCatInput, setBudgetCatInput] = useState('')
  const [budgetAmtInput, setBudgetAmtInput] = useState('')
  const [budgetErr, setBudgetErr] = useState('')

  // Separate Installments state
  const [instTitle, setInstTitle] = useState('')
  const [instAmt, setInstAmt] = useState('')
  const [instTotal, setInstTotal] = useState('')
  const [instPaid, setInstPaid] = useState('')
  const [instDueDay, setInstDueDay] = useState('')
  const [instNote, setInstNote] = useState('')
  const [instErr, setInstErr] = useState('')

  // Calculator state
  const [calc, setCalc] = useState('')
  const [res, setRes] = useState('')

  const jm = isoToJ(todayIso())
  const mon = s.fin.filter((x: any) => {
    const j = isoToJ(x.date)
    return j[0] === jm[0] && j[1] === jm[1]
  })
  const by: Record<string, number> = {}
  mon
    .filter((x: any) => x.type === 'out')
    .forEach((x: any) => {
      by[x.cat] = (by[x.cat] || 0) + x.amount
    })
  const fi = smartFinanceInsights(s)

  const finCats = normalizeFinCats(s.finCats)
  const budgetRows = computeBudgetEntries(s.budgets, by, fi.out)
  const budgetedSet = new Set(budgetRows.map(b => b.cat))
  const unbudgetedCats = finCats.filter(c => !budgetedSet.has(c))

  const installments: InstallmentItem[] = normalizeInstallments(s.installments)
  const instSummary = summarizeInstallments(installments)

  const txTopicOptions = Array.from(
    new Set([
      ...finCats,
      ...s.fin.map((x: any) => String(x.cat || '').trim()).filter(Boolean),
    ])
  )

  const visibleTx = txFilterCat
    ? s.fin.filter((x: any) => x.cat === txFilterCat)
    : s.fin

  const addTx = () => {
    const p = parseFinWithCats(txt, finCats, {
      type: txType,
      cat: txCat || undefined,
    })
    if (!p) {
      setErr('مبلغ را نفهمیدم. مثال: «۲ میلیون و ۵۰۰ هزار خرج ناهار» یا «۵۰۰ هزار کلینیک»')
      return
    }
    setErr('')
    up(d => {
      d.fin.unshift({ id: Date.now(), date: todayIso(), ...p })
    })
    setTxt('')
    sfx.tap()
    gain(3)
  }

  const handleAddCat = () => {
    const resCat = addFinCat(finCats, newCat)
    if (!resCat.added) {
      setCatErr(resCat.error || 'نام موضوع معتبر نیست.')
      return
    }
    setCatErr('')
    up(d => {
      d.finCats = resCat.next
    })
    setNewCat('')
    sfx.tap()
  }

  const handleDeleteCat = (cat: string) => {
    up(d => {
      d.finCats = removeFinCat(normalizeFinCats(d.finCats), cat)
    })
    if (txCat === cat) setTxCat('')
    if (txFilterCat === cat) setTxFilterCat('')
    sfx.tap()
  }

  const handleAddBudget = () => {
    const cleanCat = budgetCatInput.trim().replace(/\s+/g, ' ').slice(0, 32)
    if (!cleanCat) {
      setBudgetErr('نام موضوع بودجه را انتخاب کن یا بنویس.')
      return
    }
    const amt = Math.round(parseAmount(budgetAmtInput))
    if (!amt || amt <= 0) {
      setBudgetErr('مبلغ سقف بودجهٔ ماهانه باید بیشتر از صفر باشد.')
      return
    }
    setBudgetErr('')
    up(d => {
      d.budgets = d.budgets && typeof d.budgets === 'object' ? d.budgets : {}
      d.budgets[cleanCat] = amt
      const existingCats = normalizeFinCats(d.finCats)
      if (!existingCats.includes(cleanCat)) {
        d.finCats = [...existingCats, cleanCat]
      }
    })
    setBudgetCatInput('')
    setBudgetAmtInput('')
    sfx.tap()
    gain(2)
  }

  const handleDeleteBudget = (cat: string) => {
    up(d => {
      if (d.budgets && typeof d.budgets === 'object') {
        delete d.budgets[cat]
      }
    })
    sfx.tap()
  }

  const handleAddInstallment = () => {
    const check = validateInstallmentDraft({
      title: instTitle,
      amountText: instAmt,
      totalCountText: instTotal,
      paidCountText: instPaid,
      dueDayText: instDueDay,
      note: instNote,
    })
    if (check.error || !check.item) {
      setInstErr(check.error || 'اطلاعات قسط معتبر نیست.')
      return
    }
    setInstErr('')
    up(d => {
      const cur = normalizeInstallments(d.installments)
      d.installments = [check.item!, ...cur]
    })
    setInstTitle('')
    setInstAmt('')
    setInstTotal('')
    setInstPaid('')
    setInstDueDay('')
    setInstNote('')
    sfx.done()
    gain(3)
  }

  const handleStepInstallment = (
    inst: InstallmentItem,
    delta: number,
    ev?: React.MouseEvent<HTMLButtonElement>
  ) => {
    const willComplete = delta > 0 && inst.paidCount + delta >= inst.totalCount
    up(d => {
      d.installments = stepInstallmentPaid(normalizeInstallments(d.installments), inst.id, delta)
    })
    if (delta > 0) {
      sfx.done()
      gain(2)
      if (ev) floatEmoji(ev.clientX, ev.clientY, willComplete ? '🎉' : '✓', 4)
      if (willComplete) {
        sfx.up()
        confetti()
      }
    } else {
      sfx.tap()
    }
  }

  const handleDeleteInstallment = (id: number) => {
    up(d => {
      d.installments = normalizeInstallments(d.installments).filter(x => x.id !== id)
    })
    sfx.tap()
  }

  const showTxAndSummary = tab === 'all' || tab === 'tx'
  const showTopicsAndBudgets = tab === 'all' || tab === 'budgets'
  const showInstallments = tab === 'all' || tab === 'installments'
  const showAnalytics = tab === 'all' || tab === 'analytics'

  return (
    <>
      <div className="fin-tabs" role="tablist" aria-label="بخش‌های مالی">
        {(
          [
            ['all', 'نمای کامل'],
            ['tx', 'تراکنش‌ها'],
            ['budgets', 'بودجه و موضوعات'],
            ['installments', 'اقساط'],
            ['analytics', 'تحلیل و پس‌انداز'],
          ] as [FinanceTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`chip fin-tab-btn${tab === id ? ' on' : ''}`}
            onClick={() => {
              setTab(id)
              sfx.tap()
            }}
          >
            <span>{label}</span>
            {id === 'installments' && installments.length > 0 && (
              <span className="fin-tab-count num">({fa(instSummary.activeCount)})</span>
            )}
          </button>
        ))}
      </div>

      {showTxAndSummary && (
        <>
          <Card title="ثبت سریع مالی">
            <div className="row">
              <input
                className="inp grow"
                aria-label="متن یا مبلغ تراکنش"
                placeholder="مثلاً: ۲ میلیون و ۵۰۰ هزار خرج ناهار یا ۵۰۰ هزار کلینیک"
                value={txt}
                onChange={e => {
                  setTxt(e.target.value)
                  setErr('')
                }}
                onKeyDown={e => e.key === 'Enter' && addTx()}
              />
              <button type="button" className="btn" onClick={addTx}>
                ثبت
              </button>
            </div>
            <div className="fin-quick-controls">
              <div className="fin-type-group" role="group" aria-label="نوع تراکنش">
                {(
                  [
                    ['auto', 'خودکار'],
                    ['out', 'هزینه'],
                    ['in', 'درآمد'],
                  ] as const
                ).map(([v, lbl]) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={txType === v}
                    className={`fin-seg-btn${txType === v ? ' on' : ''}`}
                    onClick={() => setTxType(v)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <select
                className="inp sm fin-cat-select"
                aria-label="انتخاب موضوع تراکنش"
                value={txCat}
                onChange={e => setTxCat(e.target.value)}
              >
                <option value="">تشخیص خودکار موضوع</option>
                {finCats.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            {err && (
              <small role="alert" className="warn" style={{ display: 'block', marginTop: 4 }}>
                {err}
              </small>
            )}
            <small>مبالغ به تومان؛ می‌توانی موضوع را دستی انتخاب کنی یا در جمله بنویسی.</small>
          </Card>

          <Card title={'خلاصهٔ هوشمند ' + JMONTHS[jm[1] - 1]}>
            <div className="grid2">
              <div>
                <small>درآمد</small>
                <h3 className="pos num">{money(fi.inc)}</h3>
              </div>
              <div>
                <small>هزینه</small>
                <h3 className="neg num">{money(fi.out)}</h3>
              </div>
              <div>
                <small>پیش‌بینی پایان ماه</small>
                <h3 className="num">{fi.out > 0 ? money(fi.projected) : '—'}</h3>
              </div>
              <div>
                <small>سقف ایمن روزانه</small>
                <h3 className="gold num">{fi.safeDaily > 0 ? money(fi.safeDaily) : '—'}</h3>
              </div>
            </div>
            {fi.tips.map(t => (
              <p key={t} className="tip">
                {t}
              </p>
            ))}
          </Card>
        </>
      )}

      {showInstallments && (
        <Card title="مدیریت اقساط (بخش جداگانه)">
          <small style={{ display: 'block', marginBottom: 10 }}>
            قسط‌های وام و خریدهای قسطی را مستقل از هزینه‌های روزمره اینجا ثبت و پیگیری کن.
          </small>

          {installments.length > 0 && (
            <div className="fin-kpi-strip">
              <div className="fin-kpi-box">
                <small>اقساط فعال / کل</small>
                <b className="num">
                  {fa(instSummary.activeCount)} / {fa(installments.length)}
                </b>
              </div>
              <div className="fin-kpi-box">
                <small>تعهد ماهانه</small>
                <b className="gold num">{money(instSummary.monthlyTotal)}</b>
              </div>
              <div className="fin-kpi-box">
                <small>ماندهٔ کل اقساط</small>
                <b className="neg num">{money(instSummary.totalRemaining)}</b>
              </div>
            </div>
          )}

          <div className="fin-form-box">
            <div className="fin-form-grid">
              <input
                className="inp sm"
                aria-label="عنوان قسط"
                placeholder="عنوان قسط (مثلاً وام مسکن یا گوشی)"
                value={instTitle}
                onChange={e => {
                  setInstTitle(e.target.value)
                  setInstErr('')
                }}
              />
              <input
                className="inp sm num"
                aria-label="مبلغ هر قسط"
                inputMode="numeric"
                placeholder="مبلغ هر قسط (تومان، مثلاً ۳ میلیون)"
                value={instAmt}
                onChange={e => {
                  setInstAmt(e.target.value)
                  setInstErr('')
                }}
              />
              <input
                className="inp sm num"
                aria-label="تعداد کل اقساط"
                inputMode="numeric"
                placeholder="تعداد کل اقساط (مثلاً ۱۲)"
                value={instTotal}
                onChange={e => {
                  setInstTotal(e.target.value)
                  setInstErr('')
                }}
              />
              <input
                className="inp sm num"
                aria-label="تعداد اقساط پرداخت‌شده تا الان"
                inputMode="numeric"
                placeholder="پرداخت‌شده تا الان (پیش‌فرض ۰)"
                value={instPaid}
                onChange={e => {
                  setInstPaid(e.target.value)
                  setInstErr('')
                }}
              />
              <input
                className="inp sm num"
                aria-label="روز سررسید در ماه"
                inputMode="numeric"
                placeholder="روز سررسید ماه (اختیاری ۱ تا ۳۱)"
                value={instDueDay}
                onChange={e => {
                  setInstDueDay(e.target.value)
                  setInstErr('')
                }}
              />
              <input
                className="inp sm"
                aria-label="یادداشت قسط"
                placeholder="یادداشت یا بانک (اختیاری)"
                value={instNote}
                onChange={e => setInstNote(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddInstallment()}
              />
            </div>
            {instErr && (
              <small role="alert" className="warn" style={{ display: 'block', marginTop: 6 }}>
                {instErr}
              </small>
            )}
            <div className="row" style={{ marginTop: 8 }}>
              <button type="button" className="btn sm" onClick={handleAddInstallment}>
                <Plus size={15} />
                <span>افزودن قسط</span>
              </button>
            </div>
          </div>

          {installments.length === 0 ? (
            <Empty t="هنوز قسطی ثبت نکرده‌ای؛ از فرم بالا قسط جدید اضافه کن." />
          ) : (
            <div className="fin-inst-list">
              {installments.map(inst => {
                const remainingCount = Math.max(0, inst.totalCount - inst.paidCount)
                const remainingAmount = remainingCount * inst.amount
                const pct = Math.min(100, Math.round((inst.paidCount / inst.totalCount) * 100))
                const done = remainingCount === 0
                return (
                  <div key={inst.id} className={`fin-inst-row${done ? ' is-done' : ''}`}>
                    <div className="row between" style={{ gap: 8 }}>
                      <div className="grow">
                        <div className="row" style={{ gap: 6 }}>
                          <b>{inst.title}</b>
                          <span className={done ? 'pos fin-status-txt' : 'gold fin-status-txt'}>
                            {done ? (
                              <>
                                <CheckCircle2 size={13} />
                                <span>تسویه‌شده</span>
                              </>
                            ) : (
                              <span>در حال پرداخت</span>
                            )}
                          </span>
                        </div>
                        <small className="num">
                          هر قسط {money(inst.amount)} تومان
                          {inst.dueDay ? ` · سررسید روز ${fa(inst.dueDay)} هر ماه` : ''}
                          {inst.note ? ` · ${inst.note}` : ''}
                        </small>
                      </div>
                      <button
                        type="button"
                        className="x"
                        aria-label={`حذف قسط ${inst.title}`}
                        title="حذف قسط"
                        onClick={() => handleDeleteInstallment(inst.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="meter" style={{ margin: '8px 0 6px' }}>
                      <i
                        style={{
                          width: pct + '%',
                          background: done ? '#8dffb8' : undefined,
                        }}
                      />
                    </div>

                    <div className="row between" style={{ flexWrap: 'wrap', gap: 8 }}>
                      <small className="num">
                        {fa(inst.paidCount)} از {fa(inst.totalCount)} قسط ({fa(pct)}٪) · مانده:{' '}
                        <b>{money(remainingAmount)}</b> تومان
                      </small>
                      <div className="row" style={{ gap: 6 }}>
                        <button
                          type="button"
                          className="btn sm"
                          disabled={done}
                          aria-label={`پرداخت یک قسط برای ${inst.title}`}
                          onClick={e => handleStepInstallment(inst, 1, e)}
                        >
                          پرداخت ۱ قسط
                        </button>
                        <button
                          type="button"
                          className="btn sm ghost"
                          disabled={inst.paidCount === 0}
                          aria-label={`برگشت یک قسط برای ${inst.title}`}
                          title="کم کردن ۱ قسط پرداخت‌شده"
                          onClick={() => handleStepInstallment(inst, -1)}
                        >
                          <RotateCcw size={13} />
                          <span>برگشت</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      )}

      {showTopicsAndBudgets && (
        <>
          <Card title="موضوعات تراکنش (موضوع دلخواه)">
            <small style={{ display: 'block', marginBottom: 8 }}>
              موضوعات دلخواهت را اضافه یا حذف کن تا در ثبت تراکنش و بودجه نمایش داده شوند.
            </small>
            <div className="row">
              <input
                className="inp grow"
                aria-label="نام موضوع تراکنش جدید"
                placeholder="نام موضوع دلخواه (مثلاً کلینیک، حیوان خانگی، هدیه)"
                value={newCat}
                onChange={e => {
                  setNewCat(e.target.value)
                  setCatErr('')
                }}
                onKeyDown={e => e.key === 'Enter' && handleAddCat()}
              />
              <button type="button" className="btn sm" onClick={handleAddCat}>
                افزودن موضوع
              </button>
            </div>
            {catErr && (
              <small role="alert" className="warn" style={{ display: 'block', marginTop: 4 }}>
                {catErr}
              </small>
            )}

            {finCats.length === 0 ? (
              <div className="fin-empty-cats">
                <Empty t="همهٔ موضوعات حذف شده‌اند." />
                <button
                  type="button"
                  className="btn sm ghost"
                  onClick={() =>
                    up(d => {
                      d.finCats = [...CAT_LIST]
                    })
                  }
                >
                  بازگردانی موضوعات پیش‌فرض
                </button>
              </div>
            ) : (
              <div className="fin-topic-grid">
                {finCats.map(c => (
                  <div key={c} className="fin-topic-item">
                    <span className="grow ell">{c}</span>
                    <button
                      type="button"
                      className="fin-topic-del"
                      aria-label={`حذف موضوع ${c}`}
                      title={`حذف موضوع ${c}`}
                      onClick={() => handleDeleteCat(c)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="بودجه‌های ماهانه (قابل اضافه و حذف)">
            <small style={{ display: 'block', marginBottom: 8 }}>
              برای موضوعات فعلی یا یک موضوع دلخواه جدید سقف ماهانه بساز و هر بودجه‌ای را که نمی‌خواهی حذف کن.
            </small>

            <div className="fin-form-box">
              <div className="fin-budget-add-row">
                <input
                  className="inp sm"
                  list="lunar-budget-cats"
                  aria-label="موضوع بودجه"
                  placeholder="انتخاب یا نوشتن موضوع بودجه"
                  value={budgetCatInput}
                  onChange={e => {
                    setBudgetCatInput(e.target.value)
                    setBudgetErr('')
                  }}
                />
                <datalist id="lunar-budget-cats">
                  {finCats.map(c => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                <input
                  className="inp sm num"
                  inputMode="numeric"
                  aria-label="سقف بودجه ماهانه"
                  placeholder="سقف ماه (تومان)"
                  value={budgetAmtInput}
                  onChange={e => {
                    setBudgetAmtInput(e.target.value)
                    setBudgetErr('')
                  }}
                  onKeyDown={e => e.key === 'Enter' && handleAddBudget()}
                />
                <button type="button" className="btn sm" onClick={handleAddBudget}>
                  افزودن بودجه
                </button>
              </div>

              {unbudgetedCats.length > 0 && (
                <div className="sample-row" style={{ marginBottom: 0 }}>
                  {unbudgetedCats.map(c => (
                    <button
                      key={c}
                      type="button"
                      className="sample-btn"
                      onClick={() => {
                        setBudgetCatInput(c)
                        setBudgetErr('')
                      }}
                    >
                      + {c}
                    </button>
                  ))}
                </div>
              )}

              {budgetErr && (
                <small role="alert" className="warn" style={{ display: 'block', marginTop: 6 }}>
                  {budgetErr}
                </small>
              )}
            </div>

            {budgetRows.length === 0 ? (
              <Empty t="هنوز بودجهٔ فعالی تعریف نکرده‌ای؛ از بالا موضوع و سقف ماه را اضافه کن." />
            ) : (
              budgetRows.map(row => (
                <div key={row.cat} className="catrow fin-budget-row">
                  <div className="row between" style={{ gap: 8 }}>
                    <span className="grow">
                      <b>{row.cat}</b>
                      <small className="num" style={{ display: 'block' }}>
                        خرج‌شده: {money(row.spent)}
                        {row.limit > 0 ? ` از ${money(row.limit)} تومان` : ''}
                        {row.limit > 0 && !row.over ? ` · مانده: ${money(row.remaining)}` : ''}
                      </small>
                    </span>
                    <button
                      type="button"
                      className="x"
                      aria-label={`حذف بودجه ${row.cat}`}
                      title={`حذف بودجه ${row.cat}`}
                      onClick={() => handleDeleteBudget(row.cat)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="meter">
                    <i
                      style={{
                        width: row.pct + '%',
                        background: row.over ? '#ff7b9c' : '',
                      }}
                    />
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <input
                      className="inp sm num"
                      inputMode="numeric"
                      aria-label={`ویرایش سقف بودجه ${row.cat}`}
                      placeholder="سقف ماه (تومان)"
                      value={row.limit ? fa(row.limit) : ''}
                      onChange={e =>
                        up(d => {
                          d.budgets = d.budgets && typeof d.budgets === 'object' ? d.budgets : {}
                          d.budgets[row.cat] = parseAmount(e.target.value)
                        })
                      }
                    />
                  </div>
                  {row.over && (
                    <small className="warn fin-over-msg">
                      <AlertTriangle size={13} />
                      <span>از سقف عبور کردی؛ حواست به بقیهٔ ماه باشد.</span>
                    </small>
                  )}
                </div>
              ))
            )}
          </Card>
        </>
      )}

      {showAnalytics && (
        <>
          <FinExtra />
          <Card title="ماشین‌حساب">
            <div className="row">
              <input
                className="inp num"
                inputMode="decimal"
                aria-label="عبارت ماشین‌حساب"
                value={calc}
                onChange={e => setCalc(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && setRes(evalMath(calc))}
                placeholder="۱۲۰۰۰۰ + ۳۵۰۰۰"
              />
              <button type="button" className="btn" onClick={() => setRes(evalMath(calc))}>
                =
              </button>
            </div>
            {res && (
              <h3 className="num" style={{ marginTop: 8 }}>
                {res}
              </h3>
            )}
          </Card>
        </>
      )}

      {showTxAndSummary && (
        <Card title="آخرین تراکنش‌ها">
          {txTopicOptions.length > 0 && s.fin.length > 0 && (
            <div className="row" style={{ marginBottom: 8 }}>
              <select
                className="inp sm"
                aria-label="فیلتر موضوع تراکنش‌ها"
                value={txFilterCat}
                onChange={e => setTxFilterCat(e.target.value)}
              >
                <option value="">همهٔ موضوعات ({fa(s.fin.length)})</option>
                {txTopicOptions.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          )}
          {visibleTx.slice(0, 20).map((x: any) => (
            <div className="item" key={x.id}>
              <div className="grow">
                <b>{x.note}</b>
                <small>
                  {x.cat} · {fmtJ(x.date)}
                </small>
              </div>
              <span className={'num ' + (x.type === 'in' ? 'pos' : 'neg')}>
                {x.type === 'in' ? '+' : '−'}
                {money(x.amount)}
              </span>
              <button
                type="button"
                className="x"
                aria-label={`حذف تراکنش ${x.note}`}
                onClick={() =>
                  up(d => {
                    d.fin = d.fin.filter((k: any) => k.id !== x.id)
                  })
                }
              >
                ✕
              </button>
            </div>
          ))}
          {visibleTx.length === 0 && (
            <Empty t={txFilterCat ? `تراکنشی با موضوع «${txFilterCat}» نیست.` : 'هنوز تراکنشی نیست.'} />
          )}
        </Card>
      )}
    </>
  )
}
