import {tidepools} from './lagoon-tidepools.js?v=ripple52';
import * as T from 'three';
import {waterLight} from './reef-light.js?v=ripple52';
import {marineLife} from './reef-schools.js?v=ripple52';
import {landmarks} from './reef-hall.js?v=ripple52';
import {shoalTide,terrain} from './reef-surfaces.js?v=ripple52';
import {gardens} from './reef-flora.js?v=ripple52';
export {reefSites,reefFloor,reefClear,swimLane,circuitSeconds} from './reef-layout.js?v=pearl7';

export function reef(parent,{sand,low=false,scans}){
  const tide=shoalTide();
  tide.scans=scans;tide.low=low;
  const shelf=new T.Group();shelf.name='Pearl Lagoon';parent.add(shelf);
  terrain(shelf,sand,low,tide);
  const flora=gardens(shelf,tide,low);
  const sites=landmarks(shelf,tide,low);
  const pools=tidepools(shelf,tide,low);
  const swim=marineLife(shelf,tide,low);
  waterLight(shelf,tide,low);
  const tick=(t,eye,camera)=>{
    tide.time.value=t;
    flora(eye,camera);
    sites(eye);
    pools(eye,camera);
    swim(t,eye,camera);
  };
  tick.tide=tide;
  tick.callSchool=swim.callSchool;
  tick.ballet=swim.ballet;
  return tick;
}
