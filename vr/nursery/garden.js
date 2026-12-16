// A continuous first-person walk to the pond. Pause for an observation,
// drag to look around or go to a named plant from a shared link.
import * as T from 'three';
import {V,C,halo,mix,smooth} from '../cretaceous/field.js';
import {daylight,ready,disposeScene,seed,economical} from './landscape.js?v=horizon1';
import {dragonfly,prepareDarner} from './darner.js';
import {trail,track} from './garden-trail.js?v=horizon1';
import {gardenEvents} from './garden-sounds.js?v=herb1';
import {pondGarden} from './garden-water.js?v=horizon1';

const {sin,cos,atan2,min,max,hypot}=Math;
// Time, chapter, name, discovery, distance, eye height, focus and lens.
const walk=[
 [0,'tree-ferns','Tree ferns','Follow the blue dragonfly. Can you find a frond curled like a snail?',0,1.52,[-1.06,2.231,-3.77],54],
 [9,'cycads','Cycads','Look for the orange cone between the stiff leaves.',5.03,1.31,[2.68,1.39,-8.4],49],
 [18,'conifers','Conifers','Follow the branches up. Can you spot a cone at the end of one?',10.58,1.49,[-1.43,2.09,-13.86],55],
 [28,'magnolias','Magnolia relatives','Find the pale flowers among the glossy leaves.',16.71,1.45,[.04,1.63,-20.3],51],
 [39,'horsetails','Horsetails','Count the dark rings on a stem by the boardwalk.',23.32,1.18,[-.23,.85,-26.64],47],
 [49,'water-lilies','Water lilies','Watch the dragonfly settle on a floating leaf.',29.51,1.2,[1.21,.03,-34.11],52],
 [61,'water-lilies','','',31.045,.67,[.912,-.094,-32.68],32]
];
const cues=walk.slice(0,-1).map(a=>a[0]);
function frame(t){
 const k=max(0,cues.findLastIndex(c=>t>=c));
 const [at,id,title,hint,d,h,target,lens]=walk[k];
 const [end,,,,next,height,look,fov]=walk[k+1];
 const u=(t-at)/(end-at);
 const pond=k===walk.length-2;
 const ease=pond?smooth(u):.16*smooth(u,0,.59)+.84*smooth(u,.34,1);
 const focus=pond?smooth(u):smooth(u,.35,.96);
 const distance=mix(d,next,ease);
 const eye=V(track(distance),mix(h,height,ease),-distance);
 const aim=V(...target).lerp(V(...look),focus).sub(eye);
 const yaw=atan2(-aim.x,-aim.z);
 const pitch=atan2(aim.y,hypot(aim.z,aim.x))+.14*smooth(t,18.41,21.36)*(1-smooth(t,21.36,24.27));
 return {eye,yaw,pitch,id,title,hint,fov:mix(lens,fov,focus)};
}

function flight(scene,time,rider){
 const fly=dragonfly(scene,3.03),scout=dragonfly(scene,1.32);
 // Lay out the flight once in the world, clear of the trail and
 // never behind the walker. Looking around won't turn the insects.
 const points=[];
 for(let j=0;j<=226;j++){
   const t=j/4,{eye,yaw,pitch}=frame(t);
   const side=.26*sin(1.66*t)+.081*cos(.73*t);
   const h=.156*cos(1.83*t)+.142*sin(t*1.15);
   const distance=1.98+.46*sin(t*.75)+.39*cos(t*1.12);
   const p=V(side,h,-distance).applyEuler(new T.Euler(pitch,yaw,0,'YXZ')).add(eye);
   p.y=max(.29,p.y);
   const u=smooth(t,53.7,56.5);
   p.lerp(V(.85,.16,-32.34),u);
   points.push(p);
 }
 const approach=points.length-1;
 points.push(V(.83,.132,-32.38),V(.807,.058,-32.41),V(.84,-.037,-32.42),V(.954,-.112,-32.42),V(.99,-.151,-32.423));
 const route=new T.CatmullRomCurve3(points);
 return {
   show(t){
     const u=min(1,t*4/(points.length-1)),clock=time.value;
     const perch=smooth(t,approach*.25+.65,(points.length-1)*.25);
     const air=1-perch;
     const p=route.getPoint(u),v=route.getTangent(u);
     const settling=1-smooth(t,55.8,57.5);
     p.x+=.026*sin(clock*4.1)*settling;
     p.y+=.029*sin(clock*3.76)*settling;
     // Follow the same wave as the first pad. Tilt the abdomen only
     // after all six legs have settled.
     p.y+=.01425*sin(clock*1.62+1.5-32.62*.8)*perch;
     const yaw=atan2(v.x*air+perch,v.z*air+perch*.43);
     fly(clock,p.x,p.y,p.z,yaw,perch,.26*sin(2.41*t));
     if(rider.z>-18){scout(clock,null);return}
     const theta=.845*clock;
     scout(clock,3.78+1.43*cos(theta),.45+.28*cos(theta*2.31),-34.87+2*sin(theta),-theta,0,.23);
   },
   clear(){scene.remove(fly.root,scout.root)}
 };
}
function pollen(scene,time){
 const n=economical?139:383,random=seed(17018),p=new Float32Array(3*n);
 for(let j=0;j<n;j++){
   p[j*3]=random()*15-7.5;p[j*3+1]=.35+random()*4.89;p[j*3+2]=3-random()*45;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(p,3));
 const m=new T.PointsMaterial({color:C('#fff4ac'),map:halo([[0,.94],[.27,.77],[.52,.21],[1,0]]),size:.044,depthWrite:false,transparent:true,opacity:.66});
 m.onBeforeCompile=s=>{
   s.uniforms.clock=time;
   s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     transformed+=vec3(.53*sin(position.z+clock*.36),.23*sin(2.*position.x+clock*.79),.38*sin(position.y+clock*.41));`);
 };
 scene.add(new T.Points(g,m));
}
export async function create({load}){
 const scene=new T.Scene(),time={value:0},position=V();
 const [cycad,magnolia,smallCycad,smallMagnolia,buttress,rock]=await Promise.all([
   economical?null:load('assets/cycad'),economical?null:load('assets/magnolia'),
   load('assets/mobile/cycad'),load('assets/mobile/magnolia'),load('assets/mobile/buttress'),
   load('assets/mobile/rock_moss_set_01'),prepareDarner()
 ]);
 const light=daylight(scene,true);
 trail(scene,time,{cycad,magnolia,smallCycad,smallMagnolia,buttress,rock});
 pondGarden(scene,time);
 const guide=flight(scene,time,position);
 pollen(scene,time);
 await ready(scene);
 const stops=walk.slice(0,-1);
 const chapters=stops.map(a=>a[1]),duration=walk.at(-1)[0];
 const sounds=gardenEvents();
 function tick(t,dt,{aspect,car,xr,renderer},idle=0){
   time.value=t+idle;
   const {eye,yaw,pitch,id,title,hint,fov}=frame(t);
   position.copy(eye);
   car.visible=false;light(position,xr,renderer);guide.show(t);
   return {id,title,hint,voices:sounds(time.value,-position.z),drive:0,position,pitch,yaw,eyeLevel:1.57,
     fov:fov+max(0,min(1,1.44-aspect))*min(23,fov*.42)};
 }
 return {scene,cues,chapters,duration,tick,dispose(){guide.clear();disposeScene(scene)}};
}
