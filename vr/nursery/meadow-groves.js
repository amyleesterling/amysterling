import * as T from 'three';
import {texture,batch,group,TAU,mix,smooth} from '../cretaceous/field.js';
import {seed,wildflowers,economical,evergreen} from './landscape.js?v=range1';
import {sward} from './sward.js?v=zoo1';
import {banks,margin,woodland,glade} from './meadow-basin.js?v=range1';
import {nearRoad,ground,project,circuit,frame} from './meadow-path.js?v=range1';
import {airspace,outerAir} from './meadow-air.js?v=range1';
import {bounds,colonies,evergreens,desert} from './island.js?v=range1';
import {islandPlants} from './island-plants.js?v=range1';
const {sin,cos,abs,max}=Math;

// A shadow on the ground under the distant stands keeps their shape in
// high flight. Individual trees near the Jeep also cast real shadows.
function woodShadow(trees){
 const m=texture(2048,2048,c=>{
   c.fillStyle='#fff';c.fillRect(0,0,2048,2048);
   c.translate(1024,1280);
   const d=c.createRadialGradient(0,0,0,0,0,1);
   d.addColorStop(0,'#162818d0');d.addColorStop(.48,'#19362371');d.addColorStop(1,'#1b302100');
   c.fillStyle=d;
   for(const [x,,z,h] of trees){
     c.save();c.translate(x+.29*h,z-.174*h);c.rotate(-.554);
     c.scale(h*.61,h*.24);c.fillRect(-1,-1,2,2);c.restore();
   }
 });
 m.flipY=false;m.colorSpace=T.NoColorSpace;return m;
}
// Crossed sprays with a broad crown. Intersect the upper part at two
// inclinations as well so the conifers keep their volume from overhead.
function forest(scene){
 const random=seed(9346);
 const map=texture(512,1024,c=>{
   const line=(x,z,X,Z,w,col)=>{
     c.lineWidth=w;c.strokeStyle=col;
     c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.stroke();
   };
   line(256,1024,257,39,16,'#65482b');
   for(let j=0;j<132;j++){
     const v=j/132,y=834-v*794;
     const span=(.29+.71*random())*(1-.87*v)*(j%2?1:-1)*243;
     const base=span>0?'#293c20':'#394725';
     line(256,y-19,256+span,y,7,base);
     for(let k=0;k<28;k++){
       const u=(k+random())/28;
       const x=256+u*span,z=y+(.5+random())*34*u*(1-u)-random()*28;
       c.fillStyle=[base,base,'#506126','#799035','#435b32','#60733c'][k%6];
       c.beginPath();c.ellipse(x,z,6+random()*15,5+random()*8,span<0?.38:-.38,0,TAU);c.fill();
     }
   }
 });
 const geo=new T.BufferGeometry(),xyz=[],uv=[];
 for(let i=0;i<(economical?2:3);i++){
   const a=i*2.0944;
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     const dx=(u-.5)*.55,dz=(v-.9)*.146;
     xyz.push(cos(a)*dx+sin(a)*dz,v,sin(a)*dx-cos(a)*dz);uv.push(u,v);
   }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const mat=new T.MeshBasicMaterial({map,alphaTest:.32,side:T.DoubleSide});
 const patches=[];
 function plant(stands){
   const bins=new Map();
   for(const row of stands){
     const i=Math.floor(row[0]/280),j=Math.floor(row[2]/280),id=i+64*j;
     if(!bins.has(id))bins.set(id,[]);
     bins.get(id).push(row);
   }
   for(const rows of bins.values()){
     const m=batch(scene,geo,mat,rows);
     m.name='Timberline';m.computeBoundingSphere();
     patches.push(m);
   }
 }
 return {plant,update(eye){
   for(const m of patches)m.visible=m.boundingSphere.distanceToPoint(eye)<(economical?658:988);
 }};
}
export function plantValley(scene,time){
 const trees=[],stands=[],random=seed(51130),r=(a,b)=>mix(a,b,random());
 const step=economical?8.9:7.1;
 for(let i=-744;i<744;i+=step)for(let j=-820;j<292;j+=step){
   const x=i+r(0,step),z=j+r(0,step),woods=woodland(x,z);
   if(random()>=woods||nearRoad(x,z,6.9)||glade(x,z)<.72)continue;
   const d=margin(z,banks(x));
   if(d<4)continue;
   const h=r(7,16)+1.84*sin(x*.15+z*.1)+2.1*woods,y=ground(x,z,d);
   if(y<0)continue;
   const full=abs(project(x,z)?.offset??100)<15;
   const col=full?'#b3c288':random()<.5?'#d7de9d':random()<.5?'#b0cb87':'#87a985';
   (full?trees:stands).push([x,y-(full?.19:1.17),z,h,r(0,TAU),col]);
 }
 airspace(trees,stands);
 const canopy=forest(scene);
 canopy.plant(stands);evergreen(scene,trees);
 const shadows=woodShadow(stands.concat(trees));

 // Local plants are static GPU batches per patch of ground. Only draw
 // those close enough to resolve as individual flowers or fern blades.
 const grass=sward(time),flowers=wildflowers(time),bins=new Map(),span=80;
 const tuft=(x,z,h,col,petals)=>{
   if(nearRoad(x,z,2.44)||abs(x+18)<66&&abs(z+25)<44)return;
   const d=margin(z,banks(x));
   if(d<1.4)return;
   const i=Math.floor(x/span),j=Math.floor(z/span),key=i+j*128;
   let bin=bins.get(key);
   if(!bin){
     bin={x:(i+.5)*span,z:(j+.5)*span,node:group(scene),ferns:[],petals:[]};
     bins.set(key,bin);
   }
   const y=ground(x,z,d);
   const list=petals?bin.petals:bin.ferns;
   list.push([x,y-.035,z,h,r(0,TAU),col]);
 };
 const palette=['#ffbd44','#f7d777','#eac0ff','#ffecd4','#c196ff'];
 for(let s=0;s<circuit;s+=economical?2.18:1.24){
   const {p:{x,z},yaw}=frame(s);
   const a=cos(yaw),b=-sin(yaw),side=random()<.5?1:-1;
   const dist=side*(2.8+random()**2*20);
   const petals=random()<.53;
   const col=palette[Math.floor(random()*palette.length)];
   const n=petals?21:13;
   for(let k=0;k<n;k++){
     const u=dist+r(-2,2),v=r(-4.2,4.2);
     const h=r(.21,.69)*(abs(u)<10?.81:1);
     const petal=petals&&k%4;
     tuft(x+a*u-b*v,z+b*u+a*v,h,petal?col:k%2?'#9b9e41':'#6d8332',petal);
   }
 }
 for(let i=0;i<(economical?880:1760);i++){
   const x=r(-630,630),z=r(-680,160);
   if(woodland(x,z)>.2)continue;
   const col=palette[i%5];
   for(let j=0;j<21;j++){
     const u=x+r(-7,7),v=z+r(-2,2);
     tuft(u,v,r(.34,.95),j%3?col:'#acac4f',j%3);
   }
 }
 const patches=[];
 for(const {node,ferns,petals,x,z} of bins.values()){
   grass(node,ferns);flowers(node,petals);patches.push({node,x,z});
 }
 let extended=false,displays;
 function extend(){
   if(extended)return;
   extended=true;
   const list=[],plot=economical?15.2:11.67;
   for(let i=bounds.west;i<bounds.east;i+=plot)for(let j=bounds.north;j<bounds.south;j+=plot){
     const x=i+r(0,plot),z=j+r(0,plot);
     if(abs(x)<740&&z>-817&&z<291)continue;
     const density=evergreens(x,z);
     if(random()>density)continue;
     const y=ground(x,z);
     if(y<1.3||y>86)continue;
     let limit=28;
     for(const a of colonies){
       if(abs(x-a.x)>157||abs(z-a.z)>157)continue;
       limit=Math.min(limit,a.y-y+.39*(Math.hypot(x-a.x,z-a.z)-41));
     }
     if(limit<5.4)continue;
     const height=Math.min(limit,r(9,17)+5*density);
     list.push([x,y-2.47,z,height,r(0,TAU),desert(x,z)>.5?'#d6b683':random()<.5?'#90b88b':'#d2d984']);
   }
   displays=islandPlants(scene,time);
   // Both grids include the timberline in the overlap around the valley.
   outerAir(list,displays.obstacles,trees,stands);canopy.plant(list);
 }
 return {shadows,extend,update(eye){
   canopy.update(eye);
   displays?.update(eye);
   for(const {node,x,z} of patches){
     const a=max(0,abs(x-eye.x)-span*.5),b=max(0,abs(z-eye.z)-span*.5);
     node.visible=a*a+b*b+eye.y*eye.y<(economical?85:131)**2;
   }
 }};
}
