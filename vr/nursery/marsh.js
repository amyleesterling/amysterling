import * as T from 'three';
import {steps} from './steps.js?v=tidal1';
import {floor} from './riverbed.js?v=tidal1';
import {smooth,V} from '../cretaceous/field.js';

export const pondId=key=>({stego:5,para:7,deino:14})[key];
export const feeding=(age,second)=>
  1-smooth(age%24,second?5.04:2.5,second?7.55:5.35)
   +smooth(age%24,second?18.35:20.33,second?21.46:23.67);

// The small crest in the middle starts the game. One youngster tests the
// lip of the pool, another splashes across and the youngest hops after it.
const places=[
 [[0,.18,3.15,-1.77,.46],[2.39,-1.2,2.59,-2.15,.41],[4.24,-1.3,2.61,2.83,1.36],
  [7.55,-.54,2.53,1.28,1.47],[11.24,.79,2.93,1.52,1.65],[14.47,.86,3.02,.24,.77],
  [17.26,.34,3.4,-1.07,.61],[21.78,.18,3.15,-1.77]],
 [[0,2.22,2.67,-.9,.62],[3.33,1.04,3.12,-1.53,.55],[5.88,.54,2.91,-2.96,.71],
  [9.3,1.7,2.26,1.68,1.8],[13.44,2.9,2.5,.9,1.41],[17.83,2.62,2.85,-.48,.48],
  [22.55,2.22,2.67,-.9]],
 [[0,-3.11,2.31,1.01,.23],[2.69,-2.53,2.74,.51,1.52],[5.91,-2.51,2.77,2.62,.31],
  [8.17,-2.27,2.11,2.43,.71],[11.27,-1.56,2.63,.87,.47],
  [14.82,-1.26,3.04,-.5,.95],[19.65,-2.91,2.68,-1.83,1.08],[23.94,-3.11,2.31,1.01]]
];
const hops=[[1.51,8.21,16.28],[3.67,11.61,19.43],[2.23,6.89,13.23]];

export function playAtPond(j,h){
 const kid=j>0&&j<4,second=j===4;
 const pose=second?[-2.16,-1.96,.52]:[1.73,-1.02,-.78];
 const walk=steps(kid?places[j-1]:[[0,...pose],[24,...pose]],h,kid?.42:.36);
 let compression=0,lift=0;
 return {
   position(actor,t){
     const age=t%24;
     const gait=walk(actor,age);
     compression=kid?.012:.08*feeding(age,second);lift=0;
     if(kid){
       for(const takeoff of hops[j-1]){
         const u=age-takeoff,flight=.351+.021*j;
         if(u<-.244||u>flight+.32)continue;
         // Free fall is in world metres. Tuck the legs, then load both
         // legs to absorb the landing before extending again.
         const g=9.81/actor.parent.scale.y;
         if(u>=0&&u<=flight)lift=.5*g*u*(flight-u);
         const bend=u<0?smooth(u,-.244,-.093)-smooth(u,-.093,0):
           smooth(u,flight-.035,flight+.085)-smooth(u,flight+.085,flight+.31);
         compression+=.085*bend;
       }
       gait.tuck=Math.min(1,lift*9);
     }
     return gait;
   },
   drop:()=>compression,hop:()=>lift
 };
}

// Sample the terrain independently for the two planted prints. Lifting
// the whole animal for a hop must not cause the solver to reach down.
export function groundIn(root){
 const p=V();
 root.updateMatrixWorld(true);
 return (x,z)=>{
   p.set(x,0,z).applyMatrix4(root.matrixWorld);
   return (floor(p.x,p.z)+.004-root.position.y)/root.scale.y;
 };
}

export function drink(t,j,kid,turn){
 const u=t%24;
 if(kid){
   const look=smooth(u,2.65+.24*j,3.7+.24*j)-smooth(u,7.38,9.74);
   const listen=smooth(u,11.8,13.42)-smooth(u,14.8,16.44);
   turn('Neck',-.31*look-.14*listen,.18*Math.sin(t*1.84),0);
   turn('Skull',-.22*look-.32*listen,.23*Math.sin(t*2.28+j),.18*look*Math.sin(2.45*t));
   return;
 }
 const second=j===4,f=feeding(u,second),a=second?7.6:5.45;
 const shake=smooth(u,a-.18,a+.08)-smooth(u,a+.18,a+.98);
 const tip=smooth(u,a,a+1.65)-smooth(u,10.84,12.7);
 const yaw=(second?-.27:.35)*tip+.11*shake*Math.sin((u-a)*17);
 // Rock the breast forward about the hips. Counter-rotate the thighs
 // so the grounded hind limbs don't follow the trunk into the water.
 const lean=.322*f;
 turn('Pelvis',lean,0,0);
 for(const side of ['L','R']){
   turn('Hind'+side+'Thigh',-lean,0,0);
   turn(side+'Arm',-.38*f,0,(side==='L'?1:-1)*.12*f);
 }
 turn('Tail',-.23*f+.03*tip,0,0);
 turn('Neck',.925*f-.16*tip,yaw*.29,0);
 turn('UpperNeck',.647*f-.10*tip,yaw*.34,0);
 turn('Skull',-.94*f+.17*tip,yaw*.37,.146*shake*Math.sin((u-a)*13.2));
}
