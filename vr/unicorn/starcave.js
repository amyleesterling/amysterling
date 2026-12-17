import {starflowers} from './starcave-moss.js?v=rooted57';
import {orrery,bridge,forest,falls} from './starcave-wonders.js?v=orbit53';
import {stars} from './starcave-stars.js?v=orbit53';
import {crystals} from './starcave-crystals.js?v=pearl7';
import {floor,lakes,geology} from './starcave-earth.js?v=orbit53';
export {starFloor,starClear,starSites,starChimes} from './starcave-layout.js?v=pearl7';

export function starcave(parent,options){
  const clock={value:0};
  const quartz=crystals(parent,options,clock);
  const cliffs=geology(parent,options,quartz);
  const gears=orrery(parent,options,quartz);
  const walk=bridge(parent,options,quartz);
  const caps=forest(parent,options,quartz);
  const veil=falls(parent,options,quartz,clock,cliffs.stone);
  floor(parent,options,quartz.lights);
  const leaves=starflowers(parent,options,clock,quartz);
  stars(parent,options,clock,quartz);
  lakes(parent,options,clock);
  const stones=quartz.finish();
  const tick=(t,eye,camera,phase=0)=>{
    clock.value=t;
    cliffs.update(eye);
    gears(t+phase,eye);walk(eye);caps(eye);veil(eye);
    stones(eye,camera);
    leaves(eye,camera);
  };
  tick.chime=quartz.chime;
  return tick;
}
