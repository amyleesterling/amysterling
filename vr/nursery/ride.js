import {address,href,requestedId} from './links.js?v=zoo3';
import {steer} from './road.js?v=zoo3';
import {wayside} from './wayside.js?v=zoo3';
import {habitat} from './reserve.js?v=zoo3';
import {atlas} from './atlas.js?v=zoo3';
import {sailing,cruise,crossingTime} from './passage.js?v=zoo3';
import {cabinOffset,lookHeight,seatHeight,seatYaw,fieldOfView} from './seating.js?v=zoo3';
import {standalone} from './quality.js?v=zoo1';
import {fieldGuide} from './fieldguide.js?v=zoo3';
import {record} from './records.js?v=zoo3';
import {route,slot,roadZ,inletZ,seaward,together,stopNo,badgeNo,pullouts,sameStop,shoulder,jeepRange,eyeLine,seatOffset} from './route.js?v=zoo3';
import * as T from 'three';
import {V,group,smooth,mix} from '../cretaceous/field.js';
import {headset} from './headset.js?v=door1';
import {valley,bank} from './valley.js?v=zoo3';
import {trailSeconds,trailSeat,walkSeat} from './promenade.js?v=zoo3';
import {chapters} from './tide.js?v=zoo3';
import {soundscape} from './sound.js?v=zoo3';
import {gestures} from './zoom.js';
const audio=soundscape();
import {createJeep} from './jeep.js?v=forest1';
import {build,stops,load} from './families.js?v=zoo3';
import {cockpit} from './cockpit.js?v=zoo3';

const $=s=>document.querySelector(s),canvas=$('#world');
const scene=new T.Scene(),rig=group(scene),camera=new T.PerspectiveCamera(52,1,.035,350);
rig.add(camera);
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:!standalone})}
catch(error){
 status('3D unavailable. Open Field guide.');
 throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.12:1.5));
