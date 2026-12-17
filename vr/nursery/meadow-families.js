// Grazing grounds after the procession. Distances in metres, no rig scaling
// on the original cast. Each Rex parent has a chick on the same river island.
import {V,smooth} from '../cretaceous/field.js';
import {steps} from './steps.js?v=herd1';
import {cue} from './chorus.js?v=sprig1';
import {body,duplicate} from './wildlife.js?v=sprig1';
import {river,width} from './meadow-basin.js?v=roost1';
const {sin,cos,PI,atan2}=Math;

const marks={
 // x, z, heading, head swing, call, first call, walking room
 dread:[-60,-15,1.47,.22,'dread',5.2,0],
 stego:[-301,37,1.27,.37,'stego',6.82,0],
 stegokid:[-299.6,42,.26,.44,'squeak',8.6,1.16],
 brachiokid:[-293,39,1.03,.3,'giantCalf',17.9,0],
 frill:[-489,-48,.074,.37,'frill',1.23,0],
 calf:[-496,-47,-.69,.49,'coo',2.73,1.47],
 parakid:[-493,-54,-.86,.45,'crestCalf',4.1,1.29],
 maiakid:[-489,-59,.41,.38,'pip',6.07,1.48],
 patago:[-483,-455,-.27,.28,'patago',7.3,0],
 anky:[-217,-497,-1.67,.36,'rumble',10.28,0],
 ankykid:[-218,-502,.92,.39,'pip',11.6,1.33],
 pachykid:[-211,-500,1.39,.48,'trill',18.85,.84],
 psittakid:[-224,-501,-.35,.46,'pip',19.79,.74],
 argentino:[30,-550,-1.94,.19,'delta',13.3,0],
 cobalt:[424,-199,-1.29,.29,'cobalt',14.75,0],
 cinnamon:[420,-192,-1.22,.37,'cinnamon',12.4,1.58],
 amber:[237,-165,1.37,.32,'croon',5.44,0],
 pepper:[241,-158,1.19,.31,'pepper',7.4,1.69]
};
const herd=[
 [345,-419,1.33,.31,'flock',21.2,2],
 [350,-422,1.64,.41,'trill',22.12,1.41],
 [359,-417,-1.32,.37,'flock',23.3,1.98],
 [341,-426,-1.23,.49,'trill',24.9,2.47],
 [338,-418,.42,.31,'flock',25.47,0],
 [346,-425,-1.52,.35,'pip',26,1]
];
// Distant groups share their textures and geometry with the foreground
// giants. Separate skeletons let each one browse or take its own steps.
const companions=[
 ['dread',-94,-69,1.44,8.72],['dread',-98,52,-.93,5.6],
 ['dread',151,24,1.44,9.8],['dread',159,13,1.88,4.3],
 ['patago',-386,-427,-.8,9.49],['patago',-415,-515,2.11,6.37],
 ['argentino',112,-481,-2.28,9.7],['argentino',-64,-476,1.08,7.21]
];
export const lookouts=[
 ['dread','dread','Dreadnoughtus',21],['stego',5,'Stegosaurus',5],['frill',2,'Triceratops',2],
 ['patago','patago','Patagotitan',19],['anky',6,'Ankylosaurus',6],
 ['argentino','argentino','Argentinosaurus',20],['runner',1,'Ornithomimus',1],
 ['cobalt',3,'Tyrannosaurus rex',3],['amber',3,'Tyrannosaurus rex',3]
].map(([name,id,title,icon])=>{
 const [x,z,yaw]=name==='runner'?herd[0]:marks[name];
 const big=typeof id==='string',height=big?5.6:id===3?2.67:id===1?1:1.53;
 const focus=big?4.8:id===3?1.3:0;
 return {name,id,title,icon,big,where:V(x,height,z),portrait:V(x+focus*sin(yaw),height,z+focus*cos(yaw))};
});
function overLake(a){
 const x=-261+38*sin(a);
 return [x,river(x,true)+width(x,true)*.48*cos(a)];
}
// Protected volumes cover the animals' whole reach, including the widest
// sweep of a neck or a wing and the entire path of each youngster.
export function protectAnimals(protect){
 const neck=(x,z,yaw,h)=>{
   for(const u of [-1.24,-.68,0,.61,1.24]){
     protect(x+sin(yaw)*u*h,z+cos(yaw)*u*h,h*.6,h*(u<-.4?.83:1.29)+2.13);
   }
 };
 for(const a of lookouts){
   const p=a.where;
   if(a.big)neck(p.x,p.z,marks[a.name][2],10);
   else protect(p.x,p.z,14,a.id===3?8.2:6.4);
 }
 for(const [,x,z,yaw,h] of companions)neck(x,z,yaw,h);
 for(let i=0;i<40;i++)protect(...overLake(i*PI/20),7,14);
}
function smallWalk(x,z,yaw,d,h,j){
 if(!d)return ()=>null;
 const duration=19+j%7,heading=yaw+.08*sin(j);
 const X=x+sin(heading)*d,Z=z+cos(heading)*d;
 const motion=steps([
   [0,x,z,yaw,2],[5.1,X,Z,heading,3],[10.5,X,Z,heading+PI,.43],
   [13.88,x,z,yaw+PI,duration-16.68],[duration,x,z,yaw]
 ],h,.45);
 return (actor,t)=>motion(actor,(t+j*5.6)%duration);
}
export function meadowResidents(base,bodies,wing,speak,roar){
 let n=0;
 const visitors=bodies.map((a,j)=>{
   const name=a.actor.name;
   const place=marks[name]??herd[n++];
   if(!place)return {a};
   const [x,z,yaw,,,,d]=place;
   return {a,name,j,place,walk:smallWalk(x,z,yaw,d,a.size,j)};
 });
 for(const [name,x,z,yaw,h] of companions){
   const original=bodies.find(a=>a.actor.name===name);
   original.reset();
   const a=body(base,duplicate({scene:original.model}),h,name);
   a.model.traverse(m=>{
     if(!m.isSkinnedMesh)return;
     m.computeBoundingSphere();
     m.boundingSphere.radius*=1.37;
     m.frustumCulled=true;
   });
   const j=visitors.length;
   visitors.push({a,name,j,place:[x,z,yaw,.46]});
 }
 for(const v of visitors){
   if(!v.place)continue;
   const [x,z,yaw]=v.place;
   v.still={sample:(_,out)=>Object.assign(out,{x,z,yaw}),motion:0,count:2,phase:0,loop:false};
 }
 return (t,voices,eye)=>{
   for(const {a,name,j,place,walk,still} of visitors){
     a.actor.visible=!!place&&Math.hypot(eye.x-place[0],eye.z-place[1])<(a.size>7?964:540);
     if(!a.actor.visible)continue;
     const [x,z,yaw,swing,sound,at]=place;
     const q=t+.83*j,r=t%30.33;
     a.actor.position.set(x,.003,z);a.actor.rotation.set(0,yaw,0);
     const stride=walk?.(a.actor,t)??still;
     const giant=a.size>=8;
     const u=sound?cue(voices,a.bones.Skull,sound,r-at,1,giant?.94:name==='cobalt'?.67:.71):0;
     const call=smooth(u,.012,.28)-smooth(u,.61,1);
     const browse=smooth(cos(.427*q),.08,1);
     const dip=(giant?.33:name==='stego'?.265:.224)*browse-.083-.18*call;
     const yawStep=swing*sin(.79*q)+.046*cos(2.27*q);
     a.gait(q,stride,dip-(name==='cobalt'?.36:0)*call,yawStep,.048*sin(1.428*q));
     if(u) a.bones.Skull.getWorldPosition(voices.at(-1).pos);
     if(name==='amber')speak(.44*call);
     else if(name==='cobalt')roar(call*(.866+.036*sin(t*18)));
   }
   const angle=t*.248+.91,ht=6.13+.77*sin(2*angle);
   const [x,z]=overLake(angle),[X,Z]=overLake(angle+.01);
   wing.actor.visible=Math.hypot(eye.x-x,eye.z-z)<704;
   if(!wing.actor.visible){wing.shade.visible=false;return}
   wing.actor.position.set(x,0,z);wing.actor.rotation.y=atan2(X-x,Z-z);
   wing.pose(t,{lift:ht,bank:.213+.16*sin(angle*2),beat:.13+.69*smooth(cos(4*angle),.46,1)});
   wing.shade.visible=true;wing.shade.scale.set(8,2.54,1);wing.shade.material.opacity=.18;
   cue(voices,wing.bones.Skull,'sky',t%34-17.64,1,.32);
 };
}
