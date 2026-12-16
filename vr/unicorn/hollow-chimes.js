import * as T from 'three';
import {V,C,sin,cos,PI,TAU,atan2,hypot,max,s,abs,bells,sunflowers,ground} from './hollow-plan.js?v=honey43';
import {Bed,softPetals} from './hollow-botany.js?v=forest45';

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
    const h=1.15*v+.153*v**4*lip;
    const r=.105+.39*s(v,0,.36)+.313*v**4+.033*lip+.148*v**4*lip;
    return V(r*sin(angle),-h,r*cos(angle));
  };
  b.sheet(low?30:54,low?10:15,(u,v)=>{
    const groove=.5-.5*cos(6*TAU*u);
    const col=indigo.clone().lerp(blue,s(v,0,.37)).lerp(sky,v**3).lerp(edge,v**6);
    return [head(u,v),col.multiplyScalar(.56+.34*groove+.18*v)];
  },true);
  for(let j=0;j<6;j++){
    const u=(j+.5)/6;
    b.tube(t=>head(u,t).multiplyScalar(1.012),.011,sky,edge,4,9);
    b.leaf(V(0,.045,0),PI*.5-u*TAU,.427,-.303,.189,root,mint);
    b.tube(t=>V(.27*sin(TAU*u)*t,-1.317*t,.27*cos(TAU*u)*t),.028,indigo,butter,5,4);
    b.ellipse(V(.27*sin(TAU*u),-1.344,.27*cos(TAU*u)),V(.069,.117,.067),butter,8,5);
  }
  b.tube(t=>V(0,-1.527*t,0),.044,seed,amber,6,3);
  b.ellipse(V(0,-1.571,0),V(.177,.232,.177),(u,v)=>amber.clone().lerp(cream,v),11,8);
  return b.geometry();
}
function choir(parent,{low},state){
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
    b.tube(stalk,t=>.196-.143*t,root,mint,low?7:12,24);
    for(let j=0;j<13;j++){
      const a=j*2.399;
      b.leaf(stalk(.021+j*.019),a,1.456+.218*sin(a),.637+.74*cos(a*3)+.37*j/13,
        .224+.076*sin(a),root,mint,.5,8);
    }
    // A downward blossom leads to a fan of smaller violet buds.
    for(let j=0;j<4;j++){
      const a=j*2.4+5,w=.41+j*.041;
      const twig=t=>stalk(.396+j*.071).add(V(t*w*cos(a),.431*sin(t*2.1),w*t*sin(a)));
      b.tube(twig,.036,root,pale,5,5);
      b.ellipse(twig(1),V(.142,.214,.128),(u,v)=>C(0x4632eb).lerp(C(0xbe96fc),v),8,6);
    }
    const mat=softPetals(state.clock);mat.emissive.setHex(0x5a77fc);
    const m=new T.Mesh(flower,mat);m.position.copy(stalk(1));m.name='Bluebell '+(i+1);group.add(m);
    const size=.938-.091*cos(i*2.99);
    m.scale.setScalar(size);
    return {m,hz,tapped:-100,at:m.position.clone().add(V(0,-size,.089))};
  });
  b.build(group,'Bluebell stems',softPetals(state.clock));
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
      b.sheet(4,low?5:8,(u,v)=>{
        const w=.135*(2*u-1)*(.061+sin(PI*v)**.691);
        const r=.391+v*(1.01-.171*layer+.074*sin(a*22));
        const z=.051+.12*sin(v*PI)+.161*layer-.123*v**3+.09*abs(w*5);
        const p=V(r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),z);
        const col=amber.clone().lerp(butter,s(v,.11,1.03)).lerp(cream,v**7);
        return [p,col.multiplyScalar(.61+.27*sin(u*PI)),v];
      });
    }
  }
  b.ellipse(V(0,0,-.084),V(.67,.67,.324),(u,v)=>root.clone().lerp(mint,v),16,8);
  b.ellipse(V(0,0,.147),V(.635,.635,.219),(u,v)=>seed.clone().lerp(amber,v*.41),16,10);
  const n=low?76:174;
  for(let i=0;i<n;i++){
    const a=i*2.399963,q=Math.sqrt(i/n),r=.595*q;
    const p=V(r*cos(a),r*sin(a),.375-.131*q*q);
    const hue=seed.clone().lerp(amber,s(q,.634,1)).lerp(cream,.041+.081*sin(i*5.3));
    b.ellipse(p,V(.041,.041,.054),hue,5,3);
  }
  return b.geometry();
}

function heliotropes(parent,{low},state){
  const group=cluster(parent,'Sunflower watch'),b=new Bed(),geo=disk(low),leaf=softPetals(state.clock);
  const heads=sunflowers.map(([x,z,h],i)=>{
    const start=V(x,ground(x,z)-.11,z),top=V(x,start.y+h,z);
    const stem=t=>start.clone().lerp(top,t).add(V(.19*sin(PI*t*1.74),0,.19*sin(PI*t)));
    b.tube(stem,t=>.174-.073*t,root,mint,low?7:11,16);
    for(let k=0;k<9;k++){
      const a=k*2.399+1,h=.08+k*.081;
      b.leaf(stem(h),a,1.577+.121*cos(a*4),.171+.32*sin(a),.431+.087*sin(a*3),root,mint,h,8);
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
