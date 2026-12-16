import * as T from 'three';
import {steps} from './steps.js?v=tidal1';

const {sin,cos}=Math;
const smooth=T.MathUtils.smoothstep;
const beat=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);

// Approach on the near side and stop, well outside the adult's reach.
// The last two turns use steps in place, including across the loop seam.
export function displayWalk(h){
 const path=steps([
   [0,2.36,2.16,-.92,.28],
   [2.68,1.51,3.03,-1.33,6.96],
   [12.52,.22,3.04,-2.39,.82],
   [15.36,.22,3.04,-4.32,.06],
   [18.24,2.36,2.16,.92],
   [20,2.36,2.16,-.92]
 ],h,.31);
 return {position:(actor,t)=>path(actor,t%20)};
}

// Absolute turns relative to each segment's anatomical bind frame. These
// replace the cyclic forelimb tracks, leaving the planted legs untouched.
function arms(actor){
 const local=actor.getWorldQuaternion(new T.Quaternion()).invert();
 const rotation=new T.Quaternion(),euler=new T.Euler();
 function segment(name){
   const bone=actor.getObjectByName(name);
   const rest=bone.getWorldQuaternion(new T.Quaternion()).premultiply(local);
   const inverse=bone.parent.getWorldQuaternion(new T.Quaternion()).premultiply(local).invert();
   return (parent,x,y,z)=>{
     rotation.setFromEuler(euler.set(x,y,z,'YXZ'));
     bone.quaternion.copy(inverse);
     if(parent)bone.quaternion.multiply(parent);
     bone.quaternion.multiply(rotation).multiply(rest);
   };
 }
 return ['L','R'].map((side,j)=>{
   const arm=segment(side+'Arm'),elbow=segment(side+'Elbow'),wrist=segment(side+'Hand');
   const back=new T.Quaternion(),sign=j?1:-1;
   return (t,up,fan,tip)=>{
     const breath=.028*sin(Math.PI*.7*t+.67*j);
     const pitch=(j?.01:.17)+breath;
     arm(null,-pitch-(j?.53:.63)*up+.093*tip,sign*(.041+.46*fan),sign*(.025+.15*fan));
     back.copy(rotation).invert();
     elbow(back,-pitch-(j?.93:.92)*up+.11*tip,sign*(.047+.52*fan),sign*(.043+.14*fan));
     back.copy(rotation).invert();
     wrist(back,-pitch-(j?.78:.73)*up+.13*tip,sign*(.075+.44*fan),sign*(.085+.23*fan));
   };
 });
}

