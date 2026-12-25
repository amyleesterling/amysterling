// This page borrows the zoo's actual rigs, scenery, footsteps and camera
// paths. There is no itinerary, stop loader, map or automatic next family.
import * as T from 'three';
import {V,smooth,mix} from '../cretaceous/field.js';
import {build,load,stops} from '../nursery/families.js?v=cove1';
import {valley,bank} from '../nursery/valley.js?v=cove1';
import {createJeep} from '../nursery/jeep.js?v=ginkgo1';
import {shoulder,eyeLine,roadZ} from '../nursery/route.js?v=tidal1';
import {cabinOffset,seatHeight,seatYaw,roadLens,fieldOfView,lookHeight} from '../nursery/seating.js?v=crest1';
import {trailSeconds,trailSeat,walkSeat,walkFocus,openSand} from '../nursery/promenade.js?v=cove1';
import {chapters} from '../nursery/tide.js?v=cove1';
import {visitorPoint,visitorLook,stepIndex,stepTarget,tipStone,lastStone,along,pointAt} from '../nursery/point-trail.js?v=cove1';
import {pointArrival} from '../nursery/rock-hop.js?v=cove1';
import {cycles,flights} from '../nursery/leap.js?v=spit1';
import {moments} from './moments.js?v=cove1';

export const rex=3,spec=stops[rex];
const clamp=T.MathUtils.clamp;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ground=new T.Plane(V(0,1,0),0);

