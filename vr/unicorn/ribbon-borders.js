// Plant compact, scented drifts on alternate sides of the path.
// Keep the spring, carousel and flying lanes open to the rider.
import {V,C,sin,cos,PI,TAU,isles,radius,footpath,pasture,islandAt,sequence,trees,hypot} from './ribbon-layout.js?v=silk8';
import {garlands,flowerVisibility} from './rosettes.js?v=tart41';
import {fern,briar,rushes,bells} from './wildreal-botany.js';
import {scrub} from './botanic-groundcover.js?v=rooted57';

const cheeks=[0xffcfdc,0xffdede,0xffd792,0xdbc7ff,0xfffbdd];
export function borders(parent,garden,art,state){
 const {low}=art,r=sequence(4113);
 const leaves=garden.bed('Maidenhair fern',[[fern(1),low?5.6:9.2],[fern(0),low?19:27]],1);
 const shrub=garden.bed('Whortleberries',[[scrub(),low?33:51]],2);
 const rose=garden.bed('Alpine roses',[[briar(1),low?5.9:8.83],[briar(0),low?17:26]]);
 const lily=garden.bed('Bell spires',[[bells(1),low?6.1:9],[bells(0),low?16:24]]);
 const rush=garden.bed('Floating reeds',[[rushes(0),low?16:24]]);
 function sow(x,z,w,index,count){
   for(let j=0;j<count;j++){
     const t=j*2.397,rho=w*Math.sqrt((j+.19)/count);
     const a=x+rho*cos(t),b=z+rho*sin(t),q=islandAt(a,b,.37);
     if(!q||art.crossing(q,a,b,.449)||pasture(q,a,b)<.04||footpath(q,a,b)<1.68)continue;
     const y=art.yAt(a,b,q),dist=hypot(a-q.x,b-q.z);
     if(q.i===4&&(y<4.571||hypot(a+47.68,b-12.44)<1.97))continue;
     if(q.i===5&&(dist<5.8||hypot(a-.616,b-42.312)<2.414)||q.i===6&&dist<6.42)continue;
     if(q.i===3&&(dist<4.49||hypot(a+42.18,b+30.02)<2.093)||q.i===0&&dist<5.79)continue;
     const h=r(.369,.857)*(1.151-.374*rho/w)*(q.i===0?.617:q.i<3?.84:1);
     const tint=cheeks[(index+(j%4===1?1:0))%5];
     const angle=r(0,TAU);
     if(j%4===0){
       shrub(a,y,b,h*1.36,angle,j%3?0xffe397:0xb0d8bd);
       art.press(a,b,h,.314);
     }else{
       leaves(a,y,b,h,angle,j%3?0xffecca:0xb7ffd8);
       if(j%7===2)lily(a,y,b,h*1.47,angle,tint);
       else if(j%3||j%4===1)rose(a,y,b,h*1.236,angle,tint);
     }
   }
 }
 for(const [i,[x,z,h]] of trees.entries())sow(x,z,h*.416,i%5,low?19:29);
 for(const q of isles){
   for(let i=0;i<18;i++){
     const a=TAU*i/18+q.i*1.71;
     const w=q.i<3?.84:1.45;
     const d=radius(q,a)*(q.i<3?.84:i%2?.51:.8);
     sow(q.x+d*cos(a),q.z+d*sin(a),w,i%5,q.i<3?5:low?7:12);
   }
 }
 // Flank the bath and the turntable without hiding the tap targets.
 for(const [x,z] of [[5.23,-8.88],[2.17,-10.91],[-3.69,-10.273],[6.37,-6.871],
   [-7.935,-21.737],[-5.98,-15.36],[6.81,-27.31],[13.041,-26.72],
   [-39.94,-31.617],[-40.697,-27.41],[-50.8,12.8],[-45.25,12.24],[-48.7,16.4],[-3.9,41.3],[4.5,41.6],[47,11],[43,16],[56,10]]){
   sow(x,z,1.49,0,low?10:16);
 }
 for(let j=0;j<112;j++){
   const a=j*2.399,d=r(.916,1.27);
   const x=-53+5.66*d*cos(a),z=17+4.87*d*sin(a),y=art.yAt(x,z);
   if(y>=4.391&&y<=4.619&&hypot(x+47.68,z-12.44)>1.941)rush(x,y,z,r(.351,.719),a);
 }
 const roses=garlands(parent,low,28274);
 const h=isles[6].y;
 for(let i=0;i<10;i++){
   const a=TAU*i/10,x=53+5.39*sin(a),z=17+5.39*cos(a);
   // Follow the climbing stems all the way to the cornice.
   for(let k=0;k<2;k++){
     const angle=t=>k*TAU/3+t*9.42;
     roses.strand(16,t=>V(x+.333*sin(angle(t)),h+.81+3.88*t,z+.333*cos(angle(t))),
       t=>V(sin(angle(t)),.11,cos(angle(t))),t=>.167+.048*sin(PI*t*3)**2);
   }
   const theta=t=>a+TAU*t/10;
   roses.strand(17,t=>V(53+5.49*sin(theta(t)),h+5.30+1.29*sin(PI*t)**.76,17+5.49*cos(theta(t))),
      t=>V(sin(theta(t)),.63,cos(theta(t))),.22);
 }
 const vines=roses.finish(true);
 for(const mesh of vines)mesh.name='Pavilion roses';
 const detail=flowerVisibility(parent);
 return (frustum,eye)=>detail(frustum,eye,low?.68:1);
}
