
// Original, speculative animal voices and coastal Foley. One reusable noise
// buffer, short envelopes and a separate bus that fades on leaving the beach.
export function surf(ctx,master){
 const bus=ctx.createGain();
 bus.gain.value=0;bus.connect(master);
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
   p.panningModel='HRTF';p.refDistance=reach;p.setPosition(point.x,point.y,point.z);p.connect(bus);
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
 function rumble(pos,d){
   const out=at(pos,17);
   note(out,'noise',0,d,250,610,154,.35);
   note(out,'noise',.12,d*.79,116,177,80,.46);
   for(let i=1;i<=6;i++){
     const k=i*(.986+Math.random()*.028);
     note(out,i===1?'triangle':'sine',.04,d*.96,50*k,77*k,36*k,.155/i);
   }
   note(out,'noise',d*.51,d*.58,1320,860,250,.098);
 }
 function peep(pos){
   const out=at(pos);
   for(let i=0;i<2;i++){
     note(out,'sine',i*.19,.22,640,1060-i*210,480,.049);
     note(out,'noise',i*.19,.2,1600,2800,930,.073);
   }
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
 // The call is a local recording of the synthesis in roar.py. Decode it
 // once, independently of the render loop. Seek or fade when replaying.
 let clip,loading,voice;
 const start=33.92;
 function silence(){
   if(!voice)return;
   voice.amp.gain.setTargetAtTime(0,ctx.currentTime,.018);
   voice.src.stop(ctx.currentTime+.11);
   voice=null;
 }
 function cobalt(point,age){
   if(!loading){
     loading=fetch(new URL('assets/cobalt-call.mp3',import.meta.url))
       .then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
       .then(buffer=>{clip=buffer}).catch(()=>{clip=null});
   }
   if(age<0||age>4.2){silence();return}
   if(voice&&Math.abs(ctx.currentTime-voice.time-age)>.29)silence();
   if(!voice&&clip&&age<clip.duration-.09){
     const src=ctx.createBufferSource(),amp=ctx.createGain(),out=at(point,19);
     src.buffer=clip;amp.gain.value=.82;
     src.connect(amp).connect(out);
     voice={src,out,amp,time:ctx.currentTime-age};
     src.onended=()=>{
       if(voice?.src===src)voice=null;
       src.disconnect();amp.disconnect();out.disconnect();
     };
     src.start(ctx.currentTime,age);
   }
   if(voice)voice.out.setPosition(point.x,point.y,point.z);
 }
 let last=-1,foot=-1,father=-1,active=false;
 return state=>{
   if(active!==!!state){
     active=!!state;bus.gain.setTargetAtTime(active?1:0,ctx.currentTime,.09);
     last=-1;foot=father=-1;
   }
   if(!state){silence();return}
   const {time:u,head,body,chick,pepper,wet,phase}=state;
   if(u<last||u-last>.6){last=u-.04;foot=father=-1}
   const cross=x=>last<x&&u>=x;
   cobalt(state.cobaltHead,u-start);
   if(!clip&&cross(start+.46))rumble(state.cobaltHead,2.74);
   if(cross(.94)||cross(9.34)||cross(24.04))rumble(head,u<4?2.28:1.81);
   if(cross(3.4)||cross(10.97)||cross(26.43)||cross(36.3)||cross(44.2)||cross(58.67))peep(chick);
   if(cross(6.85))impact(body,0,1.26);
   if(cross(11.95))note(at(head),'noise',0,1.23,330,720,265,.26);
   const step=Math.floor(phase*2);
   if(foot>=0&&step>foot)impact(body,wet,1-.82*wet);
   if(father>=0&&state.cobaltStep>father)impact(state.cobaltPosition,0,1.14);
   father=state.cobaltStep;
   if(cross(19.6)||cross(31.8))impact(body,1,.32);
   // Shell-bed scuffs and answering peeps replace the forest landing cues.
   if(cross(4.5)||cross(17.4)||cross(31.2))note(at(chick),'noise',0,.31,750,1440,540,.074);
   if(cross(6.4)||cross(21.4)||cross(35.2)||cross(40.5)||cross(57.4))peep(pepper);
   foot=step;last=u;
 };
}
