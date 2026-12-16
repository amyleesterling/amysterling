import {pullouts,roadZ} from './route.js?v=tidal1';

// Clear a common sightline across the two actual family stages. No extra
// background animals are spawned across a habitat boundary.
const glades=pullouts.filter(group=>group.length>1).map(([a,b])=>({
  start:roadZ(a)+1,end:roadZ(b)-12,depth:a===11?18:a===9?8:13
}));
export function meadowView(x,z,margin=0){
 return x>=-2-margin&&glades.some(g=>x<=g.depth+margin&&z<=g.start+margin&&z>=g.end-margin);
}
