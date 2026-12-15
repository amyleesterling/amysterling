import * as T from 'three';
import {smooth,V} from '../cretaceous/field.js';
import {footwork,course,passage} from './footwork.js?v=roar1';
import {steps} from './steps.js?v=lagoon1';
import {pace} from './trails.js?v=lagoon1';
import {strand} from './coastground.js?v=roar1';

const path=new T.CatmullRomCurve3([
 V(.48,0,-1.46),V(-2.35,0,-1.46),V(-4.2,0,-3.7),V(-4.7,0,-7.6),
 V(-3.28,0,-10.35),V(.5,0,-11.1),V(4.3,0,-9.46),V(6.19,0,-6.08),
 V(6.62,0,-3.04),V(5.88,0,-1.48)
]);
const pulse=(u,a,b,c,d)=>smooth(u,a,b)-smooth(u,c,d);
const {sin,atan2}=Math;
export const chapters={call:0,rest:4.5,swim:19,visit:31.8};
export function tide(mom,speak){
 const {root,skin,shade,tail,tip}=mom;
 const skull=skin.getObjectByName('Skull');
 const sound={head:V(),body:V(),chick:V(),pepper:V(),time:0};
 const pos=V(),dir=V(),h=skin.scale.y;
 const plant=footwork(skin);
 const arc=course(f=>{
   const u=Math.max(0,(f-.066)/.934);
   path.getPointAt(u,pos);path.getTangentAt(u,dir);
   const facing=atan2(dir.x,dir.z);
   const yaw=T.MathUtils.lerp(-.56,facing,Math.min(1,f/.066));
   return {x:pos.x,z:pos.z,yaw:T.MathUtils.lerp(yaw,-.91,smooth(f,.92,1))};
 },h,400);
 const arcWalk=passage(arc,h*.51);
 const home=steps([[54,5.88,-1.48,-.91],[60,.48,-1.46,-.56]],h,.424);
 const bones=[];
 skin.traverse(b=>{if(b.isBone&&b.name.startsWith('Hind'))bones.push({b,q:b.quaternion.clone()})});
 const hips=skin.getObjectByName('Pelvis');
 function animate(t,age){
   const clock=age%60;
   const rest=pulse(clock,4.2,7.15,11.8,14.9);
   const call=pulse(clock,.92,1.64,2.22,3.24)+.52*pulse(clock,9.3,10,10.3,11.2);
   const f=pace((clock-15.4)/20.6);
   const at=clock<54?arcWalk(root,f):home(root,clock);
   const {phase,motion}=at;
   const family=pulse(clock,31.42,36,54,59.88);
   at.ground=strand;at.bindStance=true;
   pos.copy(root.position);pos.y=0;
   dir.set(sin(root.rotation.y),0,Math.cos(root.rotation.y));
   const bed=-strand(pos.x,pos.z);
   const swim=smooth(bed,1.6,3.02),wet=smooth(bed,.15,1.8);
   const breath=sin(t*1.92);
   const pitch=family*(.16+.082*sin(clock*1.22))+.21+.105*rest-.39*call-.59*swim-.25*wet*(1-swim)+.022*breath;
   const turn=(.26*(1-motion)+.22*sin(.82*t)+.23*rest)*(1-family)-.22*family;
   root.position.y=-Math.min(bed,2.75)+swim*.073*sin(t*2.55);
   skin.rotation.z=swim*.049*sin(phase*Math.PI);
   const brace=pulse(clock,3.49,4.36,14.65,15.36);
   const action={adult:true,rest,brace,swim,compression:rest*(.278+.003*breath)};
   mom.pose(t,turn,pitch,.062*sin(t*1.43),phase,motion*(1-swim),null,action);
   // Solve each print against the sloping shore. Paddling takes over in
   // deep water with a continuous transition in joint orientations.
   if(clock>=15.36&&swim<1){
     const y=hips.position.y;
     if(swim)for(const {b,q} of bones)q.copy(b.quaternion);
     plant(root,at);
     if(swim){
       hips.position.y=T.MathUtils.lerp(hips.position.y,y,swim);
       for(const {b,q} of bones)b.quaternion.slerp(q,swim);
     }
   }
   tail.rotation.x=-.20*rest+.11*swim;
   tail.rotation.y+=.24*swim*sin(phase*2*Math.PI);
   tip.rotation.y+=.33*swim*sin(phase*2*Math.PI-1.24);
   shade.visible=bed<.12;shade.material.opacity=.57+rest*.28;
   speak(call);
   sound.time=clock;sound.wet=wet;sound.phase=phase;
   skull.getWorldPosition(sound.head);root.getWorldPosition(sound.body);
   return {pos,dir,wet,swim,rest};
 }
 function reset(){
   skin.rotation.z=tail.rotation.x=tip.rotation.x=0;
   shade.visible=true;shade.material.opacity=.58;
 }
 return {animate,sound,reset};
}
