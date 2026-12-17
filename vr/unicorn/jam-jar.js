import * as T from 'three';
import {jamGarden,glazes} from './jam-garden.js?v=rose62';
import {kitchen} from './jam-kitchen.js?v=forest45';
import {V,C,group,TAU,halo,shadow} from '../cretaceous/field.js';
import {Inlay,bloom,gold,champagne,pearl} from './ornaments.js?v=opal5';
import {s,lerp} from './upland-plan.js?v=swan13';
import {houses,bakery,height,fence} from './cloudberry-plan.js?v=tart41';
import {gingham,tiedBow} from './weavers.js?v=swan13';
const {cos,sin,PI,hypot,abs,max,sqrt}=Math;
const trim=0xffedcb,wood=0x814037,caramel=0xb9603a,blue=0x234e71;
const hues={
 strawberry:[0x982247,0xfc335a,0x388e69],blueberry:[0x312d74,0x648dff,0x6159bd],
 apricot:[0xf2341a,0xffbe45,0x31948f],blackberry:[0x381559,0x755ac9,0x543695],
 pear:[0x649f27,0xd1db35,0x387656],cherry:[0x8e1e51,0xee1856,0xdf3c59]
};
function roof(b,kind,low){
 const [dark,sun]=hues[kind];
 const berry=kind==='strawberry',pear=kind==='pear',bramble=kind==='blackberry';
 const h=pear?1.26:berry?1.113:.871;
 function point(u,v){
   const a=TAU*u;
   const t=v*PI*.576-.076*PI;
   const l=cos(t)*(.964+.123*sin(PI*v)-(pear?.44:berry?.196:.076)*v);
   const r=l*(1+.018*cos(a*7)+(bramble?.056*cos(a*14)*sin(PI*7*v):0));
   return V(r*sin(a),1.007+h*sin(t)+.011*cos(14*a)*cos(t),r*cos(a));
 }
 const stain=(u,v)=>{
   const edge=Math.pow(abs(cos(7*PI*u)),1.63);
   return C(dark).lerp(C(sun),.192+(1-(v-.653)**2)*(.6+.19*edge))
     .lerp(C(0xffebbc),v**5*.26);
 };
 b.cloth('enamel',stain,point,low?42:84,low?15:27,true);
 b.turn('wood',wood,0,0,0,[[.66,.826],[.951,.763],[.971,.815],[.86,.826],[.721,.91]],40);
 b.strand('gilt',gold,.012,u=>point(u,.047),70);
 b.strand('wood',trim,.031,u=>point(u,0),56);
 for(let j=0;j<28;j++){
   const a=(j+.5)*TAU/28;
   const f=u=>V(.929*sin(a+(u-.5)*TAU/28),.782-.06*sin(PI*u),.929*cos(a+(u-.5)*TAU/28));
   b.strand('wood',trim,.014,f,6,4);
 }
 if(berry){
   for(let j=0;j<7;j++){
     const n=30-j*3;
     for(let i=0;i<n;i++){
       const u=(i+.5+.43*(j%2))/n,v=.11+.113*j,a=u*TAU;
       const p=point(u,v),e=point(u,v+.01).sub(p);
       const q=new T.Euler(Math.atan2(e.x*sin(a)+e.z*cos(a),e.y),a,0,'YXZ');
       b.bead('enamel',0xffc975,p.x,p.y,p.z,.015,.032,.009,[q.x,q.y,q.z,q.order],8);
     }
   }
 }
 const tip=1.007+h,tint=kind==='blueberry'?0x355268:0x558529;
 for(let j=0;j<(pear?3:8);j++){
   const a=j*2.4;
   b.cloth('silk',(u,v)=>C(tint).lerp(C(0xc1db61),.74*v*(1-.63*abs(u-.5))),(u,v)=>{
     const w=(u-.5)*(.491+.035*sin(TAU*v*3))*sin(PI*v)**.7;
     const l=(pear?.38:.561)*v;
     return V(l*sin(a)+w*cos(a),tip+.046+.083*sin(PI*v)-.334*v*v+.072*abs(w),l*cos(a)-w*sin(a));
   },5,9);
 }
 b.strand('wood',0x608131,.048,[V(0,tip-.032,0),V(.017,tip+.149,-.037),V(-.119,tip+.305,-.041)],8);
 for(const k of [-1,1]){
   const y=tip+(k===-1?.224:.162);
   b.cloth('silk',(u,v)=>C(0x2f6529).lerp(C(0xc4de5a),v),(u,v)=>V(-.03+k*.32*v,
     y+.14*v+.071*sin(PI*v)-(u-.5)**2*.31,-.026+(u-.5)*.323*sin(v*PI)),6,6);
 }
 if(!low){
   for(let j=0;j<5;j++){
     const a=TAU*j/5;
     b.bead('silk',0xfff2da,.051+.081*sin(a),tip+.168+.081*cos(a),.092,.061,.088,.027,[0,0,-a],10);
   }
   b.bead('gilt',gold,.051,tip+.168,.117,.048);
 }
}
function portal(b,shade){
 const z=.793,r=.211;
 b.turn('stone',trim,0,0,.84,[[0,0],[.328,.001],[.328,.044],[.291,.061],[.291,.096],[0,.097]],26,V(1,1,.641));
 b.block('wood',shade,0,.238,z,.423,.445,.081);
 b.bead('wood',shade,0,.432,z,.214,.217,.052,null,24);
 for(let k=-4;k<=4;k++){
   const x=k*.046,h=.438+sqrt(max(0,r*r-x*x))-.096;
   b.block('wood',C(shade).multiplyScalar(.91+.13*cos(12.63*k*k)),x,.093+h*.5,z+.043,.043,h,.021);
 }
 const arch=[V(-r,.084,z+.062),V(-r,.291,z+.062)];
 for(let j=0;j<=20;j++){
   const a=PI*j/20;
   arch.push(V(-r*cos(a),.431+r*sin(a),z+.062));
 }
 arch.push(V(r,.291,z+.062),V(r,.084,z+.062));
 b.strand('wood',wood,.053,arch,29);
 b.strand('wood',trim,.032,arch.map(p=>p.clone().add(V(0,0,.038))),29);
 b.bead('pane',blue,0,.457,.861,.11,.11,.031,null,16);
 b.ring('gilt',gold,0,.457,.883,.104,.012);
 for(const a of [0,PI/3,-PI/3])b.block('gilt',champagne,0,.457,.899,.011,.212,.009,[0,0,a]);
 b.ring('gilt',gold,.141,.263,.87,.023,.005);
 b.bead('gilt',gold,.141,.279,.858,.019);
}
function porthole(b,a,shade,detail){
 const x=.823*sin(a),z=.823*cos(a),q=[0,a,0],axis=V(sin(a),0,cos(a)),side=V(cos(a),0,-sin(a));
 b.bead('pane',blue,x,.446,z,.171,.191,.051,q,18);
 for(const k of [-1,1]){
   const centre=V(x,.446,z).addScaledVector(axis,.046).addScaledVector(side,.059*k);
   b.bead('pane',0x187c9c,centre.x,.446,centre.z,.068,.128,.018,q,14);
   b.rod('gilt',champagne,centre.clone().addScaledVector(side,-.045).setY(.56),
       centre.clone().addScaledVector(side,.05).setY(.484),.005,.005,6);
 }
 b.ring('wood',wood,x,.446,z,.17,.037,q,V(1,1.14,1),20);
 const trimAt=V(x,.446,z).addScaledVector(axis,.027);
 b.ring('wood',trim,trimAt.x,.446,trimAt.z,.163,.023,q,V(1,1.14,1),20);
 for(let k=0;k<2;k++){
   const m=trimAt.clone().addScaledVector(axis,.047);
   b.block('wood',trim,m.x,.446,m.z,k?.018:.305,k?.34:.019,.015,q);
 }
 const box=trimAt.clone().addScaledVector(axis,.007);
 b.block('wood',shade,box.x,.224,box.z,.434,.099,.132,q);
 b.block('wood',trim,box.x,.257,box.z,.454,.024,.145,q);
 for(let j=0;j<9;j++){
   const p=box.clone().addScaledVector(side,(j-4)*.041).addScaledVector(axis,.056);
   b.bead('silk',0x45873d,p.x,.289,p.z,.044,.043,.043,null,7);
   if(detail&&j%2===0)bloom(b,p.x,.304,p.z,.057,j%4===0?0xff576d:0xffefbf,.932);
   else b.bead('silk',j%2?0xffc16d:0xea3c72,p.x,.317,p.z,.028,.029,.029,null,7);
 }
}
function chimney(b){
 b.block('stone',0xb86048,.566,1.52,-.17,.263,.93,.244);
 for(let i=0;i<7;i++){
   b.block('stone',0xffb98c,.566,1.477+.082*i,-.17,.267,.009,.25);
   b.block('stone',0xffbc80,.566+(i%2?-.047:.039),1.519+.082*i,-.046,.009,.087,.014);
 }
 b.block('stone',caramel,.566,2.032,-.17,.309,.13,.301);
 b.block('stone',trim,.566,2.092,-.17,.332,.029,.326);
 b.block('stone',wood,.566,2.117,-.17,.234,.014,.211);
}

