import {footwork,course,passage,turnAngle} from './footwork.js?v=roar1';
import {steps} from './steps.js?v=lagoon1';
import {pace} from './trails.js?v=lagoon1';
import {strand} from './coastground.js?v=roar1';
import {smooth,V} from '../cretaceous/field.js';

const {sin,cos,PI,atan2}=Math;
export const trailSeconds=18.6;
const ease=(v,a,b)=>pace((v-a)/(b-a));
// All actors remain in one coordinate system for the whole ride, from
// the last stand of trees to the first breaker. Use the same pose on the
// final frame and the first frame of the shore encounter.
function descent(j,h){
 if(!j){
   const route=course(u=>{
     const t=Math.min(1,u/.84);
     const yaw=atan2(-.92+4*cos(t*PI*2),-24.46);
     const spin=smooth(u,.835,.998);
     return {x:1.4-.92*t+.637*sin(2*PI*t),z:23-24.46*t,yaw:yaw+turnAngle(-.56-yaw)*spin};
   },h);
   const walk=passage(route,h*.48);
   return (actor,t)=>walk(actor,ease(t,0,16.26));
 }
 const route=course(u=>{
   const t=Math.min(1,u/.936),turn=smooth(u,.936,1);
   const offset=(j===1?1.21:1.81)*sin(PI*t)*sin(PI*(3*t+j*.32));
   const x=j===1?3.25-1.37*t+offset:-2.5+.54*t+offset;
   const z=j===1?29.15-27.1*t:26.13-25.9*t;
   const yaw=PI-.18*sin(t*PI*(j===1?6:5));
   return {x,z,yaw:yaw+turnAngle((j===1?1.56:.1)-yaw)*turn};
 },h);
 const walk=passage(route,.51*h);
 return (actor,t)=>walk(actor,ease(t,j===1?.44:.23,j===1?18.28:17.95));
}
// A broadside pass, long enough to walk next to the family. Amber turns
// towards the sea and the youngsters double back on the upper beach.
function promenade(j,h){
 const marks=[
   [[0,8.65,-1.84,-1.56,.24],[14.43,-8.58,-1.98,-1.57,1.43],
     [20.12,-8.58,-1.98,-4.72,.55],[35.34,8.65,-1.84,1.58,1.14],[41,8.65,-1.84,-1.56]],
   [[0,7,1.21,-1.53],[4.6,1.16,1.39,-1.39,1.08],[10.66,-4.3,2.12,-1.64,.75],
     [15.46,-10.12,1.57,-1.77,.68],[17.95,-10.12,1.57,1.23,.82],[24.34,-4.21,1.56,1.64,1.24],
     [33.36,5.41,.96,1.38,.24],[37.1,9.41,1.03,1.6,.42],[39.24,9.41,1.03,-1.52],[41,7,1.21,-1.53]],
   [[0,10.5,.17,-1.36,.68],[6.27,3.92,.24,-1.34,1.28],[11.24,-.76,.34,-1.49,.85],
     [16.76,-6.73,.49,-1.63,.98],[19.56,-6.73,.49,1.28,.55],[24.78,-1.04,.02,1.63,.36],
     [31.4,4.31,.0,1.72,.88],[38.31,10.5,.17,1.39,.91],[41,10.5,.17,-1.36]]
 ];
 // Keep the chicks on separate tracks clear of the adult's feet.
 for(const mark of marks[j])mark[2]+=j===1?1.02:j===2?.86:0;
 return steps(marks[j],h,j?.48:.55);
}
export function familyWalk(mom,red,dark,dad,speak,sound){
 const pos=V(),dir=V();
 const actors=[mom,red,dark].map((a,j)=>{
   const plant=footwork(a.skin),approach=descent(j,a.skin.scale.y),stroll=promenade(j,a.skin.scale.y);
   return (trail,t,age)=>{
     const u=trail?Math.min(age,trailSeconds):age%41;
     const at=(trail?approach:stroll)(a.root,u);
     at.ground=strand;
     if(!j&&trail)at.bindStance=true;
     a.skin.position.y=0;a.skin.rotation.z=0;
     a.tail.rotation.x=a.tip.rotation.x=0;
     a.shade.visible=true;a.shade.position.y=.009;a.shade.material.opacity=.56;
     const wave=sin(u*(j?2:1.1)+j*4.3);
     const check=j?0:trail?smooth(u,11,15):.29+.36*wave;
     const yaw=j?.24*wave+.23*sin(t*.78+j):.25+.29*wave+.15*check;
     const look=j?.12+.19*wave-.36*at.motion:.19+.06*wave+.17*check;
     const tilt=.12*sin(t*1.63+j)+check*.12;
     a.pose(t,yaw,look,tilt,at.phase,at.motion);
     plant(a.root,at);
     if(!j)sound.phase=at.phase;
   };
 });
 return (trail,t,age)=>{
   dad.root.visible=false;speak(0);
   for(const draw of actors)draw(trail,t,age);
   sound.time=61+age;sound.wet=0;
   mom.gaze[2].getWorldPosition(sound.head);mom.root.getWorldPosition(sound.body);
   pos.copy(mom.root.position);dir.set(sin(mom.root.rotation.y),0,cos(mom.root.rotation.y));
   return {pos,dir,wet:0,swim:0};
 };
}
// Coordinates are in local stage metres. A parked viewer can still look
// around or step to another patch of sand while the family keeps going.
export function trailSeat(t,v){
 const f=ease(t,.55,trailSeconds);
 return v.set(-1.02-.22*sin(2*PI*f),1.93/1.5,36.8-30.24*f);
}
export function walkSeat(t,v){
 const u=t%41,f=ease(u,0,15.4)-ease(u,20.25,36.22);
 return v.set(8.6-17.17*f+.93*cos(2*PI*u/41),1.46/1.5,5.95+.36*cos(4*PI*u/41));
}
