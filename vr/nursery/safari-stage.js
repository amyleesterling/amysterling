import {Vector3} from 'three';
import {voiceRole,marine} from './safari-cues.js?v=dive1';
import {safariBank} from './safari-bank.js?v=dive1';
import {library} from './safari-library.js?v=take1';

// [gain, reference distance in metres]. Keep the dynamics in the WAVs,
// including the very quiet close pass. Everything beyond it is wind.
const profile={
 'Stone-scrape':[.47,4], 'Push-off':[.52,5], 'Feather-flick':[.49,5],
 'Glide-air':[.28,3], 'Brake-one':[.46,5], 'Brake-two':[.46,5],
 'Bark-grip':[.62,5], 'Branch-settle':[.43,5],
 'Chirp-big':[.36,7], 'Chirp-small':[.31,7],
 'Fan-open':[.56,6], 'Fan-fold':[.44,6], 'Fan-hoot':[.43,10], 'Little-hoot':[.38,8],
 'Giant-step':[.47,12], 'Baby-step':[.26,4], 'Baby-trot':[.32,6],
 'Crest-adult':[.77,14], 'Crest-calf':[.48,10],
 'Giant-call':[.66,28], 'Giant-calf':[.47,12],
 'Bubble-trail':[.49,3], 'Swim-past':[.61,7]
};
const cueDuration=role=>marine[role]?.durations ? Math.max(...marine[role].durations) :
 (marine[role]??library[role]).seconds;
