// The last turnout. Jeep +x, the visitors' view down -z. West of the
// creek is an open giant paddock. East of it the two arms of the stream
// put the Rex family in a separate run, between two grazing meadows.
import * as T from 'three';
import {V,C,smooth,halo} from '../cretaceous/field.js';
import {steps} from './steps.js?v=tidal1';
import {body,duplicate} from './wildlife.js?v=zoo1';
import {pterosaur} from './soaring.js?v=tidal1';
import {wetEyes} from './eyes.js?v=zoo1';
import {meadow} from './meadow.js?v=meadow1';
import {ready,disposeScene,economical,seed} from './landscape.js?v=meadow1';

const {PI,sin,cos,min,max,abs,atan2}=Math;
const right=PI/2,left=-right;
const fade=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);
const days=[
 [0,'patago','Patagotitan','Follow the long neck to the edge of the meadow.'],
 [7.1,'argentino','Argentinosaurus','Some of the largest bones on Earth belonged to this giant.'],
 [10.62,'dread','Dreadnoughtus','Watch for the shadow crossing the meadow.'],
 [14.7,15,'Quetzalcoatlus','A last sweep over the wildflowers.'],
 [19.1,1,'Ornithomimus','Look left. The runners are coming.'],
 [25.9,3,'Tyrannosaurus rex','Across the creek, Amber is running.'],
 [32.88,3,'The little stragglers','Can you spot both youngsters following Amber?'],
 [38.2,2,'Triceratops','The meadow families are coming past the Jeep.'],
 [45.08,6,'Ankylosaurus','Follow the swing of the tail club.'],
 [51.2,5,'Stegosaurus','One last little visitor.'],
 [58,5,'A little look back','']
];
const chapters=['patagotitan','argentinosaurus','dreadnoughtus','swoop','stampede','amber','chicks','triceratops','ankylosaurus','stegosaurus','goodbye'];
const frameAt=t=>days.findLast(([when])=>when<=t);
const names=['patago','argentino','dread','runner','stripe','amber','pepper','cinnamon','frill','calf','anky','stego','stegokid'];
const titans=names.slice(0,3);

function dust(scene){
 const count=economical?46:94,rand=seed(9202);
 const geometry=new T.BufferGeometry(),p=new Float32Array(count*3),c=new Float32Array(count*4);
 geometry.setAttribute('position',new T.BufferAttribute(p,3));
 geometry.setAttribute('color',new T.BufferAttribute(c,4));
 const material=new T.PointsMaterial({map:halo([[0,.54],[.51,.32],[1,0]]),size:.76,transparent:true,depthWrite:false,vertexColors:true});
 const points=new T.Points(geometry,material);
 points.frustumCulled=false;scene.add(points);
 const spores=Array.from({length:count},()=>[rand(),rand(),rand(),rand()]);
 const sand=C(0xeac18c);
 return t=>{
   const west=t>26;
   points.visible=t>19.8&&t<35;
   if(!points.visible)return;
   for(let i=0;i<count;i++){
     const [a,b,d,e]=spores[i],u=(t*.92+a)%1;
     const x=west?(t-u-29.62)*6.85-2.1:(t-u-22.52-2.4*b)*6.16;
     const z=west?-24.6-1.65*d:-8.7-4.7*d;
     p[3*i]=x+1.3*e;p[3*i+1]=.02+u*(.3+.66*e);p[3*i+2]=z+u*.38;
     sand.toArray(c,4*i);c[4*i+3]=.26*sin(u*PI)*fade(t,...(west?[26.3,27,30.5,32.1]:[19.8,21.5,25.35,26]));
   }
   geometry.attributes.position.needsUpdate=geometry.attributes.color.needsUpdate=true;
 };
}

