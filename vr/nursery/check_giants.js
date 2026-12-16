// Measure the skinned, in-scene animals from the Jeep. The rest mesh
// alone won't catch a moving head crossing a phone's screen edge.
import {Vector3,PerspectiveCamera} from 'three';
import {build,stops} from './families.js?v=tidal1';
import {seatHeight,seatYaw,lookHeight,roadLens} from './seating.js?v=tidal1';
import {roadZ,eyeLine,jeepRange} from './route.js?v=tidal1';
import {largeGlade} from './clearing.js?v=tidal1';

const assert=(ok,label)=>{if(!ok)throw Error(label)};
for(const id of [11,18]){
 const spec=stops[id],scene=await build(id),scale=scene.root.scale.y;
 const [actor,...young]=id===18?[scene.root.getObjectByName('Adult swimmer'),scene.lead]:scene.root.children.filter(a=>a.getObjectByName('Skull'));
 const m=actor.getObjectByProperty('isSkinnedMesh',true),p=m.geometry.attributes.position;
 const feet=[];actor.traverse(b=>{if(b.isBone&&b.name.endsWith('Foot'))feet.push(b)});
 const eye=new Vector3(eyeLine(id),seatHeight,roadZ(id));
 const pitch=Math.atan2(lookHeight(spec)*scale-seatHeight,jeepRange(id,spec.distance))-.044;
 const views=[.446,.56,.75,1,1.14,1.28,1.4,1.5,1.6,1.78].map(aspect=>{
   const cam=new PerspectiveCamera(roadLens(id,spec,aspect),aspect,.035,350);
   cam.position.copy(eye);cam.rotation.set(pitch,seatYaw(id,aspect,false,spec.distance),0,'YXZ');cam.updateMatrixWorld(true);
   return cam;
 });
 let height=0,closest=Infinity,edge=0,front=0,back=0;
 for(let j=1;j<p.count;j++){
   if(p.getZ(j)>p.getZ(front))front=j;
   if(p.getZ(j)<p.getZ(back))back=j;
 }
 const v=new Vector3(),r=new Vector3();
 const length=v.fromBufferAttribute(p,front).distanceTo(r.fromBufferAttribute(p,back))*actor.children[0].scale.y*scale;
 const heads=[];
 for(let j=0;j<p.count;j+=9){
   if(p.getZ(j)>(id===11?.508:.93)&&p.getY(j)>(id===11?.87:.695))heads.push(j);
 }
 assert(heads.length>6,spec.title+' missing head landmarks');
 scene.arrive(0);
 try{
   for(let j=0;j<242;j++){
     const t=j/6;
     scene.tick(t,1/6,t,eye);scene.root.updateMatrixWorld(true);
     for(const i of heads){
       m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
       if(id===11)height=Math.max(height,v.y);
       if(id===18&&v.y<0)continue;
       assert(largeGlade(v.x,v.z),spec.title+' snout outside clearance');
       for(const cam of views){
         r.copy(v).project(cam);
         assert(r.z>0&&r.z<1,spec.title+' outside camera');
         edge=Math.max(edge,Math.abs(r.x),Math.abs(r.y));
       }
     }
     for(const calf of young){
       calf.getObjectByName('Pelvis').getWorldPosition(v);
       for(const foot of feet){
         foot.getWorldPosition(r);
         closest=Math.min(closest,Math.hypot(r.x-v.x,r.z-v.z));
       }
     }
   }
   console.log(spec.title,{length,standing:actor.children[0].scale.y*scale,edge,closest});
   assert(id===11?height>13.3:length>14.3&&length<15,spec.title+' scale');
   assert(closest>1.55&&edge<.986,spec.title+' framing or calf clearance');
 }finally{scene.dispose?.()}
}
