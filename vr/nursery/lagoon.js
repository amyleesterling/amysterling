import {MathUtils} from 'three';
import {steps} from './steps.js?v=lagoon1';

const ease=MathUtils.smoothstep;
const shore=[.21,-1.65,-1.41],near=[-1.04,-.925,-.32];

// The first broadside is long enough to see the whole sail and tail.
// A short diagonal approach brings the face over the shallow shelf, then
// the adult steps backwards to let the youngsters pass.
export function wade(h){
 const forward=steps([
   [0,...shore,2.31],[5.33,-.52,-1.43,-1.06,1.64],
   [11.26,...near]
 ],h,.367);
 const reverse=steps([
   [0,...shore,3.82],[10.28,...near]
 ],h,.329);
 return (actor,age)=>{
   const t=age%27;
   return t<16.72?forward(actor,t):reverse(actor,27-t);
 };
}

export function investigate(t,actor,eye,point,turn){
 const u=t%27;
 const look=ease(u,7.89,11.44)-ease(u,15.71,19.46);
 const lean=.44*(ease(u,7.33,10.34)-ease(u,17.69,20.55))+.56*(ease(u,10.17,12.55)-ease(u,14.59,17.93));
 if(look||lean){
   // Aim from the head, with a hard limit on the neck twist when the
   // visitor stands by the river or walks past the shoulder.
   point.copy(eye);
   actor.worldToLocal(point);
   const angle=MathUtils.clamp(Math.atan2(point.x,point.z-3.25),-.61,.73);
   turn('Neck',.125*lean,.32*look*angle,0);
   turn('UpperNeck',.178*lean,.36*look*angle,0);
   const tip=ease(u,11.93,13.16)-ease(u,13.62,15.02);
   turn('Skull',.143*lean,.32*look*angle,.174*tip);
 }
 // Draw the wrists up while the little sails pass underneath.
 const clear=ease(u,7.14,10.52)-ease(u,18.07,20.3);
 for(const side of ['L','R']){
   turn(side+'Arm',.28*clear,0,(side==='L'?-.19:.19)*clear);
   turn(side+'Hand',-.16*clear,0,0);
 }
 // Let the distal paddle lag the turn of the shoulders.
 const sway=(x)=>.117*(ease(x,2.55,4.8)-ease(x,5.04,6.35))
  +.187*(ease(x,7.19,10.51)-ease(x,10.64,12.98))
  -.207*(ease(x,16.9,19.4)-ease(x,20.26,23.57));
 turn('Tail',0,sway(u),0);
 turn('TailTip',0,sway(u-.6),0);
}
