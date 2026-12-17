// On the zoo origin: await import('./check_safari.js')
// Decode through the same cache and exercise real loop sources across two joins.
import {library} from './safari-library.js?v=take1';
import {nearby} from './safari-cues.js?v=take1';
import {safariStage} from './safari-stage.js?v=take1';

function check(ok,message){if(!ok)throw Error(message)}
async function idle(bank){
 const start=performance.now();
 while(bank.loading){
   check(performance.now()-start<60000,'Timed out loading WAVs');
   await new Promise(r=>setTimeout(r,20));
 }
}

const stops=[[2,'','jeep'],[3,'','trail'],[7,'','jeep'],[8,'','side'],[11,'','baby'],
 [17,'','jeep'],[5,'finale','drive'],[5,'finale','flight']];
const loops=Object.keys(library).filter(k=>library[k].loop);
for(const rate of [44100,48000]){
 const ctx=new OfflineAudioContext(loops.length,37*rate,rate);
 const merge=ctx.createChannelMerger(loops.length);
 merge.connect(ctx.destination);
 const original=ctx.createBufferSource.bind(ctx);
 const inputs=new Map(),seen=new Set(),sources=[];
 ctx.createBufferSource=()=>{
   const src=original(),start=src.start.bind(src);
   src.start=(...args)=>{
     if(src.loop){
       const name=inputs.get(src.buffer);
       check(name&&!seen.has(name),'Unknown or duplicate layer '+name);
       check(src.loopStart===0&&src.loopEnd===src.buffer.duration,'Incorrect wrap '+name);
       seen.add(name);sources.push(src);src.connect(merge,0,loops.indexOf(name));
     }
     start(...args);
   };
   return src;
 };
 const sink=ctx.createGain();
 const stage=safariStage(ctx,{animals:sink,vehicle:sink,forest:sink,river:sink});
 const {bank}=stage;
 const checked=new Set();
 let total=0;
 for(const args of stops){
   bank.focus(...args);await idle(bank);
   for(const name of nearby(...args)){
     if(checked.has(name))continue;
     check(bank.has(name),'Could not load '+name);
     const meta=library[name],takes=new Set();
     for(let i=0;i<meta.takes;i++){
       const take=bank.take(name);
       check(take&&!takes.has(take),'Repeated take '+name);
       check(take.numberOfChannels===(meta.gain?2:1),'Wrong channel count '+name);
       check(Math.abs(take.duration-meta.seconds)<.0001,'Timing mismatch '+name);
       const data=take.getChannelData(0);
       let peak=0;
       for(let i=0;i<data.length;i++)peak=Math.max(peak,Math.abs(data[i]));
       check(peak>.001&&peak<1,'Silent or clipped '+name);
       if(name==='Glide-air')check(peak<.061,'Over-amplified glide');
       takes.add(take);total++;
       if(meta.loop)inputs.set(take,name);
     }
     check(bank.take(name)===takes.values().next().value,'Rotation failed '+name);
     checked.add(name);
   }
 }
 check(total===91&&checked.size===39,'Missing cues');
 stage.tick(5,'finale',0,1,'flight',true,false);
 stage.tick(5,'finale',.75,0,'drive',false,false);
 check(seen.size===7,'Missing loop '+[...seen]);
 // Freeze RPM for a sample-for-sample comparison across both wraps.
 // A real landing changes rotor speed and accelerates the tyres.
 for(const src of sources){
   src.playbackRate.cancelScheduledValues(0);
   src.playbackRate.setValueAtTime(1,0);
 }
 const rendered=await ctx.startRendering();
 for(const [j,name] of loops.entries()){
   // Chromium can round a 16 s WAV down by one frame when resampling
   // 48 kHz -> 44.1 kHz. Test the same exclusive end the source uses.
   const samples=rendered.getChannelData(j),n=sources.find(s=>inputs.get(s.buffer)===name).buffer.length;
   check(Math.abs(n-rate*library[name].seconds)<=1,'Unexpected loop size '+name);
   let delta=0,energy=0,step=0;
   for(let i=1;i<n;i++)step=Math.max(step,Math.abs(samples[i]-samples[i-1]));
   check(Math.abs(samples[n]-samples[n-1])<=step,'Click at wrap '+name);
   for(let i=n;i<samples.length;i++){
     delta=Math.max(delta,Math.abs(samples[i]-samples[i-n]));
     energy+=samples[i]**2;
   }
   check(delta<1e-5&&energy>.01,'Loop drift or dropped output '+name+' at '+rate+' Hz, error '+delta);
 }
 console.log('Safari',rate,'Hz,',total,'WAVs,',seen.size,'repeating layers and 26 three-take rotations passed');
}
