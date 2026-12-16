// Pair clearances across the grazing patches, including swapped sides
// when a guest starts with a link to the second unicorn of a pair.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,context,next){
 if(id==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
 return next(id,context);
}});
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const {forager}=await import('../trails.js');
const {routesFor,outing}=await import('../outings.js');
const {prairie}=await import('../cloudberry-plan.js');
const {Group}=await import('three');
const fjord=await import('../frost-plan.js'),court=await import('../court-plan.js');
const grove=await import('../wildrose-plan.js'),hollow=await import('../hollow-plan.js');
const {starFloor,starClear,cavernY,starSites}=await import('../starcave-layout.js');
const {coastFloor,coastClear,sand,coastSites}=await import('../coast-plan.js');
delete globalThis.document;
const routes={
 meadow:{...prairie},frost:{...fjord,ridePoints:fjord.fjordRide},court:{...court,ridePoints:court.courtRide},
 grove:{...grove},hollow:{...hollow},grotto:{floor:starFloor,clear:starClear,height:cavernY,sites:starSites},
 shore:{floor:coastFloor,clear:coastClear,height:sand,sites:coastSites}
};
const patches=[
 [[-1.48,-3.61],[-2.7,-5.4],[.4,-3.03],[-2.3,-3.95],[-.44,-4.29]],
 [[1.48,-6.39],[2.65,-4.83],[.18,-7.45],[2.34,-6.38],[-.72,-6.3]]
];
let samples=0,seconds=0,min=Infinity,count=0;
const at=(slot,[x,z])=>{
 const route=forager(slot),pivot=new Group();
 route.pos.set(x,0,z);pivot.position.copy(route.pos);
 return {route,pivot,yaw:route.yaw,pony:{height:2.5,update(){}}};
};
for(const [key,region]of Object.entries(routes)){
 routesFor(region,key);
 for(const slot of [0,1]){
   const dt=1/24;
   for(const a of patches[slot])for(const b of patches[1-slot]){
     const f=at(slot,a),mate=at(1-slot,b);
     const ride=outing(region,f,mate,0,false);
     const initial=f.pivot.position.distanceTo(mate.route.pos);
     assert(ride.stops.length>=4&&ride.stops.every((v,i)=>v.at>0&&v.at<ride.duration&&(!i||v.at>ride.stops[i-1].at)),key+' invalid views');
     count++;
     const [x,z]=ride.aside;
     let hold=0;
     for(let j=0;ride.elapsed<ride.duration;j++){
       const p=mate.route.pos;
       if(Math.hypot(x-p.x,z-p.z)>.081)mate.route.step(dt,1.29,true,null,ride.aside);
       else mate.route.watch(dt,f.route.pos);
       assert(region.clear(p.x,p.z,.47),key+' unsafe wait');
       const before=ride.elapsed;
       ride.advance(dt);samples++;
       const gap=f.pivot.position.distanceTo(p);
       if(gap<Math.min(initial-.001,1.8))throw Error(key+' '+JSON.stringify({a,b,x,z,initial,gap,at:ride.elapsed}));
       if(ride.elapsed===before)hold+=dt;
       min=Math.min(min,gap);
       assert(hold<9,'companion did not finish stepping aside');
       if(ride.elapsed>=12&&ride.elapsed<ride.duration-12)ride.elapsed=ride.duration-12;
     }
     seconds=Math.max(seconds,hold);
   }
 }
}
console.log({count,samples,min,seconds});
