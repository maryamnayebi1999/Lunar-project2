let ctx:AudioContext|null=null,node:AudioBufferSourceNode|null=null,master:GainNode|null=null,lfo:OscillatorNode|null=null
export let noiseKind=''
export function setNoiseVol(v:number){if(master)master.gain.value=v}
export function setNoise(kind:string,vol=0.25){
  try{node?.stop()}catch{};try{lfo?.stop()}catch{};node=null;lfo=null;noiseKind=kind
  if(!kind)return
  const AC=window.AudioContext||(window as any).webkitAudioContext;ctx=ctx||new AC();if(ctx.state==='suspended')ctx.resume()
  const sr=ctx.sampleRate,len=sr*4,buf=ctx.createBuffer(1,len,sr),d=buf.getChannelData(0)
  let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,last=0
  for(let i=0;i<len;i++){const wn=Math.random()*2-1
    if(kind==='white')d[i]=wn*.5
    else if(kind==='brown'||kind==='ocean'){last=(last+0.02*wn)/1.02;d[i]=last*3.2}
    else{b0=.99886*b0+wn*.0555179;b1=.99332*b1+wn*.0750759;b2=.96900*b2+wn*.1538520;b3=.86650*b3+wn*.3104856;b4=.55000*b4+wn*.5329522;b5=-.7616*b5-wn*.0168980;d[i]=(b0+b1+b2+b3+b4+b5+b6+wn*.5362)*.11;b6=wn*.115926}}
  for(let i=0;i<2000;i++){d[len-1-i]*=i/2000;d[i]*=i/2000}
  node=ctx.createBufferSource();node.buffer=buf;node.loop=true
  master=ctx.createGain();master.gain.value=vol
  let chain:AudioNode=node
  if(kind==='rain'){const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=900;chain.connect(hp);chain=hp}
  if(kind==='ocean'){const g=ctx.createGain();g.gain.value=.6;lfo=ctx.createOscillator();lfo.frequency.value=.11;const lg=ctx.createGain();lg.gain.value=.4;lfo.connect(lg);lg.connect(g.gain);lfo.start();chain.connect(g);chain=g}
  chain.connect(master);master.connect(ctx.destination);node.start()
}
