import * as T from 'three';
import {steps} from './steps.js?v=browse1';
import {remember} from './riverside.js?v=browse1';

// A speculative play bout. A smaller sibling watches from a separate
// foreground lane. Only the two equally sized animals meet.
const pi=Math.PI,right=pi/2,left=-right;
const impact=6.4,cycle=24;
const z=-.47,gap=.9411;
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);

function paths(j,h){
 if(j===1)return steps([
   [0,-1.26,.91,.51,.35],[2.72,.64,1.21,1.76],
   [4.47,1.63,1.02,2.69],[5.83,1.81,.94,4.39,1.04],
   [8.89,2.39,1.25,1.55],[10.89,2.67,1.23,2.99],
   [12.43,2.51,1.05,-1.42,.49],[16.51,-1.04,1.17,-1.47],
   [18.37,-1.83,1.28,-2.7,.47],[21.35,-1.83,1.28,.76],
   [23.61,-1.26,.91,.51],[cycle,-1.26,.91,.51]
 ],h,.462);

 const visitor=j===2,sign=visitor?1:-1,yaw=visitor?left:right;
 const approach=steps(visitor?[
   [0,6.81,-.08,left,2.94],[impact,sign*gap,z,yaw]
 ]:[
   [0,-.13,-.36,-1.27,.24],[1.99,-1.62,-.32,-1.69],
   [4.1,-1.68,z,right,.64],[impact,-gap,z,right]
 ],h,.46);

 // Run the short foot plan in reverse on recoil. Both noses keep
 // pointing inward while the rear foot steps back to catch the load.
 const recoil=sign*(gap+(visitor?.48:.34));
 const hop=steps([[0,recoil,z,yaw],[.91,sign*gap,z,yaw]],h,.385);
 const after=steps(visitor?[
   [7.31,recoil,z,yaw,.52],[9.73,recoil,z,2.16],
   [13.37,6.81,-.08,right,5.29],
   [24,6.81,-.08,left]
 ]:[
   [7.31,recoil,z,right,.99],[10.65,-.43,-.22,1.39,.53],
   [13.44,.62,-.32,1.58],[15.42,.62,-.32,-.12],
   [18.56,-1.51,-.35,-1.28,.51],[20.65,-1.51,-.35,1.52],
   [22.37,-.13,-.36,1.35],[24,-.13,-.36,-1.27]
 ],h,.43);
 return (actor,t)=>t<impact?approach(actor,t):t<7.31?hop(actor,7.31-t):after(actor,t);
}

export function sparring(actor,j,h){
 const route=paths(j,h);
 if(j===2){
   actor.name='Challenger';
   const m=actor.getObjectByProperty('isSkinnedMesh',true);
   // Keep the cornea shader in place on both copies.
   const original=m.material;
   m.material=original.clone();
   m.material.onBeforeCompile=original.onBeforeCompile;
   m.material.customProgramCacheKey=original.customProgramCacheKey;
   m.material.color.set(0xe3b897);
 }
 const front=['Neck','UpperNeck','Skull'].map(n=>actor.getObjectByName(n));
 const clip=remember(front);
 // Convert a nod around the animal's transverse axis to the local
 // bind frame of each joint, independently of the approach direction.
 const q=new T.Quaternion(),pole=new T.Vector3(1,0,0).applyQuaternion(actor.getWorldQuaternion(q));
 const joints=front.map((b,k)=>({
   b,rest:b.quaternion.clone(),angle:[.243,.286,.86][k],
   axis:pole.clone().applyQuaternion(b.parent.getWorldQuaternion(q).invert())
 }));
 let elapsed=0,active=false;
 return {
   position(node,t){
     elapsed=t%cycle;
     const state=route(node,elapsed);
     if(j===2)state.swingHalf=.201;
     return state;
   },
   restore(){if(active){clip.restore();active=false}},
   drop(){
     if(j===1)return .036*(ease(elapsed,6.24,6.46)-ease(elapsed,6.46,6.85));
     const t=elapsed-impact;
     return .021*(ease(t,-1.42,-.34)-ease(t,.23,.84))+.038*(ease(t,-.042,.091)-ease(t,.091,.49));
   },
   pose(){
     if(j===1)return;
     const t=elapsed-impact;
     const lock=ease(t,j===2?-1.26:-1.77,-.26)-ease(t,.12,.98);
     if(!lock)return;
     clip.save();active=true;
     // Lower the crown first, then drive it forward on the last step.
     // Both footprints stay planted as the legs absorb the bump.
     const dip=1.08-.32*ease(t,-.265,-.008)+.177*ease(t,.029,.187)-.36*ease(t,.18,.43);
     for(const {b,rest,angle,axis} of joints){
       b.quaternion.slerp(q.setFromAxisAngle(axis,angle*dip).multiply(rest),lock);
     }
   }
 };
}
export function greeting(root){
 let last=-Infinity;
 return (age,voices)=>{
   const t=age%cycle;
   if(last<impact&&t>=impact&&t<impact+.24){
     voices.push({sound:'knock',pos:root.localToWorld(new T.Vector3(0,.7,z))});
   }
   last=t;
 };
}
