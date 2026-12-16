// Exercise the actual moving Jeep, rigs and skinned body surfaces, including
// off-screen family members. Run in the tour with import('./check_finale.js').
import * as T from 'three';
import {create} from './finale.js?v=meadow1';
import {createJeep} from './jeep.js?v=forest1';
import {load} from './families.js?v=tidal1';
import {streamMargin} from './meadow.js?v=meadow1';

const stage=await create({load});
const car=createJeep(new T.Group());
const body=new T.Box3().setFromObject(car,true),bound=new T.Box3();
body.min.y=0;
body.expandByVector(new T.Vector3(.45,.22,.45));
const opts={renderer:{shadowMap:{}},aspect:1.74,car,xr:false,reduced:false};
const point=new T.Vector3(),animals=stage.scene.children.filter(a=>a.isGroup&&a.name);
const rex=new Set(['amber','cinnamon','pepper']),ids=new Set();
const summary=new Map();
function require(ok,msg){if(!ok)throw Error(msg)}
for(let k=0;k<=Math.ceil(stage.duration*10);k++){
 const t=k*.1;
 const frame=stage.tick(t,.1,opts);
 stage.scene.updateMatrixWorld(true);car.updateMatrixWorld(true);
 bound.copy(body).applyMatrix4(car.matrixWorld);
 ids.add(frame.id);
 require(frame.fov>14&&frame.fov<105&&Number.isFinite(frame.yaw),'Invalid lens at '+t);
 for(const actor of animals){
   if(!actor.visible)continue;
   const name=actor.name;
   if(!summary.has(name))summary.set(name,{jeep:Infinity,bank:Infinity,lowest:Infinity});
   const metric=summary.get(name);
   actor.traverseVisible(m=>{
     if(!m.isSkinnedMesh)return;
     const n=m.geometry.attributes.position.count;
     // Rotate through the un-sampled vertices on the next frame.
     const skip=Math.max(1,Math.floor(n/370));
     for(let j=k%skip;j<n;j+=skip){
       m.getVertexPosition(j,point);point.applyMatrix4(m.matrixWorld);
       metric.jeep=Math.min(metric.jeep,bound.distanceToPoint(point));
       metric.lowest=Math.min(metric.lowest,point.y);
       if(rex.has(name))metric.bank=Math.min(metric.bank,streamMargin(point.x,point.z));
     }
   });
 }
}
for(const [name,{jeep,bank,lowest}] of summary){
 console.log(name,jeep.toFixed(2),'m beyond buffer',lowest.toFixed(3),'m lowest',Number.isFinite(bank)?bank.toFixed(2)+' m to water':'');
 require(jeep>.2&&Number.isFinite(jeep),name+' too close to Jeep');
 require(bank>.1,name+' enters stream');
 require(lowest>-.09&&Number.isFinite(lowest),name+' ground contact');
}
require(summary.size===14&&ids.size>=9,'Expected the complete family parade');
require(stage.tick(stage.duration,0,opts).fin===1,'Missing Fin');
stage.dispose();
console.log('Passed finale from first giant through the calf’s goodbye.');
