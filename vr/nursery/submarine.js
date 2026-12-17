import * as T from 'three';
import {V,TAU,group,smooth,mix} from '../cretaceous/field.js';
import {duplicate} from './wildlife.js?v=ginkgo1';
import {basin,dive} from './pelagic.js?v=ginkgo1';
import {submersible} from './vessel.js?v=deep1';
import {disposeScene,ready} from './landscape.js?v=ginkgo1';

const {atan2,sin,cos,min,max,tanh,hypot}=Math;
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
const fade=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);
const days=[
 [0,'elasmosaurus','elasmo','Elasmosaurus','Follow its neck all the way to the little head.'],
 [11.3,'paddles','elasmo','Four paddles','Watch the front flippers pull down. The back pair follows.'],
 [19.1,'reef','elasmo','Through the reef','Follow the silver fish down into deeper water.'],
 [29.8,'mosasaurus','mosa','Mosasaurus','Watch the tail sweep from side to side.'],
 [41.4,'wake','mosa','A smaller swimmer','A youngster glides along below the adult.']
];

// Apply rotations in the animal's own coordinates. Each fin has a second
// joint for delayed feathering through the recovery stroke.
function swimmer(scene,gltf,name,scale,optics){
 const parent=group(scene),model=gltf.scene;
 parent.name=name;parent.add(model);model.scale.setScalar(scale);
 const joints={},initial={};
 model.traverse(m=>{
   if(m.isSkinnedMesh){
     m.frustumCulled=false;
     if(!m.material.userData.reef){
       m.material.side=T.DoubleSide;
       optics.glaze(m.material,true);
     }
   }
   if(m.isBone){joints[m.name]=m;initial[m.name]=m.quaternion.clone()}
 });
 const parentQ=new T.Quaternion(),inverse=new T.Quaternion(),rot=new T.Quaternion();
 const local=V();
 function bend(key,axis,angle){
   const b=joints[key];
   b.parent.getWorldQuaternion(inverse).invert();
   local.copy(axis).applyQuaternion(parentQ).applyQuaternion(inverse);
   b.quaternion.premultiply(rot.setFromAxisAngle(local,angle));
 }
 const long=name.startsWith('elasmo'),small=scale<1;
 const route=(t,v)=>{
   if(long){
     if(small)return v.set(-10.36-t*1.011,-7.07+.32*sin((t-1)*.51),-5.73-.46*sin(t*.44));
     return v.set(-16.54-t*.923,-4.91+.29*sin(t*.44),-11.34+1.67*sin((t-2.41)*.28));
   }
   if(small)return v.set(6.68+(t-25)*1.054,-21.44+1.49*(1-smooth(t,19.4,25.2))+.37*cos((t-40)*.63),-6.32+.36*cos((t-43)*.86));
   return v.set(12.29+(t-27)*1.28,-18.16+.78*(1-smooth(t,19.4,25.2))+.62*sin(t*.32),-11.23+1.57*cos((t-35.3)*.28));
 };
 const delta=V(),a=V();
 function pose(t){
   parent.visible=long?t<25.4:t>18.7;
   if(!parent.visible)return;
   const u=t;
   route(u,parent.position);
   route(u+.08,delta).sub(route(u-.08,a));
   const phase=u*TAU*(small?.53:long?.308:.296)+(small?1.87:0);
   const amount=long?.72+.265*sin(.82*u+.39):.79+.19*cos(.68*u);
   const waver=sin(phase)*amount;
   const yaw=atan2(delta.x,delta.z);
   const pitch=-atan2(delta.y,hypot(delta.x,delta.z));
   parent.rotation.set(pitch,yaw,.065*sin(.81*u)+(long?.035:.006)*waver,'YXZ');
   parent.getWorldQuaternion(parentQ);
   for(const key in initial)joints[key].quaternion.copy(initial[key]);
   for(const [tag,s] of [['L',1],['R',-1]])for(const rear of [false,true]){
     const key=tag+(rear?'Hind':'Fore');
     const stroke=phase-(rear?1.07:0);
     // A broad, lift-producing stroke in the plesiosaur. The mosasaur's
     // smaller adjustments trim its course, leaving thrust to the tail.
     const trim=long?0:sin(.65*u-.56)*s*.043;
     const beat=amount*(long?(rear?.49:.75):rear?.13:.208);
     bend(key,Y,s*(long?.138+.21*sin(stroke-.57):.132+.122*sin(stroke)+trim));
     bend(key,Z,s*((long?-.07:rear?-.129:-.191)+beat*cos(stroke)+trim));
     bend(key,X,(long?-.27:-.142)*sin(stroke)+trim-(long?0:.134));
     bend(key+'Tip',Z,s*.32*beat*cos(stroke-.61));
     bend(key+'Tip',X,(long?-.15:-.088)*sin(stroke-.53));
   }
   if(long){
     const gaze=.42*sin(.34*u)+.087*sin(.91*u);
     for(let k=0;k<9;k++){
       bend('Neck'+k,Y,.041*sin(u*.46-.33*k)+gaze*.04);
       bend('Neck'+k,X,-.031*cos(u*.44-.28*k)+.015*sin(.53*u));
     }
     bend('Skull',X,.11*sin(.74*u));
     bend('Skull',Y,.14*sin(.63*u));
     bend('Tail',Y,.12*waver);bend('Tip',Y,.16*sin(phase-.85));
   }else{
     bend('Neck',Y,-.053*waver);
     bend('Skull',Y,.036*waver);
     bend('Skull',X,.036*sin(.88*u));
     // The vertebral wave builds towards the fluke. The caudal fin
     // changes angle slightly later than the base of the tail.
     for(let k=0;k<6;k++){
       bend('Tail'+k,Y,amount*(.075+.036*k)*sin(phase-.71*k));
       bend('Tail'+k,X,.018*cos(.54*u-.43*k));
     }
   }
   // A slight parting of the jaws on the bank. These swimmers
   // breathe air. No bubbles or vocalizations come from their mouths.
   const glance=long?fade(u,4.36,5.27,5.74,6.46):fade(u,30.15,31.08,31.98,33.1);
   const drift=small?.026+.022*sin(2.51*u):.017+.006*sin(1.26*u);
   bend('Jaw',X,drift+(small?.033:long?.08:.116)*glance);
 }
 return {pose,anchor:parent};
}

