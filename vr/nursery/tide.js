import * as T from 'three';
import {smooth,V} from '../cretaceous/field.js';

const path=new T.CatmullRomCurve3([
 V(.48,0,-1.46),V(-2.35,0,-1.46),V(-4.2,0,-3.7),V(-4.7,0,-7.6),
 V(-3.28,0,-10.35),V(.5,0,-11.1),V(4.3,0,-9.46),V(5,0,-6.08),
 V(4.03,0,-2.99),V(2.1,0,-1.46),V(.48,0,-1.46)
]);
const length=path.getLength();
const pulse=(u,a,b,c,d)=>smooth(u,a,b)-smooth(u,c,d);
const sin=Math.sin;
export const chapters={call:0,rest:4.5,swim:19,visit:32.8};
export function tide(mom,speak){
 const {root,skin,shade,tail,tip}=mom;
 const skull=skin.getObjectByName('Skull');
 const sound={head:V(),body:V(),chick:V(),pepper:V(),time:0};
 const pos=V(),dir=V();
 function animate(t,age){
   // Hold the return to shore for 21 seconds, easing in and out of the pause.
   const clock=age%60;
   const u=clock<34?clock:clock<36?34+(clock-34)*(38-clock)/4:
     clock<55?35:clock<57?35+(clock-55)**2/4:clock-21;
   const family=pulse(clock,32,36,55,58.8);
   const rest=pulse(u,4.2,7.15,11.8,14.9);
   const call=pulse(u,.92,1.64,2.22,3.24)+.52*pulse(u,9.3,10,10.3,11.2);
   const motion=pulse(u,15,16.5,36.5,38)*(1-pulse(clock,34,36,55,57));
   // Constant distance per step, with a 1.5 second acceleration at either end.
   const travel=Math.min(1,Math.max(0,(u<16.5?Math.max(0,u-15)**2/3:
     u>36.5?21.5-Math.max(0,38-u)**2/3:u-15.75)/21.5));
   path.getPointAt(travel,pos);path.getTangentAt(travel,dir);
   pos.lerp(V(4.56,0,-1.74),family);
   const yaw=Math.atan2(dir.x,dir.z)*(1-family)-.91*family;
   const depth=Math.max(0,-pos.z-2.65-.28*sin(pos.x));
   const bed=.154*depth+.53*Math.max(0,depth-2);
   const swim=smooth(bed,1.6,3.02),wet=smooth(bed,.15,1.8);
   const phase=travel*length/(4.05*.65);
   const breath=sin(t*1.92);
   const pitch=family*(.16+.082*sin(clock*1.22))+.21+.105*rest-.39*call-.59*swim-.25*wet*(1-swim)+.022*breath;
   const turn=(.45*(1-motion)+.22*sin(.82*t)+.23*rest)*(1-family)-.22*family;
   root.position.copy(pos);root.position.y=-Math.min(bed,2.75)+swim*.073*sin(t*2.55);
   root.rotation.y=yaw;
   skin.rotation.z=swim*.049*sin(phase*2*Math.PI);
   const brace=pulse(u,3.49,4.36,14.65,15.36);
   const action={adult:true,rest,brace,swim,compression:rest*(.278+.003*breath)};
   mom.pose(t,turn,pitch,.062*sin(t*1.43),phase,motion*(1-swim),null,action);
   tail.rotation.x=-.20*rest+.11*swim;
   tail.rotation.y+=.24*swim*sin(phase*2*Math.PI);
   tip.rotation.y+=.33*swim*sin(phase*2*Math.PI-1.24);
   shade.visible=bed<.12;shade.material.opacity=.57+rest*.28;
   // Keep the lips sealed during the low offshore rumble.
   speak(call);
   sound.time=clock;sound.wet=wet;sound.phase=phase;
   skull.getWorldPosition(sound.head);root.getWorldPosition(sound.body);
   return {pos,dir,wet,swim,rest};
 }
 function reset(){
   skin.rotation.z=tail.rotation.x=0;
   shade.visible=true;shade.material.opacity=.58;
 }
 return {animate,sound,reset};
}
