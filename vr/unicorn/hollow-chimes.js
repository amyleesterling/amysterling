import * as T from 'three';
import {V,C,sin,cos,PI,TAU,atan2,hypot,max,s,abs,bells,sunflowers,ground} from './hollow-plan.js?v=honey43';
import {stalk as culm,leaf as blade,disc,pollen} from './hollow-pollen.js?v=pomelo49';
import {Bed} from './hollow-botany.js?v=forest45';

const root=C(0x28512f),mint=C(0x9ace52),pale=C(0xdce678);
const butter=C(0xffde56),amber=C(0xeb7914),cream=C(0xfff19a),seed=C(0x603315);

function cluster(parent,label){
  const group=new T.Group();group.name=label;parent.add(group);return group;
}
function bell(low){
  const b=new Bed();
  const indigo=C(0x271490),blue=C(0x5440ec),sky=C(0x52c4fd),edge=C(0xc1bcff);
  const head=(u,v)=>{
    const angle=TAU*u,lip=.5-.5*cos(6*angle);
    const h=1.15*v+.153*v**4*lip+.034*v**7*sin(18*angle);
    const r=.094+.391*s(v,0,.36)+.317*v**4+.046*lip+.177*v**4*lip+.034*v**4*sin(12*angle);
    return V(r*sin(angle),-h,r*cos(angle));
  };
  b.sheet(low?42:72,low?13:19,(u,v)=>{
    const groove=.5-.5*cos(6*TAU*u);
    const col=indigo.clone().lerp(blue,s(v,0,.37)).lerp(sky,v**3).lerp(edge,v**6);
    return [head(u,v),col.multiplyScalar(.611+.371*groove+.18*v),0,10+u,1-v];
  },true);
  for(let j=0;j<6;j++){
    const u=(j+.5)/6;
    b.tube(t=>head(u,t).multiplyScalar(1.012),.011,sky,edge,4,9);
    blade(b,V(0,.047,0),PI*.5-u*TAU,.427,-.303,.173,1,{wind:.14});
    b.tube(t=>V(.27*sin(TAU*u)*t,-1.317*t,.27*cos(TAU*u)*t),.028,indigo,butter,5,4);
    b.ellipse(V(.27*sin(TAU*u),-1.344,.27*cos(TAU*u)),V(.069,.117,.067),butter,8,5);
  }
  b.tube(t=>V(0,-1.527*t,0),.044,seed,amber,6,3);
  b.ellipse(V(0,-1.571,0),V(.177,.232,.177),(u,v)=>amber.clone().lerp(cream,v),11,8);
  return b.geometry();
}
function choir(parent,art,state){
  const {low}=art;
  const group=cluster(parent,'Bluebell choir'),b=new Bed(),flower=bell(low);
  const stems=bells.map(({x,z,h,hz},i)=>{
    const dx=(-34-x)*.103-.517,u=V(dx,0,1.28);
    const start=V(x,ground(x,z)-.09,z);
    const stalk=t=>{
      const a=.5*PI*s(t,.544,.978);
      const v=start.clone().addScaledVector(u,(1-cos(a))-.11*sin(PI*t));
      v.y+=h*(1-(1-t)**1.67)+.607*sin(a*1.28)-.497*s(t,.82,1);
      return v;
    };
    culm(b,stalk,t=>.177-.124*t,low?11:17,31);
    for(let j=0;j<13;j++){
      const a=j*2.399;
      blade(b,stalk(.021+j*.019),a,1.313+.314*sin(a),.579+.573*cos(a*3)+.473*j/13,
        .194+.037*sin(a),low?1:2,{tilt:.261*sin(7*a),wind:.773});
    }
    // A downward blossom leads to a fan of smaller violet buds.
    for(let j=0;j<4;j++){
      const a=j*2.4+5,w=.41+j*.041;
      const twig=t=>stalk(.396+j*.071).add(V(t*w*cos(a),.431*sin(t*2.1),w*t*sin(a)));
      b.tube(twig,.036,root,pale,5,5);
      b.ellipse(twig(1),V(.142,.214,.128),(u,v)=>C(0x4632eb).lerp(C(0xbe96fc),v),8,6);
    }
    const mat=pollen(art,state);mat.emissive.setHex(0x5a77fc);
    const m=new T.Mesh(flower,mat);m.position.copy(stalk(1));m.name='Bluebell '+(i+1);group.add(m);
    const size=.938-.091*cos(i*2.99);
    m.scale.setScalar(size);
    return {m,hz,tapped:-100,at:m.position.clone().add(V(0,-size,.089))};
  });
  b.build(group,'Bluebell stems',pollen(art,state));
  function tick(t,eye){
    group.visible=(eye.x+34)**2+(eye.z+34)**2<(low?32:41)**2;
    if(!group.visible)return;
    for(let i=0;i<stems.length;i++){
      const p=stems[i];
      const age=state.ages[2],period=age%3.63-i*.328;
      const fromButton=period<0?period+3.63:period;
      const tap=t-p.tapped,main=age>.01&&age<17;
      const decay=u=>u<0?0:Math.exp(-u*2.24);
      const strong=main&&age>i*.328?decay(fromButton):0;
      const pulse=Math.max(strong,decay(tap));
      const u=pulse===strong?fromButton:tap;
      p.m.rotation.set(-.243-.073*sin(t+i),.21*cos(.79*t+i),.081*sin(t*1.47+i)+pulse*.63*sin(8.51*u));
      p.m.material.emissiveIntensity=.087+1.97*pulse;
      p.at.set(0,-1,0).multiplyScalar(p.m.scale.y).applyQuaternion(p.m.quaternion).add(p.m.position);
    }
  }
  function touch(ray,t){
    if(!group.visible)return;
    let picked=null,gap=17;
    for(const stem of stems){
      const d=ray.ray.origin.distanceTo(stem.at);
      if(d<gap&&ray.ray.distanceSqToPoint(stem.at)<.96**2){
        picked=stem;gap=d;
      }
    }
    if(!picked)return;
    return note(stems.indexOf(picked),t);
  }
  function note(i,t){
    const picked=stems[i];
    if(!picked)return;
    picked.tapped=t;
    return {at:picked.at.clone(),hz:picked.hz,notes:[1],text:'That bluebell rings just for you.'};
  }
  return {tick,touch,note};
}
function disk(low){
  const b=new Bed();
  // Build two complete whorls. Their yaw is independent of wind on
  // the stems, so the disk can follow the sun without uprooting.
  for(let layer=0;layer<2;layer++){
    const n=low?19:29;
    for(let j=0;j<n;j++){
      const a=TAU*(j+.45*layer)/n;
      b.sheet(low?4:6,low?6:9,(u,v)=>{
        const w=(low?.181:.148)*(2*u-1)*(.061+sin(PI*v)**.697);
        const r=.407+v*(1.031-.171*layer+.099*sin(a*22));
        const z=.051+.12*sin(v*PI)+.141*layer-.124*v**3+.119*abs(w*5)+.063*sin(a*7)*v+.024*sin(15*u+v)*v;
        const p=V(r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),z);
        const col=amber.clone().lerp(butter,s(v,.11,1.03)).lerp(cream,v**7);
        return [p,col.multiplyScalar(.843+.261*sin(u*PI)),v,6+u,.114+.881*v];
      });
    }
  }
  disc(b,V(0,0,.131),V(0,0,1),.641,.237,low?1:2);
  for(let i=0;i<(low?11:17);i++){
    const a=2.39996*i,dx=cos(a),dy=sin(a);
    b.sheet(4,low?4:7,(u,v)=>{
      const d=.117+.651*v,w=(2*u-1)*.194*sin(PI*v)**.89;
      const q=V(dx*d-dy*w,dy*d+dx*w,-.173+.114*v+.079*sin(PI*v));
      return [q,root.clone().lerp(mint,v),v*.177,4+u,v];
    });
  }
  return b.geometry();
}

