// Walk the actual garden with a narrow phone and a wide screen. Exercise
// the shared deep links, directional movement, plant guide and cleanup.
import * as T from 'three';
import {load} from './families.js?v=herd1';
import {excursion} from './outings.js?v=horizon1';
import {fieldNote} from './fieldnotes.js?v=herb1';
import {lake} from './garden-water.js?v=horizon1';
import {economical} from './landscape.js?v=horizon1';

const check=(ok,why)=>{if(!ok)throw Error(why)};
const trip=await excursion('garden',load,'tree-ferns');
if(trip.paused)trip.pause();
const opts={renderer:{shadowMap:{}},car:new T.Group(),aspect:.457,xr:false};
const scene=trip.scene,fly=scene.getObjectByName('Dragonfly');
const camera=new T.PerspectiveCamera(50,opts.aspect,.02,400);
const sounds=new Set();
const guide=new Set(),last=new T.Vector3(),lastFly=last.clone(),ndc=last.clone();
let maxX=0,maxY=0,maxPace=0,minRange=Infinity,faces=0;
scene.traverse(m=>{
 if(m.isMesh){
   const count=(m.geometry.index||m.geometry.attributes.position).count;
   faces+=count/3*(m.isInstancedMesh?m.count:1);
   check(m.geometry.attributes.position.array.every(Number.isFinite),'Invalid vertex '+m.name);
 }
});
check(faces<(economical?430000:690000),'Garden too dense '+faces);
for(let j=0;j<=1230;j++){
 const first=trip.update(.05,opts);
 const {position,id,yaw,pitch,fov,title,voices}=trip.data;
 for(const v of voices)sounds.add(v.pond);
 check(!opts.car.visible,'Jeep on footpath');
 if(first){
   const page=fieldNote(id);
   check(id===trip.chapter&&page.plant&&page.title===title,'Missing plant '+id);
   check(page.caption&&page.scan.split('?')[0].endsWith('.svg')&&page.link.startsWith('https://doi.org/10.'),'Incomplete plant '+id);
   guide.add(id);
 }
 camera.position.copy(position);camera.rotation.set(pitch,yaw,0,'YXZ');
 camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 check(fly.visible,'Missing guide');
 ndc.copy(fly.position).project(camera);
 maxX=Math.max(maxX,Math.abs(ndc.x));
 maxY=Math.max(maxY,Math.abs(ndc.y));
 minRange=Math.min(minRange,fly.position.distanceTo(position));
 check(ndc.z>0&&ndc.z<1&&Math.abs(ndc.x)<.98&&Math.abs(ndc.y)<.98,'Off-screen guide at '+j/20+' '+ndc.toArray());
 if(j){
   maxPace=Math.max(maxPace,last.distanceTo(position)*20);
   check(last.z>=position.z&&last.distanceTo(position)<.097,'Invalid walk at '+j/20);
   check(lastFly.distanceTo(fly.position)<.29,'Flight jump at '+j/20);
 }
 last.copy(position);lastFly.copy(fly.position);
}
for(const type of ['leaf','board','drop','peeper'])check(sounds.has(type),'Missing sound '+type);
check(guide.size===6&&trip.over&&trip.last,'Missing specimen');
check(minRange>1&&lastFly.y>lake&&lastFly.y<lake+.085,'Unsafe perch');
for(const id of guide){
 trip.restart(id);
 opts.xr=true;opts.aspect=16/9;
 trip.update(.016,opts);
 check(!opts.renderer.shadowMap.enabled&&trip.data.id===id,'Seek error '+id);
 check(!trip.data.voices.length,'Sound burst on seek');
 trip.pause();last.copy(trip.data.position);
 for(let k=0;k<50;k++)trip.update(.1,opts);
 check(trip.paused&&!trip.data.voices.length&&last.equals(trip.data.position),'Moved during pause');
}
trip.next();trip.update(0,opts);
check(!trip.paused&&trip.index===0&&!trip.over,'Replay');
trip.dispose();
check(scene.children.length===0,'Garden retained after exit');
console.log({specimens:guide.size,voices:sounds.size,faces,maxX,maxY,maxPace,minRange});
