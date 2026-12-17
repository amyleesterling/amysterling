import {V,TAU,group,halo} from '../cretaceous/field.js';
import * as T from 'three';
import {Inlay,gold,champagne,rose,teal,pearl,lake,repeat} from './ornaments.js?v=opal5';
import {garlands} from './rosettes.js?v=gate63';
import {gateZ,gardenRandom} from './estate-plan.js?v=vista25';
import {postX,postDepth,archY,radiusAt,urns,cherries,borders,lampLift,lampSide,urnSide} from './gate-plan.js?v=gate63';
const {sin,cos,PI}=Math;
const sides=[-1,1];

function urn(parent,low){
  const b=new Inlay(low);
  b.turn('stone',pearl,0,0,0,[[.442,-.012],[.458,.13],[.392,.19],[.287,.232],
    [.171,.331],[.168,.394],[.297,.475],[.472,.559],[.565,.787],[.618,.906],[.607,1.01],[.491,1.012],[0,.762]],36);
  b.turn('panel',lake,0,0,0,[[.422,.55],[.561,.697],[.611,.886]],32);
  for(const [r,h] of [[.456,.126],[.284,.231],[.279,.456],[.464,.544],[.62,.871],[.61,1.008]]){
    b.ring('gilt',gold,0,h,0,r,.027,[PI/2,0,0],null,low?23:36);
  }
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    b.strand('gilt',champagne,.018,u=>{
      const r=.446+.189*sin(u*1.54);
      return V(r*sin(a+.15*sin(PI*u)),.556+.311*u,r*cos(a+.15*sin(PI*u)));
    },9,4);
    b.bead('gilt',champagne,.56*sin(a),.691,.56*cos(a),.04,.091,.036,[.54,a,.56],8);
  }
  for(const k of sides){
    b.strand('gilt',champagne,.04,t=>V(k*(.404+.347*sin(PI*t)),.56+.431*t,0),21);
  }
  return b.finish(parent,false);
}

function gaslight(parent,low){
  const b=new Inlay(low);
  b.strand('gilt',gold,.054,[V(0,1.909,.261),V(0,2.163,.274),V(0,2.681,.275),V(0,2.94,.517),V(0,2.96,.817),V(0,2.81,.924)]);
  b.strand('gilt',champagne,.022,t=>V(.021,2.273+.412*t,.27+.252*sin(PI*t)),24);
  b.bead('gilt',gold,0,2.176,.276,.152,.372,.062);
  b.turn('gilt',gold,0,1.76,.924,[[.013,0],[.047,.113],[.153,.162],[.166,.219],[.099,.238],
    [.139,.728],[.242,.756],[.108,.897],[.107,.948],[.032,.986],[.043,1.091],[0,1.1]],24);
  b.bead('light',0xffebb7,0,2.271,.924,.211,.323,.211,null,18);
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    b.strand('gilt',champagne,.021,t=>{
      const r=.122+.121*sin(PI*.86*t);
      return V(r*sin(a),1.95+t*.571,.924+r*cos(a));
    },12);
    b.gem(0x4db7d1,.162*sin(a),1.967,.924+.162*cos(a),.04,.087);
  }
  b.gem(0xff8ca8,0,1.713,.924,.087,.129);
  return b.finish(parent,false);
}

// City planters use the same ground footprints as walking and teleporting.
// The lip stands proud of the soil. Each flower root is just below the soil,
// and the cherry buttresses spread out inside a sunken round bed.
export function apronBeds(parent,low){
  const b=new Inlay(low),stems=[],blossoms=[],r=gardenRandom(123);
  function plant(x,z,a,c,tree){
    const scale=V(a,1,c),n=(low?32:48);
    b.turn('stone',pearl,x,0,z,[[1.047,-.017],[1.046,.033],[1.016,.068],[1,.116],
     [1.029,.152],[1.023,.182],[.917,.183],[.901,.141],[.904,.065]],n,scale);
    b.turn('gilt',gold,x,0,z,[[1.045,.033],[1.052,.047],[1.025,.072],[1.011,.072]],n,scale);
    b.turn('gilt',champagne,x,0,z,[[.901,.146],[.91,.185],[.934,.191],[.943,.18]],n,scale);
    b.turn('stone',0x482721,x,0,z,[[.918,.088],[.83,.113],[.64,.119],[0,.128]],n,scale);
    for(let j=0;j<(tree?17:9);j++){
      const theta=j*2.4,w=tree?r(.526,.771):r(.09,.635);
      const size=(tree?r(.42,.94):r(.66,1.13));
      blossoms.push([x+a*w*sin(theta),.104,z+c*w*cos(theta),size,r(0,TAU)]);
    }
  }
  for(const k of sides){
    for(const [x,z,h,yaw,radius] of cherries){
      stems.push([x*k,.122,z,h,yaw]);plant(k*x,z,radius,radius,true);
    }
    for(const [x,z,a,c] of borders)plant(k*x,z,a,c,false);
  }
  const beds=b.finish(parent,false);beds.name='The cherry parterres';
  return {stems,blossoms};
}

