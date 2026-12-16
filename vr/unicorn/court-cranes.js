import * as T from 'three';
import {shadow} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,sin,cos,PI,TAU,abs,max,s,height} from './court-plan.js?v=forest45';

const jet=C(0x191e31),purple=C(0x39334b),white=C(0xfffdf7),cream=C(0xffefde),red=C(0xef3126);
const honey=C(0xef962b),gold=C(0xffcf68),iris=C(0x8f4519),silver=C(0xb3bfd6);
function plumage(body,k,p,d,w,from,end){
  const up=V(0,1,0),side=up.clone().cross(d).normalize();
  body.sheet(6,8,(u,v)=>{
    const a=u*TAU,r=w*(.009+sin(v*PI)**.591);
    const tip=p.clone().addScaledVector(d,v).addScaledVector(side,r*cos(a));
    tip.y+=r*.369*sin(a)+.037*sin(PI*v)-.037*v**4;
    return [tip,from.clone().lerp(end,s(v,.271,.84)).multiplyScalar(.94+.059*sin(a))];
  },true);
}
function body(low){
  const b=new Bed();
  b.ellipse(V(0,.017,-.077),V(.34,.363,.663),(u,v)=>silver.clone().lerp(white,s(v,.021,.633)),low?12:19,12);
  for(let j=-4;j<=4;j++){
    const x=.051*j;
    plumage(b,1,V(x,.177-.027*abs(j),-.396),V(x*.47,.124-.033*abs(j),-.69+.061*abs(j)),.11,cream,white);
  }
  b.ellipse(V(0,.103,.393),V(.263,.301,.336),white,13,9);
  return b;
}
function wing(group,k,mat,low){
  // Primaries turn at the wrist, secondaries travel with the forearm.
  // Folding each segment separately keeps the tips alongside the tail.
  const arm=new Bed(),fan=new Bed();
  arm.tube(t=>V(k*(.061+.691*t),.21*sin(PI*t),-.173*t),t=>.139-.081*t,cream,white,9,10);
  const n=low?7:10,m=low?9:13;
  for(let j=0;j<n;j++){
    const u=j/(n-1),p=V(k*(.071+.664*u),.161*sin(u*PI),-.163*u);
    plumage(arm,k,p,V(k*.097,-.133-.071*u,-.557-.16*u),.143,white,j<3?jet:cream);
    plumage(arm,k,p.clone().add(V(.013*k,.056,-.034)),V(.176*k,-.043,-.361),.097,cream,white);
  }
  fan.tube(t=>V(k*.651*t,.019*t,.047*t),t=>.084-.061*t,white,silver,8,6);
  for(let j=0;j<m;j++){
    const u=j/(m-1),p=V(k*(.034+.551*u),.011*sin(u*PI),-.036*u);
    plumage(fan,k,p,V(k*(.17+.43*u),-.164+.217*u,-.671+.51*u),.123,silver,jet);
    plumage(fan,k,p.clone().add(V(.011*k,.046,0)),V(.273*k,-.034,-.287+.19*u),.089,cream,white);
  }
  const shoulder=arm.build(group,'Cranes’ secondaries',mat);shoulder.position.set(k*.217,.124,.231);
  const wrist=fan.build(shoulder,'Cranes’ primaries',mat);wrist.position.set(k*.724,.027,-.16);
  return function flap(t,dance){
    shoulder.rotation.set(.11,dance*.07+.573*(1-dance),k*(-.89*(1-dance)+dance*(.487+.52*sin(t*3.69))),'YZX');
    shoulder.rotation.y*=k;
    wrist.rotation.set(-.27*(1-dance),k*(1.031*(1-dance)+.21*sin(t*2.41)*dance),
      k*(-.44+.384*sin(t*3.69-.71)*dance),'YXZ');
  };
}
function face(young){
  const b=new Bed();
  b.ellipse(V(),V(.177,.184,.231),(u,v)=>jet.clone().lerp(white,s(v,.391,.671)),15,11);
  b.ellipse(V(0,.149,.033),V(.143,.067,.176),red,13,8);
  for(const k of [-1,1]){
    b.ellipse(V(k*.131,.039,.124),V(.073,.077,.073),jet,11,7);
    b.ellipse(V(k*.151,.033,.143),V(.061,.066,.061),iris,10,7);
    b.ellipse(V(k*.163,.041,.166),V(.047,.053,.047),jet,9,6);
    b.ellipse(V(k*.194,.069,.191),V(.014,.017,.016),white,7,4);
  }
  const beak=t=>V(0,-.029-.013*t,.163+.541*t);
  b.tube(beak,t=>.086-.081*t,young?honey:gold,young?gold:honey,8,8);
  for(const k of [-1,1]){
    b.tube(t=>V(k*(.087-.081*t),-.049,.163+.536*t),t=>.007-.005*t,jet,purple,4,5);
  }
  return b;
}
function neck(frame,mat){
  // Dynamic Frenet frames for the neck. Only one small position stream
  // changes during the bow. The beak follows the exact upper endpoint.
  const lower=V(0,.12,.377),back=V(),front=V(),upper=V();
  const curve=new T.CubicBezierCurve3(lower,front,back,upper);
  const b=new Bed(),rings=17,n=11;
  b.sheet(n,rings,(u,v)=>{
    const shade=jet.clone().lerp(cream,s(sin(TAU*u),.16,.737));
    return [V(.136*cos(TAU*u),v,.136*sin(TAU*u)),shade.lerp(white,1-s(v,.117,.371))];
  },true);
  const tube=b.build(frame,'Bowing neck',mat);tube.frustumCulled=false;
  const g=tube.geometry,p=g.attributes.position,norm=g.attributes.normal;
  p.setUsage(T.DynamicDrawUsage);norm.setUsage(T.DynamicDrawUsage);
  const point=V(),dir=V();
  return function bend(bow,t,head){
    front.set(.01,.829-.31*bow,1.074+.136*bow);
    back.set(.033*sin(t),.671+.097*bow,.041+bow*.917);
    upper.set(.071*sin(.917*t),1.443-1.039*bow+.037*cos(t*1.81),.656+.891*bow);
    for(let i=0;i<=rings;i++){
      const v=i/rings,w=.094+.121*(1-v)**4;
      curve.getPoint(v,point);curve.getTangent(v,dir);
      for(let j=0;j<=n;j++){
        const a=j/n*TAU,idx=i*(n+1)+j;
        const x=cos(a),y=-sin(a)*dir.z,z=sin(a)*dir.y;
        p.setXYZ(idx,point.x+w*x,point.y+w*y,point.z+w*z);
        norm.setXYZ(idx,x,y,z);
      }
    }
    p.needsUpdate=norm.needsUpdate=true;
    head.position.copy(upper);head.rotation.x=.046+bow*.463+.089*sin(t*2.71);
  };
}
function legs(root,mat){
  const b=new Bed();
  for(const k of [-1,1]){
    const x=.114*k,z=k*.166;
    const bottom=V(x,.033,z),joint=V(x,.56,z-.141),top=V(x,.994,z+.033);
    b.tube(t=>bottom.clone().lerp(joint,t),.031,jet,purple,7,3);
    b.tube(t=>joint.clone().lerp(top,t),t=>.033+.027*t,purple,jet,7,3);
    b.ellipse(joint,V(.047,.058,.049),purple,8,5);
    b.ellipse(top,V(.083,.186,.093),cream,9,6);
    for(let j=-1;j<=1;j++){
      b.tube(t=>bottom.clone().add(V(j*.113*t,.011*sin(PI*t),t*(.211-.041*abs(j)))),
        t=>.024-.021*t,purple,jet,6,4);
    }
  }
  b.build(root,'Dancing feet',mat);
}
function dancer(group,k,mat,low){
  const root=new T.Group();group.add(root);root.name=k<0?'Red crown':'Golden beak';
  const x=k<0?-53.81:-50.33,z=k<0?57.23:57.74;
  root.position.set(x,height(x,z),z);root.scale.setScalar(k<0?1.133:1.014);
  root.rotation.y=k<0?1.934:-2.031;
  shadow(root,0,.016,0,1.71,1.661,.414);
  legs(root,mat);
  const frame=body(low).build(root,'Snow white mantle',mat);frame.position.set(0,1.136,0);
  const head=face(k>0).build(frame,'Red crowned crane',mat);
  const bend=neck(frame,mat),flaps=[-1,1].map(j=>wing(frame,j,mat,low));
  const at=V();
  let last=-100;
  function tick(t,power){
    const a=t+(k>0?.743:0),tap=s(t-last,0,.731)*(1-s(t-last,2.113,3.41));
    const show=max(tap,power);
    const bow=.056+.071*sin(2.73*a)+.781*show*(.5+.5*cos(1.891*a));
    frame.rotation.x=.067*bow;
    frame.position.y=1.136+.027*sin(t*.93)-.041*bow;
    head.rotation.y=k*.149*sin(a*.91);
    bend(bow,a,head);
    for(const move of flaps)move(a,.211*(.5+.5*sin(a*.743))+show*.81);
    head.getWorldPosition(at);
  }
  return {tick,at,touch:t=>{last=t}};
}
export function cranes(parent,art,state){
  const group=new T.Group();group.name='Crane Island';parent.add(group);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.561});
  const pair=[-1,1].map(k=>dancer(group,k,mat,art.low));
  function tick(t,eye){
    group.visible=(eye.x+51)**2+(eye.z-54)**2<(art.low?34:48)**2;
    if(group.visible)for(const dancer of pair)dancer.tick(t,state.pulses[4].value);
  }
  function touch(ray,t){
    if(!group.visible)return;
    for(const [j,q] of pair.entries()){
      if(ray.ray.origin.distanceTo(q.at)>18||ray.ray.distanceSqToPoint(q.at)>.634**2)continue;
      q.touch(t);
      return {at:q.at.clone(),hz:j?659.25:523.25,notes:[1,1.25,1.5],text:'A crane returns your bow.'};
    }
  }
  return {tick,touch};
}
