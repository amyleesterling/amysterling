// Run with import('./check_scenic.js') in the park. Cover both mobile
// and desktop rigs using the browser's normal quality selection.
import * as T from 'three';
import {excursion} from './outings.js?v=flight1';
import {load} from './families.js?v=sand1';
import {Pilot,flightFloor} from './scenic.js?v=flight1';
import {circuit,pad,nearRoad} from './meadow-path.js?v=flight1';
import {lookouts} from './meadow-families.js?v=flight1';
import {level,streamMargin} from './meadow.js?v=flight1';
const check=(ok,why)=>{if(!ok)throw Error(why)};
const car=new T.Group(),rotor={model:new T.Group(),animate(){}};
const opts={aspect:1.66,car,xr:false,controls:{},renderer:{shadowMap:{}}};
const park=await excursion('finale',load,'drive');
try{
 park.update(0,opts);
 const animals=park.scene.children.filter(a=>a.name&&a.getObjectByProperty('isSkinnedMesh',true));
 const pt=new T.Vector3(),seen=new Set();
 for(let i=0;i<43;i++){
   for(let j=0;j<10;j++)park.update(.093,opts);
   park.scene.updateMatrixWorld(true);
   for(const a of animals){
     if(!a.visible)continue;
     seen.add(a);
     const m=a.getObjectByProperty('isSkinnedMesh',true);
     m.skeleton.update();
     for(let v=i%17;v<m.geometry.attributes.position.count;v+=17){
       m.getVertexPosition(v,pt).applyMatrix4(m.matrixWorld);
       check(Number.isFinite(pt.lengthSq()),'Invalid pose for '+a.name);
       check(pt.y>3.1||!nearRoad(pt.x,pt.z,2.95),a.name+' in the Jeep or helipad buffer');
       check(pt.y>.1||level(pt.x,pt.z)>-.08,a.name+' off the bank');
       if(['amber','cobalt','pepper','cinnamon'].includes(a.name)){
         check(streamMargin(pt.x,pt.z)>0,a.name+' outside the island');
       }
       check(pt.y<flightFloor(pt.x,pt.z)-1.5,a.name+' in helicopter airspace');
     }
   }
 }
 check(seen.size>=23,'Missing meadow families');
 park.next();park.update(.1,opts);
 check(park.chapter==='flight'&&park.vehicle,'No flight after Jeep');
 park.restart('goodbye');park.update(.1,opts);
 check(!park.vehicle&&park.chapter==='goodbye','Replay did not exit the vehicle');
}finally{park.dispose()}
for(const mode of ['flight','drive']){
 const pilot=new Pilot(mode);
 for(const family of lookouts){
   pilot.aim(family.name);
   for(let j=0;j<2400&&!pilot.arrived;j++){
     if(mode==='drive')pilot.drive(.043,{},car);
     else pilot.fly(.043,{},false,rotor);
   }
   check(pilot.arrived,'No arrival by '+mode+' at '+family.name);
 }
}
const all=new Set();
for(const dt of [1/90,.033,.12]){
 const p=new Pilot('flight');
 for(let t=0;t<115;t+=dt){
   p.fly(dt,{},false,rotor);
   if(p.phase==='cruise'){
     all.add(p.waypoint);
     check(p.location.y>=flightFloor(p.location.x,p.location.z),'Below safe altitude');
   }
 }
 for(let n=0;n<19;n++){
   const d=new Pilot('flight',false);
   d.fly(dt,{},false,rotor);check(d.onPad,'Took off without motion preference');
   d.toggle();
   for(let t=0;t<n*1.8;t+=dt)d.fly(dt,t<11?{}:{forward:1,turn:n%2?.21:-.61,up:n%3?-1:1},true,rotor);
   d.land();
   for(let t=0;t<60&&!d.onPad;t+=dt){
     const before=d.location.clone();d.fly(dt,{},true,rotor);
     check(before.distanceTo(d.location)<dt*16.5,'Sudden landing movement');
   }
   check(d.onPad&&Math.hypot(d.location.x-pad[0],d.location.z-pad[1])<.01,'Missed landing');
 }
}
check(all.size===11,'Air tour incomplete');
console.log('Passed',Math.round(circuit),'metre loop, nine lookouts, both vehicles and 57 approaches.');
