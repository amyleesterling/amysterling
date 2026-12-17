// A small original waltz, played from the same clock as the carriage.
// The plucks and breath are generated locally. On a pause no further
// notes are scheduled and the sound already in the room dies away.
const harmony=[
  [50,57,62,66,69,73], [47,54,59,62,66,69], [43,50,59,62,66,69], [45,52,57,61,64,71],
  [50,57,62,66,69,74], [49,57,61,64,69,76], [47,54,59,62,66,74], [43,50,59,62,67,74],
  [40,47,55,59,62,67], [45,52,57,62,64,69], [43,50,55,59,62,69], [45,52,57,61,64,69],
  [38,50,57,62,66,74]
];
const melody=[
  [69,0,74,0,76,78],[76,0,0,0,74,0],[71,0,74,0,69,0],[73,0,0,0,0,69],
  [74,0,78,0,81,0],[80,0,0,76,0,73],[78,0,76,0,74,0],[71,0,69,0,67,0],
  [67,0,71,0,74,0],[76,0,0,0,73,0],[74,0,71,0,67,0],[69,0,0,73,0,76],
  [74,0,0,0,0,0]
];
const frequency=note=>440*2**((note-69)/12);
// A struck string is a sum of damped sine partials. Advance each partial
// by a constant phase and decay, so the render loop never has to solve
// several hundred thousand trig functions at the moment of liftoff.
function addPartial(samples,step,loss,amplitude){
  const twiceCos=2*Math.cos(step);
  let prev=-Math.sin(step),current=0;
  for(let i=0;i<samples.length;i++){
    samples[i]+=current*amplitude;
    const next=twiceCos*current-prev;
    prev=current;current=next;amplitude*=loss;
  }
}
function string(ctx,note,sustain){
  const rate=24000,step=6.283185*frequency(note)/rate;
  const buffer=ctx.createBuffer(1,rate*(sustain?4.2:2.4),rate);
  const samples=buffer.getChannelData(0);
  const fall=Math.exp(-(sustain?.58:2.74)/rate);
  addPartial(samples,step,fall,1);
  addPartial(samples,step*2.002,fall*fall,.38);
  addPartial(samples,step*3.011,fall*fall*fall,.187);
  if(sustain){
    addPartial(samples,step*1.003,fall,.43);
    addPartial(samples,step*.996,fall,.28);
  }else addPartial(samples,step*4.023,fall*Math.exp(-8/rate),.15);
  const attack=rate*(sustain?.31:.009);
  for(let i=0;i<attack;i++)samples[i]*=i/attack;
  for(let i=1;i<4300;i++)samples[samples.length-i]*=i/4300;
  return buffer;
}
export function score(ctx,out,noise){
  const notes=new Map();
  let bar=-1,beat=-1,mode,hoof=-1;
  const room=ctx.createGain(),breeze=ctx.createGain(),filter=ctx.createBiquadFilter();
  const air=ctx.createBufferSource();air.buffer=noise;air.loop=true;
  filter.type='lowpass';filter.frequency.value=710;breeze.gain.value=0;
  air.connect(filter).connect(breeze).connect(room);air.start();room.connect(out);
  const echo=ctx.createDelay(),send=ctx.createGain();
  echo.delayTime.value=.36;send.gain.value=.22;room.connect(echo).connect(send).connect(out);
  // Each key is struck at most once per beat. The short soundboard decay
  // and two differently damped upper partials keep notes distinguishable.
  function key(note,volume,side,sustain=false){
    const id=note+(sustain?128:0);
    if(!notes.has(id))notes.set(id,string(ctx,note,sustain));
    const o=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner();
    o.buffer=notes.get(id);g.gain.value=volume;pan.pan.value=side;
    o.connect(g).connect(pan).connect(room);o.start();
    o.onended=()=>{o.disconnect();g.disconnect();pan.disconnect()};
  }
  function strike(index){
    const time=ctx.currentTime,side=index%2?1:-1;
    const filter=ctx.createBiquadFilter(),g=ctx.createGain(),pop=ctx.createBufferSource(),pan=ctx.createStereoPanner();
    pan.pan.value=side*.35;
    pop.buffer=noise;filter.type='bandpass';filter.frequency.value=434+side*68+83*Math.sin(index*.34);filter.Q.value=5;
    g.gain.setValueAtTime(.64,time);g.gain.exponentialRampToValueAtTime(.0001,time+.129);
    pop.connect(filter).connect(g).connect(pan).connect(room);pop.start(time,.14*(index%9),.14);
    pop.onended=()=>{pan.disconnect();pop.disconnect();g.disconnect();filter.disconnect()};
  }
  function mute(){
    if(mode===null)return;
    mode=null;room.gain.setTargetAtTime(0,ctx.currentTime,.051);breeze.gain.value=0;
  }
  function update(phase,t,cart,underscore=true){
    if(mode!==phase){
      mode=phase;bar=beat=hoof=-1;room.gain.setTargetAtTime(1,ctx.currentTime,.12);
    }
    const fly=phase==='flight',tour=phase==='butterfly';
    const a=fly?cart.air:tour?.41:0;
    breeze.gain.setTargetAtTime(.146*a,ctx.currentTime,.084);
    filter.frequency.value=640+240*Math.sin(t*4.28);
    if(phase==='entrance'||(fly&&a<.62)){
      const pulse=Math.floor(cart.distance*3.05);
      if(hoof!==pulse&&cart.speed>.15)strike(pulse);
      hoof=pulse;
    }
    if(!underscore)return;
    if(tour){
      // A slower celesta part with alternating bass and answering phrases.
      const i=Math.floor(t/4)%13,j=Math.floor(t*1.5)%6;
      if(i===bar&&j===beat)return;
      const chord=harmony[i];
      const movement=Math.floor(t/52),strong=movement%2===0;
      if(i!==bar)key(chord[0]+12,.052,-.33,true);
      const mid=melody[i][j];
      if(mid&&strong)key(mid+12,.032,.26);
      const arpeggio=strong?[2,4,3,5,4,3]:[1,3,5,3,4,2];
      if(j!==1||!strong)key(chord[arpeggio[j]]+(strong?0:12),.033,j%2?.37:-.27);
      bar=i;beat=j;
      return;
    }
    if(!fly)return;
    const i=Math.floor(t/3),j=Math.floor(t*2)%6;
    const chord=harmony[i];
    if(!chord||i===bar&&j===beat)return;
    if(bar!==i){
      key(chord[0],.113,-.11,true);
      key(chord[2],.037,.31,true);
    }
    const top=melody[i][j];
    if(top)key(top,.082,-.18);
    if(i<12||j<3)key(chord[[1,2,3,5,4,3][j]],.046,j%2?.36:-.33);
    bar=i;beat=j;
  }
  return {update,mute};
}
