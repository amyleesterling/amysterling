// One continuous road. The track in the ground shader, the Jeep, planting
// clearances, bridges and visitor map all follow this same centreline.
import * as T from 'three';
import {V,smooth,add,batch,texture,group,shadow} from '../cretaceous/field.js';
import {level,banks,margin,pad} from './meadow-basin.js?v=range1';
import {islandHeight} from './island.js?v=range1';
export {pad};
const {sin,cos,abs,PI,atan2,hypot,min,max}=Math;
const controls=[
 [0,9.4],[-10,9.15],[-20,6.95],[-33,2.67],[-47,.05],[-56,0],[-76,0],
 [-130,-8],[-184,17],[-226,58],[-260,62],[-302,51],[-343,57],[-407,87],
 [-465,70],[-507,14],[-507,-48],[-507,-111],[-507,-173],[-507,-196],
 [-513,-219],[-504,-242],[-488,-261],[-488,-279],[-488,-329],[-488,-344],
 [-531,-370],[-529,-401],[-507,-455],[-512,-500],[-559,-546],
 [-536,-592],[-465,-602],[-389,-578],[-309,-585],[-259,-538],[-217,-512],[-152,-526],
 [-93,-602],[-37,-603],[30,-574],[88,-571],[159,-621],[213,-597],[233,-518],
 [270,-464],[346,-437],[404,-467],[463,-517],[527,-502],[564,-436],[520,-366],[520,-343],[520,-285],[520,-261],
 [525,-230],[490,-190],[424,-180],[344,-201],[284,-159],[237,-145],[192,-108],
 [192,-81],[192,-27],[192,-7],[243,27],[254,73],[213,101],[150,78],
 [85,29],[49,12],[34,9.4],[15,9.4]
];
const curve=new T.CatmullRomCurve3(controls.map(([x,z])=>V(x,0,z)),true);
curve.arcLengthDivisions=8192;
export const circuit=curve.getLength();
const along=(s,v)=>curve.getPointAt(T.MathUtils.euclideanModulo(s,circuit)/circuit,v);
const count=8*Math.ceil(circuit/8),ds=circuit/count;
const samples=Array.from({length:count},(_,i)=>along(i*ds));
export const trailPoints=samples.filter((_,i)=>i%5===0);
const cells=new Map(),key=(x,z)=>Math.floor(x/16)+Math.floor(z/16)*256;
for(const [i,p] of samples.entries()){
 const k=key(p.x,p.z);
 for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++){
   const bin=k+x+256*z;
   if(!cells.has(bin))cells.set(bin,[]);
   cells.get(bin).push(i);
 }
}
function closest(x,z,list){
 let best=Infinity,index=-1;
 for(const j of list){
   const p=samples[j],d=(x-p.x)**2+(z-p.z)**2;
   if(d<best){best=d;index=j}
 }
 return index;
}
export function nearestMetre(x,z){
 return closest(x,z,samples.keys())*ds;
}
// Signed cross-track offset. Linear projection between metre samples
// keeps the two tyre marks smooth, even at walking speed.
export function project(x,z){
 if(abs(x)>606||abs(z+260)>404)return null;
 const list=cells.get(key(x,z));
 if(!list)return null;
 const i=closest(x,z,list),p=samples[i],a=samples[(i+count-1)%count],b=samples[(i+1)%count];
 const tx=(b.x-a.x)/(-2*ds),tz=(b.z-a.z)/(-2*ds);
 const dx=x-p.x,dz=z-p.z;
 const shift=-dx*tx-dz*tz;
 return {offset:dx*tz-dz*tx,s:i*ds+shift,h:p.y+shift*(b.y-a.y)/(2*ds)};
}
// Cut a level shoulder across slopes, then blend it back into the pasture.
export function ground(x,z,d,road=project(x,z)){
 if(abs(x)>=740||abs(z+260)>=548)return islandHeight(x,z);
 d??=margin(z,banks(x));
 const y=level(x,z,d);
 return !road||d<1.2?y:T.MathUtils.lerp(road.h,y,smooth(abs(road.offset),3,15));
}
export function nearRoad(x,z,r=2.39){
 if(abs(x-pad[0])<5.6&&abs(z-pad[1])<5.6)return true;
 const list=cells.get(key(x,z));
 if(!list)return false;
 const p=samples[closest(x,z,list)];
 return (x-p.x)**2+(z-p.z)**2<r*r+.25;
}
// Intersect the actual river banks. The deck starts and ends on the
// flat gravel aprons, with a short eased climb at each end.
export const bridges=[];
let start;
for(const [i,p] of samples.entries()){
 const wet=margin(p.z,banks(p.x))<0;
 if(wet&&start==null)start=i;
 if(!wet&&start!=null){
   bridges.push({s:(start+i-1)*ds/2,l:(i-start)*ds+17});
   start=null;
 }
}
// Limit the climb of the gravel road to 8%, then round over the crests.
const elevations=samples.map((p,i)=>bridges.some(b=>abs(i*ds-b.s)<b.l/2+16)?0:max(0,level(p.x,p.z)));
for(const dir of [1,-1]){
 for(let n=1;n<count;n++){
   const i=dir===1?n:count-n;
   elevations[i]=min(elevations[i],elevations[(i-dir)%count]+.08*ds);
 }
}
for(let i=0;i<count;i++){
 for(let j=-12;j<=12;j++){
   samples[i].y+=elevations[(i+j+count)%count]*(13-abs(j))/169;
 }
}
function grade(s){
 for(const b of bridges){
   const end=b.l*.5-abs(b.s-s);
   if(end>0)return .026+.68*smooth(end,0,8.5);
 }
 const u=T.MathUtils.euclideanModulo(s,circuit)/ds,i=Math.floor(u);
 return .026+T.MathUtils.lerp(samples[i].y,samples[(i+1)%count].y,u-i);
}
const u=V(),v=V();
export function frame(s,point=V()){
 along(s,point);point.y=grade(s);
 along(s-1.1,u);along(s+1.1,v);
 return {p:point,yaw:atan2(u.x-v.x,u.z-v.z),pitch:atan2(grade(s+1.1)-grade(s-1.1),2.2)};
}
function track(g){
 const wood=[],bands=[];
 const hue=['#ac7148','#915d39','#96633d'];
 for(const {s,l} of bridges){
   const n=Math.ceil(l/.31),ds=l/n,spans=Math.ceil(l/2.62);
   for(let j=0;j<n;j++){
     const {p,yaw}=frame(s-l/2+(j+.5)*ds);
     wood.push([p.x,p.y-.096,p.z,[4.67,.192,ds-.006],yaw,hue[j%3]]);
   }
   for(let j=0;j<=spans;j++){
     const {p,yaw}=frame(s+l*(j/spans-.5));
     for(const k of [-2.16,2.16]){
       const x=p.x+k*cos(yaw),z=p.z-k*sin(yaw);
       wood.push([x,p.y-.51,z,[.22,2.61,.22],yaw,'#714124']);
       bands.push([x,p.y+.716,z,[.225,.095,.225],yaw,'#ffca6e']);
       if(j===spans)continue;
       const b=frame(s+l*((j+1)/spans-.5)),X=b.p.x+k*cos(b.yaw),Z=b.p.z-k*sin(b.yaw);
       const height=b.p.y-p.y,span=hypot(x-X,z-Z);
       for(const y of [-.22,.156,.642]){
         wood.push([(x+X)/2,(p.y+b.p.y)/2+y,(z+Z)/2,[.17,y<0?.32:.124,hypot(span,height)+.07],
           atan2(x-X,z-Z),'#965e35',atan2(height,span)]);
       }
     }
   }
 }
 for(let j=0;j<circuit;j+=21){
   if(bridges.some(b=>abs(j-b.s)<b.l*.5+1.6))continue;
   const {p,yaw}=frame(j);
   for(const k of [-2.32,2.32]){
     const x=p.x+cos(yaw)*k,z=p.z-sin(yaw)*k;
     wood.push([x,p.y+.12,z,[.116,.72,.116],yaw,'#7a4a2b']);
     bands.push([x,p.y+.365,z,[.12,.066,.12],yaw,'#ffdd89']);
   }
 }
 const geoBox=new T.BoxGeometry(),rail=new T.MeshLambertMaterial({color:0xffffff});
 // Pitch the rails with the ramp. Local +z points toward the first post.
 const timbers=batch(g,geoBox,rail,wood,true),m=new T.Matrix4();
 for(let j=0;j<wood.length;j++){
   const [x,y,z,scale,yaw,,pitch]=wood[j];
   if(!pitch)continue;
   m.makeRotationFromEuler(new T.Euler(pitch,yaw,0,'YXZ')).scale(V(...scale)).setPosition(x,y,z);
   timbers.setMatrixAt(j,m);
 }
 batch(g,geoBox,rail,bands);
}
function heliport(g){
 const [x,z]=pad;
 const stone=new T.MeshStandardMaterial({color:0x62584c,roughness:1});
 add(g,new T.CylinderGeometry(5.1,5.23,.155,48),stone).position.set(x,.018,z);
 const map=texture(512,512,c=>{
   c.fillStyle='#5e7165';c.fillRect(0,0,512,512);c.translate(256,256);
   c.strokeStyle='#ecb645';c.lineWidth=16;c.beginPath();c.arc(0,0,198,0,2*PI);c.stroke();
   c.fillStyle='#f3ecd3';
   for(const k of [-1,1])c.fillRect(k*56-14,-86,28,172);
   c.fillRect(-50,-14,100,28);
   c.lineWidth=1;c.strokeStyle='#15191247';
   for(let k=-260;k<=260;k+=128){c.beginPath();c.moveTo(k,-256);c.lineTo(k,256);c.stroke();c.beginPath();c.moveTo(-256,k);c.lineTo(256,k);c.stroke()}
 });
 const mark=add(g,new T.CircleGeometry(5.09,48),new T.MeshLambertMaterial({map}));mark.rotation.x=-PI/2;mark.position.set(x,.101,z);
 const lights=[];
 for(let i=0;i<12;i++){
   const a=PI*i/6;
   lights.push([x+5.17*sin(a),.154,z+5.17*cos(a),[.26,.124,.26],a,'#ffcd74']);
 }
 batch(g,new T.CylinderGeometry(.5,.5,1,10),new T.MeshBasicMaterial(),lights);
 shadow(g,x,.118,z,5.4,4,.28);
}
export function roadWorks(parent){
 const g=group(parent);g.name='Giants’ Meadow loop';
 track(g);heliport(g);
 return g;
}
