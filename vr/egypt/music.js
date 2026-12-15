// Two streaming voices share a single level control. The current song keeps
// playing until the next one actually starts, even on a slow connection.
// Nothing is fetched until a visitor switches sound on.
export const songs={
 lotus:'Where the Lotus Opens',
 market:'Morning at the Bread Stalls',
 palace:'Sun on the Throne',
 garden:'Shade of the Vines',
 bakery:'Bread for the Journey',
 sphinx:'Lion of the Horizon',
 pyramid:'A Thread of Light'
}
const score=['lotus','lotus','pyramid','pyramid','sphinx','palace','palace','lotus','market','bakery','lotus','palace','lotus']
const mix=[.31,.34,.17,.15,.263,.27,.29,.425,.272,.231,.333,.284,.37]
let context,master,bed,scene=0,enabled=false,reading=false,near=0,choice='auto',volume=1
let current=null,pending=null,hidden=false,garden=false
const voices=[]
const desired=()=>choice==='auto'?(garden?'garden':score[scene]||'lotus'):choice
const audible=()=>enabled&&!hidden&&!document.hidden
function level(){
 if(!bed)return
 const gain=audible()?(garden?.39:mix[scene]??.31)*volume*(reading?.156:1)*(1+.43*near):0
 bed.gain.setTargetAtTime(gain,context.currentTime,reading?.068:.38)
}
function report(error=false){
 window.dispatchEvent(new CustomEvent('egypt-score',{detail:{
  enabled,choice,title:songs[desired()],waiting:!!pending,error
 }}))
}
function fade(slot,value){
 clearTimeout(slot.stop)
 const now=context.currentTime,g=slot.gain.gain
 g.cancelScheduledValues(now)
 g.setTargetAtTime(value,now,value?.415:.34)
 if(!value)slot.stop=setTimeout(()=>{
  if(slot!==current&&slot!==pending)slot.audio.pause()
 },1820)
}
function voice(){
 const gain=context.createGain(),audio=new Audio()
 gain.gain.value=0;gain.connect(bed)
 audio.preload='none';audio.loop=true;audio.setAttribute('playsinline','')
 context.createMediaElementSource(audio).connect(gain)
 const slot={gain,audio,key:'',stop:0}
 slot.started=()=>{
  if(pending!==slot||!audible()||slot.key!==desired()||audio.paused)return
  if(current&&current!==slot)fade(current,0)
  current=slot;pending=null
  fade(slot,1);report()
 }
 audio.addEventListener('playing',slot.started)
 voices.push(slot)
 return slot
}
function play(){
 if(!context||!audible())return
 if(context.state!=='running')context.resume().catch(()=>{})
 const key=desired()
 if(pending&&pending.key!==key){
  pending.audio.pause();pending=null
 }
 if(current?.key===key&&!current.audio.paused){report();return}
 if(pending?.key===key&&!pending.audio.paused)return
 const slot=pending=voices.find(s=>s.key===key)||voices.find(s=>s!==current)||voice()
 clearTimeout(slot.stop)
 if(slot.key!==key||slot.audio.error){
  slot.audio.pause();slot.key=key
  slot.gain.gain.cancelScheduledValues(context.currentTime)
  slot.gain.gain.value=0
  slot.audio.src=new URL('./estate/'+key+'.mp3',import.meta.url).href
 }
 report()
 slot.audio.play().then(slot.started).catch(err=>{
  // Safari can require a fresh gesture after resuming an immersive session.
  if(err.name!=='AbortError'&&pending===slot&&key===desired()){pending=null;report(true)}
 })
}
function pause(){
 pending=null
 for(const v of voices){clearTimeout(v.stop);v.audio.pause()}
 report()
}
function visibility(){
 if(master)master.gain.setTargetAtTime(audible()?1:0,context.currentTime,.018)
 level()
 if(!audible())pause()
 else play()
}
export function music(ctx,on,stop){
 enabled=on;scene=stop
 if(!context&&ctx){
  context=ctx
  master=ctx.createGain();master.connect(ctx.destination)
  bed=ctx.createGain();bed.gain.value=0;bed.connect(master)
  window.addEventListener('pagehide',()=>{hidden=true;visibility()})
  window.addEventListener('pageshow',()=>{hidden=false;visibility()})
  document.addEventListener('visibilitychange',visibility)
  const resume=()=>{
   if(audible()&&(!current||current.audio.paused||current.key!==desired()||context.state!=='running'))play()
  }
  window.addEventListener('pointerup',resume,{passive:true})
  window.addEventListener('keydown',resume)
 }
 if(!ctx)return
 visibility()
}
export function chooseMusic(value){
 choice=Object.hasOwn(songs,value)?value:'auto'
 report();play()
}
export function scoreVolume(value){volume=Math.max(0,Math.min(1.5,value));level()}
export function room(n){
 scene=n;near=0;garden=false;level();report();play()
}
// A small gap between thresholds lets a child turn around on the steps
// without repeatedly restarting a crossfade at the palace gate.
export function gardenMusic(z){
 if(scene!==6)return
 const outside=z>(garden?.19:1.89)
 if(outside===garden)return
 garden=outside
 window.dispatchEvent(new CustomEvent('egypt-garden',{detail:garden}))
 level()
 if(choice==='auto'){report();play()}
}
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