export function gateGarden(parent,low){
  const outer=group(parent,0,0,gateZ+postDepth),posts=new Inlay(low),r=gardenRandom(4317);
  const flowers=garlands(outer,low);
  const pots=[],lights=[],green=0x276336;
  function spray(from,facing,w,j,reach){
    const axis=facing.normalize(),bud=from.clone().addScaledVector(axis,reach);
    posts.rod('enamel',green,from,bud,.011,.008,5);
    flowers.petals(bud,axis,w,j%6===1?2:j%3===0?1:0);
    flowers.leaves(from.clone().lerp(bud,.213),axis,w*.963);
  }
  for(const k of sides){
    const x=postX*k;
    // Set the vine along the exposed part of the half-column. A full helix
    // would spend half of each turn buried inside the gatehouse wall.
    const theta=t=>.972*cos(PI*t*3.16+.29);
    const stem=t=>{
      const a=theta(t),y=.978+3.167*t,d=radiusAt(y)+.073;
      return V(x+k*d*sin(a),y,d*cos(a));
    };
    const ledge=V(3.789*k,1.064,.772);
    posts.strand('enamel',green,.024,[ledge,V(3.727*k,1.125,.512),stem(.016),stem(.048)],13);
    posts.strand('enamel',green,.022,stem,low?48:72);
    for(let i=0;i<22;i++){
      const t=(i+.5)/22,a=theta(t)+.296*cos(i*2.4);
      spray(stem(t),V(k*sin(a),.246+r(-.163,.232),cos(a)),r(.091,.125),i,.122);
    }
    // Meet the crown at a single point above the opening. The branches
    // sit on top of the pearl course and run underneath the blossoms.
    const arch=t=>{
      const a=t*PI*.5,u=cos(a);
      return V(k*3.157*u,archY(u)+.357*sin(a),.227);
    };
    posts.strand('enamel',green,.024,arch,36);
    for(let i=0;i<31;i++){
      const t=(i+.5)/31,a=2.4*i;
      const facing=V(k*(.61*cos(a)+.27*cos(t*PI/2)),.143+.53*sin(a),1);
      spray(arch(t),facing,r(.103,.148),i,.122);
    }
    const urnX=k*urnSide;
    // A little backplate for the hanging lamp. Two brackets carry its
    // weight; the hanging gem has a socket in the stone.
    const lampX=lampSide*k;
    lights.push([lampX,lampLift,0]);
    posts.bead('gilt',gold,lampX,2.263+lampLift,.021,.301,.532,.1,null,18);
    posts.bead('enamel',lake,lampX,2.263+lampLift,.075,.243,.449,.093,null,18);
    for(const y of [2.009,2.416])posts.rod('gilt',gold,V(lampX,y+lampLift,.055),V(lampX,y+lampLift,.298),.061);
    for(const [Z,size] of urns){
      const z=Z-gateZ-postDepth;
      pots.push([urnX,0,z,0,size]);
      posts.turn('wood',0x5c3725,urnX,0,z,[[.464,.932],[.363,.977],[0,1.012]],24,V(size,size,size));
      // Staggered concentric tiers. Each shoot grows out of the soil
      // through two nodes, one for foliage, one for its flower.
      const spin=r(0,TAU);
      for(const [n,w,h] of [[9,.453,1.201],[5,.246,1.42],[1,0,1.577]]){
        for(let j=0;j<n;j++){
          const a=j*TAU/n+spin+n*.336,dx=w*cos(a),dz=w*sin(a);
          const root=V(urnX+.325*dx*size,.918*size,z+.325*dz*size);
          const tip=V(urnX+dx*size,(h+r(-.016,.016))*size,z+dz*size);
          const axis=tip.clone().sub(root).normalize();
          const width=size*r(.127,.149);
          posts.rod('enamel',green,root,tip,.014*size,.009*size,7);
          flowers.petals(tip,axis,width,n===9&&j%3===1?2:n===5&&j%2?1:0);
          flowers.leaves(tip.clone().lerp(root,n===9?.304:.356),axis,width*1.043);
        }
      }
    }
    // Recess the rails into the wall. Moulded returns join both ends
    // into the column and the outer pier, even where the base narrows.
    posts.block('stone',pearl,4.336*k,.335,.008,1.372,.68,.112);
    for(const y of [.094,.319,.65]){
      posts.rod('gilt',gold,V(k*3.652,y,.064),V(k*4.956,y,.064),.027,.027,10);
    }
    for(const h of [1.51,3.36]){
      posts.bead('gilt',gold,lampX,h,.02,.175,.278,.101,null,16);
      posts.gem(rose,lampX,h,.117,.116,.187,.087);
    }
  }
  posts.finish(outer,false);flowers.finish(true,true);
  repeat(outer,urn(outer,low),pots);repeat(outer,gaslight(outer,low),lights);
  const glow=new T.SpriteMaterial({map:halo([[0,.971],[.23,.27],[.61,.09],[1,0]]),
    color:0xffba6b,blending:T.AdditiveBlending,depthWrite:false,opacity:.59});
  for(const side of sides){
    const orb=new T.Sprite(glow);
    orb.position.set(side*lampSide,2.273+lampLift,1.09);orb.scale.setScalar(2.18);outer.add(orb);
  }
}
