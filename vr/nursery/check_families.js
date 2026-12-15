// In a desktop browser console on /vr/nursery/ run await import('./check_families.js?v=splash1').
// Exercise the actual rigs without adding the test actors to the visible tour.
import {build,stops} from './families.js?v=splash1';
import {route} from './route.js?v=scale1';
import {Vector3} from 'three';

const eye=new Vector3();
for(const id of route){
 const scene=await build(id),name=stops[id].title;
 try{
   scene.settle();
   scene.tick(0,.1,Infinity,eye);
   scene.arrive(0);
   let replies=0,ambient=0,range=0;
   const lead=scene.lead,head=lead.getObjectByName('Skull');
   const origin=new Vector3();
   const actors=scene.root.children.filter(c=>c.getObjectByName('Skull'));
   for(let j=0;j<240;j++){
     const t=j/10;
     if(j===15)scene.chirp(t);
     scene.tick(t,.1,Infinity,eye);
     scene.root.updateMatrixWorld(true);
     const calls=scene.voices.filter(v=>!v.sound).length;
     if(j>15&&j<35)replies+=calls;
     if(j>52)ambient+=calls;
     if(!j)origin.copy(lead.position);
     range=Math.max(range,origin.distanceTo(lead.position));
     for(const a of actors){
       if(!a.getObjectByName('Skull').matrixWorld.elements.every(Number.isFinite))
         throw Error(name+' invalid head at '+t);
     }
   }
   if(!head||!replies||!ambient)throw Error(name+' missing response or family calls');
   if(id>=5&&id!==12&&range<.4)throw Error(name+' stationary lead');
   console.log(name,{replies,ambient,range});
 }finally{scene.dispose?.()}
}
