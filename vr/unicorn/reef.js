import {tidepools} from './lagoon-tidepools.js?v=nacre42';
import * as T from 'three';
import {waterLight} from './reef-light.js?v=pearl7';
import {marineLife} from './reef-schools.js?v=nacre42';
import {landmarks} from './reef-hall.js?v=pearl7';
import {shoalTide,terrain} from './reef-surfaces.js?v=pearl7';
import {gardens} from './reef-flora.js?v=pearl7';
export {reefSites,reefFloor,reefClear,swimLane,circuitSeconds} from './reef-layout.js?v=pearl7';

export function reef(parent,{sand,low=false}){
  const tide=shoalTide();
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
  tick.callSchool=swim.callSchool;
  tick.ballet=swim.ballet;
  return tick;
}
