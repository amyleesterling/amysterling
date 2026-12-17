import {bells} from './wildreal-botany.js?v=falls48';
import {pinkBed,garlands} from './wildreal-plants.js?v=rooted57';
import {woodland} from './living-forest.js?v=forest45';
import * as T from 'three';
import {blossomTrees} from './sakura.js?v=rooted57';
import {plots} from './hollow-botany.js?v=forest45';
import {V,C,sin,cos,PI,TAU,abs,s,seed,ground,cherries,firs} from './wildrose-plan.js?v=falls11';

const gold=C(0xfeb74a);
const white=C(0xfff2ea),pink=C(0xff8db6),red=C(0xd52869);
export function rose(b,p,r,normal,pale=false,detail=0){
  const axis=V(0,1,0);
  if(abs(normal.y)>.84)axis.set(1,0,0);
  const east=normal.clone().cross(axis).normalize(),up=east.clone().cross(normal).normalize();
  for(let layer=0;layer<=(detail?1:0);layer++){
    for(let j=0;j<5;j++){
      const a=TAU*j/5+.71*layer;
      const out=east.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a));
      const across=east.clone().multiplyScalar(-sin(a)).addScaledVector(up,cos(a));
      b.sheet(detail?5:2,detail?5:3,(u,v)=>{
        const d=r*(.037+v*(.91-.231*layer))*(1-.071*(1-abs(u-.5)*2)**7*v**3);
        const width=r*(u-.5)*(1.073-.316*layer)*(.067+sin(PI*v)**.553);
        const height=r*v*(.217+.37*layer)+.37*abs(width)+.067*r*sin(v*PI);
        const pt=p.clone().addScaledVector(out,d).addScaledVector(across,width).addScaledVector(normal,height);
        const col=(pale?pink:red).clone().lerp(pale?white:pink,.17+.83*s(v,.031,.86));
        return [pt,col,.41];
      });
    }
  }
  const stamen=p.clone().addScaledVector(normal,r*.269);
  b.ellipse(stamen,V(.183,.183,.183).multiplyScalar(r),gold,detail?8:5,detail?5:3,.41);
  if(detail)for(let i=0;i<9;i++){
    const a=i*TAU/9;
    const pt=stamen.clone().addScaledVector(east,.168*r*cos(a)).addScaledVector(up,.168*r*sin(a)).addScaledVector(normal,.137*r);
    b.ellipse(pt,V(.037,.043,.036).multiplyScalar(r),white,5,3,.41);
  }
}

export function foxglove(low){return bells(low?0:1)}

export function woods(parent,art,state){
  const {bark,fir,low}=art,rand=seed(11267),batch=plots(parent);
  const orchard=cherries.map(([x,z,h])=>[x,ground(x,z)-.057,z,h,rand(0,TAU)]);
  const canopy=bark?blossomTrees(parent,bark,orchard,low,false,art.yAt,art.press):()=>{};
  const pines=firs.map(([x,z,h])=>[x,ground(x,z)-.178,z,h,rand(0,TAU),0xf6ffef]);
  woodland(batch,fir,pines,state.clock,low);
  garlands(parent,art,state,batch);
  // Keep Thistledown's ear tips above the flowers but let the whole
  // briar bed part and settle low as the foal trots out.
  const shield=new T.Group();shield.position.set(2.68,0,-6.639);
  shield.name='Thistledown’s hiding place';parent.add(shield);
  pinkBed(shield,art,state);
  return function tick(t,eye,camera){
    canopy(t,eye,camera);batch.update(eye,camera);
    shield.visible=eye.distanceToSquared(shield.position)<(low?17:29)**2;
    shield.scale.y=1-.721*state.pulses[0].value;
  };
}
