import {smooth} from '../cretaceous/field.js';
import {course} from './footwork.js?v=roar1';
import {track} from './arrival.js?v=lagoon1';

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
