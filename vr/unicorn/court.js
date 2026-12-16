import * as T from 'three';
import {fans} from './court-fans.js?v=petals36';
import {teaHouse} from './court-tea.js?v=petals36';
import {cranes} from './court-cranes.js?v=petals36';
import {dragon} from './court-dragon.js?v=petals36';
import {river} from './court-river.js?v=petals36';
import {pagoda} from './court-pagoda.js?v=petals36';
import {rideViews,V,C,s,height,floor,clear,sites,routes,courtRide,orchard,bamboo} from './court-plan.js?v=petals36';
import {land} from './court-land.js?v=petals36';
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
export function court(parent,art){
  const root=new T.Group();root.name='Cherryblossom Court';parent.add(root);
  const dawn=C(0xf2d7d7),nightfall=C(0x504779);parent.fog=new T.FogExp2(dawn,.00981);
  const state={clock:{value:0},night:{value:0},ages:sites.map(()=>100),pulses:sites.map(()=>({value:0}))};
  const starts=sites.map(()=>-100);
  const garden=land(root,art,state);
  const activities=[pagoda(root,art,state),river(root,art,state),dragon(root,art,state),cranes(root,art,state),teaHouse(root,art,state),fans(root,art,state)];
  function tick(t,eye,camera,night=0){
    state.clock.value=t;state.night.value=night;parent.fog.color.copy(dawn).lerp(nightfall,night);
    for(let i=0;i<sites.length;i++){
      const age=state.ages[i]=t-starts[i];
      state.pulses[i].value=s(age,0,1.247)*(1-s(age,14.71,19.411));
    }
    garden(t,eye,camera);
    for(const q of activities)q.tick(t,eye,camera);
  }
  function perform(id,t){
    const i=sites.findIndex(q=>q.id===id);if(i<0)return;
    starts[i]=t;
    const [x,z]=sites[i].aim,[hz,notes]=music[i];
    return {at:V(x,Math.max(floor(x,z)??.433,.411)+1.436,z),hz,notes};
  }
  const trees=[...orchard,...bamboo].map(([x,z,h])=>[x,z,.31*h,'#84b57b']);
  function touch(ray,t){
    for(const q of activities){
      const response=q.touch?.(ray,t);
      if(response)return response;
    }
  }
  return {rideViews,
    tick,perform,touch,sites,height,floor,clear,routes,trees,ridePoints:courtRide,
    bounds:[-122,-127,122,117],colors:['#803b48','#49b4af','#ffd7b6']};
}
