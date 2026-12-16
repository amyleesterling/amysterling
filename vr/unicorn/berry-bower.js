import * as T from 'three';
import {V,C,TAU,Garden,group} from '../cretaceous/field.js';
import {Inlay} from './ornaments.js?v=opal5';
import {wicker,gingham,tiedBow} from './weavers.js?v=swan13';
import {bushes,basket,height} from './cloudberry-plan.js?v=canter14';
import {rng,s,lerp} from './upland-plan.js?v=swan13';
const {sin,cos,PI,hypot,max,abs}=Math;
const yellow=0xffa51b;
function hamper(base,low){
 const b=new Inlay(low);
 wicker(b,.82,.61,.58,12,32);
 gingham(b,.643,.826,.596);
 b.strand('wood',0xb3703d,.044,u=>V(-.821*cos(u*PI),.58+.858*sin(u*PI),0),32);
 for(const side of [-1,1]){
   b.strand('wood',0xedb96d,.014,u=>{
     const radius=.823+side*.039*cos(TAU*21*u);
     return V(-radius*cos(u*PI),.58+(radius+.037)*sin(u*PI),.047*side*sin(TAU*21*u));
   },112);
 }
 tiedBow(b,-.278,1.382,.031,.201,0xe0416c);
 b.bead('silk',0xf09689,0,.513,0,.735,.048,.498);
 return b.finish(base);
}
function spray(b,p,a,l,tone){
 const radial=V(sin(a),0,cos(a)),side=V(radial.z,0,-radial.x);
 const tip=C(tone),dark=C(0x0c482a);
 b.grid(4,7,(u,v)=>{
   const k=u*2-1,t=sin(v*PI),w=l*(.338+.081*sin(6*PI*v))*t**.73;
   const pt=p.clone().addScaledVector(radial,l*v).addScaledVector(side,k*w);
   pt.y+=l*(.174*t+(.41*sin(3*a+19*l)-.108)*v+.098*k*k*t-.071*abs(k)*sin(5*v*PI));
   const shade=.08+.82*v;
   const c=dark.clone().lerp(tip,shade);
   if(!k)c.lerp(C(0xd9e95b),.24);
   return [pt,c.multiplyScalar(1-.2*abs(k))];
 });
}
function flower(g,p,k){
 for(let j=0;j<5;j++){
   const a=TAU*j/5+.74*k;
   g.grid(3,4,(u,v)=>{
     const w=(u-.5)*.14*sin(PI*v)**.67,d=.128*v;
     return [p.clone().add(V(d*sin(a)+w*cos(a),.021*sin(PI*v)+.071*v*v,d*cos(a)-w*sin(a))),
      C(0xffb789).lerp(C(0xfffce8),s(v,.01,.74))];
   });
 }
 g.stem(p,p.clone().add(V(0,.043,0)),.041,.035,yellow,0xffdb53,8);
}
function goldenFruit(root,low){
 const b=new Inlay(low);
 // A cloudberry has a small number of unusually large, juicy drupelets.
 for(const [level,count,h,r,w] of [[0,8,0,.106,.059],[1,6,.074,.084,.061],[2,3,.141,.043,.055]]){
   for(let i=0;i<count;i++){
     const a=i*TAU/count+.53*level;
     b.bead('enamel',C(0xf97104).lerp(C(0xffdf42),.13+.21*level+.14*sin(i*14)),r*sin(a),h,r*cos(a),w,.068,w,null,low?7:9);
   }
 }
 for(let i=0;i<5;i++){
   const a=i*TAU/5;
   b.cloth('enamel',0x598a29,(u,v)=>{
     const w=(u-.5)*.146*sin(PI*v)**.741;
     return V(.218*v*sin(a)+w*cos(a),-.054+.119*v*v,.218*v*cos(a)-w*sin(a));
   },3,4);
 }
 b.rod('enamel',0x378536,V(0,-.113,0),V(0,-.024,0),.017);
 const mesh=b.finish(root).children[0];
 mesh.parent.removeFromParent();
 return mesh;
}
export function berryBower(parent,low){
 const root=group(parent),g=new Garden(),r=rng(7324),fruit=[];
 const x=basket[0],z=basket[1],target=V(x,height(x,z),z);
 const holder=group(root,x,target.y,z);
 holder.rotation.y=Math.atan2(-41-x,-24-z);
 const basketMesh=hamper(holder,low);
 for(const [i,[a,b]] of bushes.entries()){
   const p=V(a,height(a,b),b),h=r(1.02,1.48);
   const top=p.clone().add(V(.026,.174,0));
   g.stem(p,top,.075,.061,0x744025,0x926135,7);
   for(let j=0;j<25;j++){
     const az=j*2.4,d=.18+.87*abs(sin(az*1.19)),q=p.clone().add(V(d*sin(az),.012,d*cos(az)));
     const tip=q.clone().add(V(.056,.19+.26*sin(az)**2,.052));
     g.stem(q,tip,.015,.011,0x35533b,0x677e22);
     spray(g,tip,az-.561,.31,0x639422);spray(g,tip,az+.244,.413,0x688719);
     if(j%4===0)flower(g,tip,j);
   }
   const n=low?15:22;
   for(let j=0;j<n;j++){
     const angle=j*2.39996+.41*i;
     const d=.143+.849*Math.sqrt(j/n);
     const v=V(d*sin(angle),h*(1.44-.718*d*d)+r(-.22,.136),d*cos(angle));
     const tip=p.clone().add(v);
     const fork=top.clone().lerp(tip,.62);
     g.stem(top,fork,.026,.024,0x946231,0x56883b);
     g.stem(fork,tip,.029,.017,0x669331,0x69a221);
     spray(g,fork,angle+.23,.644,0x518729);
     spray(g,fork,angle-.39,.55,0x6f991f);
     for(let l=0;l<(low?3:5);l++){
       const az=angle+2.44*l;
       spray(g,tip,az,r(.257,.51),[0x86bc21,0x528824,0x668c44,0x9ed238][(l+j)%4]);
     }
     if(j%3===0&&i<7){
       const at=tip.clone().add(V(0,.113,0));
       fruit.push({at,end:at,size:r(.91,1.16),az:angle,launch:-99});
     }else if(j%2===1)flower(g,tip,j);
   }
 }
 g.build(root,true);
 const plant=goldenFruit(root,low),mesh=new T.InstancedMesh(plant.geometry,plant.material,fruit.length);
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
 root.add(mesh);let spots=0,all=-60;
 const tmp=new T.Object3D(),world=V();
 const loc=(i)=>{
   if(!i)return V(x,target.y+.654,z);
   i--;
   const row=i<8?0:i<12?1:2,j=i-(row===1?8:0),a=j*TAU/[8,4,1][row]+row*.71;
   const pos=V([.543,.241,0][row]*sin(a),.566+.168*row,[.353,.211,0][row]*cos(a));
   return pos.applyQuaternion(holder.quaternion).add(target);
 };
 function pick(f,t){
   f.launch=t;f.end=loc(spots++);all=t;
 }
 function play(t){
   if(!spots||t-all>10.22){
     spots=0;
   }
   const left=14-spots;
   for(let i=0;i<left;i++){
     const j=7*i%fruit.length;
     let k=j;
     while(t-fruit[k].launch<10.22)k=(k+1)%fruit.length;
     pick(fruit[k],t+i*.217);
   }
   return {at:target.clone().add(V(0,1.11,0)),hz:392,notes:[1,1.25,1.5,2,1.5,2]};
 }
 return {play,touch(ray,t){
   if(!root.visible)return;
   const hit=ray.intersectObject(mesh,false)[0];
   if(hit?.distance<15){
     const f=fruit[hit.instanceId];
     if(t-f.launch>10.22&&spots<14){
       pick(f,t);
       return {at:f.at,hz:330+16*spots,notes:[1,1.5]};
     }
   }
   if(ray.intersectObject(basketMesh,true)[0]?.distance<12)return play(t);
 },tick(t,eye){
   root.visible=hypot(eye.x+49,eye.z+26)<(low?33:53);
   if(!root.visible)return;
   if(t-all>10.22)spots=0;
   for(const [i,f]of fruit.entries()){
     const time=t-f.launch,reset=t-all;
     if(reset>10.22&&f.launch>=0){f.grown=all+10.22;f.launch=-90}
     const u=reset>10.22?0:s(time,0,1.29),arc=sin(PI*u);
     world.copy(f.at).lerp(f.end,u);
     world.y+=arc*(1.347+.38*cos(i))+.044*max(0,sin((time-1.29)*12))*(1-s(time,1.29,1.69))*u;
     world.x+=arc*.75*sin(i);world.z+=arc*.67*cos(i);
     const shrink=time<0||f.launch<0?1:1-s(reset,9.24,10.2);
     const grow=f.grown?s(t-f.grown,0,.71):1;
     tmp.position.copy(world);tmp.rotation.set(arc*.63,f.az+TAU*u,arc*.48);
     tmp.scale.setScalar(max(.001,lerp(f.size,1,u)*shrink*grow));
     tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);
   }
   mesh.instanceMatrix.needsUpdate=true;
 }};
}
