// Run with Node from any directory. No browser or editor needed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../../cretaceous/assets/three.module.js';
import {locomotion,offset,stance,stride} from '../gait.js';

const ids=Object.keys(JSON.parse(fs.readFileSync(new URL('./landmarks.json',import.meta.url))));
assert.equal(ids.length,17);
for(const id of ids){
 const raw=fs.readFileSync(new URL('../assets/'+id+'.glb',import.meta.url));
 const j=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)));
 assert.equal(j.skins[0].joints.length,28);
 assert.deepEqual(j.animations.map(a=>a.name),['Walk','Gallop']);
 const attr=j.meshes[0].primitives[0].attributes;
 const w=j.accessors[attr.WEIGHTS_0],v=j.bufferViews[w.bufferView];
 const i=j.accessors[attr.JOINTS_0];
 const base=28+raw.readUInt32LE(12),start=base+v.byteOffset,indices=base+j.bufferViews[i.bufferView].byteOffset;
 assert.equal(w.componentType,5121);assert(w.normalized);
 assert.equal(w.count,j.accessors[attr.POSITION].count);
 for(let k=0;k<w.count;k++){
   let sum=0;
   for(let z=0;z<4;z++){
     sum+=raw[start+4*k+z];assert(raw[indices+4*k+z]<28);
   }
   assert.equal(sum,255);
 }
 const bones=j.skins[0].joints.map(i=>{
   const b=new T.Bone();b.name=j.nodes[i].name;b.position.fromArray(j.nodes[i].translation);return b;
 });
 bones.forEach((b,i)=>j.nodes[i].children?.forEach(k=>b.add(bones[k])));
 const solve=locomotion(Object.fromEntries(bones.map(b=>[b.name,b])));
 const feet=bones.filter(b=>b.name.endsWith('_Hoof'));
 assert.equal(feet.length,4);
 const origin=feet.map((b,k)=>{
   assert(b.parent.name.endsWith('_Fetlock'));
   assert(b.parent.parent.name.endsWith(k<2?'_Carpus':'_Hock'));
   assert(b.parent.parent.parent.name.endsWith(k<2?'_Elbow':'_Stifle'));
   return b.getWorldPosition(new T.Vector3());
 });
 const lengths=bones.map(b=>b.position.length());
 for(const run of [0,.5,1])for(let step=0;step<240;step++){
   const cycle=step/240;
   solve({walk:1,cycle,run,tuck:0,graze:0});
   bones[0].updateMatrixWorld(true);
   for(let i=8;i<bones.length;i++){
     assert(Math.abs(bones[i].position.length()-lengths[i])<1e-6);
     assert(Number.isFinite(bones[i].quaternion.w));
   }
   feet.forEach((b,k)=>{
     const p=b.getWorldPosition(new T.Vector3()).sub(origin[k]);
     assert(p.y>=-.0001,id+' under floor');
     const phase=(cycle+offset(k,run))%1;
     if(phase<=stance(run)){
       p.z-=(stance(run)*.5-phase)*stride(run);
       assert(p.length()<.0001,id+' stance drift');
     }
   });
 }
 console.log(id,'passed');
}
