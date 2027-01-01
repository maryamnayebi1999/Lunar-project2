import { useState } from 'react'
import { Search, Sparkles, BookOpen, Film, Tv, Check, Plus, User } from 'lucide-react'
import { Card, Chips } from './ui'
import { Cover } from './art'
import { useLunar } from './store'
import { sfx, floatEmoji } from './fx'
import { fa } from './jalali'
import { askJson } from './ai'
import {
  addBookToLibraryAndShelf,
  buildOpenLibrarySearchUrl,
  filterShowResults,
  hasPersianChars,
  mergeUniqueMediaResults,
  normalizeFaText,
  type BookSearchMode,
  type SearchMediaItem,
  type ShowFilterMode,
} from './libraryHelpers'

export function CoverImg({ it, kind = 'book', w = 90, h = 130 }: { it: any; kind?: string; w?: number; h?: number }) {
  const [bad, setBad] = useState(false)
  if (it.cover && !bad) {
    return (
      <img
        src={it.cover}
        alt={it.title || 'جلد'}
        referrerPolicy="no-referrer"
        width={w}
        height={h}
        style={{ borderRadius: 10, objectFit: 'cover', flex: 'none', boxShadow: '0 8px 20px rgba(0,0,0,.35)' }}
        onError={() => setBad(true)}
        loading="lazy"
      />
    )
  }
  return <Cover title={it.title} kind={kind} w={w} h={h} />
}

const BOOK_AI_SCHEMA = {
  type: 'object',
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          originalTitle: { type: 'string' },
          author: { type: 'string' },
          pages: { type: 'number' },
          year: { type: 'string' },
          genre: { type: 'string' },
          summary: { type: 'string' },
        },
        required: ['title', 'author'],
      },
    },
  },
  required: ['results'],
}

const SHOW_AI_SCHEMA = {
  type: 'object',
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          originalTitle: { type: 'string' },
          kind: { type: 'string' },
          genre: { type: 'string' },
          year: { type: 'string' },
          episodes: { type: 'number' },
          summary: { type: 'string' },
        },
        required: ['title', 'kind'],
      },
    },
  },
  required: ['results'],
}

async function fetchOpenLibraryBooks(titleQ: string, authorQ: string, mode: BookSearchMode): Promise<SearchMediaItem[]> {
  const url = buildOpenLibrarySearchUrl(titleQ, authorQ, mode, 12)
  const res = await fetch(url)
  if (!res.ok) return []
  const j = await res.json()
  let docs: any[] = j.docs || []
  if (docs.length === 0 && (titleQ || authorQ)) {
    const combined = [titleQ, authorQ].filter(Boolean).join(' ')
    const fallback = await fetch(
      `https://openlibrary.org/search.json?limit=10&fields=title,author_name,number_of_pages_median,cover_i,first_publish_year,subject&q=${encodeURIComponent(combined)}`
    )
    if (fallback.ok) {
      const fj = await fallback.json()
      docs = fj.docs || []
    }
  }
  return docs.map((d: any, idx: number) => ({
    key: `ol-${d.cover_i || ''}-${idx}-${d.title}`,
    title: String(d.title || ''),
    sub: (d.author_name || []).slice(0, 2).join('، ') || 'نویسنده نامشخص',
    pages: Number(d.number_of_pages_median) || 0,
    year: d.first_publish_year || '',
    mediaType: 'book',
    cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : '',
    summary: Array.isArray(d.subject) ? d.subject.slice(0, 3).join(' · ') : '',
    source: 'OpenLibrary',
  }))
}

