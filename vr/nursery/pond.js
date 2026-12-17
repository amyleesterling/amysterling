import * as T from 'three';
import {metres,water} from './currents.js?v=coast2';
import {sedges} from './sedges.js?v=coast2';
import {spray} from './spill.js?v=coast2';
import {line,depth} from './basin.js?v=coast2';
import {floor} from './riverbed.js?v=coast2';

// Contact events are evaluated after the final neck and foot pose, including
// chirp gestures. Each footprint stays in world space after the foot lifts.
export function pond(root,id){
 const actors=root.children.filter(a=>a.getObjectByName('Skull'));
 const world=metres(root),reeds=sedges(world,id),pool=water(root,world,id,actors,reeds.plant);
 const drops=spray(world,pool),heads=[],feet=[],p=new T.Vector3();
 for(const a of actors){
   const kid=a.userData.young;
   if(!kid&&id===7)heads.push(drops.track(a,[0,.224,-.044]));
   if(id===14){
     const jaw=a.getObjectByName('Jaw');
     if(jaw)heads.push(drops.track(a,jaw.userData.contact,'Jaw',kid?.43:.79));
   }
   const gate={last:-10};
   const h=a.children[0].scale.y*root.scale.y;
   for(const side of ['L','R']){
     for(const leg of id===5?['Fore','Hind']:['Hind']){
       const bone=a.getObjectByName(leg+side+'Foot');
       if(!bone)continue;
       const center=bone.getWorldPosition(p).y;
       const call={sound:kid?'patter':'wade',pos:new T.Vector3(),rate:kid?1.07:.91};
       feet.push({bone,h,center,call,top:0,kid,gate});
     }
   }
 }
 let last=-10;
 function effect(t,voices,atRiver){
   const dt=t>last&&t-last<.55&&!atRiver?t-last:0;
   reeds.time.value=t;pool.tick(t);drops.tick(t,dt);
   if(!atRiver){
     for(const head of heads)head(t,dt,voices);
     for(const pad of feet){
       const {h,center,bone,kid,call,gate}=pad;
       bone.getWorldPosition(p);
       const rise=p.y-floor(p.x,p.z)-center;
       if(!dt){gate.last=-10;pad.top=0;continue}
       pad.top=Math.max(pad.top,rise);
       if(pad.top>h*.026&&rise<.016*h){
         const impact=Math.min(1.55,.54+pad.top*3.1);pad.top=0;
         if(t-gate.last<(kid?.18:.32)||depth(p.x,p.z,id)<.012)continue;
         gate.last=t;
         pool.push(p.x,p.z,(kid?.18:.34)*impact);
         drops.splash(p,impact*(kid?1:1.25),Math.ceil(impact*11));
         call.pos.set(p.x,line,p.z);voices.push(call);
       }
     }
   }
   last=atRiver?-10:t;
 }
 return {reflect:pool.reflect,sound:effect,dispose:pool.dispose};
}
