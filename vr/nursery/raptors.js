import * as T from 'three';
import {group,shadow} from '../cretaceous/field.js';

// Blender applies the same eight-second clock to the three actions. Clip
// translation is in standing heights. The group below supplies metres.
const family=[
 ['sorrel',1.15,.51,-.32,-1.24],
 ['fern',.428,-.91,.18,1.20],
 ['pip',.365,-.23,.71,.24]
];
export async function raptors(root,load){
 const cast=await Promise.all(family.map(async ([name,h,x,z,yaw])=>{
   const {scene,animations}=await load('assets/rigs/'+name);
   const actor=group(root,x,.003,z);
   actor.name=name;
   actor.rotation.y=yaw;
   actor.add(scene);
   scene.scale.setScalar(h);
   scene.traverse(m=>{
     if(!m.isSkinnedMesh)return;
     m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
     m.material.roughness=1;
   });
   const clip=animations[0],mixer=new T.AnimationMixer(scene);
   mixer.clipAction(clip).play();
   const bone=scene.getObjectByName('Pelvis');
   const contact=shadow(actor,0,.006,0,h*.93,h*1.16,.6);
   return time=>{
     mixer.setTime(time+clip.tracks[0].times[0]);
     const lift=Math.max(0,bone.position.y-.4);
     contact.material.opacity=.65/(1+lift*8);
   };
 }));
 let entry=null;
 function replay(t){entry=t??null}
 return {root,arrive:replay,settle:replay,tick(t){
   const cycle=entry===null?0:Math.max(0,t-entry)%8;
   for(const pose of cast)pose(cycle);
   this.cycle=cycle;
 }};
}
