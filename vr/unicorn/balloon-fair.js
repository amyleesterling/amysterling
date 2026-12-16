import * as T from 'three';
import {V,C,TAU,group,shadow} from '../cretaceous/field.js';
import {Inlay,champagne,gold,pearl} from './ornaments.js?v=opal5';
import {wicker,tiedBow} from './weavers.js?v=swan13';
import {baskets,height} from './cloudberry-plan.js?v=canter14';
import {s} from './upland-plan.js?v=swan13';
const {sin,cos,PI,hypot}=Math;
const palette=[
 [0xe24668,pearl,0xff8794,0xffe495],
 [0x226495,0x42dcde,0xdefbe4,0x1a9399],
 [0x812581,0xf794e8,0xffddce,0xc756a7],
 [0xffb93a,0xf56635,0xffde84,pearl],
 [0x369589,0x638534,0xa5e153,0xfffbbc]
];
const profile=new T.CatmullRomCurve3([[.693,3.074],[1.041,3.786],[1.952,4.856],
 [2.882,5.943],[3.346,6.961],[3.328,8.11],[2.953,8.99],[2.219,9.719],[1.275,10.193],[.057,10.398]].map(([x,y])=>V(x,y,0)));
const point=(u,v,offset=0)=>{
 const theta=u*TAU,q=profile.getPoint(v);
 const r=q.x*(.958+.046*sin(u*16*PI)**2)+offset;
 return V(r*sin(theta),q.y,r*cos(theta));
};
function envelope(b,index,low){
 const color=palette[index];
 for(let j=0;j<16;j++){
   const tone=C(color[j%4]),light=C(0xfff2ea);
   b.cloth('silk',(u,v)=>tone.clone().lerp(light,.11*v**2)
     .multiplyScalar(.788+.13*v+.177*sin(u*PI)),
     (u,v)=>point((j+u)/16,v),low?5:9,low?14:28);
   b.strand('silk',champagne,.023,u=>point(j/16,u,.015),19,4);
 }
 const band=u=>.419+.058*cos(TAU*u*8);
 const hem=u=>.413+.059*cos(TAU*u*8)-.027*sin(TAU*16*u)**2;
 b.cloth('silk',color[1],(u,v)=>point(u,band(u)+.075*v,.03),128,4,true);
 for(const fn of [hem,band,u=>band(u)+.077]){
   b.strand('gilt',gold,.031,u=>point(u,fn(u),.046),208,5);
 }
 for(let j=0;j<8;j++){
   const a=j/8,p=point(a,band(a)+.037,.079);
   b.bead('gilt',gold,p.x,p.y,p.z,.173,.204,.173,null,9);
   if(low)continue;
   for(let k=0;k<5;k++){
     const tilt=k*TAU/5,l=point(a+.012*sin(tilt),band(a)+.039+.021*cos(tilt),.126);
     b.bead('silk',pearl,l.x,l.y,l.z,.131,.133,.127,null,9);
   }
   b.gem(0x30bfc4,p.x,p.y-.36,p.z,.107,.207);
 }
 b.turn('silk',color[0],0,0,0,[[.71,2.975],[.749,3.083],[.876,3.481],[.981,3.68]],28);
 b.ring('gilt',gold,0,3.013,0,.723,.052,[PI*.5,0,0]);
 b.ring('gilt',gold,0,3.614,0,.972,.04,[PI*.5,0,0]);
 b.bead('gilt',gold,0,10.361,0,.446,.116,.446);
 b.bead('gilt',champagne,0,10.542,0,.144,.24,.144);
}
function carriage(b,i){
 wicker(b,1.098,.994,1.098,11,28);
 const {low}=b;
 const hem=u=>.696+.137*cos(u*TAU*6);
 b.cloth('silk',palette[i][0],(u,v)=>V(1.11*sin(TAU*u),hem(u)+(.991-hem(u))*v,1.11*cos(TAU*u)),96,3,true);
 b.strand('gilt',gold,.023,u=>V(1.14*sin(TAU*u),hem(u),1.14*cos(TAU*u)),96,4);
 for(let i=0;i<12;i++){
   const a=TAU*i/12;
   const bot=V(1.053*sin(a),.895,1.053*cos(a));
   const top=point(i/12,.001);
   b.rod('wood',0xf4d18a,bot,top,.026,.026,6);
   if(i%2===0)b.bead('gilt',gold,bot.x,bot.y,bot.z,.089,.09,.09,null,8);
 }
 b.turn('gilt',gold,0,0,0,[[0,2.093],[.261,2.128],[.29,2.319],[.338,2.34],[.338,2.415],[0,2.442]],18);
 for(const k of [-1,1])b.rod('gilt',gold,V(.98*k,1,0),V(.26*k,2.24,0),.037,.033,6);
 if(!low)tiedBow(b,0,.888,1.142,.436,0xe82655,champagne);
}
function globe(parent,i,low){
 const [x,z,size,yaw]=baskets[i];
 const base=group(parent),y=height(x,z);
 base.scale.setScalar(size);
 const b=new Inlay(low||i>2);
 envelope(b,i,b.low);carriage(b,i);
 const shell=b.finish(base);
 const lamp=new Inlay(true);
 lamp.bead('light',champagne,0,.546,0,.172,.609,.172);
 lamp.bead('light',champagne,0,.943,0,.092,.583,.092);
 const burner=lamp.finish(base,false);burner.position.y=2.416;
 const shade=shadow(parent,x,y+.018,z,size*4.74,size*4.74,.54);
 let start=-100;
 function pose(t,eye){
   const age=t-start;
   const go=s(age,.81,10.4)-s(age,13.9,23.481),idle=[2.524,2.346,2.92,15.941,14.62][i];
   const velocity=sin(PI*go);
   const lift=go*[18.1,20.36,21.37,16.494,19][i];
   const xWalk=sin(.67*t+i*1.31)*.138+[.61,-6,6,-1,2][i]*go;
   const zWalk=-go*(32+3.038*i);
   base.position.set(x+xWalk,y+idle+lift+.139*sin(1.28*t+2*i),z+zWalk);
   base.rotation.set(.027*sin(t*.8+i),yaw+.164*cos(.537*t+i)+.133*velocity,.019*cos(.917*t-i)-.045*velocity);
   const fuel=(age>.04&&age<9.32)||(sin(t*.721+i*15)>.56);
   burner.visible=fuel;
   burner.scale.y=.871+.133*cos(t*26);
   shade.material.opacity=.436*(1-s(lift,0,5))/(1+.154*idle);
   shade.visible=eye.distanceToSquared(shade.position)<600&&shade.material.opacity>.03;
 }
 return {shell,base,pose,take(t){if(t-start>23.48)start=t}};
}
export function balloonFair(parent,low){
 const root=group(parent);
 const aerostats=baskets.map((_,j)=>globe(root,j,low));
 function play(t,index=-1){
   aerostats.forEach((a,j)=>{
     if(index<0||index===j)a.take(t+(index>=0?0:[.43,1.17,.35,1.49,0][j]));
   });
   return {at:V(-3,8.881,-68),hz:330,notes:[1,1.25,1.5,2,2.5,3]};
 }
 return {play,touch(ray,t){
   if(!root.visible)return;
   for(const [i,a]of aerostats.entries())if(ray.intersectObject(a.shell,true)[0]?.distance<35)return play(t,i);
 },tick(t,eye){
   root.visible=hypot(eye.x+3,eye.z+67)<(low?79:112);
   if(root.visible)for(const a of aerostats)a.pose(t,eye);
 }};
}
