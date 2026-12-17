import {pointAt,along,across,heading,stride,shelves,tops,chickLane,lastStone} from './point-trail.js?v=ginkgo1';
import {flight} from './leap.js?v=spit1';
import {passage,course,footwork} from './footwork.js?v=spit1';
import {pace} from './trails.js?v=spit1';
import {V,smooth,mix} from '../cretaceous/field.js';

const {max,min,floor,sin,PI}=Math;
const level=i=>tops[min(lastStone,max(0,i))];
// These times are shared with the positional landing sounds and the heads.
export const spacing=2.29;
export function hop(j,n){
 return {start:3.23+j*1.12+spacing*n,air:.562+.046*sin(n*2.1+j)};
}
const stone=(s,n)=>s<.7?0:shelves[min(shelves.length-1,Math.round((s+(n>0?.91:.22))/stride))];
export function stepHeight(x,z){return stone(along(x,z),across(x,z))}
const pulse=(u,a,b,c,d)=>smooth(u,a,b)-smooth(u,c,d);
export function followToPoint(parent,mom,red,dark,sound){
 const height=mom.skin.scale.y,plant=footwork(mom.skin);
 const route=course(u=>{
   const {x,z}=pointAt(u*stride*10.5);
   return {x,z,yaw:heading};
 },height);
 const lead=passage(route,stride);
 const pos=V(),dir=V(sin(heading),0,Math.cos(heading));
 const landings=[0,0];
 function hopAlong(a,j,t,u){
   const from=j?-2:0,end=j?lastStone:lastStone+1;
   const n=max(0,min(end-from-1,floor((u-hop(j,0).start+.8)/spacing)));
   const k=from+n,{start,air}=hop(j,n),last=k===end-1;
   const away=k*stride,dy=level(k+1)-level(k),h=a.skin.scale.y;
   const step=flight(u-start,air,stride,dy,h,parent.scale.y);
   const {f,y,travel,bias,roll,crouch,compression,absorb}=step;
   const age=u-start-air;
   const found=last?smooth(age,.65,2.57):0;
   const tilt=(j?.14:-.14)*sin(t*1.52+1.71*j);
   const yaw=heading+found*(j?1.62:1.16);
   const airTime=sin(PI*f),drop=level(k);
   pointAt(away+travel,chickLane,drop,a.root.position);
   a.root.rotation.set(0,yaw,0);
   a.skin.position.y=y;a.skin.rotation.z=0;
   // Hide the broad contact shadow over the water in the gap.
   a.shade.position.y=.009+(f>.5?dy:0);
   a.shade.visible=true;
   a.shade.material.opacity=.58*(1-smooth(airTime,.2,.93));
   a.tail.rotation.x=.19*crouch+.14*absorb-.052*airTime;
   a.tip.rotation.x=0;
   const look=.15*sin(u*1.85+j)+.23*found;
   const dip=-.11+.26*crouch+.12*absorb+.33*airTime*(f-.49)-.23*found;
   a.pose(t,look,dip,tilt,0,0,null,{flight:f,turn:found,direction:j?1.62:1.16,
     compression,bias,roll,yaw,forward:true});
   landings[j]=n+Number(age>=0);
 }
 return (t,u)=>{
   const at=lead(mom.root,pace((u-.61)/24.04));
   // Front and rear feet can have different elevations. The hips follow
   // the mean surface, and the IK solver plants each foot on its own top.
   const s=along(mom.root.position.x,mom.root.position.z),r=s/stride+.28;
   const k=floor(r),h=mix(shelves[k],shelves[k+1],smooth(r-k,0,1));
   mom.root.position.y=h;at.ground=stepHeight;
   mom.skin.position.y=mom.skin.rotation.z=mom.tail.rotation.x=mom.tip.rotation.x=0;
   mom.shade.visible=false;
   const look=pulse(u,1.1,2.76,3.39,5.12)+pulse(u,14.2,15.5,16,17.84);
   const wait=smooth(u,22.81,25.71);
   mom.pose(t,-.12-.87*look-1.11*wait+.14*sin(.83*t),.142+.17*look+.38*wait+.059*sin(.84*t),.037*sin(t*1.16),at.phase,at.motion);
   plant(mom.root,at);
   hopAlong(red,0,t,u);hopAlong(dark,1,t,u);
   mom.gaze[2].getWorldPosition(sound.head);mom.root.getWorldPosition(sound.body);
   sound.phase=at.phase;sound.wet=0;sound.time=120+u;sound.landings=landings;
   pos.copy(mom.root.position);
   return {pos,dir,wet:0,swim:0,stepHeight};
 };
}
