// Node 22.15+. Run the actual Brook, Skipper and fox skins and their
// lower detail topology. The centre of each pad must hold during stance.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
const T=await import('three');
const {sculptLoader}=await import('./sculpt-loader.mjs');
const {fox}=await import('../foxglove-family.js');
const {menagerie,distanceSets,detailRange}=await import('../fur-light.js');
const fauna=await menagerie(sculptLoader(),'brook','skipper','vixen','foxkit');
const bytes=readFileSync(new URL('../assets/roost-distance.bin',import.meta.url));
distanceSets(fauna,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length));
for(const {geometry:g} of Object.values(fauna)){
  const n=g.attributes.position.count;
  assert(g.index.array.every(i=>i<n));
  detailRange(g,false);
  const near=g.drawRange.count;assert(near>=95000*3);
  detailRange(g,true);
  assert.equal(g.drawRange.start,near);
  assert(g.drawRange.count>=30000&&g.drawRange.count<near*.2);
  detailRange(g,false);assert.equal(g.drawRange.start,0);
}

const group=new T.Group(),f=[0,1,2].map(i=>fox(group,i,{fauna}));
const kits=group.children.slice(1);
assert.equal(kits[0].geometry,kits[1].geometry);
assert.notEqual(kits[0].skeleton,kits[1].skeleton);
let high=0,planted=0,maxSlip=0,minSibling=Infinity;
const pos=new T.Vector3(),last=new Map();
for(let j=0;j<=21*90;j++){
  const t=j/90;
  f.forEach(o=>o.animate(t,t));
  group.updateMatrixWorld(true);
  minSibling=Math.min(minSibling,f[1].center.distanceTo(f[2].center));
  for(const m of kits)for(const bone of m.skeleton.bones){
    assert(bone.matrixWorld.elements.every(Number.isFinite));
    if(!bone.name.startsWith('Pad'))continue;
    bone.getWorldPosition(pos);
    if(j===0)last.set(bone,{prev:pos.clone(),floor:pos.y,on:true});
    const pad=last.get(bone);
    high=Math.max(high,pos.y-pad.floor);
    assert(pos.y>=pad.floor-.00012);
    const down=Math.abs(pad.floor-pos.y)<.00002;
    if(down&&pad.on){maxSlip=Math.max(maxSlip,pad.prev.distanceTo(pos));planted++}
    pad.prev.copy(pos);pad.on=down;
  }
}
console.log('Fox kits ·',planted,'planted contacts, max step slip',(maxSlip*1000).toFixed(2),'mm · head clearance',minSibling.toFixed(2),'m');
assert(high>.062&&minSibling>1.35&&planted>5500&&maxSlip<.0006);
