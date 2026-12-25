import { useState, useEffect } from 'react'
import { useLunar, gain } from './store'
import { Card, Empty, Chips } from './ui'
import { fa, en, JMONTHS, isoToJ, jToIso, j2g, jMonthLen, todayIso, parseIso, fmtJ, money, pad, addDays } from './jalali'
import { sfx, confetti, burst, floatEmoji } from './fx'
import { Ring, Bars } from './art'
export const EV_TYPES:any={birthday:['🎂','تولد'],anniv:['💍','سالگرد'],occasion:['🎉','مناسبت'],other:['⭐','دیگر']}
export function eventsOn(s:any,date:string){
  const j=isoToJ(date),ml=jMonthLen(j[0],j[1])
  return (s.events||[]).filter((e:any)=>e.jm===j[1]&&(e.yearly||e.jy===j[0])&&(e.jd===j[2]||(e.jd>ml&&j[2]===ml)))
}
export function nextOcc(e:any,from=todayIso()){
  const fj=isoToJ(from);const mk=(y:number)=>jToIso(y,e.jm,Math.min(e.jd,jMonthLen(y,e.jm)))
  let y=e.yearly?fj[0]:(e.jy||fj[0]);let iso=mk(y);if(e.yearly&&iso<from){y++;iso=mk(y)}
  const days=Math.round((parseIso(iso).getTime()-parseIso(from).getTime())/864e5)
  return{iso,days,year:y}
}
export const upcoming=(s:any,n=3,within=60)=>(s.events||[]).map((e:any)=>({e,...nextOcc(e)})).filter((x:any)=>x.days>=0&&x.days<=within).sort((a:any,b:any)=>a.days-b.days).slice(0,n)
export const evLabel=(x:any)=>{const age=x.e.type==='birthday'&&x.e.jy?x.year-x.e.jy:0;return `${EV_TYPES[x.e.type][0]} ${x.e.title}${age>0?' ('+fa(age)+' ساله)':''}`}
export function EventList({date}:{date:string}){
  const [s]=useLunar();const l=eventsOn(s,date);if(!l.length)return null
  return <div>{l.map((e:any)=><p key={e.id} className="gold">{EV_TYPES[e.type][0]} {e.title}{e.type==='birthday'&&e.jy?` (${fa(isoToJ(date)[0]-e.jy)} ساله)`:''}</p>)}</div>
}
export const dueMessages=(s:any)=>(s.events||[]).map((e:any)=>({e,...nextOcc(e)})).filter((x:any)=>x.days===0||(x.days>0&&x.e.remind&&x.days<=x.e.remind)).map((x:any)=>x.days===0?'🎉 امروز: '+evLabel(x):`⏰ ${fa(x.days)} روز تا ${evLabel(x)}`)
const SIGNS=['حمل','ثور','جوزا','سرطان','اسد','سنبله','میزان','عقرب','قوس','جدی','دلو','حوت']
const GREET:any={birthday:['{n} عزیز، تولدت مبارک! 🎂 امیدوارم سالی پر از آرامش، عشق و اتفاق‌های خوب پیش رو داشته باشی.','تولدت پر از شادی و شیرینی باد {n} جان! 🌙✨ دوستت دارم.','امروز روز توست {n}! 🎉 هر چه آرزو داری امسال برایت تعبیر شود.','{n} نازنین، سالروز تولدت خجسته! 💜 ممنونم که هستی.'],anniv:['سالگردمان مبارک 💍 ممنون برای همهٔ لحظه‌های قشنگ.','چه سال‌های خوبی کنار هم بودیم 🌹 سالگرد پرمهر!'],occasion:['این مناسبت خجسته باشد 🎉'],other:['روزت خوش 🌙']}
const nameOf=(t:string)=>t.replace(/^(تولد|سالگرد)\s*/,'').trim()||t
const COL:any={birthday:'#ff9ad5',anniv:'#ffd978',occasion:'#7fd6ff',other:'#b690ff'}
const ics=(s:any)=>{
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LUNAR//FA//EN','CALSCALE:GREGORIAN']
  for(const e of (s.events||[])){const yrs=e.yearly?[0,1,2,3,4,5]:[0];const n0=nextOcc(e)
    for(const k of yrs){let iso=n0.iso;if(k>0){const y=n0.year+k;iso=jToIso(y,e.jm,Math.min(e.jd,jMonthLen(y,e.jm)))}
      const d=iso.replace(/-/g,'');const nx=addDays(iso,1).replace(/-/g,'')
      L.push('BEGIN:VEVENT',`UID:lunar-${e.id}-${k}@lunar`,`DTSTAMP:${todayIso().replace(/-/g,'')}T000000Z`,`DTSTART;VALUE=DATE:${d}`,`DTEND;VALUE=DATE:${nx}`,`SUMMARY:${EV_TYPES[e.type][0]} ${String(e.title).replace(/[,;\n]/g,' ')}`,'END:VEVENT')}}
  L.push('END:VCALENDAR');return L.join('\r\n')
}
function Detail({id,onClose}:{id:number,onClose:()=>void}){
  const [s,up]=useLunar();const e=(s.events||[]).find((x:any)=>x.id===id);const [tab,setTab]=useState('info');const [g,setG]=useState({t:'',p:''});const [gi,setGi]=useState(0);const [msg,setMsg]=useState('')
  if(!e)return null
  const mod=(fn:(k:any)=>void)=>up(d=>{fn(d.events.find((k:any)=>k.id===id))})
  const nx=nextOcc(e);const c=COL[e.type]
  const gifts=e.gifts||[];const total=gifts.reduce((a:number,x:any)=>a+(+x.p||0),0),bought=gifts.filter((x:any)=>x.done).reduce((a:number,x:any)=>a+(+x.p||0),0)
  let life:any=null
  if(e.jy){const g0=j2g(e.jy,e.jm,e.jd);const b=new Date(g0[0],g0[1]-1,g0[2],12);const days=Math.floor((Date.now()-b.getTime())/864e5);const tgt=Math.ceil((days+1)/1000)*1000;const when=new Date(b.getTime()+tgt*864e5);life={days,tgt,when:`${when.getFullYear()}-${pad(when.getMonth()+1)}-${pad(when.getDate())}`,age:nx.year-e.jy-(nx.days===0?0:1)}}
  const tpl=GREET[e.type]||GREET.other;const text=tpl[gi%tpl.length].replace('{n}',nameOf(e.title))
  return <div className="sheet" onClick={onClose}><div className="sheetin glassy evdetail" style={{['--c' as any]:c}} onClick={ev=>ev.stopPropagation()}>
    <div className="row between"><div className="row"><span className="evemoji">{EV_TYPES[e.type][0]}</span><div><b style={{fontSize:18}}>{e.title}</b><small style={{display:'block'}}>{fmtJ(nx.iso)} · {nx.days===0?'امروز':fa(nx.days)+' روز مانده'}</small></div></div><button className="x" onClick={onClose}>✕</button></div>
    <Chips opts={[['info','اطلاعات'],['gift','🎁 هدیه'],['msg','💌 پیام'],['edit','✎ ویرایش']]} val={tab} on={setTab}/>
    {tab==='info'&&<div className="slidein">
      <div className="grid2"><div className="card"><small>برج / ماه</small><h3>{SIGNS[e.jm-1]} · {JMONTHS[e.jm-1]}</h3></div>
        {life&&<div className="card"><small>{e.type==='birthday'?'سن بعدی':'سال بعدی'}</small><h3>{fa(life.age+1)}</h3></div>}</div>
      {life&&<div className="card"><small>روزهای گذشته</small><h3>{fa(life.days.toLocaleString('en-US'))} روز</h3><small>روز {fa(life.tgt.toLocaleString('en-US'))} در {fmtJ(life.when)} است ✨</small></div>}
      <div className="card"><small>یادآور پیش از مناسبت</small><Chips opts={[[0,'بی‌صدا'],[1,'۱ روز'],[3,'۳ روز'],[7,'۷ روز'],[14,'۱۴ روز']]} val={e.remind||0} on={(v:number)=>mod(k=>{k.remind=v})}/><small>در صفحه‌ی خانه و هنگام باز کردن برنامه یادآوری می‌شود.</small></div>
      <textarea className="inp" rows={3} placeholder="یادداشت (علایق، شماره، نکتهٔ مهم…)" value={e.note||''} onChange={ev=>mod(k=>{k.note=ev.target.value})}/></div>}
    {tab==='gift'&&<div className="slidein">
      <div className="meter"><i style={{width:total?bought/total*100+'%':'0%'}}/></div><small>خریداری‌شده {money(bought)} از {money(total)} تومان</small>
      {gifts.map((x:any,i:number)=><div key={x.id} className={'item'+(x.done?' done':'')}><button className="tick" onClick={ev=>{mod(k=>{k.gifts[i].done=!k.gifts[i].done});sfx.done();if(!x.done){floatEmoji(ev.clientX,ev.clientY,'🎁',4)}}}>{x.done?'✓':''}</button><div className="grow"><b>{x.t}</b>{+x.p>0&&<small>{money(+x.p)} تومان</small>}</div><button className="x" onClick={()=>mod(k=>{k.gifts.splice(i,1)})}>✕</button></div>)}
      <div className="row"><input className="inp" style={{flex:2}} placeholder="ایدهٔ هدیه" value={g.t} onChange={ev=>setG({...g,t:ev.target.value})}/><input className="inp" style={{flex:1}} inputMode="numeric" placeholder="قیمت" value={g.p} onChange={ev=>setG({...g,p:ev.target.value})}/>
      <button className="btn sm" onClick={()=>{if(!g.t.trim())return;mod(k=>{k.gifts=k.gifts||[];k.gifts.push({id:Date.now(),t:g.t.trim(),p:+en(g.p).replace(/,/g,'')||0,done:false})});setG({t:'',p:''});sfx.tap()}}>+</button></div>
      {gifts.length>0&&<button className="btn sm ghost" onClick={()=>up(d=>{gifts.filter((x:any)=>!x.done).forEach((x:any)=>d.shop.push({id:Date.now()+Math.random(),t:'🎁 '+x.t,done:false}))})}>افزودن باقی‌مانده‌ها به لیست خرید</button>}</div>}
    {tab==='msg'&&<div className="slidein"><div className="card msgbox"><p>{text}</p></div>
      <div className="row"><button className="btn ghost" onClick={()=>{setGi(gi+1);sfx.tap()}}>🔀 پیام دیگر</button>
      <button className="btn" onClick={async()=>{try{await navigator.clipboard.writeText(text);setMsg('کپی شد ✓')}catch{setMsg('کپی نشد')}}}>📋 کپی</button>
      {typeof navigator!=='undefined'&&(navigator as any).share&&<button className="btn ghost" onClick={()=>(navigator as any).share({text}).catch(()=>{})}>↗ ارسال</button>}</div>{msg&&<small>{msg}</small>}</div>}
    {tab==='edit'&&<div className="slidein"><input className="inp" value={e.title} onChange={ev=>mod(k=>{k.title=ev.target.value})}/>
      <Chips opts={Object.entries(EV_TYPES).map(([k,v]:any)=>[k,v[0]+' '+v[1]])} val={e.type} on={(v:string)=>mod(k=>{k.type=v})}/>
      <div className="row"><select className="inp" style={{flex:1}} value={e.jd} onChange={ev=>mod(k=>{k.jd=+ev.target.value})}>{Array.from({length:31},(_,i)=><option key={i} value={i+1}>{fa(i+1)}</option>)}</select>
      <select className="inp" style={{flex:2}} value={e.jm} onChange={ev=>mod(k=>{k.jm=+ev.target.value})}>{JMONTHS.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select>
      <input className="inp" style={{flex:2}} inputMode="numeric" placeholder="سال" value={e.jy?fa(e.jy):''} onChange={ev=>mod(k=>{k.jy=+en(ev.target.value)||0})}/></div>
      <label className="row"><input type="checkbox" checked={!!e.yearly} onChange={ev=>mod(k=>{k.yearly=ev.target.checked})}/> هر سال تکرار شود</label>
      <button className="btn ghost" onClick={()=>{up(d=>{d.events=d.events.filter((k:any)=>k.id!==id)});onClose()}}>🗑 حذف مناسبت</button></div>}
  </div></div>
}
export function Events(){
  const [s,up]=useLunar();const j=isoToJ(todayIso());const [sel,setSel]=useState(0);const [flt,setFlt]=useState('all');const [q,setQ]=useState('')
  const [f,setF]=useState<any>({title:'',type:'birthday',jm:j[1],jd:j[2],jy:'',yearly:true})
  const add=(e:any)=>{if(!f.title.trim())return;up(d=>{d.events=d.events||[];d.events.push({id:Date.now(),title:f.title.trim(),type:f.type,jm:+f.jm,jd:+f.jd,jy:+en(f.jy)||0,yearly:f.yearly,remind:f.type==='birthday'?3:0,gifts:[],note:''})});setF({...f,title:'',jy:''});sfx.up();floatEmoji(e.clientX,e.clientY,EV_TYPES[f.type][0],6);burst(e.clientX,e.clientY,COL[f.type],20);gain(2)}
  const all=(s.events||[]).map((e:any)=>({e,...nextOcc(e)})).sort((a:any,b:any)=>(a.days<0?9999:a.days)-(b.days<0?9999:b.days))
  const list=all.filter((x:any)=>(flt==='all'||x.e.type===flt)&&(!q.trim()||x.e.title.includes(q.trim())))
  const next=all.find((x:any)=>x.days>=0)
  const hasToday=all.some((x:any)=>x.days===0)
  const perMonth=Array.from({length:12},(_,i)=>(s.events||[]).filter((e:any)=>e.jm===i+1).length)
  const dl=()=>{const b=new Blob([ics(s)],{type:'text/calendar'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='lunar-events.ics';document.body.appendChild(a);a.click();a.remove();sfx.done()}
  useEffect(()=>{if(hasToday){sfx.up();setTimeout(confetti,350)}},[hasToday])
  return <>
    {sel>0&&<Detail id={sel} onClose={()=>setSel(0)}/>}
    {next&&<div className={'evhero'+(next.days===0?' today':'')} style={{['--c' as any]:COL[next.e.type]}} onClick={()=>setSel(next.e.id)}>
      {[...Array(8)].map((_,i)=><i key={i} className="evsp" style={{left:(i*13+6)%96+'%',animationDelay:i*.35+'s'}}/>)}
      <div className="evbig">{EV_TYPES[next.e.type][0]}</div>
      <div className="grow"><small>{next.days===0?'امروز است!':'مناسبت بعدی'}</small><h3>{evLabel(next)}</h3><small>{fmtJ(next.iso)} · برای جزئیات لمس کن</small></div>
      <div className="evcount"><Ring v={next.days===0?1:1-Math.min(365,next.days)/365} size={84} color={COL[next.e.type]} label={next.days===0?'🎉':fa(next.days)}/><small>{next.days===0?'':'روز مانده'}</small></div></div>}
    {(s.events||[]).length>0&&<Card title="سال من" right={<button className="btn sm ghost" onClick={dl}>⬇ تقویم (ICS)</button>}><Bars data={perMonth} labels={JMONTHS.map((_,i)=>fa(i+1))} color="#ff9ad5" h={50}/><small>تعداد مناسبت‌ها در هر ماه جلالی</small></Card>}
    <Card title="مناسبت تازه">
      <input className="inp" placeholder="نام (مثلاً تولد مریم)" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
      <div className="evtypes">{Object.entries(EV_TYPES).map(([k,v]:any)=><button key={k} className={'evtype'+(f.type===k?' on':'')} style={{['--c' as any]:COL[k]}} onClick={()=>{setF({...f,type:k});sfx.tap()}}><span>{v[0]}</span><small>{v[1]}</small></button>)}</div>
      <div className="row"><select className="inp" style={{flex:1}} value={f.jd} onChange={e=>setF({...f,jd:e.target.value})}>{Array.from({length:31},(_,i)=><option key={i} value={i+1}>{fa(i+1)}</option>)}</select>
      <select className="inp" style={{flex:2}} value={f.jm} onChange={e=>setF({...f,jm:e.target.value})}>{JMONTHS.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select>
      <input className="inp" style={{flex:2}} inputMode="numeric" placeholder={f.type==='birthday'?'سال تولد (اختیاری)':'سال (اختیاری)'} value={f.jy} onChange={e=>setF({...f,jy:e.target.value})}/></div>
      <label className="row"><input type="checkbox" checked={f.yearly} onChange={e=>setF({...f,yearly:e.target.checked})}/> هر سال تکرار شود</label>
      <button className="btn" onClick={add}>＋ افزودن</button></Card>
    <div className="row between"><h4 className="sec">مناسبت‌های من</h4></div>
    <input className="inp" placeholder="جست‌وجوی مناسبت…" value={q} onChange={e=>setQ(e.target.value)}/>
    <Chips opts={[['all','همه'],...Object.entries(EV_TYPES).map(([k,v]:any)=>[k,v[0]+' '+v[1]])]} val={flt} on={setFlt}/>
    {list.length===0&&<Empty t="موردی پیدا نشد."/>}
    {list.map((x:any,i:number)=>{const g=x.e.gifts||[];return <div key={x.e.id} className={'evcard'+(x.days===0?' today':'')+(x.days>=0&&x.days<=7?' soon':'')} style={{['--c' as any]:COL[x.e.type],animationDelay:i*60+'ms'}}
      onClick={ev=>{floatEmoji(ev.clientX,ev.clientY,EV_TYPES[x.e.type][0],3);burst(ev.clientX,ev.clientY,COL[x.e.type]);sfx.tap();setSel(x.e.id)}}>
      <div className="evemoji">{EV_TYPES[x.e.type][0]}</div>
      <div className="grow"><b>{evLabel(x)}</b><small>{fmtJ(x.iso)}{x.e.yearly?' · هر سال':''}{g.length?` · 🎁 ${fa(g.filter((q:any)=>q.done).length)}/${fa(g.length)}`:''}{x.e.remind?` · ⏰ ${fa(x.e.remind)}`:''}</small></div>
      <div className="evdays"><Ring v={x.days===0?1:x.days<0?0:1-Math.min(365,x.days)/365} size={54} color={COL[x.e.type]} label={x.days===0?'🎉':x.days<0?'—':fa(x.days)}/></div></div>})}
  </>
}
