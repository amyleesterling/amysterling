import {bearing,roadZ} from './route.js?v=atlas1';

// Each clearing opens onto a second family's grazing or nesting grounds.
// [model, standing height in metres, lateral offset, depth, walking distance,
//  optional facing (1 right or -1 left)]. Negative offsets are left of a
// seated observer. A visit never sends an animal through the Jeep lane.
export const residents=[
 [['sorrel',1.49,-5.92,10.28,1.21]],
 [['stego',3.23,-6.44,12.85,1.49]],
 [['amber',5.04,-9.44,16.55,2.65]],
 [['frill',3.35,-9.92,17.2,1.87]],
 [['crest',2.24,6.59,11.31,1.34]],
 [['runner',2.66,6.82,11.86,2.42]],
 [['para',4.26,-7.02,14.45,1.76]],
 [['anky',2.31,-7.93,13.9,1.06]],
 [['pachy',1.84,-6.2,12,1.99],['psitta',1.21,5.41,10.53,2.33]],
 [['dilo',2.28,5.08,9.66,2.19],['pachy',1.71,-6.4,12,1.46]],
 [['dilo',2.36,-6.42,12.1,2.24],['psitta',1.22,4.13,9.29,1.86]],
 [['maia',3.41,-9.66,17.43,2.27]],
 [['brachiokid',5.76,-8.67,16.33,1.53]],
 [['deino',4.16,-7.64,14.76,2.28],['spino',4.75,9.76,17.1,1.41]],
 [['theri',4.21,-9.84,17.82,1.48],['spino',4.85,12.8,23.48,1.96]],
 [['deino',4.24,-11.35,19.25,1.62],['theri',4.54,11.2,22.3,1.65]],
 [['micro',1.08,0,6.2,0]],
 [['sino',1.07,2.66,5.51,1.86]]
];
const {sin,cos,abs,hypot}=Math;
export function pointAt(id,x,d){
 const yaw=bearing(id);
 return [cos(yaw)*x+sin(yaw)*d,roadZ(id)+sin(yaw)*x-cos(yaw)*d];
}

// Keep the trees out of the animals' path and the sightline between
// them and the vehicle. Low ferns can still break up the silhouettes.
const clearings=residents.flatMap((list,id)=>list.map(([name,h,x,z,travel])=>{
 const [gx,gz]=pointAt(id,x,z),span=Math.min(4.96,h*.93+travel*.37);
 return {gx,gz,start:roadZ(id),span};
}));
export function meadowView(x,z,margin=0){
 for(const {gx,gz,start,span} of clearings){
   if(abs(start-z)>31+margin||abs(x-gx)>Math.max(gx,span)+margin)continue;
   const t=Math.min(1,Math.max(.2,(gx*x+(gz-start)*(z-start))/(gx*gx+(gz-start)**2)));
   if(hypot(x-gx*t,z-start-(gz-start)*t)<span*t+margin)return true;
 }
 return false;
}
