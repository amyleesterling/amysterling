import {gardenMaps} from './botanic-ground.js?v=pomelo49';
import {dressStone} from './court-stone.js?v=rooted57';
import {company,seats} from './court-company.js?v=rooted57';
import {banks} from './court-flowers.js?v=rooted57';
import {rally} from './court-rally.js?v=rooted57';
import {riddles} from './court-lanterns.js?v=rooted57';
import {studio,brushes} from './court-atelier.js?v=rooted57';
import {redPanda,stools} from './court-perches.js?v=rooted57';
import * as T from 'three';
import {fans} from './court-fans.js?v=rooted57';
import {teaHouse} from './court-tea.js?v=rooted57';
import {cranes} from './court-cranes.js?v=rooted57';
import {dragon} from './court-dragon.js?v=rooted57';
import {river} from './court-river.js?v=rooted57';
import {pagoda} from './court-pagoda.js?v=rooted57';
import {rideViews,V,C,s,height,floor,clear,sites,routes,courtRide,orchard,bamboo} from './court-plan.js?v=rooted57';
import {land} from './court-land.js?v=rooted57';
export {courtRide};

const music=[
  [493.88,[1,1.25,1.5,2]],
  [220,[1,.75,1,1.5,2]],
  [293.66,[1,1.5,2,2.237,2.5]],
  [440,[1,1.125,1.25,1.5,2]],
  [554.37,[1,1.5,1.25,1.5,2]],
  [392,[1,1.125,1.25,1.125,1.5]],
  [329.63,[1,1.25,1.5,1.667,2]]
];
export async function prepareCourt(loader,textures){
  const riverArt=await gardenMaps(textures,true);
  return (parent,options)=>court(parent,{...options,riverArt});
}
export function court(parent,art){
  art={...art};
  const root=new T.Group();root.name='Cherryblossom Court';parent.add(root);
  const dawn=C(0xf2d7d7),nightfall=C(0x504779);parent.fog=new T.FogExp2(dawn,.00981);
  const state={clock:{value:0},night:{value:0},ages:sites.map(()=>100),pulses:sites.map(()=>({value:0}))};
  const starts=sites.map(()=>-100);
  const garden=land(root,art,state);
  const serpent=dragon(root,art,state),concertina=fans(root,art,state);
  const activities=[
    pagoda(root,art,state),river(root,art,state),serpent,cranes(root,art,state),
    teaHouse(root,art,state),concertina,company(root,art,state)
  ];
  for(const o of root.children)if(o.name!=='Moon Gate Bridge')dressStone(o,art);
  const games={
    pagoda:redPanda(root,art,perform),
    dragon:rally(root,art,serpent.cue,perform),
    moon:riddles(root,art,perform),
    fans:studio(root,art,concertina.artist,perform)
  };
  const choices=Object.fromEntries(Object.entries(games).map(([id,q])=>[id,q.gamePlay]));
  const toys=Object.values(games);
  const views={
    tea:{lens:.643,portraitLens:.455},
    dragon:{pitch:-.049,lens:.74,portraitLens:.501},
    moon:{pitch:-.218,lens:.698,portraitLens:.557},
    fans:{pitch:-.087,lens:.776,portraitLens:.591},
    pagoda:{aim:[50.371,-26.553],pitch:-.193,lens:.713,portraitLens:.591}
  };
  const stops=sites.map(q=>views[q.id]?{...q,...views[q.id]}:q);
  function tick(t,eye,camera,night=0){
    state.clock.value=t;state.night.value=night;parent.fog.color.copy(dawn).lerp(nightfall,night);
    for(let i=0;i<sites.length;i++){
      const age=state.ages[i]=t-starts[i];
      state.pulses[i].value=s(age,0,1.247)*(1-s(age,14.71,19.411));
    }
    garden(t,eye,camera);
    for(const q of toys)q.tick(t,eye,camera);
    for(const q of activities)q.tick(t,eye,camera);
  }
  function perform(id,t){
    const i=sites.findIndex(q=>q.id===id);if(i<0)return;
    starts[i]=t;
    const [x,z]=sites[i].aim,[hz,notes]=music[i];
    return {at:V(x,Math.max(floor(x,z)??.433,.411)+1.436,z),hz,notes};
  }
  const trees=[...orchard,...banks,...bamboo].map(([x,z,h])=>[x,z,.31*h,'#84b57b']);
  function open(x,z,r=.38){
    if(!clear(x,z,r))return false;
    for(const [tx,tz] of banks)if(Math.hypot(x-tx,z-tz)<.71+r)return false;
    for(const [tx,tz,d] of seats)if(Math.hypot(x-tx,z-tz)<d+r)return false;
    for(const p of brushes)if(Math.hypot(x-p.x,z-p.z)<.51+r)return false;
    for(const p of stools)if(Math.hypot(x-p.x,z-p.z)<.677+r)return false;
    return true;
  }
  function touch(ray,t){
    for(const q of toys){
      const response=q.touch(ray,t);
      if(response)return {...response,game:true};
    }
    for(const q of activities){
      const response=q.touch?.(ray,t);
      if(response)return response;
    }
  }
  return {rideViews,
    tick,perform,touch,sites:stops,height,floor,clear:open,routes,activities:choices,trees,ridePoints:courtRide,
    bounds:[-122,-127,122,117],colors:['#803b48','#49b4af','#ffd7b6']};
}
