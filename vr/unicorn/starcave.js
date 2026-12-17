import {starflowers} from './starcave-moss.js?v=rose62';
import {orrery,bridge,forest,falls} from './starcave-wonders.js?v=harp59';
import {stars} from './starcave-stars.js?v=harp59';
import {crystals} from './starcave-crystals.js?v=harp59';
import {floor,lakes,geology} from './starcave-earth.js?v=harp59';
export {starFloor,starClear,starSites,starChimes} from './starcave-layout.js?v=harp59';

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
