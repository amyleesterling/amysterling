import {fieldGuide} from './fieldguide.js?v=wing1';
import {record} from './records.js';
import {route,slot,roadZ} from './route.js';
import * as T from 'three';
import {V,group,smooth,mix} from '../cretaceous/field.js';
import {headset} from './headset.js?v=land2';
import {valley,bank} from './valley.js?v=wing1';
import {chapters} from './tide.js?v=nest1';
import {soundscape} from './sound.js?v=visor1';
import {gestures} from './zoom.js';
const audio=soundscape();
import {createJeep} from './jeep.js?v=forest1';
import {build,stops} from './families.js?v=wing1';
import {cockpit} from './cockpit.js?v=wing1';

const $=s=>document.querySelector(s),canvas=$('#world');
const scene=new T.Scene(),rig=group(scene),camera=new T.PerspectiveCamera(52,1,.035,350);
rig.add(camera);
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true})}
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
const query=new URLSearchParams(location.search), landMode=query.get('mode')==='land', galleryPreview=query.get('preview')==='1';
let instant=landMode||matchMedia('(prefers-reduced-motion: reduce)').matches;
if(galleryPreview)document.head.insertAdjacentHTML('beforeend','<style>header,footer,aside,#leave,#chirp,#follow,#scale{visibility:hidden!important}</style>');
let target=V(),pointer=null,hover=null;
let coast=false,follow=false;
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
 $('#choose').disabled=busy;
 const title=(slot(i)+1)+' / '+stops.length+'   ·   '+spec().title;
 $('small').textContent='Stop '+String(slot(i)+1).padStart(2,'0')+' / '+stops.length+'   ·   '+spec().place;
 $('h1').textContent=$('h3').textContent=spec().title;
 $('#fact').textContent=spec().fact;
 $('#tip').textContent=view==='river'?(i===3?'Amber and her young  ·  Drag to look around':i===17?'A little Psittacosaurus joins the gliders  ·  River to replay':'Watch the water’s edge  ·  Tap River to replay the walk'):view==='jeep'?(loaded[i]?.hint??'Pinch or scroll to zoom'):'Drag to orbit  ·  Tap Jeep to return';
 $('#next').textContent=slot(i)===stops.length-1?'Restart ↻':'Next stop →';
 $('#back').disabled=busy||slot(i)===0;
 $('#river').textContent=i===3?'Beach':'River';
 $('#baby').textContent=i===3?'Play':i===4?'Chicks':'Baby';
 $('#moments').hidden=!coast;$('#leave').hidden=!coast;
 $('#hatch').hidden=i!==3||coast;
 $('#follow').hidden=!invited||coast||busy||i!==3||view==='hatch';
 $('#hatch').setAttribute('aria-pressed',String(view==='hatch'));
 $('#motion').textContent=instant?'Travel · Instant':'Travel · Drive';
 const list=[['jeep','Jeep'],['baby',i===3?'Play':i===4?'Chicks':'Baby'],['side','Side'],['river',i===3?'Beach':'River']];
 for(const [key] of list)$('#'+key).setAttribute('aria-pressed',key===view);
 $('#chirp').hidden=busy||!loaded[i];
 if(!$('#chirp').hidden)list.push(['chirp','Chirp']);
 if(!$('#hatch').hidden)list.push(['hatch','Hatch']);
 if(!$('#follow').hidden)list.push(['follow','Follow']);
 list.push(['guide','Guide']);
 if(coast)list.push(['call','Call'],['rest','Rest'],['swim','Swim'],['visit','Dad']);
 list.push(['sound',$('#sound').getAttribute('aria-pressed')==='true'?'Mute':'Sound']);
 list.push(['motion',instant?'Instant':'Drive']);
 if(slot(i)>0)list.push(['back','Back']);
 list.push(['next',slot(i)===stops.length-1?'Restart':'Next']);
 for(const b of document.querySelectorAll('nav button,#next'))b.disabled=busy;
 dash.set(busy?$('aside').textContent:title,busy?[]:list);
}
// Give the calf room on the left without pulling back from the adult.
function jeepYaw(stop){
 const inset=stop===2 ? .24 : stop===3 ? .15 : 0;
 return -.64+inset;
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
function place(mode,point){
 if(i!==3&&view==='river'&&mode!=='river')loaded[i].settle(t);
 clearZoom();view=mode;follow=false;
 if(mode==='jeep'||mode==='hatch')invited=false;
 const {adult,young,distance}=spec(),root=loaded[i].root;
 coast=i===3&&(mode==='river'||(coast&&mode!=='jeep'));
 if(i===3)loaded[i].coast(coast);
 const local=(x,y,z)=>root.localToWorld(V(x,y,z));
 const [h,x,z]=young;
 car.visible=mode==='jeep';
 target=local(0,adult[0]*.43,0);
 if(spec().key==='micro')target=local(0,1.8,0);
 if(spec().key==='brachio')target=local(0,4.58,0);
 if(mode==='jeep')rig.position.set(0,1.93,car.position.z);
 if(mode==='baby'){
   loaded[i].settle(t);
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
     target=local(1.22,.89,1.7);rig.position.copy(local(1.28,1.19,4.61));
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
   target=local(-1.24,.49,1.94);
   rig.position.copy(xr()?local(-1.54,1.25,3.65):local(-1.48,.718,2.54));crack=t;
 }
 if(mode==='river'&&i===3){
   loaded[i].arrive(t);crack=Infinity;
   target=local(-.55,1.48,0);
   rig.position.copy(local(-1.23,1.28/root.scale.y,8.36));
 }else if(mode==='river'){
   const visit=loaded[i].river(t);
   rig.position.copy(visit.eye);
   if(xr())rig.position.y=Math.max(1.06,rig.position.y);
   target.copy(visit.target);
 }
 const seated=Math.min(.68,adult[0]*root.scale.y*.55);
 if(mode==='side'){
   const range=distance/Math.sqrt(root.scale.x);
   rig.position.copy(local(-range*(coast ? .48 : .74),(landMode?1.12:seated)/root.scale.y,range*.58));
   if(landMode){target=local(0,Math.max(.55,adult[0]*.30),.55);}
 }
 if(point)rig.position.copy(point).y=seated;
 angle=Math.atan2(rig.position.x-target.x,rig.position.z-target.z);
 radius=Math.hypot(rig.position.x-target.x,rig.position.z-target.z);
 aim();
 if(mode==='jeep'){rig.rotation.y=jeepYaw(i);pitch-=.044}
 hover=null;resize();sync();
}
function resize(){
 if(xr())return;
 camera.aspect=innerWidth/innerHeight;
 camera.fov=Math.min(93,Math.max(view==='jeep'?47:52,2*Math.atan(.49/camera.aspect)*180/Math.PI));
 if(spec().key==='brachio'&&view==='jeep')camera.fov=Math.max(61,camera.fov);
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
 status();place(landMode?'side':'jeep');refreshGuide();
 // Retain only neighboring new stops on memory-constrained phones.
 loaded.forEach((o,j)=>{
   if(Math.abs(slot(j)-slot(i))<=1)return;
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
   const drive=!instant&&slot(k)===slot(i)+1;
   function start(){
     if(!drive)return arrive(k);
     status('Driving to '+stops[k].title+'…');place('jeep');
     loaded[k].settle();loaded[k].root.visible=true;trip={start:t,k,pitch};
   }
   if(drive&&view==="jeep"&&Math.abs(rig.rotation.y-jeepYaw(i))<.01)start();else blink(start);
 }catch(e){
   console.error(e);busy=false;status('Connection lost. Try again.');sync();
 }
}
function landing(ray){
 if(busy||fade||coast||view==='river')return;
 const hit=ray.intersectPlane(ground,V());
 if(!hit||hit.distanceTo(rig.position)>19)return;
 const center=loaded[i].root.position;
 const offset=hit.sub(center);
 if(offset.length()<.1)return;
 offset.clampLength(spec().distance*.82,spec().distance*1.27);
 hit.add(center);hit.y=.015;
 if(hit.x>13.5||hit.x< -10)return;
 return hit;
}
let soundChosen=false;
function firstSound(e){
 if(!soundChosen&&e.target!==$('#sound')&&!e.target.closest?.('a')&&e.isTrusted)actions.sound();
}
for(const event of ['click','pointerup','keydown'])window.addEventListener(event,firstSound,true);
const actions={guide:()=>dash.guide(record(i,spec())),follow:()=>jump('river'),chirp:()=>{if(!busy)loaded[i]?.chirp(t)},sound:()=>{
   soundChosen=true;
   try{
     const active=audio.toggle();
     $('#sound').setAttribute('aria-pressed',String(active));
     $('#sound').textContent=active?'Sound on':'Sound off';sync();
   }catch{$('#sound').textContent='No audio'}
 },next:()=>travel(route[(slot(i)+1)%route.length]),back:()=>travel(route[slot(i)-1]),motion:()=>{instant=!instant;sync()},
 cycle:()=>jump(view==='jeep'?'baby':view==='baby'?'side':'jeep')};
for(const id of ['jeep','baby','side','river','hatch'])actions[id]=()=>jump(id);
function replay(key){
 place('river');
 loaded[3].arrive(t-chapters[key]);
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
const dash=cockpit(renderer,rig,actions,landing,p=>jump('ground',p));
for(const [id,fn] of Object.entries(actions))if($('#'+id))$('#'+id).onclick=fn;
$('#help').onclick=()=>$('dialog').showModal();
$('#listen').hidden=!window.speechSynthesis;
$('#listen').onclick=()=>{
 speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(spec().title+'. '+spec().fact));
};
window.addEventListener('pagehide',()=>window.speechSynthesis?.cancel());
window.onkeydown=e=>{
 if(e.defaultPrevented||document.querySelector('dialog:modal')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape'&&coast){$('#leave').click();return}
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
 if(view==='jeep'||view==='river'){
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
renderer.xr.addEventListener('sessionstart',()=>{guide.dismiss();follow=false;clearZoom();audio.setVisible(true)});
renderer.xr.addEventListener('sessionend',()=>audio.setVisible(onscreen));
headset(renderer,()=>{resize();if(!busy)place(view==='jeep'&&!landMode?'jeep':'side')},()=>slot(i)+1);
let onscreen=true;
new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;audio.setVisible(onscreen||xr())}).observe(canvas);
// Navigation stays available even if a mobile GPU loses the WebGL context.
function recover(){
 const a=document.createElement('a');
 a.href='./?stop='+(slot(i)+1);a.textContent='Reload at the Jeep';a.style.color='white';
 status('3D paused. ');$('aside').append(a);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();recover()});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
const clock=new T.Clock();
renderer.setAnimationLoop(()=>{
 if(!onscreen&&!xr()&&document.hidden){clock.getDelta();return}
 const dt=Math.min(.5,clock.getDelta());t+=dt;
 if(fade){
   const u=(t-fade.start)/.36;
   if(u>=.5&&fade.fn){fade.fn();fade.fn=null}
   if(u>=1)fade=null;
   veil.material.opacity=Math.max(0,1-Math.abs(2*u-1));
 }
 veil.visible=!!fade;
 if(trip){
   const u=Math.min(1,(t-trip.start)/5.6),f=smooth(u),bend=Math.sin(Math.PI*u)**2;
   rig.position.z=car.position.z=-26*(slot(i)+f);
   if(!xr()){
     rig.rotation.y=mix(jeepYaw(i),jeepYaw(trip.k),f)*(1-bend);
     pitch=mix(trip.pitch,-.12,bend);
   }
   if(u>=.5&&u<1&&!trip.approaching){trip.approaching=true;refreshGuide()}
   if(u===1)arrive(trip.k);
 }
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
     focus.y+=spec().young[0]*loaded[i].root.scale.y*.62;
     target.lerp(focus,1-Math.exp(-dt*4));
     angle=Math.atan2(rig.position.x-target.x,rig.position.z-target.z);
     radius=Math.hypot(rig.position.x-target.x,rig.position.z-target.z);
     aim();camera.rotation.x=pitch;
   }
 }
 if(follow&&coast&&!xr()){
   const {head,body}=loaded[3].sound;
   target.copy(body).lerp(head,.69);
   target.y=Math.max(.55,head.y*.64);
   const yaw=Math.atan2(rig.position.x-target.x,rig.position.z-target.z);
   const gap=yaw-rig.rotation.y;
   rig.rotation.y+=Math.atan2(Math.sin(gap),Math.cos(gap))*(1-Math.exp(-dt*4));
 }
 const p=dash.tick()??(!xr()&&hover);
 ring.visible=!!p&&!busy&&!fade;if(p)ring.position.copy(p);
 audio.tick(xr()?renderer.xr.getCamera():camera,i,bank,coast?loaded[3].sound:null,i===4?loaded[i]?.cycle:null,busy?null:loaded[i]?.voices);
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
get(first).then(()=>{
 arrive(first);
 if(first!==3&&query.get('view')==='river')place('river');
 if(first>=5&&query.get('view')==='baby')place('baby');
 if(first===4&&query.get('view')==='chicks')place('baby');
 if(first===3){
   const mode=new Map([['hatch','hatch'],['beach','river'],['play','baby']]).get(query.get('view'));
   if(mode)place(mode);
   else if(Object.hasOwn(chapters,query.get('view')))replay(query.get('view'));
 }
}).catch(e=>{
 console.error(e);status('Could not load the family. ');
 const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>location.reload();$('aside').append(retry);
});
