// From Poly Haven's fir tree, fir sapling and jacaranda. See README
// for authors and acquisition. Neither layer turns with the viewer.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {limbs} from './spruce-limbs.js?v=forest45';
const {sin,cos,max,min,sqrt,abs}=Math;
const yAxis=V(0,1,0),white=C(0xffffff);

export async function arboretum(textures=new T.TextureLoader()){
 const [distance,tuft,bark,relief,needles]=await Promise.all(['woodland-distance','fir-tips','forest-trunk','forest-relief','balsam']
   .map(name=>textures.loadAsync('assets/'+name+'.webp')));
 for(const map of [distance,tuft,bark,relief,needles]){
   if(map!==relief)map.colorSpace=T.SRGBColorSpace;
   map.anisotropy=4;
   if(map===bark||map===relief)map.wrapS=map.wrapT=T.RepeatWrapping;
 }
 return {distance,tuft,bark,relief,needles};
}

// Split the source canopy into three depth ranges on each axis. From
// the bridge this keeps parallax between the sunlit tips and dark core.
const frames=[
 [316,620,10,2,336,624,6,.503],
 [332,512,2,628,336,520,6,.672],
 [600,437,41,1151,682,452,3,1.392]
];
function farTree(k){
 const bed=new Bed();
 const [w,h,x,y,dx,dy,cols,span]=frames[k];
 for(let j=0;j<6;j++){
   const tx=x+j%cols*dx,ty=y+Math.floor(j/cols)*dy;
   const offset=(j%3-1)*span/3;
   bed.sheet(2,4,(u,v)=>{
     const side=(u-.5)*span,rise=(v-.5)*1.021+.495,wind=.161*v*v*v;
     const p=j<3?V(side,rise,offset):V(offset,rise,-side);
     return [p,white,wind,(tx+u*w)/2048,1-(ty+(1-v)*h)/2048];
   });
 }
 return bed.geometry();
}
function branch(a,b,t,curve){
 return a.clone().lerp(b,t).addScaledVector(curve,t*(1-t)*4);
}
function spruce(type,low){
 const leaves=new Bed(),trunk=new Bed(),tips=new Bed();
 const fronds=[[94,21,128,139,156],[330,17,154,174,414],[155,206,175,194,247],[325,235,157,189,403]];
 const fir=type===0;
 const size=fir?.021:.0125;
 const path=limbs[type].map(row=>[0,3,6].map(j=>V().fromArray(row,j).multiplyScalar(.0001)));
 // The branches begin along the spine of the scanned tree. Smooth the
 // spine without straightening the distinctive lean at the very top.
 const center=t=>{
   const p=V();let w=0;
   for(const [a] of path){
     const k=1/(.00141+(a.y-t)**2)**2;
     p.addScaledVector(a,k);w+=k;
   }
   p.multiplyScalar(1/w);p.y=t;
   const offset=T.MathUtils.smoothstep(t,0,.373);p.x*=offset;p.z*=offset;
   return p;
 };
 function stem(t){
   const r=size*(1.025-.95*t);
   return r*(1+.577*(1-T.MathUtils.smoothstep(t,-.061,.091)));
 }
 const tone=C(0xab958b);
 const spine=Array.from({length:24},(_,j)=>center(j*1.029/23-.069));
 trunk.sheet(low?10:17,23,(u,v)=>{
   const t=v*1.029-.069,a=TAU*u;
   const r=stem(t)*(1+.063*cos(a*5+t*14)+.023*sin(a*11));
   const p=spine[Math.round(23*v)].clone().add(V(sin(a)*r,0,cos(a)*r));
   return [p,tone.clone().lerp(white,.31+.273*sin(a+v*3)),0,u,5.73*v];
 },true,true);
 for(const [i,[base,mid,end]] of path.entries()){
   const a=center(base.y),axis=end.clone().sub(a),d=axis.length();
   const side=axis.clone().cross(yAxis).normalize();
   const up=side.clone().cross(axis).normalize();
   const bow=mid.clone().sub(a.clone().lerp(end,.5));
   const r=stem(a.y)*.273;
   const point=t=>branch(a,end,t,bow);
   const wind=t=>.122*t*t+.008;
   // Bark remains a solid limb even at angles parallel to both sprays.
   trunk.sheet(low?4:6,low?3:5,(u,v)=>{
     const q=point(v),h=r*(1.03-.919*v),k=u*TAU;
     q.addScaledVector(side,h*cos(k)).addScaledVector(up,h*sin(k));
     return [q,tone,0,u*.318,2.13*d*v];
   },true);
   const tint=white.clone().multiplyScalar(.81+.129*cos(i*24.225));
   const id=fir?i%3:(Math.imul(i,13)+(i>>2))%4;
   // Small, curved shoots along the wood bridge the gap between the
   // needles at the tips and the brown inner stems. Alternate whorls.
   const sprouts=low?6:10;
   for(let n=0;n<sprouts;n++){
     const f=.263+.727*n/(sprouts-1);
     const [x,y,w,h,heel]=fronds[(i+n)%fronds.length];
     const dir=axis.clone().normalize();
     const v=side.clone().multiplyScalar((n%2?1:-1)*(.46+.51*sin(n*11.12+i)));
     v.addScaledVector(up,.376*cos(i*3.56+n*1.18)+.181).addScaledVector(dir,.811).normalize();
     const edge=v.clone().cross(up).normalize();
     const sideLight=up.clone().multiplyScalar(.437*sin(i+3.12*n));
     const start=point(f),length=d*(.34+.071*sin(i+5.34*n));
     const hue=C(n%3===1?0xc5e8a8:0xf5f9cc).multiplyScalar(1.36+.32*f);
     tips.sheet(1,2,(u,j)=>{
       const offset=(u-(heel-x)/w)*w/h;
       const q=start.clone().addScaledVector(v,length*j).addScaledVector(edge,offset*length);
       q.addScaledVector(up,.236*length*j*j).addScaledVector(sideLight,offset*length);
       return [q,hue,wind(f*.68+.26*j),(x+w*u)/512,1-(y+h*(1-j))/512];
     });
   }
   const wide=fir?1.061:.963;
   for(let j=0;j<2;j++){
     const edge=j?up:side,normal=j?side:up;
     const tx=4+256*(2*id+j),ty=type*1024+13;
     leaves.sheet(low?2:4,low?3:5,(u,v)=>{
       const t=-.059+v*1.576,k=u-.5;
       const q=point(min(t,1)).addScaledVector(axis,max(0,t-1));
       q.addScaledVector(edge,d*k*.851*wide);
       q.addScaledVector(normal,d*(.037*sin(3*v+i)*k-.34*k*k));
       const shade=tint.clone().multiplyScalar(.654+.446*v);
       return [q,shade,wind(v),(tx+248*u)/2048,1-(ty+998*(1-v))/2048];
     });
   }
 }
 // Fine upright shoots crown the leader.
 const top=center(.899);
 for(let i=0;i<6;i++){
   const a=TAU*i/6,r=.037+.017*sin(i*5.791);
   leaves.sheet(2,3,(u,v)=>{
     const p=top.clone().add(V(.073*(u-.5),.128*v-.011,v*r).applyAxisAngle(yAxis,a));
     return [p,white,.231*v,(4+512*(i%4)+248*u)/2048,1-(type*1024+13+998*(1-v))/2048];
   });
 }
 return [trunk.geometry(),leaves.geometry(),tips.geometry()];
}
function leafLight(map,clock,snow,far){
 const mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:far?.227:.267,side:T.DoubleSide});
 mat.customProgramCacheKey=()=> 'timber'+Number(snow)+Number(far);
 mat.onBeforeCompile=shader=>{
   shader.uniforms.breeze=clock;
   shader.vertexShader='uniform float breeze;attribute float growth;varying float shelter;\n'+shader.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
     vec3 hub=instanceMatrix[3].xyz;
     float gust=sin(breeze*.717+hub.x*.151+hub.z*.416+position.y*1.728);
     transformed.x+=growth*(.022*gust+.002*sin(2.69*breeze+position.z*16.));
     transformed.z+=growth*.007*sin(.91*breeze+hub.z);
     shelter=position.y;
   `);
   shader.fragmentShader='varying float shelter;\n'+shader.fragmentShader
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
     // These are sprays of tiny needles in all directions. Use a common
     // sky-facing lobe to avoid a lighting seam across their folded faces.
     normal=normalize(mat3(viewMatrix)*vec3(.057,1.,.021)+normal*${far?'.057':'.281'});
   `)
   .replace('#include <color_fragment>',`#include <color_fragment>
     float lod=max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*2048.;
     diffuseColor.a*=1.+smoothstep(1.31,12.,lod)*.926;
     diffuseColor.rgb*=vec3(.97,.78,.602)*(.62+.442*shelter);
     ${snow?`
       float snowy=smoothstep(.009,.108,diffuseColor.g)*smoothstep(.012,.161,shelter);
       vec3 ice=vec3(.533,.727,.962)*(.581+2.146*diffuseColor.g);
       diffuseColor.rgb=mix(diffuseColor.rgb*.728,ice,snowy*.97);
     `:''}
   `);
 };
 return mat;
}
export function woodland(batch,art,places,clock,low,{snow=false,far=low?95:121,hills=false,leafy=[]}={}){
 const {distance,tuft,bark,relief,needles}=art;
 const mist=leafLight(distance,clock,snow,true);
 const leaf=leafLight(tuft,clock,snow,false);
 const wood=new T.MeshStandardMaterial({map:bark,normalMap:relief,normalScale:new T.Vector2(.68,.68),
   vertexColors:true,roughness:.897,side:T.DoubleSide});
 const pines=[[],[]];
 for(const [i,[x,y,z,size,turn,color]] of places.entries()){
   const kind=i%5<3?0:1,r=Array.isArray(size)?size[1]:size;
   const w=(kind?.93:1.128)*(1+.119*cos(i*3.77)),u=Array.isArray(size)?size[0]:r;
   pines[kind].push([x,y,z,[w*u,r,w*r],turn,color]);
 }
 if(leafy.length)batch.add('Jacaranda canopy',farTree(2),mist,leafy,far);
 for(const [type,rows] of pines.entries()){
   if(!rows.length)continue;
   const near=hills?0:(low?16.742:24.33);
   if(!hills){
     const [trunk,shoots,sprigs]=spruce(type,low);
     const tips=leafLight(needles,clock,snow,false);
     const b=batch.add('Fir bark and limbs',trunk,wood,rows,near);
     const c=batch.add('Sprays of fir needles',shoots,leaf,rows,near);
     const d=batch.add('New growth',sprigs,tips,rows,low?9.8:14.3);
     for(const m of [b,c,d])m.castShadow=m.receiveShadow=!low;
   }
   batch.add(type?'Young firs':'Mature firs',farTree(type),mist,rows,far,near);
 }
}
