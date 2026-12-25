import { useState } from 'react'
import { askText } from './ai'
import { sfx } from './fx'

export function AiBtn({
  label,
  build,
  title,
  compact = false,
}: {
  label: string
  build: () => string
  max?: number
  title?: string
  compact?: boolean
}) {
  const [out, setOut] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)

  const go = async () => {
    setBusy(true)
    setErr('')
    setOut('')
    try {
      const res = await askText(build())
      setOut(res)
      sfx.done()
    } catch (e: any) {
      setErr(e?.message || 'خطا در دریافت پاسخ هوشمند')
    } finally {
      setBusy(false)
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(out)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className="aibox">
      <button
        type="button"
        className={`btn ${compact ? 'sm' : ''} aibtn${busy ? ' busy' : ''}`}
        disabled={busy}
        onClick={go}
      >
        <span className="ai-spark" aria-hidden="true">✦</span>
        {busy ? 'در حال تحلیل هوشمند…' : label}
      </button>
      {busy && (
        <div className="ai-skel" aria-hidden="true">
          <span style={{ width: '92%' }} />
          <span style={{ width: '78%' }} />
          <span style={{ width: '60%' }} />
        </div>
      )}
      {err && <small className="warn" style={{ display: 'block', marginTop: 6 }}>{err}</small>}
      {out && (
        <div className="aiout slidein">
          <div className="row between" style={{ marginBottom: 6 }}>
            <b>{title || 'تحلیل هوشمند ماه'}</b>
            <div className="row" style={{ gap: 4 }}>
              <button type="button" className="iconbtn" onClick={copy} title="کپی">
                {copied ? '✓' : 'کپی'}
              </button>
              <button type="button" className="iconbtn" onClick={() => setOut('')} title="بستن">
                ✕
              </button>
            </div>
          </div>
          {out
            .split('\n')
            .filter(Boolean)
            .map((l, i) => (
              <p key={i} className="aiout-line">
                {l}
              </p>
            ))}
        </div>
      )}
    </div>
  )
}
