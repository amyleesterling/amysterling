// Coordinates are local metres, +Y up. The lanes and column footprints
// are shared by the drawing and collision systems at every quality level.
import * as T from 'three';

const {cos,sin,PI,sqrt,hypot,atan2,abs,max,min}=Math;
const {smoothstep:s,lerp,clamp}=T.MathUtils;
const V=(x,y,z)=>new T.Vector3(x,y,z);
export function stream(seed){
  return (a=0,b=1)=>lerp(a,b,((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296);
}
export const reefSites=[
  {id:'cove',title:'Ondine’s Cove',entry:[0,1],aim:[0,-5]},
  {id:'hall',title:'Nacre Hall',entry:[12,-18],aim:[12,-31]},
  {id:'crown',title:'The Pearl Crown',entry:[6,-51],aim:[3,-59]},
  {id:'pass',title:'Coral Pass',entry:[-33,-37],aim:[-33,-27]},
  {id:'mantas',title:'Manta Gardens',entry:[-26,8],aim:[-30,19]},
  {id:'grotto',title:'Moonbell Grotto',entry:[16,28],aim:[28,28]}
];

function edge(x,z){
  const t=atan2(z+5,x);
  return 82+4.6*sin(6*t+.3)+3.1*sin(11*t)+2.6*cos(17*t);
}

export function sandHeight(x,z){
  const r=hypot(x,z+5),rise=s(r,7.31,12.43);
  if(!rise)return -.05;
  const a=.54*sin(x*.113+z*.06)+.51*cos(z*.17-.04*x)+.19*sin(.34*x+.19*z);
  const b=.081*cos(.64*z+sin(x*.71))+.042*sin(.93*x-z*.51);
  let h=-.05+rise*(a+b)+8.3*s(r-edge(x,z),-9.4,4.8);
  for(const [px,pz,rx,rz,y] of pads){
    const d=max(abs(x-px)-rx,abs(z-pz)-rz);
    if(d<5.8)h=lerp(y,h,s(d,.08,5.8));
  }
  return h;
}
const pads=[[12,-31,8.4,11.6,.12],[3,-59,5,4,-.62],[-33,-28,5,3,.09],
  [-31,-18,5,3,.12],[28,28,12,6,-.49],[-30,20,12,12,-.31]];
export function reefFloor(x,z){
  return hypot(x,z+5)>edge(x,z)?null:sandHeight(x,z);
}

const waypoints=[[11.5,-16],[12,-24],[12,-32],[12,-41],[7,-50],[-6,-51],
  [-22,-46],[-32,-37],[-33,-28],[-31,-18],[-26,-6],[-26,8],[-30,19],[-26,30],
  [-8,38],[7,34],[17,28],[28,28],[40,28],[51,15],[48,-4],[34,-11],[21,-9],[14.5,-10]];
const loop=new T.CatmullRomCurve3(waypoints.map(([x,z])=>V(x,0,z)),true);
loop.arcLengthDivisions=960;
export const circuitSeconds=108;
export function swimLane(t){
  const p=loop.getPointAt(T.MathUtils.euclideanModulo(t/circuitSeconds,1));
  p.y=sandHeight(p.x,p.z);
  return p;
}

const course=loop.getSpacedPoints(524);
function distanceSq(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  const f=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
  return (x-a[0]-dx*f)**2+(z-a[1]-dz*f)**2;
}
function open(x,z,r){
  if(hypot(x,z+5)<7.48+r)return false;
  for(const a of course)if((a.x-x)**2+(a.z-z)**2<(2.95+r)**2)return false;
  for(const {entry,aim} of reefSites){
    if(distanceSq(x,z,[0,-5],entry)<(r+1.92)**2||distanceSq(x,z,entry,aim)<(r+2.14)**2)return false;
  }
  for(const [px,pz,rx,rz] of pads)if(abs(x-px)<rx+.85*r&&abs(z-pz)<rz+.85*r)return false;
  return true;
}

// Rows of nacre columns, natural coral gates and the circular ray court.
export const hall=[-9,-3,3,9];
export const gates=[[-33,-28,4.93,7.3],[-31,-18,5.43,8.8]];
export const court=[];
export const grotto=[20,25.2,30.5,36];
const solids=[[3,-59,3.65]];
for(let i=-2;i<=2;i++)solids.push([3+3.9*sin(i*.36),-62.32,.73]);
for(const side of [-1,1]){
  for(const z of hall)solids.push([12+side*4.47,z-31,1.03]);
  for(const [x,z,r] of gates)solids.push([x+r*side,z,1.86]);
  for(const x of grotto)solids.push([x,28+side*5.08,2.14]);
  for(let i=1;i<grotto.length;i++){
    solids.push([.5*(grotto[i-1]+grotto[i]),28+side*5.08,1.17]);
  }
}
for(let i=0;i<16;i++){
  const a=i*PI/8,x=-30+11.2*sin(a),z=20+11.2*cos(a);
  if(course.some(p=>(p.x-x)**2+(p.z-z)**2<17.7))continue;
  if(distanceSq(x,z,[0,-5],[-30,19])<12)continue;
  court.push([x,z,a]);
  solids.push([x,z,1.05]);
}

export const ridges=[];
function ridge(x,z,r,h){
  ridges.push({x,z,y:sandHeight(x,z),r,h});
  solids.push([x,z,r*1.012]);
}
for(const [x,z,r,h] of [
  [-9.8,-6.5,2.13,1.5],[-7.53,-10.5,1.71,1.73],[-7.14,-14.94,2.77,3.46],
  [7.88,-8.3,1.05,.85],[6.47,-13.25,1.42,1.14],[2.45,-16.83,1.43,1.37],[-1.77,-19.5,2.46,2.1],[4,-17.5,1.4,1.35],[-9.7,-15.7,2.24,2.8],[-8.7,-12.8,2.65,2.42],[-12.7,-11.4,3.34,4.25],
  [-4.27,-15.3,1.86,1.2],[8.91,-4.63,1.51,1.12],[10.22,-1.8,2.24,2.39],
  [-5.48,3.74,1.77,1.11],[5.33,4.46,2.28,1.6],[-3.52,-21.93,3.83,3.22],
  [17.63,-15.25,2.58,2.6],[-17.4,-18.8,4.58,6.8],[-13.17,3.7,3.38,2.35],
  [19.9,10.5,4.8,6.05],[11,9,3,3.9],[8,15,2,1.9]
])if(open(x,z,r))ridge(x,z,r,h);

const pick=stream(141793);
for(let k=0;k<19;k++){
  const side=k%2?-1:1,z=-42+k*1.94;
  const x=-32+2.1*sin(.16*z+3)+side*pick(7.8,9.62);
  const r=pick(2.65,4.12);
  if(open(x,z,r))ridge(x,z,r,pick(4,9.4));
}
for(let i=0;i<2600&&ridges.length<169;i++){
  const x=pick(-86,86),z=pick(-91,81),d=hypot(x,z+5),r=pick(1.41,d<24?3.24:5.27);
  if(d>edge(x,z)-.28*r||!open(x,z,r))continue;
  if(ridges.some(q=>(q.x-x)**2+(q.z-z)**2<(.78*(q.r+r))**2))continue;
  const wall=s(d,53,84);
  ridge(x,z,r,r*pick(.43,1.59)+wall*pick(2,6.6));
}
export function reefClear(x,z,r=.38){
  if(hypot(x,z+5)+r>edge(x,z))return false;
  for(const [px,pz,rad] of solids)if((x-px)**2+(z-pz)**2<(rad+r)**2)return false;
  return true;
}
// Fade a dark contact zone onto the sand without one shadow plane per
// rock. Only used during mesh construction.
export function occlusion(x,z){
  let occlusion=0;
  for(const [px,pz,r] of solids){
    const d=(px-x)**2+(pz-z)**2;
    if(d>(r+2.65)**2)continue;
    occlusion=max(occlusion,1-s(sqrt(d),.64*r,1.3*r+.93));
  }
  return occlusion;
}
