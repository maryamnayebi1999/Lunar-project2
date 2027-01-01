import express from 'express'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { GoogleGenAI } from '@google/genai'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3000
const MODEL = 'gemini-helium'
const FALLBACK_MODEL = 'gemini-3.5-flash-lite'
const AI_CALL_TIMEOUT_MS = 20_000
const isProd = process.env.NODE_ENV === 'production'

let _cachedKey = ''
let _cachedAi: GoogleGenAI | null = null

function getAi(): GoogleGenAI | null {
  const key = (process.env.GEMINI_API_KEY || '').trim()
  if (!key) {
    _cachedKey = ''
    _cachedAi = null
    return null
  }
  if (!_cachedAi || _cachedKey !== key) {
    _cachedKey = key
    _cachedAi = new GoogleGenAI({
      apiKey: key,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  }
  return _cachedAi
}

function lunarSystem(todayIso?: string, jalaliDate?: string, profileContext?: string) {
  const datePart = todayIso ? `امروز ${todayIso}${jalaliDate ? ` (${jalaliDate})` : ''} است.` : ''
  const profilePart =
    typeof profileContext === 'string' && profileContext.trim()
      ? `\n\nزمینهٔ پروفایل کاربر (داده‌های زندهٔ برنامه):\n${profileContext.trim().slice(0, 2500)}`
      : ''
  return `تو «ماه»، دستیار هوشمند، مهربان، دقیق و خوش‌بیان پلنر فارسی LUNAR برای رویا هستی. ${datePart}
همیشه به فارسی روان، کوتاه و کاربردی بنویس. لحن گرم، انگیزه‌بخش و بدون سرزنش داشته باش.
نکات مهم دقت و ایمنی:
۱) هیچ توصیهٔ پزشکی، دارویی یا تشخیصی قطعی برای درمان خود یا بیماران نده؛ مطالب بالینی صرفاً برای مرور آموزشی هستند و تصمیم نهایی بر عهدهٔ پزشک و مراجع معتبر است.
۲) هیچ گایدلاین، مقاله، ژورنال، کد DOI، رفرنس یا عدد تاریخی تأییدنشده را از خودت اختراع نکن.
۳) هرگز برند The Ordinary یا محصولات تکراری را در روتین پوستی پیشنهاد نده.
۴) هیچ توصیهٔ مالی یا سرمایه‌گذاری تخصصی نده؛ فقط الگوهای بودجهٔ روزمره را تحلیل کن.${profilePart}`
}

function normalizeThinking(val: unknown, fallback: 'minimal' | 'low' | 'medium') {
  return val === 'minimal' || val === 'low' || val === 'medium' ? val : fallback
}

function parseJsonPayload(raw: string): any {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
  try {
    return JSON.parse(cleaned)
  } catch {
    const i = cleaned.indexOf('{')
    const j = cleaned.lastIndexOf('}')
    if (i >= 0 && j > i) {
      return JSON.parse(cleaned.slice(i, j + 1))
    }
    throw new Error('پاسخ قابل‌تبدیل به JSON نبود.')
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  return Promise.race([
    promise.finally(() => {
      if (timer) clearTimeout(timer)
    }),
    new Promise<T>((_, reject) => {
      timer = setTimeout(() => {
        const err: any = new Error('پاسخ سرویس هوش مصنوعی طولانی شد.')
        err.status = 504
        err.isTimeout = true
        reject(err)
      }, ms)
    }),
  ])
}

async function createInteractionWithFallback(
  client: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['interactions']['create']>[0], 'model' | 'stream'>
) {
  const run = (model: string) =>
    withTimeout(
      client.interactions.create({
        ...params,
        model,
        store: false,
      } as any),
      AI_CALL_TIMEOUT_MS
    )

  try {
    return await run(MODEL)
  } catch (err: any) {
    const status = Number(err?.status || err?.statusCode || 0)
    const retryable = Boolean(err?.isTimeout) || status === 429 || status >= 500 || !status
    if (!retryable) throw err
    console.warn(`[AI] Primary model ${MODEL} failed (${status || 'err'}), retrying with ${FALLBACK_MODEL}`)
    return await run(FALLBACK_MODEL)
  }
}

function sendAiError(res: express.Response, err: any) {
  const status = Number(err?.status || err?.statusCode || 0)
  const msg = String(err?.message || 'خطا در ارتباط با سرویس هوش مصنوعی')
  console.error('[AI API Error]', status || 500, msg.slice(0, 300))
  if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return res.status(401).json({ error: 'کلید هوش مصنوعی معتبر نیست. آن را در بخش Settings > Secrets بررسی کن.' })
  }
  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({ error: 'سهمیهٔ موقت هوش مصنوعی پر شده است. کمی بعد دوباره تلاش کن.' })
  }
  if (status === 504 || err?.isTimeout) {
    return res.status(504).json({ error: 'پاسخ سرویس هوش مصنوعی طولانی شد. لطفاً یک بار دیگر تلاش کن.' })
  }
  return res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg.slice(0, 220) })
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://maryamnayebi1999.github.io',
]

function buildAllowedOrigins(): Set<string> {
  const set = new Set<string>(DEFAULT_ALLOWED_ORIGINS)
  const extra = (process.env.ALLOWED_AI_ORIGINS || '')
    .split(',')
    .map(s => s.trim().replace(/\/+$/, ''))
    .filter(Boolean)
  for (const o of extra) {
    try {
      const u = new URL(o)
      if (u.protocol === 'https:' || u.hostname === 'localhost' || u.hostname === '127.0.0.1') {
        set.add(u.origin)
      }
    } catch {
      // Ignore malformed origins
    }
  }
  if (!isProd) {
    set.add('http://localhost:3000')
    set.add('http://127.0.0.1:3000')
  }
  return set
}

