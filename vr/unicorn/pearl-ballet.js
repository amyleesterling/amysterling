import * as T from 'three';
import {pearlPose,duration} from './rig/pearl-steps.js?v=nacre30';
import {wake} from './pearl-wake.js?v=nacre30';
import {luminousFloor} from './pearl-mosaic.js?v=nacre30';

const {clamp,smoothstep:s}=T.MathUtils;
export function stagePose(time,portrait=0,reduced=false){
 const pose=pearlPose(time);
 // On tall screens she performs one arch farther back. The camera and
 // the XR tracking origin stay in the audience throughout the piece.
 pose.z-=(portrait+.31)*s(time,0,4.5);
 if(reduced){
   pose.pitch*=.5;pose.bank*=.3;
   pose.x=12+(pose.x-12)*.73;
   pose.y=1+(pose.y-1)*.68;
 }
 return pose;
}

export function hallPerformance(parent,f,fauna,low,sound,reduced,portrait){
 const {pivot,pony,shade}=f;
 const waiting=pivot.position.clone(),direction=pivot.quaternion.clone();
 const ribbons=wake(parent,f,low,reduced);
 const floor=luminousFloor(ribbons.root,reduced);
 let offset=portrait,age=0,previous=-4,held=false;
 f.flight=f.eating=f.pet=f.cast=f.greeting=-40;f.snack.visible=false;
 shade.visible=false;
 sound.ballet('prepare');
 // Walking needs small time steps. This fixed stage follows the music,
 // including on a phone that misses frames. Forget the last sample when
 // a map, photo, hidden tab or pause interrupts the performance.
 let lastTick;
 function resync(){lastTick=undefined}
 function frame(dt,shift,tick){
   const active=dt>0&&!held;
   const elapsed=active?(tick>lastTick?tick-lastTick:dt):0;
   lastTick=active?tick:undefined;
   age+=elapsed;
   offset=T.MathUtils.damp(offset,shift,3.1,elapsed);
   const point=stagePose(age,offset,reduced);
   pivot.position.set(point.x,point.y,point.z);
   pivot.rotation.set(point.pitch,point.yaw,point.bank,'YXZ');
   pony.dance(age,point.motion);
   ribbons.draw(age);
   floor(pivot.position,age);
   fauna.ballet(Math.min(duration,age));
   sound.ballet(Math.min(duration,age),elapsed>0&&age<duration);
   const end=previous<duration&&age>=duration;
   previous=age;
   return end;
 }
 function pause(){
   held=!held;resync();
   sound.ballet(age,!held);
 }
 function offer(){
   if(held)return;
   ribbons.send(age);
   sound.sing(pivot.position.clone(),523,[1,1.5,1.88],.19);
 }
 function stop(dispose){
   sound.ballet();fauna.ballet(-1);
   dispose(ribbons.root);
   pivot.position.copy(waiting);pivot.quaternion.copy(direction);
   shade.visible=true;
 }
 frame(0,portrait);
 return {frame,resync,pause,offer,stop,get time(){return age},get held(){return held},get done(){return age>=duration}};
}

export function sightline(camera){
 // Leave room for the trailing tip when she turns broadside.
 const width=Math.tan(camera.fov*Math.PI/360)*camera.aspect;
 return clamp(2.167/Math.max(.136,width)-5.05,0,10.91);
}
