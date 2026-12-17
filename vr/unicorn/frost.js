import * as T from 'three';
import {foxes} from './frost-foxes.js?v=rooted57';
import {rideViews,V,C,s,height,floor,clear,trees,birches,routes,sites,fjordRide} from './frost-plan.js?v=rooted57';
import {lanterns} from './frost-lanterns.js?v=rooted57';
import {lights} from './frost-lights.js?v=rooted57';
import {forest} from './frost-powder.js?v=rooted57';
import {keep} from './frost-keep.js?v=rooted57';
import {skating} from './frost-skating.js?v=rooted57';
import {seals} from './frost-seals.js?v=rooted57';
import {palace} from './frost-palace.js?v=rooted57';

// Keep direct construction for geometry tests. The live realm loads
// only the maps it also uses for its rock, water and heather surfaces.
export async function prepareFrost(loader,textures){
  const riverArt={};
  await Promise.all(['granite','veins','sprigs','current'].map(async key=>{
    const path=key==='sprigs'?'botanic':'wildreal';
    const m=await textures.loadAsync('assets/'+path+'/'+key+'.webp');
    m.wrapT=m.wrapS=T.RepeatWrapping;m.anisotropy=4;
    if(key==='granite'||key==='sprigs')m.colorSpace=T.SRGBColorSpace;
    riverArt[key]=m;
  }));
  return (parent,options)=>frost(parent,{...options,riverArt});
}

const music=[
  [440,[1,1.25,1.5,2,2.5]],
  [293.66,[1,1.5,2,2.5,3,4]],
  [493.9,[1,1.25,1.5,1.25,2,1.5]],
  [523.25,[1,.75,1,1.25]],
  [330,[1,1.2,1.5,1.8,2]],
  [587.33,[1,.75,1,1.5,2]],
  [220,[1,1.125,1.25,1.5,1.667,2,2.5,3]]
];
export function frost(parent,options){
  const root=new T.Group();root.name='Aurora Fjord';parent.add(root);
  const dawn=C(0x9ebde2),moon=C(0x394882);
  parent.fog=new T.FogExp2(dawn,.011);
  const state={clock:{value:0},night:{value:0},ages:sites.map(()=>100),pulses:sites.map(()=>({value:0}))};
  const starts=sites.map(()=>-100);
  const needles=forest(root,options,state);
  const hall=palace(root,options,state);
  const cove=seals(root,options,state);
  const ice=skating(root,options,state);
  const castle=keep(root,options,state);
  const aurora=lights(root,options,state);
  const grove=lanterns(root,options,state);
  const den=foxes(root,options);
  function tick(t,eye,camera,night=0){
    state.clock.value=t;state.night.value=night;parent.fog.color.copy(dawn).lerp(moon,night);
    for(let i=0;i<sites.length;i++){
      const age=state.ages[i]=t-starts[i];
      state.pulses[i].value=s(age,0,1.19)*(1-s(age,14.88,19.31));
    }
    needles(eye,camera);
    hall(t,eye);
    cove.tick(t,eye);
    ice.tick(t,eye);
    castle.tick(t,eye);
    aurora.tick(t,eye);
    grove.tick(t,eye);den.tick(t,eye);
  }
  function perform(id,t){
    const i=sites.findIndex(q=>q.id===id);
    if(i<0)return;
    starts[i]=t;
    const [x,z]=sites[i].aim,[hz,notes]=music[i];
    return {at:V(x,Math.max(height(x,z),.31)+1.491,z),hz,notes};
  }
  // Fit the whole seal family and the three snow pockets in the
  // landmark view, including on a narrow phone in portrait mode.
  const stops=sites.map(q=>{
    if(q.id==='skate')return {...q,pitch:.122,portraitLens:.627,lens:.814,playZoom:[1.14,1.012]};
    if(q.id==='seals')return {...q,aim:[-54.5,17.74],portraitLens:.402,lens:.721,pitch:.136};
    if(q.id==='birches')return {...q,portraitLens:.611,pitch:.031};
    return q;
  });
  const woods=[...trees,...birches].map(([x,z,h])=>[x,z,.233*h,'#75b1c3']);
  const touch=(ray,t)=>grove.touch(ray,t)||aurora.touch(ray,t)||castle.touch(ray,t)||ice.touch(ray,t)||cove.touch(ray,t)||den.touch(ray,t);
  return {ridePoints:fjordRide,
    rideViews,activities:{skate:ice.gamePlay,birches:den.gamePlay,fort:castle.gamePlay,seals:cove.gamePlay},
    tick,perform,touch,note:aurora.pluck,sites:stops,height,floor,clear,routes,trees:woods,bounds:[-109,-114,109,104],colors:['#27346e','#59bfdc','#c7f0ff']};
}
