import assert from 'node:assert/strict';
import {gardenFlight,wingStop,calls,wingspan} from '../butterfly-route.js';
import {sites,plantings,wayposts,gardenHeight,gardenSurface,walkGarden} from '../estate-plan.js';

const {max,min,hypot,abs,PI}=Math;
let speed=0,path=0,angular=0,samples=0,clearance=200,treeAt=0,nearest=100;
const fps=40;
for(const aspect of [9/20,1,16/9]){
  let last=gardenFlight(0,aspect);
  for(let i=1;i<=wingspan*fps;i++){
    const t=i/fps,f=gardenFlight(t,aspect),{x,y,z,yaw,pitch,fov}=f;
    const d=hypot(x-last.x,y-last.y,z-last.z);
    if(aspect===1)path+=d;
    speed=max(speed,d*fps);
    angular=max(angular,hypot(yaw-last.yaw,pitch-last.pitch)*fps*180/PI);
    assert(fov>50&&fov<85&&abs(pitch)<PI/3,'lens at '+t);
    assert(y>gardenSurface(x,z)+1.52,'terrain at '+t);
    for(const [a,b,c,h,,kind] of plantings){
      const above=y-b-h;
      const side=hypot(x-a,z-c)-h*(kind==='cherry'?.72:.23);
      if(max(above,side)<clearance){clearance=max(above,side);treeAt=t}
    }
    for(const [a,c,r,height] of [[0,-162,10.5,17.6],[0,-238,6.55,12.4],[-86,-249,3,5],[0,-51,3.4,6.4],[103,-173,3.54,3.2]]){
      nearest=min(nearest,max(y-height,hypot(x-a,z-c)-r));
    }
    for(const [a,c] of wayposts){
      if(abs(x-a)<6&&abs(z-c)<6)nearest=min(nearest,max(y-gardenHeight(a,c)-2.92,hypot(x-a,z-c)-1.39));
    }
    if(abs(x+87)<2&&abs(z+165)<21)assert(y>2.7);
    last=f;samples++;
  }
  const first=gardenFlight(0,aspect);
  assert(hypot(first.x-last.x,first.y-last.y,first.z-last.z)<1e-4);
  assert(hypot(first.dx-last.dx,first.dy-last.dy,first.dz-last.dz)<1e-4);
}
console.log({samples,path,speed,angular,clearance,treeAt,nearest});
assert(angular<30&&speed<15);
assert(clearance>.65&&nearest>.5);
assert.equal(new Set(calls.map(c=>c.site)).size,sites.length);
for(const [i,c] of calls.entries()){
  const f=gardenFlight(c.arrive,1),site=sites[c.site];
  assert.equal(wingStop(c.arrive),i);
  assert(hypot(f.x-site.x,f.z-site.z)<30,site.title);
  if(c.site)assert.notEqual(walkGarden(...site.entry),null);
}
