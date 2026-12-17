import {oak} from './wildreal-den.js?v=falls48';
// The four-paw contact solve uses the same level glade as the roots.
import * as T from 'three';
import {detailRange} from './fur-light.js?v=brook46';
import {fox} from './foxglove-family.js?v=brook46';

export function den(parent,art,state){
  const group=new T.Group();group.name='Foxglove Hollow';group.position.set(-46.7,2.73,33);
  group.rotation.y=Math.atan2(2.7,-8);parent.add(group);
  oak(group,art,state);
  const family=[0,1,2].map(i=>fox(group,i,art));
  let visit=-100,call=-100;
  function tick(t,eye){
    group.visible=(eye.x+46.7)**2+(eye.z-33)**2<(art.low?17:28)**2;
    if(!group.visible)return;
    const far=group.position.distanceToSquared(eye)>12.5**2;
    detailRange(art.fauna.vixen.geometry,far);
    detailRange(art.fauna.foxkit.geometry,far);
    group.updateWorldMatrix(true,false);
    const start=t-state.ages[4];
    if(start>call+.01){
      call=start;
      if(start-visit>=21)visit=start;
      else for(const actor of family)actor.touch(start);
    }
    for(const actor of family)actor.animate(t,t-visit);
  }
  function touch(ray,t){
    if(!group.visible)return;
    for(const [index,actor] of family.entries()){
      if(ray.ray.origin.distanceTo(actor.center)>13||Math.min(ray.ray.distanceSqToPoint(actor.center),ray.ray.distanceSqToPoint(actor.snout))>.574**2)continue;
      actor.touch(t);
      return {at:actor.center.clone(),hz:494+index*83,notes:[1,1.25],text:'Look at those ears! A little fox is listening.'};
    }
  }
  return {tick,touch};
}
