let ctx:AudioContext|null=null
export const fxState={sound:true,reduce:false}
function ac(){try{ctx=ctx||new (window.AudioContext||(window as any).webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}catch{return null}}
export function beep(freq=660,dur=0.12,type:OscillatorType='sine',vol=0.05,delay=0){
  if(!fxState.sound)return;const c=ac();if(!c)return
  const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=freq
  const t=c.currentTime+delay;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur)
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+0.02)
}
export const sfx = {
  tap: () => beep(720, 0.08),
  done: () => {
    beep(660, 0.1)
    beep(880, 0.16, 'sine', 0.05, 0.09)
  },
  up: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.25, 'triangle', 0.05, i * 0.12)),
  end: () => [880, 660, 880].forEach((f, i) => beep(f, 0.3, 'sine', 0.06, i * 0.25)),
  portal: () => beep(320, 0.35, 'sine', 0.04),
  pour: () => {
    if (!fxState.sound) return
    const freqs = [380, 440, 520, 600, 720, 840, 960]
    freqs.forEach((f, i) => beep(f + Math.random() * 60, 0.07, 'sine', 0.035, i * 0.06))
  },
  chime: () => {
    if (!fxState.sound) return
    ;[659, 784, 987, 1318].forEach((f, i) => beep(f, 0.45, 'triangle', 0.03, i * 0.09))
  },
  page: () => {
    if (!fxState.sound) return
    beep(280, 0.06, 'triangle', 0.02)
    beep(340, 0.08, 'sine', 0.02, 0.04)
  },
  coin: () => {
    if (!fxState.sound) return
    beep(987, 0.08, 'sine', 0.05)
    beep(1318, 0.14, 'triangle', 0.05, 0.06)
  },
  spin: () => {
    if (!fxState.sound) return
    beep(440, 0.04, 'triangle', 0.02)
  },
}
export function burst(x:number,y:number,color='#e9c8ff',n=14,big=false){
  if(fxState.reduce)return
  for(let i=0;i<n;i++){
    const s=document.createElement('span');s.className='spark'
    const a=Math.random()*Math.PI*2,r=(big?120:50)+Math.random()*(big?160:50)
    s.style.cssText=`left:${x}px;top:${y}px;background:${big?['#ffd978','#ff9ad5','#b79bff','#7fd6ff'][i%4]:color};--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r+(big?80:0)}px`
    document.body.appendChild(s);setTimeout(()=>s.remove(),1100)
  }
}
export const confetti=()=>burst(innerWidth/2,innerHeight/3,'#fff',70,true)

export function floatEmoji(x:number,y:number,e='✨',n=1){
  if(fxState.reduce)return
  for(let i=0;i<n;i++){const s=document.createElement('span');s.className='femoji';s.textContent=e
    s.style.cssText=`left:${x+(Math.random()-.5)*40}px;top:${y}px;--dx:${(Math.random()-.5)*60}px;animation-delay:${i*90}ms`
    document.body.appendChild(s);setTimeout(()=>s.remove(),1500)}
}
export function ripple(x:number,y:number){
  if(fxState.reduce)return
  const r=document.createElement('span');r.className='rip';r.style.cssText=`left:${x}px;top:${y}px`
  document.body.appendChild(r);setTimeout(()=>r.remove(),650)
}
export function installTouchFx(){
  let down=false,lastT=0
  addEventListener('pointerdown',e=>{down=true;const t=e.target as HTMLElement
    if(t.closest?.('button,.tile,.chip,.tab,.day,.hot,.obj,.glass'))ripple(e.clientX,e.clientY)
    if(t.closest?.('button')){try{navigator.vibrate?.(8)}catch{}}},{passive:true})
  addEventListener('pointerup',()=>{down=false},{passive:true});addEventListener('pointercancel',()=>{down=false},{passive:true})
  addEventListener('pointermove',e=>{
    if(!down||fxState.reduce||(e.target as HTMLElement).closest?.('input,textarea,.board,.pbody textarea'))return
    const n=performance.now();if(n-lastT<45)return;lastT=n
    const s=document.createElement('span');s.className='trail';s.style.cssText=`left:${e.clientX}px;top:${e.clientY}px`
    document.body.appendChild(s);setTimeout(()=>s.remove(),700)},{passive:true})
}

export interface ToastNotice {
  title: string
  subtitle?: string
  tone?: 'xp' | 'trophy' | 'info'
}

const toastListeners = new Set<(notice: ToastNotice) => void>()

export function subscribeToast(fn: (notice: ToastNotice) => void): () => void {
  toastListeners.add(fn)
  return () => toastListeners.delete(fn)
}

export function emitToast(title: string, subtitle?: string, tone: 'xp' | 'trophy' | 'info' = 'xp') {
  toastListeners.forEach(fn => {
    try {
      fn({ title, subtitle, tone })
    } catch {}
  })
}
