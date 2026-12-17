import {coralStone} from './coast-stone.js?v=ripple52';
import * as T from 'three';
import {V,C,TAU,Garden,group,shadow,batch} from '../cretaceous/field.js';
import {population} from './estate-plants.js?v=rooted57';
import {coastalRandom,coastFloor,pools,sand,surf} from './coast-plan.js?v=tide55';
import {Inlay,champagne,pearl} from './ornaments.js?v=opal5';

const {sin,cos,PI,abs,sqrt,min,max,pow,hypot}=Math;
const coral=0xf66555,apricot=0xffbd6d,poppy=0xb32b43,ink=0x282339;

function beachFind(type,level){
 const g=new Garden(),fine=level===0;
 if(type===1){
   // Each ray of the sea star has a rounded end, an inflated dorsal ridge
   // and a flank that folds underneath to meet the sand.
   for(let j=0;j<5;j++){
     const a=TAU*j/5,reach=.89+.11*cos(j*11),bend=.12*sin(j*8);
     g.grid(fine?9:5,fine?14:5,(u,v)=>{
       const arm=(.259+v*reach*.78),m=cos((u-.5)*TAU);
       const w=(.182-.132*v)*sqrt(1-v**10);
       const x=arm,z=sin((u-.5)*TAU)*w+bend*v*v;
       const dots=pow(max(0,sin(v*TAU*10)),4)*max(0,m)**6;
       const y=.03+.08*(1-v)+w*m+.022*dots;
       const tint=C(0xe54932).lerp(C(0xffaa4d),.21+.49*v+.23*m).lerp(C(0xffdb92),.74*dots);
       return [V(x*cos(a)-z*sin(a),y,x*sin(a)+z*cos(a)),tint];
     });
   }
   g.grid(fine?48:16,7,(u,v)=>{
     const a=TAU*u,rad=.316*sin(PI*v*.58);
     return [V(rad*sin(a),.05+.24*cos(PI*v*.58),rad*cos(a)),C(0xff7533).multiplyScalar(.84+.21*cos(5*a))];
   });
 }else if(type===3){
   // Spiral conch and a rolled lip.
   g.grid(fine?64:18,fine?18:7,(u,v)=>{
     const a=u*4.9*PI,f=TAU*v,t=pow(u,2.7),d=.086+.39*t,w=.02+.369*t;
     const rib=.961+.067*sin(257*u+sin(f));
     const radius=d+w*cos(f)*rib;
     return [V(radius*cos(a),.61-.24*u+w*sin(f)*rib,radius*sin(a)),
        C(0xffc073).lerp(C(0xfffaf0),.54+.39*cos(17*f+u*17)).lerp(C(0xd64752),.27*pow(max(0,sin(164*u)),2))];
   });
 }else{
   const shade=type===2?0x9a77da:0xea547d;
   g.grid(fine?68:26,fine?15:5,(u,v)=>{
     const a=(u-.5)*2.24,wave=sin(34*PI*u);
     const span=v*(1.3+.33*cos(2.3*a)+.032*wave);
     const height=.46*pow(sin(v*PI),.7)*cos(a*1.17)*(.88+.12*wave);
     const tint=C(shade).lerp(C(0xffefd7),.31+.45*wave*wave+.15*cos(v*11));
     return [V(span*sin(a),.016+height+.021*sin(11*PI*v)*cos(a),span*cos(a)-.82),tint];
   });
 }
 const mesh=g.build(new T.Group());
 mesh.material.metalness=.087;mesh.material.roughness=type===1?.61:.29;
 return mesh;
}

