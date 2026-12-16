// Import from a browser at /vr/nursery/. Sweep the actual chassis along
// the road, then compare posed skin samples throughout each encounter.
// Testing against the entire swept road catches a calf crossing the lane
// at any time, independently of how long the visitor stops to watch it.
import {Box3,Group,Vector3,Matrix4} from 'three';
import {route,slot,roadZ,eyeLine,together} from './route.js?v=tidal1';
import {steer} from './road.js?v=flight1';
import {build,stops} from './families.js?v=herd1';
import {createJeep} from './jeep.js?v=herd1';
import {trailSeat,trailSeconds} from './promenade.js?v=herd1';
import {cabinOffset} from './seating.js?v=tidal1';

const car=createJeep(new Group()),rig=new Group();
const envelope=new Box3().setFromObject(car,true);
envelope.min.y=0;
envelope.expandByVector(new Vector3(.45,.22,.45));
const edge=new Map(),v=new Vector3(),inverse=new Matrix4();
for(let j=1;j<route.length;j++){
 const a=route[j-1],b=route[j],n=Math.ceil((roadZ(a)-roadZ(b))*20);
 for(const reverse of [false,true])for(let k=0;k<=n;k++){
   const f=k/n,z=roadZ(a)*(1-f)+roadZ(b)*f;
   steer(rig,car,z,cabinOffset(a)*(1-f)+cabinOffset(b)*f,1,0,reverse);
   car.updateMatrix();
   const box=envelope.clone().applyMatrix4(car.matrix);
   for(let bin=Math.floor(box.min.z*20);bin<=Math.floor(box.max.z*20);bin++){
     edge.set(bin,Math.max(box.max.x,edge.get(bin)??-Infinity));
   }
 }
}
function sample(root,frame,measure){
 let min=Infinity;
 root.traverseVisible(m=>{
   if(!m.isSkinnedMesh)return;
   const n=m.geometry.attributes.position.count,step=Math.max(1,Math.floor(n/340));
   for(let j=frame%step;j<n;j+=step){
     m.getVertexPosition(j,v).applyMatrix4(m.matrixWorld);
     if(!Number.isFinite(v.x+v.y+v.z))throw Error('Non-finite skin vertex');
     min=Math.min(min,measure(v));
   }
 });
 return min;
}
const margin=p=>p.y>2.5?Infinity:p.x-(edge.get(Math.floor(p.z*20))??-Infinity);
const types=[3,4,8,15,16,17,18];
for(const id of route){
 if(types.includes(id)&&together(id).length!==1)throw Error('Mixed enclosure '+id);
 const scene=await build(id),eye=new Vector3(eyeLine(id),1.93,roadZ(id));
 try{
   let limit=Infinity,at=0;
   scene.arrive(0);
   for(let frame=0;frame<=420;frame++){
     const t=frame*.1;
     if(frame===67||frame===234)scene.chirp(t);
     scene.tick(t,.1,t,eye);scene.root.updateMatrixWorld(true);
     const gap=sample(scene.root,frame,margin);
     if(gap<limit){limit=gap;at=t}
   }
   console.log(slot(id)+1,stops[id].title,'verge beyond protected area',limit.toFixed(2),'m at',at.toFixed(1),'s');
   if(limit<0)throw Error('Entered protected area at '+id+' after '+at+'s');
   if(id!==3)continue;
   scene.coast(true);scene.excursion('trail',100);
   limit=Infinity;
   for(let frame=0;frame<=Math.round(trailSeconds*30);frame++){
     const t=frame/30;
     scene.root.localToWorld(trailSeat(t,eye));
     car.position.copy(eye);car.position.y=0;
     car.rotation.set(0,scene.root.rotation.y,0);car.updateMatrix();
     inverse.copy(car.matrix).invert();
     scene.tick(100+t,1/30,Infinity,eye);scene.root.updateMatrixWorld(true);
     limit=Math.min(limit,sample(scene.root,frame,
       p=>envelope.distanceToPoint(p.applyMatrix4(inverse))));
   }
   console.log('Beach procession',limit.toFixed(2),'m beyond protected area');
   if(!limit)throw Error('Jeep reached family on the way to the beach');
 }finally{scene.dispose?.()}
}
