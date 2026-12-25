import {outings,isOuting,enabled,excursion} from './outings.js?v=coast2';
import {vehicleInput} from './vehicle-input.js?v=range1';
import {fieldNote} from './fieldnotes.js?v=herb1';
import {address,href,requestedId,slug} from './links.js?v=meadow1';
import {dashboard} from './dashboard.js?v=dash2';
import {helm} from './helm.js?v=holo1';
import {paths} from './holo-art.js?v=cove1';
import {illustrate,fieldMenu,homeRow,pages} from './field-menu.js?v=spit1';
import {steer} from './road.js?v=coast2';
import {passSeconds,passView} from './canyon.js?v=coast2';
import {wayside} from './wayside.js?v=coast2';
import {habitat} from './reserve.js?v=deep1';
import {atlas} from './atlas.js?v=holo1';
import {cabinOffset,lookHeight,seatHeight,seatYaw,fieldOfView,roadLens} from './seating.js?v=crest1';
import {standalone} from './quality.js?v=zoo1';
import {fieldGuide} from './fieldguide.js?v=glass1';
import {record} from './records.js?v=crest1';
import {route,slot,roadZ,inletZ,seaward,together,stopNo,badgeNo,pullouts,sameStop,shoulder,jeepRange,eyeLine,seatOffset} from './route.js?v=tidal1';
import * as T from 'three';
import {V,group,smooth,mix} from '../cretaceous/field.js';
import {headset} from './headset.js?v=gate1';
import {valley,bank} from './valley.js?v=cove1';
import {trailSeconds,trailSeat,walkSeat,walkFocus,openSand} from './promenade.js?v=cove1';
import {chapters} from './tide.js?v=cove1';
import {visitorPoint,visitorLook,stepIndex,stepTarget,tipStone,lastStone,along,pointAt} from './point-trail.js?v=cove1';
import {pointArrival} from './rock-hop.js?v=cove1';
import {soundscape} from './sound.js?v=coast2';
import {mixer} from './safari-mixer.js?v=holo1';
import {gestures} from './zoom.js';
const audio=soundscape({audition:new URLSearchParams(location.search).get('soundcheck')==='1',
  sunbreak:new URLSearchParams(location.search).get('score')==='sunbreak',
  onTrack:title=>{trackTitle=title;showMusic()}});
import {createJeep} from './jeep.js?v=ginkgo1';
import {build,stops,load} from './families.js?v=cove1';
import {cockpit} from './cockpit.js?v=cove1';

const $=s=>document.querySelector(s),canvas=$('#world');
const scene=new T.Scene(),rig=group(scene),camera=new T.PerspectiveCamera(52,1,.035,350);
rig.add(camera);
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:!standalone})}
catch(error){
 window.zooLoad.report('3D is unavailable in this browser.',true);
 throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.12:1.5));
