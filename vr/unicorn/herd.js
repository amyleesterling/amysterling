import * as T from 'three';
import {V,shadow,Garden,TAU} from '../cretaceous/field.js';
import {cloud} from './kingdom.js';

const {sin,cos,PI}=Math,{smoothstep:s,clamp,damp}=T.MathUtils;
const pulse=(x,a,b,c,d)=>s(x,a,b)-s(x,c,d);
function apple(scene){
 const fruit=new T.Group();
 const profile=Array.from({length:17},(_,i)=>{
   const a=i*PI/16;
   return new T.Vector2(sin(a)*(.128-.02*cos(a)),-.119*cos(a)-.035*Math.exp(-((i-16)**2)/5));
 });
 const skin=new T.Mesh(new T.LatheGeometry(profile,24),new T.MeshStandardMaterial({color:0xf63853,roughness:.32}));
 skin.castShadow=true;fruit.add(skin);
 const stem=new Garden();stem.stem(V(0,.08,0),V(.02,.175,0),.009,.006,'#592b26','#785638');
 stem.blade(V(.012,.14,0),1.6,.149,.034,.028,.044,'#145135','#bbeb42');
 stem.build(fruit);scene.add(fruit);return fruit;
}

export function herd(scene,raspberry,coco){
 const path=new T.CatmullRomCurve3(Array.from({length:18},(_,i)=>{
   const a=i*TAU/18-.63;return V(2.48*sin(a),0,-5+1.67*cos(a));
 }),true);
 path.arcLengthDivisions=480;
 const length=path.getLength(),mouth=V(),heading=V(),near=V(),far=V();
 const friends=[raspberry,coco].map((pony,i)=>{
   const pivot=new T.Group();scene.add(pivot);pivot.add(pony.root);
   if(i){pony.root.scale.setScalar(.58);pony.root.rotation.y=-PI/2}
   return {pony,pivot,i,shade:shadow(scene,0,.004,0,i?1.21:1.56,i?1.72:3.22,.72),
    spray:cloud(scene),landing:cloud(scene),from:V(),to:V(),snack:apple(scene),
    greeting:-30,flight:-30,eating:-30};
 });
 let distance=0,pace=0,next=6,act=0,pending;
 function doAction(kind,id,t){
   const f=friends[id];
   if(kind==='greet'){f.greeting=t;return}
   if(kind==='eat'&&friends.some(o=>t-o.flight<2.58)){
     pending=id;return;
   }
   pending=undefined;
   if(kind==='jump'){
     if(t-f.flight<2.85)return;
     for(const other of friends)other.eating=-30;
     f.flight=t;
     f.from.copy(f.pivot.position);f.from.y=0;
     f.to.copy(f.from);
   }else if(kind==='eat'){

     for(const other of friends)other.eating=-30;
     f.eating=t;
   }
 }
 function action(kind,id,t){next=t+7;doAction(kind,id,t)}
 function tick(t,dt,target,night){
   if(pending!==undefined&&friends.every(o=>t-o.flight>=2.58)){
     doAction('eat',pending,t);next=t+7;
   }
   if(t>=next){
     const [kind,id]=[['jump',0],['eat',1],['jump',1],['eat',0]][act++%4];
     doAction(kind,id,t);next=t+7.6;
   }
   const air=friends.some(f=>t-f.flight<2.55);
   const still=friends.some(f=>t-f.eating<4.56||t-f.greeting<1.76);
   pace=damp(pace,air?1.06:still?0:.54,5,dt);
   distance+=pace*dt;
   for(const f of friends){
     const {i,pivot,pony,shade,snack}=f,u=(distance/length+i*.5)%1;
     const j=t-f.flight,feed=t-f.eating,hello=t-f.greeting;
     const graze=pulse(feed,.49,1.62,3.41,4.5),bow=pulse(hello,.13,.72,1.13,1.76);
     const phase=clamp((j-.53)/1.66,0,1);
     const lift=4*phase*(1-phase),tuck=sin(PI*phase);
     const walk=Math.min(1,pace/.44)*(1-pulse(j,.37,.68,2.04,2.41));
     const cycle=distance/(i?.40:.654);
     path.getPointAt(u,pivot.position);
     path.getPointAt((u+.044)%1,far);path.getPointAt((u+.956)%1,near);
     heading.subVectors(far,near).normalize();
     const yaw=Math.atan2(heading.x,heading.z);
     pivot.rotation.set(-.31*sin(phase*TAU),yaw,.028*walk*sin(TAU*cycle),'YXZ');
     const squat=pulse(j,.18,.45,.49,.65)+pulse(j,2.1,2.26,2.29,2.49);
     pivot.position.y=lift*(i?1.32:1.58)-.059*squat;
     shade.position.set(pivot.position.x,.004,pivot.position.z);shade.rotation.z=yaw;
     shade.material.opacity=.67-.51*lift;
     if(j<1.7)f.to.copy(pivot.position);
     f.spray(f.from,j,night);f.landing(f.to,j-1.54,night);
     if(!i){
       const turn=Math.atan2(target.x-pivot.position.x,target.z-pivot.position.z)-yaw;
       pony.update(t,{walk,cycle,tuck,graze,bow,turn:clamp(Math.atan2(sin(turn),cos(turn)),-.4,.4)*(.22+.77*bow)});
     }else{
       pony.update(t,{cycle,trot:walk,tuck,eat:graze,excitement:bow});
       pony.trackViewer(target,dt,{walking:walk>.4});
       pony.rig.head.rotation.z-=bow*.25;
     }
     const bite=pulse(feed,.14,1.19,2.28,3.46);
     snack.visible=bite>.005;
     if(snack.visible){
       (i?pony.rig.mouth:pony.mouth).getWorldPosition(mouth);
       snack.position.copy(mouth).addScaledVector(heading,i?.084:.061);
       snack.position.y-=.05+.42*(1-s(feed,.12,1.29))+.014*sin(t*15);
       snack.scale.setScalar(bite*(i?.82:.88));snack.rotation.y=t;
     }
   }
 }
 return {friends,tick,action,
   flight:t=>Math.max(...friends.map(f=>pulse(t-f.flight,0,.77,1.91,2.85)))
 };
}
