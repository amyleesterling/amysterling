// Cycle through every whistle phase and all four swimming lanes.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const T=await import('three');
const {swim,shoal,whistle}=await import('../koi.js');
const {sin,cos,max,min,PI,hypot}=Math;
let peak=0,minimum=9,closest=9,post=100,surface=9;
const a=new T.Object3D(),before=new T.Object3D();
const points=Array.from({length:32},()=>new T.Vector3());
function pose(o,i,t,age){
  const {call,rate}=whistle(age);
  swim(o,i,t,call,rate);
}
for(let k=0;k<510;k++)for(let j=1;j<36;j++){
  const t=k*.231+j*.31,age=j*.31;
  for(let i=0;i<32;i++){
    pose(a,i,t,age);pose(before,i,t-.01,age-.01);
    const d=a.rotation.y-before.rotation.y;
    peak=max(peak,100*Math.abs(Math.atan2(sin(d),cos(d)))*180/PI);
    const p=a.position;
    minimum=min(minimum,p.distanceTo(before.position)*100);
    points[i].copy(p);
    post=min(post,Math.abs(p.x)-2.15);
    surface=min(surface,-p.y-a.scale.x*.225);
    for(let n=0;n<i;n++){
      const q=points[n],dx=p.x-q.x,dz=p.z-q.z;
      if(Math.abs(dx)<closest&&Math.abs(dz)<closest)closest=min(closest,hypot(dx,dz));
    }
  }
}
console.log({peak,minimum,closest,post,surface});
for(const low of [true,false]){
  const g=new T.Group(),animate=shoal(g,low);
  animate(5,1.35);
  assert.equal(g.children.length,2);
  const [model]=g.children;
  const triangles=model.count*model.geometry.index.count/3;
  console.log({low,triangles});
  assert.ok(model.instanceMatrix.array.every(Number.isFinite));
  for(const field of Object.values(model.geometry.attributes))assert.ok(field.array.every(Number.isFinite));
}
assert.ok(peak<114&&minimum>.22);
assert.ok(closest>1.45&&post>.80&&surface>0);
