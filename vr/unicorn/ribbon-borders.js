// Beds are planted around the trees and the bridge landings. Open lanes
// through the middle are kept clear for the unicorns and their riders.
import {V,C,sin,cos,PI,TAU,isles,radius,footpath,lawn,pasture,islandAt,sequence,trees,hypot} from './ribbon-layout.js?v=silk8';
import {Bed,softPetals} from './hollow-botany.js?v=forest45';
import {garlands,flowerVisibility} from './rosettes.js?v=tart41';

const grape=C(0x145651),fern=C(0x60ae39),tips=C(0xe4f783);
const amber=C(0xf78414),pollen=C(0xffde72),milk=C(0xfff8eb);
const cheeks=[0xff8eac,0xffc3c8,0xffc577,0xd6acff,0xfffbdd];
function greenery(simple){
 const g=new Bed();
 for(let i=0;i<(simple?8:13);i++){
   const a=i*2.4,r=.461+.25*cos(a*1.8),dy=.51+.37*sin(i*3.17+.8);
   g.leaf(V(.091*sin(a),-.12,.091*cos(a)),a,r,dy,.123,grape,i%3?fern:tips,.471,simple?2:4);
 }
 return g.geometry();
}
// Cup-shaped windflowers with a little curl at the lip. The three stems
// in a tuft sway together. The veins travel with the bending surface.
function buttercups(simple){
 const shape=new Bed();
 for(let i=0;i<3;i++){
   const height=1.103-.163*i,a=i*2.4+.28,d=.27+.103*i;
   const stem=t=>V(d*t*t*sin(a),height*t-.053,d*t*t*cos(a));
   shape.tube(stem,.019,grape,fern,4,simple?3:6,1);
   const tip=stem(1);
   const up=V(.52*sin(a),1,.52*cos(a)).normalize();
   const x=V(cos(a),0,-sin(a)),z=x.clone().cross(up);
   for(let j=0;j<5;j++){
     const phase=j*TAU/5;
     shape.sheet(simple?2:4,simple?2:4,(u,v)=>{
       const b=phase+(u-.5)*1.73,edge=sin(PI*u);
       const w=(.027+.143*v)*(.38+.62*edge)+.048*sin(v*PI);
       const h=.135*v+.074*(1-edge)*v-.051*v**4+.024*sin(b*2)*v;
       const p=tip.clone().addScaledVector(x,w*sin(b)).addScaledVector(z,w*cos(b)).addScaledVector(up,h);
       return [p,amber.clone().lerp(milk,Math.min(1,.25+v*1.067)*(.81+.19*edge)),1];
     });
   }
   shape.ellipse(tip.clone().addScaledVector(up,.072),V(.063,.057,.061),pollen,simple?5:8,simple?3:5,1);
 }
 return shape.geometry();
}

export function borders(parent,plants,low,clock){
 const r=sequence(4113),leaves=[],buds=[];
 function sow(x,z,w,index,count){
   for(let j=0;j<count;j++){
     const t=j*2.397,rho=w*Math.sqrt((j+.19)/count);
     const a=x+rho*cos(t),b=z+rho*sin(t),q=islandAt(a,b,.37);
     if(!q||pasture(q,a,b)<.04||footpath(q,a,b)<1.68)continue;
     const y=lawn(q,a,b),dist=hypot(a-q.x,b-q.z);
     if(q.i===4&&(y<4.56||hypot(a+47.68,b-12.44)<1.75))continue;
     if(q.i===5&&dist<5.8||q.i===6&&dist<6.42||q.i===3&&dist<3.84)continue;
     const h=r(.37,.729)*(1.13-.28*rho/w)*(q.i===0?.67:1);
     leaves.push([a,y-.046,b,h*1.176,r(0,TAU),j%2?0xfff3bd:0xcbfff7]);
     if(j%3!==0)buds.push([a,y-.017,b,h,r(0,TAU),cheeks[(index+(j%4===1?1:0))%5]]);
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
 for(const [x,z] of [[-50.8,12.8],[-45.25,12.24],[-48.7,16.4],[-3.9,41.3],[4.5,41.6],[47,11],[43,16],[56,10]]){
   sow(x,z,1.49,0,low?10:16);
 }
 const material=softPetals(clock),near=low?6.75:10.78;
 plants.add('Springs ferns',greenery(low),material,leaves,near);
 plants.add('Thickets',greenery(true),material,leaves,low?19:28,near);
 plants.add('Silk windflowers',buttercups(low),material,buds,near);
 plants.add('Cloud buttercups',buttercups(true),material,buds,low?23:34,near);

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
