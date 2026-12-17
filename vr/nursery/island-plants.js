// Ground cover for the aerial habitats. Reuse the garden's fronds,
// lily pads and blossoms at the same scale as the walking visit.
import * as T from 'three';
import {group,batch,TAU} from '../cretaceous/field.js';
import {crown} from '../cretaceous/botany.js?v=forest1';
import {lilies} from './garden-water.js?v=ginkgo1';
import {ground} from './meadow-path.js?v=roost1';
import {economical,tile,wildflowers} from './landscape.js?v=ginkgo1';
import {colonies,sea} from './island.js?v=range1';
import {sward,seed} from './sward.js?v=ginkgo1';
const {sin,cos,abs,hypot}=Math;

function stone(){
 const geo=new T.IcosahedronGeometry(1,3),p=geo.attributes.position;
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
   const r=1+.13*sin(3*x+2*y-.46)*sin(y+4*z)+.07*cos(7*x+6*z)*cos(7*y-1.1);
   p.setXYZ(j,x*r,.86*y*r+.04*sin(5*x),z*r);
 }
 geo.computeVertexNormals();
 return geo;
}

export function islandPlants(scene,time){
 const foliage=sward(time),bloom=wildflowers(time),random=seed(411491);
 const rock=stone(),fronds=crown(true,true);
 const shale=new T.MeshLambertMaterial({map:tile('assets/river_small_rocks.webp')});
 const green=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const displays=[],obstacles=[];
 const petals=['#ffdc91','#ffffda','#fed449','#fba8d1','#eebffa'];
 for(const a of colonies){
   if(a.water)continue;
   const node=group(scene);
   node.name=a.title+' • planting';
   displays.push({x:a.x,z:a.z,node});
   const ferns=[],flowers=[],palms=[],rocks=[];
   const garden=a.region.name==='garden',dry=a.region.name==='canyon',wet=a.region.name==='lagoon';
   if(garden){
     const pads=[],buds=[];
     for(let j=0;j<107;j++){
       const angle=j*2.4,r=random()*.7+.11,x=a.x+13*r*cos(angle),z=a.z+11*r*sin(angle);
       const w=.24+.25*random();
       if(pads.some(([u,,v,size])=>hypot(u-x,z-v)<w+size+.1))continue;
       pads.push([x,sea-.03,z,w,angle,'#c8ffca']);
       if(j%4===0)buds.push([x,sea+.02,z,w*.78,angle,j%3?'#ffaada':'#ffffdf']);
     }
     lilies(node,time,pads,buds);
   }
   const count=(garden?360:dry?142:240)*(economical?.57:1);
   for(let j=0;j<count;j++){
     const angle=TAU*random(),r=6+random()*39;
     const x=a.x+r*cos(angle),z=a.z+r*sin(angle);
     const tint=petals[j%petals.length];
     const fan=j%9===0;
     const y=ground(x,z);
     if(y<sea-.05)continue;
     if(fan&&r>14&&r<29&&(z<a.z+3||abs(x-a.x)>19)&&(!dry||j%5===0)){
       const h=(garden?1.36:.74)+random()*.52;
       palms.push([x,y-.13,z,h,angle,j%2?'#ccffa7':'#97bf96']);
       obstacles.push([x,y,z,3.15*h]);
     }
     if(j%4===0&&r>13){
       const scale=(dry||a.id===8?3.83:1.22)*(.2+.9*random());
       const t=dry?'#ee9961':a.id===8?'#889299':'#bac4a4';
       rocks.push([x,y-.235*scale,z,[1.25*scale,scale,1.53*scale],angle,t]);
       if(scale>1.6)obstacles.push([x,y,z,scale*1.62]);
     }
     const heads=!dry&&j%3!==0;
     for(let k=0;k<(garden?27:14);k++){
       const u=x+random()*6-3,v=z+random()*4-2;
       const h=(.21+.63*random())*(garden?1.38:dry?.54:1);
       if(abs(v-a.z-2)<7&&abs(u-a.x)<10&&!garden)continue;
       const height=ground(u,v);
       if(height<sea)continue;
       const flower=heads&&k%3;
       const color=flower?tint:dry?'#b9884d':wet?'#77973b':k%2?'#7a992f':'#adc944';
       (flower?flowers:ferns).push([u,height-.054,v,[h,h*(wet?1.53:1),h],random()*TAU,color]);
     }
   }
   if(wet){
     for(let j=0;j<1600;j++){
       const x=a.x-77+154*random(),z=a.z-37+51*random(),h=.65+random()*.73;
       const y=ground(x,z);
       if(y<-.49||y>.21)continue;
       ferns.push([x,y-.116,z,[.52,h,.53],TAU*random(),j%3?'#73943e':'#a7923d']);
     }
   }
   // Low tufts at the edge of the nesting patch give the small
   // hatchlings something to look out from without hiding their faces.
   if(a.id===0||a.id===16){
     const local=seed(156+a.id);
     for(let i=0;i<58;i++){
       const theta=i*2.4,r=2.8+local()*9;
       const x=a.x+r*cos(theta),z=a.z+r*sin(theta);
       if(dry&&i%3===0){
         const scale=.12+local()*.41;
         rocks.push([x,a.y-.22*scale,z,[1.72*scale,scale,1.2*scale],theta,'#ffd194']);
       }
       for(let j=0;j<8;j++){
         const h=.13+local()*.35;
         const color=dry?'#cfad67':j%2?'#99c146':'#517d27';
         ferns.push([x+local()-.5,a.y-.05,z+local()-.5,h,local()*TAU,color]);
       }
     }
   }
   foliage(node,ferns);bloom(node,flowers);
   if(rocks.length)batch(node,rock,shale,rocks,true);
   if(palms.length)batch(node,fronds,green,palms,true);
 }
 return {obstacles,update(eye){
   for(const {x,z,node} of displays)node.visible=hypot(eye.x-x,eye.z-z)<(economical?159:265);
 }};
}
