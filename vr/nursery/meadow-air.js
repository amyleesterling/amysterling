// Bake two overlapping clearance grids. The 4 m grid covers the low
// meadow passes. The coarser island grid is only needed by aircraft.
import {mix,smooth} from '../cretaceous/field.js';
import {bounds,colonies} from './island.js?v=range1';
import {ground} from './meadow-path.js?v=roost1';
import {protectAnimals} from './meadow-families.js?v=ginkgo1';
import {protectShelf} from './cascade-site.js?v=roost1';
const {min,max,abs,ceil,floor}=Math;
const local={west:-800,north:-864,east:800,south:352};
let valley,island;
function grid(box,step,groves){
 const {west:x0,north:z0}=box;
 const w=(box.east-x0)/step+1,h=(box.south-z0)/step+1;
 const roof=new Float32Array(w*h),wide=box===bounds;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=x0+i*step,z=z0+j*step;
   if(wide&&abs(x)<576&&abs(z+260)<365)continue;
   roof[i+j*w]=4.2+max(0,ground(x,z));
 }
 // Cover the footprint of the rotor, even beside a steep rock face.
 // Inflate terrain separately so a low pass beside a neck stays low.
 const heights=new Float32Array(roof.length);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let m=0;
   for(let k=max(0,i-2);k<=min(i+2,w-1);k++)m=max(m,roof[j*w+k]);
   heights[j*w+i]=m;
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   for(let k=max(0,j-2);k<=min(j+2,h-1);k++)roof[j*w+i]=max(roof[j*w+i],heights[k*w+i]);
 }
 function protect(x,z,r,height){
   const a=x-x0,b=z-z0,d=r+(wide?15:11);
   if(a< -d||b< -d||a>w*step+d||b>h*step+d)return;
   for(let j=max(0,ceil((b-d)/step));j<=min(h-1,(b+d)/step);j++){
     for(let i=max(0,ceil((a-d)/step));i<=min(w-1,(a+d)/step);i++){
       if((i*step-a)**2+(j*step-b)**2<=d*d)roof[i+j*w]=max(height,roof[i+j*w]);
     }
   }
 }
 for(const grove of groves)for(const [x,y,z,size] of grove)protect(x,z,size*.28,y+size+2.3);
 if(wide){
   for(const {id,x,y,z} of colonies)protect(x,z,id===11?19:10,y+(id===11?16:id===18?10:8));
 }else{
   protectAnimals(protect);
   protectShelf(protect);
   // The old ginkgo and its neighbour overhang the verge. Leave the
   // rotor room to bank over the farthest bough in a low westbound turn.
   protect(-67.42,-4.73,7.5,17.6);
   protect(-72.81,-4.29,5.8,14.1);
 }
 // Bound the slope of the approach from both directions, including
 // diagonals. Begin climbing before the nose reaches a moving neck.
 const slope=(wide?.424:.34)*step;
 for(const dir of [1,-1]){
   for(let z=0;z<h;z++)for(let x=0;x<w;x++){
     const i=dir===1?z*w+x:roof.length-1-z*w-x;
     if(x)roof[i]=max(roof[i],roof[i-dir]-slope);
     if(!z)continue;
     const n=i-dir*w;
     roof[i]=max(roof[i],roof[n]-slope);
     if(x)roof[i]=max(roof[i],roof[n-dir]-1.4142*slope);
     if(x<w-1)roof[i]=max(roof[i],roof[n+dir]-1.4142*slope);
   }
 }
 const sample=(x,z)=>{
   const a=max(0,min(w-1.001,(x-x0)/step)),b=max(0,min(h-1.001,(z-z0)/step));
   const i=floor(a)+w*floor(b),u=a-floor(a);
   return mix(mix(roof[i],roof[i+1],u),mix(roof[i+w],roof[i+w+1],u),b-floor(b));
 };
 sample.planted=groves.length>0;
 return sample;
}
export function airspace(...groves){
 if(!valley||!valley.planted&&groves.length)valley=grid(local,4,groves);
}
export function outerAir(...groves){
 if(!island||!island.planted&&groves.length)island=grid(bounds,8,groves);
}
export function flightFloor(x,z){
 const d=max(abs(x)-692,abs(z+256)-490);
 if(d<108&&!valley)airspace();
 if(d> -130&&!island)outerAir();
 if(d<=-130)return valley(x,z);
 if(d>=108)return island(x,z);
 // Keep the higher clearance across the seam and taper the far grid
 // outside its planting area, so no state changes at a cell boundary.
 const a=valley(x,z),b=island(x,z);
 return mix(a,mix(max(a,b),b,smooth(d,42,108)),smooth(d,-130,-40));
}
