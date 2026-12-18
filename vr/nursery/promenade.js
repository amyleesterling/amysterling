import {footwork,course,passage,turnAngle} from './footwork.js?v=cove1';
import {steps} from './steps.js?v=cove1';
import {pace} from './trails.js?v=spit1';
import {strand} from './coastground.js?v=cove1';
import {smooth,V} from '../cretaceous/field.js';

const {sin,cos,PI,atan2}=Math;
export const trailSeconds=18.6;
const ease=(v,a,b)=>pace((v-a)/(b-a));
// All actors remain in one coordinate system for the whole ride, from
// the last stand of trees to the first breaker. Use the same pose on the
// final frame and the first frame of the shore encounter.
function descent(j,h){
 if(!j){
   const route=course(u=>{
     const t=Math.min(1,u/.84);
     const yaw=atan2(-.92+4*cos(t*PI*2),-24.46);
     const spin=smooth(u,.835,.998);
     return {x:1.4-.92*t+.637*sin(2*PI*t),z:23-24.46*t,yaw:yaw+turnAngle(-.56-yaw)*spin};
   },h);
   const walk=passage(route,h*.48);
   return (actor,t)=>walk(actor,ease(t,0,16.26));
 }
 const route=course(u=>{
   const t=Math.min(1,u/.936),turn=smooth(u,.936,1);
   const offset=(j===1?1.21:1.81)*sin(PI*t)*sin(PI*(3*t+j*.32));
   const x=j===1?3.25-1.37*t+offset:-2.5+.54*t+offset;
   const z=j===1?29.15-27.1*t:26.13-25.9*t;
   const yaw=PI-.18*sin(t*PI*(j===1?6:5));
   return {x,z,yaw:yaw+turnAngle((j===1?1.56:.1)-yaw)*turn};
 },h);
 const walk=passage(route,.51*h);
 return (actor,t)=>walk(actor,ease(t,j===1?.44:.23,j===1?18.28:17.95));
}
// Around Cobalt Point, pausing in the lee of the rock before returning
// along the landward side. The last pose is the first pose of the next lap.
export const walkSeconds=98;
// The sea side of the bluff, the fossil cove and the return saddle are
// connected to the original strand. Leave space for toes and driftwood.
export function openSand({x,z}){
 if(z<4.3||z>22.56||x<=-40.3||x>=10.65)return false;
 if(x>-10.65&&z<=9.84)return !(z<5.48&&Math.abs(x-6.85)<.73);
 if(z<=5.66||x>-15.69&&z<6.86)return true;
 if(x<-33.31||x<-31.24&&z<6.81)return true;
 if(z>=19.84&&x<-8.3)return true;
 if(z>=15.36&&x>=-12.18&&x<-6.45)return true;
 return x>=-7.49&&x<-5.46&&z<=18.82;
}
export function walkFocus(t,sound,out){
 const u=t%walkSeconds;
 const low=smooth(u,30.46,33.26)-smooth(u,39.22,42.68);
 const cove=smooth(u,25.4,31.6)-smooth(u,40.05,45.8);
 out.copy(sound.body).lerp(sound.chick,.42).lerp(sound.pepper,.34);
 out.lerp(sound.cobaltHead,.18*cove);
 return out.setY(2.38-.64*low);
}
const pulse=(u,a,b,c,d)=>smooth(u,a,b)-smooth(u,c,d);
function promenade(j,h){
 const paths=[
  [[0,8.65,-1.84,-1.56,.24],[12.8,-8.58,-1.98,-1.57,.45],
   [30.3,-34.67,-1.69,-1.39,10.85],[44.65,-34.67,-1.69,-.09,.28],
   [53.3,-35.58,11.45,.08],[58.54,-30.3,15.82,1.5],
   [66.6,-17.47,15.87,1.92],[71.16,-13.66,10.14,3.08],
   [80.84,-9.91,-.18,1.74],[93.92,8.65,-1.84,1.58],[walkSeconds,8.65,-1.84,-1.56]],
  [[0,7,2.23,-1.53],[4.1,1.16,2.36,-1.49,.43],[9.14,-4.3,2.08,-1.64,.58],
   [15.18,-11.21,2.04,-1.52,.74],[24.1,-26.15,2.08,-1.48,.18],
   [30.9,-35.72,3.45,-1.94,10.23],[42.16,-35.72,3.45,-.16],
   [49.3,-36.68,12.86,.19],[56.13,-28.17,17.38,1.55,.86],
   [65.58,-16.18,17.58,1.84],[70.78,-11.43,11.38,2.96],
   [80.28,-7.98,2.05,1.57],[95.86,7,2.23,1.63],[walkSeconds,7,2.23,-1.53]],
  [[0,10.5,1.03,-1.36,.68],[5.12,3.92,1.07,-1.58,.54],
   [12.34,-8.62,.81,-1.63,.12],[21.56,-25.35,.62,-1.54],
   [28.92,-38.89,3.62,-1.18,.31],[30.85,-38.89,3.62,2.13,10.8],
   [42.91,-38.89,3.62,.02],[50.04,-38.02,13.76,.37],
   [56.67,-30.37,18.36,1.57,.13],[65.3,-18.29,18.64,1.71],
   [70.42,-10.17,13.43,2.98],[79.66,-5.31,1.25,1.59],
   [95.61,10.5,1.03,1.59],[walkSeconds,10.5,1.03,-1.36]]
 ];
 return steps(paths[j],h,j?.48:.52);
}
export function familyWalk(mom,red,dark,dad,sound){
 const pos=V(),dir=V(),seated=footwork(dad.skin);
 const home=steps([[0,-45.95,.08,1.29,23.1],[30.3,-43.84,2.76,1.65,12.8],
   [49.2,-42.79,-.85,3.08],[54.52,-45.95,-.76,4.67],[61.73,-45.95,.08,1.29]],dad.skin.scale.y);
 const actors=[mom,red,dark].map((a,j)=>{
   const plant=footwork(a.skin),approach=descent(j,a.skin.scale.y),stroll=promenade(j,a.skin.scale.y);
   return (trail,t,u)=>{
     const at=(trail?approach:stroll)(a.root,u);
     at.ground=strand;
     if(!j&&trail)at.bindStance=true;
     a.skin.position.y=0;a.skin.rotation.z=0;
     a.tail.rotation.x=a.tip.rotation.x=0;
     a.shade.visible=true;a.shade.position.y=.009;a.shade.material.opacity=.56;
     const wave=sin(u*(j?2:1.1)+j*4.3);
     const check=j?0:trail?smooth(u,11,15):.29+.36*wave;
     const inspect=trail?0:pulse(u,28.4,31.5,40.36,42.4);
     const down=!j||trail?0:snack(j,u);
     const nod=j?0:inspect*(.74+.22*wave);
     const yaw=j?.24*wave+.23*sin(t*.78+j):.25+.29*wave+.15*check;
     const look=j?.12+.19*wave-.36*at.motion:.19+.06*wave+.17*check;
     const tilt=.12*sin(t*1.63+j)+check*.12;
     a.pose(t,yaw*(1-down)+nod*.38,look*(1-down)+nod*.34+1.49*down,tilt*(1-down),at.phase,at.motion);
     if(down>0){
       const bite=gnaw(j,u);
       // Lead with the base of the neck. Keep the skull level enough
       // to tug sideways, then rock back without moving the planted feet.
       a.gaze.forEach((b,k)=>{
         b.rotation.x+=((j===1?[.985,.448,-.584]:[.883,.409,-.62])[k]-b.rotation.x)*down;
         b.rotation.y+=(.012*sin(6.8*u+j)-b.rotation.y)*down;
       });
       a.gaze[2].rotation.x+=.048*down*(1-bite);
       a.tail.rotation.x=.18*down;
     }
     plant(a.root,at,j?.093*down:.016*nod);
     if(!j)sound.phase=at.phase;
   };
 });
 return (trail,t,age)=>{
   const u=trail?Math.min(age,trailSeconds):age%walkSeconds;
   for(const draw of actors)draw(trail,t,u);
   dad.root.visible=!trail;
   if(!trail){
     const at=home(dad.root,u),dip=pulse(u,28,32.3,39.58,42.51);
     dad.pose(t,.167*sin(t*.87)+.16*dip,.22+.045*sin(t*1.3)+.39*dip,.073*sin(t),at.phase,at.motion);
     dad.forearms(t,at.phase,at.motion,0,dip*.84);
     at.ground=strand;seated(dad.root,at,.032*dip);
     dad.gaze[2].getWorldPosition(sound.cobaltHead);
   }
   sound.time=61+age;sound.wet=0;
   mom.gaze[2].getWorldPosition(sound.head);mom.root.getWorldPosition(sound.body);
   pos.copy(mom.root.position);dir.set(sin(mom.root.rotation.y),0,cos(mom.root.rotation.y));
   return {pos,dir,wet:0,swim:0};
 };
}
export function snack(j,u){
 return j===1?pulse(u,31.23,32.61,34.58,35.43)+pulse(u,36.55,37.43,39.52,40.76):
  pulse(u,31.89,33.22,35.49,36.18)+pulse(u,36.85,37.88,40.39,41.47);
}
export function gnaw(j,u){
 return .53+.44*cos(u*(j===1?10.8:8.94)+j*1.69);
}
// Coordinates are in local stage metres. A parked viewer can still look
// around or step to another patch of sand while the family keeps going.
export function trailSeat(t,v){
 const f=ease(t,.55,trailSeconds);
 return v.set(-1.02-.22*sin(2*PI*f),1.93/1.5,36.8-30.24*f);
}
// Side by side on the beach. Move ahead of the turn, never through the family.
const seats=[
 [0,9.53,6.65],[5,3.3,6.76],[12.95,-8.2,6.53],[18,-16.66,5.33],
 [23.62,-25.26,5.2],[27.3,-31.72,5.51],[31.8,-36.94,9.78],
 [35.1,-37.29,9.59],[40.1,-37.44,9.63],[45.8,-37.36,14.8],
 [51.91,-35.22,20.91],[57.4,-30.5,21.71],[63,-21.72,21.36],[66.2,-16.53,21.74],
 [72.4,-7.81,16.79],[79.13,-6.4,7.23],[83.5,-4.91,6.2],
 [92.68,8.52,6.11],[walkSeconds,9.53,6.65]
];
export function walkSeat(t,v){
 const u=t%walkSeconds;
 const i=seats.findIndex(a=>a[0]>u);
 const a=seats[i-1],b=seats[i],l=seats[i-2]??a,r=seats[i+1]??b;
 const d=b[0]-a[0],s=(u-a[0])/d,f=s*s*(3-2*s);
 function hermite(k){
   const v1=l===a?0:d*(b[k]-l[k])/(b[0]-l[0]),v2=r===b?0:d*(r[k]-a[k])/(r[0]-a[0]);
   return a[k]+(b[k]-a[k])*f+s*(1-s)*((1-s)*v1-s*v2);
 }
 return v.set(hermite(1),1.22-.09*pulse(u,30.5,33.7,39.12,42.31),hermite(2));
}
