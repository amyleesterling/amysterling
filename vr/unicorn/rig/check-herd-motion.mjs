// Exercise social-to-ride and near/far transitions with the actual GLB rigs.
import assert from 'node:assert/strict';
import {T,raspberry,loader,soleTips} from './walk-probe.mjs';
const {herd}=await import('../herd.js');
const {visitors}=await import('../visitors.js');
const {routesFor,outing}=await import('../outings.js');
const {coastFloor,coastClear,coastSites,sand}=await import('../coast-plan.js');
const {prairie}=await import('../cloudberry-plan.js');
const {safeFloor}=await import('../realms.js');
// No browser drawing needed for the magic sprites.
const context=document.createElement().getContext();
document.createElement=()=>({getContext:()=>({...context,translate(){},beginPath(){},lineTo(){},fill(){},arc(){},stroke(){},ellipse(){}})});
const eye=new T.Vector3(0,1.5,2),sound={sing(){}};
const region={floor:coastFloor,clear:coastClear,height:sand,sites:coastSites};
const turn=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
routesFor(region,'shore');

const ids=['sprout','cloudberry','nereid'];
const ponies=await Promise.all(ids.map(id=>raspberry(loader,id)));
const soles=ponies.map((p,i)=>soleTips(p.meshes[0],ids[i]));
let peakTurn=0,planted=0,slip=0;
for(const [rider,hz]of [[1,30],[0,9]]){
 const pair=herd(new T.Group(),ponies,ids,sound,true,null);
 const f=pair.friends[rider],mate=pair.friends[1-rider];
 pair.tick(0,0,eye,0);
 pair.action('meet',0,0);
 for(let i=1;i<=4*hz;i++)pair.tick(i/hz,1/hz,eye,0);
 const ride=outing(region,f,mate,4,false);
 const start=f.yaw,mesh=mate.pony.meshes[0],last=[],down=[],phase=[];
 const update=mate.pony.update;
 const footprint=(i,u,end)=>{down[i]=u<=end;phase[i]=u};
 mate.pony.update=(t,state)=>update(t,{...state,footprint});
 for(let i=1;i<=6*hz;i++){
   const previous=mate.yaw;
   pair.tick(4+i/hz,1/hz,eye,0,rider,ride);
   ride.advance(1/hz);
   peakTurn=Math.max(peakTurn,hz*turn(mate.yaw-previous));
   assert(peakTurn<=1.45+1e-6,'companion spun on ride departure: '+peakTurn+' rad/s');
   mate.pivot.updateMatrixWorld(true);
   for(const [leg,tip]of soles[1-rider].entries()){
     const p=mesh.getVertexPosition(tip,new T.Vector3()).applyMatrix4(mesh.matrixWorld);
     // At 9 Hz an entire swing can pass between two planted samples.
     // Exclude those and the deliberate idle paw after stopping.
     if(last[leg]&&down[leg]&&phase[leg]>=last[leg].phase&&mate.walk>.1){
       planted++;
       slip=Math.max(slip,last[leg].p.distanceTo(p));
     }
     last[leg]=down[leg]?{p,phase:phase[leg]}:null;
   }
 }
 mate.pony.update=update;
 assert(ride.elapsed>ride.start,'companion blocked the ride');
 // Meadow restores f.route.yaw on dismount. The final riding pose must agree.
 ride.elapsed=ride.duration;
 ride.advance(0);
 assert(turn(f.yaw-start)<1e-6&&turn(f.yaw-f.route.yaw)<1e-6,'heading jumped on return');
}
assert(planted>150&&slip<.018,'companion planted sole moved '+slip+' m');

// The foal can be asked to nuzzle immediately after leaving the flowers.
const family=await Promise.all(['briar','thistle'].map(id=>raspberry(loader,id)));
let peakFoal=0;
for(const interrupt of [false,true]){
 const pair=herd(new T.Group(),family,['briar','thistle'],sound,false,null);
 const f=pair.friends[1];
 pair.tick(0,0,eye,0);
 pair.action('find',1,0);
 for(let i=1;i<=90;i++){
   const heading=f.yaw;
   if(interrupt&&i===12)pair.action('meet',0,i/30);
   pair.tick(i/30,1/30,eye,0);
   peakFoal=Math.max(peakFoal,30*turn(f.yaw-heading));
   assert(peakFoal<.92,'foal spun on reveal: '+peakFoal+' rad/s');
 }
}

// Change only viewing distance on a paused frame. The near and distant
// models have different vertices but the same four ankle transforms.
const list=visitors(new T.Group(),'meadow',loader,sound,(x,z)=>safeFloor(prairie,x,z),
  group=>group.removeFromParent(),()=>true);
const loaded=()=>new Promise(resolve=>setImmediate(resolve));
await loaded();
assert.equal(list.length,2);
let swaps=0,maxShift=0;
for(const {f,update}of list){
 const at=d=>f.pivot.position.clone().add(new T.Vector3(0,1.5,Math.sqrt(d*d-2.25)));
 const small=f.pony;
 update(0,0,at(6.8),0);
 await loaded();
 for(let i=1;i<=8*24;i++){
   const t=i/24;
   update(t,1/24,at(7.5),0);
   if(i<4*24||i%24)continue;
   const old=f.pony;
   const ankles=f.feet.map(b=>b.getWorldPosition(new T.Vector3()));
   update(t,0,at(old===small?6.49:8.51),0);
   assert(f.pony!==old,'expected visitor detail change');
   swaps++;
   f.feet.forEach((b,j)=>{
     const p=b.getWorldPosition(new T.Vector3());
     maxShift=Math.max(maxShift,ankles[j].distanceTo(p));
   });
   assert(maxShift<1e-5,f.id+' changed stance by '+maxShift+' m during detail change');
 }
}
console.log({departureDeg:peakTurn*180/Math.PI,foalDeg:peakFoal*180/Math.PI,planted,slip,swaps,maxShift});