const weather=valley(scene,renderer),car=createJeep(scene),markers=wayside(scene,stops);
const ring=new T.Mesh(new T.RingGeometry(.17,.21,40),new T.MeshBasicMaterial({color:0xffdd84,side:T.DoubleSide}));
ring.rotation.x=-Math.PI/2;scene.add(ring);
const veil=new T.Mesh(new T.SphereGeometry(.23,16,10),new T.MeshBasicMaterial({color:0x071914,transparent:true,depthTest:false,side:T.BackSide,fog:false}));
veil.renderOrder=1000;rig.add(veil);
let i=route[0],t=0,crack=Infinity,view='jeep',busy=true,trip=null,fade=null,angle=0,radius=0,pitch=0;
const query=new URLSearchParams(location.search), galleryPreview=query.get('preview')==='1';
// Viewpoints never change the travel preference. Old gallery links
// that used mode=land can still use the Jeep on this and later stops.
let instant=matchMedia('(prefers-reduced-motion: reduce)').matches;
let preference=query.get('travel');
if(!preference)try{preference=sessionStorage.getItem('nursery.travel')}catch{}
if(preference==='drive'||preference==='instant')instant=preference==='instant';
function switchDrive(){
 instant=!instant;
 try{sessionStorage.setItem('nursery.travel',instant?'instant':'drive')}catch{}
 sync();
}
if(galleryPreview)document.head.insertAdjacentHTML('beforeend','<style>header,footer,aside,#scale{visibility:hidden!important}</style>');
let target=V(),pointer=null,hover=null;
let coast=false,follow=false,exploring=false,began=0;
const keys=new Set(),seat=V(),stride=V();
const cache=[],loaded=[],ground=new T.Plane(V(0,1,0),0),caster=new T.Raycaster();
const xr=()=>renderer.xr.isPresenting;
const spec=()=>stops[i];
// While driving, show the incoming record after passing the halfway point.
// Failed loads and cancelled clicks never change the active field guide.
function guideStop(){
 const id=trip?.atSea?15:trip?.approaching?trip.k:i;
 return {id,spec:stops[id],approaching:id!==i};
}
const guide=fieldGuide($('header a'),guideStop);
function refreshGuide(){
 guide.refresh();
 if(dash.reading)dash.updateGuide(record(guideStop().id,guideStop().spec));
}
let invited=false,routePage=-1;
const number=badgeNo;
async function get(k){
 await Promise.all(together(k).map(loadOne));
 return loaded[k];
}
function showFamily(k){
 const active=k==null?[]:together(k);
 loaded.forEach((o,j)=>{o.root.visible=active.includes(j)});
}
function loadOne(k){
 return cache[k]??=build(k).then(obj=>{
   loaded[k]=obj;obj.root.visible=false;scene.add(obj.root);obj.root.updateMatrixWorld(true);return obj;
 }).catch(e=>{cache[k]=null;throw e});
}
function status(msg=''){$('aside').hidden=!msg;$('aside').textContent=msg}
function sync(){
 $('header a').href='guide.html'+href(i);
 $('#map-tool').disabled=$('#guide-map').disabled=$('#explore').disabled=$('#choose').disabled=busy;
 const title=stopNo(i)+' / '+pullouts.length+'   ·   '+spec().title;
 $('small').textContent='Stop '+number(i)+' / '+pullouts.length+'   ·   '+habitat(i).name;
 $('h1').textContent=$('h3').textContent=spec().title;
 $('#fact').textContent=spec().fact;
 const tips={
   trail:'Following Amber to the beach',
   walk:'Tap open sand to step away  ·  Drag to look around',
   ground:'Drag to look around  ·  Tap the sand to move',
   river:'Tap the sand to move  ·  Explore to walk with the family'
 };
 $('#tip').textContent=coast&&tips[view]?tips[view]:
   view==='river'?(i===17?'Watch the young glider come in to land  ·  River to replay':'Watch the water’s edge  ·  Tap River to replay the walk'):
   view==='jeep'?(loaded[i]?.hint??'Pinch or scroll to zoom'):'Drag to orbit  ·  Open Explore to return';
 const pull=sameStop(i,route[slot(i)+1]);
 $('#next').textContent=slot(i)===stops.length-1?'Restart ↻':pull?'Pull forward →':'Next stop →';
 $('#previous').disabled=$('#back').disabled=busy||slot(i)===0;
 $('#river').textContent=i===3?'Beach':'River';
 $('#baby').textContent=i===3?'Play':i===4?'Chicks':'Baby';
 $('#moments').hidden=!coast;
 $('#jeep').textContent=coast?'Back to Jeep':'Jeep';
 $('#walk').setAttribute('aria-pressed',String(view==='walk'));
 $('#hatch').hidden=i!==3||coast;
 $('#follow').hidden=!invited||coast||busy||i!==3||view==='hatch';
 $('#hatch').setAttribute('aria-pressed',String(view==='hatch'));
 $('#motion').setAttribute('aria-checked',String(!instant));
 const list=[];
 for(const id of ['jeep','baby','side','river'])$('#'+id).setAttribute('aria-pressed',String(id===view));
 $('#chirp').hidden=busy||!loaded[i];
 if(exploring){
   for(const id of ['jeep','baby','side','river','chirp','hatch']){
     const button=$('#'+id);
     if(!button.hidden)list.push([id,id==='jeep'&&coast?'Jeep':button.textContent]);
   }
   if(coast)list.push(['walk','Walk'],['call','Call'],['rest','Rest'],['swim','Swim'],['visit','Dad']);
   if(!coast)list.push(['motion',instant?'Drive off':'Drive on']);
   list.push(['route','Map'],['explore','Done']);
 }else{
   list.push(['guide','Guide'],['sound',$('#sound').getAttribute('aria-pressed')==='true'?'Mute':'Sound'],['explore','Explore']);
   if(!$('#follow').hidden)list.push(['follow','Follow']);
   if(slot(i)>0)list.push(['back','Back']);
   list.push(['next',slot(i)===stops.length-1?'Restart':pull?'Roll ahead':'Next']);
 }
 if(trip){
   $('#next').textContent=trip.skipping?'Arriving…':'Skip drive →';
   const shown=trip.approaching?trip.k:i;
   $('small').textContent='Stop '+number(shown)+' / '+pullouts.length+'  ·  '+habitat(shown).name;
   $('h1').textContent=stops[shown].title;
   $('#tip').textContent='Jeep route  ·  Destination '+number(trip.goal)+'  ·  '+stops[trip.goal].title;
   if(trip.atSea){
     $('small').textContent='Reed Lagoon  ·  Coastal drive';
     $('h1').textContent='Spinosaurus';
     $('#tip').textContent='Look for the smaller sail close to shore';
     status();
   }
 }
 $('#next').disabled=busy&&(!trip||trip.skipping);
 if(!busy&&routePage>=0&&xr()){
   const k=route[routePage];
   dash.showMap(routePage,slot(i));
   dash.set(number(k)+'  ·  '+stops[k].title+'  ·  '+habitat(k).name,[
     ['prevPin','←'],['nextPin','→'],['goPin',k===i?'Here':instant?'Visit':'Drive'],['closeMap','Done']]);
   return;
 }
 dash.showMap(-1);
 dash.set(trip?.atSea?'Spinosaurus   ·   Coastal drive':busy?$('aside').textContent:title,busy?(trip&&!trip.skipping?[['next','Skip drive']]:[]):list);
}
// Give the calf room on the left without pulling back from the adult.
// For the very low chicks, use the passenger sightline over the open
// door instead of looking across the empty seat and the rear-view mirror.
function roadView(id){
 const {key,distance}=stops[id];
 const radians=fieldOfView(key,camera.aspect,true)*Math.PI/360;
 const lens=(distance/jeepRange(id,distance))**.82;
 return Math.atan(Math.tan(radians)*lens)*360/Math.PI;
}
function jeepYaw(stop){
 return seatYaw(stop,camera.aspect,xr(),stops[stop].distance);
}
function aim(){
 const d=target.clone().sub(rig.position);
 rig.rotation.y=Math.atan2(-d.x,-d.z);
 pitch=Math.atan2(d.y,Math.hypot(d.z,d.x));
}
function orbit(){
 const r=coast ? radius : Math.min(radius,(13.5-target.x)/Math.max(.01,Math.sin(angle)));
 rig.position.x=target.x+r*Math.sin(angle);
 rig.position.z=target.z+r*Math.cos(angle);
 aim();
}
function rideAlong(){
 const route=view==='walk'?walkSeat:trailSeat;
 const root=loaded[3].root;
 rig.position.copy(root.localToWorld(route(t-began,seat)));
 if(view==='trail'){
   car.position.copy(rig.position);car.position.y=0;
   car.rotation.y=root.rotation.y;
   if(!busy&&!fade&&t-began>=trailSeconds)jump('river');
 }
}
function locationView(mode){
   if(i===3){
     if(mode==='river'||mode==='ground'&&coast)return 'beach';
     if(mode==='baby')return 'play';
   }
   return mode==='ground'?'jeep':mode;
}
function place(mode,point,publish=true){
 if(i!==3&&view==='river'&&mode!=='river')loaded[i].settle(t);
 if(coast&&i===3&&view==='trail'&&mode!=='jeep')loaded[3].arrive(t);
 clearZoom();view=mode;follow=false;keys.clear();
 if(mode==='jeep'||mode==='hatch')invited=false;
 const {adult,young,distance}=spec(),root=loaded[i].root;
 coast=i===3&&(['river','walk','trail'].includes(mode)||(coast&&mode!=='jeep'&&mode!=='hatch'));
 if(i===3)loaded[i].coast(coast);
 const local=(x,y,z)=>root.localToWorld(V(x,y,z));
 const [h,x,z]=young;
 car.visible=mode==='jeep'||mode==='trail';
 car.position.set(shoulder(i)+cabinOffset(i),0,roadZ(i));car.rotation.set(0,0,0);
 target=local(0,lookHeight(spec()),0);
 if(mode==='jeep')rig.position.set(eyeLine(i),seatHeight,car.position.z);
 if(mode==='baby'){
   if(!coast)loaded[i].settle(t);
   if(spec().key){
     const fly=spec().key==='micro';
     target=local(fly?0:x,fly?1.62:h*.64,fly?0:z);
     rig.position.copy(local(fly?0:x,fly?1.38:Math.max(xr()?1:.38,h*.85),fly?5.9:z+Math.max(1.52,h*3.24)));
     if(!['pachy','stego','micro','maia'].includes(spec().key)){
       follow=!xr()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
       target=local(0,h*.62,z);
       rig.position.copy(local(0,Math.max(xr()?1:.46,h*.95),z+Math.max(2.15,h*(follow?3.18:4.15))));
     }
     if(spec().key==='pachy'){
       target=local(0,.68,0);rig.position.copy(local(0,1.23,5.7));
     }
     if(spec().key==='maia'){
       target=local(.78,.21,z);rig.position.copy(local(.78,.94,z+2.25));
     }
   }else if(i===3){
     if(coast){
       target=local(0,.82,1.15);rig.position.copy(local(0,1.19,6.66));
     }else{
       follow=!xr()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
       target=local(follow?.65:0,.73,1.75);rig.position.copy(local(.036,1.19,follow?6.56:7.28));
     }
   }else if(i===4){
     target=local(-.32,.36,.38);rig.position.copy(local(-.58,xr()?1.1:.57,2.54));
   }else if(i===2){
     target=local(-1.72,1.08,.77);
     rig.position.copy(local(-1.72,1.24,5.49));
   }else{
     const shift=.42;
     target=local(x+h*shift,h*.57,z);
     rig.position.copy(local(x+h*shift,h*.93+.12,z+Math.max(1.32,h*2.28)));
   }
   // Sit down beside the young, keeping the larger animals above eye level.
   rig.position.y=Math.min(rig.position.y,.64);
   if(spec().key==='stego'){
     target=local(0,.48,z);
     rig.position.copy(local(0,.59/root.scale.y,z+4.5));
   }
 }
 if(mode==='hatch'){
   target=local(-1.24,.424,2.02);
   rig.position.copy(xr()?local(-1.54,1.25,3.65):local(-1.48,.603,2.79));crack=t;
 }
 if(mode==='river'&&i===3){
   loaded[i].arrive(t);crack=Infinity;
   target=local(-.25,1.78,0);
   rig.position.copy(local(-.72,1.13/root.scale.y,6.56));
   if(!xr()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)follow='shore';
 }else if(mode==='river'){
   const visit=loaded[i].river(t);
   rig.position.copy(visit.eye);
   if(xr())rig.position.y=Math.max(1.06,rig.position.y);
   target.copy(visit.target);
 }
 const seated=Math.min(.68,adult[0]*root.scale.y*.55);
 if(mode==='side'){
   const range=distance/Math.sqrt(root.scale.x);
   rig.position.copy(local(-range*(coast ? .48 : .74),seated/root.scale.y,range*.58));
 }
 if(point)rig.position.copy(point).y=coast?1.46:seated;
 if(mode==='walk'||mode==='trail'){
   began=t;crack=Infinity;
   loaded[3].excursion(mode,t);rideAlong();
 }
 angle=Math.atan2(rig.position.x-target.x,rig.position.z-target.z);
 radius=Math.hypot(rig.position.x-target.x,rig.position.z-target.z);
 aim();
 if(mode==='jeep'){rig.rotation.y=jeepYaw(i);pitch-=.044}
 if(mode==='trail'||mode==='walk'){
   rig.rotation.y=root.rotation.y;pitch=mode==='trail'?.042:.108;
 }
 hover=null;resize();sync();
 if(publish&&!busy&&!galleryPreview)address(i,spec().title,locationView(mode));
}
function resize(){
 if(xr())return;
 const prior=view==='jeep'&&!trip?jeepYaw(i):0;
 camera.aspect=innerWidth/innerHeight;
 if(view==='jeep'&&!trip)rig.rotation.y+=jeepYaw(i)-prior;
 camera.fov=view==='jeep'?roadView(i):fieldOfView(spec().key,camera.aspect,false);
 camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
}
function blink(fn){fade={start:t,fn}}
function jump(mode,p){
 if(!busy&&!fade&&(mode!=='hatch'||i===3)){
   const replay=mode==='jeep'&&view==='jeep';
   if(replay)invited=false;
   blink(()=>{place(mode,p);if(replay)loaded[i].arrive(t)});
 }
}
function arrive(k,push=true){
 const continuing=trip&&!trip.skipping&&trip.goal!==k;
 const goal=trip?.goal,heading=rig.rotation.y;
 trip?.bay?.dispose();
 const pull=trip?.pull&&!trip.skipping;
 invited=false;i=k;trip=null;busy=false;crack=Infinity;
 // A short roll must never rewind the family in view.
 if(!pull)for(const j of together(i))loaded[j].arrive(t);
 car.position.z=roadZ(i);
 showFamily(i);
 status();place('jeep',null,false);refreshGuide();
 if(!continuing&&!galleryPreview&&push)address(k,spec().title,'',true);
 // Keep only the current stop in headset memory after each drive.
 loaded.forEach((o,j)=>{
   if(together(i).includes(j))return;
   scene.remove(o.root);
   if(o.dispose)o.dispose();
   else{
     const used=new Set();
     o.root.traverse(m=>{
       if(m.skeleton)used.add(m.skeleton);
       if(m.isInstancedMesh)used.add(m);
       if(m.isSkinnedMesh){
         used.add(m.geometry);used.add(m.material);
         for(const v of Object.values(m.material))if(v?.isTexture)used.add(v);
       }
     });
     used.forEach(r=>r.dispose());
   }
   delete loaded[j];delete cache[j];
 });
 if(continuing){
   if(xr())rig.rotation.y=heading;
   travel(goal,true);
 }
}
// The map keeps a destination, not a teleport point. Only one pair of
// families needs to be on screen at once, even on the full park drive.
function nextLeg(from,to){
 return route[slot(from)+Math.sign(slot(to)-slot(from))];
}
function roadMessage(){
 return 'Driving to '+number(trip.goal)+' · '+stops[trip.goal].title;
}
async function travel(goal,rolling=false,restart=false){
 if(!stops[goal]||i===goal||busy||fade)return;
 busy=true;window.speechSynthesis?.cancel();
 const drive=!instant&&!restart,k=drive?nextLeg(i,goal):goal;
 if(!loaded[k])status('Finding '+stops[k].title+'…');sync();
 try{
   // Fetch both families on the ocean stretch in parallel and clean up
   // the swimmers if the destination itself failed to load.
   const [atStop,water]=await Promise.allSettled([get(k),
     drive&&seaward(i,k)?sailing(load,weather.ocean):null]);
   const bay=water.value;
   if(atStop.status==='rejected'){bay?.dispose();throw atStop.reason}
   function start(){
     if(!drive)return arrive(k);
     if(view!=='jeep')place('jeep',null,false);else clearZoom();
     const pull=sameStop(i,k);
     if(!pull)for(const j of together(k))loaded[j].settle();
     if(bay)scene.add(bay.root);
     const {distance}=stops[k],scale=loaded[k].root.scale.y;
     const endPitch=Math.atan2(lookHeight(stops[k])*scale-seatHeight,jeepRange(k,distance))-.044;
     const yaw=Math.atan2(Math.sin(rig.rotation.y),Math.cos(rig.rotation.y));
     trip={start:t,k,goal,rolling,pitch,yaw,endPitch,bay,pull,seconds:bay?crossingTime:pull?3.94:6.5};
     status(roadMessage());sync();
   }
   if(drive&&view==='jeep')start();else blink(start);
 }catch(e){
   console.error(e);busy=false;status('Connection lost. Try again.');sync();
 }
}
async function skipDrive(){
 if(!trip||trip.skipping||fade)return;
 const {goal}=trip;
 trip.skipping=true;
 status('Finding '+stops[goal].title+'…');sync();
 try{
   await get(goal);
   blink(()=>arrive(goal));
 }catch(e){
   console.error(e);
   // The next visible stop is already available, even offline.
   blink(()=>{arrive(trip.k);status('Connection lost. Stopped at '+spec().title+'.')});
 }
}
function landing(ray){
 if(busy||fade||view==='trail'||(!coast&&view==='river'))return;
 const hit=ray.intersectPlane(ground,V());
 if(!hit||hit.distanceTo(rig.position)>19)return;
 if(coast){
   const root=loaded[i].root;
   if(!openSand(root.worldToLocal(hit)))return;
   hit.y=.014;
   return root.localToWorld(hit);
 }
 const center=loaded[i].root.position;
 const offset=hit.sub(center);
 if(offset.length()<.1)return;
 offset.clampLength(spec().distance*.82,spec().distance*1.27);
 hit.add(center);hit.y=.015;
 if(hit.x>13.5||hit.x< -10)return;
 return hit;
}
// Keep the viewer on the flat strand, clear of the family and driftwood.
function openSand(p){
 return Math.abs(p.x)<10.65&&p.z>=4.3&&p.z<=9.84&&
   !(p.z<5.48&&Math.abs(p.x-6.85)<.73);
}
function onFoot(dt){
 if(!coast||busy||fade||xr()||!keys.size||view==='trail'||$('dialog:modal'))return;
 const x=+keys.has('d')-keys.has('a'),z=+keys.has('s')-keys.has('w');
 if(!x&&!z)return;
 const root=loaded[3].root;
 stride.set(x,0,z).normalize().applyQuaternion(rig.quaternion).multiplyScalar(Math.min(dt,.09)*2.6).add(rig.position);
 root.worldToLocal(stride);
 if(view!=='ground'&&!openSand(stride)){
   stride.z=T.MathUtils.clamp(stride.z,4.33,9.78);
   stride.x=T.MathUtils.clamp(stride.x,-10.6,10.6);
 }
 if(!openSand(stride))return;
 rig.position.copy(root.localToWorld(stride));rig.position.y=1.46;
 if(view!=='ground'){view='ground';follow=false;sync()}
}
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
let soundChosen=false;
function firstSound(e){
 if(!soundChosen&&!e.target.closest?.('#sound,a')&&e.isTrusted)actions.sound();
}
for(const event of ['click','pointerup','keydown'])window.addEventListener(event,firstSound,true);
const menu=$('#expedition');
const actions={
 route:()=>{if(!busy){routePage=slot(i);sync()}},
 closeMap:()=>{routePage=-1;sync()},
 prevPin:()=>{routePage=(routePage+route.length-1)%route.length;sync()},
 nextPin:()=>{routePage=(routePage+1)%route.length;sync()},
 goPin:()=>{const k=route[routePage];actions.closeMap();travel(k)},
 guide:()=>dash.guide(record(i,spec())),explore:()=>{
 if(xr()){exploring=!exploring;sync()}
 else menu.showModal();
},follow:()=>jump(instant?'river':'trail'),chirp:()=>{if(!busy)loaded[i]?.chirp(t)},sound:()=>{
   soundChosen=true;
   try{
     const active=audio.toggle();
     $('#sound').setAttribute('aria-pressed',String(active));
     $('#sound').title=active?'Mute sound':'Turn on sound';sync();
   }catch{$('#sound').title='Audio unavailable'}
 },next:()=>{
   if(trip)return skipDrive();
   if(slot(i)===route.length-1)return travel(route[0],false,true);
   travel(route[slot(i)+1]);
 },back:()=>travel(route[slot(i)-1]),motion:switchDrive,
 cycle:()=>jump(view==='jeep'?'baby':view==='baby'?'side':'jeep')};
