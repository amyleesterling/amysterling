// A second set of marks for the animals the visitor has already met.
// No chase in this mode. The Rex family stays on the island between streams.
import {V,smooth} from '../cretaceous/field.js';
import {steps} from './steps.js?v=herd1';
import {cue} from './chorus.js?v=herd1';
const {sin,cos,PI,atan2,abs}=Math;

const marks={
 // x, z, heading, head swing, call, first call, walking room
 patago:[-42,-52,1.56,.28,'patago',7.3,0],
 argentino:[-8,-54,-1.57,.19,'delta',13.3,0],
 dread:[-50.1,-14.8,1.47,.22,'dread',23.4,0],
 amber:[-22,-28.79,1.49,.32,'croon',5.44,0],
 cobalt:[1.01,-29.66,-1.55,.29,'cobalt',14.75,0],
 pepper:[-11.13,-26.27,1.19,.31,'pepper',7.4,1.69],
 cinnamon:[-8.54,-32.08,-1.22,.37,'cinnamon',12.4,1.58],
 frill:[-5.61,-5.08,.857,.37,'frill',1.23,0],
 calf:[-4.32,-.34,-.69,.49,'coo',2.73,1.47],
 parakid:[-11.33,.16,-.86,.45,'trill',4.1,1.29],
 maiakid:[-14.77,-3.76,.41,.38,'pip',4.88,1.48],
 stego:[-24,-8.86,1.24,.37,'stego',6.82,0],
 stegokid:[-24.4,-3.51,.26,.44,'squeak',8.6,1.16],
 brachiokid:[-30.6,-7.22,1.03,.3,'coo',17.9,0],
 anky:[-38.23,-10.17,-1.1,.36,'rumble',10.28,0],
 ankykid:[-36.84,-5.41,.92,.39,'pip',11.6,1.33],
 pachykid:[-18,-.87,1.39,.48,'trill',18.85,.84],
 psittakid:[-33.45,-4.24,-.35,.46,'pip',19.79,.74]
};
const herd=[
 [8.45,-10.41,1.33,.31,'flock',21.2,2],
 [17.1,-8.37,1.64,.41,'trill',22.12,1.41],
 [25,-10.61,-1.32,.37,'flock',23.3,1.98],
 [30.16,-6.11,-1.23,.49,'trill',24.9,2.47],
 [5.87,-4.13,.42,.31,'flock',25.47,0],
 [12.71,-6.63,-1.52,.35,'pip',26,1]
];
export const lookouts=[
 ['frill',2,'Triceratops'],['stego',5,'Stegosaurus'],['anky',6,'Ankylosaurus'],
 ['dread','dread','Dreadnoughtus'],['patago','patago','Patagotitan'],
 ['argentino','argentino','Argentinosaurus'],['cobalt',3,'Tyrannosaurus rex'],
 ['amber',3,'Tyrannosaurus rex'],['runner',1,'Ornithomimus']
].map(([name,id,title])=>{
 const [x,z]=name==='runner'?[15,-8]:marks[name];
 const height=typeof id==='string'?5.6:id===3?2.67:id===1?1:1.53;
 return {name,id,title,where:V(x,height,z)};
});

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
export function meadowResidents(bodies,wing,speak,roar){
 let n=0;
 const visitors=bodies.map((a,j)=>{
   const name=a.actor.name;
   const place=marks[name]??herd[n++];
   if(!place)return {a};
   const [x,z,yaw,swing,sound,at,d]=place;
   const walk=smallWalk(x,z,yaw,d,a.size,j);
   const still={sample:(_,out)=>Object.assign(out,{x,z,yaw}),motion:0,count:2,phase:0,loop:false};
   return {a,name,j,place,walk,still,swing,sound,at};
 });
 return (t,voices)=>{
   for(const {a,name,j,place,walk,still,swing,sound,at} of visitors){
     a.actor.visible=!!place;
     if(!place)continue;
     const [x,z,yaw]=place;
     const q=t+.83*j,r=t%30.33;
     a.actor.position.set(x,.003,z);a.actor.rotation.set(0,yaw,0);
     const stride=walk(a.actor,t)??still;
     const giant=a.size>=8;
     const u=cue(voices,a.bones.Skull,sound,r-at,1,giant?.74:name==='cobalt'?.54:.71);
     const call=smooth(u,.012,.28)-smooth(u,.61,1);
     const browse=smooth(cos(.427*q),.08,1);
     const dip=(giant?.33:name==='stego'?.265:.224)*browse-.083-.18*call;
     const yawStep=swing*sin(.79*q)+.046*cos(2.27*q);
     a.gait(q,stride,dip-(name==='cobalt'?.36:0)*call,yawStep,.048*sin(1.428*q));
     if(name==='amber')speak(.44*call);
     else if(name==='cobalt')roar(call*(.866+.036*sin(t*18)));
   }
   // The great flyer makes a lazy circuit over the far bank, below the
   // helicopter's cruise band and well away from the small ground families.
   const angle=t*.161+.91,ht=7.43+.77*sin(2*angle);
   wing.actor.visible=true;
   wing.actor.position.set(-10.47+26*sin(angle),0,-30.18+4.61*cos(angle));
   wing.actor.rotation.y=atan2(26*cos(angle),-4.61*sin(angle));
   wing.pose(t,{lift:ht,bank:.213+.16*sin(angle*2),beat:.13+.69*smooth(cos(4*angle),.46,1)});
   wing.shade.visible=true;wing.shade.scale.set(8,2.54,1);wing.shade.material.opacity=.18;
   cue(voices,wing.bones.Skull,'sky',t%34-17.64,1,.32);
 };
}
