import * as T from 'three';
import {smooth} from '../cretaceous/field.js';
import {course,passage,turnAngle} from './footwork.js?v=roar1';
import {pace} from './trails.js?v=lagoon1';

// +Z faces the Jeep. The calf takes a wider path behind the hind feet.
export const strides=[.55,.82,.65];
const hiding=[
 [[[-.85,.14],[-.38,-.67],[.57,-.88]],[[1.36,-.77],[1.66,.13],[.86,.88]]],
 [[[-1,0],[-.45,-.96],[.76,-1.24]],[[2,-1.42],[2.32,-.5],[2.12,.53],[.8,1.08]]],
 [[[-1.95,.14],[-1.7,-1.21],[-.7,-2.19],[.78,-2.52]],[[2.92,-2.48],[3.58,-.61],[3.12,.92],[1.14,1.84]]]
];
// Return to the same starting footprint via a different trail in each
// clearing. The chick explores, the runner doubles back, the calf ambles.
const outings=[
 [[-.21,1.11],[-.04,1.47],[-.41,1.74],[-.93,1.54],[-1.04,1.07]],
 [[.31,1.45],[.92,1.88],[.51,2.31],[-.62,2.03],[-1.35,1.44]],
 [[-.56,2.35],[-1.06,2.96],[-2.2,2.83],[-2.65,1.91],[-2.15,1.47]]
];

function curve(points){
 const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
 return u=>{
   const p=path.getPointAt(u),d=path.getPointAt(Math.min(u+.025,1)).sub(path.getPointAt(Math.max(u-.025,0)));
   return {x:p.x,z:p.z,yaw:Math.atan2(d.x,d.z)};
 };
}

// All the paths below share a scratch transform. The real actor is placed by
// sculpt() after the mother and calf have sampled the same encounter clock.
export function track(route,step,from=0,span=1){
 const proxy={position:new T.Vector3(),rotation:new T.Euler()};
 const walk=passage(route,step,from,span);
 return (p,t)=>{
   const gait=walk(proxy,pace(t));
   gait.tuck=0;gait.airYaw=null;
   p.x=proxy.position.x;p.z=proxy.position.z;p.yaw=proxy.rotation.y;
   p.phase=gait.phase;p.weight=gait.motion;p.gait=gait;
   return p;
 };
}
export function encounter(i,[height,x,z,yaw],scale){
 const [out,back]=hiding[i],home=[x,z];
 const escape=curve([home,...out]),returning=curve([out.at(-1),...back,home]);
 const first=escape(0).yaw,turn=turnAngle(first-yaw);
 const step=height*[.36,.55,.36][i];
 const radius=i===2?height*1.58:height;
 const flee=track(course(u=>{
   const p=escape(u);
   p.yaw+=turnAngle(returning(0).yaw-p.yaw)*smooth(u,.72,1);
   return p;
 },radius),step);
 const comeBack=track(course(u=>{
   const p=returning(u);
   // Slow the last few steps while turning to face the parent.
   p.yaw+=turnAngle(yaw-p.yaw)*smooth(u,.82,1);
   return p;
 },radius),step);
 const share=i===2?1:.46;
 const pivot=track(course(u=>({x,z,yaw:yaw+turn*share*u}),radius),step);
 const play=curve([home,...outings[i],home]);
 const around=course(u=>{
   const p=play(u);
   p.yaw+=turnAngle(yaw-p.yaw)*(1-smooth(u,0,.11)+smooth(u,.86,1));
   return p;
 },radius);
 const loops=[track(around,step,0,.29),track(around,step,.29,.4),track(around,step,.69,.31)];
 const rest={x,z,yaw,hop:0,weight:0,phase:0,look:0,tilt:0,peek:0,brace:0,compression:0,gait:null};
 const hide=[5.4,4.29,6.55][i],leave=hide+1.9,end=leave+[7.3,6.5,9.65][i];
 const period=[14.6,10.8,17.2][i];
 function sample(age){
   if(!Number.isFinite(age))return pivot({...rest},0);
   const pose={...rest};
   if(age>=end+1){
     const lap=(age-end-1)/period,f=lap%1;
     const n=f<.34?0:f<.7?1:2;
     const u=(f-[.05,.34,.7][n])/[.17,.24,.2][n];
     pose.peek=smooth(f,.19,.24)-smooth(f,.29,.34);
     return loops[n](pose,u);
   }
   pose.brace=smooth(age,.78,1.72);
   pose.look=smooth(age,.91,2.36)-smooth(age,leave+.65,end-.15);
   pose.tilt=smooth(age,2.26,3.16)-smooth(age,hide+.63,leave+.4);
   pose.peek=smooth(age,hide-.4,hide+.56)-smooth(age,leave,leave+.77);
   const landing=1.34;
   if(age>=leave)return comeBack(pose,(age-leave)/(end-leave));
   if(i===2&&age<landing)return pivot(pose,(age-.12)/(landing-.12));
   const air=i===2?0:Math.sqrt(8*[.15,.23][i]*scale/9.81);
   if(age<landing-air)pivot(pose,(age-.21)/(landing-air-.21));
   else flee(pose,(age-landing)/(hide-landing));
   if(i!==2&&age<landing+.32){
     // Turn in the air, then catch the weight with bent knees. Solve in
     // world metres even when the whole family is scaled up.
     const dt=age-landing+air,u=T.MathUtils.clamp(dt/air,0,1);
     pose.hop=4.905*air*air*u*(1-u)/scale;
     pose.gait.tuck=Math.sin(Math.PI*u)**2;
     if(dt>=0&&u<1)pose.gait.airYaw=pose.yaw=yaw+turn*(share+(1-share)*smooth(u,0,1));
     pose.compression=.064*(smooth(dt,-.33,-.14)-smooth(dt,-.14,0))
         +.061*(smooth(age,landing,landing+.085)-smooth(age,landing+.085,landing+.31));
   }
   return pose;
 }
 sample.end=end;
 return sample;
}
