import {audioFile} from './asset-retry.js?v=duet23';
// The hoof callback fires on a real toe contact. Reuse two short pieces
// of the garden noise buffer for the strike and the quiet scuff after it.
export function footsteps(ctx,position,noise,originZ){
  let last=-1,pulse=0;
  return (foot,x,z,y)=>{
    const t=ctx.currentTime;
    if(t-last<.076)return;
    last=t;pulse=(pulse+1)%13;
    const at=position({x,y,z});
    const local=z-originZ;
    const wood=Math.abs(x+87)<2.1&&Math.abs(local+165)<20.4||
      Math.abs(x-86)<2.4&&local> -247&&local< -230;
    for(const k of [0,1]){
      const start=t+k*.026;
      const hit=ctx.createBufferSource(),e=ctx.createGain(),f=ctx.createBiquadFilter();
      const pitch=(foot<2?1.11:.86)+.08*Math.sin(pulse*2.8);
      f.type='bandpass';f.Q.value=k?1.35:5.8;
      f.frequency.value=(k?1350:wood?302:586)*pitch;
      hit.buffer=noise;
      e.gain.setValueAtTime(k?.046:wood?.78:.52,start);
      e.gain.exponentialRampToValueAtTime(.0001,start+(k?.157:.086));
      hit.connect(f).connect(e).connect(at);
      hit.start(start,pulse*.17+k*.085,k?.18:.09);
      hit.onended=()=>{hit.disconnect();f.disconnect();e.disconnect();if(k)at.disconnect()};
    }
  };
}

// The recording is small and optional. Keep only one source even across
// pause, mute, replay and a delayed first decode.
export function musicBox(ctx,out,filename){
  let clip,source,level,ticket,reading=false,offset=0,blocked=false,ended=false;
  function fade(){
    if(!source)return;
    level.gain.setTargetAtTime(0,ctx.currentTime,.016);
    source.stop(ctx.currentTime+.088);
    source=level=null;
  }
  function play(){
    if(blocked||!reading||!clip||ended||source||offset>=clip.duration)return;
    const song=ctx.createBufferSource(),gain=ctx.createGain();
    source=song;level=gain;
    const now=ctx.currentTime;
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(1.32,now+.073);
    song.buffer=clip;song.connect(gain).connect(out);song.start(now,offset);
    song.onended=()=>{
      song.disconnect();gain.disconnect();
      if(source===song){source=level=null;reading=false;ended=true}
    };
  }
  async function load(){
    const request=new AbortController();
    ticket=request;
    try{
      const file=await audioFile(filename,{signal:request.signal});
      if(!file.ok)return;
      const audio=await ctx.decodeAudioData(await file.arrayBuffer());
      if(request.signal.aborted)return;
      clip=audio;play();
    }catch{
      // The visual ending and the chick calls still work offline.
    }
  }
  return {
    get performing(){return reading&&!ended},
    update(age,run){
      if(!ticket)load();
      if(age==='prepare')return;
      if(age<offset)ended=false;
      if(age<offset||!run)fade();
      offset=age;reading=run;
      play();
    },
    mute(value){
      blocked=value;
      if(value)fade();
    },
    dispose(){
      reading=false;ticket?.abort();fade();clip=null;
    }
  };
}
