import { useEffect, useState } from 'react'
import { useLunar } from './store'
import { fa, todayIso, addDays, fmtJ, moonPhase, moonEmoji, WSHORT, wdIndex, parseIso } from './jalali'
import { Bars, Ring } from './art'
import { timeOfDay } from './Room'
import { upcoming, evLabel } from './Events'
import { useMusic, toggleMusic, TRACKS } from './music'
import {
  WaterGlassWidget,
  SleepArcWidget,
  LifeBalanceWidget,
  YearBoardWidget,
} from './AestheticWidgets'
const CITIES:any={tehran:['تهران',35.69,51.39],isfahan:['اصفهان',32.65,51.67],shiraz:['شیراز',29.59,52.58],mashhad:['مشهد',36.3,59.6],tabriz:['تبریز',38.08,46.29],rasht:['رشت',37.28,49.58],ahvaz:['اهواز',31.32,48.67],yazd:['یزد',31.89,54.37]}
const QUOTES=['امروز به خودت مهربان باش.','قدم‌های کوچک هم قدم‌اند.','استراحت هم بخشی از کار است.','نیازی نیست همه‌چیز امروز تمام شود.','تو از چیزی که فکر می‌کنی جلوتری.','نفس عمیق؛ آرام؛ ادامه.','ماه هم هر شب کامل نیست و همچنان زیباست.']
const wDesc=(c:number)=>c===0?'صاف ☀️':c<4?'نیمه‌ابری ⛅':c<50?'مه‌آلود 🌫️':c<70?'بارانی 🌧️':c<80?'برفی ❄️':'بارانی 🌦️'
const wTip=(t:number,c:number)=>c>=51&&c<80?'چتر یادت نرود ☂️':t<5?'لباس گرم بپوش 🧣':t>32?'آب بیشتر بنوش 💧':'هوا برای یک قدم‌زدن خوب است 🌿'
function Weather(){
  const [s,up]=useLunar();const [w,setW]=useState<any>(null);const c=CITIES[s.city]||CITIES.tehran
  useEffect(()=>{let ok=true;setW(null);fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c[1]}&longitude=${c[2]}&current=temperature_2m,weather_code&daily=sunrise,sunset,precipitation_probability_max&timezone=auto`).then(r=>r.json()).then(j=>{if(ok)setW({...j.current,sr:(j.daily?.sunrise?.[0]||'').slice(11),ss:(j.daily?.sunset?.[0]||'').slice(11),rain:j.daily?.precipitation_probability_max?.[0]})}).catch(()=>{if(ok)setW('err')});return()=>{ok=false}},[s.city])
  return <><select className="inp sm" value={s.city} onChange={e=>up(d=>{d.city=e.target.value})}>{Object.entries(CITIES).map(([k,v]:any)=><option key={k} value={k}>{v[0]}</option>)}</select>
    {w==='err'?<small>آفلاین</small>:w?<><h3>{fa(Math.round(w.temperature_2m))}°</h3><small>{wDesc(w.weather_code)}</small><small>{wTip(w.temperature_2m,w.weather_code)}</small>{w.sr&&<small>🌅 {fa(w.sr)} · 🌇 {fa(w.ss)}{w.rain!=null?' · ☔ '+fa(w.rain)+'٪':''}</small>}</>:<small>…</small>}</>
}


export function Widget({id}:{id:string}){
  const [s,up]=useLunar();const t=todayIso();const music=useMusic()
  const [now,setNow]=useState(new Date());useEffect(()=>{const i=setInterval(()=>setNow(new Date()),30000);return()=>clearInterval(i)},[])
  const todayT=s.tasks.filter((x:any)=>x.date===t),doneT=todayT.filter((x:any)=>x.done).length
  const days=Array.from({length:7},(_,i)=>addDays(t,i-6))
  const foc=s.focus.filter((f:any)=>f.date===t).reduce((a:number,f:any)=>a+f.min,0)
  const hab=s.habits.filter((h:any)=>h.log[t]).length
  const reading=s.books.find((b:any)=>b.status==='reading')
  const mon=s.fin.filter((x:any)=>x.date.slice(0,7)===t.slice(0,7))
  const days2=s.countdown.date?Math.ceil((parseIso(s.countdown.date).getTime()-Date.now())/864e5):null
  const tod=timeOfDay(now.getHours())
  switch(id){
    case 'sky':return <div className={'sky '+tod}><div className="skyin"><b className="clock">{fa(now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}</b><small>{fmtJ(t,true)}</small></div>
      <div className="skymoon">{moonEmoji(moonPhase(now))}</div>{[...Array(10)].map((_,i)=><i key={i} className="st" style={{left:(i*37)%100+'%',top:(i*23)%70+'%',animationDelay:i*.4+'s'}}/>)}<i className="meteor"/><i className="cloud"/></div>
    case 'weather':return <Weather/>
    case 'today':return <><small>کارهای امروز</small><h3>{fa(doneT)}/{fa(todayT.length)}</h3><Ring v={todayT.length?doneT/todayT.length:0} size={54}/></>
    case 'water':return <><small>آب</small><h3>💧 {fa(s.water[t]||0)}/{fa(8)}</h3><button className="btn sm" onClick={()=>up(d=>{d.water[t]=(d.water[t]||0)+1})}>+</button></>
    case 'waterCup':return <WaterGlassWidget />
    case 'sleepArc':return <SleepArcWidget />
    case 'balance':return <LifeBalanceWidget />
    case 'yearBoard':return <YearBoardWidget />
    case 'mood':return <><small>حال امروز</small><h3>{['—','😞','😕','😐','🙂','🤩'][s.health[t]?.mood||0]}</h3></>
    case 'focus':return <><small>تمرکز</small><h3>{fa(foc)} دقیقه</h3></>
    case 'habits':return <><small>عادت‌ها</small><h3>{fa(hab)}/{fa(s.habits.length)}</h3></>
    case 'week':return <><small>کارهای انجام‌شدهٔ هفته</small><Bars h={50} data={days.map(d=>s.tasks.filter((x:any)=>x.date===d&&x.done).length)} labels={days.map(d=>WSHORT[wdIndex(d)])}/></>
    case 'book':return <><small>کتاب جاری</small><b>{reading?reading.title:'—'}</b>{reading?.pages>0&&<small>{fa(Math.round(reading.page/reading.pages*100))}٪</small>}</>
    case 'fin':return <><small>هزینهٔ این ماه</small><h3>{fa(Math.round(mon.filter((x:any)=>x.type==='out').reduce((a:number,x:any)=>a+x.amount,0)/1000).toLocaleString('en-US'))} هزار</h3></>
    case 'count':return <><small>{s.countdown.title||'شمارش معکوس'}</small><h3>{days2===null?'—':fa(days2)+' روز'}</h3></>
    case 'quick':return <><small>یادداشت سریع</small><textarea className="inp" rows={2} value={s.quick} onChange={e=>up(d=>{d.quick=e.target.value})}/></>
    case 'events':{const u=upcoming(s,3,45);return <><small>مناسبت‌های نزدیک</small>{u.length?u.map((x:any)=><div key={x.e.id} className="row between"><span>{evLabel(x)}</span><small>{x.days===0?'امروز 🎉':fa(x.days)+' روز'}</small></div>):<small>چیزی در ۴۵ روز آینده نیست</small>}</>}
    case 'quote':return <p className="quote">✨ {QUOTES[Math.floor(Date.now()/864e5)%QUOTES.length]}</p>
    case 'player':{const cur=TRACKS.find(tr=>tr.id===music.trackId)||TRACKS[0];return <><small>موسیقی</small><b className="ell">{music.playing?`${cur.icon} ${music.name}`:'آمادهٔ پخش'}</b><button className="btn sm" onClick={()=>toggleMusic()}>{music.playing?'⏸':'▶'}</button></>}
  }
  return null
}
