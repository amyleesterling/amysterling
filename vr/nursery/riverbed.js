import {roadFloor} from './road.js?v=coast2';
import {line,shoreBed} from './basin.js?v=coast2';
import {smooth} from '../cretaceous/field.js';
const {sin,cos,abs}=Math;
export const bank=z=>16.7+1.55*sin(.137*z)+.44*sin(.63*z);
export const waterline=line;
export function floor(x,z){
 const d=x-bank(z),edge=Math.max(-x-6,d-16,0);
 const rise=smooth(abs(x),2,14);
 const earth=.002*sin(2*x+.76*z)+rise*(.13+.12*cos(.6*z+.9*x))*smooth(d,-4,-2)
  -.95*smooth(d,-1,2)*(1-smooth(d,10,15))
  +edge*.25*(1+.52*cos(x*.36+z*.29))+.38*sin(z*.87)*smooth(edge,0,6);
 // A shelf of wet gravel on the near shore. Sample the same surface
 // for the terrain and the walking actors.
 const shelf=waterline-.018-.057*d+.004*cos(2*z+x);
 return roadFloor(x,z,shoreBed(x,z,earth+(shelf-earth)*smooth(d,-2.7,-.78)*(1-smooth(d,.42,1.97))));
}