function tidecrab(parent,low){
 const root=group(parent),b=new Inlay(low);
 const arms=[],feet=[];
 b.bead('panel',coral,0,.147,0,.208,.124,.15);
 b.bead('enamel',apricot,0,.115,.023,.181,.099,.144);
 for(const k of [-1,1]){
   b.rod('enamel',coral,V(.066*k,.209,.051),V(.09*k,.259,.094),.027,.021);
   b.bead('nacre',pearl,k*.09,.273,.098,.047,.052,.046);
   b.bead('enamel',ink,k*.086,.274,.132,.031,.034,.022);
   b.bead('enamel',0xffffff,k*.086-.008,.287,.154,.008);
   b.bead('silk',0xff9e71,.12*k,.192,.112,.029,.013,.008);
   for(let i=0;i<4;i++)b.bead('enamel',apricot,k*(.037+.03*i),.249-i*.007,-.027*i,.01);
   b.rod('panel',poppy,V(.143*k,.14,.043),V(.243*k,.161,.169),.029,.036);
   b.rod('panel',coral,V(.243*k,.161,.169),V(.249*k,.234,.216),.033,.03);
   const claw=new Inlay(low);
   claw.bead('enamel',coral,0,.017,0,.092,.073,.069,[0,0,-k*.47]);
   claw.bead('enamel',coral,-.043*k,.079,0,.032,.081,.037,[0,0,.48*k]);
   claw.bead('nacre',apricot,-.064*k,.13,0,.021,.023,.022);
   const arm=claw.finish(root);arm.position.set(k*.249,.233,.216);
   const finger=new Inlay(low);
   finger.bead('enamel',coral,.014*k,.052,0,.053,.083,.044,[0,0,k*.06]);
   finger.bead('nacre',apricot,0,.12,0,.033,.043,.031,[0,0,k*.16]);
   const pincer=finger.finish(arm);pincer.position.set(.059*k,.027,0);
   arms.push({arm,pincer,k});
   for(let i=0;i<4;i++){
     const leg=new Inlay(true),elbow=V(.14*k,.046,-.049*i);
     leg.rod('enamel',coral,V(),elbow,.019,.024);
     leg.bead('panel',apricot,...elbow.toArray(),.026);
     leg.rod('enamel',coral,elbow,V((.188-.007*i)*k,-.123,-.068*i),.02,.006);
     const link=leg.finish(root,false);link.position.set(.117*k,.13,.066-.046*i);
     feet.push({link,i,k});
   }
 }
 b.strand('enamel',poppy,.005,a=>V(.089*(a-.5),.159+.084*(a-.5)**2,.155),10);
 b.finish(root);
 return {root,arms,feet};
}
// Keep the little crab's many moving parts close enough to see. Outside
// the pool, no linked leg or claw needs to be submitted to the renderer.
function poolCrab(parent,low,scans){
 const {root,arms,feet}=tidecrab(parent,low);
 // Pepper can still be reached beside the shells when the sign is open.
 const perch=new Garden(),cx=-25.107,cz=-9.091;
 const rock=(dx,dz)=>.37-.128*dx*dx-.213*dz*dz+.016*cos(7*dx+4*dz)+.014*sin(9*dz-4*dx);
 perch.grid(low?56:79,low?26:41,(u,v)=>{
   const a=u*TAU,r=min(1,v*1.37)*(.968+.079*cos(a*5)+.033*sin(a*8+v*2.7)+.026*cos(a*13-v*5))*(1-.51*max(0,v-.718));
   const x=r*.979*sin(a),z=r*.676*cos(a);
   const shade=1-min(1,max(0,(v-.699)*3.561));
   const tint=C(0x876559).lerp(C(0xffddac),.773*shade+.073*sin(13*a+cos(v*15)));
   return [V(cx+x,rock(x,z)-7.76*max(0,v-.662)**2,cz+z),tint];
 });
 coralStone(perch.build(parent),scans);
 const shade=shadow(parent,0,0,0,.87,.74,.48);
 root.scale.setScalar(1.37);root.name='Pepper the hermit crab';
 let clap=-30;
 const tick=(t,eye)=>{
   shade.visible=root.visible=hypot(eye.x+26,eye.z+7)<15;
   if(!root.visible)return;
   const active=max(0,1-.51*(t-clap));
   const step=t*.72,gait=t*14.1,swivel=sin(step);
   const x=cx+.441*swivel,z=cz+.114*sin(t*.5);
   const surface=(u,v)=>rock(u-cx,v-cz),y=surface(x,z);
   root.position.set(x,y+.017*abs(sin(gait))+.124*active*abs(sin(t*5)),z);
   const dx=surface(x+.2,z)-surface(x-.2,z),dz=surface(x,z+.2)-surface(x,z-.2);
   root.rotation.set(-Math.atan2(dz,.4),.27+.33*cos(step),Math.atan2(dx,.4),'YXZ');
   shade.position.set(x,y+.017,z);shade.rotation.copy(root.rotation);shade.rotateX(-PI*.5);
   for(const {arm,pincer,k} of arms){
     arm.rotation.z=k*(.31*cos(2.83*t+k)+.49*active);
     arm.rotation.x=.38*sin(t*2.3+k);
     pincer.rotation.z=k*(.29*sin((active?14:3.2)*t+k)-.18);
   }
   for(const {link,i,k} of feet){
     const phase=gait+i*PI+k*PI*.5;
     link.rotation.z=k*max(0,.46*sin(phase))*abs(cos(step));
     link.rotation.y=.22*cos(phase)*cos(step);
   }
 };
 tick.activate=t=>{clap=t};
 tick.touch=(ray,t)=>{
   if(!root.visible||!ray.intersectObject(root,true)[0])return;
   clap=t;return root.position;
 };
 return tick;
}
export function shallows(parent,low,scans){
 const r=coastalRandom(38671),objects=[],stones=[];
 function shell(x,z,size,type){
   const y=sand(x,z);
   if(y<-.28||y>.32)return;
   objects.push([x,y-.005,z,size,r(0,TAU),type]);
 }
 for(const [cx,cz,rx,rz] of pools){
   for(let i=0;i<32;i++){
     const a=i*2.4,d=r(.69,1.29),x=cx+rx*sin(a)*d,z=cz+rz*cos(a)*d;
     const h=r(.065,.245);
     stones.push([x,sand(x,z)-.018,z,[h*1.41,h*.87,h],a,C([0xbba68d,0x948685,0xb07863,0xdcba9e][i%4])]);
     shell(x+.28*sin(a),z+.28*cos(a),r(.093,.245),i%4);
   }
 }
 for(let i=0;i<377;i++){
   const x=r(-58,71),z=surf(x)+r(-.49,5.33);
   shell(x,z,r(.06,.193),i%4);
 }
 for(let i=0;i<84;i++){
   const x=i*.341-2,z=-1.42-.156*x+.62*sin(x*.68);
   shell(x+r(-.12,.12),z+r(-.29,.32),r(.056,.151),i%5===1?2:0);
 }
 for(const [cx,cz] of [[0,-5],[26,-9]]){
   for(let i=0;i<67;i++){
     const a=i*2.4,d=r(3.37,4.91);
     shell(cx+d*cos(a),cz+d*sin(a),r(.069,.17),i%4);
   }
   for(const s of [-1,1]){
     for(let i=0;i<44;i++){
       const x=cx+s*r(3.41,5.31),z=cz+r(-1.12,2.11),h=r(.022,.078);
       stones.push([x,sand(x,z),z,[h,h*.52,h*.75],r(0,TAU),C(i%2?0xedb48d:0xffdec9)]);
     }
   }
 }
 const pebble=batch(parent,new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.47}),stones);
 pebble.name='Tidepool pebbles';
 const draws=population(parent,beachFind,objects,[5.7,17.8],low,.42);
 const crab=poolCrab(parent,low,scans);
 const tick=(t,eye,camera)=>{draws(t,eye,camera);crab(t,eye)};
 tick.touch=crab.touch;tick.activate=crab.activate;
 return tick;
}
