// Madeleine, the little sugar snail who shares Toadstool Tea.
// A single coiled roll forms the shell. The foot stays on the cloth as
// her neck reaches out to sip. Cup placement follows the sipping joint.
import {eyes,socket} from './kin-faces.js?v=forest45';
import {V,C,PI,TAU,sin,cos,s,max} from './hollow-plan.js?v=honey43';
import {rig,velvet} from './little-friends.js?v=forest45';
const {exp,pow,sqrt,sign,abs}=Math;
const honey=C(0xde7441),cream=C(0xffeab9),white=C(0xfffbd6),caramel=C(0xd3763b),toast=C(0x9c4124);
const blush=C(0xff8386),pink=C(0xff94b9),rasp=C(0xb90d4d),berry=C(0xfe326a),plum=C(0x541742);
const aubergine=C(0x250f3c),aqua=C(0x07c1b7),cocoa=C(0x572215),leaf=C(0x458340);

export function madeleine(parent,low=false){
 const kin=rig('Madeleine',velvet()),b=kin.shape(),n=low?16:27;
 // Wide soft foot tapering away behind the spiral.
 b.sheet(n,n,(u,v)=>{
   const a=TAU*u,l=sin(PI*v)**.68;
   const w=l*(.35-.148*v);
   const p=V(.071*sin(v*PI*2)+w*cos(a),.144+.136*l*sin(a),.521-1.627*v);
   return [p,cream.clone().lerp(honey,.56*(1-s(p.y,.08,.13)))];
 },true);
 for(const k of [-1,1]){
   const edge=t=>{
     const a=t*TAU*6.5;
     return V(.071*sin(t*TAU)+k*(.341-.123*t)*sin(t*PI)**.67,.085+.021*sin(a+k),.521-1.627*t);
   };
   b.tube(edge,t=>.034*(.5+.5*sin(PI*t)),honey,cream,8,39);
 }
 const spiral=kin.joint('Jam roll',kin.trunk,0,.487,-.385),shell=kin.shape(spiral);
 const twist=t=>TAU*(1.763*t+.524);
 const radius=t=>.021+.468*t;
 const roll=(t,d,x)=>{
   const a=twist(t),r=radius(t)+d;
   return V(x,.024+r*sin(a),r*cos(a));
 };
 const width=t=>.37-.143*t**3;
 // The cream and sponge fill the space between the two cut faces.
 // Each end rounds over into the next layer like the heel of a loaf.
 shell.sheet(low?26:44,low?69:112,(u,t)=>{
   const a=u*TAU;
   const flat=sign(cos(a))*abs(cos(a))**.673;
   const h=.149+.023*t;
   const cap=.001+sqrt(s(t,0,.046)*(1-s(t,.953,1)));
   const rim=sign(sin(a))*abs(sin(a))**.578;
   const q=roll(t,h*flat*cap,width(t)*rim*cap);
   const color=caramel.clone().lerp(cream,.39+.334*t+.163*flat);
   color.multiplyScalar(.936+.101*cos(16*a+.74*sin(32*t))**2);
   if(t>.369&&flat>.211)color.lerp(pink,s(flat,.48,.978)*(.253+.253*sin(t*59)));
   return [q,color];
 },true);
 for(const k of [-1,1]){
   const edge=t=>.043+.906*t;
   const rib=(t,d,raise=0)=>roll(edge(t),d,(width(edge(t))+raise)*k);
   shell.tube(t=>rib(t,-.016),.031,rasp,berry,9,89);
   shell.tube(t=>rib(t,.019),.013,cream,white,8,79);
   shell.tube(t=>rib(t,-.047,-.014),.018,toast,caramel,7,82);
   for(let j=0;j<42;j++){
     const t=.115+.883*j/42,point=rib(t,.071+.019*sin(4.792*j),-.017);
     shell.ellipse(point,V(.018,.017,.015),[cream,pink,berry,white,aqua][j%5],7,5);
   }
 }
 // A rosette of cream, a glossy cherry and a young leaf.
 const crown=V(0,.633,-.118);
 for(let i=0;i<7;i++){
   const a=i*TAU/7;
   shell.ellipse(crown.clone().add(V(.122*sin(a),-.041,.121*cos(a))),V(.112,.084,.118),white,14,9);
 }
 shell.ellipse(crown,V(.174,.132,.174),cream,21,12);
 const cherry=crown.clone().add(V(0,.159,0));
 shell.ellipse(cherry,V(.134,.13,.131),(u,v)=>rasp.clone().lerp(berry,s(v,.27,.733)),n,17);
 shell.ellipse(cherry.clone().add(V(-.067,.062,.094)),V(.027,.023,.016),white,8,6);
 shell.tube(t=>cherry.clone().add(V(-.127*t*t,.093+.184*t,-.03*sin(PI*t))),.011,cocoa,leaf,8,11);
 shell.leaf(cherry.clone().add(V(-.091,.244,0)),.16,.236,.02,.088,leaf,C(0xc4de62));

 const neck=kin.joint('Neck',kin.trunk,0,.164,.249);
 const throat=kin.shape(neck,(_,u,v)=>1-s(v,.133,.873));
 throat.sheet(n,19,(u,v)=>{
   const a=TAU*u,r=.196+.049*cos(v*TAU)+.051*(1-v);
   return [V(r*sin(a),v*.584-.062,v*.188+r*cos(a)),
     honey.clone().lerp(cream,.823+.148*cos(a)).multiplyScalar(.86+.138*sin(PI*v))];
 },true);
 const head=kin.joint('Head',neck,0,.497,.171);
 const skin=kin.shape(head);
 skin.ellipse(V(),V(.404,.361,.382),(u,v)=>cream.clone().lerp(blush,.27*s(v,.5,.925)),low?31:49,low?24:33);
 const sockets=[],stalks=[],lens=eyes(178);
 for(const k of [-1,1]){
   const stalk=kin.joint('Feeler '+k,head,k*.191,.242,-.017);
   const tip=kin.shape(stalk),bend=t=>V(k*(.197*t+.013*sin(PI*t)),.389*t-.183*t**4,-.074*t+.043*t*t);
   tip.tube(bend,t=>.047-.021*t,cream,honey,11,13);
   tip.ellipse(bend(1),V(.063,.074,.059),berry,14,11);
   tip.ellipse(bend(1).add(V(-.018,.031,.049)),V(.016,.016,.009),white,8,6);
   stalks.push(stalk);
   const eyelids=socket(kin,head,k,{coat:cream,cream,eyeSpacing:.151},lens,low);
   eyelids.axis.position.y=.041;
   eyelids.axis.position.z=.343;
   eyelids.axis.rotation.y=.386*k;
   eyelids.axis.rotation.z=-.127*k;
   eyelids.axis.scale.setScalar(1.21);
   sockets.push(eyelids);
   skin.ellipse(V(k*.247,-.099,.286),V(.077,.039,.027),blush,13,8);
   skin.tube(t=>V(k*(.119+.093*t),.203+.024*sin(t*PI),.289-.052*t),
     t=>.004+.009*sin(t*PI),toast,caramel,8,11);
 }
 const mouth=kin.joint('Sip',head,0,-.109,.363);
 const lip=kin.shape(mouth);
 lip.tube(t=>V((t-.5)*.194,.014-.049*sin(PI*t),.011-.015*(2*t-1)**2),.009,aubergine,plum,8,14);
 lip.ellipse(V(0,-.019,.007),V(.056,.031,.012),plum,14,8);
 lip.ellipse(V(0,-.031,.017),V(.041,.014,.008),blush,12,7);
 const mesh=kin.finish(parent);
 function pose(t,action='rest',age=100,look=0){
   const sip=action==='taste'?s(age,.27,.94)*(1-s(age,2.15,2.96)):0;
   const wave=action==='wave'?s(age,0,.28)*(1-s(age,1.481,2.09)):0;
   const peep=sin(PI*s(age,0,1.94))*wave;
   const laugh=wave*sin(t*11.164);
   const blink=exp(-pow(((t+.786)%4.938-3.612)/.091,2));
   spiral.rotation.set(.016*cos(t*1.91)+.023*laugh,.181,.008*sin(t*1.582));
   neck.rotation.set(.104+.044*sin(t*1.926)-sip*.226-.093*peep,look+.06*cos(t*.791),.081*sin(t*.92)+.182*peep);
   head.rotation.set(-.106+.082*cos(t*1.78)+sip*.374+.04*laugh,.124*sin(t*.697),-.113+.059*sin(t*2.12)-.159*peep);
   mouth.rotation.x=.239*sip-.046*cos(t*8.416);
   for(const [i,{axis,lid,lower}] of sockets.entries()){
     const closed=max(blink,sip);
     lid.rotation.x=1.037*closed;lower.rotation.x=-.927*closed;
     axis.position.z=.343-.052*closed;
     stalks[i].rotation.set(.309*sip+.144*wave,.244*cos(t*3.47+i*2.917),.113*cos(t*1.97+i*3.141)+.122*laugh);
   }
 }
 pose(0);
 return {mesh,pose,head,mouth};
}
