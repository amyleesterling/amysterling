// Exercise the coarse terrain grids, not just the function sampled at
// each corner. The asphalt-free edge of the bridge meets both banks.
import {Group,Raycaster} from 'three';
import {bridgeX,bridgeZ,grade,lane,threshold} from './road.js?v=coast2';
import {floor} from './riverbed.js?v=coast2';
import {stoneSpan} from './stone-span.js?v=coast2';
const stone=new Group();
stoneSpan(stone);
stone.updateMatrixWorld(true);
const ray=new Raycaster();
ray.ray.direction.set(0,-1,0);
const ensure=(test,message)=>{if(!test)throw Error(message)};
const grids=[[88/90,536/454],[88/122,536/656]];
function dirt(x,z,[dx,dz]){
 const a=(x+38)/dx,b=(z+505)/dz;
 const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;
 const value=(p,q)=>floor((i+p)*dx-38,(j+q)*dz-505);
 const sliver=(1-u-v);
 return (sliver>0?sliver*value(0,0):-sliver*value(1,1))+
         Math.min(u,1-v)*value(1,0)+Math.min(v,1-u)*value(0,1);
}
const bed=stone.getObjectByName('Worn cobbles');
ensure(bed&&stone.children.length<=4,'Bridge draw call budget');
for(const child of stone.children){
 for(const a of Object.values(child.geometry.attributes))ensure(a.array.every(Number.isFinite),'Invalid stone');
}
let clearance=1,error=0,rise=0;
for(let i=-142;i<=142;i++){
 const s=i*.05,z=bridgeZ+s;
 for(let j=-8;j<=8;j++){
   const x=.198*j;
   ray.ray.origin.set(x,2,s);
   const top=ray.intersectObject(bed,false)[0]?.point.y;
   ensure(Number.isFinite(top),'Hole in paving');
   for(const grid of grids){
     const h=dirt(x+bridgeX,z,grid);
     if(Math.abs(s)<=threshold)clearance=Math.min(clearance,top-h);
     if(Math.abs(s)>=7.099)ensure(top<h,'Apron edge above dirt');
     if(Math.abs(x)<1.24)error=Math.max(error,Math.abs(Math.max(h,top)-grade(z)));
   }
 }
 ensure(Math.abs(bridgeX-lane(z))<.52,'Jeep outside the entrance');
 rise=Math.max(rise,Math.abs(grade(z+.1)-grade(z)));
}
console.log('Stone crossing in metres',{clearance,error,rise});
ensure(clearance>.025,'Terrain cuts the stone floor');
ensure(error<.085&&rise<.018,'Abrupt ramp');
for(const part of stone.children){part.geometry.dispose();part.material.dispose()}
