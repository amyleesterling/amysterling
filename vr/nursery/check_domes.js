// Check the animated surface of the crown, including on a replay.
// A flash of the sound or the same distance between the hips can be
// misleading if the two skulls pass in front of one another.
import {Vector3} from 'three';
import {build} from './families.js?v=lagoon1';
import {seatHeight} from './seating.js?v=lagoon1';
import {roadZ} from './route.js';

const assert=(ok,message)=>{if(!ok)throw Error(message)};
const scene=await build(10),{root}=scene;
const actors=root.children.filter(a=>a.getObjectByName('Skull'));
const eye=new Vector3(0,seatHeight,roadZ(10));
const v=new Vector3(),q=new Vector3();
scene.arrive(0);
root.updateMatrixWorld(true);
const inverse=root.matrixWorld.clone().invert();
const pose=t=>{scene.tick(t,.025,t,eye);root.updateMatrixWorld(true)};

function skinned(actor){
 const m=actor.getObjectByProperty('isSkinnedMesh',true),p=m.geometry.attributes.position;
 const head=[],feet=[[],[]];
 for(let i=0;i<p.count;i++){
   if(p.getY(i)>.62&&p.getZ(i)>.23)head.push(i);
   if(p.getY(i)<.022)feet[+(p.getX(i)>0)].push(i);
 }
 assert(feet.every(ids=>ids.length>5)&&head.length>100,'missing landmarks');
 return {
   face(sign){
     let d=-Infinity,tip;const point=new Vector3();
     for(const i of head){
       m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).applyMatrix4(inverse);
       if(sign*v.x>d){d=sign*v.x;tip=i;point.copy(v)}
     }
     return {x:d,point,at:tip};
   },
   crown(i){return p.getY(i)>.957&&p.getZ(i)>.5},
   feet:feet.map(set=>{
     const prev=new Vector3();
     let start=true,air=false,lifts=0;
     return ()=>{
       q.setScalar(0);
       let low=Infinity;
       for(const i of set){
         m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
         q.add(v);low=Math.min(low,v.y);
       }
       q.divideScalar(set.length);
       if(!air&&low>.045)lifts++;
       air=low>.045;
       const drift=start?0:prev.distanceTo(q);
       prev.copy(q);start=false;
       return {low,lifts,drift};
     };
   })
 };
}
try{
 assert(actors.length===3,'visitor missing');
 const [host,young,guest]=actors;
 assert(guest.name==='Challenger'&&guest.userData.young===false,'wrong playmate');
 assert(host.getObjectByName('Skull')!==guest.getObjectByName('Skull'),'shared rig');
 const a=skinned(host),b=skinned(guest);
 function gap(){
   const left=a.face(1),right=b.face(-1);
   return -left.x-right.x;
 }
 let nearest=Infinity,knocks=0,peak=0,clearance=Infinity;
 for(let k=0;k<=960;k++){
   const t=k/40;
   if(k===212)scene.chirp(t);
   pose(t);
   for(const voice of scene.voices)if(voice.sound==='knock'){
     knocks++;assert(Math.abs(t-6.4)<.02,'early or late knock');
   }
   const watcher=young.getObjectByName('Skull').getWorldPosition(q);
   for(const actor of [host,guest]){
     const other=actor.getObjectByName('Skull').getWorldPosition(v);
     clearance=Math.min(clearance,watcher.distanceTo(other));
   }
   if(k===0||k===540)assert(guest.position.x>6.6,'visitor did not run off');
   if(k===225||k===285)assert(gap()>.18,'missed approach or rebound');
   if(k>=241&&k<=268){
     const l=a.face(1),r=b.face(-1);
     nearest=Math.min(nearest,-l.x-r.x);
     if(k===256){
       assert(a.crown(l.at)&&b.crown(r.at),'snout made contact first');
       assert(Math.abs(l.x+r.x)<.003&&l.point.distanceTo(r.point)<.020,'gap at contact');
     }
   }
   const pads=b.feet.map(read=>read());
   peak=Math.max(peak,Math.min(...pads.map(f=>f.drift)));
   assert(pads.some(p=>p.low<.015&&p.drift<.002),'floating visitor at '+t);
   if(k===256)assert(pads.every(p=>p.lifts>=4),'run-in lost its stride');
 }
 console.log({nearest,knocks,peak,clearance});
 assert(nearest>-.003&&nearest<.001&&knocks===1,'repeated or missing contact');
 assert(clearance>.38,'youngster too close');
 scene.arrive(25);
 pose(25.01);pose(31.39);pose(31.43);
 assert(Math.abs(gap())<.004&&scene.voices.some(v=>v.sound==='knock'),'missed contact on replay');
}finally{scene.dispose?.()}
