import * as T from 'three';
import {Inlay,bloom,gold,champagne,pearl,rose,iris,teal} from './ornaments.js?v=opal5';
import {V,C,PI,TAU,sin,cos,hypot,isles} from './ribbon-layout.js?v=silk8';
import {silk} from './ribbon-bridges.js?v=stereo16';

const flat=[PI/2,0,0],ivory=0xffecd3,mint=0x71dcba,glaze=0x308cad,sunset=0xf7876e;

export function carousel(parent,{low},state){
  const base=new Inlay(low),place=new T.Group();
  parent.add(place);place.name='Carousel Court';place.position.set(0,isles[5].y,49);
  base.turn('enamel',glaze,0,0,0,[[0,-.52],[5.41,-.52],[5.41,.19],[5.16,.28],[4.93,.46],[4.83,.54],[0,.54]],56);
  base.turn('stone',ivory,0,0,0,[[1.29,.54],[1.19,.71],[.71,.87],[.53,2.22],[.55,4.71],[.71,5.21],[1.66,5.57]],24);
  for(const [h,r] of [[.12,5.37],[.26,5.16],[.53,4.81],[.69,1.19],[.87,.71],[4.92,.67],[5.19,.74],[5.54,5.27]]){
    base.ring('gilt',champagne,0,h,0,r,.069,flat,null,r>4?61:23);
  }
  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    const rib=t=>{
      const r=.579+.119*cos(t*TAU);
      return V(r*cos(a+2.4*t),.86+4.37*t,r*sin(a+2.4*t));
    };
    base.strand('gilt',champagne,.039,rib,24,6);
    const path=(u,v)=>{
      const angle=a+TAU*(u-.5)/12;
      const r=1.3+v*3.45;
      return V(r*cos(angle),.561,r*sin(angle));
    };
    base.cloth('stone',j%2?0xf9c39f:ivory,path,6,2);
    // A curved valance, gilded ribs and one pearl at each scallop.
    const roof=(u,v)=>{
      const theta=a+(u-.5)*TAU/12;
      const r=.338+4.94*v;
      const y=5.53+2.81*(1-v)**2.06+.246*sin(PI*u)*v;
      return V(r*cos(theta),y,r*sin(theta));
    };
    const fabric=C(j%2?ivory:silk[Math.floor(j/2)]);
    base.cloth('silk',(u,v)=>fabric.clone().multiplyScalar(.79+.22*sin(PI*u)),roof,low?4:8,low?6:11);
    base.strand('gilt',gold,.057,t=>roof(0,t),15);
    const scallop=(u,v)=>{
      const p=roof(u,1);
      p.y-=v*(.49+.37*sin(PI*u));
      return p;
    };
    base.cloth('enamel',j%2?ivory:glaze,scallop,10,2);
    base.strand('gilt',champagne,.06,u=>scallop(u,1),14,6);
    const p=scallop(.5,1);
    base.bead('nacre',pearl,p.x,p.y-.053,p.z,.141,.198,.141,null,9);
    base.gem(j%2?rose:teal,p.x,5.28,p.z,.181,.193,.181);
    base.rod('gilt',gold,V(0,5.51,0),V(p.x,5.51,p.z),.042);
    for(let k=0;k<6;k++){
      const light=roof((k+.5)/6,.94);
      base.bead('light',pearl,light.x,light.y,light.z,.066,.066,.066,null,7);
    }
  }
  base.turn('gilt',gold,0,0,0,[[0,8.31],[.64,8.31],[.44,8.67],[.096,9.13],[.02,10.41]],19);
  base.bead('nacre',pearl,0,9.62,0,.26,.41,.26);
  base.cloth('silk',rose,(u,v)=>V(u*2.08,10.25-v*(.87-.72*u)-u*.31,.21*sin(7*u)),12,3);
  base.finish(place,false);
  const wheel=new T.Group(),carriages=[];
  place.add(wheel);
  const radius=3.43;
  for(let i=0;i<7;i++){
    const plane=new T.Group(),balloon=new Inlay(low);
    wheel.add(plane);plane.rotation.y=i*TAU/7;
    const color=silk[i];
    balloon.rod('gilt',champagne,V(0,0,0),V(0,3.81,0),.026);
    for(let k=0;k<10;k++){
      const a=k*TAU/10;
      const gore=(u,v)=>{
        const theta=a+(u-.5)*TAU/10,t=v*2.68-.31;
        const r=(.169+.651*sin(v*PI)**.66)*(.91+.09*sin(PI*u))*(.81+.26*v);
        return V(r*cos(theta),.83+1.82*v,r*sin(theta));
      };
      balloon.cloth('silk',k%2?pearl:color,gore,low?2:4,8);
      balloon.strand('gilt',champagne,.013,t=>gore(0,t),9,4);
    }
    balloon.bead('gilt',gold,0,2.62,0,.216,.156,.216,null,10);
    balloon.ring('gilt',gold,0,.83,0,.196,.047,flat,null,13);
    balloon.turn('enamel',color,0,0,0,[[0,-.31],[.32,-.31],[.41,.18],[.42,.32],[.33,.26],[.28,-.22],[0,-.22]],12);
    balloon.ring('gilt',champagne,0,.31,0,.431,.043,flat,null,12);
    for(const a of [0,PI/2,PI,PI*1.5]){
      balloon.rod('gilt',gold,V(.204*cos(a),.91,.204*sin(a)),V(.396*cos(a),.24,.396*sin(a)),.017,.023,5);
      balloon.bead('nacre',pearl,.408*cos(a),.12,.408*sin(a),.064,.064,.064,null,7);
    }
    const chariot=balloon.finish(plane,false);
    chariot.position.z=radius;
    carriages.push(chariot);
  }
  return (t,eye)=>{
    wheel.rotation.y=t*.248+TAU*state.progress[5];
    for(const [i,c] of carriages.entries()){
      c.position.y=1.73+.35*cos(t*1.31+i*2.72)+.17*state.pulses[5].value;
      c.rotation.x=.06*sin(t*.86+i*2.72);
    }
  };
}

