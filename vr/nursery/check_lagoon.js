import {lane} from './road.js?v=atlas1';
import {floor} from './riverbed.js?v=atlas1';
// Sample two circuits of the real family with the camera in the Jeep.
// The adult should turn, pause and lean close without slipping or
// swimming through the young. Ripples originate where each foot lands.
import {Vector3} from 'three';
import {build,stops} from './families.js?v=atlas1';
import {seatHeight} from './seating.js?v=atlas1';
import {roadZ} from './route.js?v=atlas1';
import {largeGlade} from './clearing.js?v=atlas1';

const assert=(ok,s)=>{if(!ok)throw Error(s)};
const scene=await build(15),{root}=scene,eye=new Vector3(0,seatHeight,roadZ(15));
const pool=root.getObjectByName('Lagoon'),{rings:wakes,reflecting}=pool.material.uniforms;
const animals=root.children.filter(a=>a.getObjectByName('Skull'));
const m=animals[0].getObjectByProperty('isSkinnedMesh',true),p=m.geometry.attributes.position;
const hands=['LHand','RHand'].map(name=>animals[0].getObjectByName(name));
let front=0,tail=0;
for(let j=0;j<p.count;j++){
 if(p.getZ(j)>p.getZ(front))front=j;
 if(p.getZ(j)<p.getZ(tail))tail=j;
}
const pads=animals.flatMap(a=>['HindLFoot','HindRFoot'].map(name=>({
 bone:a.getObjectByName(name),position:new Vector3(),count:0
})));
const v=new Vector3(),q=new Vector3();
let near=Infinity,far=0,slip=0,clearance=Infinity;
try{
 scene.arrive(0);
 for(let j=0;j<=54*40;j++){
   const t=j/40;
   if(j===35*40)scene.chirp(t);
   scene.tick(t,1/40,t,eye);root.updateMatrixWorld(true);
   m.getVertexPosition(front,v).applyMatrix4(m.matrixWorld);
   near=Math.min(near,v.distanceTo(eye));far=Math.max(far,v.distanceTo(eye));
   m.getVertexPosition(tail,v).applyMatrix4(m.matrixWorld);
   assert(largeGlade(v.x,v.z),'paddle outside clearing at '+t);
   for(const a of animals.slice(1)){
     const center=a.getObjectByName('Pelvis').getWorldPosition(v);
     for(const hand of hands)clearance=Math.min(clearance,hand.getWorldPosition(q).distanceTo(center));
   }
   let support=Infinity;
   const sounds=scene.voices.filter(v=>v.sound);
   assert(sounds.length===wakes.value.filter(w=>w.z===0).length,'sound and ripple count at '+t);
   for(const [k,pad] of pads.entries()){
     const wave=wakes.value[k];
     pad.bone.getWorldPosition(v);
     assert(v.x-lane(v.z)>3.9,'young swimmer in the Jeep lane at '+t);
     assert(Math.abs(floor(v.x,v.z)-(-.424))<.018,'foot off the sandbar at '+t);
     if(!wave.z){
       pad.count++;
       assert(Math.hypot(v.x-wave.x,v.z-wave.y)<.001,'wake offset from foot');
       const contact=sounds.find(s=>s.pos.x===wave.x&&s.pos.z===wave.y);
       assert(contact?.sound===(k<2?'wade':'patter'),'wrong sound or position at '+t);
       assert(contact.rate>.87&&contact.rate<1.13,'unexpected splash rate');
       assert(k>1||t%27<11.26||t%27>16.72,'extra step during pause');
     }
     if(k<2&&j)support=Math.min(support,pad.position.distanceTo(v));
     pad.position.copy(v);
   }
   if(j)slip=Math.max(slip,support);
 }
 const steps=pads.map(f=>f.count);
 console.log(stops[15].title,{steps,near,far,slip,clearance});
 assert(near<7.2&&near>5.7&&far>12.5,'no broadside or close approach');
 assert(steps.slice(0,2).every(n=>n===14)&&steps.slice(2).every(n=>n>=50),'lost footfalls');
 assert(slip<.001&&clearance>1.52,'floating or crowded waders');
 // Never start a separate reflection render from a headset camera.
 scene.reflect?.({xr:{isPresenting:true}},null,true);
 assert(!reflecting.value,'extra reflection pass in XR');
 scene.arrive(60);scene.tick(60,.025,60,eye);
 assert(wakes.value.every(w=>w.z>1.75),'old ripples visible on replay');
 const guest=scene.river(61);
 for(let j=0;j<=200;j++){
   scene.tick(61+j/24,1/24,Infinity,guest.eye);
   assert(!scene.voices.some(v=>v.sound),'lagoon still audible on river detour');
 }
}finally{scene.dispose?.()}
