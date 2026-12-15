import {roadZ} from './route.js';

// Horizontal envelope of Amber's nose, hips and tail over the approach,
// invitation and idle turns. Apply globally, including neighboring zones.
// Heights below 20 cm are fine ground cover. Reserve extra width for fronds.
export function rexGlade(x,z,margin=0){
 const forward=roadZ(3)-z;
 return forward>=4.8-margin&&forward<=15.1+margin&&x>=-1.9-margin&&x<=19.65+margin;
}
