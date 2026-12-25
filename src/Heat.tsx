import { useLunar } from './store'
import { todayIso, addDays, fa, wdIndex } from './jalali'
export function Heat({days=35}:{days?:number}){
  const [s]=useLunar();const t=todayIso()
  const list=Array.from({length:days},(_,i)=>addDays(t,i-days+1))
  const act=(d:string)=>s.tasks.filter((x:any)=>x.date===d&&x.done).length+s.habits.filter((h:any)=>h.log[d]).length+s.focus.filter((f:any)=>f.date===d).length+(s.journal[d]?1:0)
  const pad=wdIndex(list[0]);const total=list.reduce((a,d)=>a+(act(d)>0?1:0),0)
  return <div><div className="heat">{Array(pad).fill(0).map((_,i)=><i key={'p'+i} className="hz"/>)}{list.map((d,i)=>{const a=act(d);return <i key={d} title={d} className={'hc l'+(a===0?0:a<3?1:a<6?2:3)+(d===t?' now':'')} style={{animationDelay:i*18+'ms'}}/>})}</div>
    <small>{fa(total)} روز فعال از {fa(days)} روز اخیر</small></div>
}
