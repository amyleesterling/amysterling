import * as T from 'three';
import {V,TAU} from '../cretaceous/field.js';
import {rig,C} from './little-friends.js?v=forest45';
import {nutkin} from './woodland-kin.js?v=forest45';
import {face} from './kin-faces.js?v=forest45';

const {PI,sin,cos,min,max,abs,exp}=Math;
const {smoothstep:s,clamp}=T.MathUtils;
const rind=C(0xeba24d),honey=C(0xffe291),milk=C(0xfff6e8),chalk=C(0xfffaf9);
const species={
 bunny:{name:'Dulcie',coat:0xfff2f4,tip:0xe1bfcf,cream:0xfff6ec,blush:0xff8da2,nose:0xf19097,eyeSpacing:.163,hue:197}
};
const fleck=x=>exp(-x*x);
function colours(preset){
 const p={...preset};
 for(const k of ['coat','tip','cream','blush','nose'])p[k]=C(p[k]);
 return p;
}
function down(){
 const m=new T.MeshStandardMaterial({roughness:.81,vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 fiber;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    fiber=position;
   `);
   shader.fragmentShader=`
    varying vec3 fiber;
    float comb(vec3 p){
      p=fract(floor(p)*vec3(.1117,.1143,.1197));
      p+=dot(p,p.yxz+37.71);
      return fract((p.x+p.y)*p.z);
    }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 tuft=vec3(fiber.x-.65*fiber.x*fiber.y,fiber.y,fiber.z-.31*fiber.y)*vec3(553.,127.,529.);
    float fade=1.-smoothstep(.6,3.4,length(fwidth(tuft)));
    float nap=.62*comb(tuft)+.38*comb(tuft*.356)-.5;
    diffuseColor.rgb*=1.+.25*fade*nap;
   `).replace('#include <opaque_fragment>',`
    float soft=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
    outgoingLight+=soft*(.184*diffuseColor.rgb+.031);
    #include <opaque_fragment>
   `);
 };
 return m;
}
function ear(kin,head,k,p,low){
 const shaft=kin.joint('Ear '+k,head,k*.166,.222,-.046);
 const flop=k<0;
 const path=new T.CubicBezierCurve3(V(),...(
   flop?[V(-.301,.237,.058),V(-.489,-.216,.035),V(-.41,-.398,.136)]:
     [V(.054,.255,-.037),V(.103,.481,-.084),V(.286,.614,.019)]));
 const elbow=path.getPoint(.48);
 const arch=kin.joint('Ear tip '+k,shaft,...elbow.toArray());
 const fur=kin.shape(arch,(_,u,v)=>1-s(v,.222,.738));
 const n=low?21:35;
 fur.sheet(n,low?23:38,(u,v)=>{
   const w=(.001+.117*sin(v*PI)**.574)*(.82+.317*v);
   const a=u*TAU,z=cos(a),pink=s(z,.493,.76)*s(v,.1,.28)*(1-s(v,.871,.986));
   const point=path.getPoint(v).sub(elbow);
   const tangent=path.getTangent(v);
   point.addScaledVector(V(tangent.y,-tangent.x,0).normalize(),w*sin(a));
   point.z+=w*(.54-.38*pink)*z;
   const tone=p.tip.clone().lerp(p.coat,.3+.684*sqrtTop(v));
   return [point,tone.lerp(p.blush,.73*pink).lerp(p.cream,.17*v)];
 },true,true);
 return (t,wake,jump)=>{
   shaft.rotation.z=flop?-.59*wake-jump*.39+.048*sin(2*t):-.041*sin(3*t)-jump*.178;
   shaft.rotation.x=.043*sin(2.53*t+k)-jump*.123;
   arch.rotation.z=flop?-.415*wake+.073*sin(t*3.5-.53):.055*sin(t*3.9);
   arch.rotation.x=flop?.066:.101*sin(t*3.21+.42);
 };
}
function sqrtTop(v){return Math.sqrt(Math.min(1,v*1.38))}
function lavender(kin,chest){
 const bow=kin.joint('Satin collar',chest,0,.174,.052);
 const silk=kin.shape(bow),pale=C(0xf7c7ff),iris=C(0x884bba),lilac=C(0xbe80ed);
 for(const j of [-1,1])silk.tube(t=>V(.238*sin(t*TAU),.035+.018*j,.248*cos(t*TAU)),.018,lilac,pale,7,40);
 const knot=kin.joint('Bow',bow,0,-.007,.265);
 const ribbon=kin.shape(knot);
 for(const side of [-1,1]){
   const loop=(v,u)=>V(side*(.018+.165*sin(PI*v)**.697),.041*sin(v*PI)+.144*(u-.5)*(.264+.736*sin(v*PI)**.733),
    .014+.035*sin(TAU*v)+.012*sin(TAU*u)*sin(v*PI));
   ribbon.sheet(20,9,(v,u)=>[loop(v,u),iris.clone().lerp(pale,.27+.46*sin(v*PI)+.141*cos(TAU*u))],false,side===1);
   const curl=(v,u)=>V(side*(.008+.097*v+.077*(u-.5)),.013-.186*v+.021*abs(2*u-1)*v**8,
     .005+.037*sin(v*3.61)+.014*sin(v*7.516+TAU*u));
   ribbon.sheet(19,8,(v,u)=>[curl(v,u),lilac.clone().lerp(pale,.54*u)],false,side===1);
   for(const edge of [0,1])for(const path of [loop,curl])ribbon.tube(t=>path(t,edge),.0035,milk,pale,4,21);
 }
 ribbon.ellipse(V(0,0,.024),V(.047,.051,.041),lilac,15,10);
 ribbon.ellipse(V(0,0,.057),V(.031,.033,.019),honey,16,9);
 const pivot=kin.joint('Jingle bell',knot,0,-.031,.058),bell=kin.shape(pivot);
 bell.tube(u=>V(.013*cos(u*TAU),-.018+.021*sin(u*TAU),0),.0047,honey,rind,5,16);
 bell.ellipse(V(0,-.069,.005),V(.044,.044,.044),(u,v)=>rind.clone().lerp(honey,v>.45?.89:.114),16,12);
 bell.tube(u=>V(.044*sin(TAU*u),-.071,.005+.044*cos(TAU*u)),.003,honey,milk,5,18);
 bell.ellipse(V(0,-.084,.046),V(.008,.008,.004),C(0x6d361e),10,6);
 bell.ellipse(V(-.016,-.052,.046),V(.006,.006,.004),chalk,8,5);
 return (t,hop,ring)=>{
   knot.rotation.z=.023*sin(3.31*t)+.14*ring;
   pivot.rotation.x=-.119-.54*hop;
   pivot.rotation.z=.067*cos(2.22*t)+.83*ring;
 };
}
function back(kin,chest,p){
 const tail=kin.joint('Cotton tail',chest,-.193,-.193,-.326);
 const fluff=kin.shape(tail);
 fluff.ellipse(V(0,0,0),V(.156,.151,.176),p.coat,19,11);
 for(let i=0;i<11;i++){
   const a=i*2.4;
   fluff.ellipse(V(.116*cos(a),.095*sin(a),-.062),V(.041,.053,.061),p.cream,11,8);
 }
 return (t,jump,joy)=>{tail.rotation.x=.065*sin(t*5.73)+joy*.43+jump*.33;tail.rotation.z=.32*joy};
}
function paw(kin,chest,k,p,low){
 const base=kin.shape();
 base.ellipse(V(.209*k,.206,-.132),V(.17,.209,.219),(u,v)=>p.tip.clone().lerp(p.coat,.24+v*.72),low?13:22,low?10:18);
 base.ellipse(V(.228*k,.076,.012),V(.117,.073,.186),p.cream,low?13:19,10);
 for(let i=-1;i<=1;i++){
   base.ellipse(V(.229*k+.053*i,.059,.171-.017*i*i),V(.044,.046,.051),p.coat,10,7);
 }
 const arm=kin.joint('Foreleg '+k,chest,.146*k,.082,.15);
 const wrist=kin.joint('Wrist '+k,arm,0,-.265,.092);
 const lower=kin.shape(wrist,(_,u,v)=>s(v,.134,.611));
 lower.sheet(low?17:26,18,(u,v)=>{
   const a=u*TAU,r=.006+(.082+.013*v+.018*fleck((v-.13)/.082)+.019*fleck((v-.73)/.191))*s(v,0,.142)*(1-s(v,.77,1));
   const q=V(-k*(.037-.021*v)*sin(PI*v)+sin(a)*r,-.22+.573*v,r*cos(a)+.05-.167*v);
   return [q,p.cream.clone().lerp(p.coat,v).multiplyScalar(.73+.27*s(v,.17,.64))];
 },true,true);
 lower.ellipse(V(-k*.016,-.164,.081),V(.103,.064,.127),p.cream,low?15:21,11);
 for(let i=-1;i<=1;i++)lower.ellipse(V(-k*.016+.053*i,-.171,.159-.015*i*i),V(.043,.052,.069),p.cream,13,9);
 // Fit each pad to the curved skin of that toe. These stay flush when
 // the wrist turns all the way out to show the underside of the paw.
 const pad=(x,y,z,a,b,c,size)=>lower.sheet(12,4,(u,v)=>{
   const d=size*v,r=Math.sqrt(1-d*d);
   return [V(x+sin(TAU*u)*a*d,y-b*r-.002,z+cos(TAU*u)*c*d),p.blush.clone().lerp(p.cream,.38*v)];
 },true);
 pad(-k*.016,-.164,.081,.103,.064,.127,.464);
 for(let i=-1;i<=1;i++)pad(-k*.016+.053*i,-.171,.159-.015*i*i,.043,.052,.069,.591);
 return (t,cheer,salute)=>{
   const up=cheer+(k===1?salute:0);
   arm.rotation.x=-up*1.115;arm.rotation.z=k*up*.52;
   wrist.rotation.x=-.511*up;wrist.rotation.z=k*.49*up*sin(t*12);
 };
}
export function pocketPal(parent,kind='bunny',low=false){
 if(kind==='chipmunk'||kind==='dormouse')return nutkin(parent,kind,low,down());
 const p=colours(species[kind]);
 const kin=rig(p.name,down());
 const chest=kin.joint('Breast',kin.trunk,0,.412,-.012);
 const mane=kin.shape(chest,q=>1-s(q.y,-.351,-.039));
 mane.sheet(low?24:44,low?14:26,(u,v)=>{
   const a=TAU*u,b=PI*(v-.5)*.9998,r=cos(b)*(.266-.082*sin(b));
   const point=V(sin(a)*r,-.008+.37*sin(b),cos(a)*r*1.143-.029+.119*sin(b));
   const coat=p.coat.clone().lerp(p.tip,.29*(1-v)+.18*(1-s(cos(a),-.31,.73)));
   return [point,coat.lerp(p.cream,s(cos(a),.498,.862)).multiplyScalar(.66+.34*fleck((v-.53)/.271))];
 },true,true);
 const skull=kin.joint('Head',chest,0,.478,.084);
 const expression=face(kin,skull,p,low);
 const ears=[-1,1].map(k=>ear(kin,skull,k,p,low));
 const limbs=[-1,1].map(k=>paw(kin,chest,k,p,low));
 const bow=lavender(kin,chest),tail=back(kin,chest,p);
 const mesh=kin.finish(parent);
 const base=mesh.position;
 function pose(t,action='rest',age=100,look=0){
   const awake=action!=='rest'?s(age,0,.176)*(1-s(age,1.58,2.19)):0;
   const hop=action==='hop'?sin(PI*clamp((age-.18)/.741,0,1)):0;
   const salute=action==='wave'?awake:0,cheer=action==='clap'?awake*(.83+.17*sin(15.2*t)):0;
   const joy=awake*sin(9.71*age+.19);
   const ring=action==='ring'?exp(-1.67*age)*sin(age*21):joy*.73;
   const pet=action==='pet'?awake:0;
   const blink=fleck(((t+.53)%4.91-2.97)/.089);
   const nod=.027*sin(t*2.53)+.03*cos(t*1.04);
   kin.trunk.position.y=hop*.31;kin.trunk.rotation.x=-.126*hop;
   chest.rotation.x=nod*.396+.182*pet-.073*salute;
   skull.rotation.set(nod+.136*hop-.194*pet+.1*ring,clamp(look,-.61,.61)+.104*sin(t*1.121),
     .046*cos(t*1.43)+.128*pet+.133*salute+.098*joy,'YXZ');
   expression(max(blink,pet),awake);
   for(const wiggle of ears)wiggle(t,awake,hop);
   for(const step of limbs)step(t,cheer+.28*hop,salute);
   bow(t,hop,ring);tail(t,hop,joy);
 }
 pose(0);
 return {mesh,pose,skull,base};
}