export function clawDisplay(actor,partner,kid){
 const handsUp=arms(actor),twig=kid?null:sapling(actor.parent);
 const skull=actor.getObjectByName('Skull'),other=partner.getObjectByName('Skull');
 const target=new T.Vector3(),origin=new T.Vector3(),axis=new T.Vector3(),inverse=new T.Quaternion();
 // Tip of the beak in each skull's own axes, identical on both LODs.
 const muzzle=kid?new T.Vector3(0,.249,.043):new T.Vector3(0,.27,.013);
 const tip=new T.Vector3();
 return (age,turn,listen)=>{
   const t=age%20;
   twig?.(t,target);
   // An answering gesture starts with one tentative half-lift.
   const tryIt=kid?.31*beat(t,4.18,4.79,4.9,5.56):0;
   const lead=beat(t,1.44,3.88,7.44,9.67);
   const echo=beat(t,5.49,6.89,7.86,8.94);
   const reach=kid?echo+tryIt:lead;
   const prep=kid?beat(t,4.76,5.34,5.58,6.13):beat(t,.69,1.36,1.7,2.63);
   const watch=(1-listen)*(kid?beat(t,1.31,3.24,5.38,6.31)+beat(t,7.58,8.46,8.81,10.3):
     beat(t,.05,1.22,1.55,2.89)+beat(t,5.16,6.97,8.79,10.36));
   const hook=kid?0:beat(t,10.75,12.78,13.14,15.33);
   const nibble=kid?0:beat(t,13,15.53,16.45,18.94);
   const lean=.18*nibble;
   if(lean){
     turn('Pelvis',lean,0,0);
     turn('Tail',-.73*lean,0,0);
     for(const side of ['L','R'])turn('Hind'+side+'Thigh',-lean,0,0);
   }
   for(let j=0;j<2;j++){
     const u=t-(j?0:kid?.31:.22);
     const spread=kid?.81*beat(u,5.42,6.84,7.55,8.92)+tryIt:beat(u,1.43,3.41,7.66,9.78);
     const lift=kid?.87*beat(u,5.47,6.73,7.72,8.89)+tryIt:beat(u,1.58,3.95,7.48,9.43)-.15*beat(u,4.61,5.58,5.71,6.97);
     // Reach around the shoot before drawing it closer, without a grip.
     const sweep=!kid&&j?.29*beat(t,10.75,12.03,12.45,13.54):0;
     handsUp[j](u,lift+(j?hook+.52*nibble:0),spread+sweep,prep);
   }
   const glance=kid?0:beat(t,10.12,12.23,13.04,14.61);
   const dip=(kid?-.58:.76)*watch+(kid?-.2:-.15)*reach+.1*prep+.84*nibble+.46*glance;
   const pan=(kid?-.78:1.27)*watch+.18*nibble+.12*glance;
   const tilt=(kid?-.25:.19)*watch;
   turn('Neck',.38*dip,.24*pan,0);
   turn('UpperNeck',.28*dip,.32*pan,.25*tilt);
   turn('Skull',.34*dip,.44*pan,.75*tilt);
   turn('Tail',-.051*reach,-.084*pan,0);

   // Bounded final adjustment to account for breathing and head motion.
   const focus=kid?0:beat(t,14.43,15.35,16.14,16.46)*(1-listen);
   if(focus||watch){
     if(watch)other.getWorldPosition(target);
     skull.getWorldPosition(origin);
     skull.localToWorld(tip.copy(muzzle)).sub(origin).normalize();
     target.sub(origin).normalize();
     const correction=Math.min(tip.angleTo(target),focus?.22:kid?.24:.4);
     actor.getWorldQuaternion(inverse).invert();
     axis.crossVectors(tip,target).setLength(correction*(focus+watch)).applyQuaternion(inverse);
     turn('Skull',axis.x,axis.y,axis.z);
   }
 };
}