// Shared finale links can go straight into the meadow. Constructing the
// road here used to fetch, compile and draw the forest and the last family
// before even starting to download the dinosaurs in the requested scene.
const car=createJeep(scene);
const scanner=dashboard(car),wheel=helm(car,renderer.xr);
let page='',lastGround='';
let weather,markers;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const ring=new T.Mesh(new T.RingGeometry(.17,.21,40),new T.MeshBasicMaterial({color:0xffdd84,side:T.DoubleSide}));
ring.rotation.x=-Math.PI/2;scene.add(ring);
const veil=new T.Mesh(new T.SphereGeometry(.23,16,10),new T.MeshBasicMaterial({color:0x071914,transparent:true,depthTest:false,side:T.BackSide,fog:false}));
veil.renderOrder=1000;rig.add(veil);
let outing=null,afterFade=null,homeward=false;
let soundPanel=null;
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
if(galleryPreview)document.head.insertAdjacentHTML('beforeend','<style>header,footer,aside,#scale,#controls,#flight-tools{visibility:hidden!important}</style>');
let target=V(),pointer=null,hover=null;
let coast=false,follow=false,began=0,perch=0;
const keys=new Set(),seat=V(),stride=V();
const cache=[],loaded=[],ground=new T.Plane(V(0,1,0),0),caster=new T.Raycaster();
const xr=()=>renderer.xr.isPresenting;
// Local WebXR already adds the visitor's real head movement. Raise only
// the low observation points, once per placement, in world metres.
const groundLift=.3048;
function liftLowView(){
 if((!coast||view!=='ground')&&['ground','side','baby'].includes(view)&&rig.position.y<=.68+1e-5)
   rig.position.y+=groundLift;
}
const spec=()=>stops[i];
// While driving, show the incoming record after passing the halfway point.
// Failed loads and cancelled clicks never change the active field guide.
function guideStop(){
 if(outing){
   const id=outing.data.id;
   return {id,spec:stops[id],page:fieldNote(id),section:outing.name};
 }
 const id=trip?.approaching?trip.k:i;
 return {id,spec:stops[id],approaching:id!==i};
}
const guide=fieldGuide($('header a'),guideStop);
$('#profile').onclick=()=>guide.open();
function guideRecord(){
 const g=guideStop();
 return g.page??record(g.id,g.spec);
}
function refreshGuide(){
 guide.refresh();
 if(dash.reading)dash.updateGuide(guideRecord());
}
let invited=false,routePage=-1,mixing=false;
const number=badgeNo;
async function get(k){
 if(!weather){
   weather=valley(scene,renderer);
   markers=wayside(scene,stops);
 }
 await Promise.all(together(k).map(loadOne));
 return loaded[k];
}
function showFamily(k){
 const active=k==null?[]:together(k);
 loaded.forEach((o,j)=>{o.root.visible=active.includes(j)});
}
function loadOne(k){
 return cache[k]??=build(k,weather.ocean).then(obj=>{
   loaded[k]=obj;obj.root.visible=false;scene.add(obj.root);obj.root.updateMatrixWorld(true);return obj;
 }).catch(e=>{cache[k]=null;throw e});
}
function status(msg='',waiting=false){
 const label=$('aside');
 label.hidden=!msg;label.textContent=msg;
 if(waiting)label.prepend($('#startup .march').cloneNode(true));
}
function buttonsVR(title,settings={}){
 const muted=$('#sound').getAttribute('aria-pressed')!=='true';
 const options={i,coast,view,muted,next:stops[route[slot(i)+1]]?.title,first:slot(i)===0,
   canFollow:!$('#follow').hidden,...settings};
 const sheet=fieldMenu(page,options);
 const crossing=view==='rocks'&&coast&&!outing;
 const row=crossing?[...(perch===lastStone?[]:[['rockHop',perch===tipStone?'Hop back':'Hop']]),['beachNow','Beach'],...homeRow.slice(1)]:
   options.canFollow?[['follow','To beach'],...homeRow]:homeRow;
 dash.set(title,row,{sheet,stats:!outing&&view==='jeep'?guideRecord():null,
   note:crossing?perch===lastStone?'Back on sand · Beach returns to the family':
     perch>=tipStone?'Follow the gold tracks to shore · Beach goes straight back':'Point at a gold footprint and pinch to hop':settings.note});
}
function sync(){
 const seated=!outing&&view==='jeep';
 $('#profile').hidden=$('#era-strip').hidden=!seated;
 if(!outing)scanner.set(guideRecord());
 const hear=$('#sayName');
 hear.disabled=busy||!audio.levels.guide||$('#sound').getAttribute('aria-pressed')!=='true';
 hear.title=hear.disabled?'Turn on sound and Guide volume to hear the name':'Hear this name';
 const walking=xr()&&!outing&&!busy&&['baby','ground','river','side','hatch','walk','rocks'].includes(view);
 if(walking&&view!=='ground')lastGround=i+'-'+(coast?'beach-':'')+view;
 dash.anchor(walking?lastGround||('stop-'+i):null,view==='rocks'?rig.position.y-1.46:0);
 if(!walking)lastGround='';
 if(busy)page='';

 if(mixing&&xr()){
   dash.set('Sound mix · Tap to change',mixPanel.buttons());
   return;
 }
 if(!outing?.vehicle)controls.sync(null);
 $('#airlift').hidden=outing?.key!=='finale'||!!outing.vehicle;
 $('header a').href='guide.html'+href(i);
 $('#map-tool').disabled=$('#guide-map').disabled=$('#explore').disabled=$('#choose').disabled=busy;
 $('#hold').hidden=!outing;$('#explore').hidden=!!outing;
 $('#back').textContent=booking?'Cancel':outing?'← Jeep':'←';
 $('#back').setAttribute('aria-label',booking?'Cancel side trip':outing?'Back to Jeep':'Previous stop');
 $('#back').disabled=!booking&&busy;
 document.body.classList.toggle('booking',!!booking);
 $('#beachNow').hidden=!!outing||busy||!coast||view!=='rocks';
 $('#rockHop').hidden=$('#beachNow').hidden||perch===lastStone;
 $('#rockHop').textContent=perch===tipStone?'Hop back →':'Hop →';
 if(outing)return syncVisit();
 const title=stopNo(i)+' / '+pullouts.length+'   ·   '+spec().title;
 $('small').textContent='Stop '+number(i)+' / '+pullouts.length+'   ·   '+habitat(i).name;
 $('h1').textContent=$('h3').textContent=spec().title;
 $('#fact').textContent=spec().fact;
 const tips={
   trail:'Following Amber to the beach',
   rocks:perch===lastStone?'Back on sand!  ·  Rejoin the family at the beach':
     perch===tipStone?'You made it!  ·  Hop back with the babies':
     perch>tipStone?'Follow the gold tracks back to shore':
     'Tap a golden footprint to hop  ·  Drag to look around',
   walk:'Walk around the point to find Dad and the fossils',
   ground:'Drag to look around  ·  Tap the sand to move',
   river:'Tap the sand to move  ·  Explore to walk with the family'
 };
 const beachInvite=invited&&!coast&&!busy&&i===3&&view!=='hatch';
 $('#tip').textContent=beachInvite?'Follow Amber to the T. rex playground on the beach.':coast&&tips[view]?tips[view]:
   view==='river'?(i===18?'Watch the smaller sail · Tap Shore to replay':i===15?'Watch the pair touch down · Tap Landing to replay':i===17?'Watch the young glider come in to land  ·  River to replay':'Watch the water’s edge  ·  Tap River to replay the walk'):
   view==='jeep'?(loaded[i]?.hint??'Pinch or scroll to zoom'):
   view==='side'&&i===3&&!coast?'Watch Amber follow a scent across the road.':'Drag to orbit  ·  Open Explore to return';
 const pull=sameStop(i,route[slot(i)+1]);
 $('#next').textContent=slot(i)===stops.length-1?'Finale →':pull?'Pull forward →':'Next stop →';
 $('#previous').disabled=busy||slot(i)===0;
 $('#back').disabled=!booking&&$('#previous').disabled;
 $('#river').lastChild.textContent=i===3?'Beach':i===18?'Shore':i===15?'Landing':'River';
 $('#baby').lastChild.textContent=i===3?'Play':i===4?'Chicks':'Baby';
 $('#side').lastChild.textContent=i===3&&!coast?'Forest':'Side';
 $('#moments').hidden=!coast;
 $('#jeep').lastChild.textContent=coast?'Back to Jeep':'Jeep';
 $('#walk').setAttribute('aria-pressed',String(view==='walk'));
 $('#rocks').setAttribute('aria-pressed',String(view==='rocks'));
 $('#hatch').hidden=i!==3||coast;
 $('#follow').hidden=!beachInvite;
 $('#hatch').setAttribute('aria-pressed',String(view==='hatch'));
 $('#motion').setAttribute('aria-checked',String(!instant));
 $('#music').setAttribute('aria-checked',String(audio.musicEnabled));
 for(const id of ['jeep','baby','side','river'])$('#'+id).setAttribute('aria-pressed',String(id===view));
 $('#chirp').hidden=busy||!loaded[i]||coast;
 if(trip){
   $('#next').textContent=trip.skipping?'Arriving…':'Jump →';
   const shown=trip.approaching?trip.k:i;
   $('small').textContent='Stop '+number(shown)+' / '+pullouts.length+'  ·  '+habitat(shown).name;
   $('h1').textContent=stops[shown].title;
   $('#tip').textContent=trip.ridge&&!trip.skipping?'Look up for two Velociraptors leaping across the road.':
     'Jeep route  ·  Destination '+number(trip.goal)+'  ·  '+stops[trip.goal].title;

 }
 $('#next').disabled=busy&&(!trip||trip.skipping);
 if(showRoadMap())return;
 dash.showMap(-1);
 if(!busy)buttonsVR(title);
 else dash.set(trip?.manual?'Driving to '+stops[trip.goal].title:$('aside').textContent,
   booking?[['back','Cancel']]:trip&&!trip.skipping?[['skip','Jump']]:[],
   {manual:trip?.manual?wheel:null,note:trip?.manual?'Grip wheel · Push throttle · Release to stop':''});
}
// Give the calf room on the left without pulling back from the adult.
// For the very low chicks, use the passenger sightline over the open
// door instead of looking across the empty seat and the rear-view mirror.
const roadView=id=>roadLens(id,stops[id],camera.aspect);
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
function landOnStone(index,first=false){
 const {root,stone}=loaded[3];
 const v=visitorPoint(index);
 stone(index);perch=index;
 rig.position.copy(root.localToWorld(v.clone()));rig.position.y+=1.46;
 target.copy(root.localToWorld(visitorLook(index,first)));
 follow=false;
 // If the guest gets to the point first, watch the family come up the
 // path. A drag hands back control, and headsets never pan automatically.
 if(index===tipStone&&!xr()&&t-began<pointArrival){
   pointFamily();
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)follow='point';
 }
 // Never turn or bob the viewer in the headset on a hop. A deliberate
 // teleporter fades to black and restores the same heading on landing.
 if(first||!xr())aim();
 hover=null;ring.visible=false;
}
function pointFamily(){
 const {root,sound}=loaded[3];
 const family=seat.copy(sound.body).lerp(sound.chick,.33).lerp(sound.pepper,.32);
 const p=root.worldToLocal(family);
 target.copy(root.localToWorld(pointAt(along(p.x,p.z)+1.03,1.15,1.53)));
}
function takeStep(index){
 if(outing||view!=='rocks'||!coast||busy||fade||index===perch||index<0||index>lastStone)return;
 blink(()=>{landOnStone(index);sync()});
}
function place(mode,point,publish=true){
 if(i!==3&&view==='river'&&mode!=='river')loaded[i].settle(t);
 if(coast&&i===3&&(view==='trail'||view==='rocks')&&mode!=='jeep')loaded[3].arrive(t);
 clearZoom();view=mode;follow=false;keys.clear();
 if(mode==='jeep'||mode==='hatch')invited=false;
 const {adult,young,distance}=spec(),root=loaded[i].root;
 coast=i===3&&(['river','walk','trail','rocks'].includes(mode)||(coast&&mode!=='jeep'&&mode!=='hatch'));
 if(i===3){
   loaded[i].coast(coast);
   loaded[i].exploring(!coast&&(mode==='side'||mode==='ground'),t);
 }
 const local=(x,y,z)=>root.localToWorld(V(x,y,z));
 const [h,x,z]=young;
 car.visible=mode==='jeep'||mode==='trail';
 car.position.set(shoulder(i)+cabinOffset(i),0,roadZ(i));car.rotation.set(0,homeward?-Math.PI:0,0);
 target=local(0,lookHeight(spec()),0);
 if(mode==='jeep')rig.position.set(eyeLine(i),seatHeight,car.position.z);
 if(mode==='baby'){
   if(!coast)loaded[i].settle(t);
   if(spec().key){
     target=local(x,h*.64,z);
     rig.position.copy(local(x,Math.max(xr()?1:.38,h*.85),z+Math.max(1.52,h*3.24)));
     if(!['pachy','stego','micro','maia','quetzal','spino'].includes(spec().key)){
       follow=!xr()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
       target=local(0,h*.62,z);
       rig.position.copy(local(0,Math.max(xr()?1:.46,h*.95),z+Math.max(2.15,h*(follow?3.18:4.15))));
     }
     if(i===15){
       target=local(-2.18,.92,2.64);rig.position.copy(local(-2.05,1.07,5.81));
     }
     if(i===18){
       target=local(0,.65,3.6);rig.position.copy(local(0,1.23,11.2));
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
   if(i===3&&!coast&&!xr()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)follow='scent';
 }
 if(i===17&&['jeep','baby','side'].includes(mode)){
   const pan=!xr()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
   const z=roadZ(i);
   if(mode==='side'||(!pan&&mode==='baby')){
     rig.position.set(-2.79,1.74,z+3.94);target.set(-2.43,3.76,z-5.3);
   }else if(mode==='baby'){
     rig.position.set(-2.72,2.31,z-1.81);target.set(.92,3.76,z-6.72);
     follow='gliders';
   }else{
     target.set(pan||xr()?1.52:-2.45,3.91,z-5.54);
     if(pan)follow='gliders';
   }
 }
 if(point)rig.position.copy(point).y=coast?1.46:seated;
 if(xr())liftLowView();
 if(mode==='walk'||mode==='trail'){
   began=t;crack=Infinity;
   loaded[3].excursion(mode,t);rideAlong();
   if(mode==='walk')target.copy(root.localToWorld(seat.set(8.6,1.55,0)));
 }
 if(mode==='rocks'){
   began=t;crack=Infinity;
   loaded[3].excursion('rocks',t);landOnStone(0,true);
 }
 angle=Math.atan2(rig.position.x-target.x,rig.position.z-target.z);
 radius=Math.hypot(rig.position.x-target.x,rig.position.z-target.z);
 aim();
 if(mode==='jeep'&&i!==17){rig.rotation.y=jeepYaw(i);pitch-=.044}
 if(mode==='trail'||mode==='walk'){
   rig.rotation.y=root.rotation.y;pitch=mode==='trail'?.042:.108;
   if(mode==='walk'&&!xr()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)follow='walk';
 }
 hover=null;resize();sync();
 if(publish&&!busy&&!galleryPreview)address(i,spec().title,locationView(mode));
}
function resize(){
 if(xr())return;
 if(outing){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);return}
 const prior=view==='jeep'&&!trip?jeepYaw(i):0;
 camera.aspect=innerWidth/innerHeight;
 if(view==='jeep'&&!trip)rig.rotation.y+=jeepYaw(i)-prior;
 camera.fov=view==='jeep'?roadView(i):fieldOfView(spec().key,camera.aspect,false);
 if(view==='rocks')camera.fov=T.MathUtils.clamp(Math.atan(.875/camera.aspect)*360/Math.PI,75,99);
 if(view==='walk')camera.fov=T.MathUtils.clamp(Math.atan(1.15/camera.aspect)*360/Math.PI,62,99);
 camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
}
function blink(fn){fade={start:t,fn}}
function jump(mode,p){
 if(outing)return;
 if(view==='rocks'&&mode==='ground'&&p)return takeStep(stepIndex(loaded[3].root,p));
 if(!busy&&!fade&&(mode!=='hatch'||i===3)){
   const replay=mode==='jeep'&&view==='jeep';
   if(replay)invited=false;
   blink(()=>{place(mode,p);if(replay)loaded[i].arrive(t)});
 }
}
function arrive(k,push=true){
 wheel.stop();
 trip?.ridge?.end();
 const continuing=trip&&!trip.skipping&&trip.goal!==k;
 const goal=trip?.goal,heading=rig.rotation.y;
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
   o.releasePass?.();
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
   if(xr()||homeward)rig.rotation.y=heading;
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
async function travel(goal,rolling=false,restart=false,manual=false){
 if(!stops[goal]||i===goal||busy||fade)return;
 busy=true;window.speechSynthesis?.cancel();
 const drive=manual||!instant&&!restart,k=drive?nextLeg(i,goal):goal;
 if(!loaded[k])status('Finding '+stops[k].title+'…',true);sync();
 try{
   const bay=drive&&seaward(i,k),reverse=drive&&slot(k)<slot(i);
   await get(k);
   function start(){
     homeward=reverse;
     if(view==='jeep')car.rotation.y=homeward?-Math.PI:0;
     if(!drive)return arrive(k);
     if(view!=='jeep')place('jeep',null,false);else clearZoom();
     const pull=sameStop(i,k);
     if(!pull)for(const j of together(k))loaded[j].settle();
     const {distance}=stops[k],scale=loaded[k].root.scale.y;
     const endPitch=Math.atan2(lookHeight(stops[k])*scale-seatHeight,jeepRange(k,distance))-.044;
     const yaw=Math.atan2(Math.sin(rig.rotation.y),Math.cos(rig.rotation.y));
     trip={start:t,k,goal,rolling,manual,pitch,yaw,endPitch,bay,pull,seconds:bay?(i===7||k===7?10.9:7.6):pull?3.94:6.5};
     if((i===4&&k===0)||(i===0&&k===4)){
       trip.seconds=passSeconds;
       trip.ridge=loaded[4].crossing();
       scene.add(trip.ridge.root);
       trip.ridge.begin();
       trip.ridge.tick(t,0,reverse,manual,0);
     }
     if(manual){
       wheel.start(Math.abs(roadZ(i)-roadZ(k)));
       rig.position.x=car.position.x;rig.rotation.y=car.rotation.y;
     }
     status(roadMessage());sync();
   }
   if(!manual&&drive&&view==='jeep'&&homeward===reverse)start();else blink(start);
 }catch(e){
   console.error(e);busy=false;status('Connection lost. Try again.');sync();
 }
}
async function skipDrive(){
 if(!trip||trip.skipping||fade)return;
 const {goal}=trip;
 trip.skipping=true;
 status('Finding '+stops[goal].title+'…',true);sync();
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
 if(outing||busy||fade||view==='trail'||(!coast&&view==='river'))return;
 if(view==='rocks')return stepTarget(loaded[3].root,ray,perch);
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
 if(i===3){
   const v=loaded[3].root.worldToLocal(hit.clone());
   if(v.x<-.95&&v.z> -6.48&&v.z<2.36)return;
 }
 return hit;
}
function onFoot(dt){
 if(!coast||busy||fade||xr()||!keys.size||view==='trail'||view==='rocks'||$('dialog:modal'))return;
 const x=+keys.has('d')-keys.has('a'),z=+keys.has('s')-keys.has('w');
 if(!x&&!z)return;
 const root=loaded[3].root;
 stride.set(x,0,z).normalize().applyQuaternion(rig.quaternion).multiplyScalar(Math.min(dt,.09)*2.6).add(rig.position);
 root.worldToLocal(stride);
 if(view!=='ground'&&view!=='walk'&&!openSand(stride)){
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
 if(!e.isTrusted||e.target.closest?.('#sound'))return;
 if(soundChosen)audio.resume();
 else if(!e.target.closest?.('#soundcheck,#open-soundcheck,#mix'))actions.sound();
}
for(const event of ['click','pointerup','keydown'])window.addEventListener(event,firstSound,true);
// A side trip temporarily borrows the Jeep, camera and XR dashboard.
// Return them before disposing of the independent habitat's resources.
let booking=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function tourOptions(dt=0){
 return {aspect:camera.aspect,renderer,car,xr:xr(),reduced:reduced.matches,controls:controls.sample(dt)};
}
function release(){
 if(!outing)return;
 if(outing.key==='finale'){
   camera.near=.035;camera.far=350;camera.updateProjectionMatrix();
 }
 scene.add(car,rig);outing.dispose();outing=null;
 clearZoom();
 document.body.classList.remove('on-tour','finished');
 $('#farewell').hidden=true;
}
function cancelBooking(){
 if(!booking)return;
 booking=null;busy=false;status();sync();
 if(!outing&&!loaded[i])backToRoad();
}
async function visit(key,chapter='',push=true){
 if(busy||fade||!isOuting(key))return;
 if(key===outing?.key)return seek(()=>outing.restart(chapter));
 if(key==='submarine')audio.prepareDive();
 const ticket=booking={};
 busy=true;routePage=-1;
 window.speechSynthesis?.cancel();
 const label='Opening '+outings[key].name;
 status(label+'…',true);sync();
 try{
   const prepared=await excursion(key,load,chapter,(n,total)=>{
     if(booking!==ticket)return;
     const text=n<total?'Gathering the herd · '+n+' of '+total:'Opening the meadow…';
     window.zooLoad.report(text);
     const label=$('aside');
     if(label.lastChild?.nodeType===Node.TEXT_NODE)label.lastChild.data=text;
   });
   if(ticket!==booking){prepared.dispose();return}
   const enter=()=>{
     if(ticket!==booking){prepared.dispose();return}
     release();clearZoom();
     if(view!=='jeep')place('jeep',null,false);
     keys.clear();follow=false;hover=null;ring.visible=false;
     outing=prepared;outing.scene.add(car,rig);
     if(outing.key==='finale'){
       camera.near=.09;camera.far=2700;camera.updateProjectionMatrix();
     }
     outing.update(0,tourOptions());
     booking=null;busy=false;status();sync();refreshGuide();
     if(!galleryPreview)address(i,outing.name,key,push,outing.chapter);
   };
   if(push)blink(enter);else enter();
 }catch(error){
   if(ticket!==booking)return;
   console.error(error);
   if(!push&&!loaded[i])throw error;
   cancelBooking();status('Could not open '+outings[key].name+'. ');
   const retry=document.createElement('button');retry.textContent='Try again';
   retry.onclick=()=>visit(key,chapter);$('aside').append(retry);
 }
}
async function backToRoad(goal=i,restart=false,from=i){
 if(busy||fade||(!outing&&loaded[i]))return;
 if(!loaded[from]){
   const ticket=booking={};
   busy=true;status('Bringing the Jeep around…',true);sync();
   try{await get(from)}catch(e){
     if(ticket!==booking)return;
     booking=null;busy=false;sync();console.error(e);
     status('Could not reach the Jeep. ');
     const retry=document.createElement('button');retry.textContent='Try again';
     retry.onclick=()=>backToRoad(goal,restart,from);$('aside').append(retry);
     return;
   }
   if(ticket!==booking)return;
   booking=null;busy=false;status();
 }
 blink(()=>{
   release();
   homeward=!instant&&!restart&&slot(goal)<slot(from);
   const stay=goal===from;
   arrive(from,stay);
   if(!stay){
     // Wait until the blink releases the navigation guard.
     afterFade=()=>travel(goal,false,restart);
   }
 });
}
function seek(fn){
 if(busy||fade||!outing)return;
 blink(()=>{
   clearZoom();outing.yaw=outing.pitch=0;fn();
 });
}
function hold(){
 if(!outing||busy||fade)return;
 if(outing.over)return outing.key==='finale'?backToRoad(route[0],true):seek(()=>outing.restart());
 outing.pause();sync();
}
function showRoadMap(){
 if(busy||routePage<0||!xr())return false;
 const k=route[routePage];
 dash.showMap(routePage,slot(i));
 dash.set(number(k)+'  ·  '+stops[k].title+'  ·  '+habitat(k).name,[
   ['prevPin','←'],['nextPin','→'],['goPin','Jump'],['closeMap','Done']]);
 return true;
}
function syncVisit(){
 const {name,data,over,index,chapterCount,paused,last}=outing;
 const driver=outing.vehicle;
 const meadow=outing.key==='finale';
 if(!booking&&meadow){
   $('#back').textContent=driver?.mode==='drive'?'← Park':'Jeep';
   $('#back').setAttribute('aria-label',driver?.mode==='drive'?'Return to park road':'Drive the meadow in the Jeep');
 }
 for(const id of ['routes','airlift','cabin','land'])$('#'+id).disabled=busy;
 const finale=over&&outing.key==='finale';
 const play=finale?'Start over':paused?'Play':'Pause';
 $('#hold').hidden=over&&!finale;
 const next=last?'Replay ↻':'Next →';
 document.body.classList.add('on-tour');
 document.body.classList.toggle('finished',finale);
 $('small').textContent=name+'    ·    '+(index+1)+' / '+chapterCount;
 $('h1').textContent=data.title;$('#tip').textContent=data.hint;
 $('#hold').textContent=play;$('#hold').disabled=busy;
 $('#next').textContent=next;$('#next').disabled=busy;
 $('#follow').hidden=true;
 if(driver)controls.sync(driver);
 if(showRoadMap())return;
 dash.showMap(-1);
 if(busy)dash.set($('aside').textContent,[['back','Cancel']]);
 else buttonsVR(finale&&!data.family?'Fin':data.title,{driver,outing:outing.key,play:$('#hold').hidden?null:$('#hold').textContent,
   landing:driver?.mode==='flight'&&!driver.onPad&&!driver.returning,replay:last});

}
// Leave the visitor's zoom untouched. Reframe only the scripted camera
// while a record covers the left (or, in portrait, lower) part of the view.
function frameBesideGuide(dt,shot){
 const card=$('#field-card');
 const low=innerWidth<=650&&innerHeight>=innerWidth;
 const showing=card.open&&camera.zoom===1;
 const fraction=showing?(low?.37:Math.min(.44,390/innerWidth)):0;
 const w=reduced.matches?1:1-Math.exp(-dt*8);
 outing.gutter+=(fraction-outing.gutter)*w;
 const offset=Math.atan(Math.tan(shot.fov*Math.PI/360)*outing.gutter*(low?1:camera.aspect));
 rig.rotation.y=shot.yaw+outing.yaw+(low?0:offset);
 pitch=T.MathUtils.clamp(shot.pitch+outing.pitch-(low?offset:0),-1.39,1.39);
 camera.position.set(0,0,0);camera.rotation.set(pitch,0,0);
 if(camera.fov!==shot.fov){camera.fov=shot.fov;camera.updateProjectionMatrix()}
}
function tickConsole(seat){
 dash.dock(scanner.tick(t,!outing&&view==='jeep',xr()?seat:null));
 return dash.tick();
}
function playVisit(dt){
 const opts=tourOptions(dt);
 const frozen=fade||busy||routePage>=0||$('#stops').open||$('#routes-panel').open&&!mixPanel.open||
   soundPanel?.open&&!mixPanel.open||!xr()&&document.hidden;
 const changed=outing.update(frozen?0:dt,opts);
 const shot=outing.data;
 if(changed){
   sync();refreshGuide();
   if(!galleryPreview)address(i,outing.name,outing.key,false,outing.chapter);
 }
 rig.position.copy(shot.position);
 if(outing.vehicle)controls.telemetry(outing.vehicle);
 if(xr()){
   rig.rotation.y=shot.xrYaw??0;
   rig.position.y=shot.eyeLevel??1.62;
 }else{
   frameBesideGuide(dt,shot);
 }
 const sign=$('#farewell');
 sign.hidden=!shot.fin||xr();
 if(shot.fin)sign.style.opacity=shot.fin;
 veil.position.copy(camera.position);
 tickConsole(outing.vehicle?.mode==='drive'?'meadow':null);
 audio.identify(shot.id,!frozen&&!outing.paused&&!outing.over);
 audio.tick(xr()?dash.listener:camera,5,bank,false,null,outing.paused||frozen?null:shot.voices,
   outing.paused||frozen?0:shot.drive,outing.key,shot.rotor,shot.water,outing.vehicle?.mode,xr()||outing.vehicle?.inside,shot.scoreTime);
 renderer.render(outing.scene,camera);
}
const menu=$('#expedition');
illustrate(menu,paths);
const planner=$('#routes-panel');
// One mix for both the Jeep and the helicopter, without another HUD button.
const levels=[];
let trackTitle='',musicVolume=64;
function showMusic(){
 $('#music').setAttribute('aria-checked',String(audio.musicEnabled));
 for(const slider of levels){
   slider.value=audio.musicEnabled?musicVolume:0;
   slider.previousElementSibling.textContent=audio.musicEnabled?trackTitle:'Off';
 }
}
try{
 const saved=Number(localStorage.getItem('zoo.musicLevel'));
 if(saved>0&&saved<=100)musicVolume=saved;
}catch{}
audio.setMusic(musicVolume/100);
function setVolume(level){
 if(level){
   musicVolume=level;audio.setMusic(level/100);
   try{localStorage.setItem('zoo.musicLevel',String(level))}catch{}
 }
 if(!!level!==audio.musicEnabled)actions.music(true);
 else showMusic();
}
const mixPanel=mixer(audio,{
 music:()=>audio.musicEnabled?musicVolume:0,setMusic:setVolume,onChange:key=>{if(key==='guide')sync()}
});
function musicSlider(before){
 const label=document.createElement('div');
 label.className='music-level';
 label.innerHTML=(before.parentElement===menu?'Volume':'Music')+' <span></span><input type="range" min="0" max="100" value="64" aria-label="Music volume">';
 const slider=label.querySelector('input');
 levels.push(slider);
 slider.oninput=()=>setVolume(+slider.value);
 mixPanel.addButton(label);
 before.before(label);
}
musicSlider(menu.querySelector('.tour'));
musicSlider(planner.querySelector('nav'));
showMusic();
const actions={
 rocks:()=>{if(i===3&&coast)jump('rocks')},
 rockHop:()=>{if(view==='rocks'&&coast)perch===lastStone?jump('river'):takeStep(perch+1)},
 beachNow:()=>{if(view==='rocks'&&coast&&!outing)jump('river')},
 drive:()=>travel(route[slot(i)+1],false,false,xr()),
 jump:()=>travel(route[slot(i)+1],false,true),
 skip:skipDrive,
 parkJump:()=>backToRoad(i,true,i),
 meadowDrive:()=>visit('finale','drive'),
 groundNear:()=>jump('side'),
 sayName:()=>{
   if(!audio.levels.guide||$('#sound').getAttribute('aria-pressed')!=='true'){
     if(xr()){dash.dismiss();page='audioPage';sync()}return
   }
   audio.resume();audio.pronounce(guideRecord().id);
 },
 mixPanel:()=>{mixing=true;sync()},
 mixDone:()=>{mixing=false;sync()},
 airlift:()=>visit('finale','flight'),
 land:()=>{outing?.vehicle?.land();sync()},
 resetView:()=>{if(outing)outing.yaw=outing.pitch=0;clearZoom()},
 cabin:()=>{
   const d=outing?.vehicle;
   if(d?.mode==='flight')seek(()=>{d.inside=!d.inside});
 },
 routes:async()=>{
   const current=outing?.vehicle;
   if(!current||busy||fade||planner.open)return;
   const {locate}=await import('./meadow-map.js?v=coast2');
   if(outing?.vehicle!==current||planner.open)return;
   locate(planner,current,name=>{actions.resetView();current.aim(name);sync()});
 },
 'park-map':()=>{planner.close();openMap(i,$('#map-tool'))},
 'return-trip':()=>{planner.close();backToRoad(route[0],false,route.at(-1))},
 watch:()=>{planner.close();visit('finale')},
 route:()=>{if(!busy){routePage=slot(i);sync()}},
 closeMap:()=>{routePage=-1;sync()},
 prevPin:()=>{routePage=(routePage+route.length-1)%route.length;sync()},
 nextPin:()=>{routePage=(routePage+1)%route.length;sync()},
 goPin:()=>{
   if(routePage<0||busy||fade)return;
   const k=route[routePage];
   actions.closeMap();
   if(outing)backToRoad(k,true,k);
   else if(k===i){if(view!=='jeep')jump('jeep')}
   else travel(k,false,true);
 },
 guide:()=>dash.guide(guideRecord()),explore:()=>{
 if(xr()){page=page?'':'openMore';sync()}
 else{
   $('#expeditions').open=!coast&&innerHeight>755;
   menu.showModal();menu.scrollTop=0;
 }
},follow:()=>jump(instant?'river':'trail'),chirp:()=>{if(!busy)loaded[i]?.chirp(t)},sound:()=>{
   soundChosen=true;
   try{
     const active=audio.toggle();
     $('#sound').setAttribute('aria-pressed',String(active));
     $('#sound').title=(active?'Mute sound':'Turn on sound')+' · Hold for mix (B)';sync();
   }catch{$('#sound').title='Audio unavailable'}
 },music:(fromSlider=false)=>{
   const on=audio.toggleMusic();
   showMusic();
   $('#music').setAttribute('aria-checked',String(on));
   if(!fromSlider&&on&&$('#sound').getAttribute('aria-pressed')!=='true')actions.sound();
   else sync();
 },next:()=>{
   if(outing)return seek(()=>outing.next());
   if(trip)return skipDrive();
   if(slot(i)===route.length-1)return visit('finale');
   travel(route[slot(i)+1]);
 },back:()=>booking?cancelBooking():outing?.key==='finale'&&outing.vehicle?.mode!=='drive'?visit('finale','drive'):
     outing?backToRoad():travel(route[slot(i)-1],false,xr()),hold,motion:switchDrive,
 cycle:()=>outing?hold():jump(view==='jeep'?'baby':view==='baby'?'side':'jeep')};
for(const key of Object.keys(outings))actions[key]=()=>visit(key);
for(const id of ['jeep','baby','side','river','hatch','walk'])actions[id]=()=>jump(id);
// Keep both pads in frame while Cobalt crosses the sand. The tripod stays
// still. Only the lens pans, and any drag hands control to the visitor.
function frameDad(first=false){
 const {root,sound}=loaded[3];
 const u=first?chapters.visit:sound.time;
 const fraction=smooth(u,30.9,37.2);
 const lift=.55*(smooth(u,32.7,34.78)-smooth(u,35.9,37.2));
 const x=first||u<22?-33:Math.min(-4.5,sound.west.x+2);
 // Ease the pan off the headland toward his path, then open on both
 // parents as he leans down. Reduced motion gets one static wide shot.
 const focus=follow==='father'||xr()?mix(mix(-33,x,smooth(u,22,26)),-.55,fraction):-.55;
 target.copy(root.localToWorld(seat.set(focus,2.03+lift,-.57)));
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
   frameDad(true);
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
const controls=vehicleInput(()=>outing,renderer,actions);
const dash=cockpit(renderer,rig,key=>{
 if(key==='retry'){if(opening)$('#retry').click();return}
 if(key.startsWith('level-')){mixPanel.cycle(key.slice(6));sync();return}
 if(key.startsWith('station')&&routePage>=0){
   routePage=Number(key.slice(7));actions.goPin();return;
 }
 if(pages.has(key)||key==='backMore'||key==='closeMenu'){
   page=key==='backMore'?'openMore':key==='closeMenu'||page===key?'':key;
   dash.dismiss();sync();return;
 }
 if(key!=='guide'&&key!=='sayName')dash.dismiss();
 if(page){page='';sync()}
 actions[key]?.();
},landing,p=>jump('ground',p),pin=>{
 if(routePage>=0&&!busy&&pin!==routePage){routePage=pin;showRoadMap()}
});
for(const [id,fn] of Object.entries(actions))if($('#'+id))$('#'+id).onclick=fn;
menu.addEventListener('click',e=>{
 if(e.target.closest('button[id]:not(#motion):not(#music)'))menu.close();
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
 if(e.key.toLowerCase()==='b'&&!xr()&&!e.repeat){mixPanel.show();return}
 if(e.key==='Escape'&&(booking||outing)){if(booking)cancelBooking();else if(outing?.vehicle?.mode==='flight')actions.back();else backToRoad();return}
 if(controls.keys(e))return;
 if(outing&&e.code==='Space'&&!e.repeat&&!e.target.closest?.('a,button')){e.preventDefault();hold();return}
 if(e.key==='Escape'&&coast){actions.jeep();return}
 if(view==='rocks'&&coast&&!outing&&['KeyW','KeyS','Space'].includes(e.code)&&!e.target.closest?.('input,textarea')){
   if(e.code==='Space'&&e.target.closest?.('button,a'))return;
   e.preventDefault();
   if(!e.repeat)e.code==='KeyS'?takeStep(perch-1):actions.rockHop();
   return;
 }
 if(coast&&['w','a','s','d'].includes(e.key.toLowerCase()))keys.add(e.key.toLowerCase());
 if(e.key.toLowerCase()==='m'&&!e.repeat&&!busy&&!xr())mapHere(document.activeElement);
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
 pointer={x:e.clientX,y:e.clientY,yaw:outing?.yaw??rig.rotation.y,angle,pitch:outing?.pitch??pitch};hover=null;
},
 move(e){
 if(!pointer){if(e.pointerType==='mouse')hover=cast(e);return}
 const dx=(e.clientX-pointer.x)/camera.zoom,dy=(e.clientY-pointer.y)/camera.zoom;
 if(Math.hypot(dx,dy)*camera.zoom>6)pointer.moved=true;
 if(!pointer.moved)return;
 if(outing){
   outing.yaw=pointer.yaw-dx*.005;
   outing.pitch=T.MathUtils.clamp(pointer.pitch-dy*.004,-1.28,1.28);
 }else if(view==='jeep'||view==='river'||(coast&&['ground','walk','trail','rocks'].includes(view))){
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
let opening=true,entrance,firstFrame;
function clearEntrance(){
 if(!entrance)return;
 if(rig.parent===entrance)scene.add(rig);
 dash.boarded();entrance=null;
}
renderer.xr.addEventListener('sessionstart',()=>{
 audio.session(renderer.xr.getSession());
 guide.dismiss();follow=false;hover=null;clearZoom();audio.setVisible(true);
 // An installed Quest launch has no initial click to unlock audio.
 if(!soundChosen)actions.sound();
 renderer.xr.getSession()?.addEventListener('selectstart',()=>audio.resume());
 // RAF can stop entirely while the system menu is open. Discard that
 // interval instead of applying a jump in the Jeep or helicopter.
 renderer.xr.getSession()?.addEventListener('visibilitychange',()=>clock.getDelta());
 if(!busy&&!outing)liftLowView();
 sync();
});
renderer.xr.addEventListener('sessionend',()=>{
 clearEntrance();clock.getDelta();
 routePage=-1;mixing=false;page='';
 if(trip?.manual){wheel.stop();arrive(i,false)}
 sync();
 audio.setVisible(onscreen);audio.session(null);
});
const launchInstalled=headset(renderer,()=>{
 resize();
 if(busy||outing)return;
 if(view==='rocks')landOnStone(perch);
 else place(view==='jeep'?'jeep':'side');
},()=>slug(i));
let onscreen=true;
new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;audio.setVisible(onscreen||xr())}).observe(canvas);
// Navigation stays available even if a mobile GPU loses the WebGL context.
// Keep a way out independent of drawing the 3D console.
window.addEventListener('pagehide',()=>{if(xr())dash.leave()});
function recover(){
 if(xr())dash.leave();
 const a=document.createElement('a');
 a.href='./'+href(i);a.textContent='Reload at the Jeep';a.style.color='white';
 status('3D paused. ');$('aside').append(a);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();recover()});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
const clock=new T.Clock();
renderer.setAnimationLoop(()=>{
 if((!onscreen||document.hidden)&&!xr()){clock.getDelta();return}
 const visibility=xr()&&renderer.xr.getSession()?.visibilityState;
 if(visibility&&visibility!=='visible'){clock.getDelta();return}
 if(opening){
   clock.getDelta();
   if(!xr())return;
   if(!entrance){
     entrance=new T.Scene();entrance.background=new T.Color(0x0d3534);
     veil.visible=false;entrance.add(rig);
   }
   dash.boarding($('#destination').textContent,$('#loading-note').textContent,!$('#recovery').hidden,reduced.matches);
   dash.tick();renderer.render(entrance,camera);
   firstFrame?.();
   return;
 }
 const dt=Math.min(xr()?.075:.5,clock.getDelta());t+=dt;
 if(fade){
   const u=(t-fade.start)/.36;
   if(u>=.5&&fade.fn){fade.fn();fade.fn=null}
   if(u>=1){fade=null;const then=afterFade;afterFade=null;then?.()}
   veil.material.opacity=Math.max(0,1-Math.abs(2*u-1));
 }
 veil.visible=!!fade;
 if(outing){playVisit(dt);return}
 if(!loaded[i]||!weather)return;
 if(trip&&!trip.skipping){
   const drive=trip.manual?wheel.tick(fade?0:dt):null;
   const u=drive?.u??Math.min(1,(t-trip.start)/trip.seconds),bend=trip.pull?0:Math.sin(Math.PI*u)**2;
   const bay=trip.bay;
   // Match the end and start velocities at a through stop. The middle
   // of the estuary stretch remains slow enough to see the smaller sail.
   const p=smooth(u)+.28*u*(1-u)*((trip.rolling?1-u:0)-(trip.goal!==trip.k?u:0));
   const f=drive?u:p;
   if(!trip.fetched&&trip.goal!==trip.k&&!standalone&&!xr()&&u>.48){
     trip.fetched=true;
     get(nextLeg(trip.k,trip.goal)).catch(()=>{});
   }
   // Each side of the bend belongs to one enclosure. The swimmers at
   // the inlet have their own stretch of water between two headlands.
   if(!trip.pull)showFamily(f<(bay&&i===18?.62:.39)?i:trip.k);
   rig.position.z=car.position.z=mix(roadZ(i),roadZ(trip.k),f);
   trip.ridge?.tick(t,u,homeward,trip.manual,wheel.speed);
   const look=steer(rig,car,rig.position.z,mix(cabinOffset(i),cabinOffset(trip.k),f),bend,mix(seatOffset(i),seatOffset(trip.k),f),homeward);
   if(drive){
     rig.position.x=car.position.x+=drive.drift;
     rig.position.z=car.position.z;
     rig.rotation.y=car.rotation.y;
   }
   if(!xr()){
     // A small suspension movement is confined to the visible hood.
     // Keep the seat steady, particularly in a headset.
     const parked=homeward&&trip.k!==trip.goal?-1.92:jeepYaw(trip.k);
     rig.rotation.y=mix(mix(trip.yaw,parked,f),look,bend);
     pitch=mix(mix(trip.pitch,trip.endPitch,f),-.12,bend);
     if(bay){
       const near=i===18?1-smooth(u,.1,.67):smooth(u,.28,.93);
       const center=-Math.atan2(12-rig.position.x,rig.position.z-inletZ);
       const start=-Math.atan2(12-eyeLine(i),roadZ(i)-inletZ);
       const difference=Math.atan2(Math.sin(trip.yaw-start),Math.cos(trip.yaw-start));
       rig.rotation.y=mix(rig.rotation.y,center+(i===18?difference*(1-smooth(u,0,.28)):0),near);
       pitch=mix(pitch,i===18?trip.pitch:trip.endPitch,near);
     }
     // Ease into the higher view of the long neck as the Jeep turns.
     // Compute both limits with the current aspect if a phone rotates.
     const from=roadView(i),to=roadView(trip.k);
     if(from!==to||trip.ridge){
       let fov=mix(from,to,f);
       if(trip.ridge&&!drive&&!reduced.matches){
         [rig.rotation.y,pitch,fov]=passView(u,homeward,rig.rotation.y,pitch,fov);
       }
       camera.fov=fov;
       camera.updateProjectionMatrix();
     }
   }
   if(u>=(bay&&i===18?.62:.5)&&u<1&&!trip.approaching){trip.approaching=true;sync();refreshGuide()}
   if(u===1&&!fade){
     if(drive)blink(()=>arrive(trip.k));else arrive(trip.k);
   }
 }
 if(coast&&(view==='trail'||view==='walk'))rideAlong();
 onFoot(dt);
 if(!xr()){camera.position.set(0,0,0);camera.rotation.set(pitch,0,0)}
 veil.position.copy(camera.position);
 markers(t,rig.position.x,rig.position.z,homeward);
 weather(t,rig.position.x,rig.position.z,view==='jeep'?null:target,trip?.bay&&loaded[18]?.root.visible?18:trip?trip.k:i,view==='river'&&!coast);
 loaded.forEach(o=>{
   if(o.root.visible)o.tick(t,dt,t-crack,rig.position);
 });
 if(i===3&&!coast&&!busy&&!invited&&view!=='hatch'&&loaded[3]?.leaving){
   invited=true;sync();
 }
 // A stationary tripod pans after the lead youngster. Rebase the orbit
 // as it moves so the first manual drag takes over without snapping.
 if(follow==='gliders'&&!xr()&&!busy){
   // Keep the seat fixed. In Baby view watch the second launch. Otherwise
   // leave both gliders in frame, until the visitor takes over by dragging.
   const chick=loaded[i].lead;
   const focus=chick.getObjectByName('Skull').getWorldPosition(V());
   const body=chick.getWorldPosition(V());
   let altitude=body.y;
   if(view==='jeep'){
     const adult=loaded[i].root.getObjectByName('Glider adult');
     altitude=Math.max(altitude,adult.getWorldPosition(body).y);
     const head=adult.getObjectByName('Skull').getWorldPosition(V());
     focus.lerp(head,.59);
     // Leave room for the long tail as the nearer animal banks.
     focus.x+=.24*(body.x-head.x);
   }
   focus.y+=(view==='jeep'?.73:.32)*smooth(altitude,3.48,3.97)-.14;
   target.lerp(focus,1-Math.exp(-dt*9.6));
   angle=Math.atan2(rig.position.x-target.x,rig.position.z-target.z);
   radius=Math.hypot(rig.position.x-target.x,rig.position.z-target.z);
   aim();camera.rotation.x=pitch;
 }else if(follow&&view==='baby'&&!coast&&!xr()&&!busy){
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
 if(follow==='walk'&&coast&&view==='walk'&&!xr()&&!busy){
   target.lerp(walkFocus(t-began,loaded[3].sound,seat),1-Math.exp(-dt*3.29));
   aim();camera.rotation.x=pitch;
 }else if(follow==='point'&&coast&&view==='rocks'&&!xr()&&!busy){
   pointFamily();aim();camera.rotation.x=pitch;
   if(t-began>=pointArrival)follow=false;
 }else if(follow==='scent'&&!coast&&i===3&&!xr()&&!busy){
   const {body,head,scent:u}=loaded[3].sound;
   const a=smooth(u,.1,4.68)-smooth(u,21.14,26.5);
   if(a>0){
     const root=loaded[3].root;
     target.copy(root.localToWorld(seat.set(0,lookHeight(spec()),0)))
       .lerp(seat.copy(body).lerp(head,.53+.25*smooth(u,4.47,7.84)),a);
     target.y=mix(target.y,(.46*head.y+.74),a);
     aim();camera.rotation.x=pitch;
   }
   if(u>=26.5){target.copy(loaded[3].root.localToWorld(seat.set(0,lookHeight(spec()),0)));aim();follow=false}
 }else if(follow==='shore'&&coast&&!xr()&&!busy){
   // Make room for two adults without pulling back from Amber at the nest.
   const root=loaded[3].root,u=loaded[3].sound.time;
   const wide=smooth(u,18.2,26.14)-smooth(u,50.48,57.2);
   const center=mix(-.25,-.74,wide);
   rig.position.copy(root.localToWorld(seat.set(-.72-1.3*wide,1.13/root.scale.y,6.56+1.77*wide)));
   const drift=smooth(u,19.64,25.48)-smooth(u,25.48,36.9);
   target.copy(root.localToWorld(seat.set(center-8.93*Math.tan(drift*.924),1.78+.18*wide,-.6*wide)));
   aim();camera.rotation.x=pitch;
 }else if(follow==='father'&&coast&&!xr()){
   frameDad();camera.rotation.x=pitch;
   if(t-began>=37.2-chapters.visit)follow=false;
 }else if(follow===true&&coast&&!xr()){
   const {head,body}=loaded[3].sound;
   target.copy(body).lerp(head,.69);
   target.y=Math.max(.55,head.y*.64);
   const yaw=Math.atan2(rig.position.x-target.x,rig.position.z-target.z);
   const gap=yaw-rig.rotation.y;
   rig.rotation.y+=Math.atan2(Math.sin(gap),Math.cos(gap))*(1-Math.exp(-dt*4));
 }
 audio.identify(i,!busy&&!fade);
 const socket=view==='trail'||trip?.manual?'driver':view==='jeep'?(homeward?'reverse':'passenger'):null;
 const p=tickConsole(socket)??(!xr()&&hover);
 ring.visible=!!p&&!busy&&!fade;if(p)ring.position.copy(p);
 const crossing=trip&&!trip.skipping&&trip.ridge;
 audio.tick(xr()?dash.listener:camera,crossing?4:i,bank,coast?loaded[3].sound:null,i===4&&!trip?loaded[i]?.cycle:null,crossing?crossing.voices:busy?null:loaded[i]?.voices,
   trip?4*smooth((t-trip.start)/trip.seconds)*(1-smooth((t-trip.start)/trip.seconds)):
   view==='trail'?.54*(smooth(t-began,.55,2.4)-smooth(t-began,15.8,trailSeconds)):0,'',0,null,view);
 if(loaded[18]?.root.visible)loaded[18].reflect(renderer,camera);
 else loaded[i]?.reflect?.(renderer,camera,!busy&&!trip&&view!=='river');
 renderer.render(scene,camera);
});
const openMap=atlas($('#stops'),stops,id=>{
 if(outing)backToRoad(id);
 else if(i!==id)travel(id);
},{items:enabled,go:visit,vehicles:true,active:()=>outing?.key},()=>!instant);
$('#choose').onclick=()=>openMap(i,$('#explore'));
function mapHere(opener){
 if(outing?.vehicle?.mode==='flight')actions.routes();
 else openMap(i,opener);
}
for(const id of ['#map-tool','#guide-map'])$(id).onclick=()=>mapHere($(id));
sync();
async function restorePage(params){
 release();
 homeward=false;
 const mode=params.get('view');
 const first=isOuting(mode)&&!params.has('stop')?outings[mode].home:requestedId(params);
 if(isOuting(mode)){
   i=first;busy=false;view='jeep';coast=false;
   await visit(mode,params.get('scene'),false);
 }else{
   window.zooLoad.report('Finding '+stops[first].title+'…');
   const o=await get(first);
   if(first===3&&(['beach','walk','trail','rocks'].includes(mode)||Object.hasOwn(chapters,mode))){
     await Promise.race([o.prepareCoast(),new Promise(resolve=>setTimeout(resolve,4200))]);
   }
   arrive(first,false);
   let selection='jeep';
   if(mode==='side'||mode==='baby'||mode==='river')selection=mode;
   if(first===4&&mode==='chicks')selection='baby';
   if(first===3)selection=({play:'baby',beach:'river',walk:'walk',trail:'trail',rocks:'rocks',hatch:'hatch'})[mode]??selection;
   if(first===3&&Object.hasOwn(chapters,mode))replay(mode);
   else if(selection!=='jeep'&&typeof selection==='string')place(selection);
   else if(!galleryPreview)address(first,spec().title);
 }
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
async function startTour(){
 // Request installed-app XR before constructing the valley or waiting
 // on model downloads. A missing/denied session still gets the web tour.
 if(query.get('source')==='quest'&&window.getDigitalGoodsService){
   const painted=new Promise(resolve=>{firstFrame=resolve});
   launchInstalled(query);
   await Promise.race([painted,new Promise(resolve=>setTimeout(resolve,500))]);
   firstFrame=null;
 }
 await restorePage(query);
 opening=false;clearEntrance();
 // Window RAF can be suspended during presentation.
 if(xr())window.zooLoad.finish();else requestAnimationFrame(window.zooLoad.finish);
}
startTour().then(()=>{
 // Producers can try their own recordings from a dedicated link.
 // The normal tour doesn't fetch the panel or expose file controls.
 if(query.get('soundcheck')==='1'&&!galleryPreview){
   import('./soundcheck.js?v=listen1').then(({soundcheck})=>{
     const room=()=>outing?.key==='submarine'?'submarine':'park';
     soundPanel=soundcheck(audio,room,musicSlider,(target,index)=>{
       if(busy||fade||xr())return false;
       if(!audio.musicEnabled)actions.music();
       if($('#sound').getAttribute('aria-pressed')!=='true')actions.sound();
       audio.cueMusic(target,index);
       if(room()!==target){
         if(target==='submarine')visit('submarine');else backToRoad();
       }
       return true;
     });
     showMusic();
   }).catch(console.error);
 }
},e=>{
 console.error(e);window.zooLoad.error();
});
