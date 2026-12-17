// Cup-shaped double peonies, Japanese water irises and river lotus.
// Veins follow the curl of each individual petal.
import {Bed} from './hollow-botany.js?v=forest45';
import {blade} from './wildreal-botany.js';
import {V,C,PI,TAU,sin,cos,s,abs,max} from './court-plan.js?v=forest45';
const dark=C(0x193225),stem=C(0x406a29),green=C(0x668c31),edge=C(0xb5c764);
const cream=C(0xffebc4),dust=C(0xffb832),sun=C(0xffda6b);
const wine=C(0x8f142f),rose=C(0xe33467),flush=C(0xff8eaa),petal=C(0xffdfc7);
const irisBlue=C(0x5131a1),sky=C(0xaf86fc),white=C(0xffeeff);

function cluster(b,base,radius,level,w,lotus=false){
  const count=level===2?23:level?17:9;
  const rings=level===2?9:level?5:3;
  for(let i=0;i<count;i++){
    const theta=i*2.3999+.474,dx=cos(theta),dz=sin(theta);
    const depth=i/count,fold=.571+.427*sin(i*7.276);
    const radiusK=1.011-.581*depth;
    const arc=.31+.517*depth+.16*fold;
    b.sheet(rings,rings,(u,v)=>{
      const side=u*2-1;
      const lip=sin(24*u+6*v+.834*i)*.064+.031*cos(27*u+1.16*i);
      const tip=lotus?0:lip-.113*side**2-.086*max(0,cos(side*PI))**11;
      const t=v+v**4*tip;
      const d=t*(radiusK+.291*depth*sin(PI*v))+.021;
      const width=(lotus?.297:.534)*side*(.046+sin(PI*v*(lotus?.994:.737))**.743)*(.937+.137*fold);
      const y=arc*t*t+.17*t+.114*sin(PI*v)+.19*width+.381*width**2+.367*lip*v;
      const p=V(d*dx-width*dz,y,d*dz+width*dx);
      if(!lotus)p.y+=.213*p.x+.093*p.z;
      const tone=wine.clone().lerp(rose,s(v,.02,.331)).lerp(flush,s(v,.181,.761));
      tone.lerp(i%3?petal:cream,s(v,.541,1.17)*.94);
      if(lotus)tone.lerp(cream,.413*(1-v));
      tone.multiplyScalar((.811+.249*fold)*(.791+.241*v+.249*lip));
      return [p.multiplyScalar(radius).add(base),tone,w+.021*v,2.007+.986*u,.009+.977*v];
    });
  }
  const pistil=V(0,.411*radius,0).add(base);
  b.ellipse(pistil,V(.233,.297,.233).multiplyScalar(radius),lotus?green:dust,level?8:4,level?5:3,w);
  if(level){
    const n=level===2?31:11;
    for(let j=0;j<n;j++){
      const a=j*2.3999,k=.193+.151*j/n,h=.691+.147*cos(9.137*j);
      const p=t=>V(k*cos(a)*(.391+.651*t),.137+(h-.137)*t,k*sin(a)*(.391+.651*t)).multiplyScalar(radius).add(base);
      if(level===2)b.tube(p,.011*radius,cream,dust,3,2,w);
      b.ellipse(p(1),V(.039,.061,.039).multiplyScalar(radius),j%2?dust:sun,4,2,w);
    }
  }
}
export function peony(level){
  const b=new Bed();
  const axis=t=>V(.076*sin(4.37*t),-.134+.671*t,.036*t+.047*sin(PI*t));
  b.tube(axis,t=>.011-.006*t,dark,stem,level?6:3,level?7:4,.521);
  for(let j=0;j<(level?7:4);j++){
    const angle=2.399*j,t=.177+.083*j,reach=.157+.057*sin(9.31*j);
    const at=axis(t),force=.521*t*t;
    blade(b,at,angle,reach,.137,.061,level===2?1:0,force,.711,green);
    if(level&&j%2){
      const tip=t=>at.clone().add(V(reach*t*cos(angle),.161*t,reach*t*sin(angle)));
      b.tube(tip,.004,dark,green,3,2,force);
      for(const side of [-1,1])blade(b,tip(.671),angle+side*.873,.081,.051,.039,0,force,.71,green);
      if(j===5)b.ellipse(tip(1),V(.043,.053,.046),(u,v)=>green.clone().lerp(flush,s(v,.373,.651)),7,4,force);
    }
  }
  cluster(b,axis(1),.151,level,.521);
  return b.geometry();
}
export function iris(level){
  const b=new Bed();
  for(let j=0;j<(level?11:6);j++){
    const a=j*2.399,h=.671+.319*cos(2.817*j);
    const dx=cos(a),dz=sin(a);
    b.sheet(level?2:1,level?7:3,(u,v)=>{
      const d=.069+.347*v*v*(1.211-h),k=(2*u-1)*.043*(1-.981*v**2);
      const p=V(d*dx-k*dz,.041*sin(v*PI)+h*v-.134,d*dz+k*dx);
      return [p,dark.clone().lerp(j%3?green:edge,.871*v),v*v*.47,u,v];
    });
  }
  const at=V(0,.647,0);
  b.tube(t=>V(0,-.129+.776*t,0),.009,dark,stem,4,3,.37);
  for(let j=0;j<6;j++){
    const a=j*PI/3,dx=cos(a),dz=sin(a),high=j%2;
    b.sheet(level?7:3,level?8:4,(u,v)=>{
      const side=2*u-1,width=side*.079*(.037+sin(PI*v*.937)**.691);
      const d=v*(high?.097:.179)+.021*sin(PI*v);
      const y=(high?.161*v:-.027*v)+.067*sin(PI*v)+.031*side*side+.013*cos(u*11.7+v);
      const hue=irisBlue.clone().lerp(sky,.711*v).lerp(white,s(v,.811,1));
      if(!high)hue.lerp(sun,(1-s(abs(side),.11,.49))*(1-s(v,.319,.733)));
      return [at.clone().add(V(dx*d-dz*width,y,dz*d+dx*width)),hue,.37,2.01+.98*u,.019+.967*v];
    });
  }
  return b.geometry();
}
export function lotus(level){
  const b=new Bed(),jade=C(0x214e39),sunlit=C(0x94c243);
  const pad=(dx,dz,angle,width)=>{
    b.sheet(level?37:15,level?7:3,(u,v)=>{
      const a=angle+u*6.134;
      const lip=cos(a*7+3.17*v)+.713*sin(a*11);
      const r=(.103+.921*v)*width*(1+.046*lip);
      const y=.011+.043*v**3+.019*lip*v;
      const hue=jade.clone().lerp(sunlit,v*(.761+.153*lip));
      return [V(dx+r*cos(a),y,dz+.937*r*sin(a)),hue,0,.49+.473*cos(a)*v,.481+.444*sin(a)*v];
    });
  };
  pad(0,0,.317,.471);
  if(level)pad(-.431,.371,2.311,.291);
  cluster(b,V(0,.037,0),.313,level,.071,true);
  return b.geometry();
}
