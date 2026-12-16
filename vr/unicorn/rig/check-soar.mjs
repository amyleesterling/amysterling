// Exercise the flight camera from the full set of grazing positions on
// desktop and phone with headings near the atan2 wrap and the first bend.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){
 if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(name,context);
}});
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const T=await import('three'),{soar}=await import('../skyways.js');
const {V,islesFloor,trees}=await import('../ribbon-layout.js');
delete globalThis.document;
let frames=0,velocity=0,angular=0,eyeTurn=0,minimum=Infinity,best=Infinity;
const {atan2,sin,cos,abs,max,min,PI}=Math;
for(const [x,z,yaw] of [[-1.48,-3.61,.89],[-2.7,-5.4,-.01],[.4,-3.03,3.04],[-2.3,-3.95,-3.09],[-.44,-4.29,1.7]]){
 for(const range of [6.97,8.13]){
   const f={pivot:new T.Group(),yaw,pony:{update(){}},shade:{position:V(),material:{}}};
   const camera=new T.PerspectiveCamera(),last=V(),heading=V(),aim=V();
   f.pivot.position.set(x,0,z);
   const ride=soar(f);
   let i=0,previous=yaw;
   const fps=30;
   for(;i<=130*fps;i++){
     const done=ride(i/fps,f);
     const p=f.pivot.position;
     aim.copy(p);aim.y+=1.49;
     ride.follow(camera,f.yaw+.08,.13,range,aim);
     const eye=camera.position,direction=aim.clone().sub(eye).normalize();
     angular=max(angular,abs(atan2(sin(f.yaw-previous),cos(f.yaw-previous)))*fps*180/PI);
     if(i>0){
       velocity=max(velocity,eye.distanceTo(last)*fps);
       eyeTurn=max(eyeTurn,direction.angleTo(heading)*fps*180/PI);
     }
     heading.copy(direction);previous=f.yaw;last.copy(eye);frames++;
     minimum=min(eye.distanceTo(aim),minimum);
     assert(p.y>=(islesFloor(p.x,p.z)??-99)-.038,'low hooves '+i);
     assert(eye.y-(islesFloor(eye.x,eye.z)??-99)>1.28,'low camera '+i);
     for(const [a,b,h] of trees){
       const top=(islesFloor(a,b)??0)+h*.72;
       best=min(best,eye.distanceTo(V(a,top,b))-h*.5,p.distanceTo(V(a,top,b))-h*.5);
     }
     if(done)break;
   }
   assert(i<130*fps&&i>110*fps,'ride duration');
   assert(f.pivot.position.distanceTo(V(x,0,z))<.001,'home');
 }
}
console.log({frames,velocity,angular,eyeTurn,minimum,best});
assert(angular<66&&eyeTurn<69&&velocity<12&&minimum>5.88&&best>.49,'abrupt turn or crowded view');
