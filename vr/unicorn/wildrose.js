import {riverArt} from './wildreal-surfaces.js?v=falls48';
import {menagerie,distanceSets} from './fur-light.js?v=cove50';
import {arboretum} from './living-forest.js?v=forest45';
import {bower} from './wildrose-bower.js?v=rooted57';
import {valley} from './wildrose-valley.js?v=rooted57';
import {flightSchool} from './wildrose-kingfishers.js?v=cove50';
import {rainwing} from './wildrose-veil.js?v=forest45';
import {scales,table,tableAngle} from './wildrose-scales.js?v=forest45';
import {wreath,baskets} from './wildrose-wreath.js?v=forest45';
// Wildrose Falls. The falls and games are independent, so a visitor can
// start the wheel and watch it from the opposite bank.
import * as T from 'three';
import {cherryBark} from './sakura.js?v=rooted57';
import {V,C,s,ground,floor,clear,routes,sites,cherries,firs} from './wildrose-plan.js?v=falls11';
import {shores} from './wildrose-bank.js?v=falls48';
import {arbor} from './wildrose-arbor.js?v=rooted57';
import {den} from './wildrose-den.js?v=cove50';
import {mill} from './wildrose-mill.js?v=rooted57';
import {crossings} from './wildrose-crossings.js?v=falls48';
import {woods} from './wildrose-woods.js?v=rooted57';
import {cascades} from './wildrose-waterfalls.js?v=falls48';

export async function prepareFalls(loader,textures){
  const [fir,river,bark,scans,fauna,lod]=await Promise.all([
    arboretum(textures),
    textures.loadAsync('../nursery/assets/river_small_rocks.webp'),
    cherryBark(textures),riverArt(textures),
    menagerie(loader,'brook','skipper','vixen','foxkit'),
    new T.FileLoader().setResponseType('arraybuffer').loadAsync('assets/roost-distance.bin?v=e831d463').catch(()=>null)
  ]);
  distanceSets(fauna,lod);
  river.colorSpace=T.SRGBColorSpace;
  return (parent,options)=>wildrose(parent,{...options,fir,river,bark,fauna,riverArt:scans});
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
  const day=C(0x91a8ca),moon=C(0x535580);
  parent.fog=new T.FogExp2(day,.0089);
  const state={clock:{value:0},night:{value:0},ages:sites.map(()=>100),pulses:sites.map(()=>({value:0}))};
  const starts=sites.map(()=>-100);
  const art={...options,river:options.river||options.grass};
  shores(root,art,state);
  const falls=cascades(root,art,state);
  const spring=valley(root,art,state);
  const forest=woods(root,art,state);
  const bridges=crossings(root,art,state);
  const cottage=mill(root,art,state);
  const family=den(root,art,state);
  const arch=arbor(root,art,state);
  const refuge=bower(root,art,state);
  const games={
    rapids:flightSchool(root,art,state,perform),
    veil:rainwing(root,art,state,perform),
    mill:scales(root,art,state,perform),
    arbor:wreath(root,art,state,perform)
  };
  const activities=Object.fromEntries(Object.entries(games).map(([id,q])=>[id,q.gamePlay]));
  const scenes=Object.values(games);
  const views={
    den:{aim:[-46.7,33],pitch:.106,lens:1.327,portraitLens:.721},
    rapids:{aim:[-12.59,18],pitch:.161,lens:.691,portraitLens:.466},
    veil:{pitch:.011,lens:.757,portraitLens:.467},
    mill:{aim:[38.013,21.168],pitch:.004,lens:.704,portraitLens:.457},
    arbor:{aim:[35.741,-30.286],lens:.831,portraitLens:.713,pitch:.103}
  };
  const stops=sites.map(q=>views[q.id]?{...q,...views[q.id]}:q);
  function tick(t,eye,camera,night=0){
    state.clock.value=t;state.night.value=night;parent.fog.color.copy(day).lerp(moon,night);
    for(let i=0;i<sites.length;i++){
      const age=state.ages[i]=t-starts[i];
      state.pulses[i].value=s(age,0,1.51)*(1-s(age,15,19.61));
    }
    falls(t,eye,camera);
    forest(t,eye,camera);
    spring(t,eye,camera);
    bridges(t,eye);
    cottage(t,eye);
    family.tick(t,eye);
    arch(t,eye,camera);
    refuge(t,eye,camera);
    for(const m of scenes)m.tick(t,eye,camera);
  }
  function perform(id,t){
    const i=sites.findIndex(q=>q.id===id);
    if(i<0)return;
    starts[i]=t;
    const [x,z]=sites[i].aim,[hz,notes]=scores[i];
    return {at:V(x,floor(x,z)+1.83,z),hz,notes};
  }
  const trees=[...cherries.map(([x,z,h])=>[x,z,.48*h,'#ffadcb']),...firs.map(([x,z,h])=>[x,z,.21*h,'#45776a'])];
  function touch(ray,t){
    const fox=family.touch(ray,t);
    if(fox)return fox;
    for(const m of scenes){
      const event=m.touch(ray,t);if(event)return {...event,game:true};
    }
  }
  // Keep the table, baskets and rock garden outside the walking
  // capsule. The perched birds stay on the river side of the rails.
  function open(x,z,r=.41){
    if(!clear(x,z,r))return false;
    const u=x-table.x,v=z-table.z;
    if(Math.abs(u*Math.cos(tableAngle)-v*Math.sin(tableAngle))<2.382+r&&
       Math.abs(u*Math.sin(tableAngle)+v*Math.cos(tableAngle))<.873+r)return false;
    if(z<-67.337+r&&z>-73-r&&Math.abs(x+13.17)<8.341+r)return false;
    for(const p of baskets)if(Math.hypot(x-p.x,z-p.z)<r+.289)return false;
    return true;
  }
  return {tick,perform,touch,activities,floor,clear:open,height:ground,sites:stops,routes,trees,bounds:[-96,-101,96,91],colors:['#304a5c','#67d9dd','#c7da9e']};
}
