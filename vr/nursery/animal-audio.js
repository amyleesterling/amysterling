import {duration,familyDuration} from './chorus.js?v=coast2';
import {voiceRole} from './safari-cues.js?v=canyon1';

const casts={rex:Object.keys(familyDuration),triceratops:['frill','coo'],finale:Object.keys(duration)};

// One spatial source per speaking head. A shared buffer cache serves the
// forest, beach and final drive. Seek on a jump, fade on a cut or pause.
export function animalAudio(ctx,master,stage){
 const sounds=new Map(),playing=new Map(),fallbacks=new Map();
 let serial=0;
 function warm(key){
   if(sounds.has(key))return;
   const file=key==='cobalt'?'assets/cobalt-call.mp3':'assets/calls/'+key+'.mp3';
   sounds.set(key,null);
   fetch(new URL(file,import.meta.url)).then(r=>{
     if(!r.ok)throw Error(key);
     return r.arrayBuffer();
   }).then(b=>ctx.decodeAudioData(b)).then(buf=>sounds.set(key,buf)).catch(()=>{});
 }
 // Provide a voiced grunt or a pair of contact peeps even on a slow
 // connection, before the richer recording has decoded.
 function backup(key){
   if(fallbacks.has(key))return fallbacks.get(key);
   const n=duration[key],buffer=ctx.createBuffer(1,Math.ceil(22050*n),22050);
   const samples=buffer.getChannelData(0);
   const high=n<1,base=({cinnamon:715,honey:932,pepper:589,cobalt:46,croon:58,sky:360,flock:510,trill:288,coo:371,pip:502,squeak:643})[key]??72;
   let phase=0;
   for(let j=0;j<samples.length;j++){
     const x=j/samples.length,u=high?x*2%1:x,t=j/22050;
     const arch=Math.sin(u*Math.PI)**1.6,air=2*Math.random()-1;
     phase+=base*(.79+.41*arch+.08*Math.sin(121*t)+.08*air)*Math.PI*2/22050;
     let a=Math.sin(phase)+.44*Math.sin(2*phase)+.14*Math.sin(3*phase);
     if(!high)a+=.61*Math.sin(phase*3.97)+.326*Math.sin(phase*7)+.19*air;
     samples[j]=key==='wings'?.14*arch*air:.57*arch*Math.tanh(a);
   }
   fallbacks.set(key,buffer);return buffer;
 }
 function off(s){
   if(s.ended){playing.delete(s.key);return}
   s.amp.gain.setTargetAtTime(0,ctx.currentTime,.014);
   s.src.stop(ctx.currentTime+.08);
   playing.delete(s.key);
 }
 function start(v,reuse){
   const {clip,age,key,rate,gain}=v;
   const role=voiceRole(v),dry=reuse?.dry??stage.bank.available(role);
   let buffer=reuse?.src.buffer;
   if(!buffer&&dry){
     buffer=stage.bank.take(role);
     if(!buffer)return;
   }else if(!buffer){
     if(v.dryOnly)return;
     warm(clip);
     buffer=sounds.get(clip)??backup(clip);
   }
   const offset=age;
   if(offset>=buffer.duration-.005)return;
   const now=ctx.currentTime,src=ctx.createBufferSource(),amp=ctx.createGain();
   const out=ctx.createPanner(),young=duration[clip]<1||clip==='giantCalf'||clip==='crestCalf';
   out.panningModel=dry&&playing.size<5?'HRTF':'equalpower';
   out.distanceModel='inverse';out.rolloffFactor=.74;
   out.refDistance=young?10:role?.startsWith('Giant-')?28:19;
   out.setPosition(v.pos.x,v.pos.y,v.pos.z);
   src.buffer=buffer;src.playbackRate.value=rate;
   amp.gain.value=0;
   const level=dry?(young?.45:clip==='cobalt'?.89:.75):(young?.24:clip==='cobalt'?.82:.78);
   amp.gain.setTargetAtTime(gain*level,now,.006);
   src.connect(amp).connect(out).connect(master);
   const s={src,amp,out,key,clip,rate,age,dry,origin:now-age/rate,serial};
   playing.set(key,s);
   src.onended=()=>{
     // Keep the gesture marked until it ends. A short take must never
     // start again just because the head remains raised a little longer.
     s.ended=true;
     src.disconnect();amp.disconnect();out.disconnect();
   };
   src.start(now,offset);
   return s;
 }
 return (family,voices,ear)=>{
   if(family)for(const key of casts[family]){
     if(!voiceRole({clip:key}))warm(key);
   }
   ++serial;
   if(voices)for(const v of voices){
     if(!v.clip)continue;
     let s=playing.get(v.key);
     // A flight may include several herds hundreds of metres apart.
     // Reserve the HRTF voices for nearby heads. Let a live call finish.
     if(!s&&family==='finale'&&ear&&v.pos.distanceToSquared(ear)>
       (voiceRole(v)?.startsWith('Giant-')?235:140)**2)continue;
     if(s&&(s.clip!==v.clip||s.rate!==v.rate||Math.abs((ctx.currentTime-s.origin)*s.rate-v.age)>.24)){
       // A long frame can put the pose behind the audio clock. Seeking
       // within the same call must keep the same take and timbre.
       const same=s.clip===v.clip&&v.age>=s.age;
       off(s);s=start(v,same?s:null);
     }else if(!s)s=start(v);
     if(!s)continue;
     s.serial=serial;s.age=v.age;
     if(!s.ended)s.out.setPosition(v.pos.x,v.pos.y,v.pos.z);
   }
   for(const s of playing.values())if(s.serial!==serial)off(s);
 };
}
