import {forager} from './trails.js?v=photo24';
import {stride} from './gait.js?v=silhouette28';
import {treat} from './treats.js?v=opal5';
import {crown} from './crown.js?v=castle1';
import * as T from 'three';
import {V,shadow,TAU,halo} from '../cretaceous/field.js';
import {cloud} from './kingdom.js?v=petals36';

const {sin,cos,PI}=Math,{smoothstep:s,clamp,damp}=T.MathUtils;
const pulse=(x,a,b,c,d)=>s(x,a,b)-s(x,c,d);
// Measured contact offsets in each friend's facing frame (forward, side).
// Pairs pass their horns on opposite sides. Briar brushes Thistle's brow,
// while Cloudberry and Sprout meet higher, at the horn and forelock.
const nuzzle={
 sprinkles:[.804,-.022],mallow:[1.018,-.218],
 sprout:[1.157,.177],cloudberry:[1.254,-.051],
 sakurabloom:[1.241,.061],honeybee:[1.018,.057],
 solstice:[1.54,-.02],pip:[.611,.004],
 raspberry:[1.049,.086],coco:[.809,.031],
 briar:[1.257,.008],thistle:[.406,.047],
 vesper:[1.197,.145],prism:[1.012,.159]
};
const wrap=angle=>Math.atan2(sin(angle),cos(angle));
import {friends as book} from './atlas.js?v=pearl7';
import {spell} from './magic.js?v=pearl7';

