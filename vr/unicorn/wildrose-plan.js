// One terrain function under the cliffs, falls, bridges, walking controls
// and chart. The spring drops south through four crossing points.
import * as T from 'three';
export const {PI,sin,cos,hypot,sqrt,atan2,abs,min,max,pow}=Math;
export const {smoothstep:s,lerp,clamp}=T.MathUtils;
export const V=(...p)=>new T.Vector3(...p),C=c=>new T.Color(c),TAU=2*PI;
export function seed(v){
  return (a=0,b=1)=>lerp(a,b,((v=(Math.imul(v,1664525)+1013904223)>>>0)+.5)/4294967296);
}
export const course=z=>-17+4.33*sin(.105*z+.31)+1.31*sin(.181*z-.8);
export const width=z=>3.74+.679*sin(.187*z)+.347*cos(.477*z);
export const waterline=z=>.156+3.37*(1-s(z,-57,-24))+.84*(1-s(z,-19,3))+.536*(1-s(z,9,34));
export const millRun=x=>28.61+1.406*sin(.141*x+.317);
export const rainbowRun=x=>-21.18+1.18*cos(.21*x+.316);
const crest=x=>-15.96+.791*sin(x*.51);
const spring=course(-57);
export const levelGround=[
  [spring,-65,7.1,waterline(-57)+1.23],[-46,32,8.7,2.73],[38,-36,8.6,5.31],
  [44,20,8.1,1.851],[-53,-16,7.7,3.61],[-49,-44,7.3,7.21]
];
export const sites=[
  {id:'glade',title:'Briar’s Glade',entry:[0,1],aim:[0,-5]},
  {id:'veil',title:'The Hidden Veil',entry:[-13,-64],aim:[-13,-55],pitch:-.091},
  {id:'rapids',title:'Kingfisher Rapids',entry:[-11,8],aim:[-13,18],pitch:.19},
  {id:'rainbow',title:'Rainbow Stair',entry:[-46,-10],aim:[-53,-23],pitch:-.217},
  {id:'den',title:'Foxglove Hollow',entry:[-44,25],aim:[-46,32],pitch:.091},
  {id:'arbor',title:'The Rose Arbor',entry:[37,-25],aim:[38,-37],pitch:-.087},
  {id:'mill',title:'Willow Mill',entry:[32,21],aim:[42,23],pitch:-.193,lens:.726}
];