export function roseCourt(parent,{low},state){
  const b=new Inlay(low),place=new T.Group();place.name='Rose Pavilion';parent.add(place);
  place.position.set(53,isles[6].y,17);
  const count=10,r=5.39,cv=TAU/count;
  b.turn('stone',ivory,0,0,0,[[0,-.16],[6.21,-.21],[6.21,.018],[0,.018]],48);
  for(const d of [1.08,3.21,5.91])b.ring('gilt',champagne,0,.032,0,d,.026,flat,null,59);
  for(let i=0;i<count;i++){
    const a=i*cv,x=r*sin(a),z=r*cos(a);
    const cip=(u,v)=>{
      const theta=a+(u-.5)*cv*.9*sin(PI*v),w=1.09+2.11*v;
      return V(w*sin(theta),.048,w*cos(theta));
    };
    b.cloth('nacre',i%2?0xf4999d:rose,cip,4,9);
    b.turn('stone',ivory,x,0,z,[[.61,-.13],[.61,.23],[.51,.36],[.47,.51],[.281,.91],
      [.214,4.51],[.39,4.83],[.58,4.96],[.58,5.16],[.39,5.32]],low?12:19);
    for(const [y,w] of [[.19,.61],[.48,.48],[.87,.31],[4.89,.51],[5.18,.54]])
      b.ring('gilt',gold,x,y,z,w,.043,flat,null,16);
    for(let offset=0;offset<3;offset++){
      b.strand('enamel',mint,.047,t=>{
        const theta=offset*TAU/3+t*9.42;
        return V(x+.279*sin(theta),.81+3.88*t,z+.279*cos(theta));
      },27,5);
    }
    for(let j=0;j<5;j++){
      const f=j*2.39;
      bloom(b,x+.329*sin(f),1.14+.798*j,z+.329*cos(f),low?.17:.237,j%2?sunset:rose,1.09);
    }
    const arch=t=>{
      const u=a+cv*t;
      return V(r*sin(u),5.11+1.29*sin(PI*t)**.76,r*cos(u));
    };
    b.strand('nacre',ivory,.162,arch,18,8);
    b.strand('gilt',gold,.051,t=>arch(t).add(V(0,-.142,0)),17);
    const p=arch(.5);
    b.rod('gilt',gold,p,p.clone().add(V(0,-.71,0)),.026);
    b.gem(i%2?teal:rose,p.x,p.y-.74,p.z,.147,.318,.147);
    b.bead('nacre',pearl,p.x,p.y-1.091,p.z,.117,.117,.117,null,8);
  }
  b.ring('gilt',champagne,0,6.42,0,r,.079,flat,null,66);
  b.ring('gilt',gold,0,6.64,0,r,.106,flat,null,66);
  b.finish(place,false);
  const canopy=[];
  for(let j=0;j<count;j++){
    const a=j*cv,base=new T.Group();
    place.add(base);base.position.set(r*sin(a),6.61,r*cos(a));base.rotation.y=a;
    const blade=new Inlay(low);
    const leaf=(u,v)=>{
      const w=(u-.5)*2;
      const span=1.73*(1-.86*v**3.4)+.31*sin(PI*v);
      return V(w*span,4.61*sin(v*PI*.56)+.31*(1-w*w)*sin(PI*v),-5.34*v**1.58+.376*sin(v*PI));
    };
    const color=C(j%2?rose:0xea6476);
    blade.cloth('silk',(u,v)=>color.clone().lerp(C(0xffd0ca),.48*v+.359*sin(PI*u)),leaf,low?5:10,low?9:18);
    for(const w of [0,.5,1])blade.strand('gilt',champagne,w===.5?.028:.051,v=>leaf(w,v),18,5);
    canopy.push(blade.finish(base,false));
  }
  return (t,eye)=>{
    for(const [i,leaf] of canopy.entries())leaf.rotation.x=(.27+.04*sin(t*.481+i*TAU/count))*state.pulses[6].value*4.52;
  };
}
