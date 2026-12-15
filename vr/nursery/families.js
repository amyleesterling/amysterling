import {legs} from './legs.js';
import {encounter} from './arrival.js';
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {skeleton,nest} from '../cretaceous/animals.js?v=2';
import {group,V,shadow,smooth} from '../cretaceous/field.js';

const loader=new GLTFLoader();
const load=name=>loader.loadAsync(name+'.glb');
// Measurements are in standing heights, along the tail-to-beak axis.
// Hip, neck base (forward, up), end of free tail, weight blend width.
const landmarks={
 crest:[.67,.96,.62,.42,.18],chick:[.45,.63,.61,.2,.12],
 runner:[1.42,1.84,.66,1.09,.18],stripe:[1.38,1.84,.64,1,.2],
 frill:[.86,1.49,.54,.56,.18],calf:[.67,1.24,.58,.4,.15]
};
function sculpt(parent,model,name,height,x,z,yaw,young=false){
 const m=model.scene.getObjectByProperty('isMesh',true);
 const geo=m.geometry;geo.computeBoundingBox();
 const b=geo.boundingBox,h=b.max.y-b.min.y;
 geo.translate(-(b.min.x+b.max.x)/2,-b.min.y,-b.min.z);geo.scale(1/h,1/h,1/h);
 const [hip,neck,lift,tail,w]=landmarks[name];
 const joints=[[0,0],[hip,.55],[neck,lift],[tail,.55]];
 const gait=legs(name,joints);
 const positions=geo.attributes.position,indices=[],weights=[];
 for(let i=0;i<positions.count;i++){
   const y=positions.getY(i),z=positions.getZ(i);
   if(gait.skin(positions.getX(i),y,z,indices,weights))continue;
   const head=smooth(z,neck-w,neck+w)*smooth(y,lift-.22,lift+.05);
   const fan=1-smooth(z,tail-w,tail+w);
   const ribs=(1-head-fan)*smooth(y,.35,.65);
   indices.push(0,1,2,3);weights.push(1-head-fan-ribs,ribs,head,fan);
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 const bones=joints.map(([z,y])=>{
   const bone=new T.Bone();bone.position.set(0,y,z);return bone;
 });
 bones[0].add(...bones.slice(1));
 const mesh=new T.SkinnedMesh(geo,m.material);
 mesh.add(bones[0]);mesh.bind(new T.Skeleton(bones));
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
 mesh.position.z=-hip;
 const root=group(parent,x,0,z);root.rotation.y=yaw;root.scale.setScalar(height);root.add(mesh);
 shadow(root,0,.004/height,.08,.93,1.35,.62);
 const heavy=name==='frill'||name==='calf';
 return (time,dt,f,p)=>{
   if(young){
     root.position.set(p.x,0,p.z);root.rotation.y=p.yaw;
     mesh.position.y=p.hop/height;
     gait.step(bones,p.phase,p.weight);
     bones[1].position.y=.55+.014*p.weight*Math.sin(4*Math.PI*p.phase);
   }else{
     gait.step(bones,p.brace,.33*Math.sin(Math.PI*p.brace));
   }
   const t=time*(young?1.48:1),bow=smooth(Math.sin(time*.86-(young?.55:0)),.05,.97);
   bones[1].scale.y=1+.018*Math.sin(t*2);
   bones[1].scale.x=1+.024*Math.sin(t*2);
   bones[2].rotation.set((heavy?.10:.27)*bow*(young?-.54:1)+.026*Math.sin(t*2),.12*Math.sin(t*.92),.05*Math.cos(t*1.5));
   const head=bones[2].rotation;
   if(young)head.y+=.38*p.peek;
   else{
     head.x*=1-p.look;
     head.y+=p.look*(heavy?.80:1.06);
     head.z+=.23*p.tilt;
   }
   bones[3].rotation.y=.087*Math.sin(t*1.45);
 };
}

export const stops=[
 {title:'Corythoraptor',place:'China',pair:['crest','chick'],adult:[1.76,.66,0,-1.14],young:[.61,-.68,.83,.83],distance:4.5,
 fact:'Look at the crest above the mother’s beak. A fossil skull from southern China preserves a hollow crest. Relatives of this dinosaur have been found sitting over eggs.'},
 {title:'Ornithomimus',place:'Canada',pair:['runner','stripe'],adult:[2.02,.86,-.12,-1.28],young:[.92,-.76,1.06,1.08],distance:5.65,
 fact:'Look for feathers on the long arms. Fossils from Alberta preserve feathers on young and adult Ornithomimus. Adults had wing-like forelimbs.'},
 {title:'Triceratops',place:'United States',pair:['frill','calf'],adult:[3,1.46,-.5,-1.19],young:[1.15,-1.27,1.59,.94],distance:8.65,
 fact:'Compare the little horns above the calf’s eyes with the mother’s horns. Young skulls show how the horns changed shape as Triceratops grew.'},
 {title:'Tyrannosaurus rex',place:'North America',adult:[4],young:[.85,1.68,2],distance:10.8,
 fact:'Watch an egg wobble and split. We know very little about Tyrannosaurus nests. The egg, the hatchling and the mother watching over them are imagined.'}
];
export async function build(i){
 const spec=stops[i],root=new T.Group(),ticks=[];
 if(spec.pair){
   const models=await Promise.all(spec.pair.map(k=>load('assets/'+k)));
   ticks.push(sculpt(root,models[0],spec.pair[0],...spec.adult),sculpt(root,models[1],spec.pair[1],...spec.young,true));
 }else{
   const [adult,baby,eggs,soil]=await Promise.all(['trex','baby','nest'].map(k=>load('../cretaceous/assets/'+k)).concat(new T.TextureLoader().loadAsync('assets/soil.webp')));
   soil.colorSpace=T.SRGBColorSpace;soil.wrapS=soil.wrapT=T.RepeatWrapping;
   const make=skeleton(baby.scene.getObjectByProperty('isMesh',true)),child=make(root,.63,'#fff4de');
   child.g.position.set(1.68,.63*.703,2);child.g.rotation.y=-.57;
   const shade=shadow(root,1.68,.004,2,1.1,1.35,.65);
   const hatch=nest(root,eggs,make,soil);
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
 let start=-Infinity;
 return {root,arrive(t){start=t},settle(){start=-Infinity},tick(t,dt,f){
   const pose=sample(t-start);
   ticks.forEach(fn=>fn(t,dt,f,pose));
 }};
}
