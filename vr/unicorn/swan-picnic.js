// Little peas, not bread, for the five cygnets. Use the distance to
// each bill to finish the approach. Reflections inherit the actual pose.
import * as T from 'three';
import {V,C,TAU,group,add} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {s,lerp} from './upland-plan.js?v=swan13';
const {max,min,PI,sin,cos,hypot,atan2}=Math;
const ink=C(0x104b53),leaf=C(0x65b559),pollen=C(0xffb436),mint=C(0xf5ffe9);
const shades=[0xff6da4,0xffbd36,0x9062e6];
const start='Tap the lake to toss peas. Can you give all five babies a turn?';
const plane=new T.Plane(V(0,1,0),.13);

function lily(stand,low,color){
 const b=new Bed(),tint=C(color);
 for(let j=0;j<4;j++){
   const a=2.4*j-.61,r=j?.171:.351,x=j?.368*sin(a):0,z=j?.277*cos(a):0;
   b.sheet(low?17:33,low?4:7,(u,v)=>{
     const w=a+.106+(TAU-.221)*u,l=r*v*(1+.042*sin(13*w));
     const y=.012+.008*j+.026*v**5*(.68+.25*sin(9*w));
     return [V(x+l*sin(w),y,z+1.19*l*cos(w)),ink.clone().lerp(leaf,.309+.579*v)];
   });
 }
 for(let i=0;i<(low?15:24);i++){
   const a=i*2.4,f=i/(low?15:24);
   b.sheet(low?3:5,low?5:7,(u,v)=>{
     const h=.044+.081*sin(v*PI)+.19*(1-f)*v+.071*v**4;
     const z=(.094+.21*f)*v,w=(u-.5)*.176*sin(PI*v)**.74;
     const col=tint.clone().lerp(mint,.31*v+.44*(1-f));
     col.multiplyScalar(.61+.33*v+.133*sin(PI*u));
     return [V(z*sin(a)+w*cos(a),h+.034*(2*u-1)**2,z*cos(a)-w*sin(a)),col];
   });
 }
 b.ellipse(V(0,.184,0),V(.107,.074,.107),pollen,14,7);
 for(let i=0;i<19;i++)b.ellipse(V(.082*sin(i*2.4),.231+.018*cos(i*2.4),.082*cos(i*2.4)),V(.017,.031,.017),C(0xffe879),6,4);
 b.build(stand,'Floating lily',new T.MeshStandardMaterial({roughness:.67,vertexColors:true,side:T.DoubleSide}));
}

