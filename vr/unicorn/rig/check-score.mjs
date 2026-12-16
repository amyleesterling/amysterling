// Confirm that removing per-sample sine and exponential calls doesn't
// change the instrument or cause an additional strike when a frame repeats.
import assert from 'node:assert/strict';
import {score} from '../procession-music.js';
const buffers=[];
let starts=0,played=0;
const param=()=>({value:0,setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){}});
const node=()=>({
  frequency:param(),Q:param(),pan:param(),gain:param(),delayTime:param(),
  connect(x){return x},start(){starts++}
});
const ctx={currentTime:0,createBufferSource:node,createDelay:node,createBiquadFilter:node,
  createStereoPanner:node,createGain:node,
  createBuffer(channels,length,rate){
    const data=new Float32Array(length);
    buffers.push({data,rate});
    return {getChannelData(){return data}};
  }};
const tune=score(ctx,node(),{});
const flight={air:1,distance:6,speed:1};
tune.update('flight',0,flight);
assert.equal(starts,5); // breeze and four notes
const notes=[50,62,69,57];
let error=0;
for(const [index,{data,rate}] of buffers.entries()){
  const sustain=index<2,hz=440*2**((notes[index]-69)/12);
  assert.equal(data.length,rate*(sustain?4.2:2.4));
  for(let i=0;i<data.length;i++){
    const t=i/rate,a=6.283185*hz*t;
    const env=Math.exp(-t*(sustain?.58:2.74));
    const x=Math.sin(a)+.38*env*Math.sin(2.002*a)+.187*env*env*Math.sin(3.011*a);
    const body=sustain?.43*Math.sin(a*1.003)+.28*Math.sin(a*.996):.15*Math.sin(4.023*a)*Math.exp(-8*t);
    const target=(x+body)*env*Math.min(1,t/(sustain?.31:.009),(data.length-i)/4300);
    error=Math.max(error,Math.abs(target-data[i]));
  }
}
assert.ok(error<1e-6,error);
for(const [phase,length] of [['flight',39],['butterfly',196.5]]){
  for(let frame=0;frame<length*24;frame++){
    const t=frame/24;
    ctx.currentTime=played/24;
    tune.update(phase,t,flight);
    const count=starts;
    tune.update(phase,t,flight);
    assert.equal(starts,count);
    played++;
  }
  tune.mute();
}
const count=buffers.length;
assert.ok(count>24&&count<80);
for(let frame=0;frame<39*24;frame++)tune.update('flight',frame/24,flight);
assert.equal(buffers.length,count);
console.log({played,starts,buffers:count,error});