export async function create({load}){
 const scene=new T.Scene(),time={value:0},bodies=[],voices=[];
 const sources={};
 // Limit simultaneous texture decoding. The full scene never needs the
 // original 4k skins of animals crossing in the far distance.
 const tasks=names.concat(['quetzal','rock_moss_set_01']);
 let next=0;
 const worker=async()=>{
   while(next<tasks.length){
     const name=tasks[next++];
     const hires=name==='quetzal'||(!economical&&['stegokid','stego','frill','anky','patago'].includes(name));
     const src=await load((hires?'assets/rigs/':'assets/mobile/')+name);
     if(!hires&&name!=='rock_moss_set_01')wetEyes(src.scene,name);
     if(name==='amber')src.scene.getObjectByName('Pelvis').userData.tyrannosaur=true;
     sources[name]=src;
   }
 };
 await Promise.all(Array.from({length:economical?2:4},worker));
 const light=meadow(scene,time,sources.rock_moss_set_01),drift=dust(scene);
 const lastPhase=new Map();
 function animal(name,height,marks,stride,begin=0,end=100,copy=false){
   const source=sources[name];
   const a=body(scene,copy?duplicate(source):source,height,name);
   // The bind-pose sphere gets an extra half-height of reach for
   // stepping and head turns. Three can cull each runner per camera.
   a.model.traverse(m=>{
     if(!m.isSkinnedMesh)return;
     m.computeBoundingSphere();
     m.boundingSphere.radius*=1.37;
     m.frustumCulled=true;
   });
   const follow=steps(marks,height,stride);
   a.visit=(t,dt,dip=0,turn=0,roll=0)=>{
     a.actor.visible=t>=begin&&t<=end;
     if(!a.actor.visible)return;
     const motion=follow(a.actor,t);
     a.gait(t,motion,dip,turn,roll);
     const beat=Math.floor(2*motion.phase);
     if(dt>0&&dt<.3&&motion.motion>.52&&lastPhase.get(a)!==beat){
       voices.push({sound:'step',pos:a.actor.position.clone(),mass:height});
     }
     lastPhase.set(a,beat);
   };
   bodies.push(a);
   return a;
 }
 const giants=[
   animal('patago',10,[[0,-66,-23,1.19],[14.6,-56.7,-21.9,1.58]],.26),
   animal('argentino',10,[[0,-32,-45,1.35],[30,-20,-42.4,1.47]],.251),
   animal('dread',10,[[0,16,-57,left],[39,-3,-57,left-.23]],.236)
 ];
 // The large flyer follows a descending arc. A shallow bank redirects
 // its momentum, followed by a shallow power stroke and climb to the ridge.
 const wing=pterosaur(scene,sources.quetzal);
 wing.actor.name='quetzal';
 const wingShadow=wing.shade;
 function swoop(t){
   const u=t-16.95;
   wing.actor.visible=abs(u)<6.4;
   if(!wing.actor.visible)return;
   const x=-7.25*u+.44*sin(u*1.13),z=-11.65-1.74*u*u;
   const lift=3.1+.83*(u-.16)**2;
   wing.actor.position.set(x,0,z);
   wing.actor.rotation.y=atan2(-7.25+.497*cos(u*1.13),-3.48*u);
   const flap=.74*fade(u,-3.4,-2,-1.2,-.52)+.84*fade(u,.48,1.27,2.9,4.74);
   wing.pose(t,{lift,bank:.44*cos(u*.86),flare:.42*smooth(u,-.61,1.6),beat:flap,look:.1});
   wingShadow.visible=true;
   wingShadow.scale.set(10.3,3.15,1);
   wingShadow.material.opacity=.43/(1+.21*lift);
 }
 const runners=[];
 // Staggered family groups at different speeds have separate lanes.
 for(let j=0;j<(economical?8:12);j++){
   const lane=j%4,row=Math.floor(j/4);
   const mid=21.89+row*1.32+lane*.52+.18*cos(j*2.19),h=lane===2||lane===0?1.66+.18*cos(j):1.12+.16*sin(j);
   const z=-7.26-1.97*lane;
   const speed=h>1.4?6.4:5.12;
   const span=28/speed/.84;
   const a=animal(h>1.4?'runner':'stripe',h,
     [[mid-span,-28,z-.72,1.43],[mid+span,28,z+.54,1.62]],.852,18.1,30.5,true);
   runners.push(a);
 }
 const amber=animal('amber',5.35,[[24,-34,-24.15,1.54],[35.54,27.8,-43.3,2.75]],.511,23.92);
 const chicks=[
   animal('pepper',1.33,[[28.4,-31,-26.44,1.48],[40.87,22.7,-39.9,2.59]],.664,28.3),
   animal('cinnamon',1.51,[[29.22,-32,-23.68,1.5],[41.49,25.38,-37,2.48]],.653,29.1)
 ];
 const parade=[
   animal('frill',3.79,[[34,26,-10.6,-1.58],[50.95,-28,-10.2,-1.63]],.352,34,51.3),
   animal('calf',1.29,[[35,26,-7.53,-1.57],[52.02,-28,-7.8,-1.56]],.46,35,52.1),
   animal('anky',2.61,[[39.2,26,-9.58,-1.53],[57.59,-28,-9.73,-1.61]],.356,39,58),
   animal('stego',4.23,[[44.7,25,-10.15,-1.51],[60.28,-6.36,-9.03,-1.53]],.34,44.5)
 ];
 const calf=animal('stegokid',1.4,[
   [45.4,26,-7.62,-1.64],[57.74,1.66,-6.43,-1.16],[60.83,.047,-4.66,-.46]
 ],.42,45.21);
 const camera=V();
 let prior=-1;
 function tick(t,dt,{aspect,renderer,car,xr,reduced}){
   time.value=t;voices.length=0;
   const change=t-prior;
   if(change<0||change>.46)lastPhase.clear();
   const road=smooth(t,-.44,14.85);
   const final=fade(t,54,60.73,80,81);
   const x=-61.87*(1-road);
   const y=1.91-.48*final;
   camera.set(x,y,0);
   car.position.set(x,0,.52);car.rotation.set(0,-PI/2,0);
   car.visible=true;
   light(camera,xr,renderer);
   for(const [j,a] of giants.entries()){
     const browse=sin(t*.38-j);
     const look=[.16,-.29,.19][j]*cos(t*.22);
     a.visit(t,change,browse*.24-.08,look,.09*cos(t*.7+j));
   }
   swoop(t);
   for(const [j,a] of runners.entries()){
     a.visit(t,change,.23+.12*sin(2*t+j),.14*sin(j+3*t));
   }
   const search=smooth(t,35,38);
   amber.visit(t,change,.196-.28*search+.067*sin(t*3),-.24*search,.058*sin(t*2.42));
   for(const [k,c] of chicks.entries())c.visit(t,change,-.082+.112*sin(t*3.3+k),k?-.16:.11);
   for(const [j,a] of parade.entries())a.visit(t,change,.094*sin(1.5*t+j),.165*sin(1.31*t+j),.035*cos(.9*t+j));
   const meet=smooth(t,58.17,61.55);
   const glance=fade(t,55.5,56.6,57.7,58.8);
   calf.visit(t,change,-.34*meet+.119*sin(t*2.48),.435*meet+.38*glance,.2*sin((t-60.2)*1.44)*meet);
   if(t>=61.8&&prior<61.8&&change<.5)voices.push({sound:'farewell',pos:calf.actor.position.clone()});
   drift(t);
   prior=t;
   const [when,id,title,hint]=frameAt(t);
   const glide=fade(t,13.7,16.14,17.68,19.6);
   const run=fade(t,25.4,27.7,31.22,33.52);
   const young=fade(t,31.45,33.63,36.49,39.77);
   const paradeShot=fade(t,38.3,40.1,51.4,54.2);
   const first=fade(t,-3,-2,4.8,9.6);
   const wide=clamp(1-(aspect-.56)/1.11);
   const pitch=.117*first+.063*fade(t,6,7.42,11.8,14.4)+.198*glide
     -.098*fade(t,18.1,19.2,25.4,27)-.035*young-.043*paradeShot-.082*final;
   const [a,b]=chicks.map(c=>c.actor.position);
   const pan=atan2(-a.x-b.x,-a.z-b.z);
   const yaw=-.008-.23*first+.24*glide*Math.tanh((t-17)*1.82)
     -.32*run*Math.tanh((t-29.46)*.83)-.21*wide*fade(t,4.1,5.85,6.19,8.21)
     +young*clamp(.78+.25*wide)*Math.max(-.47,Math.min(.47,pan));
   const fov=48+10*glide-12*run-21.4*young-9*fade(t,6.1,8.6,13.4,14.8)
     +wide*(27-15*young)-8*final;
   return {id,title,hint,voices,position:camera,pitch,yaw,fov,drive:1.81*road*(1-road),fin:smooth(t,62.5,64.86)};
 }
 await ready(scene);
 return {scene,tick,chapters,duration:65.1,cues:days.map(d=>d[0]),dispose:()=>disposeScene(scene)};
}
const clamp=v=>Math.max(0,Math.min(1,v));
