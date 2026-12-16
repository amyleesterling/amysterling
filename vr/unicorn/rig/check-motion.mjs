// Run with Node 24. Exercise the browser's live posing code and GPU input
// skin, including the reflected Raspberry, without a browser or network.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import {offset,stance,stride} from '../gait.js';
import {manner} from './manners.js';

const url=name=>new URL(name,import.meta.url);
registerHooks({resolve(specifier,context,next){
 if(specifier==='three')return {url:url('../../cretaceous/assets/three.module.js').href,shortCircuit:true};
 return next(specifier,context);
}});
const T=await import('three');
const {GLTFLoader}=await import('../../cretaceous/assets/GLTFLoader.js');
const {raspberry}=await import('../raspberry.js');
const parser=new GLTFLoader();
const loader={loadAsync(uri){
 // Leave all skin, vertex, node and clip data intact. Skip WebP decoding
 // in this in-memory copy because Node has no browser ImageBitmap.
 const data=fs.readFileSync(url('../'+uri.split('?')[0]));
 const size=data.readUInt32LE(12),json=JSON.parse(data.subarray(20,20+size));
 for(const mesh of json.meshes)for(const prim of mesh.primitives)delete prim.material;
 delete json.images;delete json.textures;delete json.materials;
 data.fill(32,20,20+size);data.write(JSON.stringify(json),20);
 return parser.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
}};

