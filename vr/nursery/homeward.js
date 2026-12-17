// After the circle. Units are metres and seconds since Fin. Keep the
// visitor at the centre. Each mother has a clear approach, a short pause
// to acknowledge the visitor, a lateral beckon and a family trail home.
import {steps} from './steps.js?v=spit1';
import {turnAngle} from './footwork.js?v=spit1';
import {cue} from './chorus.js?v=coast2';
import {smooth} from '../cretaceous/field.js';
const {atan2,cos,sin,hypot,max,min}=Math;
const arc=(t,a,b,c,d)=>smooth(t,a,b)-smooth(t,c,d);
const look=(x,z)=>atan2(-x,-z);
const walk=(t,x,z,yaw=look(x,z),wait=0)=>[t,x,z,yaw,wait];
// The first three adults are the same individuals who walked past
// the Jeep. Later families wait on the grass behind their little one.
// baby, parent, height, step, ID, start, meet, home, greeting, reply, sibling
const story=[
 ['stegokid','stego',4.23,.371,5,4,13,[-1.73,-9.33],[23.53,-5.13],'stego','squeak',true],
 ['ankykid','anky',2.61,.423,6,21,35,[3.48,-8.21],[36.5,-11.73],'rumble','trill',true],
 ['calf','frill',3.79,.415,2,43,60,[-6.6,-7.85],[-24,-9.92],'frill','coo',true],
 ['maiakid','maia',3.6,.445,12,68,76,[-8.92,-2.83],[-31,-2.75],'rumble','pip',true,[-20,-1.07]],
 ['stripe','runner',2.22,.588,1,84,91,[-7.92,2.43],[-22,2.89],'flock','trill',true,[-17.71,2.84]],
 ['psittakid','psitta',1.43,.529,9,99,106,[-5.52,6.81],[-18.62,12.17],'trill','pip',true,[-11.92,13.57]],
 ['brachiokid','brachio',9.34,.285,11,114,123,[10.98,11.84],[24.1,27.5],'delta','giantCalf',false,[21.67,24.87]],
 ['pachykid','pachy',2.13,.523,10,134,141,[7.26,4.12],[24.61,6.65],'flock','squeak',false,[17.23,6.18]],
 ['parakid','para',4.18,.437,7,149,157,[8.97,-2.05],[35.74,2.42],'crestAdult','crestCalf',true,[16.83,.09]]
];
export const mothers=story.slice(3).map(r=>r[1]).filter(k=>k!=='runner');
export const curtain=180;
const profiles=story.map(([kid,name,h,stride,id,begin,at,mark,end,voice,reply,brood,wait],j)=>{
 const x=mark[0],z=mark[1],span=hypot(end[0]-x,end[1]-z);
 const direction=atan2(end[0]-x,end[1]-z);
 // Have the returning calf come alongside the near shoulder rather
 // than running through the adult's tail or under its feet.
 const sign=Math.sign(cos(direction)*-x+sin(direction)*z)||1;
 const lateral=sign*(h*.278+1.28);
 const yaw=look(x,z);
 const giant=name==='brachio';
 const depart=at+(giant?7.55:5.81);
 const settle=depart+max(8,span/(min(2.58,h*.55)+.29)+2.83);
 const away=(t,u,c,along=0)=>walk(t,
   x+(span*u+along)*sin(direction)+c*cos(direction),
   z+(span*u+along)*cos(direction)-c*sin(direction),direction);
 return {j,kid,name,h,stride,id,begin,at,x,z,voice,reply,brood,wait,giant,depart,settle,away,lateral,yaw,direction,span};
});
export function familyAt(idle){
 return profiles.findLast(p=>p.begin<=idle);
}
export function homecoming(groups,calves,parade,make,voices){
 const actors=[];
 for(const p of profiles){
   const {j,kid,name,h,stride,at,begin,wait,x,z,depart,settle,away,lateral,giant}=p;
   const idx=groups.findIndex(g=>g[0]===kid);
   const [actorName,height,step,path]=groups[idx];
   const calf=calves[idx],adult=parade.find(a=>a.actor.name===name);
   let start;
   if(adult){
     const pos=adult.lastPose();
     start=walk(begin,pos.x,pos.z,pos.yaw);
   }else start=walk(begin,...wait);
   const dx=x-start[1],dz=z-start[2],len=hypot(dx,dz);
   const meet=walk(at,x,z,p.yaw,depart-at);
   const pivot=depart+.7+.42*Math.abs(turnAngle(p.direction-p.yaw))+.16*h;
   const route=[start,meet,away(pivot,0,0),away(settle,1,0)];
   const mom=adult??make(name,h,route,stride,name==='runner');
   if(!mom)continue;
   mom.actor.userData.family=kid;
   const mother=steps(route,h,stride);
   const [,X,Z,Y]=path.at(-1);
   const endDelay=giant?3.85:.8;
   const meetTime=depart+(giant?3.83:1.19);
   const gettingUp=at+(giant?3.36:3.27);
   const tip=away(meetTime,0,lateral,giant?-.83:-.34);
   const leave=[walk(gettingUp,X,Z,Y),tip,away(settle+endDelay,1,lateral,-.61)];
   const little=steps(leave,height,step);
   // The sibling was with Mom all along. Keep both young in different
   // lanes through the turn, with no sudden third figure beside the guest.
   let other,pathB;
   if(p.brood){
     const side=Math.sign(dz*x-dx*z)||1;
     const gap=Math.abs(lateral)*.92;
     const ax=start[1]+side*gap*dz/len,az=j<3?-5.17:start[2]-side*gap*dx/len;
     const q=away(at+.47,0,-lateral,-1.54);q[3]=look(q[1],q[2]);q[4]=depart-at+.57;
     const marks=[walk(begin+(j<3?2.23:1.04),ax,az,atan2(dx,dz)),q,away(pivot+.68,0,-lateral,-1.54),away(settle+.38,1,-lateral,.93)];
     other=make(actorName,height*.818,marks,step,true);
     pathB=steps(marks,height*.818,step);
     other.actor.userData.sibling=kid;
     other.actor.name='younger-'+kid;
   }
   const sign=Math.sign(turnAngle(p.direction-p.yaw))||1;
   actors.push({p,mom,calf,other,mother,little,pathB,sign,gettingUp,idx});
 }
 const moved=new Set();
 return (s,dt,clock)=>{
   moved.clear();
   for(const a of actors){
     const {p,mom,calf,other,mother,little,pathB,sign,gettingUp,idx}=a;
     const {j,at,begin,depart,settle,giant,voice,reply}=p;
     const age=s-at,breath=sin((clock+j)*1.622);
     const hold=arc(s,at-1.65,at-.13,depart-.46,depart+1.6);
     const dip=arc(age,.02,.56,.72,1.34);
     const beckon=arc(age,1.53,2.26,2.44,3.24);
     const echo=arc(age,3.14,3.58,3.63,4.37);
     const base=giant?.436:({stego:-.133,anky:-.128,psitta:-.06,frill:.04,para:.146})[p.name]??.089;
     const nod=giant?.113:.241;
     const roll=sign*(.108*beckon-.075*echo);
     if(s>0||j>=3){
       mom.travel(mother,s,dt,.03*breath+base*hold+nod*dip+.061*beckon,
         sign*((giant?.235:.515)*beckon+.216*echo)+.034*cos(clock),roll,clock);
       mom.tilt('Skull',.117*dip-.116*echo,sign*.111*beckon,.031*roll);
       cue(voices,mom.bones.Skull,voice,age-1.55,p.name==='maia'?.84:1,giant?.75:.67);
     }
     if(s>=gettingUp){
       moved.add(idx);
       const catchUp=arc(s,gettingUp,gettingUp+.76,depart+2,depart+4.2);
       calf.travel(little,s,dt,-.106*catchUp+.054*breath,-sign*.27*catchUp,
         .115*breath,clock);
       cue(voices,calf.bones.Skull,reply,age-(giant?4.98:3.39),1.02,.94);
     }
     if(other){
       other.travel(pathB,s,dt,.044*breath-.153*hold,sign*.22*hold,.074*cos(clock+j),clock);
       cue(voices,other.bones.Skull,reply,age-5.28,1.19,.55);
     }
   }
   return moved;
 };
}