for(const id of ['jeep','baby','side','river','hatch','walk'])actions[id]=()=>jump(id);
// Keep both pads in frame while Cobalt crosses the sand. The tripod stays
// still. Only the lens pans, and any drag hands control to the visitor.
function frameDad(){
 const root=loaded[3].root;
 const fraction=follow==='father'?smooth(t-began,0,5.4):1;
 const lift=follow==='father'?.55*(smooth(t-began,1.42,2.98)-smooth(t-began,4.1,5.4)):0;
 target.copy(root.localToWorld(seat.set(mix(-6.25,-.28,fraction),2.03+lift,-.57)));
 aim();
}
function replay(key){
 place('river',null,false);
 if(!galleryPreview)address(i,spec().title,key);
 loaded[3].arrive(t-chapters[key]);
 if(key==='visit'){
   const root=loaded[3].root;
   rig.position.copy(root.localToWorld(V(-2.65,1.26/root.scale.y,8.17)));
   began=t;
   if(!xr()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)follow='father';
   frameDad();
 }
 if(key==='swim'){
   const root=loaded[3].root;
   target=root.localToWorld(V(.1,.55,-9.6));
   rig.position.copy(root.localToWorld(V(0,2.42,3.42)));
   follow=!xr()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
   aim();
 }
}
for(const key of Object.keys(chapters))actions[key]=()=>{
 if(!busy&&!fade&&coast){if(xr())blink(()=>replay(key));else replay(key)}
};
const dash=cockpit(renderer,rig,key=>{
 if(key.startsWith('station')&&routePage>=0){
   routePage=Number(key.slice(7));sync();return;
 }
 if(exploring&&key!=='explore'&&key!=='motion'){exploring=false;sync()}
 actions[key]();
},landing,p=>jump('ground',p));
for(const [id,fn] of Object.entries(actions))if($('#'+id))$('#'+id).onclick=fn;
menu.addEventListener('click',e=>{
 if(e.target.closest('button[id]:not(#motion)'))menu.close();
 if(e.target===menu){
   const r=menu.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close();
 }
},true);
$('#previous').onclick=actions.back;
$('#help').onclick=()=>$('#helpbox').showModal();
$('#listen').hidden=!window.speechSynthesis;
$('#listen').onclick=()=>{
 speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(spec().title+'. '+spec().fact));
};
window.addEventListener('pagehide',()=>window.speechSynthesis?.cancel());
window.onkeydown=e=>{
 if(e.defaultPrevented||document.querySelector('dialog:modal')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape'&&xr()){dash.leave();return}
 if(e.key==='Escape'&&coast){actions.jeep();return}
 if(coast&&['w','a','s','d'].includes(e.key.toLowerCase()))keys.add(e.key.toLowerCase());
 if(e.key.toLowerCase()==='m'&&!e.repeat&&!busy&&!xr())openMap(i,document.activeElement);
 if(e.key==='ArrowRight')actions.next();
 if(e.key==='ArrowLeft')actions.back();
};
function cast(e){
 caster.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
 return landing(caster.ray);
}
const clearZoom=gestures(canvas,camera,()=>busy||fade||xr(),{
 start(e){
 follow=false;
 pointer={x:e.clientX,y:e.clientY,yaw:rig.rotation.y,angle,pitch};hover=null;
},
 move(e){
 if(!pointer){if(e.pointerType==='mouse')hover=cast(e);return}
 const dx=(e.clientX-pointer.x)/camera.zoom,dy=(e.clientY-pointer.y)/camera.zoom;
 if(Math.hypot(dx,dy)*camera.zoom>6)pointer.moved=true;
 if(!pointer.moved)return;
 if(view==='jeep'||view==='river'||(coast&&['ground','walk','trail'].includes(view))){
   rig.rotation.y=pointer.yaw-dx*.005;
   pitch=T.MathUtils.clamp(pointer.pitch-dy*.004,-1.28,1.28);
 }else{
   angle=pointer.angle-dx*.009;
   orbit();
 }
},
 end(e){
 if(pointer&&!pointer.moved){
   const p=cast(e);if(p)jump('ground',p);
 }
 pointer=null;
},
 cancel(){pointer=null;hover=null}
});
canvas.onpointerleave=()=>hover=null;
window.onresize=()=>{if(!xr()){clearZoom();resize()}};resize();
renderer.xr.addEventListener('sessionstart',()=>{
 guide.dismiss();follow=false;hover=null;clearZoom();audio.setVisible(true);
 // Reopen at a readable seat height if the spectator was on the ground.
 if(!busy&&view==='ground')rig.position.y=Math.max(1.1,rig.position.y);
 sync();
});
renderer.xr.addEventListener('sessionend',()=>{routePage=-1;exploring=false;sync();audio.setVisible(onscreen)});
headset(renderer,()=>{resize();if(!busy)place(view==='jeep'?'jeep':'side')},()=>slot(i)+1);
let onscreen=true;
new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;audio.setVisible(onscreen||xr())}).observe(canvas);
// Navigation stays available even if a mobile GPU loses the WebGL context.
// Keep a way out independent of drawing the 3D console.
window.addEventListener('pagehide',()=>{if(xr())dash.leave()});
function recover(){
 if(xr())dash.leave();
 const a=document.createElement('a');
 a.href='./?stop='+(slot(i)+1);a.textContent='Reload at the Jeep';a.style.color='white';
 status('3D paused. ');$('aside').append(a);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();recover()});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
