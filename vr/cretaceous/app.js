import * as T from 'three';
import {GLTFLoader} from './assets/GLTFLoader.js';
import {V,smooth,mix,NEST,FLOWER} from './field.js';
import {habitat} from './habitat.js';
import {wildlife} from './animals.js';
import {soundscape} from './sound.js';
import {headset} from './xr.js';
import {$,icon,clean} from './ui.js';

const state={view:0,mode:matchMedia('(prefers-reduced-motion: reduce)').matches?'idle':'roam',time:0,paused:false,night:false,sound:false,crack:Infinity,call:-100,flight:-100};
const canvas=$('#scene'),scene=new T.Scene(),rig=new T.Group();
const camera=new T.PerspectiveCamera(52,1,.025,160);
scene.add(rig);rig.add(camera);
const audio=soundscape();
let renderer,ready=false,head,stepAnimals,stepHabitat;
function failure(message){
  $('#status').textContent=message;$('#retry').hidden=false;$('#retry').onclick=()=>location.reload()
}
try{
  renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
  renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');
  canvas.append(renderer.domElement)
}catch(err){failure('This browser could not start 3D. Try a browser with WebGL 2 enabled.');throw err}
const xr=renderer.xr;
let zoom=1,azimuth=0,tilt=0,aspect=1,transition=0,night=0;
const start=V(),origin=V(),focus=V(),oldFocus=V(),eye=V(),butterfly=FLOWER.clone();
let oldFov,previousMode='roam';
const tracking=V(.2,2.7,-4.5),overview=V(.2,2.7,-4.5),snout=V(-2.8,4,-3.9);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function resize(){
  if(xr.isPresenting)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  aspect=w/h;
  renderer.setPixelRatio(Math.min(Math.max(1,devicePixelRatio),1.48,Math.sqrt(1960000/(w*h))));
  renderer.setSize(w,h);
  camera.aspect=aspect;camera.updateProjectionMatrix()
}
resize();window.addEventListener('resize',resize);
const angles=new T.Spherical();
function pose(instant=false){
  if(xr.isPresenting)return;
  if(instant)transition=0;
  const narrow=smooth(1.22-aspect,0,.8);
  const close=smooth(state.time-state.call,0,1.4)-smooth(state.time-state.call,5.12,6.5);
  const views=[
    [[-.4*narrow,1.66+1.5*narrow,7.8+3.91*narrow],[-.4*narrow,1.56-.3*narrow,-1],54+16*narrow+Math.max(0,.46-aspect)*63],
    [[-2.2-.31*narrow,2.78,6.38+narrow*1.3],[-.23-2.61*narrow,2.4,-3.77],47+13*narrow],
    [[-1.03,1.09,2.99+.55*narrow],[-1.24,.355,1.94],43+14*narrow],
    [[.67,.57,3.7+1.19*narrow+.73*close],[.56,.37,1.68+.65*close],42+14*narrow],
    [[1.835,1.64,3.36+.285*narrow],[1.86,1.144,2.68],30+15*narrow]
  ];
  const [location,target,fov]=views[state.view];
  focus.fromArray(target);origin.fromArray(location);
  if(state.view===4)focus.lerp(butterfly,.96);
  if(state.view===1){
    focus.copy(tracking).lerp(snout,narrow*.84);
    focus.y=2.14+.31*narrow;
    const bend=smooth(Math.abs(focus.x),2.7,8.1);
    const retreat=Math.max(1.4,tracking.z+11.09+narrow*.68);
    origin.set(tracking.x*.084,2.69,mix(retreat,1.58,bend));
  }
  if(state.view===0){
    const weight=.21+narrow*.42;
    focus.x+=weight*(overview.x-.2);
    focus.y+=narrow*.09;
  }
  const offset=origin.sub(focus);
  angles.setFromVector3(offset);
  angles.theta+=azimuth;
  angles.phi=T.MathUtils.clamp(angles.phi+tilt,.15,Math.PI-.15);
  eye.setFromSpherical(angles).add(focus);
  eye.y=Math.max(.17,eye.y);
  const fraction=1-smooth(transition);
  camera.position.lerpVectors(start,eye,fraction);
  if(transition>0)camera.position.y+=Math.sin(Math.PI*fraction)*.22;
  eye.lerpVectors(oldFocus,focus,fraction);camera.lookAt(eye);
  camera.fov=mix(oldFov||fov,T.MathUtils.clamp(fov*zoom,17,85),fraction);
  camera.updateProjectionMatrix()
}
pose(true);
function select(view){
  if(view===1)tracking.copy(overview);
  oldFocus.copy(focus);start.copy(camera.position);oldFov=camera.fov;
  state.view=view;azimuth=tilt=0;zoom=1;
  transition=xr.isPresenting||reduce.matches?0:1;
  if(xr.isPresenting)head.teleport();
  $('#note').textContent='';update()
}
function play(mode){
  if(mode==='display'&&state.mode!=='display')previousMode=state.mode;
  state.mode=mode;if(state.paused)toggle('pause');
  if(mode==='display')audio.cue(mode);
  update()
}
function update(){
  const view=state.view;
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.view===view)));
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode)));
  $('#gaits').hidden=view!==1;$('#action').hidden=view===1;
  const age=state.time-state.crack,calling=state.time-state.call,flight=state.time-state.flight;
  const label=view===3?(calling<6.5?'They’re listening…':'Call the babies'):
    view===4?(flight<7.2?'In flight…':'Take flight'):
    !isFinite(age)?'Hatch an egg':age<3.55?'Hatching…':'Hatch again';
  $('#action span').textContent=label;
  $('#action').disabled=view===3?calling<6.5:view===4?flight<7.2:isFinite(age)&&age<3.55;
  icon($('#action'),view===3?'babies':view===4?'wings':'hatch',label);
  head?.draw()
}
function doAction(){
  if(state.paused)toggle('pause');
  const {time,view}=state;
  if(view===1){play('display');return}
  if(view===3){
    if(time-state.call<6.5)return;
    audio.cue('call');state.call=time+.09
  }else if(view===4){
    if(time-state.flight<7.2)return;
    state.flight=time;audio.cue('flutter')
  }else{
    if(isFinite(state.crack)&&time-state.crack<3.55){if(view===0)select(2);return}
    if(view===0)select(2);
    state.crack=time+(transition?.77:.12)
  }
  update()
}
function toggle(key){
  const b=$('#'+key);
  if(key==='night'){
    state.night=!state.night;icon(b,state.night?'sun':'moon',state.night?'Return to sunrise':'Watch night fall')
  }else if(key==='sound'){
    try{
      state.sound=audio.toggle();icon(b,state.sound?'sound':'mute',state.sound?'Mute sound':'Turn sound on')
    }catch{$('#note').textContent='Audio unavailable in this browser.'}
  }else{
    state.paused=!state.paused;audio.pause(state.paused);
    icon(b,state.paused?'play':'pause',state.paused?'Resume':'Pause')
  }
  head?.draw()
}
for(const key of ['night','sound','pause'])$('#'+key).onclick=()=>toggle(key);
$('#reset').onclick=()=>select(state.view);
$('#action').onclick=doAction;
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>select(+b.dataset.view));
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>play(b.dataset.mode));

