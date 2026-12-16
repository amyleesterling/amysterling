import * as T from 'three';
import {sward,seed} from '../nursery/sward.js?v=zoo1';

const TAU=Math.PI*2;

// Share the moving grass from Little Giants. Leave the landing strips
// clear so the silhouettes of the hooves read against the paths.
export function softGrass(root,patches,low){
  const clock={value:0},r=seed(2311),places=[];
  for(const [x,y,z,h] of patches){
    if(h<.112||low&&r()<.26)continue;
    const width=h*(.91+r()*.93);
    places.push([x,y-.021,z,[width,h*(.56+.29*r()),width],r()*TAU,r()>.41?0x8eb841:0x709939]);
  }
  sward(clock)(root,places);
  return t=>{clock.value=t};
}
