import { useState } from 'react'
import { Card } from './ui'
import { Cover } from './art'
import { useLunar } from './store'
import { sfx, floatEmoji } from './fx'
import { fa } from './jalali'
export function CoverImg({it,kind='book',w=90,h=130}:{it:any,kind?:string,w?:number,h?:number}){
  const [bad,setBad]=useState(false)
  if(it.cover&&!bad)return <img src={it.cover} alt={it.title||'جلد'} referrerPolicy="no-referrer" width={w} height={h} style={{borderRadius:10,objectFit:'cover',flex:'none',boxShadow:'0 8px 20px rgba(0,0,0,.35)'}} onError={()=>setBad(true)} loading="lazy"/>
  return <Cover title={it.title} kind={kind} w={w} h={h}/>
}
export function Lookup({kind}:{kind:'book'|'show'}){
  const [,up]=useLunar();const [q,setQ]=useState('');const [rs,setRs]=useState<any[]>([]);const [msg,setMsg]=useState('')
  const go=async()=>{if(!q.trim())return;setMsg('در حال جست‌وجو…');setRs([])
    try{
      if(kind==='book'){const r=await fetch('https://openlibrary.org/search.json?limit=8&fields=title,author_name,number_of_pages_median,cover_i,first_publish_year&q='+encodeURIComponent(q.trim()));const j=await r.json()
        setRs((j.docs||[]).map((d:any)=>({title:d.title,sub:(d.author_name||[])[0]||'',pages:d.number_of_pages_median||0,year:d.first_publish_year,cover:d.cover_i?`https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`:''})))}
      else{const r=await fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q.trim()));const j=await r.json()
        setRs(j.slice(0,8).map((x:any)=>({id:x.show.id,title:x.show.name,sub:(x.show.genres||[]).join('، '),year:(x.show.premiered||'').slice(0,4),cover:(x.show.image?.medium||'').replace('http://','https://')})))}
      setMsg('')
    }catch{setMsg('اتصال برقرار نشد (این بخش اینترنت می‌خواهد).')}}
  const add=async(it:any,e:any)=>{
    if(kind==='book')up(d=>{d.books.push({id:Date.now(),title:it.title,author:it.sub,pages:it.pages||0,page:0,status:'want',fav:false,cover:it.cover})})
    else{let eps=1;try{const r=await fetch(`https://api.tvmaze.com/shows/${it.id}/episodes`);const j=await r.json();eps=Array.isArray(j)?j.length||1:1}catch{}
      up(d=>{d.shows.push({id:Date.now(),title:it.title,genre:it.sub,eps,seen:0,cover:it.cover})})}
    sfx.done();floatEmoji(e.clientX,e.clientY,kind==='book'?'📚':'🎬',4)}
  return <Card title={kind==='book'?'🔎 جست‌وجوی آنلاین کتاب':'🔎 جست‌وجوی آنلاین فیلم و سریال'}>
    <div className="row"><input className="inp" placeholder={kind==='book'?'نام کتاب یا نویسنده (ترجیحاً انگلیسی)':'نام سریال (انگلیسی بهتر جواب می‌دهد)'} value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&go()}/><button className="btn" onClick={go}>🔍</button></div>
    {msg&&<small>{msg}</small>}
    {rs.map((it,i)=><div key={i} className="item"><CoverImg it={it} kind={kind} w={44} h={62}/><div className="grow"><b>{it.title}</b><small>{it.sub}{it.year?' · '+fa(it.year):''}{it.pages?' · '+fa(it.pages)+' صفحه':''}</small></div><button className="btn sm" onClick={e=>add(it,e)}>＋</button></div>)}
    <small>منبع: {kind==='book'?'Open Library':'TVMaze'}. با افزودن، مشخصات و جلد ذخیره می‌شود.</small></Card>
}