// A springy shoot rooted beside the display. The branch and its foliage
// stay connected through a single relative morph, even on the Quest.
function sapling(root){
 const vertex=[],colors=[],indices=[],bend=[],flutter=[];
 const P=(x,y,z)=>new T.Vector3(x,y,z);
 const foot=P(-3.86,.91,.81);
 const hue=new T.Color();
 let seed=7193;
 const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 function add(p,color,tone,flex,f=0){
   const {x,y,z}=p;
   vertex.push(x,y,z);
   hue.setHex(color).multiplyScalar(tone);
   colors.push(hue.r,hue.g,hue.b);
   // Bend about the fork. The youngest twigs yield furthest.
   const dx=x-foot.x,dy=y-foot.y,a=-.32*flex;
   bend.push((cos(a)-1)*dx-sin(a)*dy,sin(a)*dx+(cos(a)-1)*dy,-.11*flex);
   flutter.push(-.014*f,.055*f,.037*f);
 }
 function join(i,j){
   indices.push(i,j,i+1,i+1,j,j+1);
 }
 function blade(base,angle,size,rise,flex,petal=false){
   const forward=P(cos(angle),0,sin(angle)),across=P(-forward.z,0,forward.x);
   const width=size*(petal?.36:.225+.08*rand()),twist=(rand()-.5)*width;
   const color=petal?0xffefc9:[0x596f27,0x698334,0x8a963a,0x9fa33c,0x60782c][Math.floor(rand()*5)];
   for(let i=0;i<=5;i++){
     const u=i/5,s=sin(Math.PI*u),w=width*(.025+s**.78);
     const mid=base.clone().addScaledVector(forward,size*u);
     mid.y+=size*(u*rise+(petal?-.175:.235)*s);
     const index=vertex.length/3;
     for(const j of [-1,0,1]){
       const p=mid.clone().addScaledVector(across,j*w);
       p.y+=s*(twist*j+(petal?.44:-.18)*width*Math.abs(j));
       add(p,color,(j?.64:.97)*(.75+.57*u),flex,u*cos(angle));
       if(i&&j<1)join(index+j-2,index+j+1);
     }
   }
 }
 // A narrow taper with small bark ridges, then staggered ranks of leaves.
 function sprig(points,radius,n=0,moving=false,bloom=false){
   const path=new T.CatmullRomCurve3(points);
   const flex=p=>moving?smooth(p.distanceTo(foot),0,1.49):0;
   const rings=points.length*2;
   const basis=path.computeFrenetFrames(rings,false);
   for(let i=0;i<=rings;i++){
     const u=i/rings,p=path.getPointAt(u),r=radius*(1-.86*u),index=vertex.length/3;
     for(let j=0;j<=6;j++){
       const a=Math.PI*j/3;
       const v=p.clone().addScaledVector(basis.normals[i],r*cos(a)).addScaledVector(basis.binormals[i],r*sin(a));
       add(v,0x72542c,.7+.46*rand(),flex(p));
       if(i&&j<6)join(index+j-7,index+j);
     }
   }
   for(let i=0;i<n;i++){
     const u=.17+.82*i/n,p=path.getPointAt(u);
     blade(p,2.4*i+.42*rand(),(.22+.22*rand())*(1.25-.46*u),rand()*.97-.39,flex(p));
   }
   if(bloom){
     const bud=points.at(-1);
     for(let i=0;i<11;i++){
       blade(bud,i*2.4,.123+.032*rand(),i<7?.35:.91,flex(bud),true);
     }
   }
 }
 const a=P(-4.01,1.54,.72),b=P(-3.13,1.70,.95),c=P(-3.79,.64,.87);
 const end=P(-4.05,2.49,.56),leaf=P(-3.01,2.58,.96),shoot=P(-2.09,1.84,1.12);
 sprig([P(-3.73,-.21,.94),c,foot,a,P(-4.23,2.09,.51),end],.103);
 sprig([foot,P(-3.49,1.48,.91),b,P(-2.68,1.95,1.02),shoot],.047,13,true);
 sprig([b,P(-3.05,2.07,.91),P(-3.22,2.36,.88),leaf],.022,12,true);
 sprig([a,P(-3.7,1.99,.42),P(-3.78,2.47,.27),P(-3.61,2.77,.42)],.032,15,false,true);
 sprig([a,P(-4.42,1.79,.82),P(-4.67,1.83,1.01)],.03,11);
 sprig([c,P(-3.57,1.13,1.32),P(-3.29,1.25,1.41)],.026,11,false,true);
 sprig([foot,P(-4.2,1.28,1.24),P(-4.51,1.35,1.41)],.027,13);
 sprig([c,P(-3.46,.94,.34),P(-3.09,1.12,.13)],.022,10);
 for(let i=0;i<21;i++)blade(P(-3.77,.031,.91),i*2.4,.39+.27*rand(),.89*rand(),0);
 sprig([P(-4.23,2.09,.51),P(-4.53,2.36,.73),P(-4.61,2.56,.67)],.021,12,false,true);
 sprig([a,P(-4.14,1.67,1.28),P(-3.92,1.93,1.54)],.026,13);
 sprig([end,P(-4.02,2.64,.57),P(-4.18,2.82,.53)],.016,11);
 for(let i=0;i<5;i++)blade(leaf,i*2.4,.16+rand()*.135,.83*rand()-.25,1);
 blade(leaf,.54,.343,-.13,1);
 const tip=vertex.length/3-2; // Midrib of the last leaf, for the beak.
 blade(shoot,.83,.235,.18,1);
 blade(shoot,-.89,.185,-.24,1);
 const g=new T.BufferGeometry();
 const vec=values=>new T.Float32BufferAttribute(values,3);
 g.setAttribute('position',vec(vertex));g.setAttribute('color',vec(colors));g.setIndex(indices);
 g.computeVertexNormals();
 g.morphTargetsRelative=true;
 g.morphAttributes.position=[vec(bend),vec(flutter)];
 const plant=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.78}));
 plant.name='Flexible shoot';
 plant.castShadow=plant.receiveShadow=true;
 root.add(plant);
 return (t,target)=>{
   const release=Math.max(0,t-16.49),ring=release>0?Math.exp(-2.6*release):0;
   plant.morphTargetInfluences[0]=smooth(t,13.44,15.03)*(release?ring*(cos(7.3*release)+.356*sin(7.3*release)):1);
   plant.morphTargetInfluences[1]=.17*sin(t*2.51)+ring*sin(15*release);
   if(t>14.43&&t<16.46)plant.localToWorld(plant.getVertexPosition(tip,target));
 };
}
