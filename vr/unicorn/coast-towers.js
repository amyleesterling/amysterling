import * as T from 'three';
import {V,TAU,halo,group,add} from '../cretaceous/field.js';
import {Inlay,gold,champagne,pearl,teal,lake,rose,plum} from './ornaments.js?v=opal5';
import {sand} from './coast-plan.js?v=tide55';
const {sin,cos,PI,abs}=Math,flat=[PI*.5,0,0];

// A stone tower with a flared base. The glass lantern rotates independently
// of its filigree balcony, and the windmill's sails meet on their own axle.
function crown(b,h,r){
 b.turn('slate',lake,0,0,0,[[1.15*r,h-.14],[1.14*r,h],[.88*r,h+.26*r],[.67*r,h+.44*r],
   [.37*r,h+.88*r],[.17*r,h+1.28*r],[0,h+1.66*r]],42);
 b.ring('gilt',gold,0,h-.073,0,1.15*r,.061,flat);
 for(let i=0;i<12;i++){
   const a=i*TAU/12;
   b.strand('gilt',champagne,.033,t=>{
     const d=r*(1.16-.91*t)**1.64;
     return V(d*sin(a),h+1.411*r*t,d*cos(a));
   },9);
 }
 b.bead('gilt',gold,0,h+1.52*r,0,.142*r);
 b.gem(teal,0,h+1.76*r,0,.122*r,.217*r);
}
function foundation(b,wind){
 const h=wind?7.45:10.94,r=wind?2.91:2.42,r2=wind?1.91:1.41;
 const body=u=>r*(1-u)+r2*u-.26*sin(PI*u);
 b.turn('stone',pearl,0,0,0,[[r+.23,-1.48],[r+.26,.28],[r+.044,.54],
   ...Array.from({length:12},(_,j)=>[body(j/11),.54+(h-.7)*j/11]),[r2+.33,h],[r2,h+.22]],48);
 b.turn('stone',wind?0xbc8580:0x69939b,0,0,0,[[r+.26,-1],[r+.28,.43],[r+.06,.61]],48);
 for(const y of [.53,h-.16,h+.19])b.ring('gilt',gold,0,y,0,y<1?r+.2:r2+.29,.079,flat);
 if(!wind){
   // A pair of enamel bands follow the taper of the tower.
   for(let i=0;i<2;i++){
     const noon=i*PI;
     const point=(t,s)=>{
       const a=noon+TAU*t+.63*s,d=body(t)+.042;
       return V(d*sin(a),.54+(h-.7)*t,d*cos(a));
     };
     b.cloth('panel',i?0xf7777a:0x19a8ba,(s,t)=>point(t,s),9,65);
     for(const side of [0,1])b.strand('gilt',gold,.036,t=>point(t,side),44);
   }
 }else{
   for(let j=0;j<10;j++){
     const a=j*TAU/10;
     for(const side of [-1,1]){
       b.strand('wood',0xa15452,.075,t=>{
         const theta=a+side*t*TAU*.1,d=body(t)+.021;
         return V(d*sin(theta),.54+t*(h-.7),d*cos(theta));
       },14);
     }
   }
 }
 for(let level=0;level<2;level++)for(let i=0;i<6;i++){
   const u=wind?.41+level*.38:.36+level*.37,a=i*TAU/6+(level?.43:0);
   const x=body(u)*sin(a),z=body(u)*cos(a),y=.54+u*(h-.7);
   b.bead('pane',lake,x,y,z,.34,.6,.19,[0,a,0]);
   b.ring('gilt',champagne,x+.088*sin(a),y,z+.088*cos(a),.339,.047,[0,a,0],V(1,1.67,1));
   b.rod('gilt',gold,V(x+.191*sin(a),y-.56,z+.191*cos(a)),V(x+.191*sin(a),y+.56,z+.191*cos(a)),.025);
 }
 // Recessed arched oak door, two pull rings, semicircular steps.
 const col=wind?0x933058:0x146583;
 b.block('wood',col,0,1.27,r+.07,1.58,1.71,.26);
 b.bead('wood',col,0,2.02,r+.07,.793,.817,.137);
 for(const k of [-1,1]){
   b.block('gilt',gold,k*.79,1.22,r+.2,.082,1.62,.073);
   b.ring('gilt',champagne,k*.137,1.4,r+.277,.083,.021);
 }
 b.block('gilt',gold,0,1.66,r+.214,.046,2.25,.038);
 b.strand('gilt',gold,.062,t=>V(.795*cos(t*PI),2.035+.82*sin(t*PI),r+.196),19);
 for(let j=0;j<3;j++){
   const rad=1.41-.172*j;
   b.turn('stone',pearl,0,.17*j,r,[[rad,-.37],[rad,.151],[rad-.046,.18],[0,.18]],26);
 }
 return h;
}
export function towers(parent,low){
 const light=group(parent,-65,sand(-65,-10),-10);light.rotation.y=.43;
 const b=new Inlay(low),h=foundation(b,false);
 b.turn('enamel',lake,0,h,0,[[1.36,-.33],[1.55,-.17],[2.08,.14],[2.16,.49],[1.58,.55],[1.32,.81],[0,.81]],48);
 for(let j=0;j<22;j++){
   const a=j*TAU/22;
   const r=2.05,x=r*sin(a),z=r*cos(a);
   b.rod('gilt',gold,V(x,h+.51,z),V(x,h+1.36,z),.041);
   b.bead('gilt',champagne,x,h+1.36,z,.08);
 }
 for(const y of [.16,.49,1.35])b.ring('gilt',gold,0,h+y,0,2.09,.069,flat);
 for(let j=0;j<8;j++){
   const a=j*PI/4,x=1.235*sin(a),z=1.235*cos(a);
   b.rod('panel',lake,V(x,h+.67,z),V(x,h+3.06,z),.109,.085);
   for(const y of [.79,2.87])b.bead('gilt',gold,x,h+y,z,.139,.119,.139);
 }
 b.bead('light',champagne,0,h+1.91,0,.81,1.01,.81);
 for(let j=0;j<7;j++)b.ring('nacre',pearl,0,h+1.22+.222*j,0,.84-.018*(j-3)**2,.061,flat);
 crown(b,h+3.19,1.64);
 b.finish(light).name='Sunrise Beacon';
 const lens=group(light,0,h+1.91,0);
 const cone=new T.CylinderGeometry(3.37,.47,27,36,1,true);
 cone.rotateX(PI*.5);cone.translate(0,0,13.5);
 const glow=add(lens,cone,new T.ShaderMaterial({
   side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true,blending:T.AdditiveBlending,
   uniforms:{level:{value:.13}},
   vertexShader:'varying float extent;void main(){extent=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float level;varying float extent;void main(){gl_FragColor=vec4(1.,.84,.54,level*pow(1.-extent,1.42));}'
 }),false,false);
 const flare=new T.Sprite(new T.SpriteMaterial({map:halo([[0,1],[.11,.62],[.47,.18],[1,0]]),
    color:0xffe09e,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 flare.position.set(0,0,1.3);flare.scale.setScalar(6.4);lens.add(flare);

 const mill=group(parent,-38,sand(-38,60),60);mill.rotation.y=2.59;
 const base=new Inlay(low),height=foundation(base,true);
 crown(base,height+.19,2.52);
 for(let i=0;i<10;i++){
   const a=i*TAU/10;
   base.bead('gilt',champagne,2.37*sin(a),height-.79,2.37*cos(a),.126,.337,.126);
 }
 base.rod('gilt',champagne,V(0,height,1),V(0,height,3.55),.24,.18);
 base.finish(mill).name='Pinwheel Hill';
 const arms=new Inlay(low);
 for(let i=0;i<4;i++){
   const a=i*PI*.5;
   const p=(x,y,z=0)=>V(cos(a)*x+sin(a)*y,cos(a)*y-sin(a)*x,z);
   const sail=(u,v)=>p(.06+(1.29-.94*v)*u,1.41+4.27*v,.071*u+.21*sin(PI*u)*sin(PI*v));
   arms.rod('wood',0x995236,p(0,.1),p(0,5.89),.15,.068);
   arms.cloth('silk',i%2?pearl:0xff93a9,sail,8,14);
   arms.strand('gilt',champagne,.061,t=>sail(1,t),10);
   for(let k=0;k<=7;k++)arms.rod('wood',0x823c45,sail(0,k/7),sail(1,k/7),.042);
 }
 arms.bead('gilt',gold,0,0,0,.57,.57,.45);
 arms.bead('nacre',teal,0,0,.37,.31,.31,.24);
 const wheel=arms.finish(mill);wheel.position.set(0,height,3.58);
 let spin=0,lit=-42,time=0,boost=-51;
 const tick=(t,night)=>{
   const dt=Math.max(0,t-time);time=t;
   spin+=dt*(.24+.41*Math.max(0,1-(t-boost)*.13));
   wheel.rotation.z=-spin;
   lens.rotation.y=t*.48;
   const flash=Math.max(0,1-(t-lit)*.2);
   glow.material.uniforms.level.value=.094+.19*night+flash*.31;
   flare.material.opacity=.6+.31*night+.33*flash;
 };
 tick.activate=(id,t)=>{
   if(id==='mill')boost=t;
   if(id==='beacon')lit=t;
 };
 tick.touch=(ray,t)=>{
   if(ray.ray.origin.distanceTo(light.position)<35&&ray.intersectObject(light,true)[0]){
     lit=t;return {at:light.position,text:'A flash for the ships at sea!',hz:330,notes:[1,1.5,2,3]};
   }
   if(ray.ray.origin.distanceTo(mill.position)<36&&ray.intersectObject(mill,true)[0]){
     boost=t;return {at:mill.position,text:'A gust of wind catches the sails!',hz:494,notes:[1,1.12,1.25,1.5,2]};
   }
 };
 return tick;
}
