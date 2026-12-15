import * as T from 'three';
import {Garden,batch,meshes,rand} from "../cretaceous/field.js";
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
 const positions=geo.attributes.position,indices=[],weights=[];
 for(let i=0;i<positions.count;i++){
   const y=positions.getY(i),z=positions.getZ(i);
   const head=smooth(z,neck-w,neck+w)*smooth(y,lift-.22,lift+.05);
   const fan=1-smooth(z,tail-w,tail+w);
   const ribs=(1-head-fan)*smooth(y,.35,.65);
   indices.push(0,1,2,3);weights.push(1-head-fan-ribs,ribs,head,fan);
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 const bones=[[0,0],[hip,.55],[neck,lift],[tail,.55]].map(([z,y])=>{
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
 return time=>{
   const t=time*(young?1.48:1),bow=smooth(Math.sin(time*.86-(young?.55:0)),.05,.97);
   bones[1].scale.y=1+.018*Math.sin(t*2);
   bones[1].scale.x=1+.024*Math.sin(t*2);
   bones[2].rotation.set((heavy?.10:.27)*bow*(young?-.54:1)+.026*Math.sin(t*2),.12*Math.sin(t*.92),.05*Math.cos(t*1.5));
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
   shadow(root,1.68,.004,2,1.1,1.35,.65);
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
   ticks.push((t,dt,f)=>{mixer.update(dt);child.move(t,.14,0,0);hatch(t,f)});
 }
 grove(root,i);
 root.rotation.y=-.64;
 root.position.set(Math.sin(.64)*spec.distance,0,-26*i-Math.cos(.64)*spec.distance);
 return {root,tick(...args){ticks.forEach(fn=>fn(...args))}};
}

// Local patches are culled with each stop, leaving a clear corridor to the young.
let greenery;
function grove(root,i){
 greenery??=load('../cretaceous/assets/fern');
 const plants=new Garden(),patches=[[],[],[],[]];
 for(let j=0;j<108;j++){
   const a=rand(-2,2),radius=rand(1,1.8)*[2.8,3.9,5.2,6.4][i];
   const x=radius*Math.sin(a),z=-radius*Math.cos(a),s=rand(.55,2.6);
   const worldX=stops[i].distance*.597+x*.802-z*.597;
   if(worldX<1.65||worldX>14)continue;
   if(j%2)patches[Math.floor(j/2)%4].push([x,-.022,z,s,rand(0,6.28),j%3?'#b4de84':'#edda78']);
   for(let k=0;k<9;k++)plants.blade(V(x,-.03,z),k*2.4,rand(.14,.38)*s,rand(.05,.34)*s,rand(.05,.16)*s,.024*s,'#1a4526',k%3?'#8baa36':'#548634',4);
 }
 plants.build(root,false);
 greenery.then(g=>meshes(g.scene).forEach((m,k)=>{
   if(patches[k]?.length)batch(root,m.geometry,m.material,patches[k]);
 })).catch(console.warn);
}
