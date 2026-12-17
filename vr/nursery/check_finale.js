// Exercise the actual moving Jeep, rigs and skinned body surfaces, including
// off-screen family members. Run in the tour with import('./check_finale.js').
import * as T from 'three';
import {visitors} from './goodbye.js?v=coast2';
import {create} from './finale.js?v=coast2';
import {createJeep} from './jeep.js?v=herd1';
import {load} from './families.js?v=coast2';
import {streamMargin} from './meadow.js?v=coast2';
import {passageMargin} from './wildflowers.js?v=coast2';

const stage=await create({load});
const car=createJeep(new T.Group());
const body=new T.Box3().setFromObject(car,true),bound=new T.Box3();
body.min.y=0;
body.expandByVector(new T.Vector3(.45,.22,.45));
const opts={renderer:{shadowMap:{}},aspect:1.74,car,xr:false,reduced:false};
const point=new T.Vector3(),animals=stage.scene.children.filter(a=>a.isGroup&&a.name&&a.getObjectByProperty('isSkinnedMesh',true));
const rex=new Set(['amber','cobalt','cinnamon','pepper']),ids=new Set();
const heard=new Set(),projection=new T.Matrix4(),wide=new T.PerspectiveCamera(48,2.61,.02,350);
const hits=new T.Frustum(),seen=new Set(),appeared=new Set(),box=new T.Box3();
const pack=animals.filter(a=>a.name==='runner'||a.name==='stripe');
const parents=animals.filter(a=>a.name==='amber'||a.name==='cobalt');
const minGap={flock:Infinity,pack:Infinity};
const angle=(x,z)=>Math.atan2(x,z);
const summary=new Map();
function require(ok,msg){if(!ok)throw Error(msg)}
// Test the actual blade and petal positions, including a full wind gust.
// Reserve 2 cm cells around every high tip and compare with the moving
// skin, independently of the clearance curve used to plant the patch.
const tips=new Map(),clearance=passageMargin();
const bank=stage.scene.getObjectByName('Creekside meadow • grass and flowers').geometry;
const {position:pos,floret,reed}=bank.attributes;
const cell=(x,z)=>Math.floor(x*50)+2048*Math.floor(z*50);
let flowers=0,span=Infinity,checks=0;
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i),h=y-reed.getZ(i);
 if(h<.018)continue;
 const wind=.083*h*reed.getW(i);
 if(floret.getZ(i)===2){
   flowers++;
   span=Math.min(span,clearance(x,z)-wind);
 }
 const n=Math.ceil((wind+.022)*50),key=cell(x,z);
 for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){
   const k=key+a+2048*b;
   tips.set(k,Math.max(y+.02,tips.get(k)??-Infinity));
 }
}
console.log('Flower bank',bank.index.count/3,'faces, margin',span);
require(flowers>350&&span>0,'Petals in the walking lane');
for(let k=0;k<=Math.ceil(stage.duration*10);k++){
 const t=k*.1;opts.aspect=wide.aspect;
 const frame=stage.tick(t,.1,opts);
 stage.scene.updateMatrixWorld(true);car.updateMatrixWorld(true);
 bound.copy(body).applyMatrix4(car.matrixWorld);
 ids.add(frame.id);
 if(frame.fin)require(t>66,'Fin preceded the last calf');
 for(const item of frame.voices)heard.add(item.clip??item.sound);
 wide.position.copy(frame.position);wide.rotation.set(frame.pitch,frame.yaw,0,'YXZ');
 wide.fov=frame.fov;wide.updateProjectionMatrix();wide.updateMatrixWorld();
 hits.setFromProjectionMatrix(projection.multiplyMatrices(wide.projectionMatrix,wide.matrixWorldInverse));
 // The animals must actually change position to enter the frame. Check
 // projection and separation at the sides as well as in the main shot.
 for(const a of pack)for(const b of pack){
   if(a!==b)minGap.pack=Math.min(minGap.pack,a.position.distanceTo(b.position));
 }
 for(const a of pack)for(const b of parents)minGap.flock=Math.min(minGap.flock,a.position.distanceTo(b.position));
 if(t>27&&t<28.52||t>29.74&&t<32.25){
   const who=t<28.52?'amber':'cobalt';
   const mouth=stage.scene.getObjectByName(who).getObjectByName('Jaw');
   require(mouth.quaternion.angleTo(new T.Quaternion())>.04,'Silent pose during roar');
   require(frame.voices.some(v=>v.clip===who),'Missing roar');
 }
 require(frame.fov>14&&frame.fov<105&&Number.isFinite(frame.yaw),'Invalid lens at '+t);
 for(const actor of animals){
   if(!actor.visible)continue;
   const name=actor.name;
   if(!summary.has(name))summary.set(name,{jeep:Infinity,bank:Infinity,lowest:Infinity});
   const metric=summary.get(name);box.makeEmpty();
   actor.traverseVisible(m=>{
     if(!m.isSkinnedMesh)return;
     const n=m.geometry.attributes.position.count;
     // Rotate through the un-sampled vertices on the next frame.
     const close=name==='calf'&&t>=55.8&&t<=62.5;
     const skip=close?1:Math.max(1,Math.floor(n/370));
     for(let j=k%skip;j<n;j+=skip){
       m.getVertexPosition(j,point);
       if(m.frustumCulled&&m.boundingSphere&&!m.boundingSphere.containsPoint(point))
         throw Error(name+' '+m.name+' escaped the camera culling bound at '+t);
       point.applyMatrix4(m.matrixWorld);
       if(close&&point.y<.8){
         checks++;
         if(tips.get(cell(point.x,point.z))>=point.y)throw Error('Triceratops in flowers at '+t);
       }
       box.expandByPoint(point);
       metric.jeep=Math.min(metric.jeep,bound.distanceToPoint(point));
       metric.lowest=Math.min(metric.lowest,point.y);
       if(rex.has(name))metric.bank=Math.min(metric.bank,streamMargin(point.x,point.z));
     }
   });
   if(!seen.has(actor)&&t>.01&&actor.name!=='quetzal')
     require(!hits.intersectsBox(box),name+' suddenly appeared at '+t);
   seen.add(actor);
   if(hits.intersectsBox(box))appeared.add(actor);
 }
}
console.log('Separation in metres',minGap);
require(checks>5000,'Skipped the flower pass');
console.log('Calf skin samples clear of planting',checks);
require(minGap.flock>13&&minGap.pack>1.1,'Runners crossed lanes');
require(parents.every(a=>appeared.has(a)),'Both parents must cross the frame');
for(const name of ['amber','cobalt','pepper','cinnamon','flock','trill','frill','patago','delta','dread','rumble','stego','sky','farewell']){
 require(heard.has(name),'Missing cue '+name);
}
const ring=actorsInRing();
function actorsInRing(){
 const points=[];
 for(const a of animals){
   if(!visitors.includes(a.name))continue;
   const p=a.position,r=Math.hypot(p.x,p.z);
   if(r>6)continue;
   require(r>3.8,'Calf in the Jeep');
   const towards=angle(-p.x,-p.z);
   require(Math.cos(towards-a.rotation.y)>.89,a.name+' turned away at Fin');
   points.push(towards);
 }
 return points.sort((a,b)=>a-b);
}
require(ring.length===visitors.length,'Not everyone came to say goodbye');
for(let k=0;k<ring.length;k++){
 const gap=(ring[(k+1)%ring.length]-ring[k]+Math.PI*2)%(Math.PI*2);
 require(gap>.32&&gap<1.19,'Break in the circle');
}
for(const [name,{jeep,bank,lowest}] of summary){
 console.log(name,jeep.toFixed(2),'m beyond buffer',lowest.toFixed(3),'m lowest',Number.isFinite(bank)?bank.toFixed(2)+' m to water':'');
 require(jeep>.2&&Number.isFinite(jeep),name+' too close to Jeep');
 require(bank>.1,name+' enters stream');
 require(lowest>-.09&&Number.isFinite(lowest),name+' ground contact');
}
require(summary.has('Meadow families')&&summary.size===22&&ids.size>=9,'Expected the complete family parade and families waiting behind the circle');
require(stage.tick(stage.duration,0,opts).fin===1,'Missing Fin');
stage.dispose();
console.log('Passed the meadow drive, running families, chorus and nine-calf circle.');
