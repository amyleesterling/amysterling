// The four-paw contact solve uses the same level glade as the roots.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,sin,cos,PI,TAU,lerp,seed} from './wildrose-plan.js?v=falls11';
import {detailRange} from './fur-light.js?v=brook46';
import {fox} from './foxglove-family.js?v=brook46';

const leaf=C(0x71a437),moss=C(0x346037);
function oak(group,{bark,low}){
  const trunk=new Bed(),leaves=new Bed(),r=seed(39848);
  function rim(a,scale,z){
    return V(scale*2.754*cos(a),.161+scale*2.933*sin(a),z);
  }
  // Split trunk, cut end and shaded hollow inside the log.
  trunk.sheet(61,24,(u,v)=>{
    const a=PI*u;
    const radius=1+.071*sin(a*11+.61*v)+.123*cos(a*6+7*v)+.041*sin(17*a+v);
    return [rim(a,radius,1.177-4.81*v),C(0xa87342),0,u*4,v*2];
  });
  trunk.sheet(61,7,(u,v)=>{
    const a=PI*u,r=1+.071*sin(a*11)+.123*cos(a*6)+.041*sin(17*a);
    const dist=lerp(.76,r,v);
    return [rim(a,dist,1.177+.127*sin(v*PI)),C(0xcca36b).multiplyScalar(.863+.143*cos(v*19)),0,u*2,v];
  });
  trunk.sheet(43,9,(u,v)=>[rim(PI*u,.761-.289*v,1.177-4*v),C(0x6a4230).multiplyScalar(.5-.451*v),0,u*3,v]);
  trunk.ellipse(V(0,.4,-2.8),V(2.97,2.49,.33),C(0x230f0a),16,7);
  for(let k=0;k<15;k++){
    const a=PI*(k+.4)/15,sign=k%2?1:-1;
    const root=t=>rim(a,1+.069*sin(5*t+k)+.273*t*t,1.261-4.817*t);
    trunk.tube(root,t=>.073+.143*t,wood,C(0x825131),7,12);
    for(let j=0;j<12;j++){
      const p=root(r());p.y+=.116;
      leaves.leaf(p,k+j*2.399,.661,r(-.311,.517),.134,moss,leaf,.19,4);
    }
  }
  for(const k of [-1,1]){
    for(let j=0;j<4;j++){
      const path=t=>V(k*(2.417+j*.363+.371*sin(PI*t)),.037+1.31*(1-t)**3,-1.4+t*(3.61+.371*j));
      trunk.tube(path,t=>.391*(1.013-t),C(0x896236),C(0x624934),8,7);
    }
  }
  // Ferns tuck the roots into the bank, with a russet bed of leaves
  // behind the cubs at the mouth of the log.
  for(let j=0;j<179;j++){
    const p=V(r(-2.17,2.17),.026,r(-1.28,1.099));
    const tint=C(0xcd6832).lerp(C(0xe5a347),r());
    leaves.leaf(p,r(0,TAU),r(.111,.491),r(-.021,.051),r(.037,.114),C(0x6e3818),tint,0,3);
  }
  for(const k of [-1,1])for(let i=0;i<11;i++){
    const p=V(k*r(2.481,3.817),.019,r(.19,2.661));
    for(let j=0;j<10;j++)leaves.leaf(p,j*2.41,r(.383,.791),r(.211,.794),.118,moss,leaf,0,4);
  }
  trunk.build(group,'Old oak den',new T.MeshStandardMaterial({map:bark||null,vertexColors:true,side:T.DoubleSide,roughness:.94}));
  leaves.build(group,'Fern canopy',new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
}
const wood=C(0x835c3d);
export function den(parent,art,state){
  const group=new T.Group();group.name='Foxglove Hollow';group.position.set(-46.7,2.73,33);
  group.rotation.y=Math.atan2(2.7,-8);parent.add(group);
  oak(group,art);
  const family=[0,1,2].map(i=>fox(group,i,art));
  let visit=-100,call=-100;
  function tick(t,eye){
    group.visible=(eye.x+46.7)**2+(eye.z-33)**2<(art.low?17:28)**2;
    if(!group.visible)return;
    const far=group.position.distanceToSquared(eye)>12.5**2;
    detailRange(art.fauna.vixen.geometry,far);
    detailRange(art.fauna.foxkit.geometry,far);
    group.updateWorldMatrix(true,false);
    const start=t-state.ages[4];
    if(start>call+.01){
      call=start;
      if(start-visit>=21)visit=start;
      else for(const actor of family)actor.touch(start);
    }
    for(const actor of family)actor.animate(t,t-visit);
  }
  function touch(ray,t){
    if(!group.visible)return;
    for(const [index,actor] of family.entries()){
      if(ray.ray.origin.distanceTo(actor.center)>13||Math.min(ray.ray.distanceSqToPoint(actor.center),ray.ray.distanceSqToPoint(actor.snout))>.574**2)continue;
      actor.touch(t);
      return {at:actor.center.clone(),hz:494+index*83,notes:[1,1.25],text:'Look at those ears! A little fox is listening.'};
    }
  }
  return {tick,touch};
}
