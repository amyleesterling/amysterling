import {smooth} from '../cretaceous/field.js';
import {course} from './footwork.js?v=spit1';
import {track} from './arrival.js?v=spit1';
import {cue} from './chorus.js?v=coast2';
import {voiceJaw} from './vocal-jaws.js?v=coast2';

// The calf calls first, the cow answers as she approaches, and they
// trade softer notes at nose contact. Leave more space as they graze.
const reunion=[
 [[1.26,1,.74],[5.41,.88,.48]],
 [[.32,1.09,1.17],[3.19,.98,1.03],[6.88,1.16,.84]]
];
const grazing=[
 [[1.44,.95,.61],[9.62,1.09,.59]],
 [[.3,1.04,.98],[5.36,.91,1.04],[11.16,1.18,.91]]
];
const response=[[[1.12,1.05,.76]],[[.19,1.13,1.23]]];
export function converse(voices,head,kid,age,sinceChirp,turn){
 voiceJaw(head);
 const reply=sinceChirp<2.64;
 const at=reply?sinceChirp:age<duration?age:(age-duration)%15;
 const score=reply?response:age<duration?reunion:grazing;
 for(const [start,rate,gain] of score[+kid]){
   const u=cue(voices,head,kid?'coo':'frill',at-start,rate,gain);
   if(!u)continue;
   // Keep the noses touching through the two rubs.
   const breath=Math.sin(Math.PI*u)**2*(kid?1-.38*Math.cos(12*u):1);
   voiceJaw(head,Math.sqrt(Math.max(0,breath)));
   const free=age<duration&&age>3.33&&age<7.4?.12:1;
   turn('UpperNeck',-breath*free*(kid?.073:.045),0,0);
   turn('Skull',-.023*breath*free,0,(kid?.043:-.017)*breath*free);
   head.getWorldPosition(voices.at(-1).pos);
 }
}

// Local metres in the third clearing. +Z points to the parked Jeep.
// A short approach, held greeting and a trot to the family trail.
export const duration=10;
export function greeting(spec,rest){
 const [height,x,z,yaw]=spec.adult,h=spec.young[0];
 const advance=track(course(u=>({
   x:x+1.23*(1-u),z:z-1.05*(1-u),yaw:yaw+.43*smooth(1-u,0,.86)
 }),height),height*.34);
 const meet=track(course(u=>({x:-3.86+.857*u,z:1.07-.16*u,yaw:1.74}),h),h*.36);
 const leave=track(course(u=>({
   x:-3.003+(rest.x+3.003)*u,z:.91+(rest.z-.91)*u+.29*Math.sin(u*Math.PI),
   yaw:1.74+(rest.yaw-1.74)*smooth(u,0,.56)
 }),h),h*.36);
 return age=>{
   const t=Math.max(0,age);
   const p={...rest,
     look:smooth(t,.28,1.07)-smooth(t,1.69,2.8),
     mom:advance({},(t-.76)/1.72),
     lift:smooth(t,2.84,4.32)-smooth(t,6.68,7.74),
     greeting:smooth(t,2.25,3.35)-smooth(t,7.55,8.72),
     rub:Math.sin((t-4.4)*3.15)*smooth(t,4.35,4.8)*(1-smooth(t,6.32,6.71))
   };
   return t<7.68?meet(p,(t-2.52)/1.86):leave(p,(t-7.68)/(duration-7.68));
 };
}
