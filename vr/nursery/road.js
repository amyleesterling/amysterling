// World metres. Negative Z runs towards the last stop. Each pair of
// bends meets its neighbor at the same position, slope and road grade.
import {stopZ,roadZ,route,sameStop,shoulder} from './route.js?v=tidal1';

const {abs,max,min,sin,cos,PI,atan2}=Math;
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
export const bridgeZ=roadZ(15)-14.1;
export const bridgeX=-3.46;
const turns=[-3.2,-2.5,-3.72,-4.6,-2.82,-2.65,-3.37,-1.73,-4.25,-2.17,-2.19,-3.3,-3.81,-3.4,-2.73,-3.46,-3.15];


export function lane(z){
 if(z>=0)return shoulder(route[0]);
 if(z<=stopZ(route.length-1))return shoulder(route.at(-1));
 let slot=0;
 while(z<stopZ(slot+1))slot++;
 const start=stopZ(slot),end=stopZ(slot+1);
 const u=(start-z)/(start-end);
 const a=route[slot],b=route[slot+1];
 const mid=shoulder(a)+(shoulder(b)-shoulder(a))*ease(u);
 if(sameStop(a,b))return mid;
 if(a===15){
   const s=z-bridgeZ;
   return mid+(bridgeX-mid)*(1-ease((abs(s)-4.52)/(s>0?9.58:7.38)));
 }

 // The tidal channel is a longer stretch of road. Approach the
 // headland before straightening out alongside the swimmers.
 if(a===7)return mid-2.46*sin(PI*u)**2;
 if(a===18)return mid-.86*sin(PI*u)**2;
 const turn=slot>8?slot-1:slot;
 const bend=turns[turn];
 const skew=.119*sin(turn*1.93+1.41);
 return mid+.82*bend*sin(PI*(u+skew*sin(u*PI)))**2;
}
export const heading=z=>atan2(lane(z+.16)-lane(z-.16),.32);
export function grade(z){
 const s=abs(z-bridgeZ);
 return .895*(1-ease(s/9.46));
}
export const threshold=6.5;
// The paving and the two stone parapets share the Jeep's grade.
// A narrow hidden apron dives into the bank beyond the last course.
export function bridgeTop(x,z){
 const d=abs(z-bridgeZ),edge=abs(x-bridgeX);
 return grade(z)+.018-.017*ease(edge/2.08)-.165*ease((d-threshold)/.62);
}
export function creek(x,z){
 const bank=3.12+.23*cos(x*2.4)+.19*sin(x*1.4);
 return Math.min(bank-abs(z-bridgeZ+.51*cos(x*.66)),x+22,4.54-x);
}
export function roadFloor(x,z,y){
 if(abs(bridgeZ-z)>9.6&&x>3.5)return y;
 const width=abs(x-lane(z));
 const fill=grade(z)*(1-ease((width-1.7)/2.44));
 const rut=(.023*min(1,width/.59)-.043*Math.exp(-((width-.8)**2)*27))*(1-ease((width-1.3)/.66));
 const flat=ease((width-1.74)/1.69),base=y*flat+rut*(1-flat)+fill;
 const end=abs(bridgeZ-z);
 if(end>threshold+1.26)return base;
 // Recess the actual dirt mesh below the mortar. Keep a margin for
 // interpolation across the coarser triangles on mobile devices.
 const deck=(1-ease((abs(x-bridgeX)-2.58)/.84))*(1-ease((end-threshold+.32)/1.13));
 const bank=base+deck*(min(base,grade(z)-.099)-base);
 const m=creek(x,z);
 return bank+(min(bank,-.085-.68*min(m,2-1.5*ease((x+.7)/2.16)))-bank)*ease((m+.76)/.88);
}
export function clearance(x,z,margin){
 if(abs(z-bridgeZ)<7.25+margin&&creek(x,z)>-margin-.64)return true;
 if(x<-12-margin||x>1.87+margin)return false;
 const u=x-lane(z);
 return u>=-2.16-margin&&u<=1.92+margin;
}

// The driver looks a little way through the bend. On the bridge the
// chassis rises on the ramps. Subtle suspension is visual only in VR.
export function steer(rig,car,z,offset,weight,seat=0,homeward=false){
 const x=lane(z),yaw=heading(z);
 rig.position.x=x+seat*cos(yaw);
 rig.position.z=z-seat*sin(yaw);
 rig.position.y=1.93+grade(z);
 car.position.x=x+offset*cos(yaw);
 car.position.z=z-offset*sin(yaw);
 car.position.y=grade(z)+.011*weight*sin(z*2.27);
 // The passenger changes sides when returning through the park, leaving
 // exactly the same clearance between the wheel track and the families.
 const dir=homeward?-1:1,turn=homeward?-PI:0;
 car.rotation.set(dir*atan2(grade(z-1.33)-grade(z+1.33),2.66),yaw+turn,
   dir*weight*(.01*sin(z*1.82)+.034*(heading(z+1)-heading(z-1))),'YXZ');
 return turn+atan2(dir*(x-lane(z-dir*4.2)),4.2);
}
