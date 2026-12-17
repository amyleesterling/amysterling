// Aurora Fjord uses the original rose bridge, gate, grazing area and
// orchard. Beyond them the snow opens into a much larger valley.
import * as T from 'three';
import {hill,landAt,orchards} from './ranges.js?v=rooted57';

export const {PI,sin,cos,hypot,sqrt,atan2,abs,max,min,pow}=Math;
export const {smoothstep:s,lerp,clamp}=T.MathUtils;
export const V=(...p)=>new T.Vector3(...p),C=c=>new T.Color(c),TAU=2*PI;
export function seed(v){
  return (a=0,b=1)=>lerp(a,b,((v=(Math.imul(v,1664525)+1013904223)>>>0)+.5)/4294967296);
}
export const sites=[
  {id:'crossing',title:'Solstice Crossing',entry:[0,1],aim:[0,-5]},
  {id:'palace',title:'Frostglass Palace',entry:[48,-25],aim:[48,-54],pitch:-.366,lens:.739},
  {id:'skate',title:'Silver Skate Pond',entry:[-37,-25],aim:[-44,-36],pitch:.061},
  {id:'seals',title:'Lantern Seal Cove',entry:[-47,16],aim:[-53,19],pitch:.11},
  {id:'birches',title:'The Lantern Wood',entry:[7,44],aim:[10,56],pitch:-.076},
  {id:'fort',title:'Snowball Keep',entry:[46,17],aim:[56,26],pitch:-.063},
  {id:'lights',title:'Northern Lights Ridge',entry:[-14,-68],aim:[-14,-78],pitch:-.267}
];
export const routes=[
  [[0,-5],[5,-10],[8,-14],[14,-22],[23,-29],[37,-31],[48,-30],[48,-25],[48,-41],[48,-54],[48,-69],[40,-76],[23,-73],[7,-65],[-14,-68]],
  [[0,-5],[-6,-8],[-13,-10],[-20,-16],[-30,-26],[-37,-25],[-44,-36],[-34,-51],[-14,-68]],
  [[0,-5],[-12,-3],[-22,4],[-35,10],[-44,16],[-47,16],[-39,29],[-37,41],[-27,50],[-13,48],[7,44]],
  [[0,-5],[-3,7],[0,16],[5,29],[7,44],[11,57],[17,68],[30,65],[47,54],[46,40],[46,17],[32,5],[23,-4],[15,-7],[0,-5]],
  [[-37,-25],[-48,-22],[-55,-8],[-42,1],[-44,16]],
  [[-14,-68],[2,-51],[4,-36],[5,-28],[7,-23],[14,-22]],
  [[-44,-36],[-61,-37],[-68,-49],[-54,-63],[-37,-67],[-14,-68]],
  [[-37,41],[-44,55],[-34,67],[-18,73],[1,72],[17,68]],
  [[48,-30],[61,-24],[67,-12],[59,2],[46,17]],
  [[7,44],[22,43],[37,34],[46,40]],
  [[46,17],[52,10],[66,14],[77,22],[74,36],[61,44],[47,54]],
  [[48,-51],[37,-51],[21,-45],[7,-34],[4,-36]],
  [[48,-51],[63,-51],[72,-46],[73,-31],[61,-24]]
];
export const fjordRide=[
  [0,-5],[-6,-8],[-13,-10],[-20,-16],[-30,-26],[-37,-28],[-44,-36],[-34,-51],
  [-14,-68],[7,-65],[23,-73],[40,-76],[48,-69],[48,-54],[48,-41],[48,-30],
  [61,-24],[67,-12],[59,2],[46,17],[45,30],[38.3,34.5],[22,43],[7,44],
  [-13,48],[-27,50],[-37,41],[-39,29],[-47,16],[-35,10],[-22,4],[-12,-3],
  [0,-5]
];
const roads=routes.flatMap(route=>route.slice(1).map(([a,b],j)=>{
  const [x,z]=route[j],dx=a-x,dz=b-z;
  return {x,z,dx,dz,inv:1/(dx*dx+dz*dz)};
}));
export function pathGap(x,z){
  let closest=Infinity;
  for(const q of roads){
    const dx=x-q.x,dz=z-q.z,t=clamp((dx*q.dx+dz*q.dz)*q.inv,0,1);
    closest=min(closest,(dx-q.dx*t)**2+(dz-q.dz*t)**2);
  }
  return sqrt(closest);
}
export const ice=.741,tide=.059;
export function rink(x,z){
  const a=atan2(z+36,x+44);
  return (hypot((x+44)/14.61,(z+36)/10.83)-1)*10.83+.413*cos(a*5)+.231*sin(a*7);
}
export function cove(x,z){
  const inlet=(hypot((x+70)/20.61,(z-18)/17.61)-1)*17.61;
  const sound=hypot(max(0,x+71),z-21)-12.241;
  return min(inlet,sound)+1.21*sin(.27*x+.184*z)+.719*sin(.531*z-.175*x)+.31*cos(.843*x+.327*z);
}
export function reach(x,z){
  const a=atan2(z+5,x);
  return 98.26+4.712*sin(7*a+.31)+2.41*cos(12*a-.54)+1.34*sin(17*a);
}
const shelves=[
  [48,-54,21.37,2.717],[-44,-36,16.4,.973],[-14,-77,12.64,8.216],
  [10,56,11.78,3.16],[56,26,13.61,2.13],[-46,16,11.41,.791]
];
export function height(x,z){
  const r=hypot(x,z+5);
  if(r<=21)return hill(x,z);
  let y=1.374+.643*sin(x*.133+z*.111)+.48*cos(z*.136-x*.218)+.41*sin(z*.097-.14*x);
  y+=.23*cos(.46*x-.231*z)+.179*sin(.347*z+.313*x);
  y+=s(r,41,81)*(2.53+1.37*cos(.181*x+.067*z)+1.663*sin(.135*z-.071*x));
  y+=s(r-reach(x,z),-13.1,6.14)*(7.31+2.34*sin(x*.241-z*.133));
  y=max(.393,y);
  for(const [cx,cz,w,h] of shelves){
    const d=(cx-x)**2+(cz-z)**2;
    const margin=h>6?21.87:11.64;
    if(d<(w+margin)**2)y=lerp(h,y,s(sqrt(d),w,w+margin));
  }
  if(x<-21&&z<-13){
    const k=rink(x,z);
    if(k<4.39)y=lerp(ice-.061,max(.971,y),s(k,.017,3.671));
  }
  if(x<-32&&z>-13&&z<54){
    const k=cove(x,z);
    if(k<8.61)y=lerp(tide-1.83,lerp(.93,y,s(k,2.63,8.51)),s(k,-5.41,2.67));
  }
  return r>=26.41?y:lerp(hill(x,z),y,s(r,21,26.41));
}
export function floor(x,z){
  if(hypot(x,z+5)>reach(x,z))return null;
  if(x<-33&&z>-12&&z<54&&height(x,z)<tide+.14)return null;
  if(x<-21&&z<-13&&rink(x,z)<1.43)return max(height(x,z),ice)+.012;
  return landAt(x,z,height);
}
export const obstacles=[[56,26,3.16],[-14,-78,2.56],[12.41,56.174,.853],[7.28,53.681,.611]];
export const pillars=[];
for(const sign of [-1,1]){
  for(let k=0;k<5;k++){
    const x=48+sign*7.16,z=-42-6*k;
    pillars.push([x,z,k,sign]);obstacles.push([x,z,1.13]);
  }
  for(const z of [-43,-65])obstacles.push([48+sign*13.36,z,3.16]);
}
export const banks=[];
for(let j=0;j<15;j++){
  const a=atan2(9,10)+(j-7)*.237;
  const x=56+8.11*cos(a),z=26+8.11*sin(a);
  banks.push([x,z,a]);obstacles.push([x,z,j===0||j===14?2.16:1.08]);
}
export const birches=[];
for(let j=0;j<61;j++){
  const a=j*2.399,d=6.11+(j%7)*1.731;
  const x=10+cos(a)*d,z=56+sin(a)*d;
  if(pathGap(x,z)<2.06||z<53&&x>3&&x<16)continue;
  birches.push([x,z,6.17+2.13*sin(a*5)]);obstacles.push([x,z,.34]);
}
export const guard=[...orchards.map(([x,z,h])=>[x,z,.145*h]),...orchards.map(([x,z,h])=>[x+1.32,z,.086*h])];
export function clear(x,z,r=.38){
  const d=hypot(x,z+5);
  if(d<=21)return landAt(x,z)!==null;
  if(d>reach(x,z)-r||floor(x,z)===null)return false;
  if(x<-32&&z>-13&&z<54&&cove(x,z)<.211+.884*r)return false;
  if(d<27)for(const [a,b,w] of guard)if((x-a)**2+(z-b)**2<(r+w)**2)return false;
  for(const [a,b,w] of obstacles)if((x-a)**2+(z-b)**2<(r+w)**2)return false;
  return true;
}
const rand=seed(1290003);
export const trees=[
  [42,-34,6.21],[54,-34,7.11],[35,-40,9.16],[61,-37,8.41],[-53,-28,7.12],
  [-41,20,8.07],[-48.7,10.17,7.84],[52,16,8.34],[51,35,8.94]
],crags=[];
for(const [x,z,h] of trees)obstacles.push([x,z,h*.083]);
function vacant(x,z,r){
  if(hypot(x,z+5)<26+r||pathGap(x,z)<1.47+r||rink(x,z)<2.11+r)return false;
  if(!clear(x,z,r)||cove(x,z)<1.47+r)return false;
  for(const [a,b,w] of shelves)if((x-a)**2+(z-b)**2<(r+w)**2)return false;
  if(abs(x-48)<8&&z<-28&&z>-45)return false;
  return !sites.some(({entry:[a,b]})=>hypot(x-a,z-b)<r+5.17);
}
for(let i=0;i<3341&&trees.length<221;i++){
  const x=rand(-94,94),z=rand(-99,89),h=rand(4.21,11.83);
  if(!vacant(x,z,h*.189))continue;
  trees.push([x,z,h]);obstacles.push([x,z,h*.073]);
}
for(let i=0;i<645&&crags.length<39;i++){
  const x=rand(-94,94),z=rand(-99,89),r=rand(2.36,4.71);
  if(!vacant(x,z,r))continue;
  crags.push([x,z,r]);obstacles.push([x,z,r]);
}
export const rideViews={skate:[-31,4,16],lights:[43,4,18,.62],birches:[56,3,18],fort:[16,3,22],seals:[21,5,22]};
