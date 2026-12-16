// Original voices after Farke et al. 2013, table 11, and the Sandia
// nasal-passage reconstruction. A resonator is not a known call pitch.
const levels={summon:.32,answer:.30,peep:.125,pip:.135,hum:.26};
export function reedCalls(ctx,forest,source){
 const buffers={};
 const early=ctx.createDelay(.4),echo=ctx.createGain(),distance=ctx.createBiquadFilter();
 const drift=ctx.createStereoPanner();
 early.delayTime.value=.235;echo.gain.value=.29;
 distance.type='lowpass';distance.frequency.value=690;distance.Q.value=.36;
 distance.connect(drift).connect(forest);
 distance.connect(early).connect(echo).connect(forest);
 let far=ctx.currentTime+8,answer=false,enabled=true;
 function fetchCall(name){
   return fetch('assets/crest/'+name+'.mp3').then(r=>{
     if(!r.ok)throw Error('No crest sample');
     return r.arrayBuffer();
   }).then(b=>ctx.decodeAudioData(b)).catch(()=>null);
 }
 for(const k in levels)buffers[k]=fetchCall(k);
 async function call({crest,pos,offset=0}){
   const start=ctx.currentTime;
   const buffer=await buffers[crest];
   const elapsed=Math.max(0,ctx.currentTime-start+offset);
   if(!enabled||!buffer||elapsed>=buffer.duration||document.hidden)return;
   const src=ctx.createBufferSource(),amp=ctx.createGain();
   const pan=pos?source(pos.x,pos.y,pos.z,11):null;
   src.buffer=buffer;
   src.connect(amp).connect(pan??distance);
   const volume=pan?levels[crest]:.043;
   // Catch up if the first decoded buffer arrives slightly late.
   amp.gain.setValueAtTime(0,ctx.currentTime);
   amp.gain.linearRampToValueAtTime(volume,ctx.currentTime+.018);
   src.onended=()=>{amp.disconnect();pan?.disconnect()};
   src.start(0,elapsed);
 }
 function background(index,atSea){
   enabled=!atSea;
   if(index===7||atSea){far=ctx.currentTime+16;answer=false;return}
   if(ctx.currentTime<far)return;
   drift.pan.setTargetAtTime(answer?.58:-.63,ctx.currentTime,.12);
   call({crest:answer?'answer':'summon'});
   far=ctx.currentTime+(answer?32+Math.random()*33:3.55);
   answer=!answer;
 }
 return {call,background};
}
