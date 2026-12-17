import * as T from 'three';
import {group,shadow,V} from '../cretaceous/field.js';
import {footwork} from './footwork.js?v=spit1';
import {bindPalate,voiceJaw} from './vocal-jaws.js?v=sprig1';

// A second animal needs its own bones even when the two skins share
// textures. The reference nodes can include grafted eye and feather meshes.
export function duplicate(source){
 const scene=source.scene.clone(true);
 scene.traverse(m=>{
   if(!m.isSkinnedMesh)return;
   const skeleton=m.skeleton.clone();
   skeleton.bones=m.skeleton.bones.map(b=>scene.getObjectByName(b.name));
   m.bind(skeleton,m.bindMatrix);
   bindPalate(m);
 });
 return {scene,animations:source.animations};
}

const {cos,sin,PI}=Math;
const tau=2*PI;
// Share the silhouette's bound with tiny independent pieces such as
// the tongue. Measuring a skinned mesh before the renderer has updated
// its bind inverse can multiply the scale twice, drawing distant animals
// behind both eyes. Measure the unswung meshes in the same frame instead.
export function meadowBounds({actor,model,size}){
 actor.updateMatrixWorld(true);
 const box=new T.Box3(),part=new T.Box3(),skins=[];
 model.traverse(mesh=>{
   if(!mesh.isSkinnedMesh)return;
   const geo=mesh.geometry;
   if(!geo.boundingBox)geo.computeBoundingBox();
   box.union(part.copy(geo.boundingBox).applyMatrix4(mesh.matrixWorld));
   skins.push(mesh);
 });
 const sphere=box.getBoundingSphere(new T.Sphere());
 sphere.radius+=size*.33;
 for(const mesh of skins){
   mesh.boundingSphere=sphere.clone().applyMatrix4(new T.Matrix4().copy(mesh.matrixWorld).invert());
   mesh.frustumCulled=true;
 }
}
export function body(parent,source,size,name,flight=false){
 const model=source.scene,actor=group(parent);
 actor.name=name;
 actor.add(model);model.scale.setScalar(size);
 const bones={},rest=[];
 model.traverse(b=>{
   if(b.isSkinnedMesh){
     b.frustumCulled=false;b.castShadow=b.receiveShadow=true;
     b.material.metalness=0;b.material.roughness=.85;
     if(b.material.vertexColors&&!b.userData.palate)b.material.color.setRGB(1.58,1.83,2.14);
   }
   if(!b.isBone)return;
   bones[b.name]=b;
   rest.push([b,b.quaternion.clone(),b.position.clone()]);
 });
 const plant=flight?null:footwork(model);
 const spine=['Neck','Cervical2','Cervical3','Cervical4','Cervical5','Cervical6','Cervical7','UpperNeck'].filter(n=>bones[n]);
 const long=spine.length>2;
 const shade=shadow(actor,0,.014,0,size*(long?1.3:1.04),size*(long?2:1.5),.51);
 const inv=new T.Quaternion(),orientation=new T.Quaternion(),axis=V();
 function tilt(key,x=0,y=0,z=0){
   const b=bones[key];
   if(!b)return;
   axis.set(x,y,z);const angle=axis.length();
   if(angle<1e-6)return;
   b.parent.getWorldQuaternion(inv).invert();
   axis.normalize().applyQuaternion(orientation).applyQuaternion(inv);
   b.quaternion.premultiply(inv.setFromAxisAngle(axis,angle));
 }
 function reset(){
   for(const [bone,q,p] of rest){bone.quaternion.copy(q);bone.position.copy(p)}
   if(bones.Mandible)voiceJaw(bones.Skull);
   actor.getWorldQuaternion(orientation);
 }
 // Pose axes are in the animal's own frame, independent of the bone
 // rolls chosen in Blender. Positive inclination lowers the nose.
 function gait(t,action,dip=0,turn=0,roll=0,sink=0){
   reset();plant(actor,action,sink);
   const wave=sin(action.phase*tau)*action.motion;
   const calm=.023*sin(t*1.96)+.031*wave;
   for(let j=0;j<spine.length;j++){
     const part=j/spine.length;
     tilt(spine[j],(dip+.027*sin(t*1.29-part*1.82)+calm*.26)/spine.length,
       ((long?.88:.7)*turn+.035*sin(t*1.69-part)-wave*.049)/spine.length);
   }
   tilt('Skull',-.17*dip-calm,(long?.12:.3)*turn,roll+.022*sin(t*2.3));
   tilt('Tail',.031*sin(.89*t),.11*sin(t*1.28)+.057*wave);
   tilt('TailTip',.052*cos(.91*t),.161*sin(t*1.28-1.23));
   tilt('LArm',wave*.114+.043*sin(1.8*t));
   tilt('RArm',-wave*.114+.043*sin(1.8*t));
   shade.visible=actor.position.y>-.048;
 }
 return {actor,model,bones,shade,gait,reset,tilt,size};
}

// Duplicates can share geometry and materials, but the skeleton textures
// are unique. Contact shadows use the common plane and alpha texture.
export function retire(root,actors){
 const used=new Set();
 for(const {model,shade} of actors){
   model.traverse(m=>{
     if(m.skeleton)used.add(m.skeleton);
     if(m.geometry)used.add(m.geometry);
     if(m.material){
       used.add(m.material);
       for(const v of Object.values(m.material))if(v?.isTexture)used.add(v);
     }
   });
   used.add(shade.material);
 }
 used.forEach(item=>item.dispose());root.removeFromParent();
}
