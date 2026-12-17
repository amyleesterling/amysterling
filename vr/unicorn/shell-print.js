// Shells grip the surface under the pointer, even on the back of
// a tower. Each decoration is kept in the local coordinates of the keep.
import * as T from 'three';
import {Bed,V,C,group,TAU,PI,sin,cos,max,s,gold,cream,aqua,coral,butter,lagoon,cherry} from './coast-jewels.js?v=tide55';

function starfish(b){
 const under=C(0xcf203f),sun=C(0xff9660);
 const at=(u,v,w=0)=>{
   const a=TAU*u,t=.5+.5*cos(a*5);
   const r=v*(.052+.077*t**3.58);
   return V(r*sin(a),r*cos(a),.01+(.028+.014*t)*(1-v**2)+w);
 };
 b.sheet(70,8,(u,v)=>[at(u,v),sun.clone().lerp(under,v**1.5)],true);
 b.sheet(70,1,(u,v)=>[at(u,v,-.013*v),under],true,true);
 for(let j=0;j<5;j++)for(let i=1;i<=3;i++){
   const r=.0095-.0013*i;
   b.ellipse(at(j/5,i*.236),V(r,r,r),butter,6,4);
 }
 b.ellipse(at(0,0),V(.019,.019,.011),cream);
}
function scallop(b){
 const blue=C(0x4668c8);
 function at(u,v){
   const a=(u-.5)*2.38,r=(.019+.167*v)*(.889+.103*cos(a*2)+.03*cos(u*TAU*9));
   return V(sin(a)*r,-.089+cos(a)*r,.002+.046*sin(PI*v)*(.834+.126*cos(u*TAU*9))+.013*sin(v*PI*.5));
 }
 b.sheet(54,15,(u,v)=>[at(u,v),blue.clone().lerp(aqua,s(v,.025,.54)).lerp(cream,s(v,.52,.927))
   .multiplyScalar(.83+.109*sin(v*TAU*14)+.11*cos(u*9*TAU))]);
 for(let i=0;i<=9;i++)b.tube(v=>at(i/9,v),.0037,lagoon,cream,5,9);
 b.ellipse(at(.5,.035),V(.031,.021,.016),gold);
}
function cluster(b){
 for(const [x,y,r,h] of [[0,.024,.068,0],[-.057,-.052,.041,1],[.047,-.04,.045,2]]){
   b.ellipse(V(x,y,r*.449),V(r,r,r),(_,v)=>[C(0xcf89be),coral,lagoon][h].clone().lerp(cream,s(v,.012,.622)),15,10);
   b.tube(t=>V(x+r*cos(t*TAU),y+r*sin(t*TAU),.009),.009,gold,butter,5,19);
 }
}
export function pressings(root,mat){
 const capacity=32,pose=new T.Object3D(),out=V(0,0,1);
 const stamp=[scallop,starfish,cluster].map((make,i)=>{
   const b=new Bed();make(b);
   const m=new T.InstancedMesh(b.geometry(),mat.shell,capacity);
   m.name=['Scallop prints','Starfish prints','Pearl prints'][i];
   m.count=0;m.frustumCulled=false;root.add(m);return m;
 });
 let total=0;
 const queue=[];
 function clear(){
   for(const mesh of stamp)mesh.count=0;
   total=0;queue.length=0;
 }
 function place(i,p,n,size=1){
   const m=stamp[i];
   if(queue.length===capacity){
     const old=stamp[queue.shift()];
     old.instanceMatrix.array.copyWithin(0,16,old.count*16);
     old.count--;old.instanceMatrix.needsUpdate=true;
   }
   pose.position.copy(p).addScaledVector(n,.002);
   pose.quaternion.setFromUnitVectors(out,n);
   pose.rotateZ(.263*sin(8.24*total));
   pose.scale.setScalar(size);pose.updateMatrix();
   m.setMatrixAt(m.count++,pose.matrix);m.instanceMatrix.needsUpdate=true;
   queue.push(i);total++;
 }
 function dress(i){
   for(const sign of [-1,1]){
     place(i,V(sign*1.013,.746,.467),out);
     place(i,V(sign*.622,.672,.541),out,.724);
     place(i,V(sign*1.163,.952,.384),V(sign*.394,0,.919).normalize(),.74);
   }
 }
 return {clear,place,dress};
}
export function pennant(root,mat){
 const flagpole=new Bed(),hub=group(root,0,0,-.26);
 flagpole.tube(t=>V(0,2.026+1.568*t,0),.018,gold,butter,10,6);
 flagpole.ellipse(V(0,3.6,0),V(.046,.061,.046),butter);
 flagpole.build(hub,'Pennant pole',mat.gold);
 const cloths=[[cherry,coral],[lagoon,aqua],[C(0x6920b8),C(0xf088e6)]].map(([dark,light],i)=>{
   const b=new Bed();
   // All the appliqué and piping share a rippling vertex displacement.
   const p=(u,v)=>V(.015+.749*u-.177*s(u,.746,1)*(1-Math.abs(v-.5)*2),3.533-.402*v+.06*u*(v-.48),.001);
   b.sheet(31,13,(u,v)=>[p(u,v),dark.clone().lerp(light,.29*v+.536*u)]);
   for(const v of [.04,.96])b.tube(u=>p(u,v),.012,gold,butter,6,26);
   for(const k of [-1,1]){
     const design=t=>{
       const a=TAU*t,r=.085+.047*cos(5*a);
       if(i===0)return V(.293+.119*sin(a)**3,3.355+.009*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),k*.013);
       if(i===1)return V(.29+.132*cos(a),3.34+.122*sin(a),k*.013);
       return V(.284+sin(a)*r,3.34+cos(a)*r,k*.013);
     };
     b.sheet(55,3,(u,v)=>[V(.29,3.336,k*.013).lerp(design(u),v),i===1?aqua:cream],true);
     b.tube(design,.0115,butter,gold,7,54);
     if(i===1)b.tube(t=>V(.29+.09*t*cos(12.56*t),3.34+.09*t*sin(12.56*t),k*.029),.012,cream,butter,6,48);
   }
   const node=b.build(hub,['Strawberry heart','Sea curl','Evening star'][i],mat.silk);
   const a=node.geometry.attributes.position,rest=a.array.slice();
   a.setUsage(T.DynamicDrawUsage);
   return (visible,t)=>{
     node.visible=visible;
     if(!visible)return;
     for(let i=0;i<a.count;i++){
       const x=rest[i*3];
       a.setZ(i,rest[i*3+2]+.124*x*sin(11*x-3.9*t));
       a.setY(i,rest[i*3+1]+x*(.078*sin(7*x-2.27*t)-.052));
     }
     a.needsUpdate=true;
   };
 });
 return (i,t,lift)=>{
   hub.position.y=-.342*(1-lift);
   for(let j=0;j<3;j++)cloths[j](i===j,t);
 };
}
