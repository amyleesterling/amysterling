import * as T from 'three';

// M10 faces +Z. Coordinates below are fractions of standing height, measured
// from the rear edge and the floor. Hooves keep full weight on the root.
export async function raspberry(loader){
 const gltf=await loader.loadAsync('assets/raspberry.glb');
 const source=gltf.scene.getObjectByProperty('isMesh',true);
 const geo=source.geometry;
 geo.computeBoundingBox();
 const b=geo.boundingBox,h=b.max.y-b.min.y;
 geo.translate(0,-b.min.y,-b.min.z);
 geo.scale(1/h,1/h,1/h);
 const pos=geo.attributes.position,indices=[],weights=[];
 const s=T.MathUtils.smoothstep;
 for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),z=pos.getZ(i);
   const neck=s(y,.55,.84)*s(z,.74,1.04);
   const tail=1-s(z,.26+.22*y,.32+.31*y);
   const breath=(1-neck-tail)*s(y,.36,.6);
   indices.push(0,1,2,3);weights.push(1-neck-tail-breath,breath,neck,tail);
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 const bones=[[0,0],[.53,.78],[.63,1.02],[.62,.52]].map(([y,z],i)=>{
   const bone=new T.Bone();bone.name=['Ground','Ribcage','Neck','Tail'][i];bone.position.set(0,y,z);return bone;
 });
 bones[0].add(...bones.slice(1));
 const mesh=new T.SkinnedMesh(geo,source.material);
 mesh.add(bones[0]);mesh.bind(new T.Skeleton(bones));
 mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
 mesh.position.z=-.76;
 const root=new T.Group();root.add(mesh);root.scale.setScalar(2.48);
 root.rotation.y=1.16;root.position.z=-4.15;
 return {root,meshes:[mesh],update(t,bow){
   bones[1].scale.y=1+.018*Math.sin(t*1.95);
   bones[1].scale.x=1+.027*Math.sin(t*1.95);
   bones[2].rotation.set(.026*Math.sin(1.35*t)+.34*bow,-.14+.09*Math.sin(.72*t)-bow*.16,.04*Math.sin(t));
   bones[3].rotation.y=.065*Math.sin(1.63*t)+.052*Math.sin(2.33*t);
 }};
}
