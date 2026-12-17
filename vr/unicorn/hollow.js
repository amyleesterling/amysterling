import {pollenMaps} from './hollow-pollen.js?v=pomelo49';
// Honeybee Hollow. Each small performance has an independent local clock
// so continuing along a trail won't stop the show at the previous garden.
import * as T from 'three';
import {V,C,s,ground,floor,clear,ridePan,paths,sites,trees} from './hollow-plan.js?v=honey43';
import {field} from './hollow-field.js?v=rooted57';
import {bees} from './hollow-bees.js?v=forest45';
import {drift} from './hollow-drift.js?v=pomelo49';
import {pond} from './hollow-pond.js?v=pomelo49';
import {chimes} from './hollow-chimes.js?v=pomelo49';
import {tea} from './hollow-tea.js?v=pomelo49';
import {hive} from './hollow-hive.js?v=rooted57';

import {lanternStudio} from './lantern-studio.js?v=forest45';
import {pollen} from './sunny-flight.js?v=forest45';
import {flowerBand} from './bluebell-band.js?v=ripple52';

const tunes=[
  [493.9,[1,1.25,1.5,1.25,1,1.25,1.5,2]],
  [329.6,[1,1.5,2,2.5,3]],
  [330,[1,1.121,1.258,1.497,1.679,1.997,2.242]],
  [523.3,[1,1.25,1,1.5,2]],
  [392,[1,1.2,1.5,1.8,2]],
  [440,[1,1.25,1.5,2,1.5,2]],
  [587.3,[2,1.875,1.5,1.25,1,1.5,2]]
];
export async function prepareHollow(loader,textures){
  const riverArt=await pollenMaps(textures);
  return (parent,options)=>hollow(parent,{...options,riverArt});
}
export function hollow(parent,options){
  options={...options};
  const root=new T.Group();root.name='Honeybee Hollow';parent.add(root);
  const day=C(0xffe3a6),moon=C(0x6d77a7);
  parent.fog=new T.FogExp2(day,.0104);
  const state={
    clock:{value:0},night:{value:0},
    pulses:sites.map(()=>({value:0})),ages:sites.map(()=>100)
  };
  const starts=sites.map(()=>-100);
  const flowers=field(root,options,state),workers=bees(root,options,state);
  const studio=lanternStudio(root,options,state,()=>perform('hive',state.clock.value));
  const lanterns=hive(root,options,state);
  const teapot=tea(root,options,state);
  const garden=chimes(root,options,state);
  const games={bells:flowerBand(root,options,garden),picnic:teapot,sunflowers:pollen(root,options,garden),hive:studio};
  const activities=Object.fromEntries(Object.entries(games).map(([k,v])=>[k,v.gamePlay]));
  const toys=Object.values(games);
  const dandelions=drift(root,options,state),water=pond(root,options,state);
  function tick(t,eye,camera,night=0){
    state.clock.value=t;state.night.value=night;
    parent.fog.color.copy(day).lerp(moon,night);
    for(let i=0;i<sites.length;i++){
      const age=state.ages[i]=t-starts[i];
      state.pulses[i].value=s(age,0,1.13)*(1-s(age,14,18));
    }
    flowers(eye,camera);workers.tick(t,eye);
    lanterns(eye);
    garden.tick(t,eye);
    for(const toy of toys)toy.tick(t,eye);
    dandelions(t,eye);water(t,eye);
  }
  function perform(id,t){
    const i=sites.findIndex(q=>q.id===id);
    if(i<0)return;
    starts[i]=t;
    const [x,z]=sites[i].aim,[hz,notes]=tunes[i];
    return {at:V(x,floor(x,z)+1.58,z),hz,notes};
  }
  function touch(ray,t){
    for(const toy of toys){
      const action=toy.touch(ray,t);
      if(action)return {...action,game:true};
    }
    return garden.touch(ray,t)||workers.touch(ray,t);
  }
  return {tick,perform,touch,note:garden.note,activities,sites,floor,clear,ridePan,height:ground,bounds:[-96,-101,96,91],
    colors:['#774327','#ffcb64','#f5f5b6'],routes:paths,trees:trees.map(([x,z,h])=>[x,z,h*.49,'#7ea745'])};
}
