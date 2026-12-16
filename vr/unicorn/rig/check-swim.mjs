import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){
 if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(name,context);
}});
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const T=await import('three'),{migration}=await import('../lagoon.js'),{reefFloor,reefClear}=await import('../reef-layout.js');
delete globalThis.document;
let frames=0,velocity=0,angular=0,separation=Infinity;
for(const [x,z,yaw] of [[0,-5,-.94],[0,-5,.8],[-1.58,-4.64,3.04],[1.5,-5.8,-3.09],[.3,-3.8,-1.1],[-.5,-6.2,2.4]]){
 for(const range of [5.65,6.81]){
   let beats=0,lastPose=-1;
   const f={pivot:new T.Group(),yaw,shade:{},pony:{update(clock,{turn,run,swim}){
     assert(clock>lastPose&&swim===1&&Math.abs(turn)<=.46&&run>=0&&run<=.83);
     lastPose=clock;beats++;
   }}};
   const camera=new T.PerspectiveCamera(),last=new T.Vector3(),aim=new T.Vector3();
   f.pivot.position.set(x,.42,z);
   const ride=migration(f);
   let i=0,previous=yaw;
   const fps=24;
   for(;i<130*fps;i++){
     if(ride(i/fps,f))break;
     const p=f.pivot.position;
     aim.copy(p);aim.y+=1.37;
     ride.follow(camera,f.yaw+.08,.13,range,aim);
     const eye=camera.position;
     angular=Math.max(angular,Math.abs(Math.atan2(Math.sin(f.yaw-previous),Math.cos(f.yaw-previous)))*fps*180/Math.PI);
     if(i>0)velocity=Math.max(velocity,eye.distanceTo(last)*fps);
     previous=f.yaw;last.copy(eye);frames++;
     separation=Math.min(eye.distanceTo(aim),separation);
     assert(reefClear(p.x,p.z,1.07),'body grazed a rock at '+i);
     assert(reefClear(eye.x,eye.z,.38),'camera entered a wall at '+i);
     assert(eye.y-reefFloor(eye.x,eye.z)>=1.3,'low camera');
     if(eye.x>17&&eye.x<39&&Math.abs(eye.z-28)<3.8)assert(eye.y-reefFloor(eye.x,eye.z)<3.15,'overhead jellyfish');
   }
   assert(i<130*fps&&i>110*fps,'ride duration');
   assert(i===Math.ceil(ride.duration*fps)&&beats===i+1,'one swimming pose per frame');
 }
}
console.log({frames,velocity,angular,separation});
assert(angular<94&&velocity<12&&separation>4.12,'abrupt camera or heading change');
