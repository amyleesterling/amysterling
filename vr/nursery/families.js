import {duration,reunion} from './reunion.js';
import {gaitFor} from './legs.js?v=steps';
import {encounter,strides} from './arrival.js?v=steps';
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {skeleton,nest} from '../cretaceous/animals.js?v=peek';
import {group,V,shadow,smooth} from '../cretaceous/field.js';

const loader=new GLTFLoader();
const load=name=>loader.loadAsync(name+'.glb');
// Each glTF carries bind matrices, skin weights and a parented skeleton.
function sculpt(parent,model,name,stride,height,x,z,yaw,young=false){
 const animal=model.scene,mesh=animal.getObjectByProperty('isSkinnedMesh',true);
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
 const [neck,upper,head,tail]=['Neck','UpperNeck','Skull','Tail'].map(k=>animal.getObjectByName(k));
 const step=gaitFor(animal,name==='frill'?.54:stride);
 const root=group(parent,x,0,z);root.rotation.y=yaw;root.scale.setScalar(height);root.add(animal);
 shadow(root,0,.004/height,.08,.93,1.35,.62);
 const heavy=name==='frill'||name==='calf';
 return (time,dt,f,p,age)=>{
   if(young){
     root.position.set(p.x,0,p.z);root.rotation.y=p.yaw;
     animal.position.y=p.hop/height;
     step(p.phase,p.weight,p.stance??p.weight);
   }else if(!heavy){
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

export const stops=[
 {title:'Corythoraptor',place:'China',pair:['crest','chick'],adult:[1.76,.66,0,-1.14],young:[.61,-.68,.83,.83],distance:4.5,
 fact:'Look at the crest above the mother’s beak. A fossil skull from southern China preserves a hollow crest. Relatives of this dinosaur have been found sitting over eggs.'},
 {title:'Ornithomimus',place:'Canada',pair:['runner','stripe'],adult:[2.02,.86,-.12,-1.28],young:[.92,-.76,1.06,1.08],distance:5.65,
 fact:'Look for feathers on the long arms. Fossils from Alberta preserve feathers on young and adult Ornithomimus. Adults had wing-like forelimbs.'},
 {title:'Triceratops',place:'United States',pair:['frill','calf'],adult:[3,1.46,-.5,-1.19],young:[1.15,-1.27,1.59,.94],distance:8.65,
 fact:'Tap Baby to replay the nuzzle. Compare the little horns above the calf’s eyes with the mother’s horns. Young skulls show how the horns changed shape as Triceratops grew.'},
 {title:'Tyrannosaurus rex',place:'North America',adult:[4],young:[.85,1.68,2],distance:10.8,
 fact:'Tap Hatch to watch a baby peek out and settle halfway inside its shell. We know very little about Tyrannosaurus nests. The egg, the hatchling and the mother watching over them are imagined.'}
];
export async function build(i){
 const spec=stops[i],root=new T.Group(),ticks=[];
 if(spec.pair){
   const models=await Promise.all(spec.pair.map(k=>load('assets/rigs/'+k)));
   ticks.push(sculpt(root,models[0],spec.pair[0],strides[i],...spec.adult),sculpt(root,models[1],spec.pair[1],strides[i],...spec.young,true));
 }else{
   const [adult,baby,eggs,soil]=await Promise.all(['trex','baby','nest'].map(k=>load('../cretaceous/assets/'+k)).concat(new T.TextureLoader().loadAsync('assets/soil.webp')));
   soil.colorSpace=T.SRGBColorSpace;soil.wrapS=soil.wrapT=T.RepeatWrapping;
   const make=skeleton(baby.scene.getObjectByProperty('isMesh',true)),child=make(root,.63,'#fff4de');
   child.g.position.set(1.68,.63*.703,2);child.g.rotation.y=-.57;
   const shade=shadow(root,1.68,.004,2,1.1,1.35,.65);
   const hatch=nest(root,eggs,make,soil,true);
   const m=adult.scene,size=new T.Box3().setFromObject(m).getSize(V());
   m.scale.setScalar(10.5/Math.max(size.x,size.z));m.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(m),c=box.getCenter(V());
   m.position.set(-c.x,-box.min.y,-c.z);
   const pivot=group(root,1.05,0,-1.4);pivot.rotation.y=-1.32;pivot.add(m);
   m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});
   shadow(pivot,0,.005,0,3.6,7,.52);
   const mixer=new T.AnimationMixer(m);
   mixer.clipAction(adult.animations.find(a=>a.name==='01_Idle')).play();
   const neck=m.getObjectByName('DEF-neck02'),head=m.getObjectByName('DEF-head');
   const neutral=[neck,head].map(b=>b.quaternion.clone());
   function rotate(bone,axis,angle){
     const frame=bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(pivot.getWorldQuaternion(new T.Quaternion()));
     const q=new T.Quaternion().setFromAxisAngle(axis.applyQuaternion(frame),angle);
     bone.quaternion.premultiply(q);
   }
   ticks.push((t,dt,f,p)=>{
     neck.quaternion.copy(neutral[0]);head.quaternion.copy(neutral[1]);
     mixer.update(dt);
     neutral[0].copy(neck.quaternion);neutral[1].copy(head.quaternion);
     rotate(neck,V(0,1,0),p.look*.42);
     rotate(head,V(0,1,0),p.look*.62);
     rotate(head,V(1,0,0),p.look*.28);
     rotate(head,V(0,0,1),p.tilt*.19);
     child.g.position.set(p.x,.63*.703+p.hop,p.z);child.g.rotation.y=p.yaw;
     shade.position.set(p.x,.004,p.z);shade.rotation.z=p.yaw;
     child.move(t,.14+.31*p.peek,0,p.weight*Math.sin(p.phase*Math.PI*2));hatch(t,f);
   });
 }
 root.rotation.y=-.64;
 root.position.set(Math.sin(.64)*spec.distance,0,-26*i-Math.cos(.64)*spec.distance);
 const sample=encounter(i,spec.young);
 let start=-Infinity,close=false;
 const rest=sample(Infinity);
 function poseAt(age){
   if(i!==2)return age<0?rest:sample(age);
   if(age<duration)return reunion(age,rest);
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
