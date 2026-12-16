import {vista} from './ribbon-vista.js?v=silk8';
import {springs,festival} from './ribbon-mist.js?v=charm40';
import {turbine,kites} from './ribbon-wind.js?v=charm40';
import {carousel,roseCourt} from './ribbon-pavilions.js?v=charm40';
import {meadows} from './ribbon-garden.js?v=forest45';
import {grasslands} from './ribbon-earth.js?v=charm40';
import {promenades} from './ribbon-bridges.js?v=charm40';
import {clouds} from './ribbon-clouds.js?v=silk8';
import {s,islesSites} from './ribbon-layout.js?v=silk8';
export {islesFloor,islesClear,islesSites,islesFlight} from './ribbon-layout.js?v=silk8';

export function ribbon(parent,options){
  const starts=islesSites.map(()=>-100);
  const state={clock:{value:0},night:{value:0},pulses:starts.map(()=>({value:0})),progress:starts.map(()=>0)};
  const land=grasslands(parent,options,state);
  promenades(parent,options,state);
  const fields=meadows(parent,options,state);
  const features=[turbine,kites,carousel,roseCourt,springs,festival].map(make=>make(parent,options,state));
  const skyline=[
    ['Sunbeam Mill',-49,-36,48,82,.32],['Kite Festival',61,-35,46,71,.18],
    ['Carousel Court',0,49,48,87,.34],['Rose Pavilion',53,17,53,87,.35]
  ].map(([name,x,z,near,far,step])=>vista(parent,parent.getObjectByName(name),x,z,options.low?near:far,step));
  const drift=clouds(parent,options,state);
  const tick=(t,eye,camera,night=0)=>{
    state.clock.value=t;state.night.value=night;
    for(let i=0;i<starts.length;i++){
      const age=t-starts[i];
      state.pulses[i].value=s(age,0,1.61)*(1-s(age,19.71,24));
      state.progress[i]=s(age,0,24);
    }
    land(eye);fields(eye,camera);
    drift(t,eye);
    for(const feature of features)feature(t,eye);
    for(const draw of skyline)draw(eye);
  };
  tick.play=(id,t=state.clock.value)=>{
    const i=islesSites.findIndex(site=>site.id===id);
    if(i>=0)starts[i]=t;
  };
  return tick;
}
