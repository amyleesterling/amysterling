// Measure accessible land in square metres and verify that each destination
// is reachable on foot from the castle. Use the runtime collision function.
import {palaceFloor,sites,promenade,nextSite,arches,walkGarden,lakes,plantings,atSite,bridgeAt} from '../estate-plan.js';
import assert from 'node:assert/strict';

const unit=.25,cols=328/unit,rows=323/unit;
const map=new Uint8Array(cols*rows),height=new Float32Array(map.length);
const index=(x,z)=>Math.floor((x+164)/unit)+Math.floor((z+358)/unit)*cols;
let total=0;
for(let k=0;k<map.length;k++){
  const x=-164+((k%cols)+.5)*unit,z=-358+(Math.floor(k/cols)+.5)*unit;
  if(z>=-36.61)continue;
  const y=palaceFloor(x,z,1);
  if(y===null)continue;
  assert(Number.isFinite(y));
  map[k]=1;height[k]=y;total++;
}
const q=new Int32Array(map.length);
const seed=index(0,-37.28);
assert.equal(map[seed],1);map[seed]=2;
let count=1;q[0]=seed;
for(let i=0;i<count;i++){
  const k=q[i];
  for(const n of [k-1,k+1,k+cols,k-cols]){
    if(map[n]!==1||Math.abs(height[n]-height[k])>.22)continue;
    map[n]=2;q[count++]=n;
  }
}
const connected=count*unit*unit,all=total*unit*unit;
// Measured at 1 cm on the original 67569f5 court, excluding the dock and hall.
const original=559.1573;
console.log({original,connected,all,multiple:+(connected/original).toFixed(2),
             sites:sites.length,trees:plantings.length});
assert(connected>=100*original);
assert(connected/all>.997,'isolated ground');
assert.deepEqual([...promenade].sort((a,b)=>a-b),sites.map((_,i)=>i));
for(const [n,i] of promenade.entries())assert.equal(nextSite(i),promenade[(n+1)%sites.length]);
assert.equal(walkGarden(103,-173),null,'peacock family');
for(const [i,{entry:[x,z],title}] of sites.entries()){
  assert.equal(map[index(x,z)],2,title+' is unreachable');
  assert.equal(atSite(x,z),i);
}
for(const [x,z] of arches)assert.equal(map[index(x,z)],2,'arch cut off');
for(const [x,z] of lakes)assert.equal(walkGarden(x+7,z),null,'deep water');
assert(bridgeAt(-87,-165));assert.equal(map[index(-87,-165)],2,'lake crossing');
assert(bridgeAt(86,-245));assert.equal(map[index(86,-245)],2,'lantern pier');
assert.equal(map[index(-84,-249)],2,'no route to maze centre');
assert.equal(palaceFloor(0,-18,0),null);
assert.equal(palaceFloor(0,-18,1),0);
for(const [x,,z] of plantings)assert.equal(walkGarden(x,z),null,'tree collision');
console.log('All entry points, the footbridge, lantern pier and the heart of the maze are connected.');
