// All distances are local metres. Collision, the chart and the rendered
// footpaths share the same seed, floor and landmark footprints.
import * as T from 'three';

export const {sin,cos,PI,hypot,atan2,abs,max,min,sqrt}=Math;
export const {smoothstep:s,lerp,clamp}=T.MathUtils;
export const V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x),TAU=PI*2;
export function sequence(seed){
  return (a=0,b=1)=>lerp(a,b,((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296);
}

export const sites=[
  {id:'meadow',title:'Cherry’s Meadow',entry:[0,1],aim:[0,-5]},
  {id:'hive',title:'Honey Lantern Hall',entry:[28,-23],aim:[28,-38],pitch:-.242,lens:.762,portraitLens:.654,playZoom:[1.344,1.174]},
  {id:'bells',title:'Bluebell Choir',entry:[-33,-23],aim:[-31.19,-27.42],pitch:-.071,lens:.887,portraitLens:.485},
  {id:'picnic',title:'Toadstool Tea',entry:[-35,21],aim:[-39,26],pitch:-.019,lens:1.016,portraitLens:.713,playZoom:[1.73,1.162],playHeight:1.17},
  {id:'pond',title:'Nectar Lily Pond',entry:[4,27],aim:[8,39],pitch:.063},
  {id:'sunflowers',title:'Sunflower Watch',entry:[36,19],aim:[45,25],pitch:-.231,portraitLens:.384},
  {id:'seeds',title:'Dandelion Drift',entry:[3,-46],aim:[1,-57],pitch:-.167}
];
export const bells=Array.from({length:7},(_,i)=>{
  const a=(i-3)*.417;
  return {x:-34+7.13*sin(a),z:-30-6.21*cos(a),h:3.27+i*.45,hz:[330,370,415,494,554,659,740][i]};
});
export const pond=[8,39,11.91,8.42],level=.11;
export const seedHeads=[[-5,-55,4.62],[-1,-58,6.43],[4,-56,5.32],[6,-62,3.16],[10,-57,4.16],[-8,-52,2.64]];
export const sunflowers=[[45,25,6.97],[42,29,4.73],[47,19,4.07],[49,23,5.27],[39,31,3.69],[52,17,4.91]];
export const paths=[
  [[0,-5],[4.37,-14],[19,-16],[27,-23],[28,-38],[28,-51],[21,-58],[12,-54],[3,-46]],
  [[0,-5],[-3.67,-14],[-19,-18],[-33,-23],[-34,-30],[-25,-29],[-21,-39],[-11,-43],[3,-46]],
  [[0,-5],[-8,3],[-18,7],[-29,15],[-35,21],[-30,30],[-20,35],[-9,32],[4,27]],
  [[0,-5],[11,1],[21,8],[31,11],[36,19],[32,25],[21,29],[14,26],[4,27]],
  [[0,-5],[1,4],[-2,17],[4,27]],[[27,-23],[35,-17],[40,-4],[36,19]],
  [[-33,-23],[-37,-12],[-33,1],[-35,21]],
  [[-20,35],[-9,49],[4,54],[22,51],[31,42],[32,25]],
  [[40,-4],[55,-11],[65,-24],[59,-42],[45,-54],[28,-51]]
];
const segments=[];
for(const path of paths){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[tx,tz]=path[i],dx=tx-x,dz=tz-z;
    segments.push({x,z,dx,dz,inv:1/(dx*dx+dz*dz)});
  }
}
export function pathGap(x,z){
  let closest=Infinity;
  for(const p of segments){
    const dx=x-p.x,dz=z-p.z,t=clamp((dx*p.dx+dz*p.dz)*p.inv,0,1);
    closest=min(closest,(dx-p.dx*t)**2+(dz-p.dz*t)**2);
  }
  return sqrt(closest);
}
const terraces=[[28,-38,12,1.31],[-34,-31,9.6,2.61],[-39,26,8.8,1.73],[45,25,10.1,3.43],[1,-57,11.83,7.36]];
export function reach(x,z){
  const theta=atan2(z+5,x);
  return 86+4.22*sin(5*theta+.26)+2.61*cos(9*theta)+1.57*sin(17*theta);
}
export function bank(x,z){
  return (hypot((x-8)/pond[2],(z-39)/pond[3])-1)*8.42+.391*sin(.51*x+.41*z)+.23*sin(.71*z-.34*x);
}
export function ground(x,z){
  const d=hypot(x,z+5);
  if(d<6.09)return -.012;
  const roll=1.44+.79*sin(x*.079+z*.15)+.541*sin(z*.19-.133*x)+.51*cos(z*.118+x*.25);
  let y=max(.526,roll+.162*cos(x*.63+z*.519)+.14*sin(.499*z-.11*x));
  y+=2.31*s(d,51,77)+1.37*sin(.147*x+.56)*s(d,31,71);
  y=max(.54,y);
  y+=5.12*s(d-reach(x,z),-7.4,4.31);
  for(const [a,b,w,h] of terraces){
    const dist=(x-a)**2+(z-b)**2;
    if(dist<(w+17)**2)y=lerp(h,y,s(sqrt(dist),w,w+(h>5?16.92:9.71)));
  }
  // Feather Dandelion Drift into the *outside* of the skep only.
  // A full terrain cell beyond the wall stays level on the stereo grid.
  const loft=(x-28)**2+(z+38)**2;
  if(loft<18**2)y=lerp(1.31,y,s(sqrt(loft),10.57,18));
  if(z>22&&z<56&&x>-14&&x<31){
    const k=bank(x,z);
    if(k<5.3)y=lerp(-1.17,lerp(max(y,.95),y,s(k,2.7,5.3)),s(k,-4.43,5.3));
  }
  return lerp(-.012,y,s(d,6.09,17.62));
}
export function floor(x,z){return hypot(x,z+5)<=reach(x,z)?ground(x,z):null}

export const solids=[[-39,26,2.09]];
export const conductor=[-31.19,-27.42,atan2(-1.81,4.42)];
for(const u of [-1.557,0,1.551]){
  const [x,z,a]=conductor;
  solids.push([x+u*cos(a),z-u*sin(a),u?.483:.674]);
}
export const buttonCaps=[[-4.01,-.232,1.16],[-2.2,3.83,.884],[-1.33,4.56,.71],[3.3,3.82,1.39],[4.21,3.71,.67]];
for(const [x,z,h] of buttonCaps)solids.push([x-39,z+26,h*.59]);
export const picnicStools=[];
for(const a of [.39,1.58,2.91,4.19,5.09]){
  const x=-39+3.19*sin(a),z=26+3.19*cos(a);
  picnicStools.push([x,z,a]);solids.push([x,z,.83]);
}
for(const {x,z} of bells)solids.push([x,z,.56]);
for(const [x,z] of [...seedHeads,...sunflowers])solids.push([x,z,.41]);
export const seats=[[1.4,39.3,1.71],[5.7,34.9,1.61],[11.3,39.1,1.93],[14.3,34.8,1.39],[7.7,42.9,1.61]];
// Offset cameras can see the outside wall through the door at one end
// while the horse has already passed through at the other. Let visitors
// look around freely away from the arches and ease into the passage.
export function ridePan(x,z){
  const d=hypot(x-28,abs(z+38)-8.54);
  return s(d,8.05,21);
}
// Keep the open doors in front and behind the hive exactly centred.
export function wall(x,z,r){
  const d=hypot(x-28,z+38);
  return abs(x-28)>2.43-r&&abs(d-8.54)<r+.75;
}
export const trees=[
  [-7.58,-7.91,7.1],[8.36,-8.26,7.6],[-8.7,1.8,6.61],[9.4,3.43,6.2],
  [-16.08,-14.37,7.69],[14.23,-18.59,7.16],[37,-31,9.67],[17,-34,6.93],
  [-44,19,7.9],[-41,32,7.4],[-32,29.42,6.71],[1,48,8.7],[22,40,6.43],[-4,35,7.93],
  [49,8,7.72],[39,34,7.16],[-40,-21,7.13],[-17,-34,7.81]
];
for(const [x,z,h] of trees)solids.push([x,z,.107*h]);
export function clear(x,z,r=.38){
  if(hypot(x,z+5)>reach(x,z)-r||wall(x,z,r))return false;
  if(z>24&&z<55&&x>-13&&x<29&&ground(x,z)<level+.17+.213*r)return false;
  for(const [a,b,w] of solids)if((x-a)**2+(z-b)**2<(r+w)**2)return false;
  return true;
}
const rnd=sequence(5685);
function free(x,z,w){
  if(!clear(x,z,w)||pathGap(x,z)<2.29+w)return false;
  if(hypot(x,z+5)<8.62+w||(z<-9&&z>-33&&abs(x)<5.03+w))return false;
  for(const [a,b,r] of terraces)if((a-x)**2+(b-z)**2<(r+w+.39)**2)return false;
  for(const {entry,aim} of sites){
    if(hypot(x-entry[0],z-entry[1])<w+5.91||hypot(x-aim[0],z-aim[1])<w+4.41)return false;
  }
  return true;
}
for(let i=0;i<780&&trees.length<83;i++){
  const x=rnd(-79,79),z=rnd(-84,74),h=rnd(5.75,10.93);
  if(!free(x,z,.48*h))continue;
  trees.push([x,z,h]);solids.push([x,z,.094*h]);
}
export const daisies=[
  [-5.32,-11.4,3.31,0],[-6.32,-10.86,4.43,1],[-4.72,-12.58,1.93,2],
  [5.51,-11.19,3.81,1],[7.11,-11.68,2.28,3],[6.91,-9.45,2.87,2],
  [-7.41,-4.93,2.26,2],[6.84,-4.67,2.04,0],[-3.8,-17.54,1.76,3],[3.33,-19,2.4,1],
  [-52,18,5.27,1],[-43.71,24.42,4.29,3],[-35.89,31.09,4.17,2],
  [33.21,18.79,2.83,1],[17.24,31.91,2.91,2],[-7,37,3.43,1]
];
for(const [x,z,h] of daisies)solids.push([x,z,h*.079]);
for(let i=0;i<1260&&daisies.length<196;i++){
  const x=rnd(-79,79),z=rnd(-84,74),h=rnd(1.66,5.91);
  if(!free(x,z,.31*h))continue;
  daisies.push([x,z,h,Math.floor(rnd(0,5))]);solids.push([x,z,.075*h]);
}
export const crags=[];
for(let i=0;i<351&&crags.length<43;i++){
  const x=rnd(-84,84),z=rnd(-89,79),r=rnd(1.53,4.27);
  if(!free(x,z,r))continue;
  crags.push([x,z,r]);solids.push([x,z,r]);
}
