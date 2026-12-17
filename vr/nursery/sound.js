import {narrator} from './name-guide.js?v=holo1';
import {scorePlayer} from '../score-player.js?v=roost1';
import {soundGarden} from './garden-sounds.js?v=herb1';
import {submerged} from './sub-audio.js?v=dive1';
import {animalAudio} from './animal-audio.js?v=sprig1';
import {safariStage} from './safari-stage.js?v=quiet1';
import {impacts} from './impacts.js?v=crest1';
import {canopyCalls} from './canopy.js';
import {additions} from './floodplain.js?v=crest1';
import {surf} from './surf.js?v=dive1';
import * as T from 'three';

// The instrumental pieces stream from the zoo, one at a time.
// Keep the natural soundscape active when a visitor turns just music off.
const auditions=[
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
export function soundscape({familyOnly=false,onTrack,audition=false,sunbreak=false}={}){
 // Optional soundcheck selections belong to this visit only.
 const scores={park:auditions.slice(0,audition?undefined:1),submarine:underwater.slice(),
   meadow:[{url:'assets/music/sunbreak.mp3',gain:.46,fadeIn:.194,title:'Sunbreak'}]};
 const picks={park:null,submarine:null};
 let room='park',playingRoom='park',meadowClock=null,holdScore=false;
 let names,music,musical=false,lastCall=-10;
 let listeningStop=false,settleMusic=0;
 let under=false,musicLevel=.64,mix=1,session=null;
 const wantsScore=()=>musical||sunbreak&&room==='meadow';
 const listening=()=>enabled&&visible&&(session?session.visibilityState==='visible':!document.hidden);
 // Music is an explicit choice on each visit. A previous mix cannot enable it.
 let prev=null,song,foley,animals,safari;
 const buses={},levels={habitat:1,vehicle:0,animals:1,guide:.85};
 // Vehicle effects are opt-in. Ignore the old engine mix on a returning visit.
 const gainKey=key=>'zoo.gain.'+(key==='vehicle'?'vehicle.v2':key);
 if(!familyOnly)for(const key of Object.keys(levels)){
   try{
     const v=localStorage.getItem(gainKey(key));
     if(v!==null&&v!==''&&+v>=0&&+v<=1)levels[key]=+v;
   }catch{}
 }
 function setLevel(key,value){
   if(!Object.hasOwn(levels,key)||!Number.isFinite(value))return;
   levels[key]=T.MathUtils.clamp(value,0,1);
   if(key==='guide')names?.enable(levels.guide>0&&listening());
   buses[key]?.gain.setTargetAtTime(levels[key],ctx.currentTime,.025);
   try{localStorage.setItem(gainKey(key),String(levels[key]))}catch{}
 }
 let ctx,master,land,forest,coast,sub,atSea=false,river,visible=true,enabled=false;
 const position=new T.Vector3(),orientation=new T.Quaternion(),forward=new T.Vector3(),up=new T.Vector3();
 function source(x,y,z,reach,pan='HRTF',dest=forest){
   const p=ctx.createPanner();
   p.panningModel=pan;p.distanceModel='inverse';p.refDistance=reach;p.rolloffFactor=1.15;
   p.setPosition(x,y,z);p.connect(dest);return p;
 }
 const local=(x,y,z,reach,pan)=>source(x,y,z,reach,pan,buses.animals);
 function bus(out,volume=1){
   const g=ctx.createGain();g.gain.value=volume;g.connect(out);return g;
 }
 function init(){
   ctx=new AudioContext();master=ctx.createGain();master.gain.value=0;
   master.connect(ctx.destination);
   if(!familyOnly)music=scorePlayer(ctx,master,scores.park,{gap:1.85,changed:t=>onTrack?.(t?.title??'')});
   for(const [key,level] of Object.entries(levels))buses[key]=bus(master,level);
   if(!familyOnly)names=narrator(ctx,buses.guide);
   land=bus(buses.habitat);
   forest=bus(land);coast=surf(ctx,land,buses.animals);
   const distant=bus(forest,.39);
   song=canopyCalls(ctx,(x,y,z,r)=>source(x,y,z,r,'equalpower',distant));
   foley=impacts(ctx);
   river=source(17,0,0,4);
   safari=safariStage(ctx,{...buses,river,forest});
   animals=animalAudio(ctx,buses.animals,safari);
 }
 function call(i,voice){
   if(voice?.pond)return soundGarden(ctx,source,position,voice);
   if(safari.sound(voice,i,position)||voice.dryOnly||voice.sound==='glide')return;
   if(voice.crest)return;
   if(voice?.sound==='step'){
     const {pos,mass}=voice;
     const light=mass<2;
     if(pos.distanceToSquared(position)>(light?700:2250))return;
     const pan=local(pos.x,.15,pos.z,light?3.9:11,'equalpower');
     return foley(light?'rustle':'step',pan,voice.rate??(.94+.13*Math.random())*(light?1.09:mass>4?.79:1));
   }
   if(voice?.sound==='farewell'){
     const {pos}=voice;
     const pan=local(pos.x,.88,pos.z,5);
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
   const p=local(voice.pos.x,voice.pos.y,voice.pos.z,6,voice.sound==='patter'?'equalpower':'HRTF');
   if(voice?.sound)return foley(voice.sound,p,voice.rate);
   const hz=(voice.pitch??1)*([520,340,103,67,620][i]??additions[i-5].hz)*(.91+Math.random()*.21);
   const duration=voice.pitch>1?.31:i===7?1.57:.73;
   safari.follow(p,voice.anchor,duration+.08);
   for(let j=0;j<3;j++){
     const osc=ctx.createOscillator(),amp=ctx.createGain(),f=hz*(j+1),start=ctx.currentTime+.025;
     osc.type='sine';osc.frequency.setValueAtTime(f*.83,start);
     osc.frequency.exponentialRampToValueAtTime(f*1.27,start+duration*.38);
     osc.frequency.exponentialRampToValueAtTime(f*.69,start+duration);
     amp.gain.setValueAtTime(.0001,start);
     amp.gain.exponentialRampToValueAtTime(.052/(j+1),start+.18*duration);
     amp.gain.exponentialRampToValueAtTime(.0001,start+duration);
     osc.connect(amp).connect(p);osc.start(start);osc.stop(start+duration+.04);
     if(j===2)osc.onended=()=>p.disconnect();
   }
 }
 function tune(){
   if(!music||playingRoom===room)return;
   if(playingRoom==='park')picks.park=music.bookmark;
   const start=room==='meadow'?{index:0,time:meadowClock??0}:picks[room];
   playingRoom=room;
   music.tune(scores[room],start);
 }
 function sync(){
   if(!ctx)return;
   const active=listening();
   names?.enable(active&&levels.guide>0);
   master.gain.setTargetAtTime(active?.68:0,ctx.currentTime,.07);
   if(!active){safari?.hush();animals?.(null,null)}
   const audible=active&&wantsScore()&&musicLevel>0&&!listeningStop&&!holdScore;
   music?.mix(listeningStop?0:mix*musicLevel);
   if(audible)tune();
   music?.allow(audible);
   if(audible)music?.play();
 }
 document.addEventListener('visibilitychange',sync);
 return {
   identify(id,playing=true){names?.visit(id,playing)},
   pronounce(id){return names?.say(id)},
   get speaking(){return !!names?.speaking},
   prepareDive(){if(ctx&&listening())safari.bank.warm('Submerged')},
   setVisible(v){visible=v;sync()},
   session(next){
     session?.removeEventListener('visibilitychange',sync);
     session=next;session?.addEventListener('visibilitychange',sync);
     sync();
   },
   setLevel,get levels(){return {...levels}},
   setMusic(v){musicLevel=v;sync()},
   scores,
   get recording(){return music?.track},
   cueMusic(target,index){
     picks[target]={index};
     if(target===playingRoom)music?.tune(scores[target],{index});
   },
   // A phone may interrupt the context while another app is in front.
   // The next gesture can resume it without changing the mute preference.
   resume(){
     if(enabled&&ctx?.state!=='running')ctx.resume().catch(()=>{});
     if(enabled)music?.resume();
   },
   get musicEnabled(){return wantsScore()},
   toggleMusic(){
     musical=!wantsScore();sunbreak=false;
     sync();return musical;
   },
   toggle(){
     if(!ctx)init();
     enabled=!enabled;
     if(enabled)ctx.resume().catch(()=>{});
     sync();
     return enabled;
   },
   tick(cam,index,bank,beach=false,cycle=null,voices=null,drive=0,outing='',rotor=0,water=null,mode='',inside=false,scoreTime=null){
     under=outing==='submarine';
     const next=under?'submarine':outing==='finale'?'meadow':'park';
     const film=next==='meadow'&&!mode;
     const held=film&&(!voices||scoreTime>=69.2);
     const retune=room!==next||holdScore!==held;
     const changeSelection=sunbreak&&room!==next;
     room=next;holdScore=held;meadowClock=film?scoreTime:null;
     if(changeSelection)onTrack?.(scores[room][0].title);
     // Leave the entire Velociraptor visit to Pip, Fern and their surroundings.
     // Fade before pausing the single media element. A quick departure cancels
     // the pause and never writes to the visitor's Music switch or volume.
     const quiet=index===4&&!outing;
     if(listeningStop!==quiet){
       listeningStop=quiet;
       clearTimeout(settleMusic);
       if(quiet&&music){
         music.mix(0);
         settleMusic=setTimeout(()=>{if(listeningStop)music.allow(false)},480);
       }else sync();
     }else if(retune)sync();
     if(!ctx)return;
     if(!listening()){
       // Finish an underwater fade even when the visitor surfaces on mute.
       if(!under)sub?.(false,0,true);
       return;
     }
     const paused=!voices||under&&water?.cut;
     safari.tick(index,outing,drive,rotor,mode,inside,paused);
     cam.getWorldPosition(position);cam.getWorldQuaternion(orientation);
     forward.set(0,0,-1).applyQuaternion(orientation);up.set(0,1,0).applyQuaternion(orientation);
     const l=ctx.listener,z=position.z;
     l.setPosition(position.x,position.y,z);
     l.setOrientation(forward.x,forward.y,forward.z,up.x,up.y,up.z);
     if(cycle!=null&&prev!=null&&cycle-prev<.5){
       for(const [time,x,hz] of [[1.51,2.22,1180],[2.69,1.87,915],[4.29,2.22,1320],[5.54,1.87,995],[6.86,2.1,1080]]){
         if(prev>=time||cycle<time)continue;
         const p=local(x,.32,-107.45,3),start=ctx.currentTime+.01;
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
     if(wantsScore()&&musicLevel&&!listeningStop&&!holdScore){
       tune();
       if(meadowClock!==null)music?.follow(meadowClock);
     }
     if(levels.animals&&voices?.some(v=>v.pos&&!v.sound&&position.distanceToSquared(v.pos)<50**2)){
       lastCall=ctx.currentTime;
       if(voices.some(v=>v.pos&&!v.sound&&position.distanceToSquared(v.pos)<20**2))safari.close(.13);
     }
     mix=names?.speaking?.23:levels.animals&&(ctx.currentTime-lastCall<1.1||safari.greeting)?.48:under?.72:outing==='garden'?.57:1;
     if(!listeningStop)music?.mix(mix*musicLevel);
     if(under&&!sub)sub=submerged(ctx,buses,land,safari.bank);
     sub?.(under,position.y,paused);
     animals(outing==='finale'?outing:outing?null:index===3?'rex':index===2?'triceratops':null,voices,position);
     if(voices)for(const voice of voices)if(!voice.clip)call(index,voice);
     prev=cycle;
     // Let the same land bus carry either the forest or the surf through
     // the waterline. No land positions are updated against the dive camera.
     if(under){coast(null,null);return}
     const away=!!beach||water?.surf>.64;
     coast(beach,water?.surf);
     if(atSea!==away){
       atSea=away;forest.gain.setTargetAtTime(atSea?0:1,ctx.currentTime,.08);
     }
     if(away)return;
     if(index!==17&&mode!=='flight'&&ctx.currentTime>3.5&&ctx.currentTime-lastCall>2.2)song(position);
     // The garden has a fixed cascade across the pond.
     if(outing==='garden'){
       river.refDistance=9;river.setPosition(1,.1,-44.17);
     }else if(water){
       river.refDistance=5;river.setPosition(position.x,.1,water.channel??z-900);
     }else{
       river.refDistance=4;river.setPosition(bank(z)+1,.1,z-1.7);
     }
   }
 };
}
