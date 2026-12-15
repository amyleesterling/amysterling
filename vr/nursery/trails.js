import * as T from 'three';
import {course,passage} from './footwork.js?v=pads1';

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
 psitta:[1.42,.48,12,7.2,2.84,-1,.084],
 brachio:[2.6,1.59,15,9.8,0,-1,0],
 theri:[1.96,.89,12.5,6.64,0,1,.035],
 deino:[2.56,.93,12.5,7.35,0,1,0],
 spino:[3.84,1.06,13.5,10.7,3.76,-1,.02],
 sino:[1.34,.48,7.5,5.88,3.57,1,.02]
};
export function trail(spec,j,stride){
 const p=routes[spec.key];
 if(!p)return;
 const [w,d,half,duration,gap,side,offset]=p,[h,,z]=spec.young;
 const center=z+({sino:.34,psitta:.26,anky:.97,theri:.18,dilo:.19}[spec.key]??0);
 const route=course(f=>{
   const a=tau*f;
   const wave=spec.key==='psitta'?.115:spec.key==='sino'?.091:0;
   return {x:side*w*sin(a),z:center+d*cos(a)+wave*sin(3*a),
     yaw:atan2(side*w*cos(a),-d*sin(a)+3*wave*cos(3*a))};
 },h);
 const at=offset-j*gap*h/route.cost;
 const trips=[passage(route,stride,at,.5),passage(route,stride,at+.5,.5)];
 return (actor,t)=>{
   const leg=Math.floor(t/half);
   const u=pace((t-half*leg-.19*j)/duration);
   return trips[leg%2](actor,u);
 };
}

export function pursuit(j,h){
 const route=course(f=>{
   const a=tau*f;
   return {x:1.86*sin(a),z:1.29*cos(a),yaw:atan2(1.86*cos(a),-1.29*sin(a))};
 },1);
 const run=passage(route,h*.55,.083-.287*j,1,true);
 return (actor,t)=>run(actor,(.53*t+.52*sin(.77*t-j*.93))/tau);
}

export function approach(x,z,yaw,steps,stride,delay,period){
 const route=course(f=>{
   const d=stride*steps*(f-.68);
   return {x:x+sin(yaw)*d,z:z+cos(yaw)*d,yaw};
 },0,1);
 const walk=passage(route,stride);
 return (actor,t)=>walk(actor,pace((t-delay)/(period*steps*1.45)));
}
