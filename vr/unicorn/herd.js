import {forager} from './trails.js?v=trail1';
import {stride} from './gait.js?v=trail1';
import {pastry,crown} from './crown.js?v=trail1';
import * as T from 'three';
import {V,shadow,Garden,TAU,halo} from '../cretaceous/field.js';
import {cloud} from './kingdom.js?v=trail1';

const {sin,cos,PI}=Math,{smoothstep:s,clamp,damp}=T.MathUtils;
const pulse=(x,a,b,c,d)=>s(x,a,b)-s(x,c,d);
// Average forward reach, lateral muzzle offset and neck dip at contact.
// Offsets are in each character's facing frame, in world metres.
const nuzzle={
 sprinkles:[.978,0,.82],mallow:[1.022,-.234,0],
 sprout:[1.246,.02,.323],cloudberry:[1.004,.033,0],
 sakurabloom:[1.302,-.024,.134],honeybee:[1.027,0,0],
 pip:[.69,0,0],solstice:[1.73,0,.63],raspberry:[1.255,0,.66],
 coco:[.84,0,0],briar:[1.36,0,.71],thistle:[.61,0,0]
};
function apple(scene,spec){
 if(spec.food==="doughnut"){const d=pastry(spec.color);scene.add(d);return d}
 const fruit=new T.Group();
 const profile=Array.from({length:17},(_,i)=>{
   const a=i*PI/16;
   return new T.Vector2(sin(a)*(.128-.02*cos(a)),-.119*cos(a)-.035*Math.exp(-((i-16)**2)/5));
 });
 const skin=new T.Mesh(new T.LatheGeometry(profile,24),new T.MeshStandardMaterial({color:spec.color,roughness:.32}));
 skin.castShadow=true;fruit.add(skin);
 const stem=new Garden();stem.stem(V(0,.08,0),V(.02,.175,0),.009,.006,'#592b26','#785638');
 stem.blade(V(.012,.14,0),1.6,.149,.034,.028,.044,'#145135','#bbeb42');
 stem.build(fruit);scene.add(fruit);return fruit;
}

import {friends as book} from './atlas.js?v=trail1';
import {flightFeathers,spell} from './magic.js?v=trail1';

