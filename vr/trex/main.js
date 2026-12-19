import * as T from 'three';
import {cockpit} from '../nursery/cockpit.js?v=cove1';
import {headset} from '../nursery/headset.js?v=gate1';
import {standalone} from '../nursery/quality.js?v=zoo1';
import {fieldGuide} from '../nursery/fieldguide.js?v=glass1';
import {record} from '../nursery/records.js?v=crest1';
import {gestures} from '../nursery/zoom.js';
import {soundscape} from '../nursery/sound.js?v=coast5';
import {mixer} from '../nursery/safari-mixer.js?v=coast5';
import {encounter,rex,spec} from './encounter.js?v=cove1';
import {moments,places,shortcuts,requested,bookmark} from './moments.js?v=cove1';

const $=selector=>document.querySelector(selector);
const canvas=$('#world'),menu=$('#family-menu'),sound=$('#sound'),pause=$('#pause');
const status=$('aside'),params=new URLSearchParams(location.search);
const camera=new T.PerspectiveCamera(52,1,.035,350),rig=new T.Group();
rig.add(camera);
// Match the safari's short blackout across a headset teleport. Keep the
// horizon steady, including when a visitor moves while the story is paused.
const veil=new T.Mesh(new T.SphereGeometry(.23,16,10),new T.MeshBasicMaterial({
 color:0x071914,side:T.BackSide,transparent:true,depthTest:false,fog:false
}));
veil.renderOrder=1000;veil.visible=false;rig.add(veil);
let jump;
function teleport(move){
 if(busy||jump)return;
 if(!xr())return move();
 jump={move,elapsed:0};
}
function transition(dt){
 if(!jump)return;
 const progress=(jump.elapsed+=dt)/.36;
 if(progress>=.5&&jump.move){jump.move();jump.move=null}
 veil.position.copy(camera.position);
 veil.material.opacity=Math.max(0,1-Math.abs(2*progress-1));
 veil.visible=progress<1;
 if(!veil.visible)jump=null;
}
let musicVolume=64,mixing=false;
try{
 const saved=Number(localStorage.getItem('zoo.musicLevel'));
 if(saved>0&&saved<=100)musicVolume=saved;
}catch{}
const audio=soundscape({familyOnly:true,onTrack:updateMix});
audio.setMusic(musicVolume/100);
const mixPanel=mixer(audio,{
 vehicles:false,music:()=>audio.musicEnabled?musicVolume:0,
 setMusic(level){
   if(level){
     musicVolume=level;audio.setMusic(level/100);
     try{localStorage.setItem('zoo.musicLevel',String(level))}catch{}
   }
   if(!!level!==audio.musicEnabled)audio.toggleMusic();
 },onChange:()=>draw()
});
function updateMix(){
 const note=muted?'Sound is muted. Tap the speaker to listen.':paused?'Resume to hear the mix.':
   audio.musicEnabled?(audio.recording?.title||'Music on'):'Turn up Music to hear the score.';
 $('#mix-note').textContent=note;
}
const keys=new Set(),ray=new T.Raycaster();
let renderer,world,dash,paused=false,muted=true,chosen=false,exploring=false;
let key=requested(params),caption=key,busy=true,hidden=false,resetClock=true;
const xr=()=>renderer?.xr.isPresenting;
const card=record(rex,spec);
const guide=fieldGuide($('#guide'),()=>({id:rex,spec,section:'Field notes'}));
const areas={forest:'Forest',beach:'Beach',meadow:'Meadow'};
const names={...areas,jeep:'Jeep',side:'Scent',hatch:'Hatch',play:'Play',follow:'Follow',walk:'Walk',pups:'Young',
 rocks:'Rocks',previousStone:'Back',nextStone:'Hop',
 shore:'Side',call:'Call',rest:'Rest',swim:'Swim',visit:'Dad',chicks:'Little ones',chirp:'Chirp'};
