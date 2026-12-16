// The two heraldic horses share a relief on the outward-facing sides of
// the palace. No support or shadow projects through the stone arch.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({resolve(id,c,next){
  if(id==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(id.replace(/\?v=\w+$/,''),c);
}});
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const T=await import('three');
const {GLTFLoader}=await import('../../cretaceous/assets/GLTFLoader.js');
const {stonePair}=await import('../palace-glass.js');
const {gateZ,exitZ}=await import('../estate-plan.js');
delete globalThis.document;
const root=new T.Group();
const data=readFileSync(new URL('../assets/coach/guardians.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const model=scene.getObjectByProperty('isMesh',true),g=model.geometry;
const visible=stonePair(root,model);
const {position,normal,color}=g.attributes,p=new T.Vector3(),q=p.clone();
const limits=[0,0];let lo=Infinity,hi=0;
assert(g.index.count<=45000&&color.count===position.count);
for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i);q.fromBufferAttribute(normal,i);
  assert(Number.isFinite(q.length()));
  const index=p.x>0?1:0;
  const d=Math.hypot((Math.abs(p.x)-2.986)/1.30,(p.y-9.267)/1.444);
  limits[index]=Math.max(limits[index],d);
  lo=Math.min(lo,p.z);hi=Math.max(hi,p.z);
}
assert(lo>0&&hi<.44);
assert(limits.every(d=>d<.938&&d>.805),'Relief must fit inside the gold lip');
for(const z of [-180,exitZ-4.7,exitZ,-29,-22,gateZ,gateZ+8,61]){
  visible(p.set(1.4,2.7,z));root.updateMatrixWorld(true);
  const plaque=root.getObjectByName('The two guardians');
  if(z<gateZ+.59&&z>exitZ-.59){assert(!plaque.visible);continue}
  assert(plaque.visible);
  const box=new T.Box3().setFromObject(plaque);
  if(z>gateZ)assert(box.min.z>=gateZ+.63&&box.max.z<gateZ+1.1);
  if(z<exitZ)assert(box.max.z<=exitZ-.63&&box.min.z>exitZ-1.1);
}
console.log({limits,lo,hi,faces:g.index.count/3});
