// The visible rim, guest pastures, ribbon decks and foot travel use the
// same local-space coordinates. A route may cross a seam in either direction.
import * as T from 'three';

export const {sin,cos,PI,atan2,hypot,min,max,abs,sqrt}=Math;
export const {smoothstep:s,lerp,clamp}=T.MathUtils;
export const V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x),TAU=PI*2;
export function sequence(seed){
  return (a=0,b=1)=>lerp(a,b,((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296);
}

const coordinates=[
  // Centre x, z, lawn height, east and north radius, cliff depth, pasture
  [0,-5,-.012,8.61,8.14,6.5,5.61],
  [-13.21,-19.6,3,8.7,7.79,9.23,3.17],
  [13.6,-24.8,4,8.65,8.42,11.1,3.12],
  [-48,-35,8.37,18.6,17.74,19.4,4.7],
  [-53,13,4.79,17.9,17.61,23.47,5.18],
  [0,49,10.2,23.41,20.01,24.36,8.7],
  [53,17,6.76,21.12,20.84,25.83,8.25],
  [61,-35,11.4,21.67,19.1,25.54,6.81]
];
export const isles=coordinates.map(([x,z,y,w,d,h,lawn],i)=>({i,x,y,z,w,d,h,lawn,bridges:[]}));
export const islesSites=[
  {id:'lark',title:'Lark’s Landing',entry:[0,1],aim:[0,-5]},
  {id:'berry',title:'Cloudberry Bluffs',entry:[-12.22,-16.8],aim:[-8.1,-18.21]},
  {id:'petal',title:'Petal Point',entry:[10.2,-19.86],aim:[8.78,-24.12]},
  {id:'mill',title:'Sunbeam Mill',entry:[-38,-28],aim:[-49,-36],pitch:-.214},
  {id:'springs',title:'Cloud Springs',entry:[-46,6],aim:[-53,17],pitch:-.09},
  {id:'carousel',title:'Carousel Court',entry:[-1,35.5],aim:[0,49],pitch:-.16},
  {id:'rose',title:'Rose Pavilion',entry:[39,9],aim:[53,17],pitch:-.268},
  {id:'kites',title:'Kite Festival',entry:[50,-31],aim:[67,-38],pitch:-.31}
];
export const pastures=[null,[-8,-18,3.01],[9,-24,3.29],[-42,-40,3.18],null,null,[47,25,3.69],null];

export function radius(q,a){
  const k=q.i*1.317;
  const irregular=.064*sin(3*a+k)+.046*cos(5*a-1.38*k)+.032*sin(8*a+1.63*k)+.022*cos(13*a+.53*k);
  return (1+irregular)/hypot(cos(a)/q.w,sin(a)/q.d);
}

export const bridges=[];
function link(a,b,curve,arch,width){
  const start=isles[a],end=isles[b],dx=end.x-start.x,dz=end.z-start.z;
  const distance=hypot(dx,dz),angle=atan2(dz,dx),ux=dx/distance,uz=dz/distance;
  const front=radius(start,angle),back=radius(end,angle+PI);
  const left=max(a===0?5.68:3.25,front-min(front*.31,3.87));
  const right=back-min(back*.31,3.87);
  const x=start.x+left*ux,z=start.z+left*uz,span=distance-left-right;
  const bridge={a,b,x,z,ux,uz,span,width,curve,arch,phase:bridges.length*.64};
  bridges.push(bridge);start.bridges.push(bridge);end.bridges.push(bridge);
}
link(0,1,-.77,.17,1.42);
link(0,2,1.38,.31,1.44);
link(1,3,1.77,.83,1.72);
link(2,7,-2.46,.91,1.73);
link(3,4,-1.41,.65,1.57);
link(4,5,3.61,2.18,1.96);
link(5,6,-3.49,2.22,1.95);
link(6,7,1.9,.89,1.62);
link(0,5,3.45,1.36,1.71);

function bend(q,u){return q.curve*sin(PI*u)**2*(1+.34*cos(TAU*u+q.phase))}
function elevation(q,u){
  const start=isles[q.a],end=isles[q.b];
  // Keep the silk level where it sits on the overlapping turf. Ease
  // into a near-linear central climb rather than a steep parabolic hump.
  const t=clamp((u-.17)/(q.a===0?.61:.66),0,1),e=.149;
  const f=(t<e?t*t/(2*e):t>1-e?1-e-(1-t)**2/(2*e):t-e*.5)/(1-e);
  return lerp(start.y,end.y,f)+q.arch*sin(PI*t)**2+.039;
}
export function deck(q,u,v=0){
  const d=q.span*u,b=bend(q,u)+v;
  return V(q.x+q.ux*d-q.uz*b,elevation(q,u),q.z+q.uz*d+q.ux*b);
}

export function footpath(island,x,z){
  let d=Infinity;
  for(const q of island.bridges){
    const a=x-island.x,b=z-island.z;
    const u=(q.a===island.i?1:-1)*(a*q.ux+b*q.uz);
    if(u>=0)d=min(d,abs(b*q.ux-a*q.uz));
  }
  return d;
}
export function pasture(q,x,z){
  const f=pastures[q.i];
  return f?hypot(x-f[0],z-f[1])-f[2]:Infinity;
}
export function lawn(q,x,z){
  const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz);
  if((d<=q.lawn&&q.i!==4)||pasture(q,x,z)<.02)return q.y;
  const a=atan2(dz,dx),f=d/radius(q,a);
  const wave=.46*sin(.41*x+.19*z)+.34*cos(.6*z-.31*x)+.17*sin(.94*x+.71*z);
  const grade=s(d,q.lawn,q.lawn+2.96)*s(pasture(q,x,z),.07,1.78);
  const land=wave*(q.i===0?.23:q.i<3?.54:.81)-.35*s(f,.84,1);
  const path=s(footpath(q,x,z),1.6,3.83);
  let y=q.y+land*grade*path;
  if(q.i===4){
    const creek=abs(x+53-1.05*sin((z-13)*.36));
    const pool=hypot((x+53)/5.66,(z-17)/4.87);
    const river=min(pool,max(creek/2.19,(16-z)*.81));
    y=lerp(4.18,y,s(river,.74,1.33));
  }
  return y;
}

export function islandGap(q,x,z){
  const a=x-q.x,b=z-q.z;
  return radius(q,atan2(b,a))-hypot(a,b);
}
function strip(x,z,r){
  for(const q of bridges){
    const a=x-q.x,b=z-q.z;
    const u=(a*q.ux+b*q.uz)/q.span;
    if(u<-1e-10||u>1+1e-10)continue;
    const v=b*q.ux-a*q.uz-bend(q,u);
    if(abs(v)<q.width-r)return elevation(q,u);
  }
  return null;
}
export function islandAt(x,z,r=0){
  for(const q of isles){
    if(abs(x-q.x)>1.18*q.w||abs(z-q.z)>1.18*q.d)continue;
    if(islandGap(q,x,z)>=r)return q;
  }
  return null;
}
export function islesFloor(x,z){
  const deck=strip(x,z,0);
  if(deck!==null)return deck;
  const q=islandAt(x,z);
  return q?lawn(q,x,z):null;
}
export const trees=[
  [-18.87,-18.04,4.83,0],[-15.77,-24.19,3.51,0],[-16.51,-15.79,2.86,0],
  [17.21,-28.77,5.42,1],[13.57,-30.44,4.09,1],[19,-22.38,3.29,1],
  [-54,-24,5.4,0],[-59,-29,4.91,0],[-39,-45,5.79,0],
  [-60,9,6.81,2],[-61,17,5.17,2],[-44,19,4.77,2],
  [-11,36,4.83,1],[10,38,6.77,0],[-3,63,5.29,1],[7,61,4.6,0],
  [42,22,4.61,1],[57,28,5.08,1],[65,16,4.56,1],[53,4,5.38,1],
  [53,-44,4.53,0],[68,-44,5.76,0],[73,-32,4.61,0],[52,-23,4.75,2]
];
export const barriers=[[-49,-36,3.43],[-54,-40,.79],[-47,-46,.79],[-46,-27,.1],[0,49,5.32]];
for(let i=0;i<10;i++){
  const a=i*TAU/10;
  barriers.push([53+5.39*sin(a),17+5.39*cos(a),.57]);
}
for(const [x,z,h] of trees)barriers.push([x,z,.13*h]);
export function islesClear(x,z,r=.38){
  if(strip(x,z,r)!==null)return true;
  const q=islandAt(x,z,r+.12);
  if(!q||q.i===4&&lawn(q,x,z)<4.57)return false;
  for(const [a,b,w] of barriers)if((a-x)**2+(b-z)**2<(r+w)**2)return false;
  return true;
}

// The closed line leaves from the middle of the pasture and rejoins
// along the same heading. Arc-length sampling keeps the ride steady.
export const islesFlight=new T.CatmullRomCurve3([
  [-1,0,-4],[-1,1.47,-10],[-2,5.38,-19],[-7,9.8,-31],
  [-18,14.52,-43],[-35,16.78,-53],[-54,17.41,-54],[-68,15.7,-41],
  [-74,13.98,-23],[-73,13,-2],[-63,13.31,16],[-44,14.53,28],
  [-28,16.54,45],[-15,18.21,63],[3,19,70],[21,18,66],
  [35,16,50],[55,15,41],[74,16.1,30],[85,17.3,12],
  [85,18.42,-11],[79,19.7,-34],[67,21.63,-53],[48,20,-61],
  [34,17.7,-52],[28,15.1,-40],[27,13.4,-26],[29,12.8,-9],
  [29,13.5,6],[23,13.2,19],[12,12.3,24],[3,10.48,20],[-1,6.41,12],[-1,2.17,4],[-1,.7,.21]
].map(p=>V(...p)),true);
islesFlight.arcLengthDivisions=2800;
