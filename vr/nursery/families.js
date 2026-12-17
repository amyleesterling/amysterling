import {seaFamily} from './passage.js?v=spit1';
import {landing} from './landing.js?v=ginkgo1';
import {standalone,modelPath} from './quality.js?v=zoo1';
import {wetEyes} from './eyes.js?v=crest1';
import {vocalRig} from './vocal-jaws.js?v=sprig1';
import {footwork} from './footwork.js?v=spit1';
import {familyLife} from './life.js?v=canyon1';
import {roadZ,bearing} from './route.js?v=tidal1';
import {stops} from './directory.js?v=canyon1';
export {stops};
import {crossing} from './crossing.js?v=spit1';
import {raptors} from './raptors.js?v=canyon1';
import {duration,greeting} from './reunion.js?v=spit1';
import {gaitFor} from './legs.js?v=spit1';
import {encounter,strides} from './arrival.js?v=spit1';
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {asset} from './load-asset.js?v=sprig1';
import {royal} from './royal.js?v=ginkgo1';
import {group,V,shadow,smooth} from '../cretaceous/field.js';

const loader=new GLTFLoader();
export const load=async name=>{
 const bill=/\/deino(kid)?$/.test(name),fan=/\/theri(kid)?$/.test(name);
 const glide=/\/micro(kid)?$/.test(name);
 const titan=/\/(patago|argentino|dread)$/.test(name);
 const full=name+'.glb'+(name.endsWith('/sorrel')?'?v=canyon1':/(mosa|elasmo|quetzal)$/.test(name)?'?v=reef2':glide?'?v=crest1':titan?'?v=hide2':fan?'?v=fan1':bill?'?v=bill1':name.endsWith('/brachio')?'?v=browse1':name.endsWith('/spino')?'?v=scale1':/(pip|fern)$/.test(name)?'?v=fold2':/(amber|cobalt)$/.test(name)?'?v=roar1':/(dilo|theri)(kid)?$/.test(name)?'?v=wrist1':/(frill|calf)$/.test(name)?'?v=play2':/(pepper|honey|cinnamon)$/.test(name)?'?v=down2':name.startsWith('assets/rigs/')?'?v=cobalt1':'');
 const path=modelPath(name);
 const compact=path+'.glb'+(name.endsWith('/sorrel')?'?v=canyon1':/(mosa|elasmo|quetzal)$/.test(name)?'?v=reef2':glide?'?v=crest1':titan?'?v=hide2':'?v=skin3');
 const model=await (path===name?asset(loader,full):asset(loader,compact).catch(()=>asset(loader,full)));
 // Cap the decoded surface maps on phones before the first GPU upload.
 if(standalone||matchMedia('(pointer:coarse)').matches||innerWidth<700){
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
 if(name.startsWith('assets/rigs/')||name.startsWith('assets/mobile/')){
   const key=name.split('/').at(-1);
   if(name.startsWith('assets/rigs/'))wetEyes(model.scene,key);
   await vocalRig(model.scene,key);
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
 const plant=young||heavy?footwork(animal):null;
 return (time,dt,f,p,age)=>{
   if(young){
     root.position.set(p.x,0,p.z);root.rotation.y=p.yaw;
     animal.position.y=p.hop/height;
     if(p.gait)plant(root,p.gait,p.compression);else step(0,0);
   }else if(!heavy){
     root.rotation.y=yaw;
     const advance=name==='runner'?.56:.32;
     const phase=smooth(age,.64,3.24);
     const remaining=(1-phase)*advance*height;
     root.position.set(x-Math.sin(yaw)*remaining,0,z-Math.cos(yaw)*remaining);
     step(phase,Math.sin(phase*Math.PI),0,advance);
   }else if(name==='frill'&&p.mom){
     root.position.set(p.mom.x,0,p.mom.z);
     root.rotation.y=p.mom.yaw;
     plant(root,p.mom.gait);
   }else{
     root.position.set(x,0,z);root.rotation.y=yaw;
     step(0,0);
   }
   const t=time*(young?1.43:1);
   // Short, held glances. The eyes, beak and crest travel with the skull.
   const glance=Math.tanh(3*Math.sin(t*1.15+.59*Math.sin(2.2*t)));
   const attention=young?p.peek:p.look;
   const turn=(heavy?.55:1)*(attention*(young?.48:1.12)+(1-attention)*
     ((young?.35:.21)*glance+.095*Math.sin(t*.59)));
   const dip=(heavy?.12:.28)*smooth(Math.cos(t*.98),.27,.98)*(1-attention);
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

export async function build(i,ocean){
 if(i===18)return seaFamily(placeFamily(i,stops[i]),load,ocean);
 if(i===15){
   const root=placeFamily(i,stops[i]);
   return landing(root,load);
 }
 const scene=familyLife(await encounterScene(i),i);
 // The second chick stays in the clearing while the lead chick visits the river.
 if(i!==0)return scene;
 const spec=stops[i],lane=group(scene.root,1.30,0,.47);
 lane.name='Hatchling sibling';
 lane.scale.setScalar(.85);
 const sibling=sculpt(lane,await load('assets/rigs/chick'),'chick',strides[i],...spec.young,true);
 const stroll=encounter(i,spec.young,scene.root.scale.y*lane.scale.y);
 const tick=scene.tick;
 let elapsed=0;
 scene.tick=(t,dt,f,eye)=>{
   tick.call(scene,t,dt,f,eye);
   elapsed+=dt;
   const age=stroll.end+2.1+elapsed*.89;
   sibling(t+2.7,dt,f,stroll(age),age);
 };
 return scene;
}
function placeFamily(i,spec){
 const root=new T.Group();
 // Keep feet, props and joint targets in the same local space. The Jeep
 // and the visitor stay at world scale, including in WebXR.
 const scale=spec.scale??({quetzal:1,stego:1.48,anky:1.45,brachio:1.25,spino:1,sino:1.58}[spec.key]??1.38);
 root.scale.setScalar(scale);
 root.rotation.y=-bearing(i);
 root.position.set(Math.sin(bearing(i))*spec.distance,0,roadZ(i)-Math.cos(bearing(i))*spec.distance);
 return root;
}
async function encounterScene(i){
 const spec=stops[i],root=placeFamily(i,spec),scale=root.scale.y,ticks=[];
 if(spec.pair){
   const models=await Promise.all(spec.pair.map(k=>load('assets/rigs/'+k)));
   ticks.push(sculpt(root,models[0],spec.pair[0],strides[i],...spec.adult),sculpt(root,models[1],spec.pair[1],strides[i],...spec.young,true));
 }
 if(spec.key){
   const scene=await crossing(root,load,spec);
   return scene;
 }
 if(i===4)return raptors(root,load);
 if(i===3)return royal(root,load);
 const sample=encounter(i,spec.young,scale);
 let start=-Infinity,close=false;
 const rest=sample(Infinity),reunion=i===2?greeting(spec,rest):null;
 function poseAt(age){
   if(i!==2)return age<0?rest:sample(age);
   if(age<duration)return reunion(age);
   return sample(age-duration+(close?sample.end+1:0));
 }
 return {root,arrive(t){start=t;close=false},settle(t){
   close=t!==undefined;
   start=i===2?(close?t-2.5:Infinity):(close?t-sample.end-1:Infinity);
 },tick(t,dt,f){
   const age=t-start,pose=poseAt(age);
   ticks.forEach(fn=>fn(t,dt,f,pose,age));
 }};
}
