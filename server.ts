import express from 'express'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { GoogleGenAI } from '@google/genai'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3000
const MODEL = 'gemini-helium'
const isProd = process.env.NODE_ENV === 'production'

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null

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

async function runWithRetry<T>(fn: () => Promise<T>, tries = 2): Promise<T> {
  let lastErr: unknown
  for (let i = 0; i < tries; i++) {
    try {
      return await fn()
    } catch (err: any) {
      lastErr = err
      const status = Number(err?.status || err?.statusCode || 0)
      if (status && status < 500 && status !== 429) throw err
      if (i < tries - 1) await new Promise(r => setTimeout(r, 450 * (i + 1)))
    }
  }
  throw lastErr
}

function sendAiError(res: express.Response, err: any) {
  const status = Number(err?.status || err?.statusCode || 0)
  const msg = String(err?.message || 'خطا در ارتباط با سرویس هوش مصنوعی')
  console.error('[AI API Error]', status || 500, msg.slice(0, 300))
  if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return res.status(401).json({ error: 'کلید هوش مصنوعی معتبر نیست. آن را در بخش تنظیمات/Secrets بررسی کن.' })
  }
  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({ error: 'سهمیهٔ موقت هوش مصنوعی پر شده است. کمی بعد دوباره تلاش کن.' })
  }
  return res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg.slice(0, 220) })
}

async function start() {
  const app = express()
  app.use(express.json({ limit: '1mb' }))

  app.get('/api/ai/status', (_req, res) => {
    res.json({ configured: Boolean(ai), model: MODEL })
  })

  app.post('/api/ai/text', async (req, res) => {
    if (!ai) {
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
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: MODEL,
          input: inputText,
          system_instruction: system || lunarSystem(todayIso, jalaliDate, profileContext),
          generation_config: { thinking_level: thinking },
          store: false,
        })
      )
      const text = (interaction.output_text || '').trim()
      if (!text) return res.status(502).json({ error: 'پاسخ خالی از سرویس هوش مصنوعی دریافت شد.' })
      return res.json({ text })
    } catch (err) {
      return sendAiError(res, err)
    }
  })

  app.post('/api/ai/json', async (req, res) => {
    if (!ai) {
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
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: MODEL,
          input: prompt.slice(0, 5000),
          system_instruction:
            lunarSystem(todayIso, jalaliDate, profileContext) +
            '\nفقط یک JSON معتبر برگردان و هیچ متن اضافه‌ای خارج از JSON ننویس.',
          generation_config: { thinking_level: thinking },
          response_format: schema
            ? { type: 'text', mime_type: 'application/json', schema }
            : { type: 'text', mime_type: 'application/json' },
          store: false,
        })
      )
      const raw = (interaction.output_text || '').trim()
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
    console.log(`LUNAR server running on http://0.0.0.0:${PORT} (Gemini ${ai ? 'ready' : 'unconfigured'})`)
  })
}

start().catch(err => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
