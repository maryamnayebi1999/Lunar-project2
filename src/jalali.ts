const GDM=[0,31,59,90,120,151,181,212,243,273,304,334]
export function g2j(gy:number,gm:number,gd:number):[number,number,number]{
  const gy2=gm>2?gy+1:gy
  let days=355666+365*gy+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)+gd+GDM[gm-1]
  let jy=-1595+33*Math.floor(days/12053); days%=12053
  jy+=4*Math.floor(days/1461); days%=1461
  if(days>365){jy+=Math.floor((days-1)/365); days=(days-1)%365}
  const jm=days<186?1+Math.floor(days/31):7+Math.floor((days-186)/30)
  const jd=1+(days<186?days%31:(days-186)%30)
  return [jy,jm,jd]
}
export function j2g(jy:number,jm:number,jd:number):[number,number,number]{
  jy+=1595
  let days=-355668+365*jy+Math.floor(jy/33)*8+Math.floor(((jy%33)+3)/4)+jd+(jm<7?(jm-1)*31:(jm-7)*30+186)
  let gy=400*Math.floor(days/146097); days%=146097
  if(days>36524){gy+=100*Math.floor(--days/36524); days%=36524; if(days>=365)days++}
  gy+=4*Math.floor(days/1461); days%=1461
  if(days>365){gy+=Math.floor((days-1)/365); days=(days-1)%365}
  let gd=days+1
  const sal=[0,31,(gy%4==0&&gy%100!=0)||gy%400==0?29:28,31,30,31,30,31,31,30,31,30,31]
  let gm=0
  for(gm=0;gm<13&&gd>sal[gm];gm++)gd-=sal[gm]
  return [gy,gm,gd]
}
export const JMONTHS=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند']
export const WDAYS=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه']
export const WSHORT=['ش','ی','د','س','چ','پ','ج']
export function jLeap(jy:number){const g=j2g(jy,12,30);const b=g2j(g[0],g[1],g[2]);return b[0]===jy&&b[1]===12&&b[2]===30}
export function jMonthLen(jy:number,jm:number){return jm<=6?31:jm<=11?30:(jLeap(jy)?30:29)}
export const pad=(n:number)=>String(n).padStart(2,'0')
export const iso=(d:Date)=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`
export const parseIso=(s:string)=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)}
export const todayIso=()=>iso(new Date())
export const addDays=(s:string,n:number)=>{const d=parseIso(s);d.setDate(d.getDate()+n);return iso(d)}
export const isoToJ=(s:string)=>{const d=parseIso(s);return g2j(d.getFullYear(),d.getMonth()+1,d.getDate())}
export const jToIso=(jy:number,jm:number,jd:number)=>{const g=j2g(jy,jm,jd);return `${g[0]}-${pad(g[1])}-${pad(g[2])}`}
export const wdIndex=(s:string)=>(parseIso(s).getDay()+1)%7
export const HOLIDAYS:Record<string,string>={'1/1':'نوروز','1/2':'نوروز','1/3':'نوروز','1/4':'نوروز','1/12':'روز جمهوری اسلامی','1/13':'سیزده‌به‌در','3/14':'رحلت امام خمینی','3/15':'قیام ۱۵ خرداد','11/22':'پیروزی انقلاب','12/29':'ملی شدن صنعت نفت'}
export const holidayOf=(s:string)=>{const j=isoToJ(s);const h=HOLIDAYS[`${j[1]}/${j[2]}`];return h||''}
export const FADIG='۰۱۲۳۴۵۶۷۸۹'
export const fa=(v:any)=>String(v??'').replace(/[0-9]/g,d=>FADIG[+d])
export const en=(v:any)=>String(v??'').replace(/[۰-۹]/g,d=>String(FADIG.indexOf(d))).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
export const fmtJ=(s:string,withWd=false)=>{const j=isoToJ(s);return (withWd?WDAYS[wdIndex(s)]+' ':'')+fa(j[2])+' '+JMONTHS[j[1]-1]+' '+fa(j[0])}
export const money=(n:number)=>fa(Math.round(n).toLocaleString('en-US'))
export function moonPhase(d=new Date()){const jd=d.getTime()/86400000+2440587.5;return(((jd-2451550.1)/29.530588853)%1+1)%1}
export const moonEmoji=(p:number)=>['🌑','🌒','🌓','🌔','🌕','🌖','🌗','🌘'][Math.round(p*8)%8]
