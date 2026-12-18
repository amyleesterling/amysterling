import * as T from 'three';
import {group,shadow} from '../cretaceous/field.js';
import {plumage} from './plumage.js?v=holo1';
import {footwork} from './footwork.js?v=spit1';
import {steps} from './steps.js?v=spit1';
import {remember} from './riverside.js?v=stride1';
import {canyon} from './canyon.js?v=coast2';

// The Blender clips are in standing heights. The actor travels in metres.
// Each chick has its own rhythm. Sorrel bounds across the clearing once
// for every two rounds of practice, then walks back behind both chicks.
const family=[
 ['sorrel',1.15,.92,-.68,-1.51],
 ['fern',.428,-.91,.18,1.20],
 ['pip',.365,-.23,.71,.24]
];
function bound(scene,actor,h,x,z,yaw){
 const travel=1.73,dx=travel*Math.sin(yaw),dz=travel*Math.cos(yaw);
 const walk=steps([
   [6.2,x+dx,z+dz,yaw],
   [7.52,x+dx,z+dz,-2.84],
   [8.97,-1.04,-1.31,2.59],
   [11.12,.12,-1.52,1.33,.36],
   [13.07,1.02,-1.17,.47],
   [14.19,x,z,-.57],
   [15.42,x,z,yaw]
 ],h,.375);
 const plant=footwork(scene),joints=[];
 scene.traverse(b=>{if(b.isBone)joints.push(b)});
 const clipPose=remember(joints);
 let walking=false;
 return {
   restore(){if(walking)clipPose.restore()},
   place(t){
     walking=t>=6.2&&t<=15.42;
     if(walking){
       clipPose.save();
       const state=walk(actor,t);
       state.bindStance=true;
       plant(actor,state);
     }else{
       // Only translate in free flight. The Blender pelvis anticipates
       // takeoff and brakes over the planted pads on the far side.
       const f=t>15.42?0:T.MathUtils.clamp((t-4.775)/.75,0,1);
       actor.position.set(x+f*dx,.003,z+f*dz);
       actor.rotation.y=yaw;
     }
   }
 };
}
export async function raptors(root,load){
 let source,pass;
 const cast=await Promise.all(family.map(async ([name,h,x,z,yaw])=>{
   const {scene,animations}=await load('assets/rigs/'+name);
   if(name==='sorrel')source={scene,animations};
   const actor=group(root,x,.003,z);
   actor.name=name;
   actor.rotation.y=yaw;
   actor.add(scene);
   scene.scale.setScalar(h);
   scene.traverse(m=>{
     if(!m.isSkinnedMesh)return;
     m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
     if(m.name!=='Wing_feathers')m.material.roughness=1;
   });
   const mother=name==='sorrel'?bound(scene,actor,h,x,z,yaw):null;
   if(!mother)plumage(scene,name);
   const clip=animations[0],mixer=new T.AnimationMixer(scene);
   mixer.clipAction(clip).play();
   // Capture a tucked pose for the riverside walker before its first tick.
   mixer.setTime(clip.tracks[0].times[0]);
   const bone=scene.getObjectByName('Pelvis'),height=bone.position.y;
   const contact=shadow(actor,0,.006,0,h*.93,h*1.16,.6);
   return t=>{
     mother?.restore();
     const clipTime=mother&&t>8?3.6*Math.sin(Math.PI*(t-8)/8):t%8;
     mixer.setTime(clipTime+clip.tracks[0].times[0]);
     mother?.place(t);
     const lift=Math.max(0,bone.position.y-height);
     contact.material.opacity=.65/(1+lift*8);
   };
 }));
 let entry=null;
 function replay(t){entry=t??null}
 return {root,arrive:replay,settle:replay,
   crossing(){return pass??=canyon(source)},
   releasePass(){pass?.dispose();pass=null},
   tick(t){
   const t16=entry===null?0:Math.max(0,t-entry)%16;
   for(const pose of cast)pose(t16);
   this.cycle=t16%8;
 }};
}
