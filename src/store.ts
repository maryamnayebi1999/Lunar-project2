import { useSyncExternalStore } from 'react'
import { todayIso, addDays } from './jalali'
export const KEY='lunar:state'
export const VERSION=3
export type S=any
export const defaults=():S=>({v:VERSION,xp:0,coins:0,streak:0,best:0,lastDay:'',tasks:[],journal:{},notes:[],stickers:[],habits:[],health:{},water:{},goals:[],books:[],shows:[],products:[],routine:{am:['🧴 پاک‌کننده','💊 قرص','💧 سرم','🧈 کرم'],pm:['🧴 پاک‌کننده','💧 سرم','🧈 کرم','🌙 ماسک لب']},routineDone:{},skin:{},gallery:[],fin:[],budgets:{},shop:[],meals:{},meds:[],cycle:{starts:[],len:28,symptoms:{}},focus:[],pet:{name:'ماهک',fed:0},ach:[],owned:['frame0'],frame:'frame0',follows:[],yearGoal:12,quick:'',roomImg:'',hotPos:{},seen:false,ai:{preset:'openai',url:'https://api.openai.com/v1/chat/completions',key:'',model:'gpt-4o-mini'},savings:[],lock:null,events:[],claimed:{},reviews:{},objPos:{},countdown:{title:'',date:''},city:'tehran',
 settings:{blur:24,fs:15,layout:'glass',sceneMode:'lunar',theme:'purple',mode:'dark',sound:true,reduce:false,lang:'fa',shortcuts:['tasks','journal','health','moon'],widgets:[{id:'sky',on:true,wide:true},{id:'weather',on:true,wide:false},{id:'today',on:true,wide:false},{id:'water',on:true,wide:false},{id:'mood',on:true,wide:false},{id:'focus',on:true,wide:false},{id:'habits',on:true,wide:false},{id:'week',on:true,wide:true},{id:'book',on:true,wide:false},{id:'fin',on:true,wide:false},{id:'count',on:true,wide:false},{id:'quick',on:true,wide:true},{id:'quote',on:true,wide:true},{id:'events',on:true,wide:true},{id:'player',on:true,wide:false}]}})
export function migrate(o:any):S{
  const d=defaults(); if(!o||typeof o!=='object')return d
  const m:any={...d,...o,settings:{...d.settings,...(o.settings||{})}}
  for(const k of Object.keys(d)){ if(Array.isArray(d[k])&&!Array.isArray(m[k]))m[k]=d[k]; else if(d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k])&&(typeof m[k]!=='object'||Array.isArray(m[k])||m[k]===null))m[k]=d[k] }
  const ids=new Set((m.settings.widgets||[]).map((x:any)=>x.id))
  for(const w of d.settings.widgets) if(!ids.has(w.id)) m.settings.widgets.push(w)
  m.cycle={...d.cycle,...m.cycle}; m.v=VERSION; return m
}
export let storageWarn=false
export let quota=5*1024*1024
let used=0,size=0,timer:any=null
const DB='lunar-db',ST='kv'
const idb=():Promise<IDBDatabase>=>new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(ST)};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})
async function idbGet(k:string):Promise<any>{const db=await idb();return new Promise((res,rej)=>{const q=db.transaction(ST).objectStore(ST).get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
async function idbSet(k:string,v:any){const db=await idb();return new Promise<void>((res,rej)=>{const tx=db.transaction(ST,'readwrite');tx.objectStore(ST).put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}
async function refreshQuota(){try{const e=await navigator.storage.estimate();if(e.quota)quota=e.quota;used=e.usage||0;storageWarn=used/quota>0.8;subs.forEach(f=>f())}catch{}}
let state:S=defaults()
const subs=new Set<()=>void>()
export async function initStore(){
  let raw:any=null
  try{raw=await idbGet(KEY)}catch{}
  if(raw==null){try{raw=localStorage.getItem(KEY)}catch{}}
  try{state=raw?migrate(JSON.parse(raw)):defaults()}catch{try{await idbSet(KEY+':corrupt',raw)}catch{};state=defaults()}
  try{await navigator.storage?.persist?.()}catch{}
  await flush();refreshQuota()
}
async function flush(){
  const j=JSON.stringify(state);size=j.length*2
  try{await idbSet(KEY,j);try{localStorage.removeItem(KEY)}catch{};refreshQuota()}
  catch{storageWarn=true;try{localStorage.setItem(KEY,j)}catch{}}
}
function persist(){clearTimeout(timer);timer=setTimeout(flush,250)}
addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);flush()}})
export async function resetAll(){try{indexedDB.deleteDatabase(DB)}catch{};try{localStorage.removeItem(KEY)}catch{};location.reload()}
export const get=()=>state
const hist:string[]=[];let lastPush=0
export const canUndo=()=>hist.length>0
export function update(fn:(d:S)=>void){
  const now=Date.now()
  if(now-lastPush>1200){try{const j=JSON.stringify(state);if(j.length<600000){hist.push(j);if(hist.length>20)hist.shift()}}catch{}}
  lastPush=now
  const d=structuredClone(state);fn(d);state=d;persist();subs.forEach(f=>f())
}
export function undo(){const j=hist.pop();if(!j)return false;state=migrate(JSON.parse(j));persist();subs.forEach(f=>f());return true}
export function replace(s:S){state=migrate(s);persist();subs.forEach(f=>f())}
export function useLunar():[S,typeof update]{
  const s=useSyncExternalStore(f=>{subs.add(f);return()=>{subs.delete(f)}},()=>state)
  return [s,update]
}
export const usageBytes=()=>used||size
export const level=(xp:number)=>Math.floor(Math.sqrt(xp/40))+1
export const xpFor=(lv:number)=>(lv-1)*(lv-1)*40
export const TITLES=['نوآموز ماه','رهگذر ستاره','نگهبان شمع','کتابدار شب','جادوگر بنفش','پیک ماه','فرمانروای رؤیا','افسانهٔ آسمان']
export const titleOf=(lv:number)=>TITLES[Math.min(TITLES.length-1,Math.floor((lv-1)/3))]
export const frameFor=(lv:number)=>lv>=10?'rainbow':lv>=6?'gold':lv>=3?'rose':'plain'
export function touchStreak(d:S){
  const t=todayIso(); if(d.lastDay===t)return
  d.streak=d.lastDay===addDays(t,-1)?d.streak+1:1; d.best=Math.max(d.best||0,d.streak); d.lastDay=t
}
export function gain(xp:number,coins=0):boolean{
  let up=false
  update(d=>{const a=level(d.xp);d.xp+=xp;d.coins+=coins;touchStreak(d);up=level(d.xp)>a})
  return up
}
export function backupJson(){return JSON.stringify({app:'lunar',exportedAt:new Date().toISOString(),data:state})}
export function downloadBackup(){
  const o=JSON.parse(backupJson());if(o.data&&o.data.ai)o.data.ai={...o.data.ai,key:''};const b=new Blob([JSON.stringify(o)],{type:'application/json'});const a=document.createElement('a')
  a.href=URL.createObjectURL(b);a.download=`lunar-backup-${todayIso()}.json`;document.body.appendChild(a);a.click();a.remove()
}
export async function restoreFile(f:File){
  const j=JSON.parse(await f.text()); const data=j&&j.app==='lunar'?j.data:j
  if(!data||typeof data!=='object')throw new Error('bad')
  replace(data)
}
