import * as T from 'three';
import {swimmer,headPose} from './rig/ondine-motion.js?v=ballet29';
import {seaSilk} from './rig/sea-silk.js?v=ballet29';
import {manner} from './rig/manners.js?v=silhouette28';

export async function ondine(loader){
 const {scene:root}=await loader.loadAsync('assets/ondine-ballet.glb?v=ballet29');
 const body=root.getObjectByProperty('isSkinnedMesh',true);
 const bones=Object.fromEntries(body.skeleton.bones.map(b=>[b.name,b]));
 const head=bones.Poll,height=2.14,mouth=new T.Object3D();
 mouth.name='Muzzle';
 mouth.position.set(.044,-.08,.061);
 bones.Jaw.add(mouth);
 root.scale.setScalar(height);
 body.boundingSphere=new T.Sphere(new T.Vector3(0,.575,-.29),1.495);
 body.castShadow=body.receiveShadow=true;
 const blink={value:0},clock={value:0};
 const m=body.material;
 if(m.map)m.map.anisotropy=4;
 m.metalness=.15;m.roughness=.82;
 m.emissiveMap=m.map;m.emissive.set(0xffffff);
 seaSilk(m,clock,blink);
 const swim=swimmer(bones);
 function dance(t,pose){
   swim(pose.phase,pose);
   headPose(bones,pose);
   clock.value=t;blink.value=pose.eyes;
   m.emissiveIntensity=.114+.024*pose.lift;
 }
 function update(t,state={}){
   const {turn=0,pet=0}=state;
   const {eyes,chew,neck,head:nod,yaw,roll}=manner('ondine',t,{...state,swim:1,walk:0});
   const phase=1.91*t+.224*Math.sin(t*.83);
   swim(phase,state);
   headPose(bones,{tilt:.63*neck-.045+.034*Math.cos(phase-.35),nod:.78*nod,
     yaw:.83*yaw,roll:roll+.056*turn,chew});
   clock.value=t;blink.value=eyes;
   m.emissiveIntensity=.089+.013*Math.cos(phase)+.08*pet;
 }
 update(0);
 return {root,meshes:[body],mouth,update,dance,head,height,stride:.58,pace:.93};
}
