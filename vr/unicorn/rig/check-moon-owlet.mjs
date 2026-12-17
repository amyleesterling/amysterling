// Measure the shipped skin over the entire envelope of the greeting, using
// the same GLB, joint transforms and index buffers as the live game.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,ctx,next){
 if(id==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(id,ctx);
}});
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three');
const {sculptLoader}=await import('./sculpt-loader.mjs');
const {moonSculpt,featheredFriend,actionPose}=await import('../moon-owlet.js');
const {habitats,grottoLife}=await import('../starcave-life.js');
const V=(...v)=>new T.Vector3(...v),M=()=>new T.Matrix4();
T.FileLoader.prototype.loadAsync=async url=>Uint8Array.from(readFileSync(new URL('../'+url,import.meta.url))).buffer;
const moon=await moonSculpt(sculptLoader()),{high,far}=moon;
assert.notEqual(high,far);
assert.equal(high.index,far.index);
assert.equal(high.drawRange.count,far.drawRange.start);
assert.equal(high.drawRange.count+far.drawRange.count,high.index.count);
assert(far.drawRange.count<high.drawRange.count/10);
const scene=new T.Group(),[nests]=habitats(),bird=nests[0];
const {mesh,pose}=featheredFriend(scene,moon,bird);
const bones=mesh.skeleton.bones,names=bones.map(b=>b.name);
assert.equal(names.length,14);
const {skinWeight:w,skinIndex:j,position,_zone}=high.attributes;
const n=position.count,used=new Set();
let variance=0;
for(let i=0;i<n;i++){
 let sum=0;
 for(let k=0;k<4;k++){
   const weight=w.getComponent(i,k);
   if(weight>0)used.add(names[j.getComponent(i,k)]);
   sum+=weight;
 }
 variance=Math.max(variance,Math.abs(sum-1));
}
assert(variance<.00001);
assert.deepEqual(used,new Set(names.filter(b=>b!=='Root')));
assert.equal(_zone.count,n);
scene.updateMatrixWorld(true);
const inverse=M().copy(mesh.matrixWorld).invert();
const base=bones.map(b=>M().multiplyMatrices(inverse,b.matrixWorld).invert());
const rest=Array.from({length:n},(_,i)=>mesh.getVertexPosition(i,V()));
const joints=Object.fromEntries(bones.map(b=>[b.name,b]));
const frames={Moonlight:192,Notice:59,Bow:38,Whistle:42,Twitch:37};
const reference=process.env.BLENDER_POSES?JSON.parse(readFileSync(process.env.BLENDER_POSES)):null;
let peakError=0,tested=0;
const transform=k=>M().multiplyMatrices(inverse,bones[k].matrixWorld).multiply(base[k]);
for(const [name,end] of Object.entries(frames)){
 const clip=moon.clips[name];
 assert.equal(clip.tracks.length,12,name);
 assert(Math.abs(clip.duration*30-end)<.0001);
 const samples=reference?.[name]||[[0],[Math.round(end*.43)],[end]];
 for(const [frame,expected] of samples){
  actionPose(joints,clip,frame/30);
  scene.updateMatrixWorld(true);
  for(let k=0;k<bones.length;k++){
   const got=transform(k);
   if(expected||frame===0||frame===end){
    const ideal=expected?expected[names[k]]:M().elements;
    for(let i=0;i<16;i++)peakError=Math.max(peakError,Math.abs(got.elements[i]-ideal[i]));
    tested++;
   }
  }
  if(frame>0&&frame<end&&frame===Math.round(end*.43)){
    assert(Math.abs(joints.Head.quaternion.w)<.999999||Math.abs(joints.TuftR.quaternion.w)<.999999);
  }
 }
}
console.log('Checked',tested,'joint transforms, maximum error',peakError);
assert(peakError<.00002);
const moved=rest.map(()=>V()),sides=[],indices=high.index.array;
for(let k=0;k<high.drawRange.count;k+=3)for(let i=0;i<3;i++){
 const a=indices[k+i],b=indices[k+(i+1)%3],d=rest[a].distanceTo(rest[b]);
 if(a<b&&d>.00061)sides.push([a,b,d]);
}
const fits=[];
let shortest=1,longest=1,bad=0,drift=0,count=0,eyedelta=0;
for(let i=0;i<48;i++){
 const t=i*.2793;
 bird.phase=t*1.778;
 bird.look=1.123*Math.cos(i*Math.PI/3);
 bird.tilt=.56*Math.cos(i*Math.PI/7);
 bird.awake=.87;bird.greet=t-(i%4)*.237;
 bird.count=Math.floor(i/4)%3+1;bird.called=t-(i%8)*.186;
 pose(t,i%2===1);
 assert.equal(mesh.geometry,i%2?far:high);
 scene.updateMatrixWorld(true);
 fits.push(bones.map((b,k)=>transform(k).toArray()));
 const head=M().fromArray(fits.at(-1)[names.indexOf('Head')]);
 for(let k=0;k<n;k++){
   const b=mesh.getVertexPosition(k,moved[k]);
   if(rest[k].y<.155)drift=Math.max(drift,rest[k].distanceTo(b));
   if(_zone.getZ(k)>.85)eyedelta=Math.max(eyedelta,rest[k].clone().applyMatrix4(head).distanceTo(b));
 }
 for(const [a,b,d] of sides){
   const factor=moved[a].distanceTo(moved[b])/d;
   shortest=Math.min(shortest,factor);longest=Math.max(longest,factor);
   if(factor<.69||factor>1.31)bad++;
   count++;
 }
}
if(process.env.OWLET_FIT)writeFileSync(process.env.OWLET_FIT,JSON.stringify([names,fits]));
console.log({n,triangles:[high,far].map(g=>g.drawRange.count/3),drift,eyedelta,shortest,longest,bad,count});
assert(drift<.00001&&eyedelta<.00001);
assert(shortest>.55&&longest<1.49&&bad/count<.0001);
const habitat=new T.Group(),calls=[];
const update=grottoLife(habitat,{moon,low:false,sound:{hoot:(p,i,size)=>calls.push([p.clone(),i,size])}});
const eye=V(4.079,1.54,-11.08),ray=new T.Ray(eye,bird.home.clone().add(V(0,.9*bird.size,0)).sub(eye).normalize());
const flock=habitat.children.filter(x=>x.isSkinnedMesh);
assert.equal(flock.length,nests.length);
for(let i=0;i<3;i++){
 update(i*2,eye);
 const reply=update.hello(ray,i*2);
 assert.ok(reply?.text);
 assert.equal(update.hello(ray,i*2+.5)?.text,undefined);
}
assert.deepEqual(calls.map(c=>c[1]),[0,1,2]);
assert.equal(update.hello(new T.Ray(eye,ray.direction.clone().negate()),8),undefined);
assert(flock.some(q=>q.visible&&q.geometry===high));
assert(flock.some(q=>q.visible&&q.geometry===far));
update(10,V(300,20,200));
assert.ok(flock.every(q=>!q.visible));
assert.equal(update.hello(ray,12),undefined);
console.log(nests.length,'perches, replies and distance culling passed');
