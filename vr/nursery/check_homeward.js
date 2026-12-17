// Run as an ES module from the zoo. Exercise the same real rigs on
// mobile and desktop, including young animals outside the camera frustum.
import * as T from 'three';
import {create} from './finale.js?v=roost1';
import {createJeep} from './jeep.js?v=herd1';
import {familyAt,curtain} from './homeward.js?v=roost1';
import {load} from './families.js?v=crest1';
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const stage=await create({load,chapter:'goodbye'});
const {scene,duration}=stage,car=createJeep(scene);
const box=new T.Box3().setFromObject(car,true),bounds=new T.Box3();
box.min.y=0;box.expandByVector(new T.Vector3(.45,.22,.45));
const opts={car,renderer:{shadowMap:{}},aspect:1.78,xr:false,reduced:false};
const families=scene.getObjectByName('Meadow families');
const parents=[...scene.children,...families.children].filter(a=>a.userData.family);
const siblings=families.children.filter(a=>a.userData.sibling);
const at=t=>stage.tick(duration,.1,opts,t);
at(0);
const babies=scene.children.filter(a=>parents.some(m=>m.userData.family===a.name)&&a.position.length()<6);
assert(parents.length===9&&babies.length===9&&siblings.length===7,'Missing family member');
const check=[...parents,...babies,...siblings].map(actor=>{
 const h=actor.children[0].scale.y,name=actor.name;
 // Volumes around the main joints catch paths that cross mid-turn.
 const radii=/stego|anky|calf|frill/.test(name)?[.228,.206,.173,.125,.068]:
   name==='brachio'?[.128,.094,.046,.052,.023]:[.178,.116,.093,.094,.039];
 const parts=['Pelvis','Neck','Skull','Tail','TailTip'].map((k,i)=>({
   b:actor.getObjectByName(k),p:new T.Vector3(),r:h*radii[i]})).filter(x=>x.b);
 return {parts,name,actor};
});
let actorGap=100,jeepGap=100;
const greetings=new Set(),replies=new Set(),called=new Set();
const positions=babies.map(a=>a.position.clone());
for(let i=0;i<=(curtain+3)*10;i++){
 const t=i*.1,frame=at(t),family=familyAt(t),key=frame.family;
 scene.updateMatrixWorld(true);bounds.copy(box).applyMatrix4(car.matrixWorld);
 if(t<4||t>curtain+2)assert(frame.fin===1,'Missing end card');
 if(t>6&&t<curtain)assert(key&&frame.fin===0,'End card obstructs a parent');
 if(key){
   if(!called.has(key)){
     called.add(key);assert(key===family.kid,'Wrong parent');
     const baby=babies.find(a=>a.name===key);
     assert(baby.position.length()<6,'Baby left before its invitation');
   }
   if(frame.voices.some(c=>c.clip===family.voice))greetings.add(key);
   if(frame.voices.some(c=>c.clip===family.reply))replies.add(key);
 }
 for(let j=0;j<check.length;j++){
   const {name,actor,parts}=check[j];
   assert(actor.visible,'Family disappeared '+name);
   for(const {b,p,r} of parts){
     p.setFromMatrixPosition(b.matrixWorld);
     jeepGap=Math.min(jeepGap,bounds.distanceToPoint(p)-r);
     assert(Math.hypot(p.x,p.z)>r+1.35,'Too close to guest '+name);
     for(let k=0;k<j;k++)for(const v of check[k].parts){
       const gap=p.distanceTo(v.p)-r-v.r;
       if(gap<actorGap)actorGap=gap;
       assert(gap>-.02,name+' crosses '+check[k].name+' near '+t);
     }
   }
 }
}
assert(jeepGap>.45,'Too close to the parked Jeep');
assert(called.size===9&&greetings.size===9&&replies.size===9,'Missing a greeting or reply');
for(const baby of babies){
 const m=parents.find(a=>a.userData.family===baby.name);
 const other=siblings.find(a=>a.userData.sibling===baby.name);
 assert(baby.position.length()>13&&baby.position.distanceTo(m.position)<4.1,'Did not rejoin '+baby.name);
 if(other)assert(other.position.distanceTo(m.position)<4.1,'Separated siblings '+baby.name);
}
for(const baby of babies){
 const m=parents.find(a=>a.userData.family===baby.name);
 let p;
 for(let t=0;t<curtain;t++)if(familyAt(t)?.kid===baby.name){p=familyAt(t);break}
 const skull=m.getObjectByName('Skull');
 const head=age=>{at(p.at+age);return skull.getWorldQuaternion(new T.Quaternion())};
 const neutral=head(0);
 assert(neutral.angleTo(head(.67))>.095,'Missing nod '+baby.name);
 assert(neutral.angleTo(head(2.32))>.15,'Missing beckon '+baby.name);
}
opts.xr=true;
const still=at(0);
for(let t=0;t<=curtain;t+=.5){
 const pose=at(t);
 assert(pose.yaw===still.yaw&&pose.pitch===still.pitch&&pose.fov===still.fov,'Forced turn in headset');
}
at(0);
assert(babies.every((a,i)=>a.position.distanceTo(positions[i])<.001),'Replay did not restore ring');
stage.dispose();
console.log('Nine invitations, seven siblings, nods, replies, clearance, VR and replay passed.',{actorGap,jeepGap});