const ramp=(n,lo,hi)=>Math.max(0,Math.min(1,(n-lo)/(hi-lo)));
export function safariStage(ctx,{animals,habitat,vehicle,forest,river}){
 const bank=safariBank(ctx),playing=new Set(),pending=[],loops=new Map(),point=new Vector3();
 const engine=ctx.createGain();
 engine.connect(vehicle);
 let area='',liftStart=null,lifting=null,duck=1,closeUntil=0;
 function fade(s){
   s.amp.gain.cancelScheduledValues(ctx.currentTime);
   s.amp.gain.setTargetAtTime(0,ctx.currentTime,.019);
   s.src.stop(ctx.currentTime+.13);
 }
 function hush(){
   pending.length=0;closeUntil=0;
   for(const s of playing){
     if(s.src)fade(s);
     else s.pan.disconnect();
   }
   playing.clear();
 }
 function attach(s){
   if(!s.anchor)return;
   const p=s.anchor.getWorldPosition(point);
   s.pan.setPosition(p.x,p.y,p.z);
 }
 // Species without a new take keep their existing synthesized voice. Let
 // these panners travel with the skull too, and release them on a cut.
 function follow(pan,anchor,seconds){
   if(!anchor)return;
   const current={pan,anchor,end:ctx.currentTime+seconds};
   playing.add(current);
   attach(current);
 }
 function close(seconds){
   closeUntil=Math.max(closeUntil,ctx.currentTime+seconds+.24);
 }
 function play(v,role,offset){
   const [level,reach]=profile[role];
   const buffer=bank.take(role);
   if(!buffer)return false;
   const now=ctx.currentTime;
   const pan=ctx.createPanner(),src=ctx.createBufferSource(),amp=ctx.createGain();
   const call=reach>=7&&role!=='Giant-step';
   pan.panningModel=call&&playing.size<6?'HRTF':'equalpower';
   pan.distanceModel='inverse';pan.refDistance=reach;pan.rolloffFactor=1.07;
   pan.setPosition(v.pos.x,v.pos.y,v.pos.z);
   const end=now+(Math.min(buffer.duration,v.limit??Infinity)-offset)/(v.rate??1);
   const s={src,amp,pan,anchor:v.anchor,end,role};
   playing.add(s);attach(s);
   src.buffer=buffer;
   src.playbackRate.value=v.rate??1;
   amp.gain.setValueAtTime(0,now);
   amp.gain.linearRampToValueAtTime(level*(v.gain??1),now+.004);
   src.connect(amp).connect(pan).connect(role==='Bubble-trail'?habitat:animals);
   src.onended=()=>{playing.delete(s);src.disconnect();amp.disconnect();pan.disconnect()};
   if(v.limit){
     // Short crossings end with the grip, even if the pass has a long tail.
     amp.gain.setValueAtTime(level*(v.gain??1),Math.max(now+.005,end-.16));
     amp.gain.linearRampToValueAtTime(0,end);
   }
   src.start(now,offset);
   if(v.limit)src.stop(end);
   return true;
 }
 function sound(v,index,ear){
   const role=voiceRole(v,index);
   if(!profile[role]||!bank.available(role))return false;
   const dist=v.pos.distanceToSquared(ear),reach=profile[role][1];
   if(dist>(role==='Glide-air'?8:reach*8)**2||playing.size>=16)return true;
   const offset=v.offset||0,rate=v.rate??1;
   if(offset>=Math.min(cueDuration(role),v.limit??Infinity))return true;
   if(marine[role]){
     // No stacked trails on a rapid chapter change, or repeated whooshes.
     if(pending.some(s=>s.role===role))return true;
     for(const s of playing)if(s.role===role&&s.end>ctx.currentTime)return true;
   }
   if(reach>=7&&role!=='Giant-step'&&dist<(reach*2.2)**2)close((cueDuration(role)-offset)/rate);
   // Keep the cue on the correct animation frame even on a cold cache.
   if(!play(v,role,offset)&&pending.length+playing.size<16){
     pending.push({v,role,at:ctx.currentTime-offset/rate});
   }
   return true;
 }
 function layer(role,out,level,rate=1){
   let s=loops.get(role);
   if(!s){
     if(level<=0||!bank.has(role))return;
     const buffer=bank.take(role),amp=ctx.createGain(),src=ctx.createBufferSource();
     src.buffer=buffer;src.loop=true;
     // All seven loops are whole, seamless files. decodeAudioData can
     // resample the buffer, so use its own exclusive end.
     src.loopStart=0;src.loopEnd=buffer.duration;
     amp.gain.value=0;
     src.connect(amp).connect(out);src.start();
     s={src,amp,level:0,rate:1};loops.set(role,s);
   }
   if(Math.abs(level-s.level)>.002||!level&&s.level){
     s.level=level;s.amp.gain.setTargetAtTime(level,ctx.currentTime,.12);
   }
   if(Math.abs(rate-s.rate)>.006){
     s.rate=rate;s.src.playbackRate.setTargetAtTime(rate,ctx.currentTime,.13);
   }
 }
 function flight(power,inside,paused){
   const now=ctx.currentTime;
   if(power>0&&!paused&&liftStart===null){
     // Enabling sound in mid-flight must not replay the take-off.
     liftStart=power>=.98?now-6.4:now;
   }
   if(!power&&!paused&&liftStart!==null){
     if(lifting)fade(lifting);
     liftStart=lifting=null;
   }
   const age=liftStart===null?0:now-liftStart;
   if(liftStart!==null&&!lifting&&age<4.7&&bank.has('Heli-lift')){
     const src=ctx.createBufferSource(),amp=ctx.createGain();
     src.buffer=bank.take('Heli-lift');amp.gain.value=0;
     src.connect(amp).connect(engine);
     const shot=lifting={src,amp};
     src.onended=()=>{if(lifting===shot)lifting=null;src.disconnect();amp.disconnect()};
     src.start(now,age);
   }
   if(lifting)lifting.amp.gain.setTargetAtTime(paused?0:Math.min(1,4*power),now,.055);
   const rpm=paused?0:power;
   // The rotor comes up underneath the 6.4 s start. Cabin vents only
   // sound inside the helicopter, and never leak into a chase view.
   layer('Heli-rotor',engine,rpm*ramp(age,4.7,6.4)*(inside?.78:1),.82+.18*power);
   layer('Cabin-air',engine,inside?rpm*ramp(age,5.15,6.4):0);
 }
 function tick(index,trip,drive,rotor,mode,inside,paused){
   const key=trip+':'+index+':'+mode,cut=area!==key;
   if(cut||paused){area=key;hush()}
   bank.focus(index,trip,mode);
   // onended can arrive a few frames late on a busy render thread.
   // Count only sounding sources toward the spatial voice limit.
   for(const s of playing){
     if(s.end<=ctx.currentTime)playing.delete(s);
     else attach(s);
   }
   for(let i=pending.length-1;i>=0;i--){
     const {v,role,at}=pending[i],offset=(ctx.currentTime-at)*(v.rate??1);
     if(offset>=Math.min(cueDuration(role),.54)||playing.size>=16||play(v,role,offset))pending.splice(i,1);
   }
   // The land bus fades as one with the sea. Keep each loop in phase.
   if(trip!=='submarine'){
     layer('Breeze',forest,library.Breeze.gain);
     layer('Insects',forest,library.Insects.gain);
     layer('Stream',river,library.Stream.gain);
   }
   const jeep=mode==='drive'||!trip&&(mode==='jeep'||mode==='trail')||drive>0;
   layer('Jeep-idle',engine,jeep&&(!paused||drive>0)?1:0,1+.065*drive);
   layer('Jeep-dirt',engine,drive,.94+.11*drive);
   flight(rotor,inside,paused&&mode==='flight');
   const next=ctx.currentTime<closeUntil?.282:.398; // −11 dB during greetings, −8 dB otherwise
   if(next!==duck){duck=next;engine.gain.setTargetAtTime(next,ctx.currentTime,.116)}
 }
 return {bank,tick,sound,hush,close,follow,get greeting(){return ctx.currentTime<closeUntil}};
}
