import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addFinCat,
  computeBudgetEntries,
  normalizeFinCats,
  normalizeInstallments,
  parseFinWithCats,
  removeFinCat,
  stepInstallmentPaid,
  summarizeInstallments,
  validateInstallmentDraft,
} from './financeHelpers'
import { CAT_LIST } from './parse'

test('normalizeFinCats defaults only when undefined and preserves explicit empty list', () => {
  assert.deepEqual(normalizeFinCats(undefined), [...CAT_LIST])
  assert.deepEqual(normalizeFinCats([]), [])
  assert.deepEqual(normalizeFinCats([' کلینیک ', 'کلینیک', '', 'هدیه']), ['کلینیک', 'هدیه'])
})

test('addFinCat and removeFinCat validate duplicates and empty names', () => {
  const rEmpty = addFinCat(['خوراک'], '   ')
  assert.equal(rEmpty.added, false)
  assert.ok(rEmpty.error)

  const rAdd = addFinCat(['خوراک'], 'کلینیک زیبایی')
  assert.equal(rAdd.added, true)
  assert.deepEqual(rAdd.next, ['خوراک', 'کلینیک زیبایی'])

  const rDup = addFinCat(rAdd.next, ' کلینیک زیبایی ')
  assert.equal(rDup.added, false)
  assert.ok(rDup.error)

  assert.deepEqual(removeFinCat(rAdd.next, 'خوراک'), ['کلینیک زیبایی'])
})

test('parseFinWithCats matches custom user categories and explicit overrides', () => {
  const p1 = parseFinWithCats('۵۰۰ هزار کلینیک زیبایی', ['خوراک', 'کلینیک زیبایی'])
  assert.equal(p1?.amount, 500000)
  assert.equal(p1?.cat, 'کلینیک زیبایی')
  assert.equal(p1?.type, 'out')

  const p2 = parseFinWithCats('۲ میلیون', ['خوراک', 'هدیه'], { type: 'in', cat: 'پروژه' })
  assert.equal(p2?.amount, 2000000)
  assert.equal(p2?.type, 'in')
  assert.equal(p2?.cat, 'پروژه')
  assert.equal(p2?.note, 'پروژه')
})

test('computeBudgetEntries computes remaining, percentages, and over-budget state', () => {
  const rows = computeBudgetEntries(
    { خوراک: 2000000, 'کلینیک زیبایی': 1000000 },
    { خوراک: 2500000, 'کلینیک زیبایی': 400000 },
    2900000
  )
  assert.equal(rows.length, 2)
  assert.equal(rows[0].over, true)
  assert.equal(rows[0].remaining, 0)
  assert.equal(rows[0].pct, 100)
  assert.equal(rows[1].over, false)
  assert.equal(rows[1].remaining, 600000)
  assert.equal(rows[1].pct, 40)
})

test('validateInstallmentDraft validates fields and computes paid/summary state', () => {
  const invalid = validateInstallmentDraft({ title: '', amountText: '1000', totalCountText: '10' })
  assert.ok(invalid.error)

  const invalidPaid = validateInstallmentDraft({
    title: 'وام',
    amountText: '۲ میلیون',
    totalCountText: '6',
    paidCountText: '8',
  })
  assert.ok(invalidPaid.error)

  const valid = validateInstallmentDraft({
    title: 'قسط گوشی',
    amountText: '۳ میلیون و ۵۰۰ هزار',
    totalCountText: '۱۲',
    paidCountText: '۲',
    dueDayText: '۱۵',
    note: 'بانک ملت',
  })
  assert.equal(valid.error, undefined)
  assert.ok(valid.item)
  assert.equal(valid.item!.amount, 3500000)
  assert.equal(valid.item!.totalCount, 12)
  assert.equal(valid.item!.paidCount, 2)
  assert.equal(valid.item!.dueDay, 15)

  const list = normalizeInstallments([valid.item])
  const afterPay = stepInstallmentPaid(list, valid.item!.id, 1)
  assert.equal(afterPay[0].paidCount, 3)

  const sum = summarizeInstallments(afterPay)
  assert.equal(sum.activeCount, 1)
  assert.equal(sum.doneCount, 0)
  assert.equal(sum.monthlyTotal, 3500000)
  assert.equal(sum.totalRemaining, 9 * 3500000)
  assert.equal(sum.overallPct, 25)

  // Stepping past totalCount clamps safely
  const full = stepInstallmentPaid(afterPay, valid.item!.id, 50)
  assert.equal(full[0].paidCount, 12)
  const doneSum = summarizeInstallments(full)
  assert.equal(doneSum.activeCount, 0)
  assert.equal(doneSum.doneCount, 1)
  assert.equal(doneSum.monthlyTotal, 0)
  assert.equal(doneSum.totalRemaining, 0)
})
