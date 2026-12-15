// Run from the browser console on /vr/nursery/ with await import('./check_jumps.js?v=browse1').
// Sample the actual GLB skeletons against the measured log and rock surfaces.
import {Vector3} from 'three';
import {build} from './families.js?v=browse1';
import {cycles,flights} from './leap.js';

const scene=await build(3);
scene.coast(false);
scene.arrive(0);
const p=new Vector3();
function check(name,cycle,{start,air}){
 const g=scene.root.getObjectByName(name);
 const pelvis=g.getObjectByName('Pelvis');
 const toes=['HindLToes','HindRToes'].map(n=>g.getObjectByName(n));
 const heights=[];
 let contact,slip=0,error=0;
 const frames=Math.round(air*200),pre=105;
 for(let k=-pre;k<=frames+42;k++){
   const t=cycle*start+k/200;
   scene.tick(t,.005,t);
   scene.root.updateMatrixWorld(true);
   heights.push(pelvis.getWorldPosition(p).y);
   if(k===-pre||k===frames)contact=toes.map(b=>b.getWorldPosition(new Vector3()));
   if(k<=0||k>=frames)toes.forEach((b,i)=>{
     slip=Math.max(slip,b.getWorldPosition(p).distanceTo(contact[i]));
   });
 }
 const squat=heights[0]-Math.min(...heights.slice(0,pre));
 const h=heights[pre],dy=heights[pre+frames]-h;
 for(let k=0;k<=frames;k++){
   const t=k/200;
   const expected=h+dy*t/air+4.905*t*(air-t);
   error=Math.max(error,Math.abs(heights[pre+k]-expected));
 }
 if(!(slip<.002&&error<.002&&squat>.085&&squat<.125))throw Error(JSON.stringify({name,start,slip,error,squat}));
 return {name,start,slip,error,squat};
}
console.table(['Cinnamon','Pepper'].flatMap((name,i)=>flights.map(f=>check(name,cycles[i],f))));