export async function create({load}){
 const scene=new T.Scene(),time={value:0},optics=basin(scene,time),sub=submersible(scene);
 const [elasmo,mosa]=await Promise.all(['elasmo','mosa'].map(key=>load('assets/rigs/'+key)));
 const pairs=[];
 for(const [src,name,size] of [[elasmo,'elasmo',.437],[mosa,'mosa',.408]]){
   const copy=duplicate(src);
   pairs.push(swimmer(scene,src,name,1,optics),swimmer(scene,copy,name+'kid',size,optics));
 }
 // Emit at the dive and banking manoeuvres. Each patch of bubbles trails
 // behind the hull, while a swimmer carries its own sound past the listener.
 const trails=[[2.15,-1],[18.7,1],[26.4,-1],[39.85,1]];
 const crossings=[[10.1,pairs[1].anchor],[34.15,pairs[2].anchor]];
 const eye=V(),voices=[];
 function tick(t,dt,{car,aspect,xr}){
   time.value=t;car.visible=false;
   const passage=smooth(t,17.85,32.94);
   const x=-25.31+3.7*smooth(t,0,17)+44.67*passage+2.83*smooth(t,34.82,50.1);
   const y=-2.27-3.61*smooth(t,0,7.19)-13.6*dive(x)-.49*smooth(t,39,46);
   eye.set(x,y,0);optics.update(eye);
   for(const swimmer of pairs)swimmer.pose(t);
   voices.length=0;
   if(dt>0){
     for(const [at,side] of trails)if(t>=at&&t-dt<at){
       voices.push({role:'Bubble-trail',sound:'bubbles',dryOnly:true,offset:t-at,
         pos:V(x+side*1.25,y-.45,-1.4)});
     }
     for(const [at,anchor] of crossings)if(t>=at&&t-dt<at&&anchor.visible){
       voices.push({role:'Swim-past',sound:'swim',dryOnly:true,offset:t-at,anchor,pos:anchor.position});
     }
   }
   const narrow=1-smooth(aspect,.51,1.54);
   const focus=fade(t,6.77,11.2,16.1,19.8),young=smooth(t,38.4,43.4);
   const study=smooth(t,1.4,8.7),turn=fade(t,17,20.9,24.2,28.63);
   const first=atan2(x+16.54+.923*t+mix(5.7,.88,smooth(study,narrow*.42,1)),10.6);
   const second=atan2(x+10.36+1.011*t+.97,6.36);
   const long=mix(first,second,.48*focus+(1-focus)*smooth(t,12,17.5));
   const head=atan2(x-12.29-(t-27)*1.28-2.54-narrow*.69,11.5);
   const fin=atan2(x-6.68-(t-25)*1.054-.97,6.61);
   const yaw=mix(long,0,smooth(t,16.4,21.6))-.66*turn+mix(head,fin,young)*smooth(t,25.6,30.9);
   const pitch=-.211*(1-smooth(t,1,6.52))-.104*focus-.219*turn+.072*fade(t,26,29,38,41)-.209*young;
   const fov=54-6*focus-9*young+narrow*26+4*turn-6*(1-smooth(t,1.7,4.9));
   sub(eye,t,aspect,xr);
   const [,chapter,id,title,hint]=days.findLast(([start])=>start<=t);
   return {id,title,hint,pitch,yaw,fov,position:eye,eyeLevel:y,drive:0,voices,water:{cut:dt===0},fin:0};
 }
 await ready(scene);
 return {scene,tick,cues:days.map(a=>a[0]),chapters:days.map(a=>a[1]),duration:48.3,
   dispose(){optics.map.dispose();disposeScene(scene)}};
}
