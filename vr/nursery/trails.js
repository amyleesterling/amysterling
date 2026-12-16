import * as T from 'three';
import {course,passage} from './footwork.js?v=roar1';

const {sin,cos,atan2,PI}=Math;
const tau=2*PI;
const clamp=x=>Math.min(1,Math.max(0,x));
export function pace(t){
 const u=clamp(t),r=.16;
 return (u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r/2)/(1-r);
}

// Each family moves between two resting places. Siblings share a trail
// but react in order, leaving space between the last tail and the next nose.
const routes={
 // width and depth radii, half-lap time, walking time, spacing, direction, route offset
 anky:[2.52,.89,16,11.6,3.85,-1,-.018],
 para:[3.83,1.18,17.5,12.6,2.87,-1,-.013],
 dilo:[1.62,.65,9.5,6.7,3.01,1,.012],
 theri:[1.96,.89,12.5,6.64,0,1,.035],
 deino:[2.56,.93,12.5,7.35,0,1,0],
 spino:[3.17,.706,13.5,10.7,3.76,-1,.02]
};
export function trail(spec,j,stride){
 const p=routes[spec.key];
 if(!p)return;
 const [w,d,half,duration,gap,side,offset]=p,[h,,z]=spec.young;
 const center=z+({anky:.97,theri:.18,spino:.108,dilo:.19}[spec.key]??0);
 const route=course(f=>{
   const a=tau*f;
   return {x:side*w*sin(a)+(spec.key==='spino'?1.08:0),z:center+d*cos(a),
     yaw:atan2(side*w*cos(a),-d*sin(a))};
 },h);
 const at=offset-j*gap*h/route.cost;
 const trips=[passage(route,stride,at,.5),passage(route,stride,at+.5,.5)];
 return (actor,t)=>{
   const leg=Math.floor(t/half);
   const u=pace((t-half*leg-.19*j)/duration);
   return trips[leg%2](actor,u);
 };
}

export function approach(x,z,yaw,steps,stride,delay,period){
 const route=course(f=>{
   const d=stride*steps*(f-.68);
   return {x:x+sin(yaw)*d,z:z+cos(yaw)*d,yaw};
 },0,1);
 const walk=passage(route,stride);
 return (actor,t)=>walk(actor,pace((t-delay)/(period*steps*1.45)));
}

// Two little groups trade the lead. The arc length clock keeps tails
// clear of noses even where the path bends around the adult's feet.
export function ringtails(j,h){
 const coil=course(f=>{
   const a=tau*f;
   return {x:1.36*sin(a),z:.67+.594*cos(a)+.053*sin(3*a),
     yaw:atan2(1.36*cos(a),-.594*sin(a)+.159*cos(3*a))};
 },.29);
 const phase=.11-[0,.139,.289,.5,.64,.784][j];
 const paths=[0,1,2,3].map(n=>passage(coil,.478*h,phase+n/4,.25));
 return (actor,t)=>{
   const leg=Math.floor(t/4.5),lead=((j<3)===(leg%2===0));
   const u=t-leg*4.5-(lead?.09:.47)-.16*(j%3);
   return paths[leg%4](actor,pace(u/(lead?2.88:3.06)));
 };
}
