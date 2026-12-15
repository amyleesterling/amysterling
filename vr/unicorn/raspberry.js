import * as T from 'three';
import {locomotion,stride} from './gait.js?v=stud1';
const {sin,cos,abs,hypot}=Math,{smoothstep:s}=T.MathUtils;
// Height and facial landmarks measured in the original normalized sculpt.
const fits={
 sprinkles:[2.19, 0.56, 0.747, 0.76, [0.077, 0.656, 0.906], 0.766, 0.832, 0],
 mallow:[1.49, 0.677, 1.149, 0.805, [-0.19, 0.572, 1.356], 0.768, 1.241, -0.033],
 solstice:[2.55, 0.776, 1.17, 0.9, [-0.008, 0.725, 1.354], 0.873, 1.247, 0],
 pip:[1.35, 0.491, 0.818, 0.875, [0.003, 0.716, 1.004], 0.839, 0.893, 0],
 briar:[2.42, 0.568, 0.882, 0.895, [-0.054, 0.745, 1.038], 0.869, 0.937, -0.067],
 thistle:[1.17, 0.48, 0.789, 0.836, [-0.065, 0.69, 0.961], 0.79, 0.847, -0.047],
 vesper:[2.44, 0.616, 0.921, 0.88, [0.013, 0.729, 1.094], 0.852, 1.003, -0.028],
 prism:[2.21, 0.554, 0.854, 0.876, [0.004, 0.728, 1.019], 0.846, 0.921, -0.042],
 lark:[2.33, 0.674, 0.978, 0.861, [0, 0.722, 1.131], 0.838, 1.039, 0],
 nereid:[2.14, 0.871, 1.202, 0.88, [-0.01, 0.718, 1.385], 0.843, 1.302, 0],
 sunberry:[2.38, 0.57, 0.796, 0.812, [-0.035, 0.72, 0.958], 0.801, 0.881, -0.016],
 cococurl:[1.78, 0.61, 0.887, 0.768, [0.001, 0.639, 1.083], 0.752, 0.978, 0],
};
export async function raspberry(loader,id='sunberry'){
 const [height,centerZ,poll,topY,lip,eyeY,eyeZ,mid]=fits[id];
 const baby=['thistle','pip','sprinkles','mallow','cococurl','sunberry'].includes(id);
 const {scene:root}=await loader.loadAsync('assets/'+id+'.glb?v=stud1');
 const mesh=root.getObjectByProperty('isSkinnedMesh',true);
 const bones=Object.fromEntries(mesh.skeleton.bones.map(b=>[b.name,b]));
 const {Neck:neck,Poll:head,Dock:tail,Tail:tip,Ribcage:ribs,Crest:mane}=bones;
 const pose=locomotion(bones);
 const mouth=new T.Object3D();mouth.position.set(lip[0]-mid,lip[1]-topY,lip[2]-poll);head.add(mouth);
 const geo=mesh.geometry,p=geo.attributes.position;
 const jaw=new Float32Array(p.count*3),blink=jaw.slice();
 for(let i=0;i<p.count;i++){
   const y=p.getY(i),z=p.getZ(i)+centerZ;
   // A small chew follows the underside of the muzzle and falls off at the cheek.
   const jawWeight=s(z,lip[2]-.076,lip[2]-.012)*(1-s(y,lip[1]+.01,lip[1]+.043));
   jaw[i*3+1]=-.009*jawWeight;jaw[i*3+2]=-.004*jawWeight;
   const size=id==='sprinkles'?.042:baby?.034:.026;
   // Compress the eye texture at the lash line and let the surrounding coat slide over it.
   blink[i*3+1]=(eyeY-y)*.94*(1-s(hypot((y-eyeY)/size,(z-eyeZ)/(size*1.45)),.55,1.6));
 }
 geo.morphTargetsRelative=true;
 geo.morphAttributes.position=[new T.Float32BufferAttribute(jaw,3),new T.Float32BufferAttribute(blink,3)];
 mesh.updateMorphTargets();
 mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
 root.scale.setScalar(height);
 // Present the open side of the forelock on the first pass.
 if(id==='sunberry')root.scale.x=-height;
 const restNeck=neck.position.clone();
 if(['solstice','pip','prism','vesper','raspberry','lark','nereid'].includes(id)){
   mesh.material.emissiveMap=mesh.material.map;mesh.material.emissive.set(0xffffff);mesh.material.emissiveIntensity=.14;
 }
 if(id==='nereid'||id==='prism'){mesh.material.metalness=.29;mesh.material.roughness=.37}
 function update(t,state){
   const {walk,cycle,tuck,graze,bow,turn,run=0,pet=0}=state;pose(state);
   const lid=(t+centerZ*23)%(baby?3.55:4.37);
   mesh.morphTargetInfluences[1]=Math.max(pet*.9,1-s(abs(lid-.16),.012,.118));
   mane.rotation.z=(.045+run*.078)*sin(t*3.1+cycle);
   mane.rotation.x=.05*sin(2.7*t)+.11*tuck;
   if(mesh.material.emissiveMap)mesh.material.emissiveIntensity=.12+.06*sin(t*2.2)+.25*pet;
   mesh.morphTargetInfluences[0]=graze*(.5+.5*sin(12*t));
   ribs.scale.y=1+.017*sin(t*1.95);ribs.scale.x=1+.026*sin(t*1.95);
   neck.rotation.set(.027*sin(t*1.4)+.32*bow+.12*pet+1.225*graze-.22*tuck+.037*walk*sin(cycle*6.283),turn*(1-graze)*(id==="sunberry"?-1:1),.038*sin(t));
   neck.position.copy(restNeck);neck.position.y-=.075*graze;neck.position.z+=.024*graze;
   if(id==='sprinkles')head.rotation.y=-.45*(1-graze);
   head.rotation.x=-.58*graze-.14*pet+.052*graze*sin(9*t)+.035*sin(2*t);
   tail.rotation.y=.095*sin(1.63*t)+.066*sin(2.33*t);
   tail.rotation.x=.23*tuck+.06*sin(cycle*6.283)*walk;
   tip.rotation.y=.091*sin(1.63*t-.68);
   tip.rotation.x=.045*cos(6.283*cycle-.8)*walk;
 }
 return {root,meshes:[mesh],mouth,update,head,height,stride:height*stride(0)};
}
