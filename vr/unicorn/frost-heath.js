// A sheltered northern woodland. Evergreen sprays, winter rose, ripe
// lingonberries, seed heads and little tufts of frozen heath, in drifts.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,sin,cos,hypot,abs,min,max,PI,TAU,seed,s,height,pathGap,rink,cove,trees,birches,sites} from './frost-plan.js?v=rooted57';
import {orchards,trail} from './ranges.js?v=rooted57';
import {sprig,flowerBeds} from './botanic-shoots.js?v=rooted57';
import {blade,flower} from './wildreal-botany.js';

const leaf=C(0x335d71),teal=C(0x6bb9ad),ice=C(0xe8f8ff),shadow=C(0x555675);
const wine=C(0x8c1045),rose=C(0xff3551),gold=C(0xffd290),tawny=C(0x986544);
function bough(level){
  const b=new Bed(),rand=seed(678508);
  for(let j=0;j<(level?9:6);j++){
    const a=2.399*j,h=j?rand(.19,.814):.971,r=j?rand(.339,.839):.076;
    sprig(b,V(.067*cos(a),-.053,.067*sin(a)),a,r,h,.477+(j%3)*.093,j%3===1?5:0,
      {tint:j%3?0x89eaff:0xe1f2ff,light:1.411,level,wind:.241,turn:.034*sin(a*7),roll:rand(-.67,.691),curl:.131});
  }
  return b.geometry();
}
function fruit(level){
  const b=new Bed();
  for(let j=0;j<(level?3:2);j++){
    const a=2.399*j,d=j?.369:.103,h=.861-.15*j;
    const path=v=>V(d*cos(a)*v*v,-.057+h*v,d*sin(a)*v*v);
    b.tube(path,v=>.019-.008*v,tawny,shadow,level?5:3,level?5:2,.233);
    for(let k=0;k<(level?7:4);k++){
      const theta=2.399*k+a;
      const y=.73+.167*sin(theta*3.7),pos=path(y);
      const twig=f=>pos.clone().add(V(cos(theta)*.096*f,.117*f-.081*f*f,.107*sin(theta)*f));
      const end=twig(1);
      if(level)b.tube(twig,.006,wine,tawny,3,2,.162);
      b.ellipse(end,V(.051,.071,.061),(u,v)=>wine.clone().lerp(rose,.157+.773*v),
        level?7:4,level?5:3,.189);
      if(level){
        b.ellipse(end.clone().add(V(0,.064,0)),V(.021,.013,.021),shadow,4,3,.179);
        b.ellipse(end.clone().add(V(-.013,.033,.047)),V(.011,.013,.01),gold,4,2,.189);
      }
    }
    if(level)for(let i=0;i<6;i++)blade(b,path(.263+.0741*i),a+i*2.399,.131,.061,.056,0,.173,.416,teal);
  }
  return b.geometry();
}
function rosebud(level){
  const b=new Bed(),rand=seed(14216);
  for(let j=0;j<(level?3:2);j++){
    const a=2.399*j,d=j?.341:.124,h=j?.53+.137*cos(a*7):.919;
    const path=t=>V(d*cos(a)*t*t,h*t+.163*sin(PI*t)-.037,d*sin(a)*t);
    b.tube(path,t=>.014-.007*t,leaf,teal,level?5:3,level?6:3,.263);
    const pale=j===1;
    flower(b,path(1),.241-.019*j,V(.741*cos(a),.613,.741*sin(a)),{level:j===0?level:0,seed:j+1,w:.249,
      from:pale?C(0xffbf71):C(0xcf4783),to:pale?C(0xfffaf0):C(0xffc7eb)});
  }
  for(let j=0;j<(level?11:5);j++){
    const a=2.399*j,h=rand(.14,.631),d=rand(.23,.617);
    blade(b,V(0,-.04,0),a,d,h,.111,0,.137,.271,j%4?teal:ice);
  }
  return b.geometry();
}
function bells(level){
  const b=new Bed();
  for(let j=0;j<(level?5:3);j++){
    const a=2.399*j,h=.731+.167*sin(a*7),r=.223+.091*sin(a*3.413);
    const path=t=>V(r*cos(a)*t,h*t+.443*sin(3.14*t)-.031,r*sin(a)*t);
    b.tube(path,.011,shadow,leaf,level?4:3,level?7:4,.251);
    const pos=path(1);
    for(let k=0;k<(level?5:3);k++){
      const az=a+k*TAU/(level?5:3);
      b.sheet(level?3:2,level?5:2,(u,v)=>{
        const w=.067*(2*u-1)*(.043+sin(PI*v)**.741);
        const d=.016+.054*sin(PI*v)+.083*v*v;
        const p=pos.clone().add(V(cos(az)*d-w*sin(az),-.217*v+.023*w,sin(az)*d+w*cos(az)));
        const c=C(0x6883c1).lerp(ice,.131+.871*v);
        return [p,c,.249,2+u,v];
      });
    }
    if(level)b.ellipse(pos.clone().add(V(0,-.161,0)),V(.021,.076,.023),gold,7,5,.249);
    blade(b,V(0,-.059,0),a,.307,.587,.063,0,.109,.121,teal);
  }
  return b.geometry();
}
function grass(level){
  const b=new Bed(),rand=seed(9814);
  for(let j=0;j<(level?17:9);j++){
    const a=2.399*j,d=rand(.19,.691),h=rand(.391,.977);
    const point=t=>V(d*cos(a)*(.107+t*t),h*t-.093,d*sin(a)*(.107+t*t));
    const tip=j%6?gold:ice;
    b.sheet(1,level?4:2,(u,v)=>{
      const w=(u-.5)*(.047-.044*v);
      const p=point(v).add(V(-w*sin(a),w*.433,w*cos(a)));
      return [p,leaf.clone().lerp(tip,.161+v*.783),v*.221];
    });
    if(!level||j%5)continue;
    b.sheet(5,6,(u,v)=>{
      const w=.014*sin(PI*v)+.006;
      const p=point(.84+.21*v).add(V(cos(TAU*u)*w,0,sin(TAU*u)*w));
      return [p,tawny.clone().lerp(ice,.443+v*.539),.217];
    },true);
  }
  return b.geometry();
}
export function heath(parent,art,state){
  const {low,at,stamp}=art,rand=seed(3166331);
  const plots=flowerBeds(parent,art,state);
  const shrub=plots.bed('Evergreen skirts',[[bough(1),low?8:13],[bough(0),low?32:46]],2);
  const red=plots.bed('Sugar on lingonberries',[[fruit(1),low?4.7:7.4],[fruit(0),low?11:17]]);
  const flowers=plots.bed('Winter roses',[[rosebud(1),low?4.3:6.5],[rosebud(0),low?14:21]]);
  const pearl=plots.bed('Lantern snowdrops',[[bells(1),low?4.7:7.1],[bells(0),low?11:16]]);
  const sedge=plots.bed('Sedges in rime',[[grass(1),low?5.1:7.3],[grass(0),low?14:22]]);
  const place=(kind,x,z,size,angle)=>{
    const radius=hypot(x,z+5);
    if(radius<6.37||cove(x,z)<1.31||rink(x,z)<.63||pathGap(x,z)<1.51+.47*size)return;
    if(abs(x)<3.91&&abs(z+14)<6||radius<21&&trail(x,z)>.031)return;
    if(abs(x-48)<8.61&&abs(z+54)<15.63||hypot(x-56,z-26)<7.83)return;
    if(hypot(x+14,z+78)<3.13||hypot(x-9.31,(z-50)*.773)<3.97)return;
    if(x<-44&&z>13&&z<20||hypot(x+36,z+25)<2.67)return;
    if(sites.some(({entry:[a,b]})=>hypot(x-a,z-b)<1.91))return;
    const y=at(x,z);
    const tint=rand()<.37?0xd2faff:0xffffff;
    if(kind===0||kind===1){
      shrub(x,y,z,size,angle,tint);
      if(kind===1)red(x,y,z,size*1.131,angle,tint);
    }else if(kind===2)flowers(x,y,z,size,angle,tint);
    else if(kind===3)pearl(x,y,z,size,angle,tint);
    else sedge(x,y,z,size,angle,tint);
    stamp(x,z,(kind<2?.981:.63)*size,kind<2?.689:.511);
  };
  const around=(x,z,dist,count,style,scale=1)=>{
    const turn=rand(0,TAU);
    for(let j=0;j<count;j++){
      const a=turn+2.399*j,r=dist*rand(.61,1.161);
      const k=j%4===0?style:rand()<.62?0:4;
      const size=scale*rand(.39,1.17)*(k===0?.899:k===1?.781:k===4?.371:.553);
      place(k,x+r*cos(a),z+r*sin(a),size,a);
    }
  };
  for(const [x,z,h] of [...trees,...orchards])around(x,z,h*.21,7,1,1.17);
  for(const [x,z,h] of birches)around(x,z,h*.13,6,3,.971);
  for(let j=0;j<2783;j++){
    const x=rand(-93,93),z=rand(-98,88);
    if(hypot(x,z+5)>92||pathGap(x,z)>7.51)continue;
    if(j%4===1)around(x,z,1.107,5,j%3?1:3,.891);
    else place(4,x,z,rand(.211,.57),2.399*j);
  }
  for(let j=0;j<101;j++){
    const a=2.399*j;
    around(-44+cos(a)*17.71,-36+sin(a)*13.67,1.47,4,j%3?1:2);
    around(-70+cos(a)*23.74,18+sin(a)*20.19,1.271,4,3);
  }
  // Each stop has a more specific planting. Keep the glades under
  // the foxes, songbirds, seal family and skating blades completely clear.
  for(const [x,z,k,r] of [
    [-5.4,-11,2,1.39],[5.9,-9.6,3,1.26],[6.1,-15,2,1.37],[-6.1,-15,1,1.241],
    [-4,-17.7,1,1.16],[4,-17.7,2,1.13],[6.7,2,3,1.21],[-6.3,.8,2,1.39],
    [42,-32,2,1.19],[54,-32,3,1.067],[42,-36,3,1.31],[54,-36,2,1.41],
    [40,-40,2,1.23],[56,-40,3,1.21],[4.9,49,2,1.17],[12.7,47,3,1.47],
    [14,52,1,1.31],[3.6,54,2,1.371],[-23,-77,2,1.39],[-5,-79,1,1.31],
    [-19,-74,3,1.41],[-9.1,-75,3,1.49],[-21,-70,2,1.39],[-43,13,2,1.04],
    [51,16,1,1.39],[53,17,2,1.26],[44,24,1,1.31],[46,29,2,1.37]
  ])around(x,z,1.33,18,k,r);
  const cull=plots.finish();
  // Catch the pale frost only on the outer leaf whorls. The same map
  // and cutout threshold are used by both levels of the understory.
  const material=parent.getObjectByName('Evergreen skirts')?.material;
  if(material){
    const old=material.onBeforeCompile;
    material.customProgramCacheKey=()=>'frozen-evergreen';
    material.onBeforeCompile=shader=>{
      old(shader);
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float rim=smoothstep(.119,.311,diffuseColor.g);
        vec3 winter=vec3(.617,.843,1.)*(.581+1.31*diffuseColor.g);
        diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.791,1.113,1.53),winter,.767*rim);`);
    };
  }
  return cull;
}
