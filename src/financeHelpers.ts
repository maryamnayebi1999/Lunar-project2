import { todayIso } from './jalali'
import { CAT_LIST, parseAmount, parseFin } from './parse'

export interface InstallmentItem {
  id: number
  title: string
  amount: number
  totalCount: number
  paidCount: number
  dueDay?: number
  note?: string
  createdAt?: string
  lastPaidAt?: string
}

export interface BudgetRow {
  cat: string
  limit: number
  spent: number
  remaining: number
  pct: number
  over: boolean
}

export function normalizeFinCats(cats: unknown): string[] {
  if (!Array.isArray(cats)) return [...CAT_LIST]
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of cats) {
    const clean = String(raw || '').trim().slice(0, 32)
    if (clean && !seen.has(clean)) {
      seen.add(clean)
      out.push(clean)
    }
  }
  return out
}

export function addFinCat(
  cats: string[],
  rawName: string
): { next: string[]; added: boolean; clean: string; error?: string } {
  const clean = String(rawName || '').trim().replace(/\s+/g, ' ').slice(0, 32)
  if (!clean) {
    return { next: cats, added: false, clean: '', error: 'نام موضوع نمی‌تواند خالی باشد.' }
  }
  if (cats.some(c => c.toLowerCase() === clean.toLowerCase())) {
    return { next: cats, added: false, clean, error: 'این موضوع قبلاً اضافه شده است.' }
  }
  return { next: [...cats, clean], added: true, clean }
}

export function removeFinCat(cats: string[], name: string): string[] {
  return cats.filter(c => c !== name)
}

export function computeBudgetEntries(
  budgets: Record<string, any> | undefined,
  spentByCat: Record<string, number>,
  totalOut: number
): BudgetRow[] {
  const map = budgets && typeof budgets === 'object' ? budgets : {}
  return Object.entries(map)
    .filter(([cat, val]) => cat.trim().length > 0 && val !== null && val !== undefined && val !== false)
    .map(([cat, val]) => {
      const limit = Math.max(0, Number(val) || 0)
      const spent = Math.max(0, Number(spentByCat[cat]) || 0)
      const remaining = limit > 0 ? Math.max(0, limit - spent) : 0
      const over = limit > 0 && spent > limit
      const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : Math.min(100, (spent / Math.max(1, totalOut)) * 100)
      return { cat, limit, spent, remaining, pct, over }
    })
}

export function parseFinWithCats(
  rawText: string,
  customCats: string[],
  override?: { type?: 'auto' | 'in' | 'out'; cat?: string }
): { type: 'in' | 'out'; amount: number; cat: string; note: string } | null {
  const amount = parseAmount(rawText)
  if (!amount) return null

  const base = parseFin(rawText)
  const trimmedCat = String(override?.cat || '').trim()
  const matchedCustom = customCats
    .slice()
    .sort((a, b) => b.length - a.length)
    .find(c => rawText.includes(c))

  const baseType: 'in' | 'out' = base?.type === 'in' ? 'in' : 'out'
  const type: 'in' | 'out' =
    override?.type === 'in' || override?.type === 'out'
      ? override.type
      : baseType

  const cat = trimmedCat
    ? trimmedCat
    : type === 'in'
    ? matchedCustom || 'درآمد'
    : matchedCustom || base?.cat || customCats[customCats.length - 1] || 'سایر'

  const rawNote = base?.note || ''
  const note = rawNote && rawNote !== base?.cat ? rawNote : cat
  return { type, amount, cat, note }
}

