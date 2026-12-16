// Wildrose Falls. The falls and games are independent, so a visitor can
// start the wheel and watch it from the opposite bank.
import * as T from 'three';
import {cherryBark} from './sakura.js?v=petals36';
import {V,C,s,ground,floor,clear,routes,sites,cherries,firs} from './wildrose-plan.js?v=falls11';
import {shores} from './wildrose-bank.js?v=falls11';
import {arbor} from './wildrose-arbor.js?v=petals36';
import {den} from './wildrose-den.js?v=falls11';
import {mill} from './wildrose-mill.js?v=petals36';
import {crossings} from './wildrose-crossings.js?v=falls11';
import {woods} from './wildrose-woods.js?v=petals36';
import {cascades} from './wildrose-waterfalls.js?v=canter14';

export async function prepareFalls(loader,textures){
  const [fir,river,bark]=await Promise.all([
    loader.loadAsync('assets/fir.glb'),
    textures.loadAsync('../nursery/assets/river_small_rocks.webp'),
    cherryBark(textures)
  ]);
  river.colorSpace=T.SRGBColorSpace;
  return (parent,options)=>wildrose(parent,{...options,fir,river,bark});
}
const scores=[
  [523.3,[1,1.25,1.5,2,1.5,1.25]],
  [392,[1,1.5,2,2.5,1.5]],
  [494,[1,1.25,1.5,1.25,2]],
  [440,[1,1.12,1.25,1.33,1.5,1.67,1.875,2]],
  [659.3,[1,.75,1,1.25,.75]],
  [369.99,[1,1.2,1.5,1.8,2]],
  [293.66,[1,1.5,1,2,1.25,1.5,2]]
];
export function wildrose(parent,options){
  const root=new T.Group();root.name='Wildrose Falls';parent.add(root);
  const day=C(0xa4d6cf),moon=C(0x535580);
  parent.fog=new T.FogExp2(day,.0124);
  const state={clock:{value:0},night:{value:0},ages:sites.map(()=>100),pulses:sites.map(()=>({value:0}))};
  const starts=sites.map(()=>-100);
  const art={...options,river:options.river||options.grass};
  shores(root,art,state);
  const falls=cascades(root,art,state);
  const forest=woods(root,art,state);
  const bridges=crossings(root,art,state);
  const cottage=mill(root,art,state);
  const family=den(root,art,state);
  const arch=arbor(root,art,state);
  function tick(t,eye,camera,night=0){
    state.clock.value=t;state.night.value=night;parent.fog.color.copy(day).lerp(moon,night);
    for(let i=0;i<sites.length;i++){
      const age=state.ages[i]=t-starts[i];
      state.pulses[i].value=s(age,0,1.51)*(1-s(age,15,19.61));
    }
    falls(t,eye,camera);
    forest(t,eye,camera);
    bridges(t,eye);
    cottage(t,eye);
    family.tick(t,eye);
    arch(t,eye,camera);
  }
  function perform(id,t){
    const i=sites.findIndex(q=>q.id===id);
    if(i<0)return;
    starts[i]=t;
    const [x,z]=sites[i].aim,[hz,notes]=scores[i];
    return {at:V(x,floor(x,z)+1.83,z),hz,notes};
  }
  const trees=[...cherries.map(([x,z,h])=>[x,z,.48*h,'#ffadcb']),...firs.map(([x,z,h])=>[x,z,.21*h,'#45776a'])];
  return {tick,perform,touch:family.touch,floor,clear,height:ground,sites,routes,trees,bounds:[-96,-101,96,91],colors:['#304a5c','#67d9dd','#c7da9e']};
}