export function herd(scene,ponies,ids,sound,found,props,visitor=null){
 // The shoreline has a bonded pair and a second foraging ground. Their
 // clocks and movement stay independent even when the visitor moves between them.
 if(ids[2]==='nereid'){
   const pair=herd(scene,ponies.slice(0,2),ids.slice(0,2),sound,found,props);
   const inlet=herd(scene,[ponies[2]],['nereid'],sound,true,props);
   const mare=inlet.friends[0];
   mare.route=forager(0,[[26,-9],[24,-10.6],[28.5,-8.3],[25.2,-7.2],[27.8,-10.3]]);
   mare.home=[26,-9];
   return {
     friends:pair.friends.concat(mare),get bond(){return pair.bond},
     action(kind,i,t){if(i===2)inlet.action(kind,0,t);else pair.action(kind,i,t)},
     flight:(t,index)=>index===2?inlet.flight(t):pair.flight(t),
     tick(t,dt,target,night,rider=-1,following=false){
       pair.tick(t,dt,target,night,rider<2?rider:-1,following);
       inlet.tick(t,dt,target,night,rider===2?0:-1,following);
     }
   };
 }
 const contacts=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
   color:0x241731,transparent:true,depthWrite:false,opacity:.68,map:halo([[0,1],[.42,.67],[1,0]])
 }),ponies.length*4);
 const spot=new T.Object3D();spot.rotation.x=-Math.PI/2;
 contacts.frustumCulled=false;scene.add(contacts);
 const mouth=V(),heading=V(),prev=V(),delta=V(),middle=V();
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
   const snack=treat(scene,spec);
   return {id,spec,pony,pivot,i,feet:pony.meshes[0].skeleton.bones.filter(b=>b.name.endsWith('_Hoof')),shade:shadow(scene,0,.004,0,small?1.15:1.56,small?1.64:3.12,.72),
    spray:cloud(scene),landing:cloud(scene),from:V(),to:V(),snack,
    greeting:-30,flight:-30,eating:-30,pet:-30,cast:-30,cycle:0,walk:0,run:0,rest:0,pause:0,look:0,browse:0,
    route:forager(i,id==='ondine'?[[0,-5,-.94],[1.5,-5.8],[.3,-3.8],[-1.58,-4.64],[-.5,-6.2]]:visitor?.spots),royal:id==='sprinkles'?crown(pony,props.duckling):null,hidden:id==='thistle'&&!found,fx:spell(scene,id,spec),
    yaw:0,origin:V(),ahead:V()};
 });
 function action(kind,i,t){
   const f=friends[i];
   next=t+7;
   // Reverse an interrupted approach at exactly the same position.
   if(kind!=='meet'&&t-social<4)social=t-(8-(t-social));
   if(kind==='play'){befriend();play=Math.max(t,social+8);return}
   if(kind==='meet'&&friends.length===2&&!friends[1].hidden){
     if(t-social<8)return;
     befriend();social=t;next=t+11;
     for(const a of friends){
       a.origin.copy(a.pivot.position);a.origin.y=0;
       if(t-a.reveal<2.8){a.route.pos.copy(a.origin);a.route.rebase(a.yaw)}
       a.reveal=-30;
       a.eating=a.greeting=-30;
     }
     middle.lerpVectors(friends[0].origin,friends[1].origin,.5);
     middle.x*=.68;middle.z=.68*middle.z-1.6;
     return;
   }
   if(kind==='find'){
     f.hidden=false;f.cast=t;f.greeting=t;f.reveal=t;f.revealYaw=f.yaw;
     sound.sing(f.pivot.position,660);return;
   }
   if(kind==='jump'){
     if(t-f.flight<2.75)return;
     f.eating=-30;f.flight=t;f.from.copy(f.pivot.position);if(!visitor)f.from.y=0;
   }else if(kind==='eat'){
     f.eating=Math.max(t,f.flight+2.38);f.greeting=-30;
     if(['honeybee','nereid','ondine'].includes(f.id))f.cast=f.eating;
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
 function tick(t,dt,target,night,rider=-1,following=false){
   contacts.count=0;
   if(!visitor&&t>=next&&rider<0){
     const count=friends[1]?.hidden?1:friends.length;
     const kind=['play','greet','jump',count===2?'meet':'play','greet','play'][act%6];
     action(kind,(act+Math.floor(act/6))%count,t);act++;
   }
   if(t-social<8&&rider>=0){
     // A ride can start mid-approach. Resume here instead of teleporting
     // either member of the pair back to the start of the encounter.
     social=-40;
     for(const f of friends){
       f.route.pos.copy(f.pivot.position);f.route.pos.y=0;
       f.route.rebase(f.yaw);
     }
   }
   const age=t-social,meet=age<8;
   const approach=meet?Math.min(age,8-age):0;
   const contact=s(approach,.86,3.38),cuddle=s(approach,1.42,2.86);
   for(const f of friends){
     const {i,id,pivot,pony,shade,snack}=f;
     const j=t-f.flight,feed=t-f.eating,hello=t-f.greeting;
     const pet=pulse(t-f.pet,0,.42,1.22,2.04);
     const graze=pulse(feed,.49,1.62,3.41,4.5),bow=pulse(hello,.13,.72,1.13,1.76);
     const phase=clamp((j-.53)/1.66,0,1);
     const lift=4*phase*(1-phase),tuck=phase>0&&phase<1?sin(PI*phase):0;
     const compress=pulse(j,.08,.4,.46,.67)+pulse(j,2.02,2.22,2.26,2.59);
     const race=pulse(t-play-i*.34,0,.63,3.34,4.45);
     const moving=rider===i,still=!moving&&(graze||feed<4.5||hello<1.76||pet);
     const here=f.route.pos;
     const near=visitor&&race<.1&&Math.hypot(target.x-here.x,target.z-here.z)<5.25;
     const speed=still||near?0:moving?1.34:j<2.55?1.14:pony.pace*(.51+.086*sin(t*.73+i*3.4)+race*1.49);
     const scripted=moving&&following;
     const waiting=rider>=0&&!moving&&following?.aside;
     prev.copy(pivot.position);
     const buddy=friends[1-i];
     if(!meet&&!f.hidden&&!(t-f.reveal<2.8)&&!scripted){
       if(waiting){
         // Step to one side, then watch the departure from the grass.
         const [a,b]=waiting;
         if(Math.hypot(a-here.x,b-here.z)>.081)f.route.step(dt,1.29,true,null,waiting);
         else f.route.watch(dt,buddy.route.pos);
       }else if(near&&!still&&j>=2.55)f.route.watch(dt,target);
       else f.route.step(dt,speed,moving||race>.1||j<2.55,buddy&&!buddy.hidden?buddy.route.pos:null);
     }
     pivot.position.copy(here);
     let yaw=f.route.yaw;
     if(f.hidden){
       pivot.position.set(2.68,0,-7.09);yaw=-.5;
     }
     if(t-f.reveal<2.8){
       const w=s(t-f.reveal,0,2.8);
       delta.copy(pivot.position).sub(f.origin.set(2.68,0,-7.09));
       const face=Math.atan2(delta.x,delta.z);
       pivot.position.lerp(f.origin,1-w);
       yaw+=wrap(face-yaw)*(1-s(w,.7,1));
       // The foal peeks out at a different angle from her first step.
       yaw=f.revealYaw+wrap(yaw-f.revealYaw)*s(t-f.reveal,0,.96);
     }
     if(meet){
       const [reach,lateral]=nuzzle[id];
       heading.subVectors(friends[1].origin,friends[0].origin).normalize().multiplyScalar(i?-1:1);
       // Leave room to dip the head before the last two short steps.
       const reserve=.25*pulse(approach,.5,1.59,2.34,3.38);
       f.ahead.copy(middle).addScaledVector(heading,-reach-reserve);
       f.ahead.x-=lateral*heading.z;f.ahead.z+=lateral*heading.x;
       pivot.position.lerpVectors(f.origin,f.ahead,contact);
       yaw+=wrap(Math.atan2(heading.x,heading.z)-yaw)*s(approach,0,2.57);
     }
     // A pivot moves all four feet even when the centre is stationary.
     // Measure the actual step after social movement and the foal reveal.
     const distance=Math.hypot(prev.x-pivot.position.x,prev.z-pivot.position.z);
     const arc=.46*pony.height*Math.abs(wrap(yaw-f.yaw));
     const travel=dt>0&&!scripted?Math.min(distance+arc,dt*3.2):0;
     const pace=dt>0?travel/dt:0;
     f.run=damp(f.run,s(dt>0&&!scripted?distance/dt:0,.83,1.93),7,dt);
     f.walk=damp(f.walk,Math.min(1,pace/.34),14,dt);
     f.cycle+=travel/(pony.height*stride(f.run));
     const walk=id==='ondine'?0:f.walk*(1-pulse(j,.37,.68,2.04,2.41));
     f.yaw=yaw;heading.set(sin(yaw),0,cos(yaw));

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
     if(id==='ondine')pivot.position.y+=.38+.19*sin(t*1.8);
     shade.position.set(pivot.position.x,floor+.001,pivot.position.z);shade.rotation.set(-PI/2,0,yaw);
     if(visitor){shade.rotation.set(-slope,yaw,bank,'YXZ');shade.rotateX(-PI/2)}
     shade.material.opacity=id==='ondine'?.28-.21*lift:.67-.51*lift;
     if(id==='ondine')shade.position.y=-.045;
     if(j<2.2)f.to.copy(pivot.position);
     f.spray(id==='coco'&&t-f.pet<2.15?pivot.position:f.from,id==='coco'?Math.min(j,t-f.pet):j,night);
     f.landing(f.to,j-2.12,night);
     const turn=Math.atan2(target.x-pivot.position.x,target.z-pivot.position.z)-yaw;
     const brush=pulse(age,3.12,3.51,4.48,4.9)*sin((age-3.18)*4.35+i*.47);
     const nestle=pulse(age,2.7+i*.43,3.12+i*.43,4.4+i*.22,5.04+i*.22);
     const quiet=!meet&&!moving&&!still&&race<.1&&!f.hidden&&j>2.7&&pace<.06;
     f.pause=damp(f.pause,quiet?1:0,8,dt);
     f.rest=f.pause>.005?f.rest+dt:0;
     const forage=quiet&&!near&&id!=='ondine'&&f.route.resting>.61&&f.rest>2.55;
     f.browse=damp(f.browse,forage?.82:0,3,dt);
     const look=clamp(wrap(turn),-.49,.49)*(.22+.74*bow+.21*(near?1:0))*(1-contact);
     f.look=damp(f.look,look,6,dt);
     // A trail ride supplies the final transform and a single continuous IK pass.
     if(!scripted)pony.update(t,{walk,cycle:f.cycle,tuck,compress,rest:f.rest,pause:f.pause,nuzzle:cuddle,brush,nestle,
       track:id==='ondine'?null:pivot,terrain:visitor?.height,
       swim:id==='ondine'?1-tuck:0,air:id==='lark'?tuck:0,
       graze:Math.max(graze,f.browse),savor:pulse(feed,2.12,2.32,2.49,2.94),bow,run:f.run,pet,turn:f.look});
     if(id!=='ondine'&&!scripted){
       spot.rotation.set(-slope,yaw,bank,'YXZ');spot.rotateX(-PI/2);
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
       // Keep the offered food against the muzzle even when the head turns.
       heading.set(0,0,1).transformDirection(pony.head.matrixWorld);
       const ring=f.spec.food==='doughnut',size=bite*(f.spec.baby?.44:.82);
       snack.position.copy(mouth).addScaledVector(heading,size*(ring?.079:.063));
       snack.position.y-=(ring?-.006:.024)*size+.36*(1-s(feed,.12,1.29))+.005*sin(t*10);
       snack.scale.setScalar(size);
       // Offer the rounded side of the fruit. Turn the stem away from
       // the nostrils, then slide the last bite to the lip as it shrinks.
       snack.rotation.set(ring?.18:1.08,Math.atan2(heading.x,heading.z),.095*sin(3*t),'YXZ');
     }
     f.royal?.(t,t-f.cast);
     f.fx(t-f.cast,mouth,pivot.position,target);
   }
   contacts.instanceMatrix.needsUpdate=true;
 }
 return {friends,tick,action,meeting:middle,get since(){return social},get bond(){return bond},flight:t=>Math.max(...friends.map(f=>pulse(t-f.flight,0,.77,1.91,2.85)))};
}
