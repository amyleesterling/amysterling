
// Original, speculative animal voices and coastal Foley. One reusable noise
// buffer, short envelopes and a separate bus that fades on leaving the beach.
export function surf(ctx,master,animals=master){
 const bus=ctx.createGain();
 bus.gain.value=0;bus.connect(master);
 const contacts=ctx.createGain();contacts.gain.value=0;contacts.connect(animals);
 const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
 const samples=noise.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 function wash(pan,hz,speed,level){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
   const lfo=ctx.createOscillator(),swell=ctx.createGain(),channel=ctx.createStereoPanner();
   channel.pan.value=pan;channel.connect(bus);lfo.frequency.value=speed;
   src.buffer=noise;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.66;
   amp.gain.value=level;swell.gain.value=level*.76;
   lfo.connect(swell).connect(amp.gain);src.connect(filter).connect(amp).connect(channel);
   lfo.start();src.start(0,Math.random()*3);
 }
 wash(-.73,380,.198,.16);wash(.76,506,.223,.14);
 wash(.57,2900,.311,.046);wash(-.52,4300,.305,.032);
 function at(point,reach=11){
   const p=ctx.createPanner();
   p.panningModel='HRTF';p.refDistance=reach;p.setPosition(point.x,point.y,point.z);p.connect(contacts);
   return p;
 }
 function note(out,type,delay,duration,hz,peak,end,level,attack=.22){
   const isNoise=type==='noise';
   const src=isNoise?ctx.createBufferSource():ctx.createOscillator();
   const env=ctx.createGain(),t=ctx.currentTime+.012+delay;
   const voice=isNoise?ctx.createBiquadFilter():src;
   if(isNoise){
     src.buffer=noise;src.connect(voice);voice.type='bandpass';voice.Q.value=.9;
   }else src.type=type;
   const f=voice.frequency;
   f.setValueAtTime(hz,t);f.exponentialRampToValueAtTime(peak,t+duration*.29);
   f.exponentialRampToValueAtTime(end,t+duration);
   env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(level,t+duration*attack);
   env.gain.linearRampToValueAtTime(level*.68,t+duration*.58);
   env.gain.exponentialRampToValueAtTime(.00001,t+duration);
   voice.connect(env).connect(out);
   if(isNoise)src.start(t,Math.random());else src.start(t);
   src.stop(t+duration+.01);
   src.onended=()=>{src.disconnect();voice.disconnect();env.disconnect()};
 }
 function impact(pos,wet,level){
   const out=at(pos,16);
   note(out,'sine',0,.47,82,49,31,.15*level,.045);
   note(out,'noise',0,.65,290,155,76,.35*level,.06);
   note(out,'noise',.036,.42,1100,1800,310,.107*level,.08);
   if(wet>.08){
     note(out,'noise',.02,.91,650,3300,650,.27*wet,.09);
     note(out,'noise',.08,1.24,1200,480,200,.28*wet);
   }
 }
 let last=-1,foot=-1,father=-1,active=false,volume=0;
 const pads=[-1,-1];
 return (state,air=0)=>{
   // At submersion, fade the existing wash on the shared land bus.
   const level=state?1:(air??volume);
   if(Math.abs(level-volume)>.012||!level&&volume){
     volume=level;bus.gain.setTargetAtTime(level,ctx.currentTime,.09);
   }
   if(active!==!!state){
     active=!!state;
     contacts.gain.setTargetAtTime(active?1:0,ctx.currentTime,.068);
     last=-1;foot=father=-1;
   }
   if(!state)return;
   const {time:u,head,body,chick,wet,phase}=state;
   if(u<last||u-last>.6){last=u-.04;foot=father=-1;pads.fill(-1)}
   const cross=x=>last<x&&u>=x;
   if(cross(6.85))impact(body,0,1.26);
   if(cross(11.95))note(at(head),'noise',0,1.23,330,720,265,.26);
   const step=Math.floor(phase*2);
   if(foot>=0&&step>foot)impact(body,wet,1-.82*wet);
   if(father>=0&&state.cobaltStep>father)impact(state.cobaltPosition,0,1.14);
   father=state.cobaltStep;
   if(state.landings)for(let j=0;j<2;j++){
     const contact=state.landings[j];
     if(pads[j]>=0&&contact>pads[j]){
       const p=at(j?state.pepper:chick,9);
       note(p,'noise',0,.162,j?630:720,330,120,.15,.037);
       note(p,'noise',.034,.25,2340,1520,440,.077,.074);
     }
     pads[j]=contact;
   }
   if(cross(19.6)||cross(31.8))impact(body,1,.32);
   // Shell-bed scuffs replace the forest landing cues.
   if(cross(4.5)||cross(17.4)||cross(31.2))note(at(chick),'noise',0,.31,750,1440,540,.074);
   foot=step;last=u;
 };
}
