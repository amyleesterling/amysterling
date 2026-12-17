import * as T from 'three';
import {batch,texture,C} from '../cretaceous/field.js';
import {standalone} from './quality.js?v=zoo1';

// A local seed keeps the cover in place when a different zone loads.
export const seed=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);

// Fine curling new growth and mature arching fronds share one
// alpha-tested sheet. No transparency sorting across the meadow.
function blades(){
 const r=seed(283);
 const map=texture(384,256,c=>{
   c.lineCap='round';
   for(let n=0;n<80;n++){
     const x=87+r()*210,y=257,lean=(x-191)*.75+(r()-.5)*63;
     const length=(72+171*r())*(1-.5*Math.abs(lean)/125);
     const bend=length*(.4+.8*r()),v=Math.min(223,Math.floor(156+r()*68));
     const shade=c.createLinearGradient(0,260,0,30);
     shade.addColorStop(0,'#473d14');shade.addColorStop(.51,'rgb('+v+','+(v+20)+','+(v-54)+')');shade.addColorStop(1,'#fffddd');
     c.fillStyle=c.strokeStyle=shade;
     const pt=u=>[x+lean*u**1.7,y-length*u-.29*bend*Math.sin(Math.PI*u)];
     c.beginPath();c.moveTo(x,y);
     c.quadraticCurveTo(x+lean*.27,y-.48*length-.49*bend,...pt(1));
     c.quadraticCurveTo(x+lean*.27+5,y-.48*length-.49*bend,x+6,y);
     c.fill();
     if(n%3===0){
       for(let j=1;j<=13;j++){
         const u=.131+.061*j,[a,b]=pt(u);
         const w=16.7*Math.sin(u*3);
         c.lineWidth=3.4-1.6*u;
         for(const s of [-1,1]){
           c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+s*w,b-4,a+s*w+.091*lean,b-14);c.stroke();
         }
       }
     }
   }
 });
 map.anisotropy=2;
 return map;
}
export function sward(time,openings=''){
 const positions=[],uv=[],indices=[],normals=[];
 const sheets=standalone&&openings?2:3;
 for(let j=0;j<sheets;j++){
   const a=j*Math.PI/sheets,c=Math.cos(a),s=Math.sin(a);
   for(let i=0;i<=2;i++){
     const t=i*.5;
     for(const side of [-1,1]){
       const x=side*.84;
       positions.push(c*x-.19*s*t*t,t,s*x+.19*c*t*t);
       normals.push(-s*.2,.98,c*.2);uv.push((side+1)/2,t);
     }
     const k=positions.length/3-1;
     if(i)indices.push(k-3,k-2,k,k,k-1,k-3);
   }
 }
 const geo=new T.BufferGeometry();
 for(const [k,arr,n] of [['position',positions,3],['normal',normals,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(arr,n));
 geo.setIndex(indices);
 const material=new T.MeshLambertMaterial({map:blades(),alphaTest:.36,side:T.DoubleSide});
 if(openings)material.customProgramCacheKey=()=> 'meadow-fronds';
 material.onBeforeCompile=s=>{
   s.uniforms.sway=time;
   s.vertexShader='uniform float sway;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 seed=instanceMatrix[3].xz;
      transformed.x+=uv.y*uv.y*(.11*sin(seed.y*.8+sway*1.45+position.x)+.055*sin(sway*3.2+seed.x*.95));
   `);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight+=diffuseColor.rgb*(.39+.29*vMapUv.y);
     #include <opaque_fragment>
   `);
   if(openings){
     s.vertexShader=openings+'varying float spot;\n'+s.vertexShader.replace('#include <project_vertex>',`
       spot=canopy(instanceMatrix[3].xyz+vec3(0.,uv.y*.24,0.));
       #include <project_vertex>`);
     s.fragmentShader='varying float spot;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       outgoingLight*=mix(vec3(.14,.24,.31),vec3(.88,.96,.81),spot)*(.43+.67*vMapUv.y);
       #include <opaque_fragment>`);
   }
 };
 return (root,poses)=>{
   if(poses.length)batch(root,geo,material,poses).name='Young fronds';
 };
}

export function flats(cover,root,z0,floor,open,canyon,keepClear){
 const r=seed(1229-z0),list=[];
 const total=(standalone?1150:2170)*(canyon?.23:1);
 const a=C(canyon?'#b78e50':open?'#c49743':'#458033');
 const b=C(canyon?'#d8c373':open?'#d9ee77':'#c3cc44');
 for(let i=0;i<total;i++){
   const z=z0+7-26*r();
   const x=i%3===0?-14*r()-1.9:i%6===2?29+7*r():1.65+13*r();
   const y=floor(x,z);
   if(y<-.025||keepClear(x,z))continue;
   const patch=.24*Math.sin(.57*x+.87*z)+.14*Math.cos(1.3*x-.6*z)+.51;
   const h=(.25+r()*.59)*(.53+patch);
   const s=x<-.6||x>12.84?1:open?.67:.45;
   const w=h*(.94+.44*r());
   list.push([x,y-h*.04,z,[w,h*s,w],r()*6.28,a.clone().lerp(b,patch)]);
 }
 cover(root,list);
}
