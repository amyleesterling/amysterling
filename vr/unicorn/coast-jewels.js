// Pearl lacquer, silk dyes and hand-turned wood shared by the four
// seaside workshops. Each site is laid out in the visitor's axes.
import * as T from 'three';
import {V,group,TAU} from '../cretaceous/field.js';
import {coastSites,sand} from './coast-plan.js?v=tide55';
export {V,group,TAU};
export {Bed} from './hollow-botany.js?v=honey43';
export const {sin,cos,max,min,pow,PI,sqrt,abs,atan2,hypot}=Math;
export const {smoothstep:s,lerp,clamp}=T.MathUtils;
export const C=x=>new T.Color(x);
export const gold=C(0xfeae48),butter=C(0xffecad),cream=C(0xfff3de),cherry=C(0xd62760);
export const lagoon=C(0x148992),aqua=C(0x5ce1d6),navy=C(0x155470),coral=C(0xff6278);
export const amber=C(0xe98624),sandstone=C(0xe1b782),ochre=C(0xae6e49),mahogany=C(0x73382d);
export function polishes(){
 const basic={vertexColors:true,side:T.DoubleSide};
 return {
   shell:new T.MeshPhysicalMaterial({...basic,roughness:.294,iridescence:.48,iridescenceIOR:1.391,
     clearcoat:.46,clearcoatRoughness:.212,iridescenceThicknessRange:[241,442]}),
   silk:new T.MeshStandardMaterial({...basic,roughness:.496,metalness:.045}),
   wood:new T.MeshStandardMaterial({...basic,roughness:.638}),
   gold:new T.MeshStandardMaterial({...basic,roughness:.291,metalness:.393})
 };
}
export function stop(parent,id,d,x=0,y=0){
 const {aim,entry:[a,b]}=coastSites.find(v=>v.id===id);
 const yaw=atan2(a-aim[0],b-aim[1]);
 const center=V(x,0,-d).applyAxisAngle(V(0,1,0),yaw).add(V(a,0,b));
 const root=group(parent,center.x,sand(center.x,center.z)+y,center.z);
 root.name=id+' play area';root.rotation.y=yaw;
 const delta=V();
 const local=eye=>delta.copy(eye).sub(root.position).applyAxisAngle(up,-yaw);
 function blocks(x,z,r,hx,hz,offset=0){
   const a=x-root.position.x,b=z-root.position.z;
   const i=max(0,abs(a*cos(yaw)-b*sin(yaw))-hx),j=max(0,abs(a*sin(yaw)+b*cos(yaw)-offset)-hz);
   return i*i+j*j<r*r;
 }
 const near=eye=>root.visible=eye.distanceToSquared(root.position)<35*35;
 const yAt=(u,v)=>sand(root.position.x+u*cos(yaw)+v*sin(yaw),root.position.z-u*sin(yaw)+v*cos(yaw))-root.position.y;
 return {root,local,blocks,near,yAt};
}
const up=V(0,1,0);
export const score=(root,text,hz=392,notes=[1,1.25,1.5])=>({game:true,text,hz,notes,at:root.localToWorld(V(0,.55,0))});
export function disk(b,x,y,z,rx,rz,h,c,d,n=40){
 b.sheet(n,4,(u,v)=>{
   const r=v===0||v===1?.001:v===.5?1.013:1;
   const a=u*TAU;
   return [V(x+r*rx*sin(a),y+(v<.5?0:v>.5?h:.5*h),z+r*rz*cos(a)),c.clone().lerp(d,s(v,.19,.74))];
 },true,true);
}
export function inlay(b,x,y,z,rx,rz,r,c,d,n=48){
 b.tube(t=>V(x+rx*sin(TAU*t),y,z+rz*cos(TAU*t)),r,c,d,7,n);
}
// A scallop valve curving up from the hinge. Its inner shell follows
// the same mould, with narrow peach-coloured rings along the growing edge.
export function valve(b,k,color,low,width=1){
 const inside=C(0xffe8e7),blush=color.clone().lerp(cream,.683);
 const n=low?47:84;
 const vein=u=>.5+.5*cos(12*TAU*u);
 const p=(u,v,nacre)=>{
   const a=(u-.5)*2.674,groove=vein(u);
   const q=cos(a*.88);
   const r=(.008+.464*v)*(.734+.242*q+.056*groove**.636);
   const bow=.183*pow(max(0,sin(v*PI)),.786)*pow(max(0,cos((u-.5)*PI)),.573);
   const y=.011+.0047*sin(v*PI*13)+bow*(.926+.126*groove)-nacre*(.011+.019*bow);
   return V(width*sin(a)*r,k*y,width*(cos(a)*r-.216));
 };
 for(const j of [0,1]){
   b.sheet(n,low?13:25,(u,v)=>{
     const surface=color.clone().lerp(cream,.072+.433*vein(u)+.108*sin(v*27+2*cos(TAU*u)));
     if(j)surface.copy(blush).lerp(inside,.349+.532*v+.091*cos(TAU*u*8));
     return [p(u,v,j),surface];
   },false,k===1?!j:!!j);
 }
 b.tube(t=>p(t,1,.5),.0092,cream,butter,7,n);
 for(const edge of [0,1])b.tube(t=>p(edge,t,.5),.0077,blush,cream,7,18);
}