function heliotropes(parent,art,state){
  const {low}=art;
  const group=cluster(parent,'Sunflower watch'),b=new Bed(),geo=disk(low),leaf=pollen(art,state);
  const heads=sunflowers.map(([x,z,h],i)=>{
    const start=V(x,ground(x,z)-.11,z),top=V(x,start.y+h,z);
    const stem=t=>start.clone().lerp(top,t).add(V(.19*sin(PI*t*1.74),0,.19*sin(PI*t)));
    culm(b,stem,t=>.141-.064*t,low?11:16,22);
    for(let k=0;k<9;k++){
      const a=k*2.399+1,h=.08+k*.081;
      const twig=t=>stem(h).add(V(.397*t*cos(a),.197*t,.397*t*sin(a)));
      culm(b,twig,t=>.043-.019*t,low?5:7,3);
      blade(b,twig(1),a,1.181+.173*cos(a*4),.117+.33*sin(a),.437+.071*sin(a*3),low?1:2,
        {tilt:.43*sin(7*a),wind:.493,serrated:.83});
    }
    const m=new T.Mesh(geo,leaf);m.name='Solar disk '+(i+1);m.position.copy(stem(1));
    m.scale.setScalar(h*.169+.167);
    group.add(m);
    return {m,yaw:atan2(36-x,19-z)};
  });
  b.build(group,'Sunflower leaves',leaf);
  const sun=new Bed();
  sun.ellipse(V(),V(.54,.54,.54),(u,v)=>amber.clone().lerp(cream,v),22,13);
  for(let j=0;j<16;j++){
    const a=j*TAU/16;
    sun.tube(t=>V((.589+.34*t)*cos(a),(.589+.34*t)*sin(a),0),t=>.079-.074*t,butter,cream,7,3);
  }
  const orb=sun.build(group,'Little summer sun',new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,emissive:0xe08113,emissiveIntensity:1.04
  }));
  const axis=V(0,0,1);
  function tick(t,eye){
    group.visible=(eye.x-44)**2+(eye.z-25)**2<(low?37:48)**2;
    if(!group.visible)return;
    const a=state.ages[5],show=state.pulses[5].value;
    const v=sin(.78*a);
    orb.visible=show>.001;
    orb.scale.setScalar(.59*show);
    orb.position.set(42.05+2.72*v,9.42+1.16*cos(a*.78),22.87-4.25*v);
    orb.lookAt(eye);orb.rotateOnAxis(axis,t*.92);
    for(let i=0;i<heads.length;i++){
      const {m,yaw}=heads[i],p=orb.position;
      const dx=p.x-m.position.x,dz=p.z-m.position.z;
      const turn=atan2(dx,dz)-yaw,rot=atan2(sin(turn),cos(turn));
      m.rotation.set(-.081+.063*sin(t+i)-.46*show*atan2(p.y-m.position.y,hypot(dx,dz)),
        yaw+.076*sin(i+t*.67)+rot*show,.076*cos(t*.73+i),'YXZ');
    }
  }
  return {tick,flowers:heads.map(({m})=>m)};
}
export function chimes(parent,options,state){
  const bells=choir(parent,options,state),disks=heliotropes(parent,options,state);
  function tick(t,eye){bells.tick(t,eye);disks.tick(t,eye)}
  return {tick,touch:bells.touch,note:bells.note,flowers:disks.flowers};
}
