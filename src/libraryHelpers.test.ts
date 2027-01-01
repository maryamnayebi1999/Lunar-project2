import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addBookToLibraryAndShelf,
  buildOpenLibrarySearchUrl,
  filterShowResults,
  getUnifiedBookshelf,
  mergeUniqueMediaResults,
  normalizeFaText,
  removeBookEverywhere,
  syncBookReadingProgress,
  type SearchMediaItem,
} from './libraryHelpers'
import { DEFAULT_PLANNER_WIDGETS } from './plannerDefaults'

test('addBookToLibraryAndShelf adds book to both d.books and d.planner.bookshelf', () => {
  const state: any = {
    books: [],
    planner: DEFAULT_PLANNER_WIDGETS(),
  }

  const id = addBookToLibraryAndShelf(state, {
    title: 'بوف کور',
    author: 'صادق هدایت',
    pages: 140,
    cover: 'https://example.com/buf.jpg',
  })

  assert.ok(id > 0)
  assert.equal(state.books.length, 1)
  assert.equal(state.books[0].title, 'بوف کور')
  assert.equal(state.books[0].author, 'صادق هدایت')
  assert.equal(state.planner.bookshelf[0].faTitle, 'بوف کور')
  assert.equal(state.planner.bookshelf[0].total, 140)
})

test('getUnifiedBookshelf includes books added only in legacy d.books on the home bookshelf', () => {
  const libraryBooks = [
    { id: 901, title: 'سمفونی مردگان', author: 'عباس معروفی', pages: 320, page: 45, status: 'reading', fav: true },
  ]
  const unified = getUnifiedBookshelf(libraryBooks, DEFAULT_PLANNER_WIDGETS().bookshelf)
  assert.equal(unified[0].faTitle, 'سمفونی مردگان')
  assert.equal(unified[0].read, 45)
  assert.equal(unified[0].total, 320)
  assert.ok(unified.length > DEFAULT_PLANNER_WIDGETS().bookshelf.length)
})

test('syncBookReadingProgress and removeBookEverywhere keep Library and Shelf synchronized', () => {
  const state: any = {
    books: [],
    planner: DEFAULT_PLANNER_WIDGETS(),
  }
  const id = addBookToLibraryAndShelf(state, {
    title: 'کیمیاگر',
    author: 'پائولو کوئلیو',
    pages: 200,
  })

  syncBookReadingProgress(state, id, 200, 'جمله ماندگار')
  assert.equal(state.books[0].page, 200)
  assert.equal(state.books[0].status, 'done')
  assert.equal(state.books[0].quote, 'جمله ماندگار')
  assert.equal(state.planner.bookshelf[0].read, 200)

  removeBookEverywhere(state, id)
  assert.equal(state.books.length, 0)
  assert.equal(state.planner.bookshelf.some((b: any) => b.id === id), false)
})

test('buildOpenLibrarySearchUrl builds targeted author and title queries', () => {
  const authorUrl = buildOpenLibrarySearchUrl('', 'James Clear', 'author')
  assert.match(authorUrl, /author=James\+Clear/)
  assert.doesNotMatch(authorUrl, /&q=/)

  const bothUrl = buildOpenLibrarySearchUrl('Atomic Habits', 'James Clear', 'all')
  assert.match(bothUrl, /title=Atomic\+Habits/)
  assert.match(bothUrl, /author=James\+Clear/)

  const generalUrl = buildOpenLibrarySearchUrl('clean code', '', 'all')
  assert.match(generalUrl, /q=clean\+code/)
})

test('mergeUniqueMediaResults deduplicates while preserving richer fields and filterShowResults filters by movie/series', () => {
  const a: SearchMediaItem[] = [
    { key: '1', title: 'Interstellar', sub: 'Sci-Fi', year: '2014', mediaType: 'movie', cover: 'https://img/inter.jpg', source: 'IMDb' },
    { key: '2', title: 'Dark', sub: 'Mystery', year: '2017', mediaType: 'series', source: 'TVMaze', eps: 26 },
  ]
  const b: SearchMediaItem[] = [
    { key: '3', title: 'Interstellar', sub: 'Christopher Nolan', summary: 'Space epic', mediaType: 'movie', source: 'AI' },
  ]

  const merged = mergeUniqueMediaResults([a, b])
  assert.equal(merged.length, 2)
  assert.equal(merged[0].cover, 'https://img/inter.jpg')
  assert.equal(merged[0].summary, 'Space epic')

  assert.equal(filterShowResults(merged, 'movie').length, 1)
  assert.equal(filterShowResults(merged, 'series').length, 1)
  assert.equal(normalizeFaText('كتاب يار'), 'کتاب یار')
})
