import {course,passage,turnAngle} from './footwork.js?v=roar1';
import {pace} from './trails.js?v=lagoon1';

const {sin,cos,hypot,atan2}=Math;
// Plan a series of short walks between resting poses. When the next point
// is behind a player, spend real steps turning before walking away.
// A mark gives the time of arrival, x, z, heading and optional wait.
export function between(a,b){
 const [,x,z,yaw]=a,[,X,Z,end]=b;
 const dist=hypot(X-x,Z-z);
 if(dist<.001)return u=>({x,z,yaw:yaw+turnAngle(end-yaw)*u});
 const heading=atan2(X-x,Z-z);
 const start=heading+Math.max(-.81,Math.min(.81,turnAngle(yaw-heading)));
 const stop=heading+Math.max(-.81,Math.min(.81,turnAngle(end-heading)));
 const initial=turnAngle(start-yaw),final=turnAngle(end-stop);
 const first=Math.abs(initial)>.001?.18:0;
 const last=Math.abs(final)>.001?.82:1;
 // Cubic Hermite tangents follow the animal's nose while moving.
 const dx=sin(start)*dist,dz=cos(start)*dist;
 const ex=sin(stop)*dist,ez=cos(stop)*dist;
 return u=>{
   if(u<first)return {x,z,yaw:yaw+initial*u/first};
   if(u>last)return {x:X,z:Z,yaw:stop+final*(u-last)/(1-last)};
   const s=(u-first)/(last-first),q=1-s;
   const p=(a,b,c,d)=>a+(b-a)*s*s*(1+2*q)+s*q*(c*q-d*s);
   const v=(a,b,c,d)=>(b-a)*6*s*q+c*q*(1-3*s)+d*s*(3*s-2);
   return {x:p(x,X,dx,ex),z:p(z,Z,dz,ez),yaw:atan2(v(x,X,dx,ex),v(z,Z,dz,ez))};
 };
}
export function steps(marks,height,reach=.445){
 const paths=marks.slice(1).map((b,j)=>{
   const a=marks[j],start=a[0]+(a[4]??0),end=b[0];
   if(start>=end)throw Error('Missing walk time before '+end);
   const travel=passage(course(between(a,b),height),height*reach);
   return {start,end,travel};
 });
 return (actor,t)=>{
   const {travel,start,end}=paths.find(p=>p.end>t)??paths.at(-1);
   return travel(actor,pace((t-start)/(end-start)));
 };
}
