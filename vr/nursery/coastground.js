import {MathUtils} from 'three';
const {sin,cos,max,abs,exp}=Math;
export function strand(x,z){
 // During a pivot the outside claw reaches z = -3.42. Keep the bank
 // level under the entire pad, including the shore mesh interpolation.
 const depth=max(0,-z-3.91-.15*sin(x));
 return -.154*depth-.53*max(0,depth-2);
}
// The shell bed and the walking strip are level. Broad ripples give way
// to a vegetated backshore, with a low pass at the head of the trail.
export function sandHeight(x,z){
 const slope=strand(x,z);
 if(slope<0)return slope;
 // A low saddle behind Cobalt Point, curving back to the beach.
 const cove=MathUtils.smoothstep(x,-52,-44)*(1-MathUtils.smoothstep(x,-10,-6));
 const shelf=z-12-13.5*cove-1.45*sin(.35*x)-1.72*cos(.19*x+1.);
 const fringe=MathUtils.smoothstep(shelf,0,8);
 const basin=1-.91*exp(-((x+3.7*sin(z*.31))**2)/23);
 const ledge=MathUtils.smoothstep(abs(x),54,69);
 const dunes=.42*sin(.47*x-.23*z)+.82*cos(.28*z-.07*x)+.15*sin(.846*z+.48*x);
 return fringe*(.29+basin*(2.4+dunes))*MathUtils.smoothstep(abs(x),6.1,10.8) + ledge*(2.45+dunes);
}
