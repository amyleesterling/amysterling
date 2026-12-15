import {lookHeight,seatHeight,seatYaw,fieldOfView} from './seating.js?v=lagoon1';
import {standalone} from './quality.js?v=quest1';
import {fieldGuide} from './fieldguide.js?v=ruler1';
import {record} from './records.js?v=ruler1';
import {route,slot,roadZ} from './route.js?v=scale1';
import * as T from 'three';
import {V,group,smooth,mix} from '../cretaceous/field.js';
import {headset} from './headset.js?v=door1';
import {valley,bank} from './valley.js?v=splash1';
import {trailSeconds,trailSeat,walkSeat} from './promenade.js?v=browse1';
import {chapters} from './tide.js?v=browse1';
import {soundscape} from './sound.js?v=splash1';
import {gestures} from './zoom.js';
const audio=soundscape();
import {createJeep} from './jeep.js?v=forest1';
import {build,stops} from './families.js?v=splash1';
import {cockpit} from './cockpit.js?v=ruler1';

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
const weather=valley(scene,renderer),car=createJeep(scene);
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
 const id=trip?.approaching?trip.k:i;
 return {id,spec:stops[id],approaching:id!==i};
}
const guide=fieldGuide($('header a'),guideStop);
function refreshGuide(){
 guide.refresh();
 if(dash.reading)dash.updateGuide(record(guideStop().id,guideStop().spec));
}
let invited=false;
function get(k){
 return cache[k]??=build(k).then(obj=>{
   loaded[k]=obj;obj.root.visible=false;scene.add(obj.root);obj.root.updateMatrixWorld(true);return obj;
 }).catch(e=>{cache[k]=null;throw e});
}
function status(msg=''){$('aside').hidden=!msg;$('aside').textContent=msg}
function sync(){
 $('header a').href='guide.html?stop='+(slot(i)+1);
 $('#explore').disabled=$('#choose').disabled=busy;
 const title=(slot(i)+1)+' / '+stops.length+'   ·   '+spec().title;
 $('small').textContent='Stop '+String(slot(i)+1).padStart(2,'0')+' / '+stops.length+'   ·   '+spec().place;
 $('h1').textContent=$('h3').textContent=spec().title;
 $('#fact').textContent=spec().fact;
 const tips={
   trail:'Following Amber to the beach',
   walk:'Tap open sand to step away  ·  Drag to look around',
   ground:'Drag to look around  ·  Tap the sand to move',
   river:'Tap the sand to move  ·  Explore to walk with the family'
 };
 $('#tip').textContent=coast&&tips[view]?tips[view]:
   view==='river'?(i===17?'A little Psittacosaurus joins the gliders  ·  River to replay':'Watch the water’s edge  ·  Tap River to replay the walk'):
   view==='jeep'?(loaded[i]?.hint??'Pinch or scroll to zoom'):'Drag to orbit  ·  Open Explore to return';
 $('#next').textContent=slot(i)===stops.length-1?'Restart ↻':'Next stop →';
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
   list.push(['motion',instant?'Drive off':'Drive on'],['explore','Done']);
 }else{
   list.push(['guide','Guide'],['sound',$('#sound').getAttribute('aria-pressed')==='true'?'Mute':'Sound'],['explore','Explore']);
   if(!$('#follow').hidden)list.push(['follow','Follow']);
   if(slot(i)>0)list.push(['back','Back']);
   list.push(['next',slot(i)===stops.length-1?'Restart':'Next']);
 }
 $('#next').disabled=busy;
 dash.set(busy?$('aside').textContent:title,busy?[]:list);
}
// Give the calf room on the left without pulling back from the adult.
// For the very low chicks, use the passenger sightline over the open
// door instead of looking across the empty seat and the rear-view mirror.
const cabinOffset=stop=>stop===9?-.752:0;
function jeepYaw(stop){
 return seatYaw(stop,camera.aspect,xr());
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
function place(mode,point){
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
 car.position.set(cabinOffset(i),0,roadZ(i));car.rotation.y=0;
 target=local(0,lookHeight(spec()),0);
 if(mode==='jeep')rig.position.set(0,seatHeight,car.position.z);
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
}
function resize(){
 if(xr())return;
 const prior=view==='jeep'&&!trip?jeepYaw(i):0;
 camera.aspect=innerWidth/innerHeight;
 if(view==='jeep'&&!trip)rig.rotation.y+=jeepYaw(i)-prior;
 camera.fov=fieldOfView(spec().key,camera.aspect,view==='jeep');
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
function arrive(k){
 invited=false;i=k;trip=null;busy=false;crack=Infinity;loaded[i].arrive(t);
 car.position.z=roadZ(i);
 loaded.forEach((o,j)=>o.root.visible=j===i);
 status();place('jeep');refreshGuide();
 // Keep only the current stop in headset memory after each drive.
 loaded.forEach((o,j)=>{
   if(Math.abs(slot(j)-slot(i))<=(standalone||xr()?0:1))return;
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

}
async function travel(k){
 if(!Number.isInteger(k)||k<0||busy||fade)return;
 busy=true;window.speechSynthesis?.cancel();
 status('Finding '+stops[k].title+'…');sync();
 try{
   await get(k);
   // Next and Back both follow the road. The stop picker can still
   // take a visitor directly across several habitats in one fade.
   const drive=!instant&&Math.abs(slot(k)-slot(i))===1;
   function start(){
     if(!drive)return arrive(k);
     status('Driving to '+stops[k].title+'…');
     if(view!=='jeep')place('jeep');else clearZoom();
     loaded[k].settle();loaded[k].root.visible=true;
     sync();
     const {distance}=stops[k],scale=loaded[k].root.scale.y;
     const endPitch=Math.atan2(lookHeight(stops[k])*scale-seatHeight,distance)-.044;
     trip={start:t,k,pitch,yaw:rig.rotation.y,endPitch};
   }
   if(drive&&view==='jeep')start();else blink(start);
 }catch(e){
   console.error(e);busy=false;status('Connection lost. Try again.');sync();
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
const actions={guide:()=>dash.guide(record(i,spec())),explore:()=>{
 if(xr()){exploring=!exploring;sync()}
 else menu.showModal();
},follow:()=>jump(instant?'river':'trail'),chirp:()=>{if(!busy)loaded[i]?.chirp(t)},sound:()=>{
   soundChosen=true;
   try{
     const active=audio.toggle();
     $('#sound').setAttribute('aria-pressed',String(active));
     $('#sound').title=active?'Mute sound':'Turn on sound';sync();
   }catch{$('#sound').title='Audio unavailable'}
 },next:()=>travel(route[(slot(i)+1)%route.length]),back:()=>travel(route[slot(i)-1]),motion:switchDrive,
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
 place('river');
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
renderer.xr.addEventListener('sessionend',()=>{exploring=false;sync();audio.setVisible(onscreen)});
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
 if(trip){
   const u=Math.min(1,(t-trip.start)/5.6),f=smooth(u),bend=Math.sin(Math.PI*u)**2;
   rig.position.z=car.position.z=mix(roadZ(i),roadZ(trip.k),f);
   car.position.x=mix(cabinOffset(i),cabinOffset(trip.k),f);
   if(!xr()){
     // A small suspension movement is confined to the visible hood.
     // Keep the seat steady, particularly in a headset.
     car.position.y=.021*bend*Math.sin(rig.position.z*2.27);
     rig.rotation.y=mix(trip.yaw,jeepYaw(trip.k),f)*(1-bend);
     pitch=mix(mix(trip.pitch,trip.endPitch,f),-.12,bend);
     // Ease into the higher view of the long neck as the Jeep turns.
     // Compute both limits with the current aspect if a phone rotates.
     const from=fieldOfView(spec().key,camera.aspect,true);
     const to=fieldOfView(stops[trip.k].key,camera.aspect,true);
     if(from!==to){
       camera.fov=mix(from,to,f);
       camera.updateProjectionMatrix();
     }
   }
   if(u>=.5&&u<1&&!trip.approaching){trip.approaching=true;refreshGuide()}
   if(u===1)arrive(trip.k);
 }
 if(coast&&(view==='trail'||view==='walk'))rideAlong();
 onFoot(dt);
 if(!xr()){camera.position.set(0,0,0);camera.rotation.set(pitch,0,0)}
 veil.position.copy(camera.position);
 weather(t,rig.position.x,rig.position.z,view==='jeep'?null:target,trip?trip.k:i,view==='river'&&!coast);
 loaded.forEach(o=>{if(o.root.visible)o.tick(t,dt,t-crack,rig.position)});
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
   trip?4*smooth((t-trip.start)/5.6)*(1-smooth((t-trip.start)/5.6)):
   view==='trail'?.54*(smooth(t-began,.55,2.4)-smooth(t-began,15.8,trailSeconds)):0);
 loaded[i]?.reflect?.(renderer,camera,!busy&&!trip&&view!=='river');
 renderer.render(scene,camera);
});
const picker=$('#stops');
route.forEach((k,n)=>{
 const {title}=stops[k];
 const btn=document.createElement('button');
 btn.textContent=String(n+1).padStart(2,'0')+'   '+title;
 btn.onclick=()=>{picker.close();if(i!==k)travel(k)};
 $('#stops div').append(btn);
});
$('#choose').onclick=()=>{
 [...picker.querySelectorAll('div button')].forEach((btn,k)=>btn.setAttribute('aria-pressed',route[k]===i));
 picker.showModal();
};
sync();
const requested=Number(query.get('stop'));
const first=route[Number.isInteger(requested)&&requested>=1&&requested<=route.length?requested-1:0];
get(first).then(async o=>{
 // On deep links the first frame may already be Cobalt's entrance.
 // Give the shore textures a head start, without blocking on a failed tile.
 const view=query.get('view');
 if(first===3&&(['beach','walk','trail'].includes(view)||Object.hasOwn(chapters,view))){
   await Promise.race([o.prepareCoast(),new Promise(resolve=>setTimeout(resolve,4200))]);
 }
 arrive(first);
 if(view==='side')place('side');
 if(first!==3&&view==='river')place('river');
 if(first>=5&&query.get('view')==='baby')place('baby');
 if(first===4&&query.get('view')==='chicks')place('baby');
 if(first===3){
   const mode=new Map([['hatch','hatch'],['beach','river'],['walk','walk'],['trail','trail'],['play','baby']]).get(query.get('view'));
   if(mode)place(mode);
   else if(Object.hasOwn(chapters,query.get('view')))replay(query.get('view'));
 }
}).catch(e=>{
 console.error(e);status('Could not load the family. ');
 const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>location.reload();$('aside').append(retry);
});
