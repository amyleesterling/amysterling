import * as T from 'three';
import {airlight,openings} from './meadow-airlight.js?v=ginkgo1';
import {texture,batch,group,TAU,mix,smooth} from '../cretaceous/field.js';
import {seed,wildflowers,economical,evergreen,tile} from './landscape.js?v=ginkgo1';
import {sward} from './sward.js?v=ginkgo1';
import {banks,margin,woodland,glade} from './meadow-basin.js?v=roost1';
import {nearRoad,ground,project,circuit,frame} from './meadow-path.js?v=roost1';
import {airspace,outerAir} from './meadow-air.js?v=ginkgo1';
import {bounds,colonies,evergreens,desert} from './island.js?v=range1';
import {islandPlants} from './island-plants.js?v=ginkgo1';
import {upland} from './cascade-rock.js?v=ginkgo1';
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
     c.save();c.translate(x+.397*h,z+.746*h);c.rotate(1.083);
     c.scale(h*1.14,h*.274);c.fillRect(-1,-1,2,2);c.restore();
   }
 });
 m.flipY=false;m.colorSpace=T.NoColorSpace;return m;
}
// Crossed sprays with a broad crown. Intersect the upper part at two
// inclinations as well so the conifers keep their volume from overhead.
function forest(scene){
 // Four pre-lit canopies share one atlas and one material. Vary the
 // crown across a stand, with the darkest needles near the trunk.
 const map=tile('assets/crowns.webp');
 map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
 const geo=new T.BufferGeometry(),xyz=[],uv=[];
 for(let i=0;i<(economical?2:3);i++){
   const a=i*2.0944;
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     const dx=(u-.5)*.574,dz=(v-.19)*.127;
     xyz.push(cos(a)*dx+sin(a)*dz,v,sin(a)*dx-cos(a)*dz);uv.push(u,v);
   }
 }
 // A tilted crown covers the centre when viewed from the helicopter.
 // It sits inside the upper forks from the road rather than on the ground.
 for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   xyz.push((u-.5)*.486,.68+.19*(v-.5),(v-.5)*.496);
   uv.push(u,.29+.71*v);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const mat=new T.MeshBasicMaterial({map,alphaTest:.255,side:T.DoubleSide,fog:false});
 mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec4 stand;\n'+s.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec3 base=instanceMatrix[3].xyz;
     vec3 ray=base-cameraPosition;
     float hue=fract(dot(base.xz,vec2(.135623,.35495)));
     float species=floor(4.*hue);
     float back=pow(max(0.,dot(normalize(ray),normalize(vec3(-.53,.32,-1.)))),8.);
     stand=vec4(position.y,back,length(ray),fract(hue*71.27));
     vMapUv.x=(.012+uv.x*.976+species)*.25;
   `);
   s.fragmentShader='varying vec4 stand;\n'+airlight+s.fragmentShader.replace('#include <opaque_fragment>',`
     float high=smoothstep(.14,.87,stand.x);
     float light=(.54+.87*high)*(.69+.48*stand.w);
     outgoingLight*=mix(vec3(.66,.78,.99),vec3(1.28,1.12,.83),high)*light;
     outgoingLight+=vec3(.07,.058,.012)*high*stand.y;
     float d=stand.z+min(stand.z,65.)*.48;
     outgoingLight=throughAir(outgoingLight,d,stand.y,0.);
     #include <opaque_fragment>
   `);
 };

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
 upland(stands);
 airspace(trees,stands);
 const canopy=forest(scene);
 canopy.plant(stands);evergreen(scene,trees);
 const shadows=woodShadow(stands.concat(trees));

 // Local plants are static GPU batches per patch of ground. Only draw
 // those close enough to resolve as individual flowers or fern blades.
 const grass=sward(time,openings),flowers=wildflowers(time,openings),bins=new Map(),span=80;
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
