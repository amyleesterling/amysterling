import {footwork,turnAngle} from './footwork.js?v=roar1';
import {steps} from './steps.js?v=lagoon1';
import {smooth,mix} from '../cretaceous/field.js';
import {cycles} from './leap.js?v=giants1';

const {sin,cos,atan2,min,max}=Math;
const pulse=(u,a,b,c,d)=>smooth(u,a,b)-smooth(u,c,d);
const period=42;

// Cinnamon checks on the hatchling. Pepper approaches from the far side
// of the nest. A play bow starts a chase, then they swap roles.
export function siblings(red,dark,jump,fly,log,rock){
 const cinnamon=steps([
   [cycles[0],.48,1.7,1.45],[7.43,.48,1.7,-1.43,1.6],
   [11.52,.36,3.45,-1.23,.31],[13.52,-.47,3.57,-1.56,2.15],
   [17.18,-.47,3.57,1.51],[19.61,2.74,3.51,1.77],
   [21.46,3.58,1.53,-2.94,.89],[23.45,3.58,1.53,-.12],
   [25.82,2.39,3.69,-1.42],[28.12,-.51,3.93,-1.61],
   [30.89,-2.95,3.14,-2.51,.58],[33.39,-2.51,3.41,1.57,.27],
   [36.48,.34,3.44,2.18],[38.88,.48,1.7,3.11,.72],[period,.48,1.7,1.45]
 ],red.skin.scale.y,.53);
 const pepper=steps([
   [cycles[1],-3.83,.42,1.45],[9.14,-3.83,.42,.12],
   [11.44,-3.13,2.98,.47],[13.15,-2.09,3.61,1.63,3.95],
   [19.55,.14,4.20,1.41],[21.53,2.55,3.56,2.63,.53],
   [23.54,2.55,3.56,-1.62],[26.46,-.31,3.53,-1.49],
   [29.24,-3.75,3.49,-1.9],[31.54,-4.13,1.6,2.86,.23],
   [33.88,-4.13,1.6,.35,1.68],[38.77,-3.83,.42,3.14,.72],
   [period,-3.83,.42,1.45]
 ],dark.skin.scale.y,.54);
 function prepare(a,j,path,z,from,to,surface){
   const plant=footwork(a.skin);
   return (t,u)=>{
     if(u<cycles[j])return jump(a,t,u,from,to,z,surface,cycles[j]);
     const step=path(a.root,u);
     // A slightly longer double support at running cadence carries the
     // handover between feet even on phones drawing at 30 frames per second.
     step.bindStance=true;step.swingHalf=.181;
     a.root.position.y=0;
     const peek=j?0:pulse(u,7.17,7.98,8.64,9.55);
     const bow=j?pulse(u,13.79,14.21,14.64,15.15):pulse(u,14.45,14.91,15.25,15.89);
     const crouch=j?pulse(u,21.41,21.59,21.83,22.26):pulse(u,21.17,21.51,22,22.53);
     const beg=j?pulse(u,34.04,34.64,35.39,36.32):pulse(u,38.05,38.57,39.05,39.56);
     const attention=pulse(u,11.78,12.99,15.35,16.42)+pulse(u,20.71,21.44,21.93,22.57);
     const other=(j?red:dark).root.position,here=a.root.position;
     const look=turnAngle(atan2(other.x-here.x,other.z-here.z)-a.root.rotation.y);
     const yaw=mix(.32*sin(t*1.74+j*.47*pulse(u,8,9,39,41)),min(.43,max(-.43,look)),attention);
     const pitch=-.21+.16*cos(t*1.43)+.65*peek+.48*bow-.27*beg+.19*crouch;
     a.skin.position.y=0;a.shade.position.y=.009;a.shade.material.opacity=.55;
     a.pose(t,yaw,pitch,.115*sin(2*t)+(j?-.31:.32)*beg+.19*peek,step.phase,step.motion);
     a.tail.rotation.x=.16*bow+.085*peek-.12*beg;
     a.tip.rotation.x=0;
     a.tip.rotation.y+=.23*bow*sin(u*15)+.18*crouch*sin(u*11);
     plant(a.root,step,.084*bow+.071*crouch+.047*peek);
     return here.x;
   };
 }
 const playRed=prepare(red,0,cinnamon,1.7,.48,1.83,log);
 const playDark=prepare(dark,1,pepper,.42,-3.83,-2.59,rock);
 return (t,age)=>{
   const u=age%period;
   if(u>=cycles[1])pepper(dark.root,u);
   const x=playRed(t,u);playDark(t,u);
   const follow=pulse(u,5.14,6.78,39.18,41.94);
   const interest=pulse(u,9.06,11.6,14.31,16.6)+pulse(u,27.1,29.27,33.54,35.48);
   const lead=mix(x,dark.root.position.x,interest);
   const z=mix(red.root.position.z,dark.root.position.z,interest);
   const hover=pulse(u,7.43,7.91,8.4,9.94)+pulse(u,13.18,13.87,14.33,14.96);
   fly(t,mix(x+.84+.38*sin(age*2.1),lead+.87*cos(u*1.69),follow),
     1.39+red.skin.position.y+follow*(.27*sin(u*2.18)-.62*hover),
     mix(1.72,z+.36+.62*sin(u*1.67),follow),1.4*sin(age*1.1),0,.34*follow*sin(t*3.5));
 };
}
