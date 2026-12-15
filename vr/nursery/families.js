import {familyLife} from './life.js?v=kin1';
import {roadZ} from './route.js';
import {follow} from './follow.js?v=nest1';
import {additions} from './floodplain.js';
import {crossing} from './crossing.js?v=kin1';
import {raptors} from './raptors.js';
import {duration,reunion} from './reunion.js?v=play2';
import {gaitFor} from './legs.js?v=cobalt1';
import {encounter,strides} from './arrival.js?v=steps';
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {royal} from './royal.js?v=kin1';
import {group,V,shadow,smooth} from '../cretaceous/field.js';

const loader=new GLTFLoader();
const load=async name=>{
 const model=await loader.loadAsync(name+'.glb'+(/(frill|calf)$/.test(name)?'?v=play2':/(pepper|honey|cinnamon)$/.test(name)?'?v=down2':name.startsWith('assets/rigs/')?'?v=cobalt1':''));
 // Cap the decoded surface maps on phones before the first GPU upload.
 if(matchMedia('(pointer:coarse)').matches||innerWidth<700){
   const seen=new Set();
   model.scene.traverse(m=>{
     if(!m.material)return;
     for(const key of ['map','normalMap','metalnessMap','roughnessMap']){
       const tex=m.material[key],image=tex?.image;
       if(!image||seen.has(image)||image.width<=1024)continue;
       seen.add(image);
       const buffer=document.createElement('canvas');
       buffer.width=1024;buffer.height=Math.round(image.height*1024/image.width);
       const ctx=buffer.getContext('2d');
       if(!ctx)continue;
       ctx.drawImage(image,0,0,buffer.width,buffer.height);
       tex.image=buffer;tex.needsUpdate=true;
     }
   });
 }
 return model;
};
// Each glTF carries bind matrices, skin weights and a parented skeleton.
function sculpt(parent,model,name,stride,height,x,z,yaw,young=false){
 const animal=model.scene,mesh=animal.getObjectByProperty('isSkinnedMesh',true);
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
 const [neck,upper,head,tail]=['Neck','UpperNeck','Skull','Tail'].map(k=>animal.getObjectByName(k));
 const step=gaitFor(animal,name==='frill'?.54:stride);
 const root=group(parent,x,0,z);root.rotation.y=yaw;root.scale.setScalar(height);root.add(animal);
 const shade=shadow(root,0,.004/height,.08,.93,1.35,.62);
 const heavy=name==='frill'||name==='calf';
 const outing=(name==='crest'||name==='chick')?follow(parent,height,stride,young):null;
 return (time,dt,f,p,age,riverAge)=>{
   const walk=outing?.(riverAge);
   if(walk){
     root.position.copy(walk.pos);root.rotation.y=walk.yaw;
     animal.position.y=0;shade.visible=walk.pos.y>-.06;
     step(walk.phase,walk.weight,walk.weight);
     p={...p,weight:walk.weight,phase:walk.phase,peek:0,look:0,tilt:0};
   }else if(young){
     root.position.set(p.x,0,p.z);root.rotation.y=p.yaw;
     animal.position.y=p.hop/height;
     step(p.phase,p.weight,p.stance??p.weight,null,null,p.hop/height);
   }else if(!heavy){
     root.rotation.y=yaw;
     const advance=name==='runner'?.56:.32;
     const phase=smooth(age,.64,3.24);
     const remaining=(1-phase)*advance*height;
     root.position.set(x-Math.sin(yaw)*remaining,0,z-Math.cos(yaw)*remaining);
     step(phase,Math.sin(phase*Math.PI),0,advance);
   }else if(name==='frill'&&p.mom){
     const {away,phase,weight}=p.mom;
     root.position.set(x+1.23*away,0,z-1.05*away);
     root.rotation.y=yaw+.43*smooth(away,0,.86);
     step(phase,weight);
   }else{
     root.position.set(x,0,z);root.rotation.y=yaw;
     step(p.brace,.17*Math.sin(Math.PI*p.brace));
   }
   if(!walk)shade.visible=true;
   const t=time*(young?1.43:1);
   // Short, held glances. The eyes, beak and crest travel with the skull.
   const glance=Math.tanh(3*Math.sin(t*1.15+.59*Math.sin(2.2*t)));
   const attention=young?p.peek:p.look;
   const turn=(heavy?.55:1)*(attention*(young?.48:1.12)+(1-attention)*
     ((young?.35:.21)*glance+.095*Math.sin(t*.59)));
   const dip=(walk?.settled??0)*.19*(1+Math.sin(t*1.5))+(heavy?.12:.28)*smooth(Math.cos(t*.98),.27,.98)*(1-attention);
   const bob=young?.053*p.weight*Math.sin(4*Math.PI*p.phase):0;
   neck.rotation.set(dip*.64+bob+.023*Math.sin(t*1.8),turn*.23,0);
   upper.rotation.set(dip*.31,turn*.29,0);
   head.rotation.set(.068*Math.sin(t*2.25)-bob,turn*.48,
     (young?.13:.06)*glance+(young?0:.23*p.tilt),'YXZ');
   if(p.greeting){
     // The calf lifts its snout and rubs twice while Mom bows to meet it.
     const pitch=young?-.215*p.lift-.043*p.rub:.31*p.lift-.012*p.rub;
     for(const [bone,portion] of [[neck,.28],[upper,.31],[head,.41]]){
       bone.rotation.x+=(pitch*portion-bone.rotation.x)*p.greeting;
       bone.rotation.y*=1-p.greeting;
       bone.rotation.z*=1-p.greeting;
     }
     head.rotation.z+=(young?.087:-.024)*p.rub;
   }
   tail.rotation.y=.076*Math.sin(t*1.45)+(young?.09*p.weight*Math.sin(p.phase*2*Math.PI):0);
 };
}

