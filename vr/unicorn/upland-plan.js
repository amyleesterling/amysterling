// The maps, route signs, view-dependent plants and footfall probes all
// use the same paths and metric coordinates. Negative Z points north.
const {sin,cos,hypot,atan2,PI,abs,min,max,floor,ceil,imul}=Math;
export const TAU=2*PI;
export function rng(n){return(a=0,b=1)=>a+(b-a)*((n=imul(1664525,n)+1013904223>>>0)/4294967296)}
export const lerp=(a,b,u)=>a+(b-a)*u;
export function s(d,a,b){
 const q=max(0,min(1,(d-a)/(b-a)));return q*q*(3-2*q);
}
export function path(pts){
 const points=[pts[0]];
 for(let i=0;i<pts.length-1;i++){
   const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];
   const n=ceil(hypot(c[0]-b[0],c[1]-b[1])/1.17);
   for(let j=1;j<=n;j++){
     const t=j/n;
     points.push(b.map((v,k)=>v+t*.5*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(-a[k]+3*v-3*c[k]+d[k])))));
   }
 }
 return points;
}
export function radial(x,z,rx,rz,offset=0){
 const angle=atan2(x/rx,(z+5)/rz);
 return hypot(x/rx,(z+5)/rz)*(1+.062*sin(5*angle+offset)+.031*cos(9*angle+1.3)+.025*sin(11*angle+1));
}
export function buildPlan({height,ground,walkable,entrance,blocked,sites,lines,track,reserves,shade,seed,treesAt,bounds,colors}){
 const routes=lines.map(path),ring=path(track);
 const cell=(x,z)=>floor(x/10)*128+floor(z/10);
 const trees=[],solids=new Map(),roads=new Map();
 function insert(table,x,z,w,obj){
   for(let i=floor((x-w)/10);i<=floor((x+w)/10);i++)for(let j=floor((z-w)/10);j<=floor((z+w)/10);j++){
     const k=i*128+j;
     if(!table.has(k))table.set(k,[]);
     table.get(k).push(obj);
   }
 }
 for(const route of [...routes,ring]){
   for(let j=1;j<route.length;j++){
     const [x,z]=route[j-1],[a,b]=route[j],u=a-x,v=b-z;
     if(u*u+v*v>.00001)insert(roads,x,z,12,[x,z,u,v,1/(u*u+v*v),route===ring]);
   }
 }
 function distance(x,z,ride=false){
   const list=roads.get(cell(x,z));if(!list)return 9;
   let best=81;
   for(const [a,b,u,v,r,ring] of list){
     if(ride&&!ring)continue;
     const dx=x-a,dz=z-b,f=max(0,min(1,(dx*u+dz*v)*r));
     best=min(best,(dx-f*u)**2+(dz-f*v)**2);
   }
   return Math.sqrt(best);
 }
 for(const [x,z,r] of blocked)insert(solids,x,z,r+8,[x,z,r]);
 function near(x,z,r){
   const list=solids.get(cell(x,z));if(!list)return false;
   for(const [a,b,w] of list)if((x-a)**2+(z-b)**2<(w+r)**2)return true;
   return false;
 }
 function add(x,z,h,type,tone=0){
   const offset=height(x,z);
   trees.push([x,offset-.123,z,h,random(0,TAU),type,tone]);
   insert(solids,x,z,9,[x,z,h*.086]);
 }
 const random=rng(seed);
 function okay(x,z){
   if(hypot(x,z+5)<20||!walkable(x,z)||height(x,z)<.08||near(x,z,3.36))return false;
   for(const [a,b,r] of reserves)if((x-a)**2+(z-b)**2<r*r)return false;
   return distance(x,z)>2.95&&distance(x,z,true)>5.14;
 }
 treesAt({add,okay,random});
 function floorAt(x,z){
   if(!walkable(x,z))return null;
   return entrance?entrance(x,z):height(x,z)+.012;
 }
 function clear(x,z,r=.34){
   return !near(x,z,r)&&floorAt(x,z)!==null;
 }
 const icons=trees.map(([x,,z,h,,type,tone])=>[x,z,h*(type===0?.52:.265),shade(type,tone)]);
 return {sites,trees:icons,routes:[ring,...routes],ring,stands:trees,distance,height,ground:ground||height,near,
   floor:floorAt,clear,bounds,colors};
}
