// Small volumetric performances shared by the spring, reef and cavern.
// Time is the world's own clock, so changing worlds also cancels a performance.
import * as T from 'three';
import {V,TAU,texture} from '../cretaceous/field.js';
const {PI,sin,cos,pow,floor}=Math,{smoothstep:s}=T.MathUtils;
const chroma=[0xff6e84,0xffad58,0xfff37c,0x77ffae,0x5cd9ff,0xa698fc,0xf6a4ff];
const preset={
 rainbow:[8.2,.145,1.1],comet:[6.2,.23,.91],bubbles:[7.4,.287,.93],
 mist:[6.2,.31,.74],pearl:[7.92,.267,.92],orbit:[7.3,.227,.94],
 spores:[8.8,.192,1.12],bell:[6.35,.166,1.12],school:[6,.16,1.2]
};
const motions={
 rainbow:(p,u,i,r)=>p.set(Math.cos(u*PI)*(6.48-(i%7)*.21),Math.sin(u*PI)*(5.91-(i%7)*.225),sin(.61*i)*.29),
 comet:(p,u,i,r)=>p.set(-9+20*u+2.92*cos(i%9),13.14-11*u+3.13*sin(i%9),7.41*sin(i%9)),
 bubbles:(p,u,i,r)=>p.set((1+3*r)*sin(i*2.4+3.4*u),7.53*u,(1.1+3*r)*cos(i*2.4+3.4*u)),
 mist:(p,u,i,r)=>p.set(7.8*cos(i*2.4)*u,5.33*sin(PI*u)+.86*r,6.42*sin(i*2.4)*r*u),
 pearl:(p,u,i,r)=>{
   const a=5*PI*u,b=i*2.4,d=9.7*r*sin(.84*PI*u);
   p.set(d*sin(b+a*.21),d*(.85*cos(b)*cos(i*5.47))+.6*u,d*cos(b+a*.21)*sin(i*5.47));
 },
 orbit:(p,u,i,r)=>p.set(4.79*sin(TAU*u),3.75*cos(TAU*u)*sin(i%7),4.26*cos(TAU*u)*cos(i%7)),
 spores:(p,u,i,r)=>p.set(8.28*cos(i*.384)+1.64*sin(8*u+i),7.1*u,8.4*sin(i*2.4)),
 bell:(p,u,i,r)=>p.set(3.25*sin(i*2.4)*u,1.25*sin(PI*u)+1.81*u,5.8*cos(i*2.4)*u),
 school:(p,u,i,r)=>p.set(3.25*sin(u*TAU+i%4),5*u+cos(7*u),3.36*cos(u*TAU+i%4))
};
function sprite(bubble){
 return texture(96,96,ctx=>{
   const g=ctx.createRadialGradient(48,48,1,48,48,47);
   for(const [x,k] of (bubble?[[0,.08],[.51,.035],[.76,.195],[.846,.73],[.90,.87],[.95,.15],[1,0]]:
           [[0,1],[.141,1],[.23,.72],[.396,.21],[.65,.109],[1,0]]))g.addColorStop(x,'rgba(255,255,255,'+k+')');
   ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
   ctx.fillStyle='white';
   if(bubble){
     ctx.beginPath();ctx.ellipse(27,24,4.4,10.1,.81,0,TAU);ctx.fill();
     ctx.beginPath();ctx.arc(74,69,3.1,0,TAU);ctx.fill();
   }else{
     ctx.beginPath();for(let i=0;i<8;i++){
       const r=i%2?6.7:39;ctx.lineTo(48+sin(i*PI/4)*r,48+cos(i*PI/4)*r);
     }ctx.fill();
   }
 });
}
export function shower(parent,low){
 const n=low?497:1050;
 const geo=new T.BufferGeometry(),positions=new T.Float32BufferAttribute(new Float32Array(n*3),3),colors=positions.clone();
 geo.setAttribute('position',positions);geo.setAttribute('color',colors);
 const star=sprite(false),orb=sprite(true);
 const mat=new T.PointsMaterial({vertexColors:true,transparent:true,opacity:.9,depthWrite:false,map:star,blending:T.AdditiveBlending});
 const points=new T.Points(geo,mat);
 points.name='A wish';points.visible=false;points.frustumCulled=false;parent.add(points);
 const start=new T.Color(),v=V();
 let birth=-60,kind='pearl';
 const tick=t=>{
   const age=t-birth,[duration,size,power]=preset[kind];
   points.visible=age>=0&&age<=duration;
   if(!points.visible)return;
   const progress=age/duration;
   const fade=s(progress,0,.081)*(1-s(progress,.64,1));
   const count=kind==='bubbles'?Math.ceil(n*.19):n;
   const rainbow=kind==='rainbow';
   for(let i=0;i<count;i++){
     const r=.5+.5*cos(i*991.229);
     const u=rainbow?1-i/count:kind==='pearl'?s(progress+.08*r,.11,.94):
       kind==='comet'?(progress*2.71+i%9*.87-(i%97)*.00066+1)%1:(progress*1.31+i*.49)%1;
     motions[kind](v,u,i,r);
     positions.setXYZ(i,v.x,v.y,v.z);
     const pulse=(rainbow?.92:.55)+.325*sin(i+5*t);
     const light=fade*power*pulse*(rainbow?s(progress,0,.37*u+.007):kind==='comet'?Math.pow(1-(i%97)/100,2):sin(PI*u));
     start.setHex(kind==='bubbles'?0x9affff:rainbow||kind==='orbit'?chroma[i%7]:
       [0x74faff,0xffefbf,0xf894ff,0x9ccfff,0xffffff][i%5]).multiplyScalar(light);
     colors.setXYZ(i,start.r,start.g,start.b);
   }
   positions.needsUpdate=colors.needsUpdate=true;
   geo.setDrawRange(0,count);
   mat.size=size*(1+.16*sin(t*4.7));
   mat.opacity=Math.min(1,.89*fade);
 };
 tick.play=(pattern,t,x,y,z,yaw=0)=>{
   kind=pattern;birth=t;
   mat.map=pattern==='bubbles'?orb:star;
   points.position.set(x,y,z);points.rotation.y=yaw;
 };
 return tick;
}
