// The necklace and the score must survive a second visit, including a
// page reload. Only finished pieces should replace an existing keepsake.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){
  if(name.startsWith('./lagoon-gift.js?v='))return next('./lagoon-gift.js',context);
  return name==='three'?{shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href}:next(name,context);
}});
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(obj,key)=>obj[key]??(()=>{})});
globalThis.document={createElement(){return {getContext:()=>ctx}}};
const stash=new Map();
globalThis.localStorage={setItem:(k,v)=>stash.set(k,v),getItem:k=>stash.get(k),removeItem:k=>stash.delete(k)};
const T=await import('three');
const gift=await import('../lagoon-gift.js');
const {atelier,bench}=await import('../lagoon-atelier.js');
const {concert,musicAt}=await import('../lagoon-concert.js');
const scene=new T.Group(),lo={low:true};
const necklace=()=>atelier(scene,lo).gamePlay;
for(const shape of [0,1,2]){
  const play=necklace();
  const choose=(i,t)=>play.choose(i,t);
  choose(shape,1);choose((shape+1)%3,2);choose((shape+2)%3,3);
  const orig=gift.necklace.beads.slice();
  assert.equal(orig.length,[28,34,26][shape]);
  choose(1,4);
  for(let i=0;i<orig.length;i++){
    choose(0,5+i);choose(1,5.5+i);
    assert.equal(gift.necklace.beads[i],(orig[i]+1)%4);
  }
  choose(2,51);
  const fresh=await import('../lagoon-gift.js?reload='+shape);
  assert.deepEqual(fresh.necklace,gift.necklace);
  const returned=necklace();
  assert(returned.prompt.includes('Welcome back'));
  returned.choose(2,64);assert(!gift.necklace);
  assert.equal(stash.size,0);
}
const tune=[0,1,2,2,0,1,0,2];
const notes=[];
let trio=concert(scene,lo);
for(const [i,n] of tune.entries())trio.gamePlay.choose(n,i);
trio=concert(scene,{low:false,sound:{sing(p,hz){notes.push(hz)}}});
assert.match(trio.gamePlay.prompt,/remember/);
trio.gamePlay.choose(0,10);
for(let f=0;f<142;f++)trio.tick(10+f/30,musicAt);
assert.deepEqual(notes,tune.map(i=>[392,493.8833,587.3295][i]));
trio.gamePlay.choose(2,16);
assert.equal(stash.size,0);
for(const [i,value] of ['{','null',JSON.stringify({shape:0,color:0,jewel:2,beads:[4]}),
    JSON.stringify({shape:1,color:1,jewel:3,beads:Array(34).fill(-1)})].entries()){
  stash.set('vale.pearl-necklace.1',value);
  assert.equal((await import('../lagoon-gift.js?bad='+i)).necklace,null);
}
Object.defineProperty(globalThis,'localStorage',{get(){throw Error('no cookies')}});
const blocked=await import('../lagoon-gift.js?blocked');
assert.equal(blocked.necklace,null);
const play=necklace();
for(const t of [1,2,3])play.choose(0,t);
assert.equal(gift.necklace.beads.length,28);
assert.doesNotThrow(()=>atelier(scene,lo).tick(10,bench));
console.log('88 pearl changes, page restores, note playback, reset and blocked storage passed.');
