import * as T from 'three';
import {residents,pointAt} from './herds.js?v=zoo1';
import {bearing,roadZ} from './route.js?v=atlas1';
import {floor} from './riverbed.js?v=atlas1';
import {standalone} from './quality.js?v=zoo1';
import {body,retire} from './wildlife.js?v=zoo1';
import {steps} from './steps.js?v=atlas1';

const {sin,cos,PI}=Math;

function glide(bird,id){
 const {actor,shade,model}=bird;
 const mixer=new T.AnimationMixer(model);
 const clip=bird.glide;
 if(clip)mixer.clipAction(clip).play();
 return age=>{
   const a=age*.59+1.7;
   const [x,z]=pointAt(id,2.54*cos(a),5.58+1.32*sin(a));
   const h=1.41+.35*sin(2*a+1.27)+.32*sin(.84*a);
   actor.position.set(x,h,z);
   actor.rotation.set(-.17*cos(2*a),Math.atan2(-2.54*sin(a),-1.32*cos(a))-bearing(id),.43+.17*cos(2*a),'YXZ');
   shade.position.y=.022-h;shade.material.opacity=.18;
   if(clip)mixer.setTime(age*.85);
 };
}
function grazing(who,id,[name,h,lateral,range,distance],j){
 const {actor,gait}=who;
 const side=lateral<0?1:-1;
 const big=h>3.5;
 const cautious=['amber','sorrel','dilo','spino'].includes(name);
 const from=pointAt(id,lateral-side*distance*.48,range+.38);
 const to=pointAt(id,lateral+side*distance*.52,range-.43);
 const yaw=Math.atan2(to[0]-from[0],to[1]-from[1]);
 const fast=distance/(.39*h)*1.2+1.43;
 const start=[0,...from,yaw,1.1+j*2.34],end=[start[4]+fast,...to,yaw-.19*side,6.81];
 const walk=steps([start,end],h,big?.274:.346);
 const feed=['frill','stego','maia','theri','deino','para','anky'].includes(name);
 const species=['sorrel','runner','stego','amber','frill','deino','theri','spino','brachiokid'].includes(name);
 const offset=1.76*id+4.62*j;
 return age=>{
   const state=walk(actor,age);
   state.ground=floor;
   const {x,z}=actor.position;
   actor.position.y=floor(x,z);
   const time=(age+offset)*(big?.74:1.22);
   const notice=T.MathUtils.smoothstep(cos(time*.877),.17,.95);
   const lower=T.MathUtils.smoothstep(sin(time*.48),0,.89);
   const pitch=(name==='brachio'?.085:feed?.26:cautious?.115:.188)*lower;
   const yaw=side*(-.3*notice+.135*sin(.84*time));
   gait(time,state,pitch-.03*notice,yaw,(species?.068:.125)*sin(time*1.37));
 };
}
// Additional residents use the distant meshes, including on desktop.
// Their lifecycle follows the clearing so a long drive never accumulates
// 18 sets of skeletons. They don't change any main character's clock.
export function neighbors(parent,load,id){
 const root=new T.Group(),actors=[],animations=[];
 root.name='Shared habitat';root.visible=false;parent.add(root);
 let closed=false,arrival=null;
 const entries=residents[id].slice(0,standalone?1:2);
 const ready=Promise.all(entries.map(async(entry,j)=>{
   const [name,h]=entry;
   const glb=await load('assets/mobile/'+name);
   const visitor=body(root,glb,h,name,name==='micro');
   if(closed){retire(root,[visitor]);return}
   actors.push(visitor);
   visitor.glide=glb.animations?.[0];
   animations.push(name==='micro'?glide(visitor,id):grazing(visitor,id,entry,j));
 }).map(p=>p.catch(error=>console.warn('Shared habitat',id,error))));
 return {root,ready,tick(t,eye,visible){
   root.visible=visible&&eye.x<100&&Math.abs(eye.z-roadZ(id))<36;
   if(!root.visible)return;
   arrival??=t;
   for(const act of animations)act(t-arrival);
 },dispose(){
   closed=true;retire(root,actors);actors.length=animations.length=0;
 }};
}
