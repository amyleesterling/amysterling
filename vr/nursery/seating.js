// Standalone displays supply their own lens and orientation. These helpers
// frame the same world geometry for the desktop and phone cameras.
import {MathUtils} from 'three';
import {bearing,eyeLine,jeepRange} from './route.js?v=tidal1';
export const seatHeight=1.93;
export const cabinOffset=stop=>stop===9?-.752:-.37;
export function lookHeight({key,adult}){
 return key==='quetzal'?1.68:key==='micro'?2.84:key==='sino'?.32:key==='psitta'?.64:key==='maia'?1.55:key==='brachio'?5.03:key==='spino'?1.55:adult[0]*.43;
}
export function fieldOfView(key,aspect,seated){
 if(key==='micro'&&!seated)return Math.min(116,Math.max(52,Math.atan(.82/aspect)*360/Math.PI));
 const base=seated?(key==='brachio'?67:key==='maia'?53:49):52;
 return Math.min(93,Math.max(base,2*Math.atan(.49/aspect)*180/Math.PI));
}
export function seatYaw(stop,aspect,headset=false,distance=0){
 if(stop===17)return -Math.atan2(1.52-eyeLine(stop),5.54);
 const portrait=headset?0:1-MathUtils.smoothstep(aspect,.54,1.46);
 const sail=headset?0:1-MathUtils.smoothstep(aspect,1.05,1.64);
 const offset=stop===2 ? .24 : stop===3 ? .15 :
   stop===11 ? .224*portrait : stop===15 ? .036*sail : 0;
 const a=bearing(stop);
 return offset-(distance?Math.atan2(Math.sin(a)*distance-eyeLine(stop),Math.cos(a)*distance):a);
}
export function roadLens(id,{key,distance},aspect){
 if(id===17){
   const wide=matchMedia('(prefers-reduced-motion: reduce)').matches;
   return Math.min(wide?148:111,Math.max(47,Math.atan((wide?1.53:.72)/aspect)*360/Math.PI));
 }
 const radians=fieldOfView(key,aspect,true)*Math.PI/360;
 const lens=(distance/jeepRange(id,distance))**.82;
 const span=Math.tan(radians)*lens;
 // In portrait, preserve the swimmer's full turn across the channel.
 return Math.atan(key==='spino'?Math.max(span,.586/aspect):span)*360/Math.PI;
}
