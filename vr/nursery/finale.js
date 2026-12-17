// The last turnout. Jeep +x, the visitors' view down -z. West of the
// creek is an open giant paddock. East of it the two arms of the stream
// put the Rex family in a separate run, between two grazing meadows.
import {across,runningPose,familyLane,chickFeet} from './meadow-stride.js?v=spit1';
import {mouth} from './mouth.js?v=spit1';
import {cue} from './chorus.js?v=coast2';
import {mothers,curtain,familyAt} from './homeward.js?v=coast2';
import {lateLight,hideRelief,giantShade} from './meadow-sun.js?v=coast2';
import {circle,visitors} from './goodbye.js?v=coast2';
import * as T from 'three';
import {V,C,smooth,halo,shadow} from '../cretaceous/field.js';
import {steps} from './steps.js?v=spit1';
import {asset} from './load-asset.js?v=sprig1';
import {body,duplicate,meadowBounds} from './wildlife.js?v=coast2';
import {pterosaur} from './soaring.js?v=coast2';
import {wetEyes} from './eyes.js?v=crest1';
import {meadow,meadowRoad} from './meadow.js?v=coast2';
import {range} from './scenic.js?v=coast2';
import {ready,disposeScene,economical,seed} from './landscape.js?v=coast2';

const {PI,sin,cos,min,max,abs,atan2}=Math;
const right=PI/2,left=-right;
const fade=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);
const days=[
 [0,'patago','Patagotitan','Follow the long neck to the edge of the meadow.'],
 [7.1,'argentino','Argentinosaurus','Some of the largest bones on Earth belonged to this giant.'],
 [10.62,'dread','Dreadnoughtus','Watch for the shadow crossing the meadow.'],
 [14.7,15,'Quetzalcoatlus','A last sweep over the wildflowers.'],
 [19.1,1,'Ornithomimus','Look left. The runners are coming.'],
 [25.9,3,'Tyrannosaurus rex','Amber and Cobalt call across the creek.'],
 [32.88,3,'The little stragglers','Can you spot both youngsters following Amber?'],
 [38.2,2,'Triceratops','The meadow families are coming past the Jeep.'],
 [45.08,6,'Ankylosaurus','Follow the swing of the tail club.'],
 [51.2,5,'Stegosaurus','See who stops to say goodbye.'],
 [58,5,'A circle of friends','Look all around you. Can you find all nine babies?']
];
const chapters=['patagotitan','argentinosaurus','dreadnoughtus','swoop','stampede','amber','chicks','triceratops','ankylosaurus','stegosaurus','goodbye'];
const frameAt=t=>days.findLast(([when])=>when<=t);
const names=['patago','argentino','dread','runner','stripe','amber','cobalt','pepper','cinnamon','frill','anky','stego',...visitors.filter(n=>n!=='stripe')];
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

