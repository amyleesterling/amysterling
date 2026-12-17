import {scorePlayer} from '../score-player.js?v=range1';
import {soundGarden} from './garden-sounds.js?v=herb1';
import {submerged} from './sub-audio.js?v=deep1';
import {animalAudio} from './animal-audio.js?v=sand1';
import {reedCalls} from './crestsound.js?v=zoo3';
import {impacts} from './impacts.js?v=crest1';
import {canopyCalls} from './canopy.js';
import {additions} from './floodplain.js?v=crest1';
import {surf} from './surf.js?v=range1';
import * as T from 'three';

// The instrumental pieces stream from the zoo, one at a time.
// Keep the natural soundscape active when a visitor turns just music off.
const themes=[
  {url:'assets/music/dino-5.mp3',gain:.352,title:'Baby Dino VR Theme Song v5'},
  {url:'assets/music/valley-of-the-young.mp3',gain:.322,title:'Valley of the Young'},
  {url:'assets/music/welcome.mp3',gain:.357,title:'Welcome to the Baby Dino Zoo'},
  {url:'assets/music/dino-2.mp3',gain:.332,title:'Baby Dino VR Theme Song v2'},
  {url:'assets/music/welcome-again.mp3',gain:.357,title:'Welcome to the Baby Dino Zoo'},
  {url:'assets/music/dino-1.mp3',gain:.347,title:'Baby Dino VR Theme Song'}
];
const underwater=[
  {url:'assets/music/deep-currents.mp3',gain:.357,title:'Deep Currents'}
];
export function soundscape({familyOnly=false,onTrack}={}){
 // Optional soundcheck selections belong to this visit only.
 const scores={park:themes.slice(),submarine:underwater.slice()};
 let diveStart=null;
 let music,musical=true,lastCall=-10;
 let under=false,diving=false,bookmark=null,musicLevel=.64,mix=1;
 try{musical=localStorage.getItem('zoo.music')!=='off'}catch{}
 let prev=null,song,foley,crests,rolling,motor,animals,rpm=0,rotors,throttle=0;
 let ctx,master,forest,coast,sub,atSea=false,river,canopy,next=0,trill=0,visible=true,enabled=false;
 const position=new T.Vector3(),orientation=new T.Quaternion(),forward=new T.Vector3(),up=new T.Vector3();
 function source(x,y,z,reach,pan='HRTF'){
   const p=ctx.createPanner();
   p.panningModel=pan;p.distanceModel='inverse';p.refDistance=reach;p.rolloffFactor=1.15;
   p.setPosition(x,y,z);p.connect(forest);return p;
 }
 function bed(out,center,band,level,speed){
   const buf=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate),samples=buf.getChannelData(0);
   for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
   const loop=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   loop.buffer=buf;loop.loop=true;
   filter.type='bandpass';filter.frequency.value=center;filter.Q.value=band;
   gain.gain.value=level;loop.connect(filter).connect(gain).connect(out);
   const lfo=ctx.createOscillator(),amount=ctx.createGain();
   lfo.frequency.value=speed;amount.gain.value=level*.52;
   lfo.connect(amount).connect(gain.gain);lfo.start();loop.start();
 }
 // Short irregular phrases from different distances between the trees.
 function chorus(z,center=0){
   const x=center+(Math.random()<.5?-1:1)*(4+Math.random()*8);
   const out=source(x,3+Math.random()*6,z-9+Math.random()*18,5);
   const insect=Math.random()<.56,n=insect?7:3,base=(insect?3900:1570)*(.86+Math.random()*.32);
   for(let k=0;k<n;k++){
     const osc=ctx.createOscillator(),env=ctx.createGain();
     const a=ctx.currentTime+.03+k*(insect?.078:.21),d=insect?.051:.18;
     const freq=base*(insect?1:[1,1.2,.93][k]);
     osc.frequency.setValueAtTime(freq,a);
     osc.frequency.exponentialRampToValueAtTime(freq*(insect?1.06:1.32),a+d*.35);
     osc.frequency.exponentialRampToValueAtTime(freq*(insect?.99:.85),a+d);
     env.gain.setValueAtTime(0,a);
     env.gain.linearRampToValueAtTime((insect?.009:.021)*(1-k/n*.57),a+.014);
     env.gain.exponentialRampToValueAtTime(.00001,a+d);
     osc.connect(env).connect(out);osc.start(a);osc.stop(a+d+.01);
     if(k===n-1)osc.onended=()=>out.disconnect();
   }
 }
 // The broad thump is air passing the three main blades. Modulate the
 // filtered wash at blade-pass frequency, with a much softer turbine.
 // Create this graph once, only for guests who actually fly with sound.
 function airframe(){
   const level=ctx.createGain(),wash=ctx.createGain(),chop=ctx.createOscillator(),depth=ctx.createGain();
   level.gain.value=0;level.connect(master);
   wash.gain.value=.63;wash.connect(level);depth.gain.value=.46;
   chop.connect(depth).connect(wash.gain);chop.start();
   bed(wash,91,2.1,.85,.12);bed(wash,314,1.35,.192,.23);
   bed(level,1470,1.2,.038,.13);
   const turbine=ctx.createOscillator(),tone=ctx.createGain();
   tone.gain.value=.012;
   turbine.connect(tone).connect(level);turbine.start();
   return power=>{
     const t=ctx.currentTime;
     chop.frequency.setTargetAtTime(16.12*power,t,.07);
     turbine.frequency.setTargetAtTime(89+206*power,t,.13);
     level.gain.setTargetAtTime(.62*power,t,.075);
   };
 }
 function init(){
   ctx=new AudioContext();master=ctx.createGain();master.gain.value=0;
   master.connect(ctx.destination);
   if(!familyOnly)music=scorePlayer(ctx,master,scores.park,{gap:1.85,changed:t=>onTrack?.(t?.title??'')});
   forest=ctx.createGain();forest.connect(master);coast=surf(ctx,master);
   rolling=ctx.createGain();rolling.gain.value=0;rolling.connect(master);
   bed(rolling,164,.8,.15,.14);bed(rolling,790,1.1,.048,.11);
   motor=ctx.createOscillator();motor.type='triangle';motor.frequency.value=45;
   const idle=ctx.createGain();idle.gain.value=.056;
   motor.connect(idle).connect(rolling);motor.start();
   animals=animalAudio(ctx,master);
   song=canopyCalls(ctx,source);
   if(!familyOnly)crests=reedCalls(ctx,forest,source);
   foley=impacts(ctx);
   // Diffuse stereo foliage continues even far from the bank.
   for(const side of [-1,1]){
     const pan=ctx.createStereoPanner();pan.pan.value=.78*side;pan.connect(forest);
     bed(pan,420+side*53,.83,.075,.066+side*.023);
     bed(pan,3650+side*390,6,.024,.22+side*.067);
   }
   river=source(17,0,0,4);canopy=source(-4,4,0,4);
   bed(river,370,.46,.22,.12);bed(river,2450,.7,.075,.34);
   bed(canopy,980,.64,.081,.16);bed(canopy,4800,.91,.038,.51);
 }
 function call(z,i,voice){
   lastCall=ctx.currentTime;
   if(voice?.pond)return soundGarden(ctx,source,position,voice);
   if(voice?.crest)return crests?.call(voice);
   if(voice?.sound==='step'){
     const {pos,mass}=voice;
     const light=mass<2;
     if(pos.distanceToSquared(position)>(light?700:2250))return;
     const pan=source(pos.x,.15,pos.z,light?3.9:11,'equalpower');
     return foley(light?'rustle':'step',pan,voice.rate??(.94+.13*Math.random())*(light?1.09:mass>4?.79:1));
   }
   if(voice?.sound==='farewell'){
     const {pos}=voice;
     const pan=source(pos.x,.88,pos.z,5);
     // A short, rising two-note contact call from the last calf.
     for(const [offset,seconds,note] of [[0,.22,432],[.25,.38,517]]){
       for(let j=1;j<=4;j++){
         const tone=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+.018+offset;
         tone.frequency.setValueAtTime(note*j*.67,start);
         tone.frequency.exponentialRampToValueAtTime(note*j,start+.06);
         tone.frequency.exponentialRampToValueAtTime(note*j*(offset?.62:.89),start+seconds);
         gain.gain.setValueAtTime(.0001,start);
         gain.gain.exponentialRampToValueAtTime(.089/(j*j),start+.032);
         gain.gain.exponentialRampToValueAtTime(.0001,start+seconds);
         tone.connect(gain).connect(pan);tone.start(start);tone.stop(start+seconds+.03);
         if(offset&&j===4)tone.onended=()=>pan.disconnect();
       }
     }
     return;
   }
   const p=voice?source(voice.pos.x,voice.pos.y,voice.pos.z,6,voice.sound==='patter'?'equalpower':'HRTF'):
     source((Math.random()>.5?1:-1)*(7+Math.random()*8),1.7,z-9+Math.random()*16,5);
   if(voice?.sound)return foley(voice.sound,p,voice.rate);
   if(voice){p.disconnect();p.connect(master)}
   const hz=(voice?.pitch??1)*([520,340,103,67,620][i]??additions[i-5].hz)*(.91+Math.random()*.21);
   const duration=voice?(voice.pitch>1?.31:i===7?1.57:.73):(hz>240)?.39:1.94;
   for(let j=0;j<3;j++){
     const osc=ctx.createOscillator(),amp=ctx.createGain(),f=hz*(j+1),start=ctx.currentTime+.025;
     osc.type='sine';osc.frequency.setValueAtTime(f*.83,start);
     osc.frequency.exponentialRampToValueAtTime(f*1.27,start+duration*.38);
     osc.frequency.exponentialRampToValueAtTime(f*.69,start+duration);
     amp.gain.setValueAtTime(.0001,start);
     amp.gain.exponentialRampToValueAtTime((voice?.052:hz>240?.064:.154)/(j+1),start+.18*duration);
     amp.gain.exponentialRampToValueAtTime(.0001,start+duration);
     osc.connect(amp).connect(p);osc.start(start);osc.stop(start+duration+.04);
     if(j===2)osc.onended=()=>p.disconnect();
   }
 }
 function tune(){
   if(!music||diving===under)return;
   if(under)bookmark=music.bookmark;
   music.tune(under?scores.submarine:scores.park,under?diveStart:bookmark);
   diving=under;
 }
 function sync(){
   if(!ctx)return;
   const active=enabled&&visible&&!document.hidden;
   master.gain.setTargetAtTime(active?.68:0,ctx.currentTime,.07);
   const audible=active&&musical&&musicLevel>0;
   music?.mix(mix*musicLevel);
   if(audible)tune();
   music?.allow(audible);
   if(audible)music?.play();
 }
 document.addEventListener('visibilitychange',sync);
 return {
   setVisible(v){visible=v;sync()},
   setMusic(v){musicLevel=v;sync()},
   scores,
   get recording(){return music?.track},
   cueMusic(room,index){
     const dive=room==='submarine';
     if(dive)diveStart={index};else bookmark={index};
     if(dive===diving)music?.tune(scores[room],{index});
   },
   // A phone may interrupt the context while another app is in front.
   // The next gesture can resume it without changing the mute preference.
   resume(){
     if(enabled&&ctx?.state!=='running')ctx.resume().catch(()=>{});
     if(enabled)music?.resume();
   },
   get musicEnabled(){return musical},
   toggleMusic(){
     musical=!musical;
     try{localStorage.setItem('zoo.music',musical?'on':'off')}catch{}
     sync();return musical;
   },
   toggle(){
     if(!ctx)init();
     enabled=!enabled;
     if(enabled)ctx.resume().catch(()=>{});
     sync();
     if(enabled)next=ctx.currentTime+.8;
     return enabled;
   },
   tick(cam,index,bank,beach=false,cycle=null,voices=null,drive=0,outing='',rotor=0,water=null){
     under=outing==='submarine';
     if(!enabled||!visible||!ctx||document.hidden)return;
     if(Math.abs(rotor-throttle)>.012||rotor!==throttle&&(rotor===0||rotor===1)){
       throttle=rotor;
       rotors??=airframe();rotors(rotor);
     }
     if(Math.abs(drive-rpm)>.014||(!drive&&rpm)){
       rpm=drive;
       motor.frequency.setTargetAtTime(45+26*drive,ctx.currentTime,.09);
       rolling.gain.setTargetAtTime(drive,ctx.currentTime,.08);
     }
     cam.getWorldPosition(position);cam.getWorldQuaternion(orientation);
     forward.set(0,0,-1).applyQuaternion(orientation);up.set(0,1,0).applyQuaternion(orientation);
     const l=ctx.listener,z=position.z;
     l.setPosition(position.x,position.y,z);
     l.setOrientation(forward.x,forward.y,forward.z,up.x,up.y,up.z);
     if(cycle!=null&&prev!=null&&cycle-prev<.5){
       for(const [time,x,hz] of [[1.51,2.22,1180],[2.69,1.87,915],[4.29,2.22,1320],[5.54,1.87,995],[6.86,2.1,1080]]){
         if(prev>=time||cycle<time)continue;
         const p=source(x,.32,-107.45,3),start=ctx.currentTime+.01;
         const bird=ctx.createOscillator(),gain=ctx.createGain();
         bird.frequency.setValueAtTime(hz*.71,start);
         bird.frequency.exponentialRampToValueAtTime(hz,start+.043);
         bird.frequency.exponentialRampToValueAtTime(hz*.48,start+.16);
         gain.gain.setValueAtTime(0,start);
         gain.gain.linearRampToValueAtTime(.054,start+.014);
         gain.gain.exponentialRampToValueAtTime(.0001,start+.16);
         bird.connect(gain).connect(p);bird.start(start);bird.stop(start+.18);
         bird.onended=()=>p.disconnect();
       }
     }
     const dive=outing==='submarine';
     if(musical&&musicLevel)tune();
     if(voices?.some(v=>!v.pos||position.distanceToSquared(v.pos)<50**2))lastCall=ctx.currentTime;
     mix=ctx.currentTime-lastCall<1.1?.48:dive?.72:outing==='garden'?.57:1;
     music?.mix(mix*musicLevel);
     if(dive&&!sub)sub=submerged(ctx,master,bed);
     sub?.(dive,position.y);
     const away=dive||!!beach||water?.surf>.64;
     crests?.background(index,away);
     animals(outing==='finale'?outing:outing?null:index===3?'rex':index===2?'triceratops':null,voices);
     if(voices)for(const voice of voices)if(!voice.clip)call(z,index,voice);
     prev=cycle;
     coast(beach,water?.surf);
     if(atSea!==away){
       atSea=away;forest.gain.setTargetAtTime(atSea?0:1,ctx.currentTime,.08);
     }
     if(away)return;
     song(position);
     // The garden has a fixed cascade across the pond.
     if(outing==='garden'){
       river.refDistance=9;river.setPosition(1,.1,-44.17);
     }else if(water){
       river.refDistance=5;river.setPosition(position.x,.1,water.channel??z-900);
     }else{
       river.refDistance=4;river.setPosition(bank(z)+1,.1,z-1.7);
     }
     const center=water?position.x:0;
     canopy.setPosition(center-3.8,4,z+1);
     if(ctx.currentTime>=trill){chorus(z,center);trill=ctx.currentTime+2.4+Math.random()*3.73}
     if(!outing&&index!==7&&index!==3&&index!==2&&ctx.currentTime>=next){call(z,index);next=ctx.currentTime+5.5+Math.random()*6}
   }
 };
}
