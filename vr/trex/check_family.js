// Browser console on the family page: await import('/vr/trex/check_family.js')
// Exercise the real animations without a second WebGL context or audio device.
import * as T from 'three';
import {encounter,rex} from './encounter.js?v=1';
import {moments,requested} from './moments.js?v=1';
import {familyDuration} from '../nursery/chorus.js?v=herd1';
import {trailSeconds} from '../nursery/promenade.js?v=herd1';

const camera=new T.PerspectiveCamera(52,16/9,.035,350),rig=new T.Group();
rig.add(camera);
const keys=new Set(),visited=new Set(),clips=new Set();
let view,drive,events;
const check=(ok,message)=>{if(!ok)throw Error(view+' / '+message)};
const audio={tick(listener,index,bank,beach,cycle,voices,motor){
 check(index===rex&&listener===camera,'left the family');
 check(!!beach===(moments[view][0]==='beach'),'wrong ambience');
 drive=Math.max(motor,drive);
 for(const voice of voices){
   const id=voice.clip||voice.sound;
   check(id&&voice.pos.toArray().every(Number.isFinite),'invalid sound');
   if(voice.clip){
     check(Object.hasOwn(familyDuration,id),'unexpected call '+id);
     clips.add(id);
   }
   events[id]=(events[id]??0)+1;
 }
}};
const world=await encounter({xr:{isPresenting:false},shadowMap:{}},rig,camera,audio);
function frame(dt){
 const scene=world.frame(dt,keys);
 camera.updateWorldMatrix(true,false);
 check(rig.parent===scene&&camera.matrixWorld.elements.every(Number.isFinite),'camera detached');
 check(camera.fov>10&&camera.fov<120,'invalid lens');
 return scene;
}
function run(seconds){
 for(let j=0;j<Math.round(seconds*30);j++)frame(1/30);
}
async function start(id){
 view=id;visited.add(id);drive=0;events={};
 check(requested(new URLSearchParams({view:id}))===id,'invalid bookmark');
 await world.prepare(id);world.start(id);
 return frame(0);
}
function heard(...names){
 for(const name of names)check(events[name]>0,'missing '+name);
}

for(const id of ['forest','jeep','side','play','hatch','hatch']){
 const scene=await start(id);
 const honey=scene.getObjectByName('Honey');
 check(!honey.visible,'egg already open');
 run(6);
 heard('greet','honey','cinnamon','pepper','rustle','step');
 check(honey.visible&&events.shell===1,'hatch playback');
 check(events.step===4,'jump landings');
 frame(0);frame(0);
 check(events.step===4&&events.shell===1,'replayed while paused');
 events={};world.chirp();run(3);
 heard('cinnamon','pepper','honey','croon');
}
await start('follow');run(trailSeconds-.1);
check(!world.arrived&&drive>0,'ride duration or engine');
run(.2);check(world.arrived,'did not reach the beach');
for(const id of ['beach','walk','pups','shore','rest','swim','call','visit']){
 await start(id);
 run(7);
 check(!events.shell&&!events.honey,'hatchling at sea');
 if(id==='call')heard('amber');
 if(id==='visit')heard('cobalt');
}
const before=rig.position.clone();
keys.add('a');run(.5);keys.clear();
check(before.distanceTo(rig.position)>.4,'keyboard movement');
for(const id of ['meadow','chicks']){
 camera.aspect=.46;
 const scene=await start(id);
 check(world.moment===id,'wrong opening chapter');
 if(id==='meadow'){
   for(const [name,seconds] of [['amber',1.1],['cobalt',3.1],['pepper',3.1]]){
     run(seconds);
     const p=scene.getObjectByName(name).position.clone().project(camera);
     check(Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z<1,'portrait missed '+name);
   }
   check(world.moment==='chicks','missed the little runners');
   run(5.7);
   check(world.moment==='meadow','did not replay the run');
 }else run(13);
 heard('amber','cobalt','cinnamon','pepper','step');
 check(!scene.getObjectByName('patago')&&!scene.getObjectByName('quetzal'),'loaded another family');
}
await start('forest');run(3);
check(events.shell===1,'could not return to the nest');
check(visited.size===Object.keys(moments).length,'view skipped');
check(clips.size===Object.keys(familyDuration).length,'call skipped');
console.log('Passed all '+visited.size+' views, '+clips.size+' calls, hatch, jumps, ride, walking and replay.');
