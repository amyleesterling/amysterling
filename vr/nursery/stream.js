import {course,passage,turnAngle} from './footwork.js?v=roar1';
import * as T from 'three';

const smooth=T.MathUtils.smoothstep;
const cycle=20;
const up=new T.Vector3(0,1,0),right=new T.Vector3(1,0,0);

// A pair of mirrored loops. Each calf turns into a separate lane to pass,
// rounds the far bank, then returns to the same meeting point.
export function streamGame(index,z,h,model){
 const sign=index?-1:1;
 const curve=new T.CatmullRomCurve3([
   [-.745,0],[-.43,.47],[.22,.69],[1.42,.68],[2.03,.29],
   [1.98,-.35],[1.38,-.65],[0,-.67],[-1.42,-.63],[-1.94,-.28],
   [-1.92,.22],[-1.52,.36],[-.96,.08],[-.745,0]
 ].map(([x,d])=>new T.Vector3(x*sign,.003,z+d*sign)));
 const direction=new T.Vector3();
 const route=course(f=>{
   const p=curve.getPointAt(f);
   const d=curve.getPointAt(Math.min(1,f+.023)).sub(curve.getPointAt(Math.max(0,f-.023)));
   const start=sign*Math.PI/2;
   const face=smooth(f,0,.06)*smooth(1-f,0,.06);
   return {x:p.x,z:p.z,yaw:start+face*turnAngle(Math.atan2(d.x,d.z)-start)};
 },h);
 const walk=passage(route,.34*h);
 const neck=model.getObjectByName('Neck'),skull=model.getObjectByName('Skull');
 const rotation=new T.Quaternion();
 function bend(bone,axis,radians){
   // Apply in the model's anatomical axes despite Blender's local bone rolls.
   bone.parent.getWorldQuaternion(rotation).invert();
   bone.rotateOnAxis(direction.copy(axis).applyQuaternion(rotation),radians);
 }
 const neckBase=neck.quaternion.clone(),skullBase=skull.quaternion.clone();
 let nod=0,look=0;
 return {
   position(actor,t){
     const u=((t+cycle-2.2)%cycle+cycle)%cycle;
     const elapsed=u-(index ? .48 : 0),duration=index ? 16.32 : 16.8;
     const f=T.MathUtils.clamp(elapsed/duration,0,1);
     // Ease to rest, with two changes of pace during the chase.
     const ramp=.09;
     const progress=f<ramp ? f*f/(2*ramp) : f>1-ramp ? 1-ramp-(1-f)**2/(2*ramp) : f-ramp/2;
     const q=progress/(1-ramp);
     const pace=q-.14*Math.sin(4*Math.PI*q)/(4*Math.PI);
     const greeting=(t+.1-index*.84)%cycle;
     nod=.24*(smooth(greeting,0,.4)-smooth(greeting,.45,.92));
     look=.24*Math.sin(2*Math.PI*pace);
     return walk(actor,pace);
   },
   restore(){
     neck.quaternion.copy(neckBase);
     skull.quaternion.copy(skullBase);
   },
   pose(){
     neckBase.copy(neck.quaternion);
     skullBase.copy(skull.quaternion);
     bend(neck,right,nod);
     bend(skull,up,look);
   }
 };
}
