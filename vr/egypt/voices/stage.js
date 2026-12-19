import {Vector3,Quaternion} from '../three.module.min.js'
import {lines,spokenRole} from './lines.js?v=21'
import {syllables,speakerFace} from './speaking.js?v=21'
import {biography} from '../roles.js?v=14'
import {charactersOn,reduced} from '../motion.js?v=14'

// All audio uses the existing visitor-unlocked context. A request for a
// file never authorizes playback later in a different room.
const clips=new Map(),cast=[],heard=new Set(),sources=new Set()
const ear=new Vector3(),inverse=new Quaternion(),axis=new Vector3()
const effects={potter:'clay',jeweler:'beads',grainseller:'grain',steward:'linen',dockworker:'timber',baker:'oven',envoy:'metal'}
// Match the quiet parts of each sound to the score. The oven has brief
// peaks and a much quieter bed, while falling grain is almost continuous.
const levels={clay:.166,beads:.154,grain:.108,linen:.129,timber:.204,metal:.118,oven:.25}
const space={menkaure:11.8,envoy:6,default:5.42}
let ctx,bus,room=0,output=false,auto=true,subtitles=true,reading=false,blocked=false,profile=null
let current,request,caption,until=0,next=0,noiseAt=0,lastNoise='',lastPos=-1
let firstPanner,spatialReady=0
const enabled=()=>!!(ctx&&output&&!document.hidden&&!reading)
const audible=()=>enabled()&&!blocked
// On release the object has already gone back onto the stall, but the
// previous frame still has its inspection card open. Only the contact
// sound may cross that frame boundary. A modal still silences everything.
const canPlayEffect=point=>point?enabled()&&!document.querySelector('dialog[open]'):audible()
const clock=()=>ctx?.currentTime||0
const say=(name,detail)=>window.dispatchEvent(new CustomEvent(name,{detail}))

