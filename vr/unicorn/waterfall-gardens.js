import * as T from 'three';
import {V,half,tau,bay,arch,shaft,lamp,rail,rosette,pearl,gold,champagne,alabaster,rose,brass,sea,ink,teal,haze,swirl} from './waterfall-stone.js?v=falls48';
import {hall,terrace,summit,bridgeLevel,archEnd,front} from './waterfall-plan.js?v=falls48';
import {dice,driftingPetals} from './gardens.js?v=rooted57';
import {bouquets} from './estate-plants.js?v=rooted57';
import {halo} from '../cretaceous/field.js';
import {bloom} from './ornaments.js?v=opal5';
import {cliffs} from './waterfall-cliffs.js?v=rooted57';
import {cascades} from './waterfall-river.js?v=rooted57';
import {trees} from './waterfall-plan.js?v=falls48';

function sunnyBank(root,b,grass,low){
  const beds=[],tufts=[],rnd=dice(748);
  grass.wrapS=grass.wrapT=T.RepeatWrapping;
  grass.repeat.set(2,1.3);grass.anisotropy=8;
  const turf=new T.MeshStandardMaterial({map:grass,roughness:1,color:0x83aa63});
  function box(x,y,z,w,d,rise=.19){
    const Y=y+rise;
    b.block('stone',pearl,x,y+rise*.5,z,w,rise,d);
    b.block('gilt',gold,x,Y-.028,z,w+.032,.065,d+.032);
    const patch=new T.Mesh(new T.PlaneGeometry(w-.229,d-.229),turf);
    patch.rotation.x=-half;patch.position.set(x,Y+.009,z);
    patch.receiveShadow=true;root.add(patch);
    const nx=Math.max(2,Math.floor(w/.59)),nz=Math.max(1,Math.floor(d/.602));
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const a=x+w*((i+rnd(.41,.62))/nx-.5),c=z+d*((j+rnd(.36,.69))/nz-.5);
      const edge=Math.min(i,j,nx-1-i,nz-1-j);
      if(edge>1&&rnd()>.29)continue;
      const h=rnd(.47,.924)*Math.min(1.1,.85+edge*.285);
      beds.push([a,Y,c,h,rnd(0,tau),[0,0,0,4,3,1][(i+2*j)%6]]);
    }
  }
  for(const d of [-1,1]){
    box(d*13.66,0,-5.04,11.36,3.72,.48);box(d*27.83,0,-5.4,4.31,8.11,.39);
    box(d*12.86,-3.6,64.67,5.64,5.02,.29);
    box(d*9,-3.6,74.02,3.67,3.13,.34);
    box(d*25,0,6.388,7.37,1.02,.28);
    // More compact remontant roses around the foot of the stairs.
    for(let j=0;j<13;j++){
      const x=d*(7.98+j*.757);
      for(let k=0;k<3;k++)beds.push([x,2.72,-13.1-k*.61,rnd(.74,.91),rnd(0,tau),j%3===0?3:0]);
      if(j%2===0)bloom(b,x,3.19,-12.359,.33,j%3?0xe22b5d:0xffabc4,1.12);
    }
    for(const [x,w] of [[6.83,7.61],[24.705,13.47]]){
      b.block('stone',pearl,d*x,-.657,7.02,w,1.36,.14);
      b.block('gilt',gold,d*x,-.207,7.093,w,.071,.171);
      b.block('enamel',sea,d*x,-.57,7.119,w,.38,.06);
    }
    rail(b,V(d*30.82,0,6.76),V(d*30.82,0,-11.74),.98,2.61,true);
    rail(b,V(d*17.56,0,6.76),V(d*30.82,0,6.76),1.07,2.59);
    rail(b,V(d*4.38,0,6.76),V(d*8.93,0,6.76),1.031,2.31);
    rail(b,V(d*4.38,-3.6,61.16),V(d*15.68,-3.6,61.16),1.03,2.27,true);
    rail(b,V(d*15.68,-3.6,61.16),V(d*15.68,-3.6,75.71),1.03,2.42);
    for(const [distance,width,y,color] of [[2.53,.074,.01,gold],[2.76,.18,.017,sea],[2.95,.034,.017,gold]]){
      b.block(color===sea?'enamel':'gilt',color,d*distance,y,-2.5,width,.013,19);
      b.block(color===sea?'enamel':'gilt',color,d*15.77,y,2.16+distance*.435*d,25.5,.013,width);
    }
  }
  rail(b,V(-15.68,-3.6,75.73),V(15.68,-3.6,75.73),1.07,2.7,true);
  const shade=new T.MeshBasicMaterial({map:halo([[0,.74],[.53,.53],[1,0]]),transparent:true,depthWrite:false,color:0x321336});
  for(const [x,z,r] of trees){
    const m=new T.Mesh(new T.PlaneGeometry(r*2.9,r*2.63),shade);
    m.position.set(x,z>60?-3.58:.042,z);m.rotation.x=-half;root.add(m);
  }
  rosette(b,V(0,.053,2.2),2.362,true,12,sea);
  rosette(b,V(0,-3.554,67.23),3.95,true,12,sea);
  return bouquets(root,beds,low);
}

export function gardens(root,atelier,grass){
  const b=atelier.make();
  b.block('stone',alabaster,0,-.65,-2.5,62,1.3,19);
  b.block('stone',alabaster,0,-4.1,68.5,32,1,15);
  const planting=sunnyBank(root,b,grass,atelier.low);
  const petals=driftingPetals(root,atelier.low?119:271,22,V(0,0,-2));
  atelier.finish(root,b,'White terraces');
  cliffs(root,atelier);
  const river=cascades(root,atelier);
  return {rainbow:river.bow.show,tick(t,eye,view,night){
    river.tick(t,eye,view,night);planting(t,eye,view);petals(t);
  }};
}
