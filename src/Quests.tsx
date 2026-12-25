import { useLunar, gain } from './store'
import { todayIso, fa } from './jalali'
import { sfx, confetti, floatEmoji } from './fx'
export function Quests(){
  const [s,up]=useLunar();const t=todayIso()
  const q=[
    {id:'t3',t:'سه کار را انجام بده',cur:s.tasks.filter((x:any)=>x.date===t&&x.done).length,goal:3,r:6,e:'✅'},
    {id:'w6',t:'۶ لیوان آب بنوش',cur:s.water[t]||0,goal:6,r:5,e:'💧'},
    {id:'j1',t:'ژورنال امروز را بنویس',cur:(s.journal[t]&&(s.journal[t].text||s.journal[t].grat||s.journal[t].mem))?1:0,goal:1,r:5,e:'📓'},
    {id:'f25',t:'۲۵ دقیقه تمرکز',cur:s.focus.filter((f:any)=>f.date===t).reduce((a:number,f:any)=>a+f.min,0),goal:25,r:8,e:'⏳'},
  ]
  const claimed=(id:string)=>s.claimed?.[t+id]
  return <div>{q.map(x=>{const ok=x.cur>=x.goal,c=claimed(x.id)
    return <div className="item" key={x.id}><span style={{fontSize:24}}>{x.e}</span><div className="grow"><b>{x.t}</b><div className="meter thin"><i style={{width:Math.min(100,x.cur/x.goal*100)+'%'}}/></div><small>{fa(Math.min(x.cur,x.goal))}/{fa(x.goal)}</small></div>
      {c?<small>✓ گرفته شد</small>:<button className="btn sm" disabled={!ok} style={{opacity:ok?1:.4}} onClick={e=>{up(d=>{d.claimed=d.claimed||{};d.claimed[t+x.id]=1});sfx.up();floatEmoji(e.clientX,e.clientY,'🪙',5);if(gain(10,x.r))confetti()}}>🪙 {fa(x.r)}</button>}</div>})}</div>
}
