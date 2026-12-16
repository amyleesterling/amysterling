// Small, event-driven sounds for the invitation, the climb and the flight.
// The actual coach clock drives the feathers, wheel bells and touchdown.
export function coachSounds(ctx,out,noise){
  const room=ctx.createGain();room.connect(out);
  let mode='',last=-1,stride=0,halted=false;
  const feathers=[-1,-1];
  function voice(delay,pan,pitch,end,peak,attack,life,q=0){
    const t=ctx.currentTime+delay;
    const level=ctx.createGain(),stereo=ctx.createStereoPanner();
    stereo.pan.value=pan;
    const sound=q?ctx.createBufferSource():ctx.createOscillator();
    const tone=q?ctx.createBiquadFilter():sound;
    if(q){
      sound.buffer=noise;tone.type='bandpass';tone.Q.value=q;sound.connect(tone);
    }
    tone.frequency.setValueAtTime(pitch,t);
    tone.frequency.exponentialRampToValueAtTime(end,t+life);
    level.gain.setValueAtTime(.0001,t);
    level.gain.linearRampToValueAtTime(peak,t+attack);
    level.gain.exponentialRampToValueAtTime(.0001,t+life);
    tone.connect(level).connect(stereo).connect(room);
    if(q)sound.start(t,.142*(++stride%12));else sound.start(t);
    sound.stop(t+life+.01);
    sound.onended=()=>{sound.disconnect();if(q)tone.disconnect();level.disconnect();stereo.disconnect()};
  }
  function bell(hz,pan,volume){
    for(const [partial,weight,life] of [[1,1,.69],[2.015,.49,.4],[3.88,.24,.28]]){
      voice(0,pan,hz*partial,hz*partial*.997,weight*volume,.006,life);
    }
  }
  function boot(i,surface){
    const side=i%2?-.23:.23;
    // A rounded heel impact, the tread flexing under a shoe, then the toe.
    const plank=surface==='step',pitch=(plank?171:112)+13*Math.sin(i*1.56);
    voice(0,side,pitch*1.55,pitch*.7,.095,.009,.137);
    voice(.007,side,pitch*3.1,pitch*1.89,.7,.007,.136,4.4);
    voice(.049,side,plank?689:1804,plank?257:541,plank?.139:.25,.04,.234,1.28);
    if(plank)voice(.014,side,333-i*7,316-i*6,.036,.008,.255);
  }
  function latch(side){
    voice(0,side,1187,724,.64,.003,.061,2.4);
    voice(.052,side,492,318,1.3,.003,.112,3.7);
    bell(1175,side,.026);
  }
  function mute(){
    if(halted)return;
    halted=true;room.gain.setTargetAtTime(0,ctx.currentTime,.029);
  }
  function update(phase,age,cart,clock){
    if(halted){halted=false;room.gain.setTargetAtTime(1,ctx.currentTime,.042)}
    const before=phase===mode&&age>=last?last:-.001;
    const cross=at=>before<at&&age>=at&&age-at<.18;
    mode=phase;last=age;
    if(phase==='board'){
      const u=Math.max(0,Math.min(1,(age-.335)/6.01));
      if(Math.floor(u*14)!==Math.floor(Math.max(0,Math.min(1,(before-.335)/6.01))*14)&&age-before<.24)
        boot(Math.floor(u*14),'grass');
      if(cross(3.71))latch(-.38);
      if(cross(3.91))voice(0,-.43,281,589,.12,.145,1.14,12);
      for(const [index,at] of [7.584,7.851,8.119,8.386,8.75,9.24].entries()){
        if(cross(at))boot(index,index<4?'step':'rug');
      }
      if(cross(9.81))voice(0,.43,530,129,.36,.18,.81,6);
      if(cross(10.565))latch(.6);
    }else if(phase==='entrance'){
      for(const t of [1.15,2.34,3.68,4.29,5.62,6.22]){
        if(cross(t))bell(t<3?1568:1319,Math.sin(t)*.59,t<3?.014:.023);
      }
      if(cross(7.45))latch(.15);
    }else if(phase==='flight'){
      for(let i=0;i<2;i++){
        const offset=.89*i,beat=Math.floor((clock*4.28+offset)/6.283);
        if(beat!==feathers[i]&&cart.air>.11){
          const strength=.8-.28*Math.cos(clock*.91+.48*offset);
          voice(0,i?.61:-.61,1140,230,.42*cart.air*strength,.105,.65,1.17);
          voice(.062,i?.49:-.49,407,166,.59*cart.air*strength,.12,.61,1.61);
        }
        feathers[i]=beat;
      }
      for(const at of [13.6,18.1,22.64]){
        if(cross(at)){
          for(let i=0;i<6;i++){
            const f=783*2**([0,4,7,12,14,19][i]/12);
            voice(i*.071,.24*i-.6,f,f*1.01,.027,.024,.648);
          }
        }
      }
      if(cross(34.8))boot(0,'step');
      if(cross(34.98))boot(1,'step');
      if(cross(38.66))latch(.25);
    }else if(phase==='enter'){
      if(cross(.38))voice(0,0,125,71,.538,.517,2.05,2.7);
      if(cross(1.12))bell(391.995,0,.055);
    }else if(phase==='step'){
      if(cross(.06))latch(.61);
      for(const [i,t] of [1.05,1.34,1.62,1.91,2.33,2.76].entries())if(cross(t))boot(i,i<4?'step':'stone');
    }
  }
  return {update,mute};
}
