import assert from 'node:assert/strict';
import {voice,frequency} from '../tiny-orchestra.js';
const rate=32000;
const energy=(d,from=0,count=d.length)=>Math.sqrt(d.slice(from,from+count).reduce((r,v)=>r+v*v,0)/count);
function amplitude(d,f){
 let real=0,imag=0;
 for(let i=0;i<rate*.58;i++){
   const a=(2*Math.PI*f*i)/rate;
   real+=d[i]*Math.cos(a);imag+=d[i]*Math.sin(a);
 }
 return Math.hypot(real,imag);
}
for(const inst of ['bells','harp','drums']){
 let head=1,tail=0,contrast=Infinity;
 for(let i=0;i<8;i++){
   const data=voice(inst,i,rate);
   assert(data.every(n=>Number.isFinite(n)&&Math.abs(n)<=1.0001));
   assert.equal(Math.abs(data[0]),0);
   const a=energy(data,0,rate*.1),b=energy(data,data.length-rate*.07,rate*.07);
   assert(a>.06&&b<.0025&&b*80<a);
   head=Math.min(head,a);tail=Math.max(tail,b);
   if(inst!=='drums'){
     const f=frequency(i)*(inst==='harp'?1:2);
     const q=amplitude(data,f)/Math.max(amplitude(data,f*1.06),amplitude(data,f/1.06));
     contrast=Math.min(contrast,q);
     assert(q>16,inst+' key '+i+' indistinct');
   }
 }
 console.log(inst,'First 100ms RMS',head.toFixed(3),'tail',tail.toFixed(5),'pitch contrast',contrast.toFixed(1));
}

import {songbook,saveKey} from '../garden-score.js';
const memory=new Map(),heard=[];
const store=()=>({getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)});
const make=where=>songbook(n=>heard.push(n),()=>{},where||store);
let song=make();
song.play('record');song.press(3);song.frame(.133);song.press(5);
song.frame(8);song.press(7);song.play('record');
assert.deepEqual(JSON.parse(memory.get(saveKey)),[[3,0],[5,.133],[7,3]]);
song=make();heard.length=0;song.play('again');
song.frame(.18);assert.deepEqual(heard,[3]);
song.frame(.125);assert.deepEqual(heard,[3]);
song.frame(.09);assert.deepEqual(heard,[3,5]);song.frame(4);assert.deepEqual(heard,[3,5,7]);
song.play('record');song.finish();assert.equal(song.size,3);
song.play('record');for(let i=0;i<32;i++)song.press(i%8);
assert.equal(song.size,32);assert.equal(song.mode,'free');
for(let i=0;i<5;i++){
 heard.length=0;song.play('echo');song.frame(8);assert.equal(song.mode,'echo');
 const phrase=heard.slice();
 song.press((phrase[0]+1)%8);assert.equal(song.hint,phrase[0]);
 for(const n of phrase){assert.equal(song.hint,n);song.press(n)}
 assert.equal(song.mode,'free');
}
assert.match(song.line(),/all five/);
for(const invalid of [']','[[0,1]]','[[2,0],[3,5000]]','[null]','[[0,0],[8,0]]','[["1",0]]']){
 memory.set(saveKey,invalid);assert.equal(make().size,0);
}
const local=make(()=>{throw Error('private window')});
local.play('record');local.press(1);local.play('again');assert.equal(local.size,1);
console.log('Verified tempo, song length, five echoes and unavailable storage.');
