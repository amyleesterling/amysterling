// Posy plays the downbeat with a seed head. Her hat sits on a
// separate joint so the stem overshoots a nod without clipping her ears.
import * as T from 'three';
import {V,TAU} from '../cretaceous/field.js';
import {C} from './little-friends.js?v=forest45';
const {PI,abs,sin,cos,sqrt}=Math;
const {smoothstep:s}=T.MathUtils;
const golden=C(0xffb711),honey=C(0xeda514),butter=C(0xffdf32),lemon=C(0xfff69b),cream=C(0xfff6d1);
const clover=C(0x598029),green=C(0x9cba37),mint=C(0xddea62),twig=C(0x785032);
const coral=C(0xee7c75),lip=C(0xffc3a3),bonePink=C(0xeb866f);
export const dormouse={name:'Posy',coat:C(0xc5834c),cream:C(0xffeaca),blush:coral,tip:C(0x89452a),
  nose:C(0xec8686),eyeSpacing:.157,hue:288,foot:lip};

export function buttercup(kin,head,low){
  const pole=kin.joint('Buttercup',head,-.025,.287,.036);
  const b=kin.shape(pole);
  for(let j=0;j<7;j++){
    const a=(j-.33)*TAU/7;
    const l=.291+.032*cos(2.341*j),curl=.043*cos(3.141*j);
    function shape(u,v){
      const k=u*2-1,dir=a+.498*k*sqrt(.111+.889*sin(PI*v*.903));
      const r=.018+(.955-.159*k*k)*l*v;
      return V(r*sin(dir),.184-.212*s(v,0,.984)+.026*k*k*v+.027*sin(PI*v)+(.031+curl)*v**5,r*cos(dir));
    }
    b.sheet(low?10:17,low?8:13,(u,v)=>{
      const edge=abs(2*u-1);
      const shade=honey.clone().lerp(butter,.91*s(v,.09,.83)).lerp(lemon,s(edge,.61,.996)*.81);
      return [shape(u,v),shade.multiplyScalar(.893+.116*cos(u*23.32*v))];
    });
    if(!low){
      for(const side of [0,1])b.tube(t=>shape(side,t),.0039,golden,lemon,5,13);
      b.tube(t=>shape(.5,t*.922).add(V(0,.002,0)),t=>.0041*(1-t)+.0003,honey,lemon,6,9);
    }
    const sep=t=>V(.114*t*sin(a),.195-.062*t*t,.114*t*cos(a));
    b.tube(sep,t=>.006+.018*sin(PI*t),green,mint,6,8);
  }
  b.ellipse(V(0,.194,0),V(.061,.022,.059),green,16,9);
  b.tube(t=>V(-.127*t*t,.194+.196*t-.084*t**5,-.043*sin(PI*t)),t=>.018-.0072*t,clover,mint,11,19);
  b.ellipse(V(-.127,.306,0),V(.016,.018,.013),mint,11,9);
  const dew=V(.066,.052,.188);
  b.ellipse(dew,V(.017,.016,.019),cream,11,9);
  return (t,nod)=>pole.rotation.set(.028+.043*nod,.071*sin(2.11*t),.119+.08*nod+.043*sin(t*3.17));
}

export function leafCollar(kin,chest,low){
  const pin=kin.joint('Clover ruff',chest,0,.19,.044);
  const b=kin.shape(pin);
  for(let j=0;j<11;j++){
    const a=TAU*j/11;
    function leaf(u,v){
      const k=u*2-1,dir=a+.361*k*sin(PI*v)**.661;
      const r=.153+.154*v+.046*sin(PI*v);
      return V(r*sin(dir),.02+v*(-.132-.021*cos(j*1.962))+.014*abs(k)-.023*sin(PI*v)+.031*sin(j*2),
        r*cos(dir)+.026);
    }
    b.sheet(7,11,(u,v)=>[leaf(u,v),clover.clone().lerp(green,v).lerp(mint,.226*abs(2*u-1))]);
    b.tube(t=>leaf(.5,.956*t).add(V(0,.006,0)),.0032,mint,mint,4,9);
    if(!low)for(const k of [-1,1])for(let i=1;i<4;i++){
      b.tube(t=>leaf(.5+.41*k*t,.21*i+.154*t).add(V(0,.007,0)),.0016,green,mint,4,4);
    }
  }
  b.ellipse(V(0,.016,.307),V(.049,.048,.019),golden,15,9);
  b.ellipse(V(0,.02,.318),V(.031,.031,.021),C(0xe084ef),15,9);
  b.ellipse(V(-.009,.029,.338),V(.008,.008,.004),cream,8,5);
  return t=>pin.rotation.x=.035*sin(5.132*t);
}

export function silkTail(kin,body,low){
  const count=11,bones=[];
  const p=t=>V(.817*t-.117*sin(TAU*t),.192-.174*s(t,0,.337)+.081*s(t,.721,1),-.273-.43*sin(t*PI*.963));
  const base=p(0);
  let prev=kin.joint('Tail root',body,base.x,base.y,base.z);
  for(let i=1;i<=count;i++){
    const a=p((i-1)/count),c=p(i/count),d=c.clone().sub(a);
    const bone=kin.joint('Tail '+i,prev,d.x,d.y,d.z);
    const b=kin.shape(bone,(_,u,v)=>1-v);
    const axis=t=>p((i-1+t)/count).sub(c);
    const color=t=>bonePink.clone().lerp(lip,(i-1+t)/count);
    b.tube(axis,t=>.024-.012*(i-1+t)/count,color(0),color(1),low?8:12,5);
    kin.shape(bone).ellipse(V(),V(.024,.024,.024).multiplyScalar(1-.47*i/count),color(1),10,6);
    bones.push(bone);prev=bone;
  }
  return (t,cheer,hop)=>{
    for(const [i,bone] of bones.entries()){
      bone.rotation.y=(.018+.011*cheer)*sin(3.174*t-.51*i);
      bone.rotation.z=i>6?.042*cos(3.137*t-.352*i)+.071*hop:0;
    }
  };
}

export function baton(b){
  const line=t=>V(.029+.298*t,.002+.143*t,.118+.085*t);
  b.tube(line,t=>.018-.008*t,twig,honey,10,14);
  for(const k of [0,.124,.915])b.ellipse(line(k),V(.021,.021,.021),golden,10,6);
  const p=line(1);
  b.ellipse(p,V(.047,.047,.044),honey,13,9);
  for(let i=0;i<7;i++){
    const a=TAU*i/7;
    b.ellipse(p.clone().add(V(.047*cos(a),.047*sin(a),0)),V(.028,.028,.029),cream,9,7);
  }
  b.ellipse(p.clone().add(V(0,0,.031)),V(.037,.037,.019),butter,13,9);
}
