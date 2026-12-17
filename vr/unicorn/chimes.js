import {cradleSong} from './cradle-song.js?v=orbit53';
import {postSounds} from './post-sounds.js?v=post51';
import {kingdomMusic} from './kingdom-music.js?v=listen54';
import {footsteps,musicBox} from './garden-sound.js?v=music47';
import {narrator} from './narrator.js?v=rose62';
import {orchestra} from './tiny-orchestra.js?v=honey43';
import {coachSounds} from './coach-sounds.js?v=blossom35';
import {score} from './procession-music.js?v=music47';
export const noteStep=.14;
// One listener, a softly filtered water loop, and short-lived positional voices.
export function chimes() {
 let concert,background=true;
 try{background=localStorage.getItem('vale.music')!=='off'}catch{}
 let lull,letters,clop,box,noise,duet,viola,effects,band;
 let ctx,out,water,stream,shoreline,music,voice,enabled=true,aloud=false,interrupted=false,caption='';
 function speak(){
   if(!ctx)return;
   if(!voice&&aloud)voice=narrator(ctx,out);
   voice?.say(enabled&&aloud&&!interrupted?caption:'');
 }
 function source(pos){
   const p=ctx.createPanner();
   p.panningModel='equalpower';p.refDistance=3;p.rolloffFactor=.7;
   p.setPosition(pos.x,pos.y,pos.z);p.connect(out);return p;
 }
 function unlock(){
   if(!enabled||!window.AudioContext)return;
   if(!ctx){
     ctx=new AudioContext();out=ctx.createGain();out.gain.value=interrupted?0:.36;out.connect(ctx.destination);
     concert=kingdomMusic(ctx,out);concert.allow(background&&!interrupted);
     const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);
     for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
     noise=b;
     if(ctx.createStereoPanner){music=score(ctx,out,b);effects=coachSounds(ctx,out,b)}
     const n=ctx.createBufferSource(),f=ctx.createBiquadFilter();
     water=ctx.createGain();water.gain.value=0;stream=f;f.frequency.value=900;
     shoreline=source({x:-4,y:1,z:-9});
     n.buffer=b;n.loop=true;n.connect(f).connect(water).connect(shoreline);n.start();
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   concert?.resume();speak();
 }
 // A soft pair of breaths. Detune with body size and open the short
 // second call into a whistle. Each hoot owns its own positional tail.
 function hoot(pos,answer=0,size=1){
   if(!enabled||interrupted||!ctx)return;
   const voice=1/Math.sqrt(size);
   const calls=[
     [[0,538,.303],[.429,445,.503]],
     [[0,465,.235],[.374,626,.641]],
     [[0,613,.241],[.345,548,.256],[.639,482,.422]]
   ][answer];
   for(const [at,note,length] of calls){
     const p=source(pos),start=ctx.currentTime+at,hz=voice*note;
     const gain=ctx.createGain(),filter=ctx.createBiquadFilter(),air=ctx.createBufferSource();
     air.buffer=noise;filter.type='bandpass';filter.frequency.value=hz*1.7;filter.Q.value=2.4;
     const breath=ctx.createGain();breath.gain.value=.176;
     air.connect(filter).connect(breath).connect(gain);air.start(start,.32,length);
     gain.connect(p);
     gain.gain.setValueAtTime(.0001,start);
     gain.gain.linearRampToValueAtTime(.204,start+.048);
     gain.gain.linearRampToValueAtTime(.149,start+.41*length);
     gain.gain.exponentialRampToValueAtTime(.0001,start+length);
     for(const [harmonic,volume] of [[1,1],[2.001,.134],[3.006,.031]]){
       const o=ctx.createOscillator(),level=ctx.createGain(),f=hz*harmonic;
       level.gain.value=volume;
       o.frequency.setValueAtTime(f*.826,start);
       o.frequency.exponentialRampToValueAtTime(f*1.069,start+length*.198);
       o.frequency.exponentialRampToValueAtTime(f,start+length*.548);
       o.frequency.exponentialRampToValueAtTime(f*.884,start+length);
       o.connect(level).connect(gain);
       o.start(start);o.stop(start+length+.009);
       o.onended=()=>{o.disconnect();level.disconnect()};
     }
     air.onended=()=>{air.disconnect();filter.disconnect();breath.disconnect();gain.disconnect();p.disconnect()};
   }
 }

 function sing(pos,hz,notes=[1,1.5,2],vol=.16){
   if(!enabled||!ctx)return;
   const p=source(pos);
   notes.forEach((ratio,i)=>{
     const t=ctx.currentTime+i*noteStep,o=ctx.createOscillator(),g=ctx.createGain();
     o.frequency.value=hz*ratio;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.018);
     g.gain.exponentialRampToValueAtTime(.0001,t+.87);o.connect(g).connect(p);o.start(t);o.stop(t+.9);
     o.onended=()=>{o.disconnect();g.disconnect();if(i===notes.length-1)p.disconnect()};
   });
 }
 // Resonance of a small air bubble in water. The squeak rises as
 // it shrinks. Vary radius and spacing so each little wake is different.
 let lastWake=-1;
 function bubbles(pos,count=4){
   if(!ctx||!enabled||interrupted||ctx.currentTime-lastWake<.117)return;
   lastWake=ctx.currentTime;
   const p=source(pos);
   let remaining=count,t=lastWake;
   for(let i=0;i<count;i++){
     const radius=(.0084-.0044*i/count)*(.8+.4*Math.random());
     const hz=3.26/radius,life=radius*28;
     const blip=ctx.createOscillator(),gain=ctx.createGain();
     blip.frequency.setValueAtTime(hz,t);
     blip.frequency.exponentialRampToValueAtTime(hz*1.35,t+life*.32);
     blip.frequency.exponentialRampToValueAtTime(hz*1.58,t+life);
     gain.gain.setValueAtTime(.0001,t);
     gain.gain.exponentialRampToValueAtTime(.077+radius*6,t+.005);
     gain.gain.exponentialRampToValueAtTime(.0001,t+life);
     blip.connect(gain).connect(p);blip.start(t);blip.stop(t+life+.014);
     blip.onended=()=>{blip.disconnect();gain.disconnect();if(!--remaining)p.disconnect()};
     t+=.038+Math.random()*.075;
   }
 }
 // Two high notes from the chicks, a longer whistle, then the family answers.
 function chirp(pos,call){
   if(!ctx||!enabled)return;
   const notes=[
     [[0,2130,.108],[.11,2560,.106]],
     [[0,792,.305],[.063,1197,.21]],
     [[0,935,.19],[.106,1737,.123],[.207,2310,.094]]
   ][call];
   for(const [delay,f,length] of notes){
     const t=ctx.currentTime+delay,p=source(pos),o=ctx.createOscillator(),g=ctx.createGain();
     o.frequency.setValueAtTime(f*.8,t);
     o.frequency.exponentialRampToValueAtTime(f*1.44,t+.44*length);
     o.frequency.exponentialRampToValueAtTime(f*.97,t+length);
     g.gain.setValueAtTime(.0001,t);
     g.gain.linearRampToValueAtTime(f>1500?.058:.081,t+length*.21);
     g.gain.exponentialRampToValueAtTime(.0001,t+length);
     o.connect(g).connect(p);o.start(t);o.stop(t+length+.005);
     o.onended=()=>{o.disconnect();g.disconnect();p.disconnect()};
   }
 }
 // Each calf's signature whistle has a different pitch contour.
 // A short burst of filtered noise gives weight to each landing.
 function porpoise(pos,id,water=0){
   if(!ctx||!enabled||interrupted)return;
   const p=source(pos),t=ctx.currentTime,env=ctx.createGain();
   p.refDistance=5;
   env.gain.setValueAtTime(.0001,t);
   if(water){
     const wash=ctx.createBufferSource(),edge=ctx.createBiquadFilter();
     wash.buffer=noise;edge.type='bandpass';edge.Q.value=.746;
     edge.frequency.setValueAtTime(1274,t);
     edge.frequency.exponentialRampToValueAtTime(376,t+.52);
     env.gain.linearRampToValueAtTime(.827*water,t+.041);
     env.gain.exponentialRampToValueAtTime(.0001,t+.804);
     wash.connect(edge).connect(env).connect(p);wash.start(t,id*.552);wash.stop(t+.826);
     wash.onended=()=>{wash.disconnect();edge.disconnect();env.disconnect();p.disconnect()};
     return;
   }
   const o=ctx.createOscillator();
   const curve=[[721,881,1291,1691,1710,1241,971],[1267,734,846,1151,1130,1668,1834],
     [791,1573,1462,814,881,1410,875]][id];
   for(const [i,v] of curve.entries()){
     if(!i)o.frequency.setValueAtTime(v,t);
     else o.frequency.exponentialRampToValueAtTime(v,t+i*.074);
   }
   env.gain.linearRampToValueAtTime(.13,t+.054);
   env.gain.linearRampToValueAtTime(.086,t+.322);
   env.gain.exponentialRampToValueAtTime(.0001,t+.466);
   o.connect(env).connect(p);o.start(t);o.stop(t+.493);
   o.onended=()=>{o.disconnect();env.disconnect();p.disconnect()};
 }
 function quack(pos){
   if(!ctx||!enabled)return;
   for(const delay of [.32,.54]){
     const at=ctx.currentTime+delay,p=source(pos),o=ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter();
     o.type='sawtooth';filter.type='bandpass';filter.frequency.value=1430;filter.Q.value=2;
     o.frequency.setValueAtTime(510,at);o.frequency.exponentialRampToValueAtTime(269,at+.15);
     g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(.26,at+.032);g.gain.exponentialRampToValueAtTime(.001,at+.164);
     o.connect(filter).connect(g).connect(p);o.start(at);o.stop(at+.17);o.onended=()=>p.disconnect();
   }
 }
 function listen(camera,place,performing=false){
   if(!ctx||!enabled)return;
   if(place!=='journey'){music?.mute();effects?.mute()}
   concert?.solo(!!(box?.performing||duet?.performing||viola));
   concert?.listen(place,voice?.speaking,performing||lull?.active);
   const m=camera.matrixWorld.elements,l=ctx.listener;
   l.setPosition(m[12],m[13],m[14]);l.setOrientation(-m[8],-m[9],-m[10],m[4],m[5],m[6]);
   const shore=place==='shore',dive=place==='lagoon',time=ctx.currentTime;
   // Let the wash rise over a broad arc in front of the listener.
   const swell=.5-.5*Math.cos(time*1.32+.63*Math.sin(time*.41));
   if(shore)shoreline.setPosition(m[12]+2.7*Math.sin(time*.56),-.18,Math.min(-11,m[14]-1));
   else if(dive)shoreline.setPosition(m[12]+1,m[13]+1.6,m[14]-2);
   else if(place==='palace'){
     const bank=m[12]>0?13.2:-13.2;
     shoreline.setPosition(bank,-.6,7.7);
   }else shoreline.setPosition(-4,1,-9);
   const amount=shore?.34+.33*swell:place==='grove'?.45:place==='palace'?.647:dive?.22:.08;
   water.gain.setTargetAtTime(amount,time,.16);
   stream.frequency.setTargetAtTime(dive?246+43*swell:shore?672+swell*846:1100,time,.27);
 }
 function hoof(i,x,z,y,originZ){
   if(!enabled||interrupted||!ctx)return;
   clop??=footsteps(ctx,source,noise,originZ);
   clop(i,x,z,y);
 }
 function lullaby(time,play=false){
   if(time===undefined){box?.dispose();box=null;return}
   if(!ctx||!enabled||interrupted)return;
   box??=musicBox(ctx,out,'assets/garden-lullaby.mp3');
   box.update(time,play);
 }
 function rainbow(time,play=false){
   if(time===undefined){duet?.dispose();duet=null;return}
   if(!ctx||!enabled||interrupted)return;
   duet??=musicBox(ctx,out,'assets/rainbow-duet.mp3');
   duet.update(time,play);
 }
 function ballet(time,play=false){
   if(time===undefined){viola?.dispose();viola=null;return}
   if(!ctx||!enabled||interrupted)return;
   viola??=musicBox(ctx,out,'assets/pearl-ballet.mp3');
   viola.update(time,play);
 }
 function toggleMusic(){
   background=!background;
   try{localStorage.setItem('vale.music',background?'on':'off')}catch{}
   if(background&&!enabled)toggle();
   else{unlock();volume()}
   return background;
 }
 function volume(){
   if(!enabled||interrupted)cradle();
   concert?.allow(background&&enabled&&!interrupted);
   viola?.mute(!enabled||interrupted);
   duet?.mute(!enabled||interrupted);
   box?.mute(!enabled||interrupted);
   if(out)out.gain.setTargetAtTime(enabled&&!interrupted?.36:0,ctx.currentTime,.02);
 }
 function toggle(){enabled=!enabled;unlock();volume();speak();return enabled}
 function journey(phase,age,cart,clock=age){
   concert?.journey(phase,enabled&&!interrupted?cart:null);
   if(enabled&&!interrupted&&cart){
     music?.update(phase,age,cart,background&&(phase!=='flight'||cart.air>0&&!concert?.onFlight));effects?.update(phase,age,cart,clock);
   }else{music?.mute();effects?.mute()}
 }
 // A large tower bell has a hum below the strike, a separate minor
 // third and several short, bright partials. The little bell below
 // the bridge answers at the fifth, with a much faster decay.
 function bell(pos,answer=false,force=1){
   if(!enabled||interrupted||!ctx)return;
   concert?.hush(answer?1.12:2.68);
   const p=source(pos),time=ctx.currentTime,hz=answer?1174.66:261.63;
   p.refDistance=answer?5.8:6.2;
   const partials=answer?[[1,.111,1.93],[2.02,.044,.94],[3.14,.021,.47],[4.22,.01,.36]]:
     [[.498,.141,5.12],[1,.192,4.48],[1.003,.033,3.68],[1.195,.072,3.51],[1.506,.061,2.33],
      [2.004,.136,3.27],[2.696,.052,1.77],[3.043,.031,1.28],[3.92,.017,.87],[5.081,.012,.4]];
   let active=partials.length;
   for(const [part,level,life] of partials){
     const tone=ctx.createOscillator(),g=ctx.createGain();
     tone.frequency.value=part*hz;
     g.gain.setValueAtTime(.00005,time);
     g.gain.exponentialRampToValueAtTime(level*force,time+.008);
     g.gain.exponentialRampToValueAtTime(.34*level*force,time+.184*life);
     g.gain.exponentialRampToValueAtTime(.00005,time+life);
     tone.connect(g).connect(p);tone.start(time);tone.stop(time+life+.005);
     tone.onended=()=>{tone.disconnect();g.disconnect();if(!--active)p.disconnect()};
   }
 }
 function page(pos){
   if(!enabled||interrupted||!ctx)return;
   const p=source(pos);
   for(const [delay,len,lo,hi,strength] of [[0,.29,2120,5920,.111],[.192,.489,1680,520,.13],[.74,.214,760,2320,.119]]){
     const now=ctx.currentTime+delay,sheet=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
     sheet.buffer=noise;sheet.connect(f).connect(g).connect(p);
     f.type='bandpass';f.frequency.setValueAtTime(lo,now);f.frequency.exponentialRampToValueAtTime(hi,now+len);
     f.Q.value=.87;g.gain.setValueAtTime(0,now);
     g.gain.linearRampToValueAtTime(strength,now+len*.36);
     g.gain.exponentialRampToValueAtTime(.0001,now+len);
     sheet.start(now,delay*1.17,len);
     sheet.onended=()=>{sheet.disconnect();f.disconnect();g.disconnect();if(delay>.7)p.disconnect()};
   }
 }
 function cradle(at,world,hat){
   lull?.stop();lull=null;
   if(at&&enabled&&!interrupted&&ctx)lull=cradleSong(ctx,source,at,world,hat);
 }
 function pico(kind,at){
   if(!enabled||interrupted||!ctx)return;
   letters??=postSounds(ctx,source,noise);
   letters(kind,at);
 }
 function instrument(kind,index,level,transpose=0){
   if(!kind){band?.stop();return}
   if(!enabled||interrupted||!ctx)return;
   concert?.hush();
   band??=orchestra(ctx,out);band.note(kind,index,level,transpose);
 }
 return {unlock,toggleMusic,get musicOn(){return background},sing,chirp,hoot,bubbles,porpoise,quack,listen,toggle,journey,hoof,bell,page,lullaby,rainbow,ballet,instrument,pico,cradle,
   get enabled(){return enabled},get reading(){return aloud},
   listenLocal(urls,first){concert?.listenLocal(urls,first)},
   get playingLocal(){return concert?.track?.url?.startsWith('blob:')&&concert.track.name},
   read(){aloud=!aloud;if(aloud&&!enabled)toggle();else unlock();speak();return aloud},
   caption(text){caption=text;speak()},
   readingLine(text){return text===caption&&voice?.busy},
   quiet(value){if(value===interrupted)return;interrupted=value;volume();speak()},
   jaw(){return enabled&&aloud&&!interrupted?voice?.jaw()||0:0}
 };
}
