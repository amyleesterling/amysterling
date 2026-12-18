import * as T from 'three';
import {V,smooth,mix,shadow} from '../cretaceous/field.js';
import {footwork,course,passage} from './footwork.js?v=cove1';
import {steps} from './steps.js?v=cove1';
import {pace} from './trails.js?v=spit1';
import {shellBank} from './shells.js?v=zoo1';

const {sin,cos,PI}=Math;
const pulse=(u,a,b,c,d)=>smooth(u,a,b)-smooth(u,c,d);

// Carry the gaze between the viewer and the young. Body turns take part
// of the yaw so the neck never has to rotate through a half circle.
export function watch(mom,viewer,t,age,onBeach,rest=0,strength=1){
 const u=onBeach?age%60:age%18;
 const focus=strength*(onBeach?pulse(u,2.4,4.5,12.13,14.8):pulse(u,1.2,3.25,14.4,17.64));
 if(!focus)return;
 const down=onBeach?pulse(u,6.1,7.34,8.96,10.35):pulse(u,5.6,7.52,9.68,11.69);
 const tilt=pulse(u,4.05,4.86,5.36,6.22)-.84*pulse(u,10.8,11.54,12.34,13.46);
 const yaw=mom.root.rotation.y;
 const eye=mom.root.position.clone().add(V(2.35*sin(yaw),3.27-1.09*rest,2.35*cos(yaw)));
 const target=viewer.clone().lerp(V(.76,.72,1.55),down).sub(eye);
 const angle=Math.atan2(target.x,target.z)-yaw+.28;
 const look=T.MathUtils.clamp(Math.atan2(sin(angle),cos(angle)),-.96,1.03);
 const pitch=T.MathUtils.clamp(Math.atan2(-target.y,Math.hypot(target.x,target.z))-.36,-.4,.47);
 const bones=mom.gaze;
 for(let j=0;j<3;j++){
   const b=bones[j],f=[.29,.32,.39][j];
   b.rotation.set(mix(b.rotation.x,pitch*f+.009*sin(t*2),focus),mix(b.rotation.y,look*f,focus),
     mix(b.rotation.z,j===2?.237*tilt-.066:0,focus),'YXZ');
 }
}

// The route runs continuously behind the west headland. Cobalt walks to the
// waterline, rounds the rock and curves up the beach. Keep the same approach
// when a visitor looks over his shoulder, or stays through another tide.
function westPoint(height){
 const stride=height*.438;
 function path(q){
   const x=-49.5+45*q;
   const turn=Math.min(1,q/.195);
   const z=-1.45-.77*sin(PI*q)+6.95*(1-smooth(q,0,.195));
   const tangent=-.77*PI*cos(PI*q)-6.95*6*turn*(1-turn)/.195;
   const yaw=mix(Math.atan2(45,tangent),1.13,smooth(q,.865,1));
   return {x,z,yaw};
 }
 const hide=path(0),back=path(1);
 const inbound=passage(course(path,height),stride);
 const outbound=passage(course(u=>{
   const p=path(1-u);
   p.yaw+=-PI+.71*(1-smooth(u,0,.09));
   return p;
 },height),stride);
 const pivot=steps([[35.7,back.x,back.z,back.yaw,11.3],[49.65,back.x,back.z,back.yaw-PI+.71]],height,.438);
 const round=steps([[69.78,hide.x,hide.z,hide.yaw-PI],[73.3,hide.x,hide.z,hide.yaw]],height,.438);
 return (root,age)=>{
   const time=age>=13.3?(age-13.3)%60+13.3:age;
   if(time<35.7)return inbound(root,pace((time-13.3)/22.4));
   if(time<49.65)return pivot(root,time);
   if(time<69.78)return outbound(root,pace((time-49.65)/20.13));
   return round(root,time);
 };
}