// Coarse picking volumes keep hand and touch targets forgiving without ray tests on every skinned vertex.
const zones=[
  [2,new T.Sphere(NEST.clone().add(V(0,.31)),.68)],
  [3,new T.Sphere(V(0,.45,1.6),.49)],[3,new T.Sphere(V(1.14,.42,1.27),.45)],
  [4,new T.Sphere(FLOWER.clone(),.33)],[4,new T.Sphere(butterfly,.154)],
  [1,new T.Sphere(V(.6,2.61,-4.45),2.45)],[1,new T.Sphere(V(-2.28,3.13,-2.95),1.52)],
  [1,new T.Sphere(V(-3.63,3.4,-2.1),1.32)],[1,new T.Sphere(V(),1.16)]
];
function pick(ray){
  const point=V();let distance=Infinity,index=-1;
  for(const [n,sphere] of zones){
    if(ray.ray.intersectSphere(sphere,point)){
      const d=point.distanceTo(ray.ray.origin);
      if(d<distance){distance=d;index=n}
    }
  }
  if(index<0)return false;
  if(state.view!==index){
    select(index);
    if(index===2)doAction()
  }else doAction();
  return true
}
const pointers=new Map(),mouse=new T.Raycaster();let press,pinch=0;
const gap=()=>{const [a,b]=[...pointers.values()];return a.distanceTo(b)};
canvas.addEventListener('pointerdown',e=>{
  if(!ready||e.button!==0)return;
  document.activeElement?.blur();
  canvas.setPointerCapture(e.pointerId);
  const p=new T.Vector2(e.clientX,e.clientY);pointers.set(e.pointerId,p);press=p.clone();
  if(pointers.size>1){press=null;pinch=gap()}
});
canvas.addEventListener('pointermove',e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.set(e.clientX,e.clientY);
  if(pointers.size>1){
    const now=gap();zoom=T.MathUtils.clamp(zoom*pinch/Math.max(1,now),.43,1.68);pinch=now
  }else if(!press||p.distanceTo(press)>5){
    azimuth-=dx*.005;tilt=T.MathUtils.clamp(tilt-dy*.004,-1.1,1.05);press=null
  }
});
canvas.addEventListener('pointerup',e=>{
  if(press&&pointers.size===1){
    const b=canvas.getBoundingClientRect();
    mouse.setFromCamera(new T.Vector2((e.clientX-b.left)*2/b.width-1,1-(e.clientY-b.top)*2/b.height),camera);pick(mouse)
  }
  pointers.delete(e.pointerId);press=null
});
canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);press=null});
canvas.addEventListener('wheel',e=>{
  e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.0011),.43,1.68)
},{passive:false});
window.addEventListener('keydown',e=>{
  if(!ready||$('#info').open||xr.isPresenting||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft')azimuth-=.105;
  else if(e.key==='ArrowRight')azimuth+=.105;
  else if(e.key==='ArrowUp')zoom=Math.max(.43,zoom-.09);
  else if(e.key==='ArrowDown')zoom=Math.min(1.68,zoom+.09);
  else if(e.key==='h'||e.key==='H')clean(!document.body.classList.contains('clean'));
  else if(e.key==='Escape')clean(false);
  else if(e.code==='Space'&&e.target.tagName!=='BUTTON')toggle('pause');
  else if(/^[1-5]$/.test(e.key))select(+e.key-1);
  else return;
  e.preventDefault()
});
head=headset({renderer,rig,camera,state,select,play,doAction,toggle,pick,resize,pose});

let last=0,lastShadow=0;
renderer.shadowMap.autoUpdate=false;
function render(now){
  const delta=last?Math.min(.35,Math.max(0,(now-last)*.001)):0;last=now;
  transition=Math.max(0,transition-delta*1.1);
  night=T.MathUtils.clamp(night+(state.night?1:-1)*delta*(reduce.matches?4:.56),0,1);
  const dt=state.paused?0:delta;
  state.time+=dt;
  const {finished,hatch,wing,gait}=stepAnimals(state,dt);
  overview.lerp(gait.target,1-Math.exp(-2.5*dt));
  snout.lerp(gait.face,1-Math.exp(-5.25*dt));
  tracking.lerp(gait.target,1-Math.exp(-5*dt));
  if(gait.pace==='run')tracking.lerp(gait.target,1-Math.exp(-4*dt));
  zones[5][1].center.copy(gait.body);
  zones[6][1].center.copy(gait.face);
  zones[7][1].center.copy(gait.nose);
  zones[8][1].center.copy(gait.tip);
  butterfly.copy(wing);
  zones[1][1].center.z=1.6+.82*(smooth(state.time-state.call,0,1.38)-smooth(state.time-state.call,5.12,6.5));
  zones[2][1].center.z=1.27+.82*(smooth(state.time-state.call,.59,1.97)-smooth(state.time-state.call,5.71,7.09));
  if(finished)play(previousMode);
  if($('#action').disabled){
    const age=state.view===4?state.time-state.flight:state.view===3?state.time-state.call:state.time-state.crack;
    if(age>=(state.view===4?7.2:state.view===3?6.5:3.55))update()
  }
  stepHabitat(state.time,smooth(night),hatch);
  audio.update(state,night,gait);
  if(xr.isPresenting)head.update();else pose();
  renderer.shadowMap.needsUpdate=!lastShadow||now-lastShadow>54;
  if(renderer.shadowMap.needsUpdate)lastShadow=now;
  renderer.render(scene,camera)
}

async function startScene(){
  const assets={},loader=new GLTFLoader(),images=new T.TextureLoader();
  const files={trex:'trex.glb',baby:'baby.glb',nest:'nest.glb',fern:'fern.glb',soil:'forrest_ground_01.jpg',bark:'bark_brown_02.jpg',sunrise:'sunrise.png',moonrise:'moonrise.png',wings:'wings.png'};
  let count=0;
  await Promise.all(Object.entries(files).map(async([key,file])=>{
    const model=file.endsWith('glb'),url='./assets/'+file;
    const a=await (model?loader:images).loadAsync(url);
    if(!model)a.colorSpace=T.SRGBColorSpace;
    assets[key]=a;
    count++;
    $('.bar div').style.width=(count*90/Object.keys(files).length)+'%';
    $('#status').textContent=count<4?'Following the river…':count<8?'Unfurling the ferns…':'Waking the hatchlings…'
  }));
  stepHabitat=habitat(scene,assets);stepAnimals=wildlife(scene,assets);
  update();render(0);$('.bar div').style.width='100%';ready=true;
  renderer.setAnimationLoop(render);
  $('#loading').classList.add('done');setTimeout(()=>$('#loading').hidden=true,610)
}
startScene().catch(error=>{
  console.error(error);failure('The habitat could not load. Check the connection and try again.')
});
