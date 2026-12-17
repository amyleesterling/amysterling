// Palace elevations, stairs and landings in metres. Each room has a
// continuous walking route from the long bridge to the high bell tower.
import * as T from 'three';
const {abs,max,min,hypot,sin,PI}=Math;
const {clamp}=T.MathUtils;
export const V=(...v)=>new T.Vector3(...v);
export const hall=2.88,terrace=9.36,summit=14.16;
export const front=7,archEnd=61;
export function bridgeLevel(z){
  const u=clamp((z-front)/(archEnd-front),0,1);
  return -3.6*u+1.62*sin(PI*u);
}
export const sites=[
 {id:'forecourt',title:'Briar’s courtyard',entry:[0,.5],aim:[0,-5],marker:[12,-3]},
 {id:'castle',title:'Waterfall Bridge',entry:[8.32,69.1],aim:[-.3,-15],pitch:-.212,lens:1.074,portraitLens:.647},
 {id:'rosewalk',title:'The rose steps',entry:[0,4.5],aim:[0,-24],pitch:-.248,lens:.765,portraitLens:.491},
 {id:'ballad',title:'Hall of Three Wishes',entry:[0,-22.8],aim:[0,-43],pitch:-.229,lens:1.044,portraitLens:.677},
 {id:'library',title:'The story library',entry:[-18.84,-29],aim:[-24,-29],pitch:-.017,lens:.918,portraitLens:.469},
 {id:'watermusic',title:'Music of the Falls',entry:[17.77,-29],aim:[24,-29],pitch:-.065,lens:1.054,portraitLens:.535},
 {id:'summit',title:'The bell tower',entry:[0,-48.55],aim:[0,-56.2],pitch:-.123,lens:.941,portraitLens:.647},
 {id:'fallsview',title:'Rainbow balcony',entry:[-18.54,5.78],aim:[-11.28,15.8],pitch:.177,lens:.792,portraitLens:.59}
];
export const routes=[
 [[8.32,69.1],[0,64.8],[0,7],[0,-5],[0,-29],[0,-37]],
 [[-26,-29],[26,-29]]
];
export const trees=[];
for(const d of [-1,1]){
  routes.push([[0,2.2],[d*12,2.2],[d*23.83,1.1],[d*23.83,-13],[d*22,-20.1],[d*22,-29]],
   [[d*16,-29],[d*16,-52],[0,-52]]);
  for(const [x,z,h] of [[9.74,-2,6.97],[15.94,-8.9,7.94],[28.2,-6.6,6.36],[13.83,64.11,6.32],[9.1,73.86,7.89]])
    trees.push([x*d,z,h*.46,'#ff9abf']);
}
// Flat landings at both ends and at each turn. The camera rides the
// incline through the centres of the treads to avoid bobbing in VR.
export const stairRun=(z,from,to,bottom,top)=>bottom+(top-bottom)*clamp((z-from)/(to-from),0,1);
export function floor(x,z){
  const a=abs(x);
  if(z>=61&&z<76&&a<16)return -3.6;
  if(z>front&&z<archEnd&&a<=4.4)return bridgeLevel(z);
  if(z<=front&&z>=-12&&a<=31)return 0;
  if(z<-12&&z>=-19){
    if(a<=7.44)return stairRun(z,-12,-19,0,hall);
    if(a>=19&&a<=27)return stairRun(z,-12,-19,0,hall);
    return null;
  }
  if(z<=-19&&z>=-38&&a<=31)return hall;
  if(z<-38&&z>=-44&&a<=10)return hall;
  if(z<-38&&z>=-50&&a>=12.27&&a<=19.73)return stairRun(z,-38,-50,hall,terrace);
  if(z<=-50&&z>=-57&&a<=19.73)return stairRun(a,12.27,6.36,terrace,summit);
  if(hypot(x,z+53)<6.5)return summit;
  return null;
}

export const columns=[],solids=[];
export const towerFeet=[];
for(const side of [-1,1]){
  for(const [a,z] of [[5.34,-50.04],[2.57,-47.78],[5.34,-56.48],[2.57,-58.18]]){
    towerFeet.push([a*side,z]);columns.push([a*side,z]);
  }
  for(const x of [19.63,26.45])columns.push([x*side,-19.2]);
}
for(const d of [-1,1]){
 for(let j=0;j<=4;j++)columns.push([7.85*d,-19-6*j]);
 for(const x of [10.11,30.3])for(const z of [-24,-34])columns.push([x*d,z]);
 for(const z of [-19.7,-37.32])for(const x of [14.6,27.99])columns.push([d*x,z]);
 for(const z of [-12,6.38])for(const x of [20.25,29.75])columns.push([d*x,z]);
 for(const z of [-43,-24])solids.push([d*9.46,z,1.38]);
 solids.push([d*22.46,-29,1.57],[d*11.94,-17,4.416],[28.9*d,-17,1.28]);
}
for(const [x,z]of trees)solids.push([x,z,.84]);
for(const [x,z]of columns)solids.push([x,z,.68]);
solids.push([0,-54.16,1.18],[0,-38.3,1.41]);
const walls=[];
function wall(x,z,w,d){walls.push([x,z,w*.5,d*.5])}
wall(0,-43.73,20,.65);
for(const d of [-1,1]){
  wall(7.31*d,-19.21,6.64,.65);
  wall(10.04*d,-21.97,.55,5.94);wall(10.04*d,-38.39,.55,11.15);
  wall(30.66*d,-28.5,.75,19.32);
  wall(29*d,-19.21,4.36,.68);wall(14.39*d,-19.21,9.72,.68);
  wall(11.1*d,-37.81,3.12,.72);wall(25.2*d,-37.81,11.69,.72);
  wall(16*d,-55.69,5.43,.51);
  wall(29.51*d,-29,1.49,16.9);
  wall(16.13*d,-20.07,4.626,1.072);
  wall(24.91*d,-36.99,10.462,1.402);
  // Hedges and the two spillways stand off the main crossing.
  wall(13.2*d,5.51,8.16,3.21);
  wall(13.66*d,-5.04,11.36,3.72);
  wall(27.83*d,-5.4,4.31,8.11);
}
export function clear(x,z,r=.41){
  const y=floor(x,z);
  if(y===null)return false;
  const R=r+.17;
  for(let i=0;i<8;i++){
    const a=PI*i/4,h=floor(x+R*Math.cos(a),z+R*Math.sin(a));
    if(h===null||abs(y-h)>.98*R+.12)return false;
  }
  if(z>7.1&&z<60.88&&abs(x)>3.86-r)return false;
  for(const [u,v,w] of solids)if((u-x)**2+(v-z)**2<(w+r)**2)return false;
  for(const [u,v,w,d] of walls)if(abs(u-x)<w+r&&abs(v-z)<d+r)return false;
  return true;
}
// Do not pick a carpet behind a wall, or land on a stair one cannot see.
export function obstructed(origin,point){
  const dx=point.x-origin.x,dz=point.z-origin.z,distance=hypot(dx,dz);
  if(distance<.45)return false;
  for(let i=.32;i<distance;i+=.24){
    const x=origin.x+dx*i/distance,z=origin.z+dz*i/distance;
    if(!clear(x,z,.02))return true;
  }
  return false;
}
