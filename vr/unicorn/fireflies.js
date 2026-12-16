// A cut lawn, clover and the last of the cherry petals beneath the chicks.
// Detail is only built for visitors who approach the family.
import * as T from 'three';
import {V,Garden,group,TAU,halo} from '../cretaceous/field.js';
import {gardenRandom} from './estate-plan.js?v=vista25';

const {sin,cos,hypot}=Math;
function nursery(root,low){
  const rng=gardenRandom(998),turf=new Garden();
  for(let i=0;i<(low?400:810);i++){
    const a=rng(0,TAU),d=rng(.13,2.21);
    const x=.15+d*cos(a)*1.18,z=.36+d*sin(a);
    const clear=T.MathUtils.smoothstep(d,.27,.67);
    const base=V(x,-.001,z);
    for(let k=0;k<4;k++){
      const h=rng(.009,.027)*(.45+clear);
      turf.blade(base,a+2.4*k,rng(.005,.016),h,h*.16,rng(.0018,.004),0x263d30,
        k%2?0xa9ca68:0x63ae75,2,.34);
    }
    if(i%9===0&&clear>.27){
      const top=V(x,.005+clear*rng(.009,.029),z);
      turf.stem(base,top,.001,.0005,0x326233,0x789144,3);
      for(let k=0;k<3;k++)turf.blade(top,a+TAU*k/3,.016,.007,.004,.008,0x246851,0x97cf78,4,.36);
    }else if(i%17===0&&d>.32){
      const flower=V(x,.006,z);
      turf.blade(flower,a,.031,rng(.006,.016),-.003,.011,0xc95b9b,0xffd8e5,4,.32);
    }
  }
  turf.build(root,false,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
}
function glow(root){
  // Keep the flight paths of the lights in the grass behind the birds
  // and at the edges of the clearing. Nothing crosses a face.
  const n=82,rng=gardenRandom(641),g=new T.BufferGeometry();
  const tile=halo([[0,1],[.061,1],[.103,.59],[.25,.22],[.52,.052],[1,0]]);
  const mat=new T.PointsMaterial({transparent:true,depthWrite:false,map:tile,
    size:.296,vertexColors:true,blending:T.AdditiveBlending,fog:false});
  const swarm=new T.Points(g,mat);
  const seeds=Array.from({length:n},(_,i)=>{
    const x=i<17?(i%2?1:-1)*rng(.65,1.71):rng(-4,4);
    return {x,y:rng(.1,i<17?.66:1.86),z:i<17?rng(-.43,.93):rng(-3.8,-1.16),p:rng(0,TAU)};
  });
  const pos=new T.BufferAttribute(new Float32Array(3*n),3);
  const colors=new T.BufferAttribute(new Float32Array(3*n),3);
  g.setAttribute('position',pos);g.setAttribute('color',colors);
  swarm.frustumCulled=false;
  root.add(swarm);
  return (active,t)=>{
    swarm.visible=active;
    if(!active)return;
    for(let i=0;i<n;i++){
      const {x,y,z,p}=seeds[i],a=t*.63+p;
      const w=.5+.5*cos(t*1.67+p*4.5);
      const strength=.041+1.77*w*w*w;
      pos.setXYZ(i,x+.164*cos(a),y+.081*sin(a*1.67)+.038*cos(a*2.1),z+.13*sin(a));
      colors.setXYZ(i,strength,strength*.71,strength*.275);
    }
    colors.needsUpdate=pos.needsUpdate=true;
  };
}
export function fireflies(root,low){
  let groupAtGlade,lights;
  return (t,local,moment)=>{
    const distance=hypot(local.x-103,local.z+173);
    if(distance>9){
      if(groupAtGlade)groupAtGlade.visible=false;
      return;
    }
    if(!groupAtGlade){
      groupAtGlade=group(root,103,-.038,-173);
      nursery(groupAtGlade,low);lights=glow(groupAtGlade);
    }
    groupAtGlade.visible=true;
    lights(!!moment?.bedtime,t);
  };
}
