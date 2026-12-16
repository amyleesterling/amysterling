// Shared modelling tools for the meadow’s animals. Rings are swept along
// an anatomical centreline and bound as they are drawn, so a neck cannot
// accidentally pull on a nearby feather or the other side of a face.
import * as T from 'three';
import {V,C,Garden,TAU} from '../cretaceous/field.js';
const {cos,sin,PI,min,max,floor}=Math;
export function between(a,b,u){return [a,b,Math.min(1,Math.max(0,u))]}
export class Creature {
 constructor(){
   this.surface=new Garden();
   this.ids=[];this.weights=[];this.joints=[];this.bind=[];
   this.bone('Body',0,V());
 }
 bone(name,parent,at){
   const bone=new T.Bone(),id=this.joints.length;
   bone.name=name;bone.position.copy(at);
   if(id){bone.position.sub(this.bind[parent]);this.joints[parent].add(bone)}
   this.joints.push(bone);this.bind.push(at);return id;
 }
 grid(x,y,draw,skin=0){
   this.surface.grid(x,y,(u,v)=>{
     const [p,c]=draw(u,v);
     const a=typeof skin==='function'?skin(u,v):skin;
     const [b,d,f]=Array.isArray(a)?a:[a,0,0];
     this.ids.push(b,d,0,0);this.weights.push(1-f,f,0,0);
     return [p,c.isColor?c:C(c)];
   });
 }
 // Each cross section is [centre y, centre z, lateral and dorsal radii].
 loft(x,section,color,skin=0,n=22,m=24){
   const route=new T.CatmullRomCurve3(section.map(([y,z])=>V(x,y,z)),false,'catmullrom',.45);
   const widths=new T.CatmullRomCurve3(section.map(([,,w,h])=>V(w,h,0)),false,'catmullrom',.36);
   let prev=-1,p,y,w;
   this.grid(n,m,(u,v)=>{
     if(prev!==v){
       prev=v;p=route.getPoint(v);w=widths.getPoint(v);
       y=route.getTangent(v).cross(V(1,0,0));
     }
     const a=u*TAU,pt=p.clone().addScaledVector(y,max(.0001,w.y)*cos(a));
     pt.x+=max(.0001,w.x)*sin(a);
     return [pt,typeof color==='function'?color(a,v,pt):color];
   },skin);
 }
 oval(at,r,color,skin,angles,n=14){
   const q=angles?new T.Quaternion().setFromEuler(new T.Euler(...angles)):null;
   this.grid(n,max(5,n>>1),(u,v)=>{
     const a=u*TAU,b=v*PI,p=V(r.x*sin(a)*sin(b),r.y*cos(a)*sin(b),-r.z*cos(b));
     if(q)p.applyQuaternion(q);
     p.add(at);
     return [p,typeof color==='function'?color(a,v,p):color];
   },skin);
 }
 make(){
   const tmp=this.surface.build(new T.Group()),g=tmp.geometry;
   tmp.material.dispose();
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.ids,4));
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.weights,4));
   const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.713});
   const mesh=new T.SkinnedMesh(g,material);
   mesh.add(this.joints[0]);mesh.bind(new T.Skeleton(this.joints));
   mesh.castShadow=true;mesh.receiveShadow=true;
   mesh.boundingSphere=new T.Sphere(V(0,1,0),3.6);
   return mesh;
 }
}
export function tether(t,ids){
 const n=ids.length-1,f=max(0,min(t*n,n)),i=min(n-1,floor(f));
 return between(ids[i],ids[i+1],f-i);
}
