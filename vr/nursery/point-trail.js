// Three paths share a single surveyed set of tide rocks. The adult walks
// over paired benches, the chicks hop one at a time, and the lower outside
// ledges are reserved for visitors. All distances are in coast-local metres.
import * as T from 'three';
import {V,texture,TAU} from '../cretaceous/field.js';
import {basalt} from './strand-rock.js?v=cove1';

const {sin,cos,PI,hypot,abs}=Math;
export const stride=2.14,heading=PI-.687;
const dx=sin(heading),dz=cos(heading),ox=8.76,oz=-1.27;
export function pointAt(s,n=0,h=0,out=V()){
 return out.set(ox+s*dx-n*dz,h,oz+s*dz+n*dx);
}
export function along(x,z){return (x-ox)*dx+(z-oz)*dz}
export function across(x,z){return -(x-ox)*dz+(z-oz)*dx}
export const shelves=[0,.004,.144,.23,.28,.417,.526,.45,.53,.61,.74,.74,.669,.628,.636,.714,.798,.798];
export const tops=[0,0,.052,.178,.313,.242,.365,.42,.293,.475,.61,.59,.481,.347,.484,.63,.654];
export const tipStone=tops.length-1;
export const pointEnd=(tipStone+.5)*stride;
export const chickLane=2.56;
export const perches=tops.map((h,i)=>{
 const s=(i-1.34)*stride+.112*sin(2*i);
 return pointAt(s,6.04+.25*cos(1.35*i),i<3?0:.72*h+.064);
});
// Curl around the tip onto an outer string of low, wave-washed rocks. The
// final footprint rests directly on sand, so a visitor can always walk off.
perches.push(pointAt(33.48,6.13,.61),pointAt(34.76,7.82,.655),pointAt(34.21,9.85,.593));
for(let i=1;i<=11;i++){
 const s=34.21-2.177*i;
 perches.push(pointAt(s,10.62+.49*sin(i*.84),i===11?0:.558-.041*i+.081*sin(i*1.19)));
}
export const lastStone=perches.length-1;
export const visitorPoint=k=>perches[k].clone();
// Settle looking toward the next track and the family, not the far cliff.
// Only used to frame desktop landings. XR keeps the guest's own heading.
export function visitorLook(index,first=false){
 const v=perches[index],here=along(v.x,v.z);
 if(index<=tipStone)return pointAt(first?here+4.05:Math.min(pointEnd,here+4.66),2.31,v.y+.79);
 if(index===lastStone)return V(10,.72,1);
 const next=visitorPoint(Math.min(lastStone,index+2));
 if(index>=tipStone+3)next.lerp(pointAt(here-3.5,1.39),.445);
 return next.setY(v.y+(index<=tipStone+2?.34:.62));
}
const hit=V(),testRay=new T.Ray(),toCoast=new T.Matrix4();
export function stepTarget(root,ray,current){
 // The heights vary with each platform. Intersect the actual tops rather
 // than projecting a ray through a stone onto the ocean floor.
 testRay.copy(ray).applyMatrix4(toCoast.copy(root.matrixWorld).invert());
 if(testRay.direction.y>=-.014)return;
 let near=Infinity,result;
 for(let i=0;i<perches.length;i++){
   if(i===current||abs(i-current)>3)continue;
   const p=perches[i],d=(p.y-testRay.origin.y)/testRay.direction.y;
   if(d<.15||d>near)continue;
   testRay.at(d,hit);
   if(hypot(hit.x-p.x,hit.z-p.z)>1.08)continue;
   near=d;result=p;
 }
 return result&&root.localToWorld(result.clone().add(V(0,.018,0)));
}
export function stepIndex(root,world){
 const p=root.worldToLocal(world.clone());
 return perches.findIndex(v=>hypot(p.x-v.x,p.z-v.z)<.14);
}

function stamp(){
 // A little golden track is legible on dark basalt as well as pale sand.
 return texture(192,192,ctx=>{
   ctx.translate(96,96);
   ctx.lineCap=ctx.lineJoin='round';
   ctx.strokeStyle='rgba(31,46,37,.68)';ctx.lineWidth=11;
   ctx.beginPath();ctx.arc(0,0,83,0,TAU);ctx.stroke();
   ctx.strokeStyle='#ffe8a6';ctx.lineWidth=4;ctx.stroke();
   ctx.translate(0,26);
   ctx.fillStyle='#ffd981';
   ctx.shadowColor='#252316';ctx.shadowBlur=6;
   ctx.beginPath();
   ctx.moveTo(-16,14);
   ctx.bezierCurveTo(-30,-5,-45,-29,-48,-57);
   ctx.quadraticCurveTo(-37,-57,-13,-29);
   ctx.quadraticCurveTo(-10,-66,0,-84);
   ctx.quadraticCurveTo(10,-66,13,-29);
   ctx.quadraticCurveTo(37,-57,48,-57);
   ctx.bezierCurveTo(45,-29,30,-5,16,14);
   ctx.quadraticCurveTo(0,31,-16,14);ctx.fill();
 });
}

