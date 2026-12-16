// Flood filling a lawn can still pass when the paving itself goes
// through a wall. Follow the map's centre lines and both walking verges.
import assert from 'node:assert/strict';
import {paths,plantings,palaceFloor,pathDistance} from '../estate-plan.js';

const {ceil,cos,hypot,min,PI,sin}=Math;
const margin=.75;
let metres=0,checks=0;
function check(id,x,z){
  const y=palaceFloor(x,z,1);
  if(!Number.isFinite(y))assert.fail('Blocked avenue '+id+' at '+x.toFixed(3)+', '+z.toFixed(3));
  checks++;
}
for(const [id,path]of paths.entries()){
  for(const [i,[x,z]]of path.entries()){
    // A turn also needs clearance between the two segment normals.
    for(let j=0;j<12;j++){
      const angle=j*PI/6;
      check(id,x+margin*cos(angle),z+margin*sin(angle));
    }
    if(!i)continue;
    const [a,b]=path[i-1],dx=x-a,dz=z-b,length=hypot(dx,dz);
    assert(length>0&&Number.isFinite(length));
    metres+=length;
    const n=ceil(length/.09);
    for(let j=0;j<=n;j++){
      const u=a+dx*j/n,v=b+dz*j/n;
      check(id,u,v);
      assert(pathDistance(u,v)<1e-6,'flower border index misses avenue '+id);
      check(id,u+margin*dz/length,v-margin*dx/length);
      check(id,u-margin*dz/length,v+margin*dx/length);
    }
  }
}
let nearest=Infinity;
for(const [x,,z,h]of plantings){
  nearest=min(nearest,pathDistance(x,z)-(.25+.105*h));
}
assert(nearest>=margin,'tree trunk on the path');
assert(paths.length>=20&&metres>2500);
console.log({avenues:paths.length,metres:Math.round(metres),checks,width:2*margin,treeClearance:+nearest.toFixed(3)});
