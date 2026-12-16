// Render, collision and navigation share the same local-space terrain.
import * as T from 'three';
const {sin,cos,hypot,atan2,PI,max,min,abs,sqrt}=Math;
const {smoothstep:s,lerp,clamp}=T.MathUtils;
export function sequence(seed){
  return (a=0,b=1)=>lerp(a,b,((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296);
}
export const starSites=[
  {id:'shore',title:'Twilight Landing',entry:[0,1],aim:[0,-7]},
  {id:'echo',title:'Singing Stones',entry:[-31,-23],aim:[-34,-34]},
  {id:'falls',title:'Moonveil Falls',entry:[-32,19],aim:[-32,36]},
  {id:'bridge',title:'Starfall Bridge',entry:[0,17],aim:[0,37]},
  {id:'orrery',title:'Orrery Point',entry:[33,14],aim:[42,21]},
  {id:'grove',title:'Glowcap Grove',entry:[30,-26],aim:[40,-38]}
];

export const waterY=-.48;
export const pools=[[0,-35,17.6,21.3],[0,33,17,10.8],[-32,30,9.3,7.7],
                    [39,-11,7.2,7.42],[-47,-4,8.09,8.37],[46,44,10.2,8.7]];
export function bank(x,z){
  let edge=Infinity;
  for(const [a,b,w,h] of pools){
    const d=(x-a)**2/(w*w)+(z-b)**2/(h*h);
    if(d>6)continue;
    edge=min(edge,(sqrt(d)-1)*min(w,h));
  }
  return edge+.44*sin(x*.59+z*.48)+.42*sin(.19*z-.32*x)+.29*cos(.23*x+sin(z*.59));
}
function extent(x,z){
  const a=atan2(z+5,x);
  return 89+2.7*cos(7*a+.2)+3.3*sin(10*a)+2.65*cos(17*a);
}

export function causewayX(z){return 1.66*sin((z-17)*.145)}
export function causewayY(z){return .44+2.58*s(z,15,31)*(1-s(z,35,51))}
function bridgeGap(x,z){
  return max(abs(x-causewayX(z))-2.47,abs(z-33)-16);
}

export const starChimes=[262,294,330,392,440,523,588].map((hz,i)=>{
  const a=(i-3)*.43;
  const x=-34+6.7*sin(a),z=-31-6.35*cos(a);
  const color=[0xfd6da5,0xffb66a,0xffea82,0x68ffcc,0x5bdaff,0xa799ff,0xe790ff][i];
  return {x,y:1.34,z,hz,color,height:2.93+.43*i};
});

export const vaults=[
  // Centre, half span, height, azimuth, arch thickness and depth
  [-34,-31,10.72,14.2,.19,2.42,5.81],
  [-34,-41,9.96,17,.15,2.89,4.13],
  [-23,-14,7.11,11.85,-.82,1.83,3.65],
  [0,21,5.72,12.01,.14,1.37,2.45],
  [0,45,7.18,14.31,-.07,1.97,3.71],
  [37,-32,11.2,16.91,.77,2.61,5.92],
  [48,-47,12.9,19.3,.74,4,5.19],
  [-32,33,13.1,20.12,-.05,3.91,6.26],
  [-51,9,16.6,20.14,-1.21,3.93,5.51],
  [26,10,7.87,14.75,-1.03,1.67,3.33],
  [62,41,16.73,21.1,.47,3.51,5.14],
  [25,-43,7.23,13.6,.84,2.64,3.74],
  [-57,-51,14.01,22.14,.32,3.72,6.32],
  [6,57,15.74,21.28,-.61,3.05,4.12],
  [-62,-17,17.34,27.14,-.61,5.52,8.72]
];

const trails=[
  [[0,-5],[-13,-12],[-22,-16],[-31,-23],[-34,-31],[-35,-44],[-27,-54],[-12,-63],[8,-65],[23,-57],[32,-44],[40,-38]],
  [[0,-5],[14,-12],[22,-16],[30,-26],[40,-38],[56,-32],[60,-18],[55,2],[42,21]],
  [[0,-5],[-14,5],[-24,11],[-32,19],[-43,19],[-53,26],[-52,38],[-35,46],[-16,48],[-1,49]],
  [[0,-5],[14,3],[23,9],[33,14],[42,21],[31,31],[24,41],[14,49],[-1,49]],
  [[-31,-23],[-34,-11],[-29,2],[-24,11]],[[30,-26],[25,-11],[24,1],[23,9]],
  [[0,-5],[0,17],[1.45,26],[.71,36],[-1.49,46],[-1,49]]
];
const segments=[];
for(const path of trails)for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[a,b]=path[i],u=a-x,v=b-z;
  segments.push({x,z,u,v,inv:1/(u*u+v*v)});
}
export function trail(x,z){
  let d=Infinity;
  for(const q of segments){
    const u=x-q.x,v=z-q.z,t=clamp((u*q.u+v*q.v)*q.inv,0,1);
    d=min(d,(u-q.u*t)**2+(v-q.v*t)**2);
  }
  return sqrt(d);
}

export function cavernY(x,z){
  const r=hypot(x,z+5);
  if(r<=6.51)return -.012;
  const wav=.61*sin(.19*z+.1*x)*cos(.13*x)+.43*cos(.12*x-.29*z);
  const grain=.117*sin(x*.62+z*.376)+.062*cos(z*.82-.49*x);
  let h=.91+wav+grain+.49*sin(x*.159+.6);
  h=lerp(h,1.34,1-s(hypot(x+34,z+31),7.5,15.3));
  h=lerp(h,4.73,1-s(hypot(x-42,z-21),8,23));
  h=lerp(h,1.79,1-s(hypot(x-40,z+38),7.43,13));
  h=max(.23,h);
  h+=6.72*s(r-extent(x,z),-9.1,4.9);
  const shore=bank(x,z);
  if(shore<6.4)h=lerp(-1.12,max(.27,h),s(shore,-3.4,6.4));
  if(z>12&&z<54)h=lerp(causewayY(z),h,s(bridgeGap(x,z),.05,2.16));
  return lerp(-.012,h,s(r,6.51,14.22));
}
export function starFloor(x,z){
  return hypot(x,z+5)>extent(x,z)?null:cavernY(x,z);
}

const barriers=[];
export const clusters=[],rocks=[];
for(const [x,z,w,h,a,r,d] of vaults){
  for(const side of [-1,1]){
    for(const y of [-.62,0,.62])barriers.push([x+side*w*cos(a)-d*y*sin(a),z+side*w*sin(a)+d*y*cos(a),r*1.19]);
  }
}
for(const q of starChimes)barriers.push([q.x,q.z,.70]);
barriers.push([42,21,3.11],[-32,36,5.77]);
export function starClear(x,z,r=.38){
  if(hypot(x,z+5)+r>extent(x,z))return false;
  if(cavernY(x,z)<waterY+.13+r*.13)return false;
  for(const [px,pz,rad] of barriers)if((x-px)**2+(z-pz)**2<(r+rad)**2)return false;
  return true;
}

function open(x,z,r){
  if(hypot(x,z+5)<r+6.87||abs(x)<r+6&&z<-9)return false;
  if(abs(x)<r+3.6&&z>12&&z<51)return false;
  if(trail(x,z)<r+2.61||!starClear(x,z,r+.32))return false;
  if(hypot(x+34,z+31)<r+7.16||hypot(x-42,z-21)<r+7.95)return false;
  for(const {entry,aim} of starSites){
    if(hypot(x-entry[0],z-entry[1])<r+3.27||hypot(x-aim[0],z-aim[1])<r+3.64)return false;
  }
  return true;
}

function cluster(x,z,r,h,index){
  clusters.push({x,z,r,h,y:cavernY(x,z),index});
  barriers.push([x,z,r]);
}
const rnd=sequence(2961);
for(const side of [-1,1]){
  for(const [x,z,r,h,i] of [[7.96,-4.9,.96,2.59,0],[6.87,-9.6,1.12,3.61,1],[5.2,-13.14,.8,1.27,2],
      [11.32,-11.53,1.22,4.05,1],[8.22,-16.68,.75,2.12,0],[7.4,2.33,1.26,2.36,2],[4.76,5,.84,1.73,0]]){
    cluster(x*side,z,r,h*rnd(.71,1.23),i);
  }
}
for(let i=0;i<820;i++){
  const x=rnd(-84,84),z=rnd(-89,79),w=hypot(x,z+5);
  if(w>extent(x,z))continue;
  const outer=s(w,53,83);
  const r=rnd(1.27,3.17)+outer*1.89;
  if(!open(x,z,r))continue;
  const h=r*rnd(.43,1.45)+outer*rnd(1.48,7.12);
  rocks.push({x,z,r,h,y:cavernY(x,z)});
  barriers.push([x,z,r]);
}
for(let i=0;i<710;i++){
  const x=rnd(-77,77),z=rnd(-82,72),r=rnd(.52,1.89);
  if(hypot(x,z+5)>extent(x,z)||!open(x,z,r))continue;
  cluster(x,z,r,r*rnd(1.33,3.29),Math.floor(rnd(0,5)));
}
export const mushroomBeds=[];
for(let i=0;i<470&&mushroomBeds.length<31;i++){
  const u=rnd(-PI,PI),r=rnd(3.35,13.93),x=40+r*cos(u),z=-38+r*sin(u);
  if(trail(x,z)<2.25||!starClear(x,z,1.25))continue;
  mushroomBeds.push({x,z,h:rnd(2.48,7.16)});
  barriers.push([x,z,.72]);
}