export function herd(scene,ponies,ids,sound,found,props,visitor=null){
 const contacts=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
   color:0x241731,transparent:true,depthWrite:false,opacity:.68,map:halo([[0,1],[.42,.67],[1,0]])
 }),ponies.length*4);
 const spot=new T.Object3D();spot.rotation.x=-Math.PI/2;
 contacts.frustumCulled=false;scene.add(contacts);
 const mouth=V(),heading=V(),prev=V(),delta=V();
 let next=6,act=0,social=-40,play=-40;
 const key='vale.bond.'+ids.join('.');
 let bond=0;
 try{bond=clamp(Number(localStorage.getItem(key))||0,0,3)}catch{}
 function befriend(){
   if(ponies.length!==2||friends[1].hidden||bond===3)return;
   bond++;try{localStorage.setItem(key,String(bond))}catch{}
 }
 const friends=ponies.map((pony,i)=>{
   const pivot=new T.Group();scene.add(pivot);pivot.add(pony.root);
   const id=ids[i],spec=book[id],small=id==='coco'||spec.baby||spec.mini;
   const snack=apple(scene,spec);
   if(id==='briar')snack.children[0].scale.set(.8,1.3,.8);
   if(id==='raspberry')snack.children[0].scale.set(.85,1.19,.82);
   return {id,spec,pony,pivot,i,feet:pony.meshes[0].skeleton.bones.filter(b=>b.name.endsWith('_Hoof')),shade:shadow(scene,0,.004,0,small?1.15:1.56,small?1.64:3.12,.72),
    spray:cloud(scene),landing:cloud(scene),from:V(),to:V(),snack,
    greeting:-30,flight:-30,eating:-30,pet:-30,cast:-30,cycle:0,pace:0,
    route:forager(i,visitor?.spots),royal:id==='sprinkles'?crown(pony,props.duckling):null,hidden:id==='thistle'&&!found,fx:spell(scene,id,spec),
    wings:id==='lark'?flightFeathers(pony.root):null,yaw:0,origin:V(),ahead:V()};
 });
 function action(kind,i,t){
   const f=friends[i];
   next=t+7;
   if(kind!=='meet'&&t-social<5.11) social=t-(8-Math.min(2.89,t-social));
   if(kind==='play'){befriend();play=t;social=-40;return}
   if(kind==='meet'&&friends.length===2&&!friends[1].hidden){
     if(t-social<8)return;
     befriend();social=t;next=t+11;
     for(const a of friends){a.reveal=-30;a.origin.copy(a.pivot.position);a.origin.y=0;a.eating=-30}
     return;
   }
   if(kind==='find'){
     f.hidden=false;f.cast=t;f.greeting=t;f.pace=0;f.reveal=t;
     sound.sing(f.pivot.position,660);return;
   }
   if(kind==='jump'){
     if(t-f.flight<2.75)return;
     f.eating=-30;f.flight=t;f.from.copy(f.pivot.position);if(!visitor)f.from.y=0;
   }else if(kind==='eat'){
     f.eating=Math.max(t,f.flight+2.38);f.greeting=-30;
   }else if(kind==='pet'){
     f.pet=f.cast=t;
     if(f.royal)sound.quack(f.pivot.position);f.greeting=t;
     if(bond>=2&&friends[1-i]&&!friends[1-i].hidden){
       const buddy=friends[1-i];
       buddy.greeting=buddy.cast=t+.51;
     }

   }else f.greeting=t;
   sound.sing(f.pivot.position,f.spec.pitch,kind==='pet'?(f.id==='prism'?[1,1.25,1.5,2,2.5]:[1,1.5,2]):kind==='jump'?[1,2]:[1,1.25],.095);
 }
 function tick(t,dt,target,night,rider=-1){
   contacts.count=0;
   const groupTime=t-social,meet=groupTime<8&&rider<0;
   if(!visitor&&t>=next&&rider<0){
     const count=friends[1]?.hidden?1:friends.length;
     const kind=['play','greet','jump',count===2?'meet':'play','greet','play'][act%6];
     action(kind,(act+Math.floor(act/6))%count,t);act++;
   }
   for(const f of friends){
     const {i,id,pivot,pony,shade,snack}=f;
     const j=t-f.flight,feed=t-f.eating,hello=t-f.greeting;
     const pet=pulse(t-f.pet,0,.42,1.22,2.04);
     const graze=pulse(feed,.49,1.62,3.41,4.5),bow=pulse(hello,.13,.72,1.13,1.76);
     const phase=clamp((j-.53)/1.66,0,1);
     const lift=4*phase*(1-phase),tuck=sin(PI*phase);
     const race=pulse(t-play-i*.34,0,.63,3.34,4.45);
     const moving=rider===i,still=!moving&&(graze||feed<4.5||hello<1.76||pet);
     const here=f.route.pos;
     const near=visitor&&race<.1&&Math.hypot(target.x-here.x,target.z-here.z)<5.25;
     const speed=still||near?0:moving?1.34:j<2.55?1.14:.51+.096*sin(t*.73+i*3.4)+race*1.52;
     prev.copy(pivot.position);
     const buddy=friends[1-i];
     if(!meet&&!f.hidden&&!(t-f.reveal<2.8)&&!(moving&&['sprinkles','solstice','lark'].includes(id))){
       f.pace=f.route.step(dt,speed,moving||race>.1||j<2.55,buddy&&!buddy.hidden?buddy.route.pos:null);
     }
     pivot.position.copy(here);
     let yaw=f.route.yaw;
     heading.set(sin(yaw),0,cos(yaw));
     if(f.hidden){
       pivot.position.set(2.68,0,-7.09);yaw=-.5;
       f.pace=0;
     }
     if(t-f.reveal<2.8){
       const w=s(t-f.reveal,0,2.8);
       delta.copy(pivot.position).sub(f.origin.set(2.68,0,-7.09));
       const face=Math.atan2(delta.x,delta.z);
       pivot.position.lerp(f.origin,1-w);
       yaw+=Math.atan2(sin(face-yaw),cos(face-yaw))*(1-s(w,.7,1));
     }
     // Both friends step toward a shared meeting point, pause nose to nose and return.
     const touch=meet?pulse(groupTime,0,2.85,5.11,8):0;
     const cuddle=meet?pulse(groupTime,2.22,3.48,4.47,5.54):0;
     if(meet){
       const sign=i?-1:1;
       const [reach,lateral]=nuzzle[id]||[1.21,0];
       const along=delta;
       along.subVectors(friends[1].origin,friends[0].origin).normalize();
       heading.copy(along).multiplyScalar(sign);
       pivot.position.copy(f.origin).lerp(f.ahead.set(-lateral*heading.z,0,-5+lateral*heading.x).addScaledVector(heading,-reach),touch);
       const dest=Math.atan2(heading.x,heading.z);
       yaw+=Math.atan2(sin(dest-yaw),cos(dest-yaw))*pulse(groupTime,0,1,6.4,8);
     }
     const pace=meet||t-f.reveal<2.8?Math.min(1.18,Math.hypot(prev.x-pivot.position.x,prev.z-pivot.position.z)/Math.max(.001,dt)):f.pace;
     const run=s(pace,.83,1.93);
     f.cycle+=dt*pace/(pony.height*stride(run));
     const walk=Math.min(1,pace/.42)*(1-pulse(j,.37,.68,2.04,2.41));
     f.yaw=yaw;

     const floor=visitor?(visitor.height(here.x,here.z)??0):0;
     // Fit the body and shadow to a local terrain plane. The stride and
     // hoof contact solver remain in the pony's own coordinate frame.
     let slope=0,bank=0;
     if(visitor){
       const {x,z}=here,h=visitor.height;
       const dx=(h(x+.45,z)??floor)-(h(x-.45,z)??floor);
       const dz=(h(x,z+.45)??floor)-(h(x,z-.45)??floor);
       slope=Math.atan2(dx*heading.x+dz*heading.z,.9);
       bank=Math.atan2(dx*heading.z-dz*heading.x,.9);
     }
     pivot.rotation.set(-slope-.31*sin(phase*TAU),yaw,bank,'YXZ');
     pivot.position.y=floor+lift*(pony.height*.69);
     if(id==='nereid')pivot.position.y+=.38+.19*sin(t*1.8);
     if(f.wings)f.wings(t,lift);
     shade.position.set(pivot.position.x,floor+.001,pivot.position.z);shade.rotation.z=yaw;
     if(visitor){shade.rotation.set(-slope,yaw,bank,'YXZ');shade.rotateX(-PI/2)}
     shade.material.opacity=.67-.51*lift;
     if(j<1.7)f.to.copy(pivot.position);
     f.spray(id==='coco'&&t-f.pet<2.15?pivot.position:f.from,id==='coco'?Math.min(j,t-f.pet):j,night);
     f.landing(f.to,j-1.54,night);
     const turn=Math.atan2(target.x-pivot.position.x,target.z-pivot.position.z)-yaw;
     const forage=!meet&&!moving&&!near&&!still&&j>3&&race<.1&&!f.hidden&&t>3&&f.route.resting>.5;
     f.browse=damp(f.browse||0,forage?.82:0,3,dt);
     pony.update(t,{walk,cycle:f.cycle,tuck,track:meet||moving||id==='nereid'?null:pivot,mirror:id==='raspberry'?-1:1,graze:Math.max(graze,f.browse,(nuzzle[id]?.[2]||0)*cuddle),
         bow:bow+.12*cuddle,run,pet,turn:clamp(Math.atan2(sin(turn),cos(turn)),-.46,.46)*(.21+.77*bow)*(1-touch)});
     if(id!=='nereid'&&!(moving&&['sprinkles','solstice','lark'].includes(id))){
       for(const bone of f.feet){
         bone.getWorldPosition(spot.position);
         const ground=visitor?(visitor.height(spot.position.x,spot.position.z)??floor):floor;
         const size=pony.height*.195*(1-s((spot.position.y-ground)/pony.height,.047,.116));
         if(size<.001)continue;
         spot.position.y=ground+.005;spot.scale.set(size,size,1);spot.updateMatrix();
         contacts.setMatrixAt(contacts.count++,spot.matrix);
       }
     }
     const bite=pulse(feed,.14,1.19,2.28,3.46);
     snack.visible=bite>.005;
     if(snack.visible||t-f.cast<3){
       pony.mouth.getWorldPosition(mouth);
       snack.position.copy(mouth).addScaledVector(heading,.061);
       snack.position.y-=.05+.42*(1-s(feed,.12,1.29))+.014*sin(t*15);
       snack.scale.setScalar(bite*(f.spec.baby?.44:.82));snack.rotation.y=t;
     }
     f.royal?.(t,t-f.cast);
     f.fx(t-f.cast,mouth);
   }
   contacts.instanceMatrix.needsUpdate=true;
 }
 return {friends,tick,action,get bond(){return bond},flight:t=>Math.max(...friends.map(f=>pulse(t-f.flight,0,.77,1.91,2.85)))};
}
