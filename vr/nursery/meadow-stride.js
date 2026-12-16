// One continuous ground track per animal. Travel past the edge of the
// view, including in a wide headset, before easing to a stop.
import {course,passage} from './footwork.js?v=herd1';
import {smooth} from '../cretaceous/field.js';
import * as T from 'three';

const {PI,atan2,abs,sin,cos,min,max}=Math;
const tau=2*PI;
const clamp=x=>max(0,min(1,x));

// Mark the centre crossing in seconds, then integrate the approach and
// departure in metres. A constant-speed section goes through the shot.
export function across(from,to,lane,mid,speed,mode=null){
 return (height,stride)=>{
   const dir=Math.sign(to-from);
   const route=course(u=>{
     const x=from+(to-from)*u;
     return {x,z:lane(x),yaw:atan2(dir,dir*(lane(x+.02)-lane(x-.02))/.04)};
   },height,448);
   const travel=passage(route,height*stride);
   // The youngsters start after the parents, from a little farther
   // west. Even beyond the camera they never run through each other.
   const start=mid-abs(from)/speed,stop=mid+abs(to)/speed;
   const ramp=mode==='heavy'?2.46:mode?1.44:1.96;
   return (actor,t)=>{
     const a=clamp(.5+.5*(t-start)/ramp);
     const b=clamp(.5+.5*(stop-t)/ramp);
     const elapsed=a<1?ramp*a*a:b<1?stop-start-ramp*b*b:t-start;
     // Arclength sampling keeps foot targets on the bend. The small
     // quarter-stride at either end is reserved for the first/last plant.
     const m=travel(actor,clamp(elapsed/(stop-start)));
     if(mode){
       m.run=mode;
       m.effort=m.motion*min(a,b);
       m.swingHalf=mode==='heavy'?.225:.215+.104*m.effort;
     }
     return m;
   };
 };
}

const inv=new T.Quaternion(),shift=new T.Quaternion();
// Pitch the trunk about the hips while leaving the solved legs in place.
// Counter-rotate both the hip offset and the rest of the leg chain so that
// a foot stays on its world-space print right through a head lift or call.
export function runningPose(a,action){
 const {phase,effort:r,run}=action;
 if(!r)return;
 const {Pelvis:pelvis}=a.bones,heavy=run==='heavy';
 const cycle=tau*phase,beat=sin(cycle),rise=cos(2*cycle);
 const lean=heavy?.112:run==='chick'?.125:.205;
 shift.copy(pelvis.quaternion);
 a.tilt('Pelvis',r*(lean-.012*rise),r*.02*beat,.012*r*beat);
 inv.copy(pelvis.quaternion).invert().multiply(shift);
 for(const b of pelvis.children)if(b.name.endsWith('Thigh')){
   b.position.applyQuaternion(inv);
   b.quaternion.premultiply(inv);
 }
 // The tail swings toward the retracting hindlimb. One lateral cycle
 // and two smaller vertical pulses per full stride (Bishop et al. 2021).
 // Stabilize the skull while the base of the neck follows the trunk.
 a.tilt('Tail',r*(.032*rise-.03),r*(heavy?.081:.171)*sin(cycle-.53));
 a.tilt('TailTip',.044*rise*r,.139*r*sin(cycle-1.15));
 a.tilt('Neck',r*(heavy?.04:.112)-.029*r*rise,-r*.051*beat);
 a.tilt('Skull',r*(heavy?-.123:-.329)+.03*r*rise,.034*r*beat);
}

// The two branches of the creek separate the family from the runners.
// Both adults curve away into the valley and stand broadside to the trail.
export function familyLane(far,young=false){
 const side=far?1:0;
 return x=>(young?-23.6-3.9*side:-24.36-4.57*side)
   -.23*cos(x*.18+side*.54)
   -(young?10+side:16.24)*smooth(x,-1,far?30:35)
   -6.92*(1-smooth(x,-48,-26));
}
// The two chick scans assign the tops of some toes to the long bone
// above the ankle. In fast recovery those toes used to dig into the
// ground. Reweight once in bind space, keeping the pads and claws level.
export function chickFeet(model){
 const m=model.getObjectByProperty('isSkinnedMesh',true);
 const {position:p,skinIndex:ids,skinWeight:w}=m.geometry.attributes;
 for(const side of ['L','R']){
   const hock=m.skeleton.bones.findIndex(b=>b.name==='Hind'+side+'Hock');
   const foot=m.skeleton.bones.findIndex(b=>b.name==='Hind'+side+'Foot');
   if(hock<0||foot<0)continue;
   const joint=m.worldToLocal(m.skeleton.bones[foot].getWorldPosition(new T.Vector3()));
   for(let i=0;i<p.count;i++){
     const y=p.getY(i);
     if(y>.124)continue;
     const span=Math.hypot(p.getX(i)-joint.x,p.getZ(i)-joint.z);
     const keep=smooth(y,.046,.108+.016*smooth(span,.016,.094))*(1-smooth(span,.06,.13));
     let src=-1,dst=-1;
     for(let k=0;k<4;k++){
       const b=ids.getComponent(i,k);
       if(b===hock&&w.getComponent(i,k)>0)src=k;
       else if(b===foot||dst<0&&!w.getComponent(i,k))dst=k;
     }
     if(src<0)continue;
     if(dst<0||keep<.001){ids.setComponent(i,src,foot);continue}
     const before=w.getComponent(i,src);
     w.setComponent(i,src,before*keep);
     ids.setComponent(i,dst,foot);
     w.setComponent(i,dst,w.getComponent(i,dst)+before*(1-keep));
   }
 }
}