function materialSound(title){
 return /beads|necklace|bracelet/i.test(title)?'beads':
  /copper|gold|bronze/i.test(title)?'metal':
  /jar|clay|ewer|bowl|pot|vessel|cup|flask|jug|pitcher/i.test(title)?'clay':
  /linen|cloth/i.test(title)?'linen':/grain|wheat/i.test(title)?'grain':null
}
function get(id){
 if(!clips.has(id)){
  const line=lines[id]
  const url=line?.url||new URL('sounds/'+id+'.mp3',import.meta.url)
  const promise=fetch(url).then(r=>{
   if(!r.ok)throw Error('Unavailable audio')
   return r.arrayBuffer()
  }).then(data=>ctx.decodeAudioData(data)).then(buffer=>({
   buffer,level:line?syllables(buffer):null
  })).catch(()=>{clips.delete(id);return null})
  clips.set(id,promise)
 }
 return clips.get(id)
}
function show(line){
 caption=line
 say('egypt-caption',subtitles?line:null)
}
// Give young readers time to find the speaker, then read the English
// line. Replaying it restarts the clock. Neither muting nor moving to
// another room has to wait for it.
const readingTime=(line,duration=0)=>Math.max(7,duration+4,3+line.meaning.split(/\s+/).length*.75)
function finishVoice(){
 if(current){
  current.who.face?.set(0)
  current.who.actor.userData.speechWave=0
  current=null
  say('egypt-speaking',false)
 }
}
function silence(){
 request=null
 if(caption)show(null)
 finishVoice()
 for(const s of sources){
  s.gain.gain.setTargetAtTime(0,clock(),.009)
  s.src.stop(clock()+.05)
 }
 lastPos=-1
}
function resetWait(){
 next=clock()+(room===5 ? .33 : .69)
 noiseAt=clock()+3.32
}
function prepare(){
 if(!ctx||!output||document.hidden)return
 // The market's remaining voices are loaded only within earshot.
 if(auto)for(const who of cast)if(room===5||room===9||room===8&&who.actor.position.z>-6)get(who.line.id)
}
function localPosition(who,out=axis){
 out.copy(who.actor.position)
 out.y+=who.line.id==='menkaure'?1.34:1.54
 return out.sub(ear).applyQuaternion(inverse)
}
function locate(s){
 const position=s.fixed?axis.copy(s.fixed).sub(ear).applyQuaternion(inverse):localPosition(s.who)
 if(!s.speech)position.y-=.58
 const distance=position.length()
 // The portrait camera backs away for a narrower field of view. Keep the
 // king's voice equally clear in both orientations.
 const minimum=s.who?.line.id==='menkaure'?10.9:3.1
 const scale=s.manual?1:1/(1+Math.max(0,distance-minimum)*.123)
 const now=clock()
 if(distance<.02)position.set(0,0,-1)
 position.normalize()
 if(s.manual){position.x*=.62;position.z=-Math.abs(position.z)-.4}
 const {pan,gain,level}=s
 const target=level*scale
 if(pan.positionX){
  for(const [a,v] of [[pan.positionX,position.x],[pan.positionY,position.y],[pan.positionZ,position.z]]){
   if(!s.located)a.value=v
   else a.setTargetAtTime(v,now,.04)
  }
 }else pan.setPosition(position.x,position.y,position.z)
 if(!s.located)gain.gain.value=target
 else gain.gain.setTargetAtTime(target,now,.046)
 s.located=true
}
function emit(clip,who,speech,manual,level,fixed=null){
 const src=ctx.createBufferSource(),gain=ctx.createGain()
 const ready=clock()>=spatialReady
 const pan=ready&&firstPanner||ctx.createPanner()
 if(ready)firstPanner=null
 const s={src,pan,gain,who,level,manual,fixed,speech,clip,start:clock()}
 src.buffer=clip.buffer
 if(!speech)src.playbackRate.value=.93+Math.random()*.14
 pan.panningModel=ready?'HRTF':'equalpower'
 pan.rolloffFactor=0
 src.connect(gain).connect(pan).connect(bus)
 const nodes=[src,gain,pan]
 // Short, quiet early reflections in the throne room. No long echo across
 // syllables, and all tails are behind the same master mute.
 if(speech&&(room===5||room===6)){
  for(const [time,strength] of [[.043,.14],[.079,.09],[.112,.041]]){
   const delay=ctx.createDelay(.2),reflection=ctx.createGain()
   delay.delayTime.value=time;reflection.gain.value=strength
   gain.connect(delay).connect(reflection).connect(bus)
   nodes.push(delay,reflection)
  }
 }
 src.onended=()=>{
  sources.delete(s)
  if(current===s)finishVoice()
  setTimeout(()=>{for(const node of nodes)node.disconnect()},150)
 }
 locate(s);sources.add(s)
 src.start()
 return s
}
let period=0
async function effect(id,who,level,point=null){
 if(!canPlayEffect(point)||!id)return
 const seq=period,t=clock()
 const clip=await get(id)
 if(seq!==period||!clip||!canPlayEffect(point)||clock()-t>.85||(!point&&(profile||current)))return
 emit(clip,who,false,false,level,point)
}
function start(who,manual=false){
 if(!who||!audible()||!manual&&!auto)return
 if(manual)silence()
 if(request||current)return
 const line=who.line,id=line.id
 const ticket=request={who,manual}
 get(id).then(clip=>{
  if(request!==ticket)return
  request=null
  if(!audible()||profile&&profile!==who.actor||(!manual&&!auto))return
  if(!manual&&localPosition(who).length()>(space[id]||space.default)+1.2)return
  const t=clock()
  next=t+(id==='lady'?3.01:id==='menkaure'?3.58:4.18)
  if(!clip){
   if(!manual)heard.add(id)
   if(manual)say('egypt-voice-unavailable',id)
   show({...line,unavailable:true})
   until=t+readingTime(line)
   return
  }
  heard.add(id)
  current=emit(clip,who,true,manual,(id==='menkaure'||manual) ? .91 : .8)
  say('egypt-speaking',true)
  show(line)
  until=t+readingTime(line,clip.buffer.duration)
 })
}
function selectSpeaker(gift){
 let winner,best=Infinity
 for(const who of cast){
  const id=who.line.id
  if(heard.has(id)||!who.actor.visible||id==='envoy'&&(gift!=='offer'||!heard.has('menkaure')))continue
  if(room===6)continue // This encounter starts with the audience, or a deliberate tap.
  const offset=localPosition(who),distance=offset.length()
  if(distance>(space[id]||space.default))continue
  if(room===8&&offset.z>.48*distance)continue
  let priority=distance+.58*offset.z
  if(id==='grainseller'&&!heard.has('lady')&&cast.some(i=>i.line.id==='lady'&&i.actor.position.distanceTo(ear)<5.3))priority+=4
  if(priority<best){winner=who;best=priority}
 }
 return winner
}
function foley(t){
 if(t<noiseAt||current||request||profile)return
 const near=cast.filter(who=>{
  const id=who.line.id
  return effects[id]&&id!==lastNoise&&id!=='envoy'&&(room!==8||id!=='baker')&&localPosition(who).length()<8.2
 })
 if(near.length){
  const who=near[Math.floor(Math.random()*near.length)]
  lastNoise=who.line.id
  const sound=effects[lastNoise]
  effect(sound,who,levels[sound])
 }else lastNoise=''
 noiseAt=t+4+Math.random()*4.5
}
export const soundStage={
 leave(){
  period++
  silence()
  for(const who of cast)who.face?.dispose()
  cast.length=0;heard.clear()
  room=0;profile=null;blocked=false;lastNoise=''
 },
 enter(id,hits){
  this.leave()
  room=id
  if(![8,5,6,9].includes(id))return
  for(const hit of hits){
   const actor=hit.userData.person
   if(!actor)continue
   const line=spokenRole(id,biography(actor).key)
   if(!line||cast.some(w=>w.actor===actor))continue
   // The second trader is at the dock, away from the grain exchange.
   if(line.id==='lady'&&actor.position.z<-14)continue
   cast.push({actor,line,face:speakerFace(actor)})
  }
  resetWait();prepare()
 },
 output(context,on){
  if(context&&!ctx){
   ctx=context;bus=ctx.createGain();bus.connect(ctx.destination)
   // WebKit loads its spatial filters asynchronously. Start that work at
   // unlock. Use directional stereo for a tap that lands during warm-up
   // so the opening consonant is audible even from a cold start.
   firstPanner=ctx.createPanner()
   firstPanner.panningModel='HRTF'
   spatialReady=clock()+.55
  }
  if(!ctx)return
  output=on
  bus.gain.setTargetAtTime(on?1:0,clock(),.012)
  if(!on){period++;silence();return}
  resetWait();prepare()
 },
 settings(enabled,cc){
  if(auto!==enabled){
   auto=enabled;silence()
   if(auto){heard.clear();resetWait();prepare()}
  }
  subtitles=cc
  if(caption)show(caption)
 },
 narration(on){reading=on;if(on)silence();else next=Math.max(next,clock()+.38)},
 rearm(){heard.clear()},
 actor(key){return cast.find(w=>w.line.id===key)?.actor},
 focus(actor){
  if(actor!==profile){silence();profile=actor;next=clock()+.86}
  return cast.find(w=>w.actor===actor)?.line
 },
 hear(){
  if(!profile||document.querySelector('dialog[open]'))return
  // A card may have opened in the same frame as the settings sheet closed.
  blocked=false
  start(cast.find(w=>w.actor===profile),true)
 },
 replay(){
  const who=cast.find(w=>w.line.id===caption?.id)
  if(who)start(who,true)
 },
 greeting(){
  silence();heard.delete('menkaure');heard.delete('envoy');lastNoise='';resetWait()
 },
 holding(title){
  const id=materialSound(title)
  if(id&&enabled())get(id)
 },
 returned(title,point){
  if(!point||!canPlayEffect(point))return false
  const id=materialSound(title)
  if(!id)return false
  effect(id,null,levels[id]*1.72,point.clone());noiseAt=clock()+4
  return true
 },
 tick(camera,quiet,gift){
  if(!output||!ctx)return
  if(blocked!==quiet){
   blocked=quiet
   if(quiet){period++;silence()}
   else resetWait()
  }
  if(!audible()||ctx.state!=='running'||!cast.length&&!sources.size)return
  const t=clock()
  if(caption&&t>until)show(null)
  if(t-lastPos<.024)return
  lastPos=t
  ear.setFromMatrixPosition(camera.matrixWorld)
  inverse.setFromRotationMatrix(camera.matrixWorld).invert()
  for(const s of sources)locate(s)
  if(current){
   const {who,clip,start:begin}=current
   const animate=charactersOn()&&!reduced(),elapsed=t-begin
   who.face?.set(animate?clip.level(elapsed):0)
   if(who.line.id==='menkaure'){
    const wave=Math.max(0,Math.min(1,elapsed/.52,(clip.buffer.duration-elapsed)/.58))
    who.actor.userData.speechWave=animate?wave*wave*(3-2*wave):0
   }
  }
  if(profile)return
  if(auto&&!request&&!current&&t>=next&&(!subtitles||!caption)){
   const who=selectSpeaker(gift)
   if(who)start(who)
   else next=t+.15
  }
  if(room===8||room===9)foley(t)
  if(room===5&&gift==='offer'&&lastNoise!=='envoy'&&!current){
   lastNoise='envoy'
   const who=cast.find(w=>w.line.id==='envoy')
   if(who)effect('metal',who,levels.metal)
  }
 }
}
