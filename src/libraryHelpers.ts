import { DEFAULT_PLANNER_WIDGETS, type BookshelfBook } from './plannerDefaults'

const BOOK_PALETTES: [string, string][] = [
  ['#4c1d95', '#1e1b4b'],
  ['#2563eb', '#172554'],
  ['#db2777', '#500724'],
  ['#059669', '#064e3b'],
  ['#d97706', '#78350f'],
  ['#0284c7', '#0c4a6e'],
  ['#7c3aed', '#2e1065'],
]

export function normalizeFaText(input: string): string {
  return String(input || '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

export function hasPersianChars(input: string): boolean {
  return /[\u0600-\u06FF]/.test(String(input || ''))
}

export function pickBookPalette(seed: string | number): [string, string] {
  const s = String(seed || 'lunar')
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0
  }
  return BOOK_PALETTES[h % BOOK_PALETTES.length]
}

export interface UnifiedShelfBook extends BookshelfBook {
  cover?: string
  fromLibrary?: boolean
}

export function getUnifiedBookshelf(
  libraryBooks: any[] | undefined,
  plannerShelf: BookshelfBook[] | undefined
): UnifiedShelfBook[] {
  const baseShelf: UnifiedShelfBook[] =
    Array.isArray(plannerShelf) && plannerShelf.length > 0
      ? plannerShelf.map(b => ({ ...b }))
      : DEFAULT_PLANNER_WIDGETS().bookshelf.map(b => ({ ...b }))

  if (!Array.isArray(libraryBooks) || libraryBooks.length === 0) {
    return baseShelf
  }

  const byId = new Map<number, number>()
  const byTitle = new Map<string, number>()
  baseShelf.forEach((b, idx) => {
    byId.set(Number(b.id), idx)
    byTitle.set(normalizeFaText(b.faTitle || b.title), idx)
    if (b.title) byTitle.set(normalizeFaText(b.title), idx)
  })

  const addedFromLibrary: UnifiedShelfBook[] = []

  for (const lb of libraryBooks) {
    if (!lb || !lb.title) continue
    const key = normalizeFaText(lb.title)
    const matchIdx = byId.has(Number(lb.id)) ? byId.get(Number(lb.id))! : byTitle.get(key)
    const total = Math.max(1, Number(lb.pages) || (matchIdx !== undefined ? baseShelf[matchIdx].total : 280))
    const read = Math.max(0, Math.min(total, Number(lb.page) || 0))

    if (matchIdx !== undefined) {
      const existing = baseShelf[matchIdx]
      baseShelf[matchIdx] = {
        ...existing,
        total: Number(lb.pages) > 0 ? Number(lb.pages) : existing.total,
        read: Number(lb.page) > 0 ? read : existing.read,
        author: lb.author || existing.author,
        cover: lb.cover || (existing as UnifiedShelfBook).cover,
        quote: lb.quote || existing.quote,
        fromLibrary: true,
      }
    } else {
      const [color1, color2] = pickBookPalette(lb.title + String(lb.id || ''))
      addedFromLibrary.push({
        id: Number(lb.id) || Date.now(),
        title: String(lb.title),
        faTitle: String(lb.title),
        author: String(lb.author || 'کتابخانه رویا'),
        total,
        read,
        color1,
        color2,
        cat: String(lb.genre || 'کتابخانه'),
        quote: String(lb.quote || ''),
        cover: lb.cover ? String(lb.cover) : undefined,
        fromLibrary: true,
      })
    }
  }

  return [...addedFromLibrary, ...baseShelf]
}

export interface BookDraftInput {
  id?: number
  title: string
  author?: string
  pages?: number
  page?: number
  status?: 'want' | 'reading' | 'done'
  fav?: boolean
  cover?: string
  genre?: string
  year?: number | string
  summary?: string
  quote?: string
}

export function addBookToLibraryAndShelf(d: any, input: BookDraftInput): number {
  const title = String(input.title || '').trim()
  if (!title) return 0
  const id = Number(input.id) || Date.now()
  if (!Array.isArray(d.books)) d.books = []
  if (!d.planner || typeof d.planner !== 'object') d.planner = DEFAULT_PLANNER_WIDGETS()
  if (!Array.isArray(d.planner.bookshelf)) d.planner.bookshelf = DEFAULT_PLANNER_WIDGETS().bookshelf

  const totalPages = Math.max(0, Math.round(Number(input.pages) || 0))
  const shelfTotal = totalPages > 0 ? totalPages : 280
  const readPages = Math.max(0, Math.min(shelfTotal, Math.round(Number(input.page) || 0)))
  const author = String(input.author || '').trim()
  const status = input.status || (totalPages > 0 && readPages >= totalPages ? 'done' : readPages > 0 ? 'reading' : 'want')

  const normTitle = normalizeFaText(title)
  const existingBook = d.books.find((b: any) => Number(b.id) === id || normalizeFaText(b.title) === normTitle)

  if (existingBook) {
    if (author && !existingBook.author) existingBook.author = author
    if (totalPages > 0 && !existingBook.pages) existingBook.pages = totalPages
    if (input.cover && !existingBook.cover) existingBook.cover = input.cover
    if (input.summary && !existingBook.summary) existingBook.summary = input.summary
    if (input.genre && !existingBook.genre) existingBook.genre = input.genre
  } else {
    d.books.unshift({
      id,
      title,
      author,
      pages: totalPages,
      page: readPages,
      status,
      fav: Boolean(input.fav),
      cover: input.cover || '',
      genre: input.genre || '',
      year: input.year || '',
      summary: input.summary || '',
      quote: input.quote || '',
    })
  }

  const shelfIdx = d.planner.bookshelf.findIndex(
    (b: any) => Number(b.id) === id || normalizeFaText(b.faTitle || b.title) === normTitle
  )
  const [color1, color2] = pickBookPalette(title + String(id))
  const shelfItem: UnifiedShelfBook = {
    id,
    title,
    faTitle: title,
    author: author || 'کتابخانه رویا',
    total: shelfTotal,
    read: readPages,
    color1,
    color2,
    cat: input.genre || 'کتابخانه',
    quote: input.quote || '',
    ...(input.cover ? { cover: input.cover } : {}),
  }

  if (shelfIdx >= 0) {
    d.planner.bookshelf[shelfIdx] = { ...d.planner.bookshelf[shelfIdx], ...shelfItem, id: d.planner.bookshelf[shelfIdx].id }
  } else {
    d.planner.bookshelf.unshift(shelfItem)
  }

  return existingBook ? Number(existingBook.id) : id
}

export function syncBookReadingProgress(d: any, bookId: number, nextPage: number, quote?: string) {
  if (!Array.isArray(d.books)) d.books = []
  if (!d.planner || typeof d.planner !== 'object') d.planner = DEFAULT_PLANNER_WIDGETS()
  if (!Array.isArray(d.planner.bookshelf)) d.planner.bookshelf = DEFAULT_PLANNER_WIDGETS().bookshelf

  const shelfBook = d.planner.bookshelf.find((b: any) => Number(b.id) === Number(bookId))
  const libBook = d.books.find(
    (b: any) =>
      Number(b.id) === Number(bookId) ||
      (shelfBook && normalizeFaText(b.title) === normalizeFaText(shelfBook.faTitle || shelfBook.title))
  )

  const total = Math.max(1, Number(libBook?.pages) || Number(shelfBook?.total) || 280)
  const clamped = Math.max(0, Math.min(total, Math.round(Number(nextPage) || 0)))

  if (shelfBook) {
    shelfBook.read = clamped
    if (quote !== undefined) shelfBook.quote = quote
  }

  if (libBook) {
    libBook.page = clamped
    if (!libBook.pages && shelfBook?.total) libBook.pages = shelfBook.total
    if (clamped >= total) libBook.status = 'done'
    else if (clamped > 0 && libBook.status === 'want') libBook.status = 'reading'
    if (quote !== undefined) libBook.quote = quote
  } else if (shelfBook) {
    // Mirror edits of default/shelf-only book into d.books so Library stays in sync
    d.books.unshift({
      id: Number(shelfBook.id) || bookId,
      title: shelfBook.faTitle || shelfBook.title,
      author: shelfBook.author || '',
      pages: shelfBook.total || 280,
      page: clamped,
      status: clamped >= total ? 'done' : clamped > 0 ? 'reading' : 'want',
      fav: false,
      cover: shelfBook.cover || '',
      genre: shelfBook.cat || '',
      quote: quote !== undefined ? quote : shelfBook.quote || '',
    })
  }
}

export function removeBookEverywhere(d: any, bookId: number) {
  const libBook = Array.isArray(d.books) ? d.books.find((b: any) => Number(b.id) === Number(bookId)) : null
  const norm = libBook ? normalizeFaText(libBook.title) : ''
  if (Array.isArray(d.books)) {
    d.books = d.books.filter((b: any) => Number(b.id) !== Number(bookId))
  }
  if (Array.isArray(d.planner?.bookshelf)) {
    d.planner.bookshelf = d.planner.bookshelf.filter(
      (b: any) => Number(b.id) !== Number(bookId) && (!norm || normalizeFaText(b.faTitle || b.title) !== norm)
    )
  }
}

export type BookSearchMode = 'all' | 'title' | 'author'
export type ShowFilterMode = 'all' | 'movie' | 'series'

export interface SearchMediaItem {
  key: string
  id?: string | number
  title: string
  originalTitle?: string
  sub: string
  year?: string | number
  pages?: number
  eps?: number
  mediaType?: 'book' | 'movie' | 'series'
  cover?: string
  summary?: string
  source: 'OpenLibrary' | 'Wikipedia' | 'IMDb' | 'TVMaze' | 'AI'
}

export function buildOpenLibrarySearchUrl(
  titleQuery: string,
  authorQuery: string,
  mode: BookSearchMode = 'all',
  limit = 12
): string {
  const t = titleQuery.trim()
  const a = authorQuery.trim()
  const params = new URLSearchParams()
  params.set('limit', String(limit))
  params.set('fields', 'title,author_name,number_of_pages_median,cover_i,first_publish_year,subject')

  if (mode === 'author') {
    params.set('author', a || t)
  } else if (mode === 'title') {
    params.set('title', t || a)
    if (a && t) params.set('author', a)
  } else {
    if (t && a) {
      params.set('title', t)
      params.set('author', a)
    } else if (a) {
      params.set('author', a)
    } else {
      params.set('q', t)
    }
  }
  return `https://openlibrary.org/search.json?${params.toString()}`
}

export function mergeUniqueMediaResults(groups: SearchMediaItem[][]): SearchMediaItem[] {
  const out: SearchMediaItem[] = []
  const seen = new Map<string, number>()

  for (const list of groups) {
    for (const item of list) {
      if (!item || !item.title?.trim()) continue
      const kindTag = item.mediaType || ''
      const normKey = `${kindTag}::${normalizeFaText(item.title)}`
      const altKey = item.originalTitle ? `${kindTag}::${normalizeFaText(item.originalTitle)}` : ''
      const existingIdx = seen.get(normKey) ?? (altKey ? seen.get(altKey) : undefined)
      if (existingIdx !== undefined) {
        const cur = out[existingIdx]
        out[existingIdx] = {
          ...cur,
          cover: cur.cover || item.cover,
          year: cur.year || item.year,
          pages: cur.pages || item.pages,
          eps: cur.eps || item.eps,
          summary: cur.summary || item.summary,
          sub: cur.sub || item.sub,
          originalTitle: cur.originalTitle || item.originalTitle,
        }
      } else {
        const idx = out.length
        out.push(item)
        seen.set(normKey, idx)
        if (altKey) seen.set(altKey, idx)
      }
    }
  }
  return out
}

export function filterShowResults(items: SearchMediaItem[], mode: ShowFilterMode): SearchMediaItem[] {
  if (mode === 'all') return items
  return items.filter(it => it.mediaType === mode)
}
