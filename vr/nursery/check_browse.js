// Follow the surface of the snout and the feet for two visits. Use the
// vertices near the pads so a frozen ankle with sliding toes fails too.
import {Vector3} from 'three';
import {build} from './families.js?v=browse1';
import {seatHeight} from './seating.js?v=lagoon1';
import {roadZ} from './route.js?v=scale1';
import {largeGlade} from './clearing.js?v=browse1';

const assert=(ok,label)=>{if(!ok)throw Error(label)};
const scene=await build(11),{root}=scene,eye=new Vector3(0,seatHeight,roadZ(11));
const v=new Vector3(),q=new Vector3();
function landmarks(actor){
 const m=actor.getObjectByProperty('isSkinnedMesh',true);
 const {position:p,skinIndex}=m.geometry.attributes;
 const soles=new Map();
 let nose=0,tail=0;
 for(let i=0;i<p.count;i++){
   if(p.getZ(i)>p.getZ(nose))nose=i;
   if(p.getZ(i)<p.getZ(tail))tail=i;
   if(p.getY(i)>.023)continue;
   const name=m.skeleton.bones[skinIndex.getX(i)].name.replace(/Toes$/,'Foot');
   if(!soles.has(name))soles.set(name,[]);
   soles.get(name).push(i);
 }
 assert(soles.size===4,'missing feet');
 const pads=[...soles.values()].map(ids=>({
   ids:ids.filter((_,i)=>i%13===0),prev:new Vector3(),lifts:0,air:false
 }));
 const point=i=>m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
 return {pads,step(t){
   const face=point(nose),height=face.y,distance=face.distanceTo(eye);
   assert(largeGlade(face.x,face.z),'snout outside clearing at '+t);
   const tip=point(tail);
   assert(largeGlade(tip.x,tip.z),'tail outside clearing at '+t);
   const drift=[];
   for(const pad of pads){
     q.setScalar(0);
     let y=Infinity;
     for(const i of pad.ids){q.add(point(i));y=Math.min(y,v.y)}
     q.divideScalar(pad.ids.length);
     if(!pad.air&&y>.07)pad.lifts++;
     pad.air=y>.07;
     if(y<.049)drift.push(t?pad.prev.distanceTo(q):0);
     pad.prev.copy(q);
   }
   return {distance,height,drift:drift.sort((a,b)=>a-b)};
 }};
}
try{
 const [adult,calf]=root.children.filter(a=>a.getObjectByName('Skull'));
 const a=landmarks(adult),c=landmarks(calf);
 const joints=['Neck','Cervical2','Cervical3','Cervical4','Cervical5','Cervical6','Cervical7','UpperNeck','Skull'].map(name=>adult.getObjectByName(name));
 const length=joints.slice(1).map(j=>j.position.length()*adult.children[0].scale.y*root.scale.y);
 let low=Infinity,tall=0,reach=Infinity,slip=0;
 scene.arrive(0);
 for(let j=0;j<=2400;j++){
   const t=j/40;
   if(j===40*43)scene.chirp(t);
   scene.tick(t,.025,t,eye);root.updateMatrixWorld(true);
   const parent=a.step(t),visitor=c.step(t);
   low=Math.min(low,parent.height);tall=Math.max(tall,parent.height);
   reach=Math.min(reach,visitor.distance);
   assert(parent.drift.length===4&&visitor.drift.length>=2,'support lost at '+t);
   slip=Math.max(slip,parent.drift[3],visitor.drift[1]);
   for(let k=0;k<length.length;k++){
     const segment=joints[k].getWorldPosition(v).distanceTo(joints[k+1].getWorldPosition(q));
     assert(Math.abs(length[k]-segment)<.0001,'stretched neck at '+t);
   }
   if(t%30===8)assert(visitor.distance<3.5,'calf missed the Jeep');
   if(t%30===13)assert(parent.height<7.6,'parent missed the calf');
 }
 const lifts=c.pads.map(p=>p.lifts);
 console.log({low,tall,reach,slip,lifts});
 assert(tall>12.6&&low>4.6&&reach>2,'invalid height or proximity');
 assert(slip<.002&&lifts.every(n=>n>=20),'sliding feet');
}finally{scene.dispose?.()}