export function beachPlay(root,red,dark,dad,sound,roar){
 const shells=shellBank(root);
 const plantDad=footwork(dad.skin);
 const level=()=>0;
 const feetOfDad=['HindLToes','HindRToes'].map(name=>{
   const bone=dad.skin.getObjectByName(name);
   const shade=shadow(dad.root,0,.003,0,1.24,1.64,.6);
   return {bone,shade};
 });
 sound.cobaltPosition=V();sound.cobaltHead=V();sound.west=dad.root.position;
 const walkDad=westPoint(dad.skin.scale.y);
 // Cinnamon slows to inspect a shell, leads a chase up the strand, crouches
 // in the wrack, ambushes her brother, then tiptoes up to Cobalt.
 const fox=steps([
   [0,1.88,2.05,1.56,.48],[3.63,2.08,1.24,1.52,2.45],
   [8.2,3.36,2.25,-.33,.44],[11.75,.31,3.48,-1.53,.36],
   [14.66,-.72,2.08,-2.77,.5],[18.75,1.72,1.59,1.55,.23],
   [22.1,3.24,-1.33,3.08,1.92],[27.28,.33,-.47,-1.26,1.4],
   [31.68,2.6,1.43,1.11,.59],[35.27,2.54,.33,-1.84,.49],
   [38.36,.075,-.33,-PI/2,8.64],[49.4,.075,-.33,PI/2],
   [52.56,3.1,.51,1.7,.33],[55.12,3.42,2,-.4,.74],
   [58.36,1.88,2.05,-1.72],[60,1.88,2.05,1.56]
 ],red.skin.scale.y,.49);
 // Pepper darts away from the splash, signals, and waits for the reply.
 const coal=steps([
   [0,-1.96,.23,.1,.37],[3.32,-3.32,2.45,-.98,.82],
   [7.9,-1.65,3.42,1.45,1.05],[12.13,.43,1.81,2.64,.32],
   [15.78,2.39,.36,1.15,.47],[20.3,.18,-1.89,-1.85,1.17],
   [24.82,-2.57,-2.96,-1.52,.43],[27.72,-3.2,-.23,.05,.87],
   [31.86,-3.65,.83,PI/2,2.54],[37,-1.48,.97,PI/2,9.65],
   [48.58,-1.48,.97,-1.56],[51.78,-4.52,1.84,-1.24,.82],
   [55.25,-4.06,.49,2.62,.54],[59.5,-1.96,.23,.1]
 ],dark.skin.scale.y,.48);
 const feet=[footwork(red.skin),footwork(dark.skin)];
 function young(a,j,t,u,route,nuzzle){
   const at=route(a.root,u);
   const shell=j===0?pulse(u,3.51,4.18,5.45,6.18):pulse(u,24.56,24.93,25.25,25.67);
   const hide=j===0?pulse(u,21.92,22.35,23.4,24.11):pulse(u,7.82,8.15,8.56,9.08);
   const reply=j===0?pulse(u,27.16,27.49,28.13,28.55):pulse(u,20.1,20.54,21.11,21.56);
   const head=.39*sin(t*(j?1.41:1.6)+j*2.1)*(1-nuzzle)+.11*shell*sin(t*11);
   const dip=-.15-.13*nuzzle+.032*sin(t*4)+shell*(.68-.1*cos(t*8))-.28*reply+.17*hide;
   const tilt=.09*sin(u*3)+reply*(j?.22:-.28)+shell*.21*cos(t*5);
   a.skin.position.y=0;a.shade.position.y=.009;a.shade.material.opacity=.56;
   a.tail.rotation.x=.14*hide+.1*reply;a.tip.rotation.x=0;
   a.pose(t,head,dip,tilt,at.phase,at.motion);
   feet[j](a.root,at,.068*hide+.032*shell+.006*nuzzle);
 }
 return (active,t,age)=>{
   shells.visible=active;dad.root.visible=false;sound.cobaltStep=-1;
   for(const {shade} of feetOfDad)shade.visible=active;
   if(!active){roar(0);return}
   const u=age%60;
   const pepper=pulse(u,37,39.1,40.7,42.35);
   const cinnamon=pulse(u,41.2,43.1,44.8,46.8);
   young(red,0,t,u,fox,cinnamon);
   young(dark,1,t,u,coal,pepper);
   dad.root.visible=true;
   const at=walkDad(dad.root,age);
   const bow=pepper+cinnamon;
   const turn=age<13.3?0:1-smooth(u,9.78,13.3)+smooth(u,47,50.6);
   const early=pulse(u,19.6,20.2,20.68,21.49);
   const look=.39*pulse(u,25,33.12,50.6,57.8)+.068;
   dad.pose(t,-look*(1-2*turn),.14+.06*sin(t*.93)-.115*early,.074*sin(t),at.phase,at.motion);
   // Brace on the last stride, inhale, then answer the little ones in
   // two voiced pulses. The head settles before the first nose rub.
   const breath=pulse(u,33.92,34.22,34.3,34.77);
   const swell=pulse(u,34.26,34.82,36.31,37.14);
   const turnToUs=pulse(u,33.12,34.77,36.27,37.18);
   const call=pulse(u,34.34,34.85,35.25,35.76)
      +.84*pulse(u,35.27,35.83,36.13,36.95);
   const shiver=.56*sin(33.5*u)+.34*sin(47*u)+.1*sin(16.2*u);
   roar(Math.min(1,.215*early+.118*breath+(.22+.017*shiver)*swell+.78*call));
   const tuck=pulse(u,36.94,38.85,44.94,46.99);
   dad.forearms(t,at.phase,at.motion,.4*breath+swell,.82*tuck+.18*bow);
   for(const [j,b] of dad.gaze.entries()){
     const amount=[.45,.36,.19][j];
     b.rotation.x+=amount*(.156*breath-.224*swell-.074*call+.017*shiver*swell);
     b.rotation.y+=amount*turnToUs*(-.32+.109*sin((u-35.37)*2.45));
     if(j===2)b.rotation.z+=turnToUs*(-.086+.065*sin(3*u));
   }
   at.ground=level;
   plantDad(dad.root,at,.042*bow+.023*breath+.009*swell);
   // Track each toe pad independently, even when the pelvis pivots away.
   sound.cobaltStep=Math.floor(at.phase*2+.072);
   for(const [j,{bone,shade}] of feetOfDad.entries()){
     bone.getWorldPosition(shade.position);
     if(j!==sound.cobaltStep%2)sound.cobaltPosition.copy(shade.position);
     dad.root.worldToLocal(shade.position);
     shade.material.opacity=.62*(1-smooth(shade.position.y,.115,.445));
     shade.position.y=.003;
   }
   // Lead from the base of the neck, rest the lower jaw on the down, then
   // slide a few centimetres along the crown before lifting to change sides.
   const sweep=.029*sin((u-39.2)*3.7);
   const yaw=-.22*pepper+.24*cinnamon+sweep*bow;
   const dip=.714*pepper+.751*cinnamon-.004*bow*(1+cos((u-39)*4));
   dad.gaze.forEach((b,j)=>{
     b.rotation.x=mix(b.rotation.x,[dip-.24,.29,-.05][j],bow);
     b.rotation.y=mix(b.rotation.y,[yaw,.012*sin(u*3),0][j],bow);
     b.rotation.z+=bow*(j===2?sweep:0);
   });
   dad.gaze[2].getWorldPosition(sound.cobaltHead);
 };
}