export async function encounter(renderer,rig,camera,audio,listener){
 const forest=new T.Scene(),familyPromise=build(rex);
 const weather=valley(forest,renderer,roadZ(rex));
 const car=createJeep(forest);
 const family=await familyPromise;
 const root=family.root;
 forest.add(root,rig);
 const local=(x,y,z)=>root.localToWorld(V(x,y,z));
 const cinnamon=family.lead,pepper=root.getObjectByName('Pepper'),egg=root.getObjectByName('Shell_bottom');
 const aim=V(),point=V(),offset=V();
 const xr=()=>renderer.xr.isPresenting;
 let key,coast,run,meadow,started=0,elapsed=0,time=0,age=0,prior=0;
 let track=false,onFoot=false,yaw=0,pitch=0,orbitAngle=0,radius=0;
 let yawOffset=0,pitchOffset=0,perch=0;
 const look=()=>{
   offset.subVectors(aim,rig.position);
   yaw=Math.atan2(-offset.x,-offset.z);
   radius=Math.hypot(offset.x,offset.z);
   pitch=Math.atan2(offset.y,radius);
   orbitAngle=Math.atan2(-offset.x,-offset.z);
 };
 function angle(x,y,z,tx,ty,tz){
   // Called every frame by the beach and Dad cameras. Convert in place, with no temporary vectors.
   root.localToWorld(rig.position.set(x,y,z));root.localToWorld(aim.set(tx,ty,tz));look();
 }
 function lens(fov){
   if(xr()||camera.fov===fov)return;
   camera.fov=fov;camera.updateProjectionMatrix();
 }
 function resize(){
   const a=camera.aspect;
   if(key==='jeep')lens(roadLens(rex,spec,a));
   else if(key==='rocks')lens(clamp(Math.atan(.875/a)*360/Math.PI,75,99));
   else if(key==='walk')lens(clamp(Math.atan(1.15/a)*360/Math.PI,62,99));
   else if(!run)lens(fieldOfView(null,a,false));
 }
 // The run uses the same two chapters as the full meadow finale. Load it
 // only on demand and never leave a half-loaded landscape on screen.
 async function prepare(next){
   const place=moments[next][0];
   if(place==='meadow'&&!meadow){
     const {create}=await import('../nursery/finale.js?v=canyon1');
     meadow=await create({load,rexOnly:true});
   }
   if(place==='beach'){
     // Give the optional coastal textures the same head start as the tour.
     let timer;
     try{await Promise.race([family.prepareCoast(),new Promise(resolve=>{timer=setTimeout(resolve,4200)})])}
     finally{clearTimeout(timer)}
   }
 }
 function watchPoint(){
   const {body,chick,pepper}=family.sound;
   root.worldToLocal(point.copy(body).lerp(chick,.33).lerp(pepper,.32));
   aim.copy(localPoint(along(point.x,point.z)+1.03,1.15,1.53));look();
 }
 function localPoint(s,n,y){return root.localToWorld(pointAt(s,n,y))}
 function landOnStone(index,first=false){
   if(key!=='rocks'||!Number.isInteger(index)||index<0||index>lastStone||(!first&&index===perch))return false;
   const p=visitorPoint(index);
   family.stone(index);perch=index;
   rig.position.copy(local(p.x,p.y,p.z));rig.position.y+=1.46;
   track=!xr()&&!reduced.matches&&index===tipStone&&elapsed<pointArrival;
   if(track)watchPoint();
   else if(first||!xr()){
     aim.copy(root.localToWorld(visitorLook(index,first)));look();
   }
   return true;
 }
 function frameDad(first=false){
   const {time:u,west}=family.sound;
   const progress=first?0:smooth(u,30.9,37.2);
   const lift=first?0:.55*(smooth(u,32.7,34.78)-smooth(u,35.9,37.2));
   const x=first||u<22?-33:Math.min(-4.5,west.x+2);
   const focus=track||xr()?mix(mix(-33,x,first?0:smooth(u,22,26)),-.55,progress):-.55;
   angle(-2.65,1.26/root.scale.y,8.17,focus,2.03+lift,-.57);
 }
 function start(next){
   key=next;started=time;elapsed=0;onFoot=false;
   run=moments[key][0]==='meadow';
   coast=moments[key][0]==='beach';
   yawOffset=pitchOffset=0;
   track=!xr()&&!reduced.matches;
   car.visible=run||key==='jeep'||key==='follow';
   if(run){
     meadow.scene.add(car,rig);
     age=meadow.cues[key==='chicks'?1:0];prior=age;
     return;
   }
   forest.add(car,rig);
   car.position.set(shoulder(rex)+cabinOffset(rex),0,roadZ(rex));car.rotation.set(0,0,0);
   family.coast(coast);
   age=chapters[key]??0;prior=age;
   family.arrive(time-age);
   family.exploring(key==='side',time);
   if(key==='follow'||key==='walk')family.excursion(key==='follow'?'trail':'walk',time);
   switch(key){
     case 'jeep':
       rig.position.set(eyeLine(rex),seatHeight,roadZ(rex));
       aim.copy(local(0,spec.adult[0]*.43,0));look();
       yaw=seatYaw(rex,camera.aspect,xr(),spec.distance);pitch-=.044;break;
     case 'forest':angle(-.08,1.3,camera.aspect<.65?9.08:8.7,camera.aspect<.65?-.22:0,1.67,.5);break;
     case 'side':angle(-6.52,.55,5.11,0,1.65,0);break;
     case 'hatch':angle(-1.48,xr()?1.25:.603,xr()?3.65:2.79,-1.24,.424,2.02);break;
     case 'play':angle(.036,xr()?1.1:.58,track?6.56:7.28,.65,.73,1.75);break;
     case 'swim':angle(0,2.42,3.42,.1,.55,-9.6);break;
     case 'visit':frameDad(true);break;
     case 'rocks':family.excursion('rocks',time);landOnStone(0,true);break;
     case 'pups':angle(0,.63,camera.aspect<.75?8.42:6.66,0,.82,1.15);break;
     case 'shore':angle(-4.23,.55,5.11,0,1.74,0);break;
     case 'follow':case 'walk':
       if(key==='walk')aim.copy(local(8.6,1.55,0));
       yaw=root.rotation.y;pitch=key==='follow'?.042:.108;break;
     default:angle(-.72,1.13/root.scale.y,6.56,-.25,1.78,0);
   }
   if(xr()&&['side','pups','shore','play'].includes(key)&&rig.position.y<=.681)rig.position.y+=.3048;
   resize();
 }
 // Track only until the visitor touches the camera. Never steer a headset.
 function follow(){
   if(!onFoot&&(key==='walk'||key==='follow')){
     const trail=key==='follow';
     rig.position.copy(root.localToWorld((trail?trailSeat:walkSeat)(elapsed,point)));
     if(trail){car.position.copy(rig.position);car.position.y=0;car.rotation.y=root.rotation.y}
   }
   if(!track||xr()||reduced.matches)return;
   if(key==='play'){
     const a=cinnamon.getWorldPosition(point),b=pepper.getWorldPosition(offset);
     a.lerp(b,.44-.29*smooth(a.distanceTo(b),3.2,7.2));a.y+=.94;
     aim.lerp(a,1-Math.exp(-4*(age-prior)));look();
   }else if(key==='swim'){
     const {body,head}=family.sound;
     aim.copy(body).lerp(head,.69);aim.y=Math.max(.55,head.y*.64);look();
   }else if(key==='walk'){
     aim.lerp(walkFocus(elapsed,family.sound,point),1-Math.exp(-3.29*(age-prior)));look();
   }else if(key==='rocks'){
     watchPoint();if(elapsed>=pointArrival)track=false;
   }else if(key==='side'){
     const {body,head,scent:u}=family.sound;
     const weight=smooth(u,.1,4.68)-smooth(u,21.14,26.5);
     if(weight>0||u>=26.5){
       aim.copy(local(0,lookHeight(spec),0)).lerp(point.copy(body).lerp(head,.53+.25*smooth(u,4.47,7.84)),weight);
       aim.y=mix(aim.y,.46*head.y+.74,weight);look();
       if(u>=26.5)track=false;
     }
   }else if(key==='visit'&&elapsed<=37.3-chapters.visit){
     frameDad();
   }else if(['beach','call','rest'].includes(key)){
     const u=family.sound.time,wide=smooth(u,18.2,26.14)-smooth(u,50.48,57.2);
     const drift=smooth(u,19.64,25.48)-smooth(u,25.48,36.9);
     const center=-.25-.49*wide-8.93*Math.tan(drift*.924);
     angle(-.72-1.3*wide,1.13/root.scale.y,6.56+1.77*wide,center,1.78+.18*wide,-.6*wide);
   }
 }
 function landing(ray){
   if(run||key==='follow')return;
   if(key==='rocks')return stepTarget(root,ray,perch);
   const hit=ray.intersectPlane(ground,V());
   if(!hit||hit.distanceTo(rig.position)>19)return;
   if(coast){
     if(!openSand(root.worldToLocal(hit)))return;
     return root.localToWorld(hit);
   }
   hit.sub(root.position);
   if(hit.length()<.1)return;
   hit.clampLength(spec.distance*.82,spec.distance*1.27).add(root.position);
   if(hit.x>13.5||hit.x< -10)return;
   return hit;
 }
 function move(p){
   if(!p)return;
   if(key==='rocks')return landOnStone(stepIndex(root,p));
   track=false;onFoot=true;rig.position.copy(p);rig.position.y=coast?1.46:xr()?1.32:.78;
   if(!coast){family.exploring(true,time);car.visible=false;aim.copy(local(0,1.5,.5));look()}
 }
 function step(keys,dt){
   if(!coast||key==='follow'||key==='rocks'||xr()||!keys.size)return;
   const x=+keys.has('d')-keys.has('a'),z=+keys.has('s')-keys.has('w');
   if(!x&&!z)return;
   point.set(x,0,z).normalize().applyQuaternion(rig.quaternion).multiplyScalar(Math.min(dt,.09)*2.6).add(rig.position);
   root.worldToLocal(point);
   if(!onFoot&&key!=='walk'){point.z=clamp(point.z,4.33,9.78);point.x=clamp(point.x,-10.6,10.6)}
   if(openSand(point))move(root.localToWorld(point));
 }
 function drag(dx,dy){
   if(run){
     yawOffset-=dx*.005;pitchOffset=clamp(pitchOffset-dy*.004,-1.32,1.32);return;
   }
   track=false;
   if(!coast&&key!=='jeep'||['pups','shore'].includes(key)){
     orbitAngle-=dx*.008;
     const r=coast?radius:Math.min(radius,(13.5-aim.x)/Math.max(.01,Math.sin(orbitAngle)));
     rig.position.x=aim.x+r*Math.sin(orbitAngle);
     rig.position.z=aim.z+r*Math.cos(orbitAngle);
     yaw=orbitAngle;
   }else yaw-=dx*.005;
   pitch=clamp(pitch-dy*.004,-1.35,1.35);
 }
 // One-shots follow the simulated egg and actual airborne intervals. No
 // re-trigger when paused, seeking to a chapter or unmuting mid-animation.
 function effects(crack){
   const hit=(at,sound,obj,rate=1)=>{
     if(prior<at&&age>=at)family.voices.push({sound,pos:obj.getWorldPosition(V()),rate,mass:1});
   };
   const hatch=age-crack;
   hit(hatch+.42,'rustle',egg,1.32);hit(hatch+1.82,'shell',egg);hit(hatch+2.58,'rustle',egg);
   const loop=42*Math.floor(age/42);
   for(const [j,chick] of [cinnamon,pepper].entries()){
     for(const {start,air} of flights)hit(loop+cycles[j]*start+air,'step',chick,1.52+j*.12);
   }
 }
 function frame(dt,keys){
   time+=dt;elapsed=time-started;prior=age;age+=dt;
   let voices,drive=0;
   if(run){
     if(age>=meadow.duration)age=meadow.cues[0];
     const shot=meadow.tick(age,dt,{aspect:camera.aspect,renderer,car,xr:xr(),reduced:reduced.matches});
     rig.position.copy(shot.position);
     if(xr())rig.position.y=1.62;
     yaw=(reduced.matches?0:shot.yaw)+yawOffset;
     pitch=(reduced.matches?0:shot.pitch)+pitchOffset;
     lens(reduced.matches?Math.max(57,fieldOfView(null,camera.aspect,false)):shot.fov);
     voices=shot.voices;
   }else{
     const crack=key==='hatch'?elapsed:age-.7;
     step(keys,dt);
     family.tick(time,dt,crack,rig.position);
     if(!coast)effects(crack);
     follow();
     weather(time,rig.position.x,rig.position.z,coast||key==='jeep'?null:aim,rex);
     voices=family.voices;
     if(key==='follow')drive=.54*(smooth(elapsed,.55,2.4)-smooth(elapsed,15.8,trailSeconds));
   }
   rig.rotation.y=xr()&&run?0:yaw;
   if(!xr()){camera.position.set(0,0,0);camera.rotation.set(pitch,0,0)}
   audio.identify?.(rex,!run);
   audio.tick(xr()?(listener??renderer.xr.getCamera()):camera,rex,bank,coast?family.sound:null,null,voices,drive,
     run?'finale':'',0,null,run?'':key,false,run?age:null);
   return run?meadow.scene:forest;
 }
 return {prepare,start,resize,frame,drag,move,landing,chirp:()=>family.chirp(time),
   get stone(){return perch},tipStone,lastStone,hop:direction=>landOnStone(perch+direction),
   get moment(){return run?(age>=meadow.cues[1]?'chicks':'meadow'):key},
   get arrived(){return key==='follow'&&elapsed>=trailSeconds}};
}
