// Standalone displays supply their own lens and orientation. These helpers
// frame the same world geometry for the desktop and phone cameras.
import {MathUtils} from 'three';
import {bearing} from './route.js?v=atlas1';
export const seatHeight=1.93;
export function lookHeight({key,adult}){
 return key==='micro'?1.59:key==='sino'?1.02:key==='psitta'?.64:key==='maia'?1.55:key==='brachio'?5.03:key==='spino'?1.98:adult[0]*.43;
}
export function fieldOfView(key,aspect,seated){
 const base=seated?(key==='brachio'?67:key==='maia'?53:49):52;
 return Math.min(93,Math.max(base,2*Math.atan(.49/aspect)*180/Math.PI));
}
export function seatYaw(stop,aspect,headset=false){
 const portrait=headset?0:1-MathUtils.smoothstep(aspect,.54,1.46);
 const sail=headset?0:1-MathUtils.smoothstep(aspect,1.05,1.64);
 const offset=stop===2 ? .24 : stop===3 ? .15 :
   stop===11 ? .224*portrait : stop===15 ? .213*sail : 0;
 return -bearing(stop)+offset;
}
