import { useState } from 'react'
import { useLunar, resetAll } from './store'
const enc=new TextEncoder()
export async function hashPin(pin:string,salt:string){const b=await crypto.subtle.digest('SHA-256',enc.encode(salt+':'+pin));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}
export function Lock({onUnlock}:{onUnlock:()=>void}){
  const [s]=useLunar();const [pin,setPin]=useState('');const [err,setErr]=useState(false)
  const press=async(d:string)=>{if(pin.length>=6)return;const n=pin+d;setPin(n);setErr(false)
    if(s.lock&&n.length>=s.lock.len){const h=await hashPin(n,s.lock.salt);if(h===s.lock.hash)onUnlock();else{setErr(true);setTimeout(()=>setPin(''),350)}}}
  return <div className="lockscreen"><div style={{fontSize:56}}>🌙</div><h3>LUNAR قفل است</h3>
    <div className={'pins'+(err?' shake':'')}>{Array.from({length:s.lock?.len||4}).map((_,i)=><i key={i} className={i<pin.length?'on':''}/>)}</div>
    <div className="pad">{['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k,i)=>k?<button key={i} onClick={()=>k==='⌫'?setPin(pin.slice(0,-1)):press(k)}>{k==='⌫'?k:String.fromCharCode(0x6F0+ +k)}</button>:<span key={i}/>)}</div>
    <button className="x" onClick={()=>{if(confirm('رمز را فراموش کرده‌ای؟ تنها راه، پاک کردن همهٔ داده‌های این دستگاه است (مگر پشتیبان داشته باشی). ادامه؟'))resetAll()}}>رمز را فراموش کرده‌ام</button></div>
}