export function swanPicnic(parent,low,water,call){
 const nursery=group(parent);
 const pads=shades.map((tint,i)=>{
   const pad=group(nursery,2+(1-i)*1.84,water,46.46+Math.abs(i-1)*.19);
   lily(pad,low,tint);return pad;
 });
 const peas=[];
 const pea=new T.SphereGeometry(.053,low?9:15,low?6:9);
 const green=new T.MeshStandardMaterial({color:0x95e337,roughness:.43,emissive:0x2d5006});
 for(let k=0;k<4;k++)peas.push(add(nursery,pea,green));
 const wave=add(nursery,new T.RingGeometry(.965,1,55),new T.MeshBasicMaterial({
   color:0xdafcff,transparent:true,depthWrite:false,side:T.DoubleSide}));
 wave.rotation.x=-PI/2;
 const table=V(),from=V();
 const meals=Array.from({length:5},(_,i)=>({home:V(2+(i-2)*1.402,water,50.319-.029*(i-2)**2),
   to:V(),start:-99,served:false}));
 let active=false,last=-99,count=0,hint=start,changed=-99,fade=0,level=0,pulse=-99;
 let show=-99,current=null,taken=false;
 function feed(target,t){
   if(t-last<4.27)return {game:true,text:'One moment. Watch that tiny beak!'};
   const order=meals.filter(m=>!m.served).sort((a,b)=>a.home.distanceTo(target)-b.home.distanceTo(target));
   if(!order.length)return;
   current=order[0];current.served=true;current.start=last=t;taken=false;
   count++;
   current.to.copy(target);table.copy(target);
   hint=count===5?'One last little beak! Then watch the grown-ups.':
     count===1?'The first one is swimming over. Look at the ripples!':count+' of 5 babies have had a turn. Pick a new spot on the lake.';
   return {at:target.clone(),hz:440+[0,0,55,110,219,440][count],notes:[1,1.25,1.5],game:true,text:hint};
 }
 const choosing=()=>count===5&&taken;
 function choose(i,t){
   if(i<0||i>2)return;
   if(!choosing())return feed(pads[i].position.clone().add(V(0,.024,.62)),t);
   if(i===2){
     hint=start;count=0;taken=false;
     for(const m of meals)m.served=false;
   }else if(i===1){
     pulse=t;hint='Five fluffy pairs of wings. Here comes a wave!';
   }else{show=t;hint='Two snowy necks make a heart. Look between the lilies!';call(t)}
   return {at:V(2,.17,48),game:true,text:hint,hz:523,notes:i===1?[1,1.125,1.25,1.5,2]:[2,1.667,1.5,1]};
 }
 function touch(ray,t){
   if(!nursery.visible)return;
   for(const [i,pad] of pads.entries()){
     const p=pad.position.clone().add(V(0,.11,0));
     if(ray.ray.distanceSqToPoint(p)<.378**2&&ray.ray.origin.distanceTo(p)<11)return choose(i,t);
   }
   if(!active||choosing())return;
   const p=ray.ray.intersectPlane(plane,V());
   if(!p||p.z<46.01||p.z>48.94||Math.abs(p.x-2)>3.12)return;
   p.y=water+.024;
   return feed(p,t);
 }
 function tick(t,eye){
   level=lerp(fade,Number(active),s(t-changed,0,2.032));
   from.copy(eye);
   const age=t-last;
   for(const [i,p] of pads.entries()){
     const scale=1+.078*sin(2.76*t+i)+.124*level;
     p.rotation.set(.04*sin(3*t+i),.1*sin(i+1.63*t),.04*cos(1.328*t+i));
     p.scale.setScalar(scale);
   }
   for(const [j,bean] of peas.entries()){
     bean.visible=age<2.64+.047*j&&age>=.045*j;
     if(!bean.visible)continue;
     const u=s(age-.045*j,0,.743);
     // A shallow arc from below the player's natural line of sight.
     bean.position.copy(from).lerp(table,.39+.61*u);
     bean.position.y+=-.613*(1-u)+.759*sin(PI*u);
     const size=1-s(age,2.389+.053*j,2.601+.054*j);
     bean.position.x+=.067*cos(j*2.4)*size;bean.position.z+=.061*sin(j*2.4)*size;
     bean.scale.setScalar(.838*size+.028);
   }
   const ripple=s(age,.672,1.966);
   wave.visible=ripple>.001&&ripple<1;
   wave.scale.setScalar(.083+.578*ripple);wave.material.opacity=.63*sin(PI*ripple);
   wave.position.copy(table);wave.position.y=water+.018;
   if(!taken&&count&&age>=2.841){
     taken=true;
     if(count===5){
       hint='All five! Mum and Dad have a thank-you for you.';
       show=t;call(t);
     }
   }
 }
 // Run after the regular swimming action and before the surface ripples.
 function approach(t,i,root,neck,head,wings){
   if(level<=0||i<2)return;
   const m=meals[i-2],a=t-m.start;
   const promenade=s(t-show,1.84,5.18)*(1-s(t-show,13.19,17.51));
   const q=level;
   if(q<.00001)return;
   const inReach=s(a,.023,2.369)*(1-s(a,2.853,5.29));
   const eating=s(a,1.916,2.486)*(1-s(a,2.672,3.079));
   const move=m.to.clone().sub(m.home);
   const bearing=atan2(-move.x,-move.z);
   const at=m.home.clone();
   at.z=lerp(at.z,47.84,promenade);at.x=lerp(at.x,2+(i-4)*1.19,promenade);
   const toward=move.normalize();
   const goal=m.to.clone().addScaledVector(toward,-.574);
   const bank=s(a,.014,1.762)*(1-s(a,3.382,5.143));
   at.z=lerp(at.z,goal.z,bank);
   at.x=lerp(at.x,goal.x,s(a,.357,2.431)*(1-s(a,2.812,4.927)));
   at.x+=.069*cos(1.133*t+i)*(1-inReach);
   at.z+=.071*sin(.912*t+i)*(1-inReach);
   at.y=water+.013*sin(i+t*2.292);
   root.position.lerp(at,q);
   root.rotation.y=lerp(root.rotation.y,PI+bearing*inReach,q);
   root.rotation.x=lerp(root.rotation.x,.026+.109*eating,q);
   for(const [k,b] of neck.entries()){
     b.rotation.x=lerp(b.rotation.x,eating*(k>0?.082:.046),q);
     b.rotation.z*=1-q*eating;
   }
   head.rotation.x=lerp(head.rotation.x,.213*eating,q);
   head.rotation.y*=1-q*inReach;head.rotation.z*=1-q*eating;
   if(eating>.001){
     const tip=head.localToWorld(V(0,-.164*1.66,.455*1.66));
     // Ease the last centimetres of the glide into the food.
     const adjust=m.to.clone().sub(tip);
     adjust.y*=eating**3;
     root.position.addScaledVector(adjust,eating*q);
   }
   const flap=t-pulse-.246*(i-2);
   const wave=s(flap,0,.181)*(1-s(flap,.864,1.371))*q;
   for(const [j,w] of wings.entries())w.rotation.z+=(j?1:-1)*wave*(.39+.28*sin(19*flap));
 }
 return {tick,approach,touch,gamePlay:{
   title:'Lily picnic',get prompt(){return hint},choose,
   get choices(){return choosing()?['Heart pose','Wing dance','More peas']:['Pink lily','Gold lily','Violet lily']},
   focus(on,t){changed=t;fade=level;active=on}
 }};
}