function draw(){
 const [place,title,hint]=moments[caption];
 const choices=shortcuts[key]??shortcuts[place];
 const end=world&&key==='rocks'&&world.stone===world.lastStone;
 const tip=world&&key==='rocks'&&world.stone===world.tipStone;
 updateMix();
 $('#caption h2').textContent=title;
 $('#caption p').textContent=end?'Back on sand! Rejoin the family at the beach.':
   tip?'Watch for the little ones. Hop back with them when you’re ready.':
   key==='rocks'&&world?.stone>world?.tipStone?'Follow the gold tracks back to shore.':hint;
 $('.actions [data-go=beach]').textContent=key==='rocks'?'Back to beach':'Skip ride';
 $('.actions [data-go=nextStone]').textContent=tip?'Hop back':'Hop';
 for(const button of document.querySelectorAll('[data-go]')){
   const id=button.dataset.go;
   if(button.closest('.actions'))button.hidden=!choices.includes(id)||(id==='nextStone'&&!!end);
   if(Object.hasOwn(moments,id))button.setAttribute('aria-pressed',String(button.closest('#places')?id===place:id===caption));
   button.disabled=busy||(id==='previousStone'&&!world?.stone)||(id==='nextStone'&&!!end);
 }
 $('#more').disabled=busy;
 document.body.classList.toggle('paused',paused);
 pause.title=paused?'Resume':'Pause';
 pause.setAttribute('aria-label',pause.title);
 sound.setAttribute('aria-pressed',String(!muted));
 sound.title=(muted?'Turn on sound':'Mute sound')+' · Hold for mix (B)';
 sound.querySelector('span').textContent=muted?'Sound off':'Sound on';
 if(!dash)return;
 if(mixing){dash.set('Sound mix',mixPanel.buttons());return}
 const items=exploring?
   [...places,...(place==='forest'?['jeep','side','play','hatch','follow']:place==='beach'?['walk','rocks','pups','shore','rest','swim','call','visit']:['chicks'])]:
   choices;
 const list=items.filter(id=>(id!=='previousStone'||world?.stone)&&(id!=='nextStone'||!end)).map(id=>[id,tip&&id==='nextStone'?'Hop back':names[id]]);
 if(!exploring)list.push(['guide','Guide'],['sound',muted?'Sound':'Mute'],['mix','Mix'],['pause',pause.title]);
 list.push(['more',exploring?'Done':'More']);
 dash.set(busy?'Finding the family…':title,busy?[]:list);
}
function visibility(){
 resetClock=true;
 audio.setVisible(!paused&&!document.hidden&&!busy);
}
function togglePause(){
 paused=!paused;
 if(paused)window.speechSynthesis?.cancel();
 visibility();draw();
}
function toggleSound(){
 try{
   muted=!audio.toggle();chosen=true;
   if(muted)window.speechSynthesis?.cancel();
   visibility();draw();
 }catch{notice('Sound is unavailable on this device.')}
}
function unlock(e){
 if(!e.isTrusted||e.target.closest?.('#sound'))return;
 if(e.type==='keydown'&&(e.ctrlKey||e.altKey||e.metaKey||['Tab','Shift','Escape'].includes(e.key)))return;
 if(!chosen)toggleSound();
 else if(!muted)audio.resume();
}
// Unlock in the gesture itself, even if a model is still loading. Muting
// explicitly always wins over later taps, view changes and re-entry to VR.
for(const type of ['pointerup','click','keydown'])window.addEventListener(type,unlock,true);
sound.onclick=toggleSound;pause.onclick=togglePause;
document.addEventListener('visibilitychange',visibility);
window.addEventListener('pagehide',()=>{
 audio.setVisible(false);window.speechSynthesis?.cancel();if(xr())dash.leave();
});
window.addEventListener('pageshow',visibility);
let noticeTimer;
function notice(message=''){
 clearTimeout(noticeTimer);noticeTimer=null;status.hidden=!message;status.textContent=message;
 if(message)noticeTimer=setTimeout(()=>notice(),4000);
}
function clean(value){
 if(value)guide.dismiss();
 hidden=value;document.body.classList.toggle('clean',hidden);
 $('#reveal').hidden=!hidden;
}
function fail(message,error){
 console.error(error);
 busy=true;visibility();
 renderer?.setAnimationLoop(null);
 document.body.classList.add('loading');
 $('#arrival').hidden=false;
 $('#arrival p').textContent=message;
 $('progress').hidden=true;
 $('#retry').hidden=false;
}
async function go(next){
 if(busy||jump||!Object.hasOwn(moments,next))return;
 notice();
 busy=true;keys.clear();exploring=mixing=false;hover=null;
 const wait=setTimeout(()=>{
   status.hidden=false;status.textContent='Finding the '+moments[next][0]+'…';
   draw();visibility();
 },220);
 try{
   await world.prepare(next);
   world.start(next);caption=key=next;clearZoom();bookmark(key);
   paused=false;
 }catch(error){
   console.error(error);notice('Could not open this view. Try it again.');
 }finally{
   clearTimeout(wait);
   if(!noticeTimer)status.hidden=true;
   busy=false;visibility();draw();
 }
}
function chirp(){
 if(busy||moments[key][0]==='meadow')return;
 if(paused)togglePause();
 if(muted)notice('Turn on sound to hear the little ones answer.');
 world.chirp();
}
function choose(id){
 if(id==='mix'||id==='mixDone'){mixing=id==='mix';draw();return}
 if(id.startsWith('level-'))return mixPanel.cycle(id.slice(6));
 if(id==='previousStone'||id==='nextStone'){
   teleport(()=>{if(world.hop(id==='previousStone'?-1:1)){hover=null;draw()}});
   return;
 }
 if(id==='guide')return dash.guide(card);
 if(id==='sound')return toggleSound();
 if(id==='pause')return togglePause();
 if(id==='more'){exploring=!exploring;draw();return}
 if(id==='cycle')return go(places[(places.indexOf(moments[key][0])+1)%places.length]);
 if(id==='chirp')return chirp();
 go(id);
}
for(const button of document.querySelectorAll('[data-go]'))button.onclick=()=>{
 if(menu.open)menu.close();
 choose(button.dataset.go);
};
$('#more').onclick=()=>{keys.clear();menu.showModal()};
$('#openMix').onclick=()=>{menu.close();mixPanel.show()};
$('#sayName').onclick=()=>{
 if(paused)togglePause();
 if(muted)toggleSound();
 if(!audio.levels.guide)notice('Turn up Guide in the sound mix.');
 else audio.pronounce(rex);
};
$('#reset').onclick=()=>{menu.close();go(key)};
$('#hide').onclick=()=>{menu.close();clean(true)};
$('#reveal').onclick=()=>clean(false);
$('#help').onclick=()=>{menu.close();$('#helpbox').showModal()};
$('#fact').textContent=spec.fact;
$('#listen').hidden=!window.speechSynthesis;
$('#listen').onclick=()=>{
 speechSynthesis.cancel();
 speechSynthesis.speak(new SpeechSynthesisUtterance(spec.title+'. '+spec.fact));
};
$('#helpbox').addEventListener('close',()=>window.speechSynthesis?.cancel());
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||$('dialog:modal')||busy)return;
 if(e.key==='Escape'&&xr())return dash.leave();
 if(e.key==='Escape'&&hidden)return clean(false);
 if(e.key==='Escape'&&moments[key][0]==='beach')return go('forest');
 const letter=e.key.toLowerCase();
 if(key==='rocks'&&(letter==='w'||letter==='s')){
   e.preventDefault();if(!e.repeat)choose(letter==='w'?'nextStone':'previousStone');return;
 }
 if(['w','a','s','d'].includes(letter))keys.add(letter);
 if(e.repeat)return;
 if(letter==='b'){keys.clear();mixPanel.show();return}
 if(letter==='h')clean(!hidden);
 if(e.code==='Space'&&!e.target.closest?.('button,a')){e.preventDefault();togglePause()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();const index=places.indexOf(moments[key][0]);
   go(places[(index+(e.key==='ArrowRight'?1:2))%3]);
 }
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());