export function normalizeInstallments(raw: unknown): InstallmentItem[] {
  if (!Array.isArray(raw)) return []
  const out: InstallmentItem[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const title = String((item as any).title || '').trim().slice(0, 80)
    const amount = Math.max(0, Math.round(Number((item as any).amount) || 0))
    const totalCount = Math.min(360, Math.max(1, Math.trunc(Number((item as any).totalCount) || 1)))
    const paidCount = Math.min(totalCount, Math.max(0, Math.trunc(Number((item as any).paidCount) || 0)))
    const rawDue = Number((item as any).dueDay)
    const dueDay = Number.isFinite(rawDue) && rawDue >= 1 && rawDue <= 31 ? Math.trunc(rawDue) : undefined
    const note = String((item as any).note || '').trim().slice(0, 120)
    if (!title || !amount) continue
    out.push({
      id: Number((item as any).id) || Date.now() + out.length,
      title,
      amount,
      totalCount,
      paidCount,
      ...(dueDay ? { dueDay } : {}),
      ...(note ? { note } : {}),
      ...((item as any).createdAt ? { createdAt: String((item as any).createdAt) } : {}),
      ...((item as any).lastPaidAt ? { lastPaidAt: String((item as any).lastPaidAt) } : {}),
    })
  }
  return out
}

export function validateInstallmentDraft(input: {
  title: string
  amountText: string
  totalCountText: string
  paidCountText?: string
  dueDayText?: string
  note?: string
}): { item?: InstallmentItem; error?: string } {
  const title = String(input.title || '').trim().replace(/\s+/g, ' ').slice(0, 80)
  if (!title) return { error: 'عنوان قسط را بنویس (مثلاً وام مسکن یا گوشی).' }

  const amount = Math.round(parseAmount(input.amountText || ''))
  if (!amount || amount <= 0) return { error: 'مبلغ هر قسط را به عدد یا حروف وارد کن.' }

  const totalCount = Math.trunc(parseAmount(input.totalCountText || ''))
  if (!totalCount || totalCount < 1 || totalCount > 360) {
    return { error: 'تعداد کل اقساط باید بین ۱ تا ۳۶۰ باشد.' }
  }

  const rawPaid = String(input.paidCountText || '').trim()
  const paidCount = rawPaid ? Math.trunc(parseAmount(rawPaid)) : 0
  if (paidCount < 0 || paidCount > totalCount) {
    return { error: 'تعداد قسط پرداخت‌شده نمی‌تواند از کل اقساط بیشتر باشد.' }
  }

  const rawDue = String(input.dueDayText || '').trim()
  let dueDay: number | undefined
  if (rawDue) {
    const parsedDue = Math.trunc(parseAmount(rawDue))
    if (!parsedDue || parsedDue < 1 || parsedDue > 31) {
      return { error: 'روز سررسید در ماه باید بین ۱ تا ۳۱ باشد.' }
    }
    dueDay = parsedDue
  }

  const note = String(input.note || '').trim().slice(0, 120)
  return {
    item: {
      id: Date.now(),
      title,
      amount,
      totalCount,
      paidCount,
      ...(dueDay ? { dueDay } : {}),
      ...(note ? { note } : {}),
      createdAt: todayIso(),
    },
  }
}

export function stepInstallmentPaid(list: InstallmentItem[], id: number, delta: number): InstallmentItem[] {
  const nowIso = todayIso()
  return list.map(inst => {
    if (inst.id !== id) return inst
    const nextPaid = Math.min(inst.totalCount, Math.max(0, inst.paidCount + delta))
    return {
      ...inst,
      paidCount: nextPaid,
      ...(delta > 0 && nextPaid > inst.paidCount ? { lastPaidAt: nowIso } : {}),
    }
  })
}

export function summarizeInstallments(list: InstallmentItem[]) {
  let activeCount = 0
  let doneCount = 0
  let monthlyTotal = 0
  let totalRemaining = 0
  let totalPaidAmount = 0
  let totalOverallAmount = 0

  for (const inst of list) {
    const remainingCount = Math.max(0, inst.totalCount - inst.paidCount)
    const remainingAmount = remainingCount * inst.amount
    const paidAmount = inst.paidCount * inst.amount
    totalRemaining += remainingAmount
    totalPaidAmount += paidAmount
    totalOverallAmount += inst.totalCount * inst.amount
    if (remainingCount === 0) {
      doneCount++
    } else {
      activeCount++
      monthlyTotal += inst.amount
    }
  }

  const overallPct = totalOverallAmount > 0 ? Math.round((totalPaidAmount / totalOverallAmount) * 100) : 0
  return {
    activeCount,
    doneCount,
    monthlyTotal,
    totalRemaining,
    totalPaidAmount,
    overallPct,
  }
}
