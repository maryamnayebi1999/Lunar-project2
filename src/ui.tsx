import React from 'react'
import { downloadBackup } from './store'
export class Boundary extends React.Component<{children:any,name?:string},{err:any}>{
  state={err:null as any}
  static getDerivedStateFromError(e:any){return{err:e}}
  componentDidCatch(e:any){console.error(e)}
  render(){
    if(!this.state.err)return this.props.children
    return <div className="card" style={{textAlign:'center'}}>
      <div style={{fontSize:40}}>🌫️</div>
      <p>این بخش کمی به هم ریخت، ولی داده‌هایت سالم است.</p>
      <small style={{opacity:.7}}>{String(this.state.err?.message||this.state.err)}</small>
      <div className="row" style={{justifyContent:'center',marginTop:10}}>
        <button className="btn" onClick={downloadBackup}>دانلود پشتیبان</button>
        <button className="btn ghost" onClick={()=>this.setState({err:null})}>تلاش دوباره</button>
        <button className="btn ghost" onClick={()=>location.reload()}>بارگذاری مجدد</button></div></div>
  }
}
export const Card=({title,children,right}:{title?:string,children:any,right?:any})=><div className="card">{(title||right)&&<div className="row between"><h3>{title}</h3>{right}</div>}{children}</div>
export const Empty=({t}:{t:string})=><p className="empty">🌙 {t}</p>
export function Chips({opts,val,on}:{opts:any[],val:any,on:(v:any)=>void}){
  return <div className="chips">{opts.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return <button key={v} className={'chip'+(val===v?' on':'')} onClick={()=>on(v)}>{l}</button>})}</div>
}
export const Scale=({v,on,icons}:{v:number,on:(n:number)=>void,icons:string[]})=><div className="chips">{icons.map((ic,i)=><button key={i} className={'chip big'+(v===i+1?' on':'')} onClick={()=>on(i+1)}>{ic}</button>)}</div>
export async function shrink(file:File,max=320):Promise<string>{
  const url=await new Promise<string>((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result as string);r.onerror=rej;r.readAsDataURL(file)})
  const img=await new Promise<HTMLImageElement>((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url})
  const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k
  c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',0.75)
}
