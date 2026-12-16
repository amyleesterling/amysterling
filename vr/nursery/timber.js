import * as T from 'three';
import {group} from '../cretaceous/field.js';

const {sin,cos,PI,max,min}=Math;
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
const strike=5.2;
const cut=1.035;
// A single wind-up, a fast lateral sweep and the club bouncing away.
// The calves remain on the visitor's side of the clearing.
export function brace(t){
 return .03*(ease(t,3.48,4.9)-ease(t,5.34,6.51));
}
export function swing(age,kid,turn){
 const t=age-strike;
 if(kid){
   const echo=t-1.83-.51*(kid-1);
   const flick=sin(echo*5.36)*(ease(echo,0,.32)-ease(echo,1.3,1.72));
   turn('Tail',0,.26*flick,0);
   turn('TailTip',0,.067*flick,0);
   turn('Neck',-.13*(ease(t,-.43,.17)-ease(t,1.15,1.82)),.09*flick,0);
   return;
 }
 const preload=ease(t,-1.75,-.41),snap=min(1,max(0,(t+.33)/.33))**2,rebound=1-(1-min(1,max(0,t/.53)))**2,settle=ease(t,.52,1.49);
 const push=-.56*preload+.99*snap-.58*rebound+.15*settle;
 const tip=-.084*preload+.146*ease(t,-.21,.01)-.115*ease(t,.066,.571)+.053*ease(t,.571,1.44);
 turn('Tail',-.114*(preload-snap)+.051*(snap-rebound),push,0);
 turn('TailTip',-.036*(preload-snap),tip,0);
 turn('Neck',-.19*(preload-rebound),.29*(preload-snap)-.2*(snap-settle),0);
 turn('Skull',-.081*(preload-rebound),.19*(preload-snap),-.12*(preload-rebound));
}

function chips(root){
 const g=new T.ConeGeometry(1,1,4,1);
 const chips=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.9}),29);
 chips.frustumCulled=false;chips.name='Wood splinters';
 const p=new T.Object3D(),c=new T.Color();
 const pieces=[];
 for(let i=0;i<chips.count;i++){
   const f=i*2.4,a=f-.49,v=1.17+.79*sin(3.12*f)+.18*cos(f*4.2);
   const vy=i%3?.96+1.62*cos(f):1.82+1.9*sin(11*f);
   chips.setColorAt(i,c.set(i%3?0xce9751:i%2?0x6c4b2b:0xf1bf7c));
   const r=.006+.012*(1+sin(5*f))*.5;
   pieces.push({dx:cos(a)*v,dz:sin(a)*v-.54,vy,r,m:r*(2.89+1.86*cos(f*1.7)),a,
     land:(vy+Math.sqrt(vy*vy+2*(9.81/1.45)*(cut-.012)))/(9.81/1.45)});
 }
 root.add(chips);
 return t=>{
   chips.visible=t>=0&&t<1.73;
   if(!chips.visible)return;
   pieces.forEach(({dx,dz,vy,r,m,a,land},i)=>{
     const u=min(land,t),fade=1-ease(t,1.15,1.72);
     p.position.set(dx*u,cut+vy*u-4.905/1.45*u*u,dz*u);
     p.rotation.set(u>=land?PI/2:u*12+a,u*6.4+a,u>=land?0:u*7+a);
     p.scale.set(r*fade,m*fade,r*.63*fade);p.updateMatrix();chips.setMatrixAt(i,p.matrix);
   });
   chips.instanceMatrix.needsUpdate=true;
 };
}

export async function timber(root,load){
 const {scene}=await load('assets/snag');
 const base=group(root,2.25,0,-1.884);
 base.name='Snag';
 base.add(scene);
 const crown=group(base,0,cut,0);
 crown.name='Fracture';
 for(const name of ['Crown','Crown_grain']){
   const part=scene.getObjectByName(name);crown.add(part);part.position.y-=cut;
 }
 base.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
 const scatter=chips(base),axis=new T.Vector3(-.835,0,.55).normalize();
 let last=-Infinity;
 return (age,voices)=>{
   const t=age-strike;
   const u=min(1,max(0,t/1.47)),d=max(0,t-1.47);
   const fall=1.584*(.123*u+.877*u*u*u)-.053*Math.exp(-7.4*d)*Math.abs(sin(18*d));
   crown.quaternion.setFromAxisAngle(axis,fall);
   scatter(t);
   if(t>=0&&last<0&&t<.22)voices.push({sound:'crack',pos:crown.getWorldPosition(new T.Vector3())});
   if(d<.22&&last<1.47&&t>=1.47)voices.push({sound:'fall',pos:crown.localToWorld(new T.Vector3(0,2.52,0))});
   last=t;
 };
}