// Distance to the waterline of each outcrop for foam and soft occlusion.
// One fixed, local field avoids a depth pass, reflections or per-eye copies.
function shoals(rows){
 const res=512,scale=res/48,data=new Uint8Array(res*res);
 for(const [x,z,a,b,top,,yaw,flat] of rows){
   const c=cos(yaw),s=sin(yaw),extent=1.6*Math.max(a,b)+1;
   const cx=x-4,cy=3-z;
   const factor=flat?1:.73+.23*Math.min(1,top);
   const from=Math.max(0,floorAt(cx-extent)),to=Math.min(res-1,ceilAt(cx+extent));
   for(let j=Math.max(0,floorAt(cy-extent));j<=Math.min(res-1,ceilAt(cy+extent));j++)
     for(let i=from;i<=to;i++){
       const X=(i+.5)/scale-cx,Z=cy-(j+.5)/scale;
       const u=abs(X*c-Z*s)/a,v=abs(X*s+Z*c)/b;
       const border=(Math.pow(u**2.78+v**2.78,1/2.78)-factor)*Math.min(a,b);
       const k=j*res+i;
       data[k]=Math.max(data[k],Math.min(255,207-190*border));
     }
 }
 function floorAt(x){return Math.floor(x*scale)}
 function ceilAt(x){return Math.ceil(x*scale)}
 const map=new T.DataTexture(data,res,res,T.RedFormat);
 map.magFilter=map.minFilter=T.LinearFilter;
 map.needsUpdate=true;
 return map;
}

export function stonePoint(g){
 const rows=[];
 function rock(s,n,a,b,h,rot=0,flat=true){
   const p=pointAt(s,n);
   rows.push([p.x,p.z,a,b,h,2.25,heading+rot,flat]);
 }
 for(let i=1;i<shelves.length-1;i++){
   // Offset the paired stones by half a step. The forward toe of the
   // left foot points slightly farther out than the heel of the right.
   rock((i-.5)*stride+.35,.85,1.05,1.025,shelves[i]);
   rock(i*stride-.065,-.785,1.085,1.039,shelves[i]);
   if(i>=2)rock(i*stride+.028,chickLane,.912+.046*sin(i),.923+.059*cos(i),tops[i],.112*sin(i));
   if(i>=3){
     const {x,z,y}=perches[i];
     rows.push([x,z,1.155,1.01,y,2.25,heading+.26*sin(i),true]);
   }
 }
 // A broad, level turning shelf. The walking lane and the two young
 // animals each keep their own height as they turn back toward the beach.
 rock(pointEnd+.61,-.32,2.31,2.17,shelves.at(-1));
 rock(pointEnd+.91,2.87,1.97,1.29,tops.at(-1),.31);
 for(let i=tipStone+1;i<lastStone;i++){
   const p=perches[i],next=perches[i+1];
   rows.push([p.x,p.z,1.144,1.046,p.y,2.25,Math.atan2(next.x-p.x,next.z-p.z)+.13*sin(i),true]);
 }
 for(let i=0;i<42;i++){
   const s=3.4+.793*i,side=-3.21-.53*sin(i*.52);
   rock(s,side-.34*cos(33*i),.93+.25*cos(i),.9+.22*sin(i*3.4),.16+.17*sin(i*.53)+.014*i,.56*sin(i),false);
   if(i%2===0)rock(s,4.2+.3*cos(i*.42),.32+.1*sin(i),.75+.15*sin(i*34),.023+.093*sin(i),.15*i,false);
   if(i>6&&s<32&&i%3!==2)rock(s+.6,7.95+.36*cos(3*i),.74,.81,.08+.16*cos(i*3.61),i*.38,false);
   if(i>13&&i%3!==1)rock(s,12.52+.38*sin(i*.56),1.09,.66,.063+.212*cos(i*2.5),i*.6,false);
 }
 rock(33.6,-4.89,1.8,1.42,2.24,.38,false);
 rock(31.95,-4.67,1.045,1.46,1.51,.26,false);
 rock(35.23,-3.77,1.36,1.66,1.24,-.53,false);
 rock(37.15,-3.64,1.34,1.37,.91,.22,false);
 basalt(g,rows,'The stepping stones',62519);
 const track=stamp(),geo=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 const marks=[-1,1].map(dir=>{
   const mat=new T.MeshBasicMaterial({map:track,depthWrite:false,transparent:true,toneMapped:false});
   const m=new T.Mesh(geo,mat);
   m.name=dir>0?'Next sun print':'Return sun print';m.visible=false;
   m.rotation.y=heading+(dir>0?PI:0);
   g.add(m);return {dir,m};
 });
 return {shoals:shoals(rows),tick(t,current){
   for(const {m,dir} of marks){
     const i=current+dir;
     m.visible=Number.isInteger(current)&&current>=0&&i>=0&&i<perches.length;
     if(!m.visible)continue;
     m.position.copy(perches[i]);m.position.y+=.019;
     const origin=perches[current],to=perches[i];
     m.rotation.y=Math.atan2(to.x-origin.x,to.z-origin.z)+PI;
     const front=dir>0;
     m.scale.setScalar(front?.91:.61);
     m.material.opacity=front?.9+.095*sin(3*t):.48;
   }
 }};
}
