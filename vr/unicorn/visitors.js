import {herd} from './herd.js?v=silhouette28';
import {raspberry} from './raspberry.js?v=silhouette28';
import {sightings} from './trails.js?v=photo24';

// A visitor has one position, stride clock, snack and personality. Only the
// skinned mesh changes. Keep the low model attached for the return journey.
export function visitors(group,key,loader,sound,height,dispose,alive){
 const list=[];
 for(const [id,spots] of sightings[key]||[]){
   raspberry(loader,id,true).then(small=>{
     if(!alive()){dispose(small.root);return}
     const solo=herd(group,[small],[id],sound,true,null,{spots,height});
     const f=solo.friends[0];
     f.visitor=true;
     f.pivot.position.copy(f.route.pos);
     let large=null,pending=false,retry=0;
     function wear(pony){
       if(f.pony===pony)return;
       pony.resume(f.pony.footing());
       f.pony.root.visible=false;
       f.pony=pony;pony.root.visible=true;
       f.feet=pony.meshes[0].skeleton.bones.filter(b=>b.name.endsWith('_Hoof'));
     }
     function update(t,dt,eye,night){
       const distance=eye.distanceTo(f.pivot.position);
       if(distance<7&&!large&&!pending&&t>=retry){
         pending=true;
         raspberry(loader,id).then(model=>{
           if(!alive()){dispose(model.root);return}
           large=model;large.root.visible=false;f.pivot.add(large.root);
         }).catch(()=>{retry=t+20}).finally(()=>{pending=false});
       }
       if(large&&distance<6.5)wear(large);
       if(distance>8.5)wear(small);
       if(large&&distance>12){dispose(large.root);large=null}
       solo.tick(t,dt,eye,night);
     }
     list.push({f,update,act:(kind,t)=>solo.action(kind,0,t)});
   }).catch(e=>console.warn('Could not load visiting unicorn',id,e));
 }
 return list;
}
