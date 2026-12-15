// Where the Lotus Opens, an original instrumental created for this tour.
// Stream on explicit opt-in. No third-party embeds or microphone access.
let context,master,bed,track,scene=0,enabled=false,reading=false,near=0,quiet=false
const mix=[.32,.34,.104,.096,.27,.24,.29,.43,.31,.23,.35,.28,.374]
function level(){
 if(!bed)return
 const goal=enabled&&!document.hidden&&!quiet?(mix[scene]??.31)*(reading?.17:1)*(1+.37*near):0
 bed.gain.setTargetAtTime(goal,context.currentTime,reading?.064:.43)
}
function start(){
 if(enabled&&track&&!document.hidden){
  context.resume().catch(()=>{})
  track.play().catch(()=>{ /* A subsequent user gesture can resume playback. */ })
 }
}
export function music(ctx,on,stop){
 enabled=on;scene=stop
 if(!context&&ctx){
  context=ctx
  master=ctx.createGain();master.connect(ctx.destination)
  bed=ctx.createGain();bed.gain.value=0;bed.connect(master)
  track=new Audio();track.preload='none';track.loop=true;track.setAttribute('playsinline','')
  track.src=new URL('./estate/lotus.mp3',import.meta.url).href
  ctx.createMediaElementSource(track).connect(bed)
  window.addEventListener('pagehide',()=>track.pause())
  window.addEventListener('pageshow',start)
  document.addEventListener('visibilitychange',()=>{
   level()
   if(document.hidden)track.pause()
   else start()
  })
  window.addEventListener('pointerdown',()=>{if(enabled&&track.paused)start()},{passive:true})
 }
 if(!ctx)return
 master.gain.setTargetAtTime(on?1:0,ctx.currentTime,.018)
 level()
 if(on)start()
 else track.pause()
}
export function room(n){scene=n;near=0;level()}
export function duck(value){reading=value;level()}
export function musician(distance){
 const weight=Math.min(1,Math.max(0,1-distance/14))
 if(Math.abs(near-weight)>.045){near=weight;level()}
}
// Short tactile sounds share the music switch and cannot wake a sleeping page.
let lastStep=-10,alternate=0,noise
export function soundEffect(event,value=0){
 if(!enabled||!context||document.hidden)return
 const c=context,now=c.currentTime
 function note(hz,duration,gain,delay=0,sharp=0){
  const at=now+delay,o=c.createOscillator(),vol=c.createGain()
  o.type=sharp?'triangle':'sine';o.frequency.value=hz
  vol.gain.setValueAtTime(.00001,at);vol.gain.exponentialRampToValueAtTime(gain,at+.007);vol.gain.exponentialRampToValueAtTime(.00001,at+duration)
  o.connect(vol).connect(master);o.start(at);o.stop(at+duration+.01)
 }
 if(event==='step'||event==='wood'||event==='dough'){
  if(now-lastStep<.21)return
  lastStep=now
  if(!noise){
   noise=c.createBuffer(1,Math.ceil(.26*c.sampleRate),c.sampleRate)
   const a=noise.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  }
  const s=c.createBufferSource(),eq=c.createBiquadFilter(),amp=c.createGain()
  s.buffer=noise;eq.type='lowpass';eq.frequency.value=(event==='step'?1650:700)*(alternate++%2?.86:1)
  amp.gain.setValueAtTime(.001,now);amp.gain.linearRampToValueAtTime(.061,now+.021);amp.gain.exponentialRampToValueAtTime(.0001,now+.21)
  s.connect(eq).connect(amp).connect(master);s.start()
  note(event==='wood'?136:91,.132,.038)
  return
 }
 const pitch=[415.305,493.883,554.365,622.254,739.989,830.61]
 if(event==='gift'||event==='home'){
  for(let k=0;k<5;k++)note(pitch[k],1.31,.032,k*.112)
 }else if(event==='bead'){
  const f=pitch[value%6];note(f,.33,.044);note(f*2.012,.129,.011)
 }else if(event==='pick'||event==='return'){
  note(event==='pick'?554.365:415.305,.35,.039)
  note(event==='pick'?830.61:311.127,.43,.019,.057)
 }
}
