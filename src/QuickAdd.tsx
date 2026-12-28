import { useState } from 'react'
import { useLunar, gain } from './store'
import { parseAssistant } from './parse'
import { normalizeFinCats, parseFinWithCats } from './financeHelpers'
import { aiAssistant } from './ai'
import { todayIso, fa, money } from './jalali'
import { sfx, floatEmoji } from './fx'

const SAMPLES = [
  'فردا ساعت ۱۰ مرور مقاله ۴۵ دقیقه مهم',
  '۲ لیوان آب',
  '۵۰ هزار قهوه',
  'خرید شیر و نان',
  'عادت مطالعه شبانه',
]

export function QuickAdd({ onClose }: { onClose: () => void }) {
  const [s, up] = useLunar()
  const [t, setT] = useState('')
  const [aiRes, setAiRes] = useState<any>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  let r: any = aiRes
  if (!r && t.trim()) {
    r = parseAssistant(t, s)
    if (!r.apply && r.text.startsWith('هنوز')) {
      const f = /خرج|هزینه|درآمد|تومان|تومن|میلیون|هزار|حقوق|واریز/.test(t)
        ? parseFinWithCats(t, normalizeFinCats(s.finCats))
        : null
      r = f
        ? {
            kind: f.type === 'in' ? 'درآمد' : 'هزینه',
            meta: [f.cat, `${money(f.amount)} تومان`],
            text: `${f.type === 'in' ? 'درآمد' : 'هزینه'} «${f.note}» ثبت شود؟`,
            apply: (d: any) => {
              d.fin.unshift({ id: Date.now(), date: todayIso(), ...f })
            },
          }
        : {
            kind: 'یادداشت',
            meta: ['ذخیره سریع'],
            text: 'به‌عنوان یادداشت سریع ذخیره شود؟',
            isFallback: true,
            apply: (d: any) => {
              d.notes.unshift({ id: Date.now(), text: t.trim(), date: todayIso(), pin: false })
            },
          }
    }
  }

  const ok = (e: any) => {
    if (!r?.apply) return
    up(d => r.apply(d))
    gain(2)
    sfx.done()
    floatEmoji(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, '✨', 4)
    onClose()
  }

  const askSmart = async () => {
    if (!t.trim()) return
    setBusy(true)
    setErr('')
    try {
      const o = await aiAssistant(t, s)
      setAiRes({ kind: 'پیشنهاد ماه', meta: o.actions.length ? [`${fa(o.actions.length)} اقدام`] : [], text: o.reply, apply: o.apply })
      sfx.tap()
    } catch (e: any) {
      setErr(e?.message || 'خطا در تحلیل هوشمند')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sheet" onClick={onClose}>
      <div className="sheetin glassy" onClick={e => e.stopPropagation()}>
        <div className="sheet-grab" aria-hidden="true" />
        <div className="row between" style={{ marginBottom: 8 }}>
          <h3>افزودن هوشمند</h3>
          <button type="button" className="x" onClick={onClose} aria-label="بستن">✕</button>
        </div>
        <input
          className="inp"
          autoFocus
          placeholder="یک جمله بنویس… (کار، هزینه، آب، خرید، عادت، هدف یا یادداشت)"
          value={t}
          onChange={e => {
            setT(e.target.value)
            setAiRes(null)
            setErr('')
          }}
          onKeyDown={e => e.key === 'Enter' && r?.apply && ok(e)}
        />
        {!t.trim() && (
          <div className="sample-row">
            {SAMPLES.map(x => (
              <button key={x} type="button" className="sample-btn" onClick={() => setT(x)}>
                {x}
              </button>
            ))}
          </div>
        )}
        {r && (
          <div className="card slidein" style={{ marginTop: 12 }}>
            {r.kind && (
              <div className="meta-line">
                <b className="gold">{r.kind}</b>
                {r.meta?.map((m: string, i: number) => (
                  <span key={i}>
                    <span className="sep">·</span>
                    <span>{m}</span>
                  </span>
                ))}
              </div>
            )}
            {r.text.split('\n').map((l: string, i: number) => (
              <p key={i} style={{ margin: '4px 0' }}>{l}</p>
            ))}
            {err && <small className="warn" style={{ display: 'block', margin: '4px 0' }}>{err}</small>}
            <div className="row" style={{ marginTop: 10 }}>
              {r.apply && (
                <button type="button" className="btn" onClick={ok}>
                  تأیید و ثبت
                </button>
              )}
              {r.isFallback && (
                <button type="button" className="btn aibtn" disabled={busy} onClick={askSmart}>
                  {busy ? 'در حال تحلیل…' : '✦ درک هوشمند با ماه'}
                </button>
              )}
              <button type="button" className="btn ghost" onClick={() => { setT(''); setAiRes(null); setErr('') }}>
                پاک
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