async function fetchWikiMedia(query: string, kind: 'book' | 'show', extraHint = ''): Promise<SearchMediaItem[]> {
  const clean = `${query} ${extraHint}`.trim()
  if (!clean) return []
  const lang = hasPersianChars(clean) ? 'fa' : 'en'
  const suffix = kind === 'book' ? (lang === 'fa' ? ' کتاب' : ' book') : lang === 'fa' ? ' فیلم سریال' : ' film series'
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrlimit=6&prop=pageimages|extracts&exintro=1&explaintext=1&exchars=130&pithumbsize=240&format=json&origin=*&gsrsearch=${encodeURIComponent(
    clean + suffix
  )}`
  const res = await fetch(url)
  if (!res.ok) return []
  const j = await res.json()
  const pages = Object.values(j?.query?.pages || {}) as any[]
  return pages
    .sort((a, b) => (a.index || 99) - (b.index || 99))
    .map(p => {
      const ext = String(p.extract || '').replace(/\s+/g, ' ').trim()
      const isSeries = /سریال|مجموعه تلویزیونی|series|season/i.test(ext + ' ' + p.title)
      return {
        key: `wk-${p.pageid}`,
        title: String(p.title || '').replace(/\s*\([^)]+\)\s*$/, ''),
        sub: extraHint || (kind === 'book' ? 'ویکی‌پدیا (کتاب)' : isSeries ? 'سریال · ویکی‌پدیا' : 'فیلم · ویکی‌پدیا'),
        mediaType: kind === 'book' ? 'book' : isSeries ? 'series' : 'movie',
        cover: p.thumbnail?.source || '',
        summary: ext,
        eps: kind === 'show' ? (isSeries ? 10 : 1) : undefined,
        source: 'Wikipedia',
      }
    })
}

async function fetchImdbSuggestions(query: string): Promise<SearchMediaItem[]> {
  const clean = query.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '').trim()
  if (!clean) return []
  const first = clean[0]
  if (!/[a-z0-9]/.test(first)) return []
  const url = `https://v3.sg.media-imdb.com/suggestion/${first}/${encodeURIComponent(clean)}.json`
  const res = await fetch(url)
  if (!res.ok) return []
  const j = await res.json()
  return (j?.d || [])
    .filter((x: any) => x?.qid === 'movie' || x?.qid === 'tvSeries' || x?.qid === 'tvMiniSeries')
    .slice(0, 10)
    .map((x: any) => {
      const isSeries = x.qid === 'tvSeries' || x.qid === 'tvMiniSeries'
      return {
        key: `imdb-${x.id}`,
        id: x.id,
        title: String(x.l || ''),
        sub: String(x.s || (isSeries ? 'سریال' : 'فیلم')),
        year: x.y || '',
        mediaType: isSeries ? 'series' : 'movie',
        eps: isSeries ? 10 : 1,
        cover: x.i?.imageUrl ? String(x.i.imageUrl) : '',
        source: 'IMDb',
      }
    })
}

