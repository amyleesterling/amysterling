// Run from the console at /vr/nursery/. Verify the actual animated heads
// through a narrow mobile frustum and check that replay restores the family.
import {build,stops} from './families.js?v=tidal1';
import {route} from './route.js?v=tidal1';
import {record} from './records.js?v=tidal1';
import {PerspectiveCamera,Vector3} from 'three';

for(const id of route){
 const scene=await build(id),data=record(id,stops[id]);
 try{
   const eye=new Vector3(0,1.4,0);
   const sample=t=>{scene.tick(t,.05,Infinity,eye);scene.root.updateMatrixWorld(true)};
   const head=scene.lead.getObjectByName('Skull');
   if(!data.age||!data.diet||!data.movement||!data.fossil)throw Error('Missing record '+id);
   if(id===0?data.length!==null:!data.length)throw Error('Missing or speculative length '+id);
   if(id===15&&(data.length!=='10.8 m (35 ft)'||data.measure!=='Wingspan'))throw Error('Quetzalcoatlus wingspan');
   if(id===18&&data.length!=='14 m (46 ft)')throw Error('Spinosaurus length');
   if(id===11&&data.length!=='22 m (72 ft)')throw Error('Brachiosaurus length');
   scene.arrive(0);sample(.2);
   if(id===3){
     const nest=scene.root.getObjectByName('Forest nest');
     sample(5.5);
     if(!scene.leaving||!nest.visible)throw Error('Forest invitation missing');
     scene.coast(true);sample(40);
     if(nest.visible||scene.leaving)throw Error('Forest props on the beach');
     scene.coast(false);sample(44);
     if(!nest.visible)throw Error('Nest hidden on return');
     continue;
   }
   const original=head.getWorldPosition(new Vector3());
   const visit=scene.river(1);
   const camera=new PerspectiveCamera(83,.55,.035,100);
   camera.position.copy(visit.eye);eye.copy(visit.eye);
   camera.lookAt(visit.target);camera.updateMatrixWorld();
   const p=new Vector3();
   let start,end;
   for(let k=0;k<=280;k++){
     sample(1+k*.05);
     head.getWorldPosition(p);
     if(!k)start=p.distanceTo(eye);
     end=p.distanceTo(eye);
     p.project(camera);
     if(!(Math.abs(p.x)<.98&&Math.abs(p.y)<.98&&p.z<1&&p.z>0))throw Error(data.title+' out of sight at '+k*.05);
   }
   if(!(start>end+.7))throw Error(data.title+' did not approach');
   scene.arrive(20);eye.set(0,1.4,0);sample(20.2);
   // Check root restoration separately from continuous ear and head motion.
   if(head.getWorldPosition(p).distanceTo(original)>.95)throw Error(data.title+' failed to return');
   console.log(data.title,'approached',Math.round((start-end)*100)/100,'m');
 }finally{scene.dispose?.()}
}
