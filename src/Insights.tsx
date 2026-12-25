import { useLunar } from './store'
import { Card, Empty } from './ui'
import { Bars, Sparkline } from './art'
import { AiBtn } from './AiText'
import { fa, todayIso, addDays, wdIndex, WDAYS, WSHORT, isoToJ } from './jalali'

const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0)
function pearson(x: number[], y: number[]) {
  const n = x.length
  if (n < 6) return null
  const mx = avg(x)
  const my = avg(y)
  let a = 0
  let b = 0
  let c = 0
  for (let i = 0; i < n; i++) {
    a += (x[i] - mx) * (y[i] - my)
    b += (x[i] - mx) ** 2
    c += (y[i] - my) ** 2
  }
  return b && c ? a / Math.sqrt(b * c) : null
}

export function Insights() {
  const [s] = useLunar()
  const t = todayIso()
  const days = Array.from({ length: 60 }, (_, i) => addDays(t, i - 59))
  const row = (d: string) => ({
    d,
    mood: s.health[d]?.mood || s.journal[d]?.mood || 0,
    sleep: s.health[d]?.sleep || 0,
    done: s.tasks.filter((x: any) => x.date === d && x.done).length,
    foc: s.focus.filter((f: any) => f.date === d).reduce((a: number, f: any) => a + f.min, 0),
    water: s.water[d] || 0,
  })
  const R = days.map(row)
  const byWd = (f: (r: any) => number, filter = (r: any) => true) =>
    Array.from({ length: 7 }, (_, w) => avg(R.filter(r => wdIndex(r.d) === w && filter(r)).map(f)))
  const doneWd = byWd(r => r.done)
  const moodWd = byWd(r => r.mood, r => r.mood > 0)
  const out: string[] = []
  const maxI = (a: number[]) => a.indexOf(Math.max(...a))

  if (R.some(r => r.done > 0)) {
    out.push(`بهترین روز هفته برای انجام کار «${WDAYS[maxI(doneWd)]}» است (میانگین ${fa(doneWd[maxI(doneWd)].toFixed(1))} کار).`)
  }
  if (R.filter(r => r.mood > 0).length >= 6) {
    out.push(`معمولاً «${WDAYS[maxI(moodWd)]}» حال بهتری داری.`)
  }
  const sm = R.filter(r => r.sleep > 0 && r.mood > 0)
  const rSleep = pearson(sm.map(r => r.sleep), sm.map(r => r.mood))
  if (rSleep !== null && Math.abs(rSleep) > 0.28) {
    out.push(
      rSleep > 0
        ? `همبستگی مثبت خواب و خلق دیده می‌شود (${fa(Math.round(rSleep * 100))}٪): در روزهای خواب بیشتر حالت بهتر بوده.`
        : 'رابطهٔ خطی روشنی بین مقدار خواب و خلق دیده نمی‌شود، اما کیفیت ثبت‌ها مفید است.'
    )
  }
  const wm = R.filter(r => r.water > 0 && r.mood > 0)
  const rWater = pearson(wm.map(r => r.water), wm.map(r => r.mood))
  if (rWater !== null && rWater > 0.3) {
    out.push(`روزهایی که آب بیشتری نوشیده‌ای، خلقت هم بهتر بوده (همبستگی ${fa(Math.round(rWater * 100))}٪).`)
  }
  const st = R.filter(r => r.sleep > 0)
  const hi = st.filter(r => r.sleep >= 7)
  const lo = st.filter(r => r.sleep < 7)
  if (hi.length >= 3 && lo.length >= 3) {
    out.push(
      `با خواب ۷ ساعت و بیشتر میانگین ${fa(avg(hi.map(r => r.done)).toFixed(1))} کار در روز انجام می‌دهی در برابر ${fa(avg(lo.map(r => r.done)).toFixed(1))} کار.`
    )
  }
  const fw = R.filter(r => r.foc > 0)
  if (fw.length) {
    out.push(`در ${fa(fw.length)} روز از ۶۰ روز اخیر تمرکز داشتی؛ میانگین ${fa(Math.round(avg(fw.map(r => r.foc))))} دقیقه در روزهای فعال.`)
  }
  const hrs = s.tasks.filter((x: any) => x.done && x.time).map((x: any) => +x.time.slice(0, 2))
  if (hrs.length >= 4) {
    const c: Record<number, number> = {}
    hrs.forEach((h: number) => (c[h] = (c[h] || 0) + 1))
    const best = +Object.entries(c).sort((a: any, b: any) => b[1] - a[1])[0][0]
    out.push(`بیشتر کارهایت را حوالی ساعت ${fa(best)} تمام می‌کنی.`)
  }
  if (s.best >= 3) out.push(`بهترین سری تداوم روزهایت ${fa(s.best)} روز است.`)

  const wk = R.slice(-7)
  const pw = R.slice(-14, -7)
  const a1 = wk.reduce((a, r) => a + r.done, 0)
  const a0 = pw.reduce((a, r) => a + r.done, 0)
  if (a1 + a0 > 0) {
    const delta = a1 - a0
    out.push(
      delta >= 0
        ? `این هفته ${fa(a1)} کار انجام دادی (${delta > 0 ? `+${fa(delta)} نسبت به` : 'برابر با'} هفتهٔ قبل: ${fa(a0)}).`
        : `این هفته ${fa(a1)} کار انجام دادی؛ هفتهٔ قبل ${fa(a0)}. ریتم‌ها طبیعی نوسان دارند.`
    )
  }
  const filled = R.filter(r => r.done || r.mood || r.sleep || r.foc).length

  return (
    <>
      <Card title="بینش‌های هوشمند (۶۰ روز اخیر)">
        <div className="grid2" style={{ marginBottom: 10 }}>
          <div>
            <small>روند کارهای ۲۱ روز</small>
            <Sparkline data={R.slice(-21).map(r => r.done)} color="#8dffb8" />
          </div>
          <div>
            <small>روند آب ۲۱ روز</small>
            <Sparkline data={R.slice(-21).map(r => r.water)} color="#7fd6ff" />
          </div>
        </div>
        {out.length === 0 ? (
          <Empty t="کمی داده ثبت کن (کار، خواب، خلق)؛ بعد از چند روز اینجا الگوهایت را می‌بینی." />
        ) : (
          out.map((o, i) => (
            <p key={i} className="tip" style={{ animationDelay: i * 60 + 'ms' }}>
              {o}
            </p>
          ))
        )}
        <AiBtn
          label="تفسیر و برنامهٔ بهبود هوشمند"
          build={() =>
            `این الگوهای آماری ۶۰ روز اخیر کاربر است:\n${out.join('\n') || 'داده محدود'}\nدر ۴ تا ۵ جملهٔ کوتاه و عملی تفسیر کن و دو قدم کوچک و مشخص برای هفتهٔ آینده پیشنهاد بده.`
          }
        />
        <small className="num">{fa(filled)} روز دارای داده · الگوهای آماری جهت خودشناسی، نه تشخیص پزشکی.</small>
      </Card>
      <Card title="میانگین کار انجام‌شده در هر روز هفته">
        <Bars data={doneWd.map(v => +v.toFixed(1))} labels={WSHORT} color="#8dffb8" />
      </Card>
      <Card title="میانگین خلق در هر روز هفته">
        <Bars data={moodWd.map(v => +v.toFixed(1))} labels={WSHORT} color="#ffd978" />
      </Card>
      <Card title="تمرکز ۱۴ روز اخیر (دقیقه)">
        <Bars data={R.slice(-14).map(r => r.foc)} labels={R.slice(-14).map(r => fa(isoToJ(r.d)[2]))} color="#7fd6ff" />
      </Card>
    </>
  )
}
