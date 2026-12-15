import {smooth} from '../cretaceous/field.js';

// Local metres in the third clearing. +Z points to the parked Jeep.
// One short stride, followed by a held greeting and a trot to the family trail.
export const duration=10;
export function reunion(age,rest){
 const t=Math.max(0,age);
 const advance=smooth(t,.76,2.48);
 const approach=smooth(t,2.52,4.38);
 const leave=smooth(t,7.68,duration);
 const lift=smooth(t,2.84,4.32)-smooth(t,6.68,7.74);
 const greeting=smooth(t,2.25,3.35)-smooth(t,7.55,8.72);
 const rub=Math.sin((t-4.4)*3.15)*smooth(t,4.35,4.8)*(1-smooth(t,6.32,6.71));
 const weight=smooth(t,2.51,2.97)-smooth(t,3.95,4.38)
    +smooth(t,7.44,7.95)-smooth(t,9.55,duration);
 return {...rest,
   // Match the calf's stride to its two short paths. Turn toward the viewer on exit.
   x:-3.86+.857*approach+(rest.x+3.003)*leave,
   z:1.07-.16*approach+(rest.z-.91)*leave+.29*Math.sin(leave*Math.PI),
   yaw:1.74+(rest.yaw-1.74)*smooth(t,7.26,8.34),
   weight,phase:(.904*approach+1.96*leave)/(.65*1.15),
   look:smooth(t,.28,1.07)-smooth(t,1.69,2.8),
   mom:{away:1-advance,phase:advance,weight:smooth(t,.76,1.19)-smooth(t,2.05,2.48)},
   greeting,lift,rub
 };
}
