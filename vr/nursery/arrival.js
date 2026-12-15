import * as T from 'three';
import {smooth} from '../cretaceous/field.js';

// Local metres. The Jeep is on +Z. Leave the centre of the nest clear.
export const strides=[.55,.82,.65,.76];
const tracks=[
 [[[-.85,.14],[-.38,-.67],[.57,-.88]],[[1.36,-.77],[1.66,.13],[.86,.88]]],
 [[[-1,0],[-.45,-.96],[.76,-1.24]],[[2,-1.42],[2.32,-.5],[2.12,.53],[.8,1.08]]],
 [[[-1.74,-.1],[-1.2,-1.55],[.9,-1.92]],[[2.93,-2.02],[3.25,-.45],[2.89,.64],[1.1,1.49]]],
 [[[2.95,.63],[2.96,-1.6],[1,-3.15]],[[-1.3,-2.66],[-1.85,-.92],[-.19,.72],[.59,1.8]]]
];
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
function heading(path,u){
 const d=path.getTangentAt(u);
 return Math.atan2(d.x,d.z);
}
export function encounter(i,[height,x,z,yaw=-.57]){
 const [out,back]=tracks[i],home=[x,z],curve=pts=>new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)));
 const run=curve([home,...out]),walk=curve([out.at(-1),...back,home]);
 const hide=1.25+[2.25,2.45,3.28,3.27][i],leave=hide+1.9,end=leave+[5.4,6.1,7.2,7.5][i];
 const rest={x,z,yaw,hop:0,weight:0,stance:null,phase:0,look:0,tilt:0,peek:0,brace:0};
 const pose={...rest};
 // A wandering loop with pauses at three points of interest.
 // Start and finish tangent to the resting pose so replay never snaps.
 // The calf turns toward the Jeep, away from the mother's forelegs.
 const radius=height*[.59,.54,.47,.59][i],sign=i>=2?-1:1;
 const period=14.6+i*.63;
 function wander(age){
   const cycle=Math.floor(age/period),t=age%period;
   const arc=radius*(cycle%2?.82:1);
   const u=.29*smooth(t,1.15,3.61)+.42*smooth(t,5.07,8.48)+.29*smooth(t,10.41,13.34);
   const angle=2*Math.PI*u;
   const walk=t<4?smooth(t,1.1,1.7)-smooth(t,3,3.65):
     t<9?smooth(t,5,5.7)-smooth(t,7.8,8.5):smooth(t,10.35,11)-smooth(t,12.7,13.4);
   Object.assign(pose,rest);
   pose.yaw=yaw+sign*angle;
   pose.x=x+sign*arc*(Math.cos(yaw)-Math.cos(pose.yaw));
   pose.z=z+sign*arc*(Math.sin(pose.yaw)-Math.sin(yaw));
   // Keep a settled stance between steps instead of sliding back to the
   // scan's wide-legged pose. Ease the toes down during each pause.
   pose.stance=smooth(age,1.09,1.85);
   pose.weight=walk;
   pose.phase=angle*arc/(height*strides[i]);
   pose.peek=.74*(smooth(t,3.27,3.93)-smooth(t,4.59,5.21));
   return pose;
 }
 function sample(age){
   if(!Number.isFinite(age))return rest;
   if(age>end+1)return wander(age-end-1);
   const u=T.MathUtils.clamp((age-.83)/.47,0,1);
   pose.stance=null;
   pose.hop=4*u*(1-u)*[.15,.23,.085,.18][i];
   pose.brace=smooth(age,.78,1.72);
   pose.look=smooth(age,.91,2.36)-smooth(age,leave+.65,end-.15);
   pose.tilt=smooth(age,2.26,3.16)-smooth(age,hide+.63,leave+.4);
   pose.peek=smooth(age,hide-.4,hide+.56)-smooth(age,leave,leave+.77);
   const returning=age>=leave,path=returning?walk:run;
   const start=returning?leave:1.25,finish=returning?end:hide;
   const f=T.MathUtils.clamp((age-start)/(finish-start),0,1);
   // Ease the first and last tenth of the distance, with constant speed between.
   const d=(f<.1?5*f*f:f>.9?.9-5*(1-f)**2:f-.05)/.9;
   const p=path.getPointAt(d);
   pose.x=p.x;pose.z=p.z;
   pose.weight=smooth(age,start-.14,start+.21)-smooth(age,finish-.22,finish+.13);
   pose.phase=(path.getLength()*d+(returning?run.getLength():0))/(height*strides[i]);
   // Take short steps as the youngster pivots back toward its parent.
   const pivot=smooth(age,end-.32,end+.72);
   pose.weight=Math.max(pose.weight,.42*Math.sin(Math.PI*pivot));
   pose.phase+=1.5*pivot;
   const direction=heading(path,d);
   pose.yaw=returning?turn(direction,yaw,pivot):
     turn(turn(yaw,direction,smooth(age,.75,1.53)),heading(walk,0),smooth(age,hide,leave));
   return pose;
 }
 sample.end=end;
 return sample;
}
