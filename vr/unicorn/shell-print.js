// Two-sided embroidery and gold piping move with the wind-blown silk.
import * as T from 'three';
import {Jeweller,foil,gilt,lustre} from './goldsmith.js?v=harp59';
import {Bed,V,C,group,TAU,sin,cos,s,gold,cream,aqua,coral,butter,lagoon,cherry} from './coast-jewels.js?v=tide55';

export function pennant(root,mat){
 const flagpole=new Jeweller(),hub=group(root,0,0,-.26);
 const sail=group(hub);
 flagpole.tube(t=>V(0,2.026+1.568*t,0),.018,gold,butter,10,6);
 flagpole.pearl(V(0,3.612,0),V(.053,.059,.053),aqua,16,11);
 for(let i=0;i<5;i++){
   const a=i*TAU/5;
   flagpole.wire(t=>{
     const d=.052*sin(t*3.14159)**.69;
     return V(d*sin(a),3.543+.134*t,d*cos(a));
   },.007,gilt,12,5);
 }
 for(const y of [3.132,3.512,3.559,3.68])flagpole.ellipse(V(0,y),V(.032,.019,.032),foil,12,7);
 flagpole.build(hub,'Pennant pole',lustre());
 const cloths=[[cherry,coral],[lagoon,aqua],[C(0x6920b8),C(0xf088e6)]].map(([dark,light],i)=>{
   const b=new Bed();
   // All the appliqué and piping share a rippling vertex displacement.
   const p=(u,v)=>V(.015+.749*u-.177*s(u,.746,1)*(1-Math.abs(v-.5)*2),3.533-.402*v+.06*u*(v-.48),.001);
   b.sheet(43,22,(u,v)=>[p(u,v),dark.clone().lerp(light,.29*v+.551*u)
     .multiplyScalar(.872+.123*cos(16*u+2*v)+.067*sin(27*u-4*v))]);
   for(const v of [.036,.964]){
     b.tube(u=>p(u,v),.011,gold,butter,7,40);
     for(let j=1;j<=17;j++){
       const stitch=p(j/19,v>.5?.906:.094);
       b.ellipse(stitch,V(.007,.007,.007),butter,6,4);
     }
   }
   for(const q of [0,1]){
     b.tube(t=>p(1,(t+q)*.5),.008,gold,butter,6,14);
     const tip=p(1,q);
     b.ellipse(tip,V(.016,.016,.016),cream);
   }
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
   const node=b.build(sail,['Strawberry heart','Sea curl','Evening star'][i],mat.silk);
   const a=node.geometry.attributes.position,rest=a.array.slice();
   const norm=node.geometry.attributes.normal,original=norm.array.slice();
   a.setUsage(T.DynamicDrawUsage);norm.setUsage(T.DynamicDrawUsage);
   return (visible,t)=>{
     node.visible=visible;
     if(!visible)return;
     for(let i=0;i<a.count;i++){
       const x=rest[i*3];
       const u=11*x-3.9*t,v=7*x-2.27*t;
       a.setZ(i,rest[i*3+2]+.124*x*sin(u));
       a.setY(i,rest[i*3+1]+x*(.078*sin(v)-.052));
       const dz=.124*(sin(u)+11*x*cos(u)),dy=.078*(sin(v)+7*x*cos(v))-.052;
       const nx=original[3*i]-dy*original[3*i+1]-dz*original[3*i+2];
       const unit=1/(Math.hypot(nx,original[3*i+1],original[3*i+2])||1);
       norm.setXYZ(i,nx*unit,original[3*i+1]*unit,original[3*i+2]*unit);
     }
     a.needsUpdate=norm.needsUpdate=true;
   };
 });
 return (i,t,lift)=>{
   sail.scale.x=.205+.795*lift;
   sail.position.y=-.053*(1-lift);
   for(let j=0;j<3;j++)cloths[j](i===j,t);
 };
}
