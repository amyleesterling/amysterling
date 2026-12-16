// World metres in Giants’ Meadow. One closed road, four stream crossings.
// The same centreline drives the mesh, the vehicle, clearances and trail map.
import * as T from 'three';
import {V,smooth,add,batch,texture,group,shadow} from '../cretaceous/field.js';
const {sin,cos,abs,PI,atan2,hypot,min,max}=Math;
export const pad=[19,1.2];
const controls=[
 [0,9.4],[-10,9.15],[-20,6.95],[-33,2.67],[-47,.05],[-56,0],
 [-64,-3],[-69,-10],[-69.5,-19],[-69.5,-34],[-69.5,-48],[-67,-58],[-59,-64.4],
 [-46,-65.5],[-25,-66.5],[-8,-65.9],[4,-64.8],[11.3,-61.6],
 [15.5,-54],[15.7,-42],[23,-35.4],[34,-32],[41.4,-25.8],[42,-13.4],
 [40,-4.4],[33,5.7],[26,8.9],[15,9.4]
];
const curve=new T.CatmullRomCurve3(controls.map(([x,z])=>V(x,0,z)),true);
curve.arcLengthDivisions=1200;
export const circuit=curve.getLength();
const along=(s,v)=>curve.getPointAt(T.MathUtils.euclideanModulo(s,circuit)/circuit,v);
const samples=Array.from({length:640},(_,i)=>along(i*circuit/640));
export const trailPoints=samples.filter((_,i)=>i%4===0);
const cells=new Map(),key=(x,z)=>Math.floor(x/6)+Math.floor(z/6)*100;
for(const p of samples){
 const k=key(p.x,p.z);
 for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++){
   const bin=k+x+100*z;
   if(!cells.has(bin))cells.set(bin,[]);
   cells.get(bin).push(p);
 }
}
export function nearRoad(x,z,r=2.39){
 if(abs(x-pad[0])<5.3&&abs(z-pad[1])<5.3)return true;
 const list=cells.get(key(x,z));
 if(list)for(const p of list)if((x-p.x)**2+(z-p.z)**2<r*r)return true;
 return false;
}
export function nearestMetre(x,z){
 let s=0,best=Infinity;
 for(const [j,p] of samples.entries()){
   const d=(x-p.x)**2+(z-p.z)**2;
   if(d<best){best=d;s=j*circuit/640}
 }
 return s;
}
const bridges=[[-69.5,-24.84,11.3],[-69.5,-45.5,12.8],[15.6,-48.22,13.1],[41.98,-18,10.84]]
 .map(([x,z,l])=>({s:nearestMetre(x,z),l}));
function grade(s){
 let h=.042;
 for(const b of bridges)h+=.32*(1-smooth(abs(b.s-s),b.l*.5-1.3,b.l*.5+3.5));
 return h;
}
const u=V(),v=V();
export function frame(s,point=V()){
 along(s,point);point.y=grade(s);
 along(s-1.1,u);along(s+1.1,v);
 return {p:point,yaw:atan2(u.x-v.x,u.z-v.z),pitch:atan2(grade(s+1.1)-grade(s-1.1),2.2)};
}
function roadSkin(){
 const m=texture(512,512,c=>{
   let seed=13478;
   const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
   const img=c.createImageData(512,512);
   for(let z=0;z<512;z++)for(let x=0;x<512;x++){
     const n=4*(x+z*512),dist=abs(x/512-.5),edge=smooth(dist,.33,.49);
     const grove=abs(dist-.181+.003*sin(z*PI/128));
     const tread=1-smooth(grove,.015,.047),high=1-smooth(abs(grove-.038),.003,.013);
     const k=.89+.31*(random()-.5)+.039*cos(23*dist+sin(z*PI/64))
       +.054*sin(x*.064+2*sin(z*PI/128))+.06*cos(67*dist)
       +.074*high-tread*(.215+.046*cos(z*PI/4+x*.71));
     img.data[n]=168*k-38*edge;img.data[n+1]=132*k-19*edge;
     img.data[n+2]=85*k-24*edge;img.data[n+3]=255*(1-smooth(dist,.403+random()*.021,.495));
   }
   c.putImageData(img,0,0);
   for(let j=0;j<1750;j++){
     const x=36+random()*440,z=random()*512,r=.28+random()**4*2.2;
     c.fillStyle=j%3?'#46291059':'#e6d4a759';
     c.beginPath();c.ellipse(x,z,1.5*r,r,random()*5,0,2*PI);c.fill();
   }
 });
 m.wrapT=T.RepeatWrapping;m.anisotropy=4;
 return m;
}
function track(g){
 const rows=660,columns=8,p=[],uv=[],ix=[];
 for(let j=0;j<=rows;j++){
   const s=circuit*j/rows,{p:a,yaw}=frame(s);
   for(let k=0;k<=columns;k++){
     const f=k/columns,w=(f-.5)*4.96;
     p.push(a.x+w*cos(yaw),a.y-.014*(2*f-1)**2,a.z-w*sin(yaw));
     uv.push(f,66*j/rows);
     if(k&&j){
       const b=j*(columns+1)+k;
       ix.push(b-columns-2,b-columns-1,b,b,b-1,b-columns-2);
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
 const m=new T.MeshLambertMaterial({map:roadSkin(),transparent:true,alphaTest:.1});
 add(g,geo,m).name='Meadow loop';
 const wood=[],bands=[];
 for(const {s,l} of bridges){
   const n=Math.ceil(l/.31),ds=l/n;
   for(let j=0;j<n;j++){
     const {p,yaw}=frame(s-l/2+(j+.5)*ds);
     wood.push([p.x,p.y-.066,p.z,[4.67,.192,ds-.012],yaw,j%3===0?'#ac7148':j%3===1?'#915d39':'#96633d']);
   }
   for(let j=0;j<=5;j++){
     const {p,yaw}=frame(s+l*(j/5-.5));
     for(const k of [-2.16,2.16]){
       const x=p.x+k*cos(yaw),z=p.z-k*sin(yaw);
       wood.push([x,p.y-.1,z,[.204,1.79,.204],yaw,'#714124']);
       bands.push([x,p.y+.716,z,[.225,.095,.225],yaw,'#ffca6e']);
       if(j<5){
         const b=frame(s+l*((j+1)/5-.5)),X=b.p.x+k*cos(b.yaw),Z=b.p.z-k*sin(b.yaw);
         for(const y of [.156,.642]){
           wood.push([(x+X)/2,(p.y+b.p.y)/2+y,(z+Z)/2,[.125,.124,hypot(x-X,z-Z)+.06],atan2(x-X,z-Z),'#965e35']);
         }
       }
     }
   }
 }
 for(let j=0;j<44;j++){
   const s=j/44*circuit;
   if(bridges.some(b=>abs(s-b.s)<b.l*.5+1.6))continue;
   const {p,yaw}=frame(s);
   for(const k of [-2.32,2.32]){
     const x=p.x+cos(yaw)*k,z=p.z-sin(yaw)*k;
     wood.push([x,.22,z,[.116,.55,.116],yaw,'#7a4a2b']);
     bands.push([x,.432,z,[.12,.066,.12],yaw,'#ffdd89']);
   }
 }
 const geoBox=new T.BoxGeometry(),rail=new T.MeshLambertMaterial({color:0xffffff});
 batch(g,geoBox,rail,wood,true);batch(g,geoBox,rail,bands);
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
