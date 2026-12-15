import * as T from 'three';
import {steps} from './steps.js?v=browse1';
import {remember} from './riverside.js?v=browse1';

const ease=T.MathUtils.smoothstep,cycle=30;

// First a curious walk up to the hood. The calf looks back over the
// near shoulder while the adult follows it with her head.
function inspect(h){
 const walk=steps([
   [0,-1.81,2.68,-.47,.31],
   [3.85,-2.28,4.39,.12,.41],
   [7.52,-1.29,5.91,.37,2.14],
   [12.76,-1.22,6.04,1.37,.76],
   [16.76,-1.22,6.04,2.86],
   [20.12,-.53,4.67,2.91,.64],
   [23.75,-.45,3.18,-2.33,.64],
   [27.58,-1.81,2.68,-1.39,.31],
   [cycle,-1.81,2.68,-.47]
 ],h,.279);
 return {position:(actor,t)=>walk(actor,t%cycle)};
}

// Finish the look at the skull after the steps, head tilt and breathing.
// Keep the correction small and let the body lead a change of direction.
export function glance(actor,partner,young){
 const mesh=actor.getObjectByProperty('isSkinnedMesh',true);
 const skull=actor.getObjectByName('Skull'),other=partner.getObjectByName('Skull');
 const bind=mesh.skeleton.boneInverses[mesh.skeleton.bones.indexOf(skull)];
 const nose=new T.Vector3(0,0,1).transformDirection(mesh.bindMatrix).transformDirection(bind);
 const axis=new T.Vector3(),current=new T.Vector3(),goal=new T.Vector3(),origin=new T.Vector3();
 const local=new T.Quaternion();
 return (time,eye,turn,listen)=>{
   const t=time%cycle;
   const visitor=young&&eye?ease(t,6.33,7.6)-ease(t,9.72,10.83):0;
   const family=young?ease(t,13.41,14.98)-ease(t,16.32,17.67):
     ease(t,10.66,12.77)-ease(t,16.21,17.44);
   const weight=(visitor+family)*(1-listen);
   if(!weight)return;
   if(visitor)goal.copy(eye);
   else other.getWorldPosition(goal);
   goal.sub(skull.getWorldPosition(origin)).normalize();
   current.copy(nose).transformDirection(skull.matrixWorld);
   const cap=young?.45:.28;
   const angle=cap*Math.tanh(current.angleTo(goal)/cap)*ease(current.dot(goal),-.93,-.5);
   actor.getWorldQuaternion(local).invert();
   axis.crossVectors(current,goal).normalize().applyQuaternion(local).multiplyScalar(weight*angle);
   turn('Skull',axis.x,axis.y,axis.z);
 };
}

// Each target is the absolute turn of a cervical segment in the
// animal's anatomical basis. Distribute the change along the neck,
// leaving the shoulder and four feet still beneath the moving head.
const arc=[
 ['Neck',.18,.11],['Cervical2',.39,.28],
 ['Cervical3',.62,.51],['Cervical4',.88,.74],
 ['Cervical5',1.14,.93],['Cervical6',1.33,1.09],
 ['Cervical7',1.53,1.25],['UpperNeck',1.68,1.29],
 ['Skull',1.86,.72]
];
export function browse(actor,h,young){
 if(young)return inspect(h);
 const inverse=actor.getWorldQuaternion(new T.Quaternion()).invert();
 const joints=arc.map(([name,yaw,pitch])=>{
   const bone=actor.getObjectByName(name);
   const frame=bone.parent.getWorldQuaternion(new T.Quaternion()).premultiply(inverse);
   return {bone,yaw,pitch,frame,inv:frame.clone().invert()};
 });
 const clip=remember(joints.map(j=>j.bone));
 const rel=new T.Quaternion(),prev=new T.Quaternion(),target=new T.Quaternion(),e=new T.Euler();
 let saved=false;
 return {
   restore(){if(saved){clip.restore();saved=false}},
   pose(time){
     const t=time%cycle;
     const bend=ease(t,4.1,11.4)-ease(t,16.37,24.12);
     if(!bend)return;
     const roll=ease(t,10.82,12.7)-ease(t,13.33,15.92);
     clip.save();saved=true;
     prev.identity();
     for(const {bone,yaw,pitch,frame,inv} of joints){
       target.setFromEuler(e.set(pitch*bend,yaw*bend,bone.name==='Skull'?-.22*roll:0,'YXZ'));
       rel.copy(prev).invert().multiply(target).premultiply(inv).multiply(frame);
       bone.quaternion.premultiply(rel);
       prev.copy(target);
     }
   }
 };
}
