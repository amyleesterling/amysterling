import * as T from 'three';
import {V,C,Garden,TAU} from '../cretaceous/field.js';
import {line,depth,rim} from './basin.js?v=coast2';
import {roadZ} from './route.js?v=tidal1';
import {standalone} from './quality.js?v=zoo1';

// Emergent rushes, fertile spikes, floating leaves and early flowers.
// Grow the beds on patches of shallow silt, with an open approach for
// the young and a gap where the river detour meets the bank.
export function sedges(world,id){
 const start=roadZ(id),stems=new Garden(),pads=new Garden();
 let seed=127*id+5917;
 const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const time={value:0};
 function reed(x,y,z,h){
   const base=V(x,y,z),rot=rand(0,TAU);
   const tip=C(rand()<.23?'#d7ad52':rand()<.6?'#adbf50':'#789647');
   for(let k=0;k<(standalone?4:7);k++){
     const a=rot+k*2.39996;
     const w=rand(.018,.034)*h,bend=rand(.16,.74),l=h*rand(.55,1.05);
     const c=Math.cos(a),s=Math.sin(a);
     stems.grid(1,standalone?2:3,(p,t)=>{
       const d=l*bend*(t*t+.12*t),v=(p-.5)*2*w*(1-t**2);
       return [base.clone().add(V(c*d-s*v,l*(t-.64*bend*t**3),s*d+c*v)),
         C('#293618').lerp(tip,t**.73).multiplyScalar(.71+.38*p)];
     });
   }
   if(h>.59&&rand()<.45){
     const a=V(.11*rand(-1,1),1,.15*rand(-1,1)),bud=base.clone().addScaledVector(a,h*.89);
     stems.stem(base,bud,.013,.009,'#535e23','#bdab62');
     stems.stem(bud,bud.clone().addScaledVector(a,h*.133),.023,.018,'#653921','#a7652e');
     stems.stem(bud.clone().addScaledVector(a,h*.133),bud.clone().addScaledVector(a,h*.177),.009,.001,'#eace8b');
   }
 }
 function lily(x,z,h,flower){
   const twist=rand(0,TAU),y=line+.034+rand(.003,.013);
   const green=C(rand()<.34?'#91a73e':'#517637');
   pads.grid(standalone?8:13,1,(p,t)=>{
     const w=p*5.87,a=twist+w;
     return [V(x+t*h*Math.cos(a),y+h*t*(.072+.064*Math.sin(4*w)),z+t*h*Math.sin(a)),
       green.clone().multiplyScalar(1.24-.48*t+.08*Math.sin(16*w))];
   });
   if(!flower)return;
   const root=V(x,y+.011,z);
   for(let n=0;n<17;n++){
     const r=n/17;
     pads.blade(root,twist+2.39996*n,.08*(1-.8*r),.038+.056*r,-.012,.022,'#ffac3e',r<.78?'#fff9df':'#f8c845',3,.36);
   }
 }
 const n=standalone?185:318;
 for(let i=0;i<n;i++){
   const x=rand(1.9,14.55),z=start+rand(-19.6,1.55),d=rim(x,z,id);
   if(d<-.61||d>1.47)continue;
   const side=.8021*x-.5972*(start-z);
   const range=.5972*x+.8021*(start-z);
   if(Math.abs(side)<4.75&&range<14.9||range<6.1||x>13.63&&z>start-10.25)continue;
   if(id===15&&(x<5.25||Math.abs(side)<4.27))continue;
   const h=rand(.52,1.4)*(id===5?.65:id===15?.81:1);
   for(let j=0;j<(standalone?4:5);j++){
     const a=x+rand(-.58,.58),b=z+rand(-.52,.52);
     const m=depth(a,b,id);
     if(m>.43||m<-.05)continue;
     reed(a,line-m-.069,b,h*rand(.68,1.33));
   }
   if(id===5)continue;
   for(let j=0;j<(standalone?3:6);j++){
     const a=x+rand(-1.65,1.65),b=z+rand(-1.47,1.47);
     if(id===15&&(a<4.9||Math.abs(.8021*a-.5972*(start-b))<3.9))continue;
     if(depth(a,b,id)>.093)lily(a,b,rand(.082,.224),j===2);
   }
 }
 const plant=stems.build(world,false,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 plant.name='Flowering sedges';
 plant.material.onBeforeCompile=s=>{
   s.uniforms.sedgeTime=time;
   s.vertexShader='uniform float sedgeTime;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\ntransformed.x+=.051*pow(max(0.,position.y),1.72)*sin(1.83*sedgeTime+position.z*.64+position.x*1.15);');
 };
 if(pads.indices.length)pads.build(world).name='Floating leaves';
 return {plant,time};
}