const allowedOrigins = buildAllowedOrigins()
const RATE_WINDOW_MS = 60_000
const RATE_MAX_REQ = 30
const ipHits = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(req: express.Request, res: express.Response, next: express.NextFunction) {
  const now = Date.now()
  if (ipHits.size > 500) {
    for (const [k, v] of ipHits) {
      if (now >= v.resetAt) ipHits.delete(k)
    }
  }
  const key = req.ip || req.socket.remoteAddress || 'unknown'
  const entry = ipHits.get(key)
  if (!entry || now >= entry.resetAt) {
    ipHits.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return next()
  }
  if (entry.count >= RATE_MAX_REQ) {
    return res.status(429).json({ error: 'تعداد درخواست‌های هوش مصنوعی زیاد است. لطفاً یک دقیقه صبر کن.' })
  }
  entry.count += 1
  return next()
}

async function start() {
  const app = express()
  app.set('trust proxy', 1)
  app.use(express.json({ limit: '1mb' }))

  app.use('/api', (req, res, next) => {
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin : ''
    res.setHeader('Vary', 'Origin')
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
      res.setHeader('Access-Control-Max-Age', '86400')
    }
    if (req.method === 'OPTIONS') {
      if (origin && !allowedOrigins.has(origin)) {
        return res.status(403).end()
      }
      return res.status(204).end()
    }
    next()
  })

  app.get('/api/ai/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.json({ configured: Boolean(getAi()), model: MODEL })
  })

  app.post('/api/ai/text', checkRateLimit, async (req, res) => {
    const client = getAi()
    if (!client) {
      return res.status(503).json({ error: 'سرویس هوش مصنوعی پیکربندی نشده است.' })
    }
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : ''
    if (!prompt) {
      return res.status(400).json({ error: 'متن درخواست خالی است.' })
    }
    const system = typeof req.body?.system === 'string' ? req.body.system : undefined
    const todayIso = typeof req.body?.todayIso === 'string' ? req.body.todayIso : undefined
    const jalaliDate = typeof req.body?.jalaliDate === 'string' ? req.body.jalaliDate : undefined
    const profileContext = typeof req.body?.profileContext === 'string' ? req.body.profileContext : undefined
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : []
    const thinking = normalizeThinking(req.body?.thinking, 'minimal')

    const inputText = history.length
      ? history
          .map((m: any) => `${m.role === 'user' ? 'کاربر' : 'ماه'}: ${String(m.text || '').slice(0, 500)}`)
          .join('\n') + `\nکاربر: ${prompt.slice(0, 3000)}`
      : prompt.slice(0, 4000)

    try {
      const interaction: any = await createInteractionWithFallback(client, {
        input: inputText,
        system_instruction: system || lunarSystem(todayIso, jalaliDate, profileContext),
        generation_config: { thinking_level: thinking },
      })
      const text = (interaction?.output_text || '').trim()
      if (!text) return res.status(502).json({ error: 'پاسخ خالی از سرویس هوش مصنوعی دریافت شد.' })
      return res.json({ text })
    } catch (err) {
      return sendAiError(res, err)
    }
  })

  app.post('/api/ai/json', checkRateLimit, async (req, res) => {
    const client = getAi()
    if (!client) {
      return res.status(503).json({ error: 'سرویس هوش مصنوعی پیکربندی نشده است.' })
    }
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : ''
    if (!prompt) {
      return res.status(400).json({ error: 'متن درخواست خالی است.' })
    }
    const schema = req.body?.schema && typeof req.body.schema === 'object' ? req.body.schema : undefined
    const todayIso = typeof req.body?.todayIso === 'string' ? req.body.todayIso : undefined
    const jalaliDate = typeof req.body?.jalaliDate === 'string' ? req.body.jalaliDate : undefined
    const profileContext = typeof req.body?.profileContext === 'string' ? req.body.profileContext : undefined
    const thinking = normalizeThinking(req.body?.thinking, 'minimal')

    try {
      const interaction: any = await createInteractionWithFallback(client, {
        input: prompt.slice(0, 5000),
        system_instruction:
          lunarSystem(todayIso, jalaliDate, profileContext) +
          '\nفقط یک JSON معتبر برگردان و هیچ متن اضافه‌ای خارج از JSON ننویس.',
        generation_config: { thinking_level: thinking },
        response_format: schema
          ? { type: 'text', mime_type: 'application/json', schema }
          : { type: 'text', mime_type: 'application/json' },
      })
      const raw = (interaction?.output_text || '').trim()
      if (!raw) return res.status(502).json({ error: 'پاسخ ساختاریافته دریافت نشد.' })
      const data = parseJsonPayload(raw)
      return res.json({ data })
    } catch (err) {
      return sendAiError(res, err)
    }
  })

  // Return clean JSON 404 for unknown API endpoints instead of falling back to index.html
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'مسیر API پیدا نشد.' })
  })

  if (!isProd) {
    const { createServer } = await import('vite')
    const vite = await createServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: PORT, allowedHosts: true },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  } else {
    const distDir = path.join(__dirname, 'dist')
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir))
      app.use((req, res, next) => {
        if (req.method === 'GET' && !req.path.startsWith('/api/')) {
          return res.sendFile(path.join(distDir, 'index.html'))
        }
        next()
      })
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LUNAR server running on http://0.0.0.0:${PORT} (Gemini ${getAi() ? 'ready' : 'unconfigured'})`)
  })
}

start().catch(err => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