export const spans=[
  {x:course(-38),z:-38,axis:0,len:10.7,half:2.09,arch:1.23},
  {x:course(8),z:8,axis:0,len:10.1,half:2.01,arch:1.71},
  {x:course(49),z:49,axis:0,len:10.71,half:1.98,arch:1.13},
  {x:12,z:millRun(12),axis:1,len:8.71,half:1.93,arch:1.41},
  {x:-37,z:rainbowRun(-37),axis:1,len:8.1,half:1.96,arch:1.13}
];
export function timber(q,u,v=0){
  const y=waterline(q.z)+1.18+q.arch*(1-u*u);
  return q.axis?V(q.x-v,y,q.z+u*q.len):V(q.x+u*q.len,y,q.z+v);
}
function path(q,start=true){const p=timber(q,start?-1:1);return [p.x,p.z]}
const [north,center,south,east,west]=spans;
export const routes=[
  [[0,-5],[4,-15],[1,-25],[-1,-38],path(north,false),path(north),[-37,-43],[-48,-44],[-62,-39],[-68,-23],[-63,-9],[-46,-10]],
  [[1,-25],[6,-42],[1,-52],[2,-63],[-8,-64],[-13,-64],[-26,-64],[-32,-54],[-37,-43]],
  [[0,-5],[12,-9],[23,-20],[37,-25],[38,-33],[38,-41],[42,-49],[36,-61],[21,-57],[6,-42]],
  [[37,-25],[54,-17],[59,1],[53,9],[41,10],[32,21],[23,16],[12,18],path(east),path(east,false),[19,46],[31,51],[47,47],[59,38],[61,23],[53,9]],
  [[0,-5],[10,1],[23,16]],
  [[0,-5],[.2,8],path(center,false),[-11,8],path(center),[-36,5],[-46,-10]],
  [path(north),path(west),path(west,false),[-37,-10],[-46,-10]],
  [[-36,5],[-34,15],[-44,25],[-38,37],path(south),path(south,false),[3,48],[19,46]],
  [[-46,-10],[-59,4],[-60,22],[-55,35],[-52,49],[-38,57],path(south)],
  [[0,-5],[1,6],[7,14],path(east)],[[32,21],[35,16],[41,10]]
];
const segments=routes.flatMap(route=>route.slice(1).map(([tx,tz],i)=>{
  const [x,z]=route[i],dx=tx-x,dz=tz-z;
  return {x,z,dx,dz,inv:1/(dx*dx+dz*dz)};
}));
export function pathGap(x,z){
  let closest=Infinity;
  for(const p of segments){
    const dx=x-p.x,dz=z-p.z,t=clamp((dx*p.dx+dz*p.dz)*p.inv,0,1);
    closest=min(closest,(dx-p.dx*t)**2+(dz-p.dz*t)**2);
  }
  return sqrt(closest);
}
export function bank(x,z){
  const c=course(z),d=abs(x-c);
  let gap=hypot(d,max(-57-z,0,z-70))-width(z);
  if(z<-43)gap=min(gap,(hypot((x-spring)/8.341,(z+53)/6.31)-1)*6.31);
  if(z<-4&&z>-34){
    gap=min(gap,hypot(max(0,c-x,x+5.31),z-crest(x))-1.336,
      hypot(x+5.84,z+16.18)-3.421);
    gap=min(gap,hypot(max(0,-53-x,x-c),z-rainbowRun(x))-1.72,
      (hypot((x+53)/7.79,(z+21)/4.76)-1)*4.76);
  }
  if(z>16&&z<41){
    gap=min(gap,hypot(max(0,c-x,x-44),z-millRun(x))-1.84,
      (hypot((x-45)/9.31,(z-28.73)/5.041)-1)*5.041);
  }
  return gap+.233*sin(.42*x+.771*z)+.186*cos(1.36*x-.56*z);
}
export function reach(x,z){
  const a=atan2(z+5,x);
  return 86.1+3.58*cos(5*a)+1.94*sin(12*a)+1.15*cos(17*a);
}
export function ground(x,z,gap=bank(x,z)){
  const d=hypot(x,z+5);
  if(d<6.11)return -.012;
  const level=waterline(z);
  let y=level+1.271+.93*sin(.141*x+.097*z)+.627*sin(.319*z-.04*x)+.431*cos(.081*z-.321*x);
  y+=.21*cos(.61*x+.511*z)+.139*sin(.716*x-.43*z);
  y+=s(d,44,81)*(3.071+2.67*sin(.112*x+.061*z)+1.76*cos(.11*z-.132*x));
  y+=9.45*s(d-reach(x,z),-10.3,4.831);
  y=max(y,level+.467);
  for(const [cx,cz,r,h] of levelGround){
    const dd=(cx-x)**2+(cz-z)**2;
    if(dd<(r+11)**2)y=lerp(h,y,s(sqrt(dd),r,r+11));
  }
  y=lerp(level-1.57,lerp(level+1.32,y,s(gap,1.61,7.43)),s(gap,-3.87,3.63));
  for(const q of spans){
    const dx=abs(q.x-x),dz=abs(q.z-z);
    const k=max((q.axis?dz:dx)-q.len,(q.axis?dx:dz)-q.half);
    if(k<4.31)y=lerp(y,waterline(q.z)+1.18,s(gap,.77,4.26)*(1-s(k,.17,4.31)));
  }
  return lerp(-.012,y,s(d,6.11,11.64));
}
export function floor(x,z){
  if(hypot(x,z+5)>reach(x,z))return null;
  for(const q of spans){
    const dx=abs(q.x-x),dz=abs(q.z-z);
    const u=(q.axis?dz:dx)/q.len;
    if(u<=1&&(q.axis?dx:dz)<q.half)return waterline(q.z)+1.18+q.arch*(1-u*u);
  }
  return ground(x,z);
}
export const solids=[
  [-46.7,33,3.16],[44,19.91,4.34],[44,24.16,1.87],[40.18,22.49,1.21],[40.18,24.49,1.17],[40.18,26.49,1.14],
  [-6,-20.42,3.49],[-3.34,-19.32,2.18],[-9.41,-19.34,2.61],
  [spring,-71,3.23],[spring-6.43,-70.35,3.39],[spring+6.41,-70.35,3.21],
  [spring+9.37,-58.57,2.81],[spring-9.37,-58.57,2.81],
  [-53,-26,8.62],[-45.33,-23.73,2.51],[-60.61,-23.73,2.67],
  [40.33,33.71,2.781],[42.03,32.27,1.73],[37.93,34.1,1.71],[55,30,3.89],[56,25,3.21],[51.83,29.73,2.31]
];
export const arborPosts=[];
for(let j=0;j<6;j++){
  const z=-28.64-2.76*j,x=38+.66*sin(j*1.11);
  arborPosts.push([x,z,j]);
  for(const side of [-1,1])solids.push([x+3.71*side,z,.663]);
}
export function clear(x,z,r=.41){
  if(hypot(x,z+5)>reach(x,z)-r)return false;
  for(const q of spans){
    const dx=abs(q.x-x),dz=abs(q.z-z);
    const u=q.axis?dz:dx,v=q.axis?dx:dz;
    if(u>q.len+.29+r)continue;
    if(v<q.half-r-.17)return true;
    if(v<q.half+r+.17)return false;
  }
  if(bank(x,z)<1.11+r)return false;
  for(const [cx,cz,w] of solids)if((x-cx)**2+(z-cz)**2<(r+w)**2)return false;
  return true;
}
const rand=seed(849338);
export const cherries=[
  [6.47,-8.52,5.61],[-6.83,-5.78,5.53],[-12.3,-13.19,5.61],
  [4.34,-21.71,7.43],[11.68,-19.42,8.34],[-8.87,-32.14,7.43],
  [31,-31,7.41],[44,-29,8.02],[31,-42,7.91],[45,-42,8.11],
  [-55.9,-13.4,5.51],[-40.41,-6.11,5.71],[-54.11,29.44,7.93],
  [28.61,24.17,7.16],[52.84,14.61,8.21],[-22.1,-8.33,7.51]
],firs=[],boulders=[];
for(const [x,z,h] of cherries)solids.push([x,z,h*.113]);
function free(x,z,w){
  if(hypot(x,z+5)<9.61+w||!clear(x,z,w))return false;
  if(pathGap(x,z)<2.29+w||bank(x,z)<1.26+w)return false;
  if(x>-13&&x<7&&z<-3&&z>-22)return false;
  for(const q of sites){
    const [a,b]=q.entry,[p,k]=q.aim;
    if(hypot(x-a,z-b)<6.61+w||hypot(x-p,z-k)<6.41+w)return false;
  }
  return true;
}
for(let j=0;j<1720&&firs.length<198;j++){
  const x=rand(-84,84),z=rand(-89,79),h=rand(5.61,14.37);
  if(!free(x,z,h*.226))continue;
  firs.push([x,z,h]);solids.push([x,z,h*.061]);
}
for(let j=0;j<1210&&boulders.length<61;j++){
  const x=rand(-84,84),z=rand(-89,79),r=rand(1.27,3.83);
  if(!free(x,z,r))continue;
  boulders.push([x,z,r]);solids.push([x,z,r]);
}
