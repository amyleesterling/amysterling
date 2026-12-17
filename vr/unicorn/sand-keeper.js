// Queenie, the little red rock crab who lives behind the bridge.
// Legs, arms, pincers, eyelids and crown use a single skinned draw.
import {shadow} from '../cretaceous/field.js';
import {rig} from './little-friends.js?v=pomelo49';
import {V,C,group,TAU,PI,sin,cos,max,s,gold,cream,aqua,butter} from './coast-jewels.js?v=tide55';
import {pierY} from './sand-moulds.js?v=tide55';

const shell=C(0xf74a44),red=C(0xb31448),light=C(0xff9140),milk=C(0xffefc2);
const ink=C(0x1a0b2b),pupil=C(0x10051b),lilac=C(0xad52dc),pink=C(0xfa488b);
function tiara(b){
 const pos=(u,v)=>{
   const a=u*TAU,h=(.5+.5*cos(5*a))**2;
   const r=.083+.033*v;
   return V(r*sin(a),v*(.042+.058*h),r*cos(a));
 };
 b.sheet(60,5,(u,v)=>[pos(u,v),gold.clone().lerp(butter,.7*v)],true);
 b.tube(u=>pos(u,1),.006,gold,butter,6,65);
 for(let i=0;i<5;i++){
   const a=i*TAU/5;
   b.ellipse(pos(i/5,1),V(.013,.013,.013),milk);
   b.ellipse(V(.104*sin(a),.042,.104*cos(a)),V(.017,.029,.017),aqua);
 }
 b.tube(u=>pos(u,0),.011,butter,gold,7,32);
}
export function keeper(parent,mat,low){
 const stage=group(parent);
 stage.name='Queen of Silk Sail Bay';
 const {joint,shape,trunk,finish}=rig('Queenie',mat.shell);
 const b=shape(),eyes=[],arms=[],legs=[];
 const n=low?19:29;
 const r=(u,v)=>red.clone().lerp(shell,s(v,.07,.51)).lerp(light,s(v,.45,1));
 b.ellipse(V(0,.232,-.012),V(.264,.174,.208),r,n,16);
 b.ellipse(V(0,.195,.042),V(.206,.121,.177),(_,v)=>C(0xff914a).lerp(milk,s(v,.09,.54)),n,15);
 // The shell rises to a row of pale scallops at the back.
 for(let i=0;i<15;i++){
   const a=i*PI/14;
   b.ellipse(V(.229*cos(a),.316,-.173*sin(a)-.011),V(.037,.023,.032),r,10,6);
   b.ellipse(V(.231*cos(a),.335,-.174*sin(a)-.01),V(.012,.006,.013),milk,8,4);
 }
 for(const side of [-1,1]){
   b.ellipse(V(.135*side,.228,.17),V(.047,.024,.017),pink,12,7);
   for(let k=0;k<3;k++)b.ellipse(V((.127+k*.011)*side,.232+.004*cos(k*2),.188-k*.003),V(.004,.008,.004),milk,6,4);
   // The upper half of the eye has a dark rim, and two highlights
   // sit on the cornea rather than on the moving iris.
   const stalk=joint('Eyestalk '+side,trunk,side*.106,.325,.09),cup=shape(stalk);
   cup.ellipse(V(),V(.104,.132,.098),r,n,11);
   const lid=joint('Blink '+side,stalk,0,.021,.044),eye=shape(lid);
   eye.ellipse(V(),V(.094,.103,.083),ink,n,13);
   eye.ellipse(V(0,-.007,.004),V(.091,.102,.083),cream,n,12);
   eye.ellipse(V(-side*.007,.001,.022),V(.083,.095,.082),(_,v)=>lilac.clone().lerp(ink,s(v,.09,.568)),n,14);
   eye.ellipse(V(-side*.008,.012,.039),V(.066,.074,.071),pupil,n,11);
   eye.ellipse(V(-.028,.045,.099),V(.023,.025,.013),cream,12,7);
   eye.ellipse(V(.031,-.031,.094),V(.011,.012,.009),milk,9,5);
   eyes.push({lid,stalk,side});
   for(let i=0;i<4;i++){
     const spread=(1.5-i)*.109;
     const leg=joint('Hip '+i+'/'+side,trunk,side*(.149-.012*i),.18,spread*.75-.049);
     const l=shape(leg);
     l.tube(t=>V(.148*t*side,.062*t,t*.43*spread),t=>.041-.013*t,red,light,8,5);
     const knee=joint('Knee '+i+'/'+side,leg,.148*side,.062,.43*spread);
     const lower=shape(knee);
     lower.ellipse(V(),V(.037,.038,.038),shell);
     lower.tube(t=>V(side*(.077*sin(t*PI*.89)+.017*t),-.242*t,.14*spread*t),
       t=>.034*(1-t**2)+.003,light,red,8,10);
     legs.push({leg,knee,i,side});
   }
   const arm=joint('Shoulder '+side,trunk,.195*side,.196,.078);
   const fore=shape(arm);
   fore.tube(t=>V(t*.166*side,-.046*sin(PI*t)+.018*t,.132*t),t=>.028+.009*sin(t*PI),red,light);
   const wrist=joint('Wrist '+side,arm,.166*side,.018,.132),p=shape(wrist);
   p.ellipse(V(0,.062,0),V(.084,.097,.076),r,16,10);
   p.tube(u=>V(side*(.043+.029*sin(u*PI)-.035*u),.094+.15*u,.02*u),
     u=>.046*(1-u**1.3)+.003,shell,milk,10,11);
   const claw=joint('Pincer '+side,wrist,-side*.043,.115,0);
   shape(claw).tube(u=>V(-side*(.018*sin(PI*u)-.031*u),.113*u,.011*u),
     u=>.038*(1-u**2)+.002,light,milk,10,10);
   arms.push({side,arm,wrist,claw});
 }
 b.tube(u=>V((u-.5)*.13,.195+.026*(2*u-1)**2,.222-.008*(2*u-1)**2),.0076,ink,ink,8,16);
 for(const side of [-1,1])b.ellipse(V(.064*side,.221,.214),V(.009,.009,.007),ink);
 const crown=joint('Tiny tiara',trunk,0,.389,-.02);
 tiara(shape(crown));
 const mesh=finish(stage);
 const shade=shadow(stage,0,.009,0,1.119,.726,.551);
 const pulse=u=>s(u,0,.24)*(1-s(u,1.56,1.97));
 function pose(t,enter,wave,splash,look){
   const door=s(enter,.86,2.26),scuttle=sin(PI*door);
   stage.visible=enter>.806;
   if(!stage.visible)return;
   const float=pulse(splash),hello=pulse(wave),swish=sin(10*t),arc=sin(s(splash,0,.92)*PI);
   stage.position.set(.076*scuttle*swish,pierY+.022-.031*door,.049+1.097*door);
   shade.material.opacity=.575-.44*arc;
   stage.rotation.y=.33*look+.138*sin(t*4)*scuttle;
   trunk.position.y=.035*scuttle*swish**2+.308*arc+.006*sin(t*3);
   trunk.rotation.z=.104*hello+.05*sin(t*3)+.082*float*swish;
   crown.rotation.z=.061*sin(t*4+.3)-.156;
   for(const {stalk,lid,side} of eyes){
     lid.scale.y=1-.959*pulse((t%4.16)*8);
     stalk.rotation.z=side*.082-.06*look;
     stalk.rotation.y=.23*look-.063*side;
   }
   for(const {arm,side,wrist,claw} of arms){
     const raised=(1-scuttle)*(.1+.06*sin(4*t+side)+.593*float+(side<0?.911:.11)*hello);
     arm.rotation.z=side*raised;wrist.rotation.z=side*(-.426*raised-.334+.33*hello*sin(14*t));
     claw.rotation.z=side*(.11+.43*hello+.26*float)*(.62+.52*sin(15*t+side));
   }
   for(const {leg,knee,i,side} of legs){
     const cycle=18*t+i*PI+.5*side*PI;
     leg.rotation.x=.531*cos(cycle)*scuttle;
     leg.rotation.z=side*(.19*max(0,sin(cycle))*scuttle-.144*arc);
     knee.rotation.z=side*(.113*arc-.085*max(0,sin(cycle))*scuttle);
   }
 }
 stage.visible=false;
 return {mesh,stage,pose};
}