const ids=Object.keys(JSON.parse(fs.readFileSync(url('./landmarks.json'))));
const performances=new Set();
for(const id of ids){
 const pony=await raspberry(loader,id),mesh=pony.meshes[0];
 const {position,skinWeight,skinIndex}=mesh.geometry.attributes;
 const feet=mesh.skeleton.bones.filter(b=>b.name.endsWith('_Hoof'));
 const pads=feet.map(()=>[]);
 for(let i=0;i<position.count;i++){
   let sum=0;
   for(let k=0;k<4;k++)sum+=skinWeight.getComponent(i,k);
   assert(Math.abs(sum-1)<1e-5,id+' live weights');
   if(position.getY(i)>.023)continue;
   const leg=feet.indexOf(mesh.skeleton.bones[skinIndex.getX(i)]);
   if(leg!==-1)pads[leg].push(i);
 }
 const low=pads.map(indices=>{
   assert(indices.length>0,id+' missing sole');
   return indices.reduce((a,b)=>position.getY(a)<position.getY(b)?a:b);
 });
 const track=new T.Group(),point=new T.Vector3();
 track.add(pony.root);
 const last=feet.map(()=>point.clone()),locked=feet.map(()=>false);
 for(const [run,turn] of [[0,0],[1,0],[0,1],[0,-1],[.5,.35]]){
   // A stride can be forward, a pure pivot in either direction, or a
   // combination. Compare consecutive skinned points after one warmup.
   const step=stride(run)*pony.height;
   let peak=0,contacts=0;
   for(let frame=0;frame<120;frame++){
     const cycle=frame/60;
     track.rotation.y+=turn*step/(.46*pony.height*60);
     const travel=(1-Math.abs(turn))*step/60;
     track.position.x+=travel*Math.sin(track.rotation.y);
     track.position.z+=travel*Math.cos(track.rotation.y);
     pony.update(cycle,{walk:1,run,cycle,track});
     track.updateMatrixWorld(true);
     if(frame<60)continue;
     for(let k=0;k<4;k++){
       const planted=(cycle+offset(k,run))%1<=stance(run);
       mesh.getVertexPosition(low[k],point).applyMatrix4(mesh.matrixWorld);
       if(planted){
         assert(Math.abs(point.y)<.0001,id+' floating sole');
         if(locked[k]&&frame>60){
           assert(last[k].distanceTo(point)<.0001,id+' planted hoof slid');
           contacts++;
         }
         last[k].copy(point);
       }
       locked[k]=planted;
       peak=Math.max(peak,point.y);
       for(let n=0;n<pads[k].length;n+=3){
         mesh.getVertexPosition(pads[k][n],point).applyMatrix4(mesh.matrixWorld);
         assert(point.y>=-.0001,id+' toe below ground');
       }
     }
   }
   assert(peak>.025&&contacts>50,id+' incomplete steps');
 }
 // Maribel makes a brisk half-turn before each leg of the guided walk.
 // Test a low render rate, including a held frame as if the trip paused.
 if(id==='maribel'){
   const onFloor=feet.map(()=>false);
   for(let frame=0;frame<16;frame++){
     const cycle=frame/5;
     track.rotation.y=cycle*stride(1)/.46;
     const state={walk:1,cycle,run:1,track};
     pony.update(cycle,state);track.updateMatrixWorld(true);
     if(frame<5)continue;
     for(let k=0;k<4;k++){
       mesh.getVertexPosition(low[k],point).applyMatrix4(mesh.matrixWorld);
       onFloor[k]=Math.abs(point.y)<.0001;
       last[k].copy(point);
     }
     assert(onFloor[0]||onFloor[1],'turn without fore support');
     assert(onFloor[2]||onFloor[3],'turn without hind support');
     pony.update(cycle,state);track.updateMatrixWorld(true);
     for(let k=0;k<4;k++){
       mesh.getVertexPosition(low[k],point).applyMatrix4(mesh.matrixWorld);
       assert(last[k].distanceTo(point)<.0001,'paused pivot moved');
     }
   }
 }
 // Check both ends of the actual triangle edges. Ignore sub-3mm edges
 // on the unit-height model, where quantisation dominates the ratio.
 const rest=Array.from({length:position.count},(_,i)=>new T.Vector3().fromBufferAttribute(position,i));
 const posed=rest.map(()=>new T.Vector3());
 const tri=mesh.geometry.index.array;
 if(id==='lark'){
   // The four new patches use the extra strip on the right of the atlas.
   // Their perimeter must stay attached through banking, stepping and flight.
   const uv=mesh.geometry.attributes.uv,source=new Map(),joins=[];
   for(let i=0;i<position.count;i++){
     const key=rest[i].toArray().join();
     if(uv.getX(i)<6/7)source.set(key,i);
     else if(source.has(key))joins.push([source.get(key),i]);
   }
   assert.equal(joins.length,127,'wingless coat seams');
   assert(rest.every(({x,y,z})=>!(z<-.012&&z>-.27&&y>.48&&Math.abs(x)>.134)),'folded feathers remain');
   for(let frame=0;frame<240;frame++){
     const u=frame/240,air=Math.sin(u*Math.PI)**2;
     pony.update(12*u,{tuck:air,air,walk:1-air,cycle:5*u,turn:.34*Math.cos(11*u)});
     track.updateMatrixWorld(true);
     for(const [a,b] of joins){
       mesh.getVertexPosition(a,posed[a]);mesh.getVertexPosition(b,posed[b]);
       assert(posed[a].distanceTo(posed[b])<1e-6,'seam opened during flight');
     }
   }
 }
 let worst=1;
 for(const state of [{graze:1},{tuck:1},{tuck:1,air:1},{nuzzle:1},{turn:.46,bow:1,pet:1},{walk:1,cycle:.23,run:1}]){
   pony.update(2,state);track.updateMatrixWorld(true);
   for(let i=0;i<posed.length;i++)mesh.getVertexPosition(i,posed[i]);
   for(let i=0;i<tri.length;i+=3)for(let k=0;k<3;k++){
     const a=tri[i+k],b=tri[i+(k+1)%3];
     const length=rest[a].distanceTo(rest[b]);
     if(length<.003)continue;
     worst=Math.max(worst,posed[a].distanceTo(posed[b])/length);
   }
 }
 assert(worst<2.5,id+' local skin stretch '+worst);
 // Signature of each pause independent of the common breathing and blink.
 const gesture=[.4,.75,1.25,1.94,2.54,3.15].map(rest=>{
   const at=manner(id,rest,{rest}),baseline=manner(id,rest,{});
   return ['paw','roll','neck','yaw','eyes'].map(k=>Math.round(100*(at[k]-baseline[k])));
 });
 assert(gesture.flat().some(Boolean),id+' missing idle');
 performances.add(JSON.stringify(gesture));
 console.log(id,'passed, maximum sampled edge ratio',worst.toFixed(2));
}
assert.equal(performances.size,ids.length);

// Dedicated flight skins are checked by check-pegasi.mjs and check-coach.cjs.