async function fetchTvMazeShows(query: string): Promise<SearchMediaItem[]> {
  const q = query.trim()
  if (!q) return []
  const res = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`)
  if (!res.ok) return []
  const j = await res.json()
  return (Array.isArray(j) ? j : []).slice(0, 10).map((x: any) => ({
    key: `tvm-${x.show.id}`,
    id: x.show.id,
    title: String(x.show.name || ''),
    sub: (x.show.genres || []).join('، ') || 'سریال',
    year: (x.show.premiered || '').slice(0, 4),
    mediaType: 'series',
    cover: (x.show.image?.medium || '').replace('http://', 'https://'),
    summary: String(x.show.summary || '').replace(/<[^>]+>/g, '').slice(0, 120),
    source: 'TVMaze',
  }))
}

export function Lookup({ kind }: { kind: 'book' | 'show' }) {
  const [s, up] = useLunar()
  const [q, setQ] = useState('')
  const [subQ, setSubQ] = useState('')
  const [bookMode, setBookMode] = useState<BookSearchMode>('all')
  const [showMode, setShowMode] = useState<ShowFilterMode>('all')
  const [rs, setRs] = useState<SearchMediaItem[]>([])
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [aiBusy, setAiBusy] = useState(false)

  const existingKeys = new Set(
    (kind === 'book' ? s.books || [] : s.shows || []).map((x: any) => normalizeFaText(x.title))
  )

  const runOnlineSearch = async () => {
    const main = q.trim()
    const secondary = subQ.trim()
    if (!main && !secondary) {
      setMsg(kind === 'book' ? 'نام کتاب یا نویسنده را بنویس.' : 'نام فیلم، سریال یا کارگردان را بنویس.')
      return
    }
    setBusy(true)
    setMsg('در حال جست‌وجو در منابع آنلاین…')
    setRs([])

    try {
      if (kind === 'book') {
        const calls: Promise<SearchMediaItem[]>[] = [fetchOpenLibraryBooks(main, secondary, bookMode).catch(() => [])]
        const wikiQ = main || secondary
        const wikiHint = main && secondary ? secondary : ''
        if (hasPersianChars(main + ' ' + secondary)) {
          calls.push(fetchWikiMedia(wikiQ, 'book', wikiHint).catch(() => []))
        }
        const groups = await Promise.all(calls)
        let merged = mergeUniqueMediaResults(groups)
        if (merged.length === 0) {
          merged = await fetchWikiMedia(wikiQ, 'book', wikiHint).catch(() => [])
        }
        setRs(merged)
        setMsg(
          merged.length === 0
            ? 'نتیجه‌ای پیدا نشد؛ دکمهٔ «جست‌وجو با هوش مصنوعی» را بزن تا دقیق‌تر پیدا کنم.'
            : ''
        )
      } else {
        const combined = [main, secondary].filter(Boolean).join(' ')
        const calls: Promise<SearchMediaItem[]>[] = [
          fetchImdbSuggestions(main || secondary).catch(() => []),
          fetchTvMazeShows(main || secondary).catch(() => []),
        ]
        if (hasPersianChars(combined)) {
          calls.push(fetchWikiMedia(main, 'show', secondary).catch(() => []))
        }
        const groups = await Promise.all(calls)
        let merged = mergeUniqueMediaResults(groups)
        if (merged.length === 0) {
          merged = await fetchWikiMedia(combined, 'show').catch(() => [])
        }
        setRs(merged)
        setMsg(
          merged.length === 0
            ? 'نتیجه‌ای پیدا نشد؛ دکمهٔ «جست‌وجو با هوش مصنوعی» را بزن تا فیلم یا سریال مناسب را پیدا کنم.'
            : ''
        )
      }
    } catch {
      setMsg('اتصال اینترنت یا سرور جست‌وجو موقتاً برقرار نشد.')
    } finally {
      setBusy(false)
    }
  }

  const runAiSearch = async (customPrompt?: string) => {
    const main = q.trim()
    const secondary = subQ.trim()
    const seedPrompt = customPrompt || [main, secondary].filter(Boolean).join(' ')
    if (!seedPrompt) {
      setMsg(kind === 'book' ? 'موضوع، نام کتاب یا نویسنده را برای جست‌وجوی هوشمند بنویس.' : 'نام فیلم، سریال، ژانر یا حال‌وهوای دلخواهت را بنویس.')
      return
    }
    setAiBusy(true)
    setMsg('ماه در حال جست‌وجو و پیدا کردن بهترین موارد است…')

    try {
      if (kind === 'book') {
        const existingTitles = (s.books || []).slice(0, 8).map((b: any) => b.title).join('، ')
        const prompt = `کاربر در بخش کتابخانه دنبال کتاب می‌گردد.
حالت جست‌وجو: ${bookMode === 'author' ? 'جست‌وجو بر اساس نویسنده' : bookMode === 'title' ? 'جست‌وجو بر اساس نام کتاب' : 'جست‌وجوی جامع کتاب و نویسنده'}.
متن اصلی: «${main || '—'}»
نویسنده: «${secondary || '—'}»
درخواست: «${seedPrompt}»
کتاب‌های فعلی کاربر: ${existingTitles || 'ندارد'}
حداکثر ۶ کتاب واقعی و معتبر (ترکیبی از فارسی و بین‌المللی در صورت نیاز) پیدا کن. برای هر کتاب: title (عنوان فارسی یا رایج)، originalTitle (عنوان انگلیسی دقیق برای یافتن جلد اگر خارجی است)، author، pages (تعداد صفحات تقریبی واقعی عدد)، year، genre و یک summary کوتاه یک‌جمله‌ای به فارسی بنویس.`
        const j = await askJson<{ results?: any[] }>(prompt, BOOK_AI_SCHEMA, 'minimal')
        const items: SearchMediaItem[] = (Array.isArray(j?.results) ? j.results : [])
          .filter(x => x?.title)
          .map((x, i) => ({
            key: `ai-bk-${Date.now()}-${i}`,
            title: String(x.title).trim(),
            originalTitle: x.originalTitle ? String(x.originalTitle).trim() : '',
            sub: String(x.author || secondary || 'پیشنهاد هوش مصنوعی').trim(),
            pages: Math.max(0, Number(x.pages) || 0),
            year: x.year ? String(x.year) : '',
            mediaType: 'book',
            summary: [x.genre, x.summary].filter(Boolean).join(' · '),
            source: 'AI',
          }))

        // Enrich covers softly in parallel using OpenLibrary for original titles
        const enriched = await Promise.all(
          items.map(async it => {
            try {
              const coverQ = it.originalTitle || it.title
              const found = await fetchOpenLibraryBooks(coverQ, it.sub, 'all')
              const withCover = found.find(f => f.cover)
              if (withCover?.cover) return { ...it, cover: withCover.cover, pages: it.pages || withCover.pages }
            } catch {}
            return it
          })
        )
        setRs(prev => mergeUniqueMediaResults([enriched, prev]))
        setMsg(enriched.length ? '' : 'نتیجه‌ای از هوش مصنوعی برنگشت؛ عبارت دقیق‌تری امتحان کن.')
      } else {
        const typeHint =
          showMode === 'movie' ? 'فقط فیلم سینمایی' : showMode === 'series' ? 'فقط سریال' : 'فیلم و سریال'
        const prompt = `کاربر در بخش تماشا دنبال ${typeHint} می‌گردد.
عبارت جست‌وجو: «${main || '—'}»
کارگردان/بازیگر/ژانر: «${secondary || '—'}»
نوع مورد نظر: ${typeHint}
حداکثر ۶ مورد واقعی و معتبر پیدا کن. برای هر مورد: title (نام فارسی یا رایج)، originalTitle (نام انگلیسی دقیق)، kind ("movie" برای فیلم یا "series" برای سریال)، genre، year، episodes (برای فیلم عدد 1 و برای سریال تعداد تقریبی قسمت‌ها)، و summary کوتاه یک‌جمله‌ای به فارسی بنویس.`
        const j = await askJson<{ results?: any[] }>(prompt, SHOW_AI_SCHEMA, 'minimal')
        const items: SearchMediaItem[] = (Array.isArray(j?.results) ? j.results : [])
          .filter(x => x?.title)
          .map((x, i) => {
            const isSeries = String(x.kind || '').toLowerCase().includes('series') || Number(x.episodes) > 1
            return {
              key: `ai-sh-${Date.now()}-${i}`,
              title: String(x.title).trim(),
              originalTitle: x.originalTitle ? String(x.originalTitle).trim() : '',
              sub: [isSeries ? 'سریال' : 'فیلم', x.genre].filter(Boolean).join(' · '),
              year: x.year ? String(x.year) : '',
              eps: isSeries ? Math.max(1, Number(x.episodes) || 8) : 1,
              mediaType: isSeries ? 'series' : 'movie',
              summary: String(x.summary || ''),
              source: 'AI',
            }
          })

        // Enrich posters softly from IMDb suggestions
        const enriched = await Promise.all(
          items.map(async it => {
            try {
              const imdbQ = it.originalTitle || it.title
              const found = await fetchImdbSuggestions(imdbQ)
              const withCover = found.find(f => f.cover)
              if (withCover?.cover) return { ...it, cover: withCover.cover }
            } catch {}
            return it
          })
        )
        setRs(prev => mergeUniqueMediaResults([enriched, prev]))
        setMsg(enriched.length ? '' : 'نتیجه‌ای از هوش مصنوعی برنگشت؛ عبارت دیگری امتحان کن.')
      }
    } catch (err: any) {
      setMsg(err?.message || 'خطا در جست‌وجوی هوشمند.')
    } finally {
      setAiBusy(false)
    }
  }

  const addItem = async (it: SearchMediaItem, e: any) => {
    if (kind === 'book') {
      up(d => {
        addBookToLibraryAndShelf(d, {
          title: it.title,
          author: it.sub,
          pages: it.pages || 0,
          cover: it.cover || '',
          year: it.year || '',
          summary: it.summary || '',
        })
      })
    } else {
      let eps = it.eps || 1
      if (it.source === 'TVMaze' && it.id) {
        try {
          const r = await fetch(`https://api.tvmaze.com/shows/${it.id}/episodes`)
          const j = await r.json()
          eps = Array.isArray(j) ? j.length || 1 : 1
        } catch {}
      }
      up(d => {
        if (!Array.isArray(d.shows)) d.shows = []
        d.shows.unshift({
          id: Date.now(),
          title: it.title,
          genre: it.sub,
          eps,
          seen: 0,
          cover: it.cover || '',
          kind: it.mediaType === 'series' ? 'series' : 'movie',
          year: it.year || '',
          summary: it.summary || '',
        })
      })
    }
    sfx.done()
    floatEmoji(e.clientX || 200, e.clientY || 200, kind === 'book' ? '📚' : '🎬', 4)
  }

  const visibleResults = kind === 'show' ? filterShowResults(rs, showMode) : rs

  return (
    <Card title={kind === 'book' ? '🔎 جست‌وجوی پیشرفته و هوشمند کتاب' : '🔎 جست‌وجوی پیشرفته و هوشمند فیلم و سریال'}>
      {kind === 'book' ? (
        <Chips
          opts={[
            ['all', 'همه‌جا (عنوان و نویسنده)'],
            ['title', 'نام کتاب'],
            ['author', 'جست‌وجو با نویسنده'],
          ]}
          val={bookMode}
          on={v => setBookMode(v as BookSearchMode)}
        />
      ) : (
        <Chips
          opts={[
            ['all', 'همه (فیلم و سریال)'],
            ['movie', '🎬 فیلم سینمایی'],
            ['series', '📺 سریال'],
          ]}
          val={showMode}
          on={v => setShowMode(v as ShowFilterMode)}
        />
      )}

      <div className="lookup-grid" style={{ marginTop: 8 }}>
        <input
          className="inp"
          aria-label={kind === 'book' ? 'عنوان کتاب یا موضوع' : 'نام فیلم یا سریال'}
          placeholder={
            kind === 'book'
              ? bookMode === 'author'
                ? 'نام کتاب یا موضوع (اختیاری)…'
                : 'نام کتاب، موضوع یا کلیدواژه (فارسی یا انگلیسی)…'
              : 'نام فیلم، سریال، موضوع یا توضیح (فارسی یا انگلیسی)…'
          }
          value={q}
          onChange={e => setQ(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && runOnlineSearch()}
        />
        <div className="lookup-sub-wrap">
          <span className="lookup-sub-ic" aria-hidden="true">
            {kind === 'book' ? <User size={15} /> : <Film size={15} />}
          </span>
          <input
            className="inp"
            aria-label={kind === 'book' ? 'نام نویسنده' : 'کارگردان، بازیگر یا ژانر'}
            placeholder={
              kind === 'book'
                ? 'نام نویسنده (مثلاً صادق هدایت، James Clear)…'
                : 'کارگردان، بازیگر یا ژانر (اختیاری)…'
            }
            value={subQ}
            onChange={e => setSubQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && runOnlineSearch()}
          />
        </div>
      </div>

      <div className="row" style={{ marginTop: 8, gap: 8 }}>
        <button type="button" className="btn sm" disabled={busy} onClick={runOnlineSearch}>
          <Search size={14} />
          <span>{busy ? 'در حال جست‌وجو…' : 'جست‌وجوی آنلاین'}</span>
        </button>
        <button
          type="button"
          className={'btn sm aibtn' + (aiBusy ? ' busy' : '')}
          disabled={aiBusy}
          onClick={() => runAiSearch()}
        >
          <Sparkles size={14} />
          <span>{aiBusy ? 'ماه در حال یافتن…' : 'جست‌وجو با هوش مصنوعی'}</span>
        </button>
      </div>

      <div className="chips" style={{ marginTop: 8 }}>
        {kind === 'book' ? (
          <>
            <button
              type="button"
              className="chip"
              onClick={() => runAiSearch(`معرفی ۴ کتاب برتر از نویسنده: ${subQ || q || 'صادق هدایت یا نویسندگان برجسته'}`)}
            >
              ✍️ کتاب‌های همین نویسنده
            </button>
            <button
              type="button"
              className="chip"
              onClick={() => runAiSearch('پیشنهاد ۴ کتاب عالی و الهام‌بخش فارسی و ترجمه در حوزه رشد فردی و رمان')}
            >
              ✨ پیشنهاد کتاب فارسی
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="chip"
              onClick={() => runAiSearch(`پیشنهاد ۴ ${showMode === 'series' ? 'سریال' : showMode === 'movie' ? 'فیلم' : 'فیلم و سریال'} خوش‌ساخت مرتبط با: ${q || subQ || 'درام و معمایی امتیاز بالا'}`)}
            >
              ✨ پیشنهاد مشابه سلیقه‌ام
            </button>
            <button
              type="button"
              className="chip"
              onClick={() => runAiSearch('پیشنهاد ۴ فیلم و سریال تحسین‌شده و جذاب (ایرانی و خارجی)')}
            >
              🎬 برترین‌های پیشنهادی ماه
            </button>
          </>
        )}
      </div>

      {msg && <small className={msg.includes('خطا') ? 'warn' : ''} style={{ display: 'block', marginTop: 8 }}>{msg}</small>}

      {visibleResults.map(it => {
        const added = existingKeys.has(normalizeFaText(it.title))
        return (
          <div key={it.key} className="item lookup-res-row">
            <CoverImg it={it} kind={kind === 'book' ? 'book' : 'show'} w={48} h={68} />
            <div className="grow">
              <div className="row" style={{ gap: 6 }}>
                <b>{it.title}</b>
                <span className="lookup-src-pill">{it.source}</span>
                {kind === 'show' && it.mediaType && (
                  <span className="lookup-kind-pill">
                    {it.mediaType === 'series' ? <Tv size={11} /> : <Film size={11} />}
                    <span>{it.mediaType === 'series' ? 'سریال' : 'فیلم'}</span>
                  </span>
                )}
                {kind === 'book' && (
                  <span className="lookup-kind-pill">
                    <BookOpen size={11} />
                    <span>کتاب</span>
                  </span>
                )}
              </div>
              <small style={{ display: 'block' }}>
                {it.sub}
                {it.year ? ' · ' + fa(it.year) : ''}
                {it.pages ? ' · ' + fa(it.pages) + ' صفحه' : ''}
                {it.eps && it.eps > 1 ? ' · ' + fa(it.eps) + ' قسمت' : ''}
              </small>
              {it.summary && <small className="lookup-summary">{it.summary}</small>}
            </div>
            <button
              type="button"
              className={'btn sm' + (added ? ' ghost' : '')}
              disabled={added}
              onClick={e => addItem(it, e)}
              title={added ? 'قبلاً اضافه شده' : 'افزودن'}
            >
              {added ? (
                <>
                  <Check size={14} />
                  <span>دارم</span>
                </>
              ) : (
                <>
                  <Plus size={14} />
                  <span>افزودن</span>
                </>
              )}
            </button>
          </div>
        )
      })}

      <small style={{ display: 'block', marginTop: 8 }}>
        {kind === 'book'
          ? 'جست‌وجوی هم‌زمان از Open Library، ویکی‌پدیا و هوش مصنوعی ماه · با افزودن، کتاب هم در کتابخانه و هم در قفسهٔ صفحهٔ خانه ذخیره می‌شود.'
          : 'جست‌وجوی هم‌زمان از IMDb، TVMaze، ویکی‌پدیا و هوش مصنوعی ماه · با افزودن، پوستر و مشخصات ذخیره می‌شود.'}
      </small>
    </Card>
  )
}