function cottage(root,model,index,low){
 const [fruit,x,z,w,yaw]=model;
 const hut=group(root,x,height(x,z),z);hut.rotation.y=yaw;hut.scale.setScalar(w);hut.name=fruit;
 const b=new Inlay(true),tint=hues[fruit][2];
 b.turn('stone',0xffdfb5,0,0,0,[[.832,-.11],[.839,.072],[.809,.218],[.825,.58],[.793,.952],[0,.978]],36);
 b.turn('wood',tint,0,0,0,[[.851,-.18],[.851,.044],[.86,.058],[.86,.089],[.81,.102]],40);
 b.turn('wood',trim,0,0,0,[[.807,.65],[.844,.683],[.844,.717],[.79,.735]],40);
 for(const k of [-1,1]){
   porthole(b,k*.693,tint,!low);
   porthole(b,k*1.724,tint,false);
   porthole(b,k*2.612,tint,false);
   const x=k*.342;
   b.rod('wood',wood,V(x,.524,.728),V(x,.524,.92),.012);
   b.bead('light',0xffbe53,x,.417,.911,.043,.072,.043,null,10);
   b.turn('gilt',gold,x,.456,.911,[[0,-.007],[.06,0],[.027,.034],[.014,.047],[.009,.062]],10);
   b.bead('gilt',gold,x,.353,.911,.031,.019,.036,null,8);
 }
 portal(b,tint);
 if(index%2===0)chimney(b);
 if(index<3){
   for(const side of [-1,1]){
     const track=u=>{
       const a=side*(1.351-.409*u+.094*sin(u*9)),r=.858+.031*cos(u*PI*7);
       return V(r*sin(a),.024+u*.69,r*cos(a));
     };
     b.strand('silk',0x436133,.019,track,21);
     for(let j=0;j<31;j++){
       const p=track(j/31),k=j%2===0?-1:1;
       b.bead('silk',j%3===0?0x447a2e:0x589531,p.x+.03*k,p.y,p.z-.043*k*side,.033,.066,.043,[k*.512,0,k*.683],7);
       if(j%3===0)bloom(b,p.x+.024*side,p.y,p.z+.044,.058,j%2===0?0xff5366:0xffcd88,1.23);
     }
   }
 }
 glazes(b.finish(hut));
 const cap=new Inlay(low);
 roof(cap,fruit,low);glazes(cap.finish(hut));
 return hut;
}
const flavours=[0xc70c3e,0x6c2da6,0xff9111,0xae154f,0x8e2c95];
function tart(root,j,low){
 const b=new Inlay(low),flavor=flavours[j];
 b.cloth('wood',(u,v)=>C(0xb6551d).lerp(C(0xffc565),v),(u,v)=>{
   const a=u*TAU;
   const r=.137+.047*v+.009*cos(a*14)*v;
   return V(r*sin(a),v*.112,r*cos(a));
 },56,4,true);
 b.ring('wood',0xf6be66,0,.109,0,.163,.016,[1.571,0,0]);
 b.bead('wood',0xd17a32,0,.013,0,.14,.023,.14,null,20);
 b.bead('enamel',flavor,0,.119,0,.167,.058,.167,null,22);
 for(let k=0;k<5;k++){
   const a=k*TAU/5;
   b.bead('enamel',flavor,.095*sin(a),.142,.095*cos(a),.041,.043,.041,null,10);
 }
 for(let k=0;k<3;k++){
   const d=.165+.043*k,w=.075-.018*k;
   b.bead('silk',pearl,.012*cos(k*4),d,.022,w,w*.81,w,null,14);
 }
 b.bead('enamel',j===1||j===3?0x351358:0xff2845,0,.277,.026,.041);
 b.bead('silk',0x5a9f2d,.034,.28,.012,.076,.019,.032,[0,.22,.46],12);
 const pastry=b.finish(root);
 return pastry;
}
function stand(root,low){
 const [x,z]=bakery;
 const base=group(root,x,height(x,z),z);
 base.rotation.y=Math.atan2(-49-x,20-z);
 const b=new Inlay(low);
 b.turn('wood',caramel,0,0,0,[[.52,.03],[.556,.11],[.414,.168],[.174,.314],[.162,.62],
   [.296,.773],[.434,.808],[.916,.837],[.916,.926],[0,.931]],28,V(1.64,1,.92));
 b.ring('gilt',gold,0,.849,0,.915,.021,[1.571,0,0],V(1.632,.931,1));
 gingham(b,.983,1.535,.867,0xeb4363);
 tiedBow(b,0,.806,.973,.229,0x00a1a6);
 b.bead('wood',0xfff4c8,0,.957,0,1.473,.034,.838,null,36);
 shadow(base,0,.021,0,3.442,2.214,.5);
 const actor=Array.from({length:5},(_,j)=>{
   const x=(j-2)*.475,y=1.036,z=.572-abs(j-2)*.053;
   b.bead('nacre',pearl,x,.998,z,.255,.05,.255,null,24);
   b.ring('gilt',gold,x,1.016,z,.236,.008,[1.571,0,0]);
   const cake=tart(base,j,low);
   cake.position.set(x,y,z);
   return {cake,x,y,z};
 });
 for(const sign of [-1,1]){
   const x=sign*1.331;
   b.turn('wood',wood,x,.91,-.218,[[.066,0],[.076,.183],[.05,.214],[.048,1.039],[.078,1.087],[.051,1.134],[0,1.16]]);
   b.bead('gilt',champagne,x,2.081,-.218,.077);
 }
 const y=2.797;
 b.strand('wood',caramel,.047,[V(-1.337,2.061,-.218),V(-.894,2.462,-.281),V(0,y,-.3),V(.894,2.462,-.281),V(1.337,2.061,-.218)],24);
 for(let k=-6;k<=6;k++){
   const x=k*.188,h=2.783-.447*x*x-.013*abs(x);
   if(k!==0&&abs(k)<3)continue;
   b.bead('silk',0x308437,x,h,-.294,.152,.054,.031,[0,0,-k*.15],9);
   bloom(b,x,h-.035,-.229,.134,k%2===0?0xff3861:0xffcf57,PI/2);
 }
 b.finish(base);
 const chime=new Inlay(low);
 chime.turn('gilt',gold,0,0,0,[[.012,-.417],[.216,-.406],[.227,-.381],[.159,-.322],[.134,-.142],
   [.106,-.098],[.067,-.069],[.029,-.064],[.021,-.01]],28);
 chime.bead('gilt',wood,0,-.431,0,.056);
 tiedBow(chime,0,-.053,.074,.173,0x089f9e);
 const bell=chime.finish(base);
 bell.position.set(0,y,-.296);
 return {base,bell,actor};
}
function gardenFence(root,low){
 const b=new Inlay(low);
 for(const [i,[x,z]] of fence.entries()){
   const y=height(x,z);
   b.rod('wood',trim,V(x,y-.143,z),V(x,y+1.056,z),.117,.117,8);
   b.bead('wood',pearl,x,y+1.138,z,.132,.149,.132,null,10);
   if(!i)continue;
   const [x1,z1]=fence[i-1];
   for(const h of [.35,.868]){
     b.rod('wood',trim,V(x,y+h,z),V(x1,height(x1,z1)+h,z1),.077,.078,6);
   }
   for(let j=1;j<8;j++){
     const u=j/8,px=lerp(x,x1,u),pz=lerp(z,z1,u),a=Math.atan2(x-x1,z-z1);
     const py=height(px,pz)+.016*cos(j);
     b.block('wood',trim,px,py+.487,pz,.088,.871,.198,[0,a,0]);
   }
 }
 return b.finish(root);
}
function smoke(root,low){
 const count=low?8:19,clouds=new Float32Array(count*3*3);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(clouds,3));
 const puffs=new T.Points(g,new T.PointsMaterial({color:0xfff5e6,size:3.241,depthWrite:false,
   map:halo([[0,.46],[.201,.29],[.46,.11],[.69,.056],[1,0]]),transparent:true}));
 puffs.frustumCulled=false;root.add(puffs);
 const chimneys=houses.filter((h,j)=>j%2===0).map(([,x,z,w,a])=>V(x+(.566*cos(a)-.17*sin(a))*w,height(x,z)+w*2.112,z-(.566*sin(a)+.17*cos(a))*w));
 return (t,age)=>{
   const hot=s(age,.14,1.191)*(1-s(age,3.95,6.91));
   for(const [k,{x,y,z}]of chimneys.entries())for(let i=0;i<count;i++){
     const j=3*(count*k+i),d=(t*.243+i/count+k*.58)%1;
     clouds[j]=x+d*(.42+1.911*d+sin(13*d-t*3+k)*.468);
     clouds[j+1]=y+6.708*d;
     clouds[j+2]=z+.652*d*cos(12*d+k-t*3.071);
   }
   puffs.material.opacity=.14+.725*hot;g.attributes.position.needsUpdate=true;
 };
}
export function jamJar(parent,low){
 const root=group(parent);
 const huts=houses.map((house,i)=>cottage(root,house,i,low));
 const pastries=group(root),{base,actor,bell}=stand(pastries,low);
 const posts=gardenFence(root,low),fire=smoke(root,low);
 let struck=-90;
 function play(t){
   if(t-struck>3.12)struck=t;
   return {at:base.position.clone().add(V(0,1.872,0)),hz:659.25,notes:[1,.75,1,.75,1,1.25]};
 }
 const cook=kitchen(base,actor,low,play),garden=jamGarden(root,base,low);
 return {play,gamePlay:cook.gamePlay,touch(ray,t){
   if(pastries.visible&&root.visible){
     const game=cook.touch(ray,t);
     if(game)return game;
   }
   if(pastries.visible&&root.visible&&ray.intersectObject(base,true)[0]?.distance<12)return play(t);
 },tick(t,eye,camera){
   const d=hypot(eye.x+56,eye.z-25);
   root.visible=d<(low?61:81);if(!root.visible)return;
   garden(eye,camera);
   posts.visible=d<(low?39:55);
   for(const hut of huts)hut.visible=hut.position.distanceTo(eye)<(low?36:55);
   pastries.visible=d<(low?21:35);
   if(pastries.visible)cook.tick(t,eye);
   const age=t-struck;
   const v=1-s(age,.61,3.266);
   bell.rotation.z=sin(13*age)*.74*v;
   fire(t,age);
   for(const [i,o] of actor.entries()){
     const a=max(0,age-.291*i-.18);
     const hop=sin(PI*s(a,0,1.33))+.153*sin(PI*s(a,1.33,1.67));
     o.cake.position.set(o.x,o.y+hop*(.384+.064*i),o.z+hop*.424);
     o.cake.rotation.set(hop*.631,s(a,0,1.33)*TAU,hop*.18*sin(i*4));
   }
 }};
}
