// Node 24. Read the quantized web assets through the game's GLTF loader.
// The loader leaves the skin, geometry, joint hierarchy and animation data
// intact. Texture decoding is checked in the browser.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {cast} from '../poses/cast.js';
import {MeshoptDecoder} from '../../egypt/meshopt.js';
registerHooks({resolve(id,context,next){
 if(id==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(id,context);
}});
const T=await import('three');
const {sculptLoader}=await import('./sculpt-loader.mjs');
const {visitAt}=await import('../visitor-book.js');
const loader=sculptLoader().setMeshoptDecoder(MeshoptDecoder);
const studio=process.env.VALE_STUDIO;
let frames=0,comparisons=0,maxDifference=0;
// Compare each joint in world space. Comparing key counts would miss
// adjusted gestures and reject tracks simplified during compression.
async function compareExport(row,scene,animations,skeleton){
 const file=String(row.n).padStart(2,'0')+' '+row.name+'.glb';
 const source=await loader.loadAsync(pathToFileURL(join(studio,file)));
 const mixers=[new T.AnimationMixer(scene),new T.AnimationMixer(source.scene)];
 const joints=skeleton.bones.map(b=>{
   const other=source.scene.getObjectByName(b.name);
   assert(other?.isBone,file+' missing '+b.name);
   return [b.matrixWorld.elements,other.matrixWorld.elements];
 });
 assert.equal(source.animations.length,animations.length,file);
 for(const clip of animations){
   const original=source.animations.find(a=>a.name===clip.name);
   const label=file+' '+clip.name;
   assert(original&&Math.abs(original.duration-clip.duration)<.0001,label+' timing');
   const actions=[clip,original].map((c,i)=>{
     const action=mixers[i].clipAction(c);
     action.clampWhenFinished=true;
     return action.setLoop(T.LoopOnce,1).reset().play();
   });
   for(let f=0;f<=Math.round(original.duration*30);f++){
     for(let i=0;i<2;i++){
       actions[i].time=f/30;mixers[i].update(0);mixers[i].getRoot().updateMatrixWorld(true);
     }
     for(let i=0;i<joints.length;i++){
       const [a,b]=joints[i];
       let error=0;
       for(let j=0;j<16;j++)error=Math.max(error,Math.abs(a[j]-b[j]));
       // Allow the small rotation error introduced by quaternion compression.
       if(!(error<.0005))assert.fail(label+' frame '+(f+1)+' '+skeleton.bones[i].name+' differs by '+error);
       maxDifference=Math.max(maxDifference,error);
       comparisons++;
     }
     frames++;
   }
   for(const a of actions)a.stop();
 }
 for(const mixer of mixers)mixer.uncacheRoot(mixer.getRoot());
}
const p=new T.Vector3(),w=new T.Vector4(),indices=new T.Vector4();
const distinct=new Set();
let count=0,bones=0,worst=0,vertices=0;
assert.equal(cast.length,32);
for(const row of cast){
 const key=row.key,q=new URL(row.url).searchParams;
 const venue=q.get('spot')||q.get('garden');
 assert(!distinct.has(key));distinct.add(key);
 if(key!=='moonowlet'){
   assert.equal(visitAt(q.get('place'),venue)?.key,key);
   assert.equal(q.get('guest'),key);
 }else assert(q.get('owl')==='1'&&q.get('place')==='grotto');
 const file=new URL('../poses/'+row.model,import.meta.url);
 if(file.searchParams.has('v')){
   const digest=createHash('sha256').update(readFileSync(file)).digest('hex');
   assert.equal(file.searchParams.get('v'),digest.slice(0,10),key+' stale model URL');
 }
 const {scene,animations}=await loader.loadAsync(file);
 assert.deepEqual(animations.map(a=>a.name),row.actions,key);
 assert(animations.length>=3&&row.live);
 const skins=[];
 scene.traverse(o=>{if(o.isSkinnedMesh)skins.push(o)});
 assert.equal(skins.length,1,key);
 const mesh=skins[0],sk=mesh.skeleton,g=mesh.geometry.attributes;
 assert.equal(sk.bones.length,row.bones,key);
 assert.equal(sk.boneInverses.length,row.bones,key);
 if(studio)await compareExport(row,scene,animations,sk);
 assert.equal(g.skinWeight.count,g.position.count,key);
 assert.equal(g.skinIndex.count,g.position.count,key);
 for(let i=0;i<g.position.count;i++){
   w.fromBufferAttribute(g.skinWeight,i);
   indices.fromBufferAttribute(g.skinIndex,i);
   assert(Math.abs(w.x+w.y+w.z+w.w-1)<.006,key+' weights at '+i);
   for(let j=0;j<4;j++){
     const v=w.getComponent(j);
     assert(v>=0&&v<=1);
     if(v>0)assert(sk.bones[indices.getComponent(j)]?.isBone,key+' joint at '+i);
   }
 }
 bones+=row.bones;vertices+=g.position.count;
 // Compare a uniform sample of actual posed vertices, including parent
 // transforms. Even a looping breath must move a point of the skin.
 const mixer=new T.AnimationMixer(scene),stride=Math.max(1,Math.floor(g.position.count/780));
 const sample=()=>{
   scene.updateMatrixWorld(true);sk.update();
   const points=[];
   for(let i=0;i<g.position.count;i+=stride){
     mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
     points.push(p.clone());
   }
   return points;
 };
 const rest=sample(),size=new T.Box3().setFromPoints(rest).getSize(p).length();
 for(const clip of animations){
   assert(row.cues[clip.name]?.length>0&&clip.duration>0,clip.name);
   const action=mixer.clipAction(clip);
   action.clampWhenFinished=true;action.setLoop(T.LoopOnce,1).reset().play();
   let motion=0,seam=0;
   for(let t=0;t<=16;t++){
     action.time=t*clip.duration/16;mixer.update(0);
     const frame=sample();
     for(let i=0;i<frame.length;i++){
       const d=frame[i].distanceTo(rest[i])/size;
       if(t===0||t===16)seam=Math.max(seam,d);
       motion=Math.max(motion,d);
     }
   }
   assert(motion>1e-5&&Number.isFinite(motion),key+' '+clip.name+' static or invalid');
   assert(seam<.0002,key+' '+clip.name+' neutral pose drift '+seam);
   worst=Math.max(seam,worst);action.stop();count++;
 }
 mixer.uncacheRoot(scene);
 console.log(key,row.bones,'bones',animations.length,'moves');
}
console.log({characters:cast.length,vertices,bones,moves:count,largestNeutralError:worst});
if(studio)console.log({frames,comparisons,maxDifference});
