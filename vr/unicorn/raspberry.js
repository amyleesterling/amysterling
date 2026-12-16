import * as T from 'three';
import {locomotion,stride} from './gait.js?v=silhouette28';
import {eyelids,shapeLids} from './rig/lids.js?v=silhouette28';
import {refineSkin} from './rig/skin.js?v=silhouette28';
import {manner,paceOf} from './rig/manners.js?v=silhouette28';
const {sin,cos}=Math,{smoothstep:s}=T.MathUtils;
// Height and facial landmarks measured in the original normalized sculpt.
const fits={
 maribel:[2.18,.571,.733,.766,[.003,.682,.916],0],
 sprinkles:[2.2, 0.452, 0.601, 0.761, [0, 0.675, 0.775], 0],
 mallow:[1.49, 0.677, 1.149, 0.805, [-0.166, 0.605, 1.352], -0.033],
 solstice:[2.55, 0.776, 1.17, 0.9, [-0.008, 0.725, 1.354], 0],
 pip:[1.35, 0.491, 0.818, 0.875, [0.003, 0.716, 1.004], 0],
 briar:[2.42, 0.568, 0.882, 0.895, [-0.054, 0.745, 1.038], -0.067],
 thistle:[1.17, 0.48, 0.789, 0.836, [-0.065, 0.69, 0.961], -0.047],
 vesper:[2.44, 0.616, 0.921, 0.88, [0.013, 0.729, 1.094], -0.028],
 prism:[2.21, 0.554, 0.854, 0.876, [0.004, 0.728, 1.019], -0.042],
 lark:[2.33, 0.674, 0.978, 0.861, [0, 0.722, 1.131], 0],
 nereid:[2.14, 0.871, 1.202, 0.88, [-0.01, 0.718, 1.385], 0],
 sunberry:[2.38, 0.57, 0.796, 0.812, [-0.035, 0.72, 0.958], -0.016],
 cococurl:[1.78, 0.61, 0.887, 0.768, [0.001, 0.639, 1.083], 0],
 sprout:[2.21, 0.503, 0.816, 0.842, [0.01, 0.705, 0.977], 0],
 cloudberry:[1.89, 0.636, 1.015, 0.842, [0.018, 0.66, 1.158], 0],
 sakurabloom:[2.22, 0.733, 1.076, 0.848, [-0.01, 0.717, 1.265], 0],
 honeybee:[2.05, 0.76, 1.097, 0.857, [0, 0.709, 1.25], 0],
};
export async function raspberry(loader,id='sunberry',far=false,folder=far?'assets/far/':'assets/'){
 const [height,centerZ,poll,topY,lip,mid]=fits[id];
 const {scene:root}=await loader.loadAsync(folder+id+'.glb?v='+(id==='lark'?'silk8':'castle1'));
 const mesh=root.getObjectByProperty('isSkinnedMesh',true);
 const bones=Object.fromEntries(mesh.skeleton.bones.map(b=>[b.name,b]));
 const {Neck:neck,Poll:head,Dock:tail,Tail:tip,Ribcage:ribs,Crest:mane}=bones;
 const pose=locomotion(bones,height);
 const mouth=new T.Object3D();mouth.position.set(lip[0]-mid,lip[1]-topY,lip[2]-poll);head.add(mouth);
 const geo=mesh.geometry,p=geo.attributes.position;
 refineSkin(geo,mesh.skeleton,[lip[0]-mid,lip[1],lip[2]-centerZ]);
 if(id==='maribel')shapeLids(geo);
 const blink=eyelids(mesh.material,id);
 const jaw=new Float32Array(p.count*3),smile=id==='maribel';
 for(let i=0;i<p.count;i++){
   const y=p.getY(i),z=p.getZ(i)+centerZ;
   // A small chew follows the underside of the muzzle and falls off at the cheek.
   const jawWeight=s(z,lip[2]-.076,lip[2]-.012)*(1-s(y,lip[1]+.01,lip[1]+.043));
   if(smile){
     // The portrait was caught mid-sentence. Close most of the gap between
     // lip and teeth at rest and return to that open pose with the voice.
     const u=T.MathUtils.clamp((y-.652)/.04,0,1);
     const chin=s(z,.808,.892)*s(y,.58,.64)*(1-.84*u-.16*s(u,0,1))*(1-s(Math.abs(p.getX(i)),.036,.064));
     jaw[i*3+1]=-.0127*chin;jaw[i*3+2]=-.003*chin;
     p.setXYZ(i,p.getX(i),y-jaw[i*3+1],z-centerZ-jaw[i*3+2]);
   }else{
     jaw[i*3+1]=-.005*jawWeight;jaw[i*3+2]=-.004*jawWeight;
   }
 }
 geo.morphTargetsRelative=true;
 geo.morphAttributes.position=[new T.Float32BufferAttribute(jaw,3)];
 mesh.updateMorphTargets();
 // A conservative bind-space bound also covers the spread tail and
 // raised forefeet. Three's per-frame skinned bounds sample every vertex.
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.46,0),1.58);
 mesh.frustumCulled=true;mesh.castShadow=true;mesh.receiveShadow=true;
 root.scale.setScalar(height);
 // Present the open side of the forelock on the first pass.
 if(id==='sunberry')root.scale.x=-height;
 if(['solstice','pip','prism','vesper','raspberry','lark','nereid'].includes(id)){
   mesh.material.emissiveMap=mesh.material.map;mesh.material.emissive.set(0xffffff);mesh.material.emissiveIntensity=.14;
 }
 if(id==='nereid'||id==='prism'){mesh.material.metalness=.29;mesh.material.roughness=.37}
 function update(t,state){
   const {walk=0,cycle=0,tuck=0,pet=0,air=0,swim=0}=state;
   const {paw,stepHeight,time,body,eyes,neck:pitch,head:nod,yaw,roll,lean,tail:swish,flutter,chew}=manner(id,t,state);
   pose({...state,paw,stepHeight,time,mirror:Math.sign(root.scale.x)});
   blink.value=eyes;
   mesh.morphTargetInfluences[0]=chew;
   if(mesh.material.emissiveMap)mesh.material.emissiveIntensity=.12+.05*sin(time*2.2)+.25*pet;
   ribs.scale.set(1+.019*body,1+.011*body,1);
   neck.rotation.set(pitch,.67*yaw,.23*roll,'YXZ');
   head.rotation.set(nod,.33*yaw,.77*roll+lean,'YXZ');
   mane.rotation.set(.026*sin(2.7*time)+.047*tuck,0,flutter);
   tail.rotation.y=swish;
   tail.rotation.x=.12*tuck+.064*air+.04*sin(cycle*2*Math.PI)*walk+.061*swim*sin(time*1.8);
   tip.rotation.y=.093*sin(1.63*time-.68)+.069*swim*sin(time*2.1-.41);
   tip.rotation.x=.035*cos(2*Math.PI*cycle-.8)*walk+.046*air*sin(time*2.7-.5);
 }
 return {root,meshes:[mesh],mouth,update,footing:pose.footing,resume:pose.resume,head,height,stride:height*stride(0),pace:paceOf(id)};
}
