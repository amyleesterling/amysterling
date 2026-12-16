// Cherryblossom Court shares the original crossing, resident pasture,
// orchard and portal with Aurora Fjord. The western river feeds three
// ponds. All four new stone bridges use this same deck for XR and walking.
import * as T from 'three';
import {hill,landAt} from './ranges.js?v=cloud13c';

export const {PI,sin,cos,hypot,sqrt,atan2,abs,max,min,pow,round}=Math;
export const {smoothstep:s,lerp,clamp}=T.MathUtils;
export const V=(...p)=>new T.Vector3(...p),C=c=>new T.Color(c),TAU=2*PI;
export function seed(v){
  return (a=0,b=1)=>lerp(a,b,((v=(Math.imul(v,1664525)+1013904223)>>>0)+.5)/4294967296);
}
export const sites=[
  {id:'blossom',title:'Petal Crossing',entry:[0,1],aim:[0,-5]},
  {id:'pagoda',title:'Vermilion Pagoda',entry:[48,-22],aim:[48,-56],pitch:-.319,lens:.73},
  {id:'dragon',title:'The Jade River',entry:[-34,-39],aim:[-52,-39],pitch:-.136},
  {id:'moon',title:'Moon Gate Bridge',entry:[-23,8],aim:[-46,8],pitch:-.126},
  {id:'cranes',title:'Crane Island',entry:[-50,48],aim:[-52,55],pitch:.03},
  {id:'tea',title:'Peony Tea House',entry:[42,22],aim:[52,32],pitch:-.073},
  {id:'fans',title:'Peach Blossom Orchard',entry:[6,48],aim:[7,60],pitch:-.046}
];
export const courtRide=[
  [0,-5],[6,-6],[13,-7],[20,-10.5],[24,-14],[29,-21],[40,-26],[50,-30],[56,-33],[55,-37],
  [45,-35],[32,-35],[22,-42],[13,-50],[2,-55],[-10,-57],[-24,-56],[-31,-51],[-33,-42],
  [-32,-30],[-34,-20],[-31,-8],[-25,2],[-26,7],[-32,8],[-39,8],[-48,8],[-61,8],[-67,8],
  [-73,13],[-72,23],[-74,37],[-75,48],[-71,54],[-65,54],[-59,54],[-52,54],[-44,54],
  [-37,54],[-30,54],[-21,52],[-9,49],[4,46],[17,42],[30,34],[38,26],[38,18],
  [32,10],[21,5],[14,2],[7,-2],[0,-5]
];
export const routes=[
  courtRide,
  [[0,-5],[-7,-5],[-14,-3],[-18,4],[-23,8],[-32,8]],
  [[0,-5],[6,-13],[12,-21],[22,-32],[32,-35],[42,-30],[48,-22],[48,-36],[48,-41.8]],
  [[48,-22],[57,-19],[66,-23],[75,-41],[71,-61],[55,-76],[32,-74],[13,-64],[2,-55]],
  [[-14,-3],[-24,-12],[-25,-28],[-34,-39],[-33,-42]],
  [[-31,-51],[-28,-61],[-31,-67],[-45,-67],[-62,-67],[-69,-67],[-79,-50],[-83,-32],[-74,-17],[-67,8]],
  [[-24,-56],[-23,-68],[-9,-81],[14,-84],[32,-74]],
  [[-33,-42],[-24,-38],[-17,-34],[-7,-26],[-6,-20]],
  [[0,-5],[2,6],[1,19],[5,31],[6,48],[7,53]],
  [[-23,8],[-24,23],[-31,38],[-30,54],[-21,70],[-7,76],[11,79],[29,66],[30,34]],
  [[-52,54],[-50,47]],[[38,26],[42,22],[47,24],[50,28]],
  [[38,18],[42,4],[48,-22]],[[57,-19],[70,5],[75,31],[66,49],[52,56],[29,66]]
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
export const level=.117;
export function shore(x,z){
  const channel=x+51.11-6.7*sin(.087*z);
  let bank=abs(channel)-8.213-.67*sin(.301*z);
  bank=min(bank,hypot((x+54.41)*1.034,z+39)-17.81,
    hypot((x+46.11)*1.43,z-8)-16.39,hypot(x+51.61,z-54)-16.731);
  const island=hypot(x+51,z-54)-8.347;
  return max(bank+.611*sin(.54*x+z*.323)+.327*cos(.816*z-x*.17),-island+.361*cos(.921*x+z*.637));
}
export const bridges=[
  {x:-46,z:-67,l:16,h:1.73,w:2.243},{x:-46,z:8,l:16,h:2.97,w:2.693},
  {x:-63.5,z:54,l:7.5,h:1.09,w:2.123},{x:-38.5,z:54,l:7.5,h:1.09,w:2.123}
];
export const paving=1.091;
export const deck=(q,u)=>paving+q.h*cos(PI*.5*u)**2+.033;
export const pagoda={x:48,z:-56,h:2.41,tier:5.713,run:4.901,start:14.21,half:1.817};
// Level out the last turn before it meets the solid upper terrace.
const rise=u=>pagoda.tier*(u+(2-u)*s(u,1.579,1.781));
export function climb(turn,d=0){
  const a=TAU*turn,r=pagoda.start-turn*pagoda.run+d;
  return V(pagoda.x+r*sin(a),pagoda.h+rise(turn),pagoda.z+r*cos(a));
}
// The climb is an inward spiral. Every footfall has a unique horizontal
// coordinate, including the top storey and the landing for the bell.
export function gallery(x,z){
  const q=pagoda,dx=x-q.x,dz=z-q.z,r=hypot(dx,dz);
  if(r>=q.start+q.half+.17)return q.h+.012;
  const p=atan2(dx,dz)/TAU;
  const u=p+round((q.start-r)/q.run-p);
  if(abs(dx)<2.021&&dz>q.start-.76&&(dx<0||dz>q.start+1.21))return q.h+.012;
  if(r<3.441||(u>1.986&&r<5.81))return q.h+2*q.tier+.012;
  const offset=r-(q.start-u*q.run);
  if(u<0&&offset>0)return q.h+.012;
  if(u<0||u>2||abs(offset)>q.half-.197)return null;
  return q.h+rise(u)+.012;
}
export function reach(x,z){
  const a=atan2(z+5,x);
  return 109.43+4.611*sin(6*a)+3.68*sin(11*a+.543)+2.11*cos(15*a);
}
const shelves=[
  [48,-56,19.717,pagoda.h],[-34,-39,3.647,1.57],[52,32,12.471,2.187],
  [7,60,12.31,2.747],[-23,8,6.91,1.21],[-69,8,6.71,1.463],[-73,54,6.81,1.361],[-74,36,8.41,2.184]
];
export function height(x,z){
  const r=hypot(x,z+5);
  if(r<=21)return hill(x,z);
  let y=1.316+.611*sin(x*.141+.12*z)+.479*cos(.163*z-.113*x);
  y+=.247*cos(x*.316+.459*z)+.146*sin(.529*x-.381*z);
  y+=s(r,39,94)*(3.62+1.63*sin(.177*x+.073*z)+1.219*cos(.138*z-.076*x));
  y+=s(r-reach(x,z),-12.417,7.32)*(6.74+3.19*sin(.251*x-.116*z));
  y=max(.317,y);
  for(const [cx,cz,w,h] of shelves){
    const d=(cx-x)**2+(cz-z)**2;
    if(d<(w+12.41)**2)y=lerp(h,y,s(sqrt(d),w,w+12.41));
  }
  if(x<-20){
    const gap=shore(x,z);
    y=lerp(paving,y,s(gap,1.871,9.871)*s(hypot(x+51,z-54),9,13));
    y=lerp(level-2.471,y,s(gap,-4.133,2.671));
    for(const q of bridges){
      const dx=abs(x-q.x),dz=abs(z-q.z);
      if(dx>q.l+5.37||dz>6.761)continue;
      const edge=s(dx,q.l-3.11,q.l-.34)*(1-s(dx,q.l+.41,q.l+5.37));
      y=lerp(y,paving,edge*(1-s(dz,q.w+.31,6.761)));
    }
  }
  return r>=26.91?y:lerp(hill(x,z),y,s(r,21,26.91));
}
export function floor(x,z){
  const d=hypot(x,z+5);
  if(d>reach(x,z))return null;
  if(d<=21)return landAt(x,z);
  if(hypot(x-pagoda.x,z-pagoda.z)<17.78)return gallery(x,z);
  for(const q of bridges){
    if(abs(z-q.z)>=q.w+.13||abs(x-q.x)>q.l)continue;
    return abs(z-q.z)<q.w-.201?deck(q,(x-q.x)/q.l):null;
  }
  if(x<-20&&height(x,z)<level+.123)return null;
  if(max(abs(x-z-20),abs(x+z-84))<7.61)return 2.187+.041+.012;
  return landAt(x,z,height);
}
export const obstacles=[
  [48,-56,.913],[52,32,1.531],[7,60,3.143],[2.783,59.153,.891],[11.217,59.153,.891],[-53.81,57.23,.74],[-50.33,57.74,.74]
];
for(const sign of [-1,1]){
  obstacles.push([-30.14,8+sign*3.371,.83],[-61.86,8+sign*3.371,.83]);
  obstacles.push([52+6.944*sign,32,.371],[52,32+6.944*sign,.371]);
}
export function clear(x,z,r=.38){
  const d=hypot(x,z+5);
  if(d<=21)return landAt(x,z)!==null;
  if(d>reach(x,z)-r||floor(x,z)===null)return false;
  for(const q of bridges){
    if(abs(x-q.x)<q.l-.2&&abs(z-q.z)<q.w+.41&&abs(z-q.z)>q.w-r-.071)return false;
  }
  if(abs(x-52)<9&&abs(z-32)<9){
    const u=abs(x-z-20)*Math.SQRT1_2,v=abs(x+z-84)*Math.SQRT1_2;
    if(abs(max(u,v)-4.91)<.131+r&&min(u,v)>2.711-r&&min(u,v)<4.97+r)return false;
  }
  for(const [a,b,w] of obstacles)if((x-a)**2+(z-b)**2<(r+w)**2)return false;
  return true;
}
const rand=seed(662001);
export const orchard=[],bamboo=[],karst=[];
function vacant(x,z,r){
  if(hypot(x,z+5)<27.611+r||pathGap(x,z)<1.871+r||shore(x,z)<2.113+r)return false;
  if(!clear(x,z,r+.231))return false;
  for(const [a,b,w] of shelves)if((x-a)**2+(z-b)**2<(r+w)**2)return false;
  if(abs(x-48)<11&&z<-17&&z>-42)return false;
  return !sites.some(({entry:[a,b]})=>hypot(x-a,z-b)<r+5.217);
}
for(let j=0;j<21;j++){
  const a=j*2.399,d=9.677+3.71*(j%3),x=7+d*cos(a),z=60+d*sin(a);
  if(z<56&&abs(x-6)<6||pathGap(x,z)<1.33)continue;
  orchard.push([x,z,rand(5.7,8.81)]);obstacles.push([x,z,.63]);
}
for(let j=0;j<948&&orchard.length<49;j++){
  const x=rand(-99,99),z=rand(-104,94);
  if(!vacant(x,z,3.741))continue;
  orchard.push([x,z,rand(5.27,8.217)]);obstacles.push([x,z,.71]);
}
for(let j=0;j<946&&bamboo.length<84;j++){
  const x=rand(-98,98),z=rand(-103,93);
  if(!vacant(x,z,1.971))continue;
  bamboo.push([x,z,rand(4.74,8.471)]);obstacles.push([x,z,.691]);
}
for(let j=0;j<731&&karst.length<49;j++){
  const x=rand(-103,103),z=rand(-108,98);
  if(!vacant(x,z,3.71))continue;
  karst.push([x,z,rand(1.74,3.61)]);obstacles.push([x,z,karst.at(-1)[2]]);
}
for(let j=0;j<8;j++){
  const a=(j+.5)*TAU/8;
  obstacles.push([pagoda.x+17.06*sin(a),pagoda.z+17.06*cos(a),.43]);
}
for(const k of [-1,1])obstacles.push([pagoda.x+k*2.34,pagoda.z,.244]);
export const rideViews={pagoda:[49,4,19,.85],dragon:[-64,3,22,.29],fans:[-53,2,15,.27],tea:[-61,9,22]};
