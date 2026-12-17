// Run with import('./check_scenic.js') in the park. Cover both mobile
// and desktop rigs using the browser's normal quality selection.
import * as T from 'three';
import {excursion} from './outings.js?v=range1';
import {load} from './families.js?v=crest1';
import {Pilot,flightFloor,itinerary} from './scenic.js?v=range1';
import {bounds,meadowBounds,destinations} from './island.js?v=range1';
import {circuit,pad,nearRoad,frame,bridges,ground} from './meadow-path.js?v=range1';
import {lookouts} from './meadow-families.js?v=range1';
import {level,streamMargin} from './meadow.js?v=range1';
const check=(ok,why)=>{if(!ok)throw Error(why)};
const span=(meadowBounds.east-meadowBounds.west)*(meadowBounds.south-meadowBounds.north);
check(span>=10*101*71&&circuit>3250,'Meadow has shrunk');
check(bridges.length===4,'Missing bridge');
for(let s=0;s<circuit;s+=.73)check(Math.abs(frame(s).pitch)<.135,'Abrupt road grade');
const car=new T.Group(),rotor={model:new T.Group(),animate(){}};
const opts={aspect:1.66,car,xr:false,controls:{},renderer:{shadowMap:{}}};
const park=await excursion('finale',load,'drive');
try{
 park.update(0,opts);
 check(!park.vehicle.automatic&&park.vehicle.speed===0,'Jeep moved without a driver');
 const animals=[];
 park.scene.traverse(a=>{
   if(a.isGroup&&a.name&&a.children.some(m=>m.isScene||m.isGroup&&m.getObjectByName('Skull'))&&a.getObjectByProperty('isSkinnedMesh',true))animals.push(a);
 });
 const pt=new T.Vector3(),seen=new Set();
 for(let i=0;i<64;i++){
   // Inspect each section while it is in view, including the back loop.
   park.vehicle.distance=i*circuit/64;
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
 check(seen.size>=31,'Missing meadow families, saw '+seen.size);
 park.next();park.update(.1,opts);
 check(park.chapter==='flight'&&park.vehicle,'No flight after Jeep');
 const helo=park.scene.getObjectByName('Sprig 01 · Observation helicopter');
 await helo.userData.ready;
 const skin=helo.getObjectByName('Riveted enamel · ZOO 01');
 check(skin.material.map?.image?.width===2048&&skin.material.normalMap?.image?.width===1024,'Unpainted airframe');
 for(const key of ['position','uv','normal'])check(skin.geometry.attributes[key].array.every(Number.isFinite),'Nonfinite '+key);
 const canopy=helo.getObjectByName('Panoramic windscreen').parent;
 park.vehicle.inside=true;park.update(.1,opts);
 check(!canopy.visible,'Windshield glare in the cockpit');
 park.vehicle.inside=false;park.update(.1,opts);
 check(canopy.visible,'Missing exterior glass');
 // Check the overlap between both clearance grids, including the tree
 // crowns just beyond the meadow and a turning rotor beside each crown.
 const m=new T.Matrix4(),s=new T.Vector3(),q=new T.Quaternion();
 let n=0;
 park.scene.traverse(batch=>{
   if(batch.name!=='Timberline')return;
   for(let i=0;i<batch.count;i++){
     batch.getMatrixAt(i,m);m.decompose(pt,q,s);n++;
     for(const [a,b] of [[0,0],[10,0],[0,10],[-10,0],[0,-10]]){
       check(flightFloor(pt.x+a,pt.z+b)>pt.y+s.y,'Rotor in canopy at '+pt.x+', '+pt.z);
     }
   }
 });
 check(n>100,'No woodland to test');
 const ginkgo=park.scene.getObjectByName('Ginkgo, ferns and wildflowers');
 check(!!ginkgo,'Missing western grove');
 const tips=ginkgo.geometry.attributes.position;
 for(let i=0;i<tips.count;i+=17){
   const v=new T.Vector3().fromBufferAttribute(tips,i);
   check(flightFloor(v.x,v.z)>v.y+1.5,'Low pass intersects a ginkgo bough');
 }
 let seed=711;
 const random=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<10000;i++){
   const x=T.MathUtils.lerp(bounds.west,bounds.east,random());
   const z=T.MathUtils.lerp(bounds.north,bounds.south,random());
   check(flightFloor(x,z)>ground(x,z)+1,'Skids under terrain at '+x+', '+z);
 }
 park.next();park.update(.1,opts);park.update(.1,opts);
 check(park.vehicle.mode==='drive'&&!park.vehicle.automatic&&park.vehicle.speed===0,'Flight did not return to a parked Jeep');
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
for(const dt of [1/90,.033,.12]){
 const all=new Set();
 const p=new Pilot('flight');
 const passes=lookouts.map(()=>false);
 for(let t=0;t<241;t+=dt){
   p.fly(dt,{},false,rotor);
   if(p.phase==='cruise'){
     all.add(p.waypoint);
     check(p.location.y>=flightFloor(p.location.x,p.location.z),'Below safe altitude');
     lookouts.forEach(({where:a},i)=>{
       if(Math.hypot(p.location.x-a.x,p.location.z-a.z)<41&&p.clearance<12)passes[i]=true;
     });
   }
 }
 check(all.size===itinerary.length,'Air tour incomplete');
 check(passes.every(Boolean),'Missed low pass at '+lookouts[passes.indexOf(false)]?.title);
 for(let n=0;n<19;n++){
   const d=new Pilot('flight',false);
   d.fly(dt,{},false,rotor);check(d.onPad,'Took off without motion preference');
   d.toggle();
   for(let t=0;t<n*1.8;t+=dt)d.fly(dt,t<11?{}:{forward:1,turn:n%2?.21:-.61,up:n%3?-1:1},true,rotor);
   d.land();
   for(let t=0;t<60&&!d.onPad;t+=dt){
     const before=d.location.clone();d.fly(dt,{},true,rotor);
     check(before.distanceTo(d.location)<dt*44,'Sudden landing movement');
   }
   check(d.onPad&&Math.hypot(d.location.x-pad[0],d.location.z-pad[1])<.01,'Missed landing');
 }
 const h=new Pilot('flight');
 const move=(span,input,until)=>{
   for(let t=0;t<span&&!until?.();t+=dt){
     const v=h.location.clone();
     h.fly(dt,input,false,rotor);
     check(v.distanceTo(h.location)<=dt*45,'Sudden movement in free flight');
     if(!h.onPad&&!h.locked)check(h.location.y>=flightFloor(h.location.x,h.location.z),'Low free flight');
   }
 };
 move(6,{});
 const bearing=h.heading;
 move(1,{turn:1,up:1});
 check(h.manual&&h.heading<bearing-.55&&h.clearance>10,'No manual control');
 move(2,{up:-1});
 move(1,{});
 check(h.clearance<7,'Could not descend');
 h.toggle();
 check(h.automatic,'Could not resume the tour');
 for(const a of destinations){
   h.aim(a.name);move(160,{},()=>h.arrived);
   check(h.arrived,'Missed '+a.name);
   move(4,{});
   check(h.clearance<=16,'Too high above '+a.name+' at '+h.clearance);
 }
 for(const xy of [[bounds.west+7,bounds.north+7],[bounds.east-7,bounds.south-7]]){
   h.aim(xy);move(178,{},()=>h.arrived);
   check(h.arrived&&Math.hypot(h.location.x-xy[0],h.location.z-xy[1])<5,'Missed map point');
   move(32,{up:1});
   check(h.location.y>bounds.ceiling-1&&h.location.y<=bounds.ceiling,'Ceiling');
   h.land();move(158,{},()=>h.onPad);
   check(h.onPad,'No return from island edge');
 }
}
console.log('Passed',Math.round(circuit),'metre loop, low flight, island visits, steering and returns.');