// The family page can play just the two creek crossings. Keep the same
// choreography, camera and spatial audio without loading the rest of the zoo.
export async function create({load,rexOnly=false,chapter,progress}){
 const scene=new T.Scene(),time={value:0},bodies=[],voices=[];
 const sources={};
 // Limit simultaneous texture decoding. The full scene never needs the
 // original 4k skins of animals crossing in the far distance.
 const tasks=rexOnly?['amber','cobalt','pepper','cinnamon']:names.concat(['quetzal'],mothers);
 if(!economical)tasks.push('rock_moss_set_01');
 let next=0,done=0;
 progress?.(0,tasks.length);
 const worker=async()=>{
   while(next<tasks.length){
     const name=tasks[next++];
     const close=chapter==='goodbye'?['stegokid','calf','ankykid']:['stegokid','calf','ankykid','stego','frill','anky','patago'];
     const hires=name==='quetzal'||(!economical&&close.includes(name));
     let src;
     try{src=await load((hires?'assets/rigs/':'assets/mobile/')+name)}
     catch(error){
       // A missing optional after-show visitor must never block the film.
       if(!mothers.includes(name))throw error;
       progress?.(++done,tasks.length);continue;
     }
     if(!hires&&name!=='rock_moss_set_01')wetEyes(src.scene,name);
     if(name==='pepper'||name==='cinnamon')chickFeet(src.scene);
     if(name==='amber'||name==='cobalt')src.scene.getObjectByName('Pelvis').userData.tyrannosaur=true;
     sources[name]=src;
     progress?.(++done,tasks.length);
   }
 };
 const [lining,relief]=await Promise.all([
   ...['lining','papillae'].map(k=>asset(new T.TextureLoader(),'assets/'+k+'.webp')),
   ...Array.from({length:economical?2:4},worker)
 ]);
 const light=meadow(scene,time,sources.rock_moss_set_01,!rexOnly),drift=dust(scene);
 const groundShadow=new T.Group();
 scene.add(groundShadow);
 shadow(groundShadow,.37,.016,0,3.28,5.72,.68);
 for(const x of [-.446,1.186])for(const z of [-1.106,1.075])
   shadow(groundShadow,x,.018,z,.93,1.19,.76);
 const lastPhase=new Map();
 const waiting=new T.Group();waiting.name='Meadow families';
 const pebbles=rexOnly?null:hideRelief();
 function animal(name,height,marks,stride,begin=0,end=100,copy=false,extra=false){
   const source=sources[name];
   if(extra&&!source)return;
   const a=body(extra?waiting:scene,copy?duplicate(source):source,height,name);
   if(!rexOnly)lateLight(a.actor,pebbles);
   meadowBounds(a);
   const follow=typeof marks==='function'?marks(height,stride):steps(marks,height,stride);
   a.visit=(t,dt,dip=0,turn=0,roll=0,clock=t)=>{
     a.actor.visible=t>=begin&&t<=end;
     if(!a.actor.visible)return;
     a.travel(follow,t,dt,dip,turn,roll,clock);
   };
   a.lastPose=()=>{
     const ref=new T.Object3D();
     follow(ref,69.3);
     return {x:ref.position.x,z:ref.position.z,yaw:ref.rotation.y};
   };
   a.travel=(route,t,dt,dip,turn,roll,clock)=>{
     a.actor.visible=true;
     const motion=route(a.actor,t);
     a.gait(clock,motion,dip,turn,roll);
     if(motion.run)runningPose(a,motion);
     // Use the same swing end as footwork(). The right hind foot lands
     // at phase .75 + half, the left half a cycle later. Freeze the print
     // in the ground plane so the sound does not follow the lifted foot.
     const quad=!!a.bones.ForeLFoot;
     const half=motion.swingHalf??(quad?.204:.214);
     const beat=Math.floor(2*(motion.phase-half+.25));
     if(dt>0&&dt<.3&&motion.motion>.52&&lastPhase.has(a)&&beat>lastPhase.get(a)){
       const side=beat%2?'L':'R';
       const pad=a.bones['Hind'+side+'Foot']??a.bones[side+'Foot']??a.actor;
       const pos=pad.getWorldPosition(V());pos.y=.025;
       voices.push({sound:'step',pos,mass:height,gain:motion.run==='swift'?.38:1});
     }
     lastPhase.set(a,beat);
   };
   if(!extra)bodies.push(a);
   return a;
 }
 const giants=rexOnly?[]:[
   animal('patago',10,[[0,-66,-23,1.19],[14.6,-56.7,-21.9,1.58]],.26),
   animal('argentino',10,[[0,-47.4,-45,1.35],[30,-32.4,-42.4,1.47]],.251),
   animal('dread',10,[[0,16,-57,left],[39,-3,-57,left-.23]],.236)
 ];
 // The large flyer follows a descending arc. A shallow bank redirects
 // its momentum, followed by a shallow power stroke and climb to the ridge.
 const wing=rexOnly?null:pterosaur(scene,sources.quetzal);
 const underfoot=rexOnly?null:giantShade(scene,giants);
 if(wing)wing.actor.name='quetzal';
 const wingShadow=wing?.shade;
 function swoop(t){
   const u=t-16.95;
   wing.actor.visible=abs(u)<14.25;
   if(!wing.actor.visible)return;
   const x=-7.25*u+.44*sin(u*1.13),z=-9.81-1.74*u*u;
   const lift=3.1+.83*(u-.16)**2;
   wing.actor.position.set(x,0,z);
   wing.actor.rotation.y=atan2(-7.25+.497*cos(u*1.13),-3.48*u);
   const flap=.74*fade(u,-3.4,-2,-1.2,-.52)+.84*fade(u,.48,1.27,2.9,4.74);
   const cry=fade(t,15.74,15.99,16.51,16.98);
   wing.pose(t,{lift,gape:cry,bank:.44*cos(u*.86),flare:.42*smooth(u,-.61,1.6),beat:flap,look:.1});
   cue(voices,wing.bones.Skull,'sky',t-15.7,1,.39);
   cue(voices,wing.model,'wings',t-15.93,1,.63);
   wingShadow.visible=true;
   wingShadow.scale.set(10.3,3.15,1);
   wingShadow.material.opacity=.43/(1+.21*lift);
 }
 const moans=[[1.17,'patago',1,.86],[6.93,'delta',1,1.3],[10.96,'dread',1,1.5]];
 const runners=[];
 // Start on the far side of the western rise. Every row keeps its own
 // starting and resting marks, including after the last runner has left.
 for(let j=0;j<(rexOnly?0:economical?8:12);j++){
   const lane=j%4,row=Math.floor(j/4);
   const mid=21.86+row*1.27+lane*.49+.12*cos(j*2.19);
   const large=lane%2===0;
   const h=large?1.73+.12*cos(j):1.19+.125*sin(j);
   const z=-7.12-1.89*lane;
   const route=across(-86-row*5.37,73.5-row*5.78,
     x=>z+.29*sin(.146*x+lane)+.082*sin(x*.34+j),mid,large?6.38:5.46,'swift');
   runners.push(animal(large?'runner':'stripe',h,route,large?1.224:1.159,0,Infinity,true));
 }
 const amber=animal('amber',5.35,across(-103,43.7,familyLane(true),28.87,5.49,'heavy'),.826);
 const cobalt=animal('cobalt',5.28,across(-101,37.23,familyLane(false),31.49,5.48,'heavy'),.871);
 const speak=mouth(amber.model,lining,relief),roar=mouth(cobalt.model,lining,relief);
 speak(0);roar(0);
 const chicks=[
   animal('pepper',1.33,across(-115,21.7,familyLane(true,true),34.72,5.23,'chick'),.817),
   animal('cinnamon',1.51,across(-116,24.17,familyLane(false,true),35.63,5.09,'chick'),.816)
 ];
 const pass=(start,end,z,mid,speed)=>across(start,end,
   x=>z+(-4.08-z)*smooth(x,16.81,Math.min(27.5,start))+.17*sin(.16*x),mid,speed);
 const parade=rexOnly?[]:[
   animal('frill',3.79,pass(23.2,-48,-11.41,42.04,3.17),.415),
   animal('anky',2.61,pass(34.71,-36.3,-11.19,48.38,3.02),.423),
   animal('stego',4.23,pass(46.51,-24.1,-11.26,55.27,2.82),.371)
 ];
 const extra=(key,h,marks,reach,copy)=>animal(key,h,marks,reach,0,Infinity,copy,true);
 const gather=rexOnly?null:circle(animal,voices,parade,extra);
 if(gather)scene.add(waiting);
 let safari;
 function vehicle(mode,auto){
   waiting.visible=!mode;
   for(const actor of waiting.children)actor.visible=!mode;
   if(mode&&!safari)safari=range(scene,{time,bodies,wing,speak,roar,light,voices,groundShadow,load,underfoot});
   lastPhase.clear();prior=-1;
   if(mode)drift(0);
   return safari?.set(mode,auto);
 }
 const camera=V();
 let prior=-1,lastIdle=0;
 function tick(t,dt,{aspect,renderer,car,xr,reduced},idle=0){
   time.value=t+idle;voices.length=0;
   const change=t-prior;
   const endChange=idle>0?Math.max(0,idle-lastIdle):0;lastIdle=idle;
   if(change<0||change>.46)lastPhase.clear();
   const road=smooth(t,-.44,14.85);
   const final=smooth(t,54,61.96);
   const x=-61.87*(1-road);
   // Park above the clearing and step out on the open side. The camera
   // stays level and the Jeep remains where it stopped, visible behind us.
   const z=meadowRoad(x);
   const angle=atan2(meadowRoad(x+.05)-meadowRoad(x-.05),.1);
   const path=smooth(t,14.05,22.12);
   const eye=1.91+.13*fade(t,14.1,15,15.39,16.48)-.21*smooth(t,15.28,16.51);
   const y=eye-.34*final-.485*fade(t,25.4,27.1,31.45,33.5)+.21*fade(t,20.3,21.7,24.6,25.4);
   const narrow=clamp((.75-aspect)/.29);
   camera.set(x,y,z*(1-path)+.71*narrow*final);
   car.position.set(x-.43*sin(angle),0,z+.43*cos(angle));
   car.rotation.set(0,-PI/2-angle,0);
   car.visible=true;
   groundShadow.position.copy(car.position);groundShadow.rotation.copy(car.rotation);
   light(camera,xr,renderer);
   for(const [j,a] of giants.entries()){
     const browse=sin((t+idle)*.38-j);
     const look=[.16,-.29,.19][j]*cos(t*.22);
     const [at,clip,rate,gain]=moans[j];
     const end=at+(clip==='delta'?3.35:4.46);
     const swell=fade(t,at-.31,at+.68,end-1.27,end);
     a.visit(t,change,browse*.24-.08-swell*.121,look,.09*cos(t*.7+j),t+idle);
     cue(voices,a.bones.Skull,clip,t-at,rate,gain);
     if(j===1)cue(voices,a.bones.Skull,'patago',t-49.18,.88,.8);
     if(j===2)cue(voices,a.bones.Skull,'dread',t-38.16,.93,.8);
   }
   underfoot?.(!renderer.shadowMap.enabled,camera);
   if(wing)swoop(t);
   for(const [j,a] of runners.entries()){
     a.visit(t,change,.168+.079*sin(2*t+j),.072*sin(j+3*t));
   }
   // Short contact calls weave between the light footfalls.
   if(!rexOnly)for(const [n,at,rate] of [[0,20.91,.81],[1,21.68,1.17],[4,22.54,1.04],[6,23.14,.79],[3,23.43,1.14],[7,24.62,1]]){
     const a=runners[n];
     const cry=cue(voices,a.bones.Skull,n%2?'flock':'trill',t-at,rate,.86);
     a.tilt('Skull',-.139*sin(PI*cry));
   }
   const search=smooth(t,34.32,38.26);
   const call=fade(t,26.7,27.36,28,28.86);
   const answer=fade(t,29,29.9,31.53,32.8);
   amber.visit(t,change,-.023-.131*search+.031*sin(t*2.3)-.255*call,-.29*search-.13*call,.048*sin(t*2.42));
   cobalt.visit(t,change,.009-.135*search+.035*cos(t*2.08)-.665*answer,-.288*answer-.143*search,.057*sin(t*2.39));
   cobalt.tilt('Skull',-.033*answer,-.042*answer,.044*answer);
   speak(call*.962);
   roar(answer*(.941+.042*sin(15.7*t)));
   cue(voices,amber.bones.Skull,'amber',t-26.6,1,1.14);
   cue(voices,cobalt.bones.Skull,'cobalt',t-28.84,1,1.22);
   for(const [k,c] of chicks.entries()){
     c.visit(t,change,.061+.094*sin(t*3.3+k),k?-.16:.11);
     cue(voices,c.bones.Skull,k?'cinnamon':'pepper',t-33.39-k*1.07,1,1.73);
     cue(voices,c.bones.Skull,k?'cinnamon':'pepper',t-35.78-k*1.06,1.11,1.63);
   }
   if(!idle)for(const [j,a] of parade.entries()){
     const at=[40.76,47.22,54.23][j];
     const lift=fade(t,at-.15,at+.37,at+.77,at+1.45);
     a.visit(t,change,.094*sin(1.5*t+j)-.15*lift,.165*sin(1.31*t+j),.035*cos(.9*t+j));
     cue(voices,a.bones.Skull,['frill','rumble','stego'][j],t-at,1,.44);
   }
   gather?.(t,change,idle,endChange);
   light.brush?.(gather?.leaders);
   if(gather&&t>=65.42&&prior<65.42&&change<.5)voices.push({sound:'farewell',pos:scene.getObjectByName('stegokid').position.clone()});
   drift(t);
   prior=t;
   const [when,id,title,hint]=frameAt(t);
   const glide=fade(t,13.7,16.14,17.68,19.6);
   const run=fade(t,25.4,27.7,31.29,33.03);
   const young=fade(t,31.45,33.63,36.49,39.77);
   const paradeShot=fade(t,38.3,40.1,51.4,54.2);
   const first=fade(t,-3,-2,4.8,9.6);
   const wide=clamp(1-(aspect-.56)/1.11);
   let pitch=.117*first+.063*fade(t,6,7.42,11.8,14.4)+.198*glide
     +.042*run-.098*fade(t,18.1,19.2,25.4,27)-.034*young-.043*paradeShot-.082*final;
   const [a,b]=chicks.map(c=>c.actor.position);
   const pan=atan2(-a.x-b.x,-a.z-b.z);
   let yaw=-.008-.23*first+.053*(1-smooth(t,0,4.84))+.24*glide*Math.tanh((t-17)*1.82)
     -.273*run*Math.tanh((t-29.43)*.54)-.21*wide*fade(t,4.1,5.85,6.19,8.21)
     +young*clamp(.84+.16*wide)*Math.max(-.47,Math.min(.47,pan));
   let fov=48+3.2*(1-smooth(t,0,3.54))+4*glide-6*fade(t,5,10,13,14.7)-12*run-24*young-9*fade(t,6.1,8.6,13.4,14.8)
     +wide*(27-15*young)+(-4+14*wide+13*narrow)*final;
   if(rexOnly&&!xr&&!reduced){
     // A phone held upright sees only a fraction of the crossing. Follow
     // each adult through its call, then widen to pick up both youngsters.
     const portrait=1-smooth(aspect,.56,1.38);
     const bearing=({actor:{position:p}})=>atan2(-p.x-1.3,-p.z);
     const parents=T.MathUtils.lerp(bearing(amber),bearing(cobalt),smooth(t,27.48,29.65));
     const focus=T.MathUtils.lerp(parents,pan,smooth(t,30.97,32.68));
     yaw+=portrait*(focus-yaw);
     fov+=portrait*(5+16*fade(t,27.22,28.46,29.06,30.12)+26*fade(t,30.83,31.88,32.06,33.22));
   }
   const family=familyAt(idle);
   const returning=family&&idle<curtain;
   if(returning&&!xr&&!reduced){
     // Pan on the long route between families only on a screen.
     // Stay on the visitor's own heading in an immersive session.
     const az=p=>p?Math.atan2(-p.x,-p.z):0;
     const prev=familyAt(family.begin-.01),from=az(prev),to=az(family);
     const arc=atan2(sin(to-from),cos(to-from));
     const u=smooth(idle,family.begin,family.at-1.18);
     const lift=smooth(idle,4,11)-smooth(idle,curtain-7,curtain);
     const shot=from+arc*u;
     yaw=T.MathUtils.lerp(yaw,shot,lift);
     const reveal=(family.giant?u:prev?.giant?1-u:0);
     pitch=T.MathUtils.lerp(pitch,.05+.241*reveal,lift);
     fov=T.MathUtils.lerp(fov,54+14*reveal+27*wide,lift);
   }
   const fin=smooth(t,66.72,68.98)*(1-smooth(idle,4,6)+smooth(idle,curtain,curtain+2));
   return {id:returning?family.id:id,title:returning?'Home time':title,hint,voices,position:camera,pitch,yaw,fov,
     family:returning?family.kid:null,scoreTime:t,drive:1.81*road*(1-road),fin};
 }
 await ready(scene);
 if(rexOnly){
   const start=chapters.indexOf('amber');
   return {scene,tick,chapters:chapters.slice(start,start+2),cues:days.slice(start,start+2).map(d=>d[0]),
     duration:days[start+2][0],dispose:()=>disposeScene(scene)};
 }
 return {scene,tick,chapters,vehicle,roam:(dt,opts)=>safari.update(dt,opts),
   duration:69.3,cues:days.map(d=>d[0]),dispose(){safari?.dispose();disposeScene(scene)}};
}
const clamp=v=>Math.max(0,Math.min(1,v));