export const stops=[
 {title:'Corythoraptor',place:'China',pair:['crest','chick'],adult:[1.76,.66,0,-1.14],young:[.61,-.68,.83,.83],distance:4.5,
 fact:'Look at the crest above the mother’s beak. A fossil skull from southern China preserves a hollow crest. Relatives of this dinosaur have been found sitting over eggs.'},
 {title:'Ornithomimus',place:'Canada',pair:['runner','stripe'],adult:[2.02,.86,-.12,-1.28],young:[.92,-.76,1.06,1.08],distance:5.65,
 fact:'Look for feathers on the long arms. Fossils from Alberta preserve feathers on young and adult Ornithomimus. Adults had wing-like forelimbs.'},
 {title:'Triceratops',scale:1.5,place:'United States',pair:['frill','calf'],adult:[3,1.46,-.5,-1.19],young:[1.15,-1.27,1.59,.94],distance:8.65,
 fact:'Tap Baby to replay the nuzzle. Compare the little horns above the calf’s eyes with the mother’s horns. Young skulls show how the horns changed shape as Triceratops grew.'},
 {title:'Tyrannosaurus rex',scale:1.5,place:'North America',adult:[4.05],young:[.98,1.26,1.7],distance:10.8,
 fact:'Watch Cinnamon chase a dragonfly and Pepper hop onto a rock. Tap Hatch to meet Honey or Beach to join Amber and her family at the water’s edge. We know very little about Tyrannosaurus nests. The egg, the hatchling and the mother watching over them are imagined.'},
 {title:'Velociraptor',place:'Mongolia',adult:[1.15],young:[.365,-.23,.71],distance:4.62,
 fact:'Watch Pip open both wings for balance. Can you spot Fern jumping a moment later? Quill knobs on a Velociraptor forearm from Mongolia show that long feathers attached there. We imagined their colors and how the chicks might practice together.'},...additions
];
export async function build(i){return familyLife(await encounterScene(i),i)}
async function encounterScene(i){
 const spec=stops[i],root=new T.Group(),ticks=[];
 // Keep feet, props and joint targets in the same local space. The Jeep
 // and the visitor stay at world scale, including in WebXR.
 const scale=spec.scale??({stego:1.48,anky:1.45,brachio:1.25,spino:1.36,sino:1.58}[spec.key]??1.38);
 root.scale.setScalar(scale);
 if(spec.pair){
   const models=await Promise.all(spec.pair.map(k=>load('assets/rigs/'+k)));
   ticks.push(sculpt(root,models[0],spec.pair[0],strides[i],...spec.adult),sculpt(root,models[1],spec.pair[1],strides[i],...spec.young,true));
 }
 root.rotation.y=-.64;
 root.position.set(Math.sin(.64)*spec.distance,0,roadZ(i)-Math.cos(.64)*spec.distance);
 if(spec.key)return crossing(root,load,spec);
 if(i===4)return raptors(root,load);
 if(i===3)return royal(root,load);
 const sample=encounter(i,spec.young);
 let start=-Infinity,close=false,riverStart=null;
 const rest=sample(Infinity);
 function poseAt(age){
   if(i!==2)return age<0?rest:sample(age);
   if(age<duration)return reunion(age,rest);
   return sample(age-duration+(close?sample.end+1:0));
 }
 return {root,river(t){riverStart=t},arrive(t){start=t;close=false;riverStart=null},settle(t){
   riverStart=null;
   close=t!==undefined;
   start=i===2?(close?t-2.5:Infinity):(close?t-sample.end-1:Infinity);
 },tick(t,dt,f){
   const age=t-start,pose=poseAt(age);
   ticks.forEach(fn=>fn(t,dt,f,pose,age,riverStart===null?null:t-riverStart));
 }};
}
