// The parking bay is at the origin. The three young animals nearest the
// creek leave the procession in view. The rest wander in from the sides
// and back of the bay. Their marks are on the grass, never on the Jeep.
import {homecoming} from './homeward.js?v=coast2';
import {cue} from './chorus.js?v=coast2';
import {smooth} from '../cretaceous/field.js';
import {turnAngle} from './footwork.js?v=spit1';

const {atan2,cos,sin}=Math;
const pose=(time,x,z,offset=0)=>[time,x,z,atan2(-x,-z)+offset];
// Name, standing height, step length in heights, arrival marks, look up
// angle and the moment the youngster first looks straight at the guest.
const group=[
 ['calf',1.25,.44,[[34.41,30.31,-3.53,-1.82],[47.03,-9.78,-7.12,-1.53,6.9],
   [55.78,-10.24,-6.61,.93],pose(61.6,-1.86,-4.37,-.025)],.215,61.37],
 ['ankykid',1,.406,[[36.88,40.19,-3.67,-1.68],[48.09,10.24,-4.72,-1.56,7.37],
   pose(63.12,1.84,-4.36,.155)],.239,62.67],
 ['stegokid',1.4,.42,[[38.94,53.65,-3.83,-1.85],[57.74,1.66,-6.37,-1.5],
   pose(60.86,.073,-4.48,-.354)],.370,60.85],
 ['parakid',1.12,.503,[[53.1,13.73,-2.42,-1.52],pose(60.28,4.09,-1.54,.19)],.292,60.15],
 ['maiakid',1.22,.507,[[56.09,-14.4,-1.86,1.51],pose(63.85,-4.37,-1.66,-.167)],.212,63.46],
 ['pachykid',1.07,.53,[[56.3,14.47,1.61,-1.63],pose(62.92,4.33,1.87,.21)],.159,62.57],
 ['brachiokid',1.68,.379,[[53.81,12.32,5.67,-1.45],pose(63.58,1.81,4.84,.18)],-.112,63.15],
 ['psittakid',.861,.562,[[55.39,-11.49,5.28,1.51],pose(62.18,-1.58,4.46,-.2)],.115,61.95],
 ['stripe',1.15,.558,[[7.52,-15.55,2.42,1.96],
   [13.11,-9.89,1.71,1.48,45.89],pose(64.1,-4.21,1.85,-.09)],.104,63.99]
];
export const visitors=group.map(g=>g[0]);
export const arrivalPaths=group.map(([name,height,,marks])=>({name,height,marks}));
// Call around the bay, from the flanks to the three little faces in front.
const calls=[
  [0,43.28,'coo',.98],[1,49.18,'trill',.94],[2,53.13,'squeak',.94],
  [3,55.43,'crestCalf',1],[7,57.47,'pip',1.08],[5,58.56,'squeak',1.03],
  [2,59.55,'pip',.96],[0,60.7,'coo',1.06],[4,62.01,'pip',1.06],
  [6,63.09,'giantCalf',1.04]
];
export function circle(animal,voices,parade,extra){
 const herd=group.map(([name,height,reach,marks])=>
   animal(name,height,marks,reach,0,Infinity,name==='stripe'));
 const collect=homecoming(group,herd,parade,extra,voices);
 function visit(t,dt,idle,endChange){
   const clock=t+idle;
   const moved=collect(idle,endChange,clock);
   for(const [j,a] of herd.entries()){
     if(moved.has(j))continue;
     const [name,,,marks,up,attention]=group[j];
     const [,x,z,yaw]=marks.at(-1);
     const notice=smooth(t,attention-1.39,attention+.51);
     const eye=turnAngle(atan2(-x,-z)-yaw);
     const age=clock-attention,beat=clock*(1.52+.075*j)+2.4*j;
     const ear=sin(beat*.65),steg=name==='stegokid';
     const glance=steg?.39*(smooth(t,55.5,56.6)-smooth(t,57.7,58.8)):0;
     // A slight stagger in the nod passes the little call from one calf
     // to the next. Let weight, breathing and head tilts continue at Fin.
     const ask=Math.exp(-((age-1.32)**2)*2.32);
     const nod=Math.exp(-((clock-65.07-.24*j)**2)*4.8);
     const dip=.071*sin(beat)*(1-.47*notice)-up*notice-.114*ask+.1*nod;
     const turn=glance+(eye*1.36+.045*ear+(name==='calf'?.205:name==='stripe'?.165:0))*notice+.21*cos(.83*beat)*(1-notice);
     const roll=(.105+.077*notice)*ear*notice+.066*ask;
     a.visit(t,dt,dip,turn,roll,clock);
   }
   for(const [j,when,voice,rate] of calls){
     if(t<when||t>when+1.7)continue;
     const calf=herd[j],u=cue(voices,calf.bones.Skull,voice,t-when,rate,j===2?.92:.78);
     calf.tilt('Skull',-.094*sin(Math.PI*u));
   }
 }
 visit.leaders=herd.slice(0,3).map(a=>a.actor);
 return visit;
}