let pointer,hover;
const ring=new T.Mesh(new T.RingGeometry(.16,.21,40),new T.MeshBasicMaterial({color:0xffdd8e,side:T.DoubleSide}));
ring.rotation.x=-Math.PI/2;
function land(p){if(p)teleport(()=>{world.move(p);hover=null;if(key==='rocks')draw()})}
function cast(e){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
 return world.landing(ray.ray);
}
const clearZoom=gestures(canvas,camera,()=>busy||xr(),{
 start(e){pointer={x:e.clientX,y:e.clientY};hover=null},
 move(e){
   if(!pointer){if(e.pointerType==='mouse')hover=cast(e);return}
   const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
   if(!pointer.moved&&Math.hypot(dx,dy)<6)return;
   pointer.moved=true;pointer.x=e.clientX;pointer.y=e.clientY;
   world.drag(dx/camera.zoom,dy/camera.zoom);
 },
 end(e){if(pointer&&!pointer.moved)land(cast(e));pointer=null},
 cancel(){hover=pointer=null}
});
canvas.onpointerleave=()=>hover=null;
function resize(){
 if(xr())return;
 clearZoom();
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);world?.resize();
}
let previous;
function frame(now){
 if(document.hidden||renderer.xr.getSession()?.visibilityState==='hidden'){resetClock=true;return}
 const elapsed=resetClock||previous==null?0:Math.max(0,Math.min((now-previous)/1000,xr()?.075:.18));
 transition(elapsed);
 const dt=paused||busy?0:elapsed;
 previous=now;resetClock=false;
 const scene=world.frame(dt,keys);
 if(caption!==world.moment){caption=world.moment;draw()}
 const p=dash.tick()??(!xr()&&hover);
 if(ring.parent!==scene)scene.add(ring);
 ring.visible=!!p&&!busy&&!jump;
 if(p)ring.position.copy(p).y=.018;
 renderer.render(scene,camera);
 if(world.arrived&&!busy)go('beach');
}
async function boot(){
 renderer=new T.WebGLRenderer({canvas,antialias:!standalone});
 renderer.setPixelRatio(Math.min(devicePixelRatio,standalone?1.12:1.5));
 resize();window.addEventListener('resize',resize);
 canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();if(xr())dash.leave();
   fail('3D paused. Reload the family to keep exploring.',e);
 });
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 dash=cockpit(renderer,rig,choose,ray=>!busy&&world.landing(ray),land);
 headset(renderer,resize);
 for(const event of ['sessionstart','sessionend'])renderer.xr.addEventListener(event,()=>{
   jump=null;veil.visible=false;
   exploring=mixing=false;clearZoom();clean(false);
   audio.session(renderer.xr.getSession());
   if(!busy)world.start(key);
   visibility();draw();
 });
 const bar=$('progress');
 T.DefaultLoadingManager.onProgress=(_,done,total)=>{bar.value=Math.max(bar.value,.95*done/total)};
 world=await encounter(renderer,rig,camera,audio,dash.listener);
 try{await world.prepare(key)}
 catch(error){console.warn(error);caption=key='forest';notice('Try the other view again when the connection improves.')}
 world.start(key);bookmark(key);
 T.DefaultLoadingManager.onProgress=undefined;
 bar.value=1;
 draw();
 frame(performance.now());
 busy=false;visibility();draw();
 $('#arrival').hidden=true;document.body.classList.remove('loading');
 if(params.has('guide'))guide.open();
 renderer.setAnimationLoop(frame);
}
boot().catch(error=>fail(renderer?'The family could not load. Check your connection and try again.':'This visit needs WebGL. Try a browser with 3D support.',error));