const clock=new T.Clock();
renderer.setAnimationLoop(()=>{
 if(!onscreen&&!xr()&&document.hidden){clock.getDelta();return}
 if(xr()&&renderer.xr.getSession()?.visibilityState==='hidden'){clock.getDelta();return}
 const dt=Math.min(xr()?.075:.5,clock.getDelta());t+=dt;
 if(fade){
   const u=(t-fade.start)/.36;
   if(u>=.5&&fade.fn){fade.fn();fade.fn=null}
   if(u>=1)fade=null;
   veil.material.opacity=Math.max(0,1-Math.abs(2*u-1));
 }
 veil.visible=!!fade;
 if(trip&&!trip.skipping){
   const u=Math.min(1,(t-trip.start)/trip.seconds),bend=trip.pull?0:Math.sin(Math.PI*u)**2;
   const bay=trip.bay;
   // Match the end and start velocities at a through stop. The middle
   // of the estuary stretch remains slow enough to see the smaller sail.
   const p=smooth(u)+.28*u*(1-u)*((trip.rolling?1-u:0)-(trip.goal!==trip.k?u:0));
   const f=bay?cruise(p):p;
   if(!trip.fetched&&trip.goal!==trip.k&&!standalone&&!xr()&&u>.48){
     trip.fetched=true;
     get(nextLeg(trip.k,trip.goal)).catch(()=>{});
   }
   // Each side of the bend belongs to one enclosure. The swimmers at
   // the inlet have their own stretch of water between two headlands.
   if(!trip.pull)showFamily(bay?(u<=.23?i:u>=.82?trip.k:null):f<.39?i:trip.k);
   if(bay){
     bay.tick(t-trip.start,i===7);
     bay.root.visible=u>.23&&u<.82;
     const atSea=!!bay.swimmers&&u>.31&&u<.8;
     if(atSea!==!!trip.atSea){
       trip.atSea=atSea;
       if(!atSea)status(roadMessage());
       sync();refreshGuide();
     }
   }
   rig.position.z=car.position.z=mix(roadZ(i),roadZ(trip.k),f);
   const look=steer(rig,car,rig.position.z,mix(cabinOffset(i),cabinOffset(trip.k),f),bend,mix(seatOffset(i),seatOffset(trip.k),f));
   if(!xr()){
     // A small suspension movement is confined to the visible hood.
     // Keep the seat steady, particularly in a headset.
     rig.rotation.y=mix(mix(trip.yaw,jeepYaw(trip.k),f),look,bend);
     pitch=mix(mix(trip.pitch,trip.endPitch,f),-.12,bend);
     if(bay){
       const near=smooth(u,.22,.465)-smooth(u,.69,.925);
       const aim=inletZ+(i===7?-1:1)*(.405*(t-trip.start-10)+1.15);
       rig.rotation.y=mix(rig.rotation.y,-Math.atan2(11.7,rig.position.z-aim),near);
       pitch=mix(pitch,-.073,near);
     }
     // Ease into the higher view of the long neck as the Jeep turns.
     // Compute both limits with the current aspect if a phone rotates.
     const from=roadView(i),to=roadView(trip.k);
     if(from!==to){
       camera.fov=mix(from,to,f);
       camera.updateProjectionMatrix();
     }
   }
   if(u>=(bay?.765:.5)&&u<1&&!trip.approaching){trip.approaching=true;sync();refreshGuide()}
   if(u===1)arrive(trip.k);
 }
 if(coast&&(view==='trail'||view==='walk'))rideAlong();
 onFoot(dt);
 if(!xr()){camera.position.set(0,0,0);camera.rotation.set(pitch,0,0)}
 veil.position.copy(camera.position);
 markers(t,rig.position.x,rig.position.z);
 weather(t,rig.position.x,rig.position.z,view==='jeep'?null:target,trip?.bay&&trip.bay.root.visible?18:trip?trip.k:i,view==='river'&&!coast);
 loaded.forEach(o=>{
   if(o.root.visible)o.tick(t,dt,t-crack,rig.position);
 });
 if(i===3&&!coast&&!busy&&!invited&&view!=='hatch'&&loaded[3]?.leaving){
   invited=true;sync();
 }
 // A stationary tripod pans after the lead youngster. Rebase the orbit
 // as it moves so the first manual drag takes over without snapping.
 if(follow&&view==='baby'&&!coast&&!xr()&&!busy){
   const lead=loaded[i].lead;
   if(lead){
     const focus=lead.getWorldPosition(V());
     if(i===3){
       const peer=loaded[i].root.getObjectByName('Pepper').getWorldPosition(V());
       const gap=peer.distanceTo(focus);
       focus.lerp(peer,.44-.29*smooth(gap,3.2,7.2));
     }
     focus.y+=spec().young[0]*loaded[i].root.scale.y*.62;
     target.lerp(focus,1-Math.exp(-dt*4));
     angle=Math.atan2(rig.position.x-target.x,rig.position.z-target.z);
     radius=Math.hypot(rig.position.x-target.x,rig.position.z-target.z);
     aim();camera.rotation.x=pitch;
   }
 }
 if(follow==='shore'&&coast&&!xr()&&!busy){
   // Make room for two adults without pulling back from Amber at the nest.
   const root=loaded[3].root,u=loaded[3].sound.time;
   const wide=smooth(u,23.82,31.54)-smooth(u,50.48,57.2);
   const center=mix(-.25,-.74,wide)-1.57*(smooth(u,28,31.34)-smooth(u,31.42,37));
   rig.position.copy(root.localToWorld(seat.set(-.72-1.3*wide,1.13/root.scale.y,6.56+1.77*wide)));
   target.copy(root.localToWorld(seat.set(center,1.78+.18*wide,-.6*wide)));
   aim();camera.rotation.x=pitch;
 }else if(follow==='father'&&coast&&!xr()){
   frameDad();camera.rotation.x=pitch;
   if(t-began>=5.4)follow=false;
 }else if(follow===true&&coast&&!xr()){
   const {head,body}=loaded[3].sound;
   target.copy(body).lerp(head,.69);
   target.y=Math.max(.55,head.y*.64);
   const yaw=Math.atan2(rig.position.x-target.x,rig.position.z-target.z);
   const gap=yaw-rig.rotation.y;
   rig.rotation.y+=Math.atan2(Math.sin(gap),Math.cos(gap))*(1-Math.exp(-dt*4));
 }
 const p=dash.tick()??(!xr()&&hover);
 ring.visible=!!p&&!busy&&!fade;if(p)ring.position.copy(p);
 audio.tick(xr()?renderer.xr.getCamera():camera,i,bank,coast?loaded[3].sound:null,i===4?loaded[i]?.cycle:null,busy?null:loaded[i]?.voices,
   trip?4*smooth((t-trip.start)/trip.seconds)*(1-smooth((t-trip.start)/trip.seconds)):
   view==='trail'?.54*(smooth(t-began,.55,2.4)-smooth(t-began,15.8,trailSeconds)):0);
 loaded[i]?.reflect?.(renderer,camera,!busy&&!trip&&view!=='river');
 if(trip?.bay?.root.visible)trip.bay.reflect(renderer,camera);
 renderer.render(scene,camera);
});
const openMap=atlas($('#stops'),stops,id=>{if(i!==id)travel(id)},null,()=>!instant);
$('#choose').onclick=()=>openMap(i,$('#explore'));
for(const id of ['#map-tool','#guide-map'])$(id).onclick=()=>openMap(i,$(id));
sync();
async function restorePage(params){
 const first=requestedId(params),mode=params.get('view');
 const o=await get(first);
 if(first===3&&(['beach','walk','trail'].includes(mode)||Object.hasOwn(chapters,mode))){
   await Promise.race([o.prepareCoast(),new Promise(resolve=>setTimeout(resolve,4200))]);
 }
 arrive(first,false);
 let selection='jeep';
 if(mode==='side'||mode==='baby'||mode==='river')selection=mode;
 if(first===4&&mode==='chicks')selection='baby';
 if(first===3)selection=({play:'baby',beach:'river',walk:'walk',trail:'trail',hatch:'hatch'})[mode]??selection;
 if(first===3&&Object.hasOwn(chapters,mode))replay(mode);
 else if(selection!=='jeep'&&typeof selection==='string')place(selection);
 else if(!galleryPreview)address(first,spec().title);
 if(params.has('guide'))guide.open();else guide.dismiss();
 if(params.has('map'))openMap(i,$('#explore'),params.get('map'));
}
// A browser history traversal restores the bookmarked family and view
// directly. The Next button and zoo map keep their normal Jeep rides.
addEventListener('popstate',()=>{
 if(busy||fade||xr()){location.reload();return}
 $('dialog:modal')?.close();busy=true;sync();
 restorePage(new URLSearchParams(location.search)).catch(()=>location.reload());
});
restorePage(query).catch(e=>{
 console.error(e);status('Could not load the family. ');
 const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>location.reload();$('aside').append(retry);
});
