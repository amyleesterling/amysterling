import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {kingdom} from './kingdom.js';
import {herd} from './herd.js';
import {loadMeshyUnicorn} from './meshy-unicorn.js?v=vale1';
import {raspberry} from './raspberry.js?v=vale1';
import {offerVR} from '../enter.js';

const $=s=>document.querySelector(s),canvas=$('canvas'),scene=new T.Scene();
const r=new T.WebGLRenderer({canvas,antialias:true});
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.18;
const eye=new T.PerspectiveCamera(55,1,.035,400),observer=new T.Group();
scene.add(observer);observer.add(eye);
const {clamp,damp}=T.MathUtils;
let focus=-30,notice=0,yaw=0,pitch=.07,paint=false,drag,t=0,night=0,dark=false;
let selected=Number(new URLSearchParams(location.search).get('friend')==='coco');
const names=['Raspberry','Coco'];
function resize(){
 if(r.xr.isPresenting)return;
 r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(innerWidth,innerHeight);
 eye.aspect=innerWidth/innerHeight;eye.fov=eye.aspect<.82?64:45;eye.updateProjectionMatrix();
}
resize();addEventListener('resize',resize);
function message(s){$('p').textContent=s}
$('#light').onclick=()=>{dark=!dark;$('#light').textContent=dark?'Daylight':'Moonlight'};
function center(){yaw=0;pitch=.07;focus=-30;notice=0;paint=false;$('#paint').setAttribute('aria-pressed',false)}
$('#reset').onclick=center;
$('#paint').onclick=()=>{
 paint=!paint;$('#paint').setAttribute('aria-pressed',paint);
 message(paint?'Drag to draw an aurora. Tap Paint light again to look around.':'Drag to look around. Tap your unicorn for a greeting.');
};

// Pool luminous dots so a long painting session never grows the scene graph.
const dots=600,xyz=new Float32Array(dots*3),colors=new Float32Array(dots*3),birth=new Float32Array(dots).fill(-20);
const paths=new T.BufferGeometry();
paths.setAttribute('position',new T.BufferAttribute(xyz,3));paths.setAttribute('color',new T.BufferAttribute(colors,3));
const brush=new T.Points(paths,new T.ShaderMaterial({
 vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:'varying vec3 tint;void main(){tint=color;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(105./-v.z,2.,90.);}',
 fragmentShader:'varying vec3 tint;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,1.-smoothstep(.02,.5,d));}'
}));
brush.frustumCulled=false;scene.add(brush);
let cursor=0;
const hue=new T.Color(),point=new T.Vector3(),ray=new T.Raycaster();
function mark(p){p.toArray(xyz,3*cursor);birth[cursor]=t;cursor=(cursor+1)%dots}
function aim(e){ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},eye)}
function draw(e){aim(e);mark(ray.ray.at(1.4,point))}
function fade(dt){
 for(let i=0;i<dots;i++){
   const age=t-birth[i];xyz[i*3+1]+=dt*.08;
   hue.setHSL((birth[i]*.18+.65)%1,.89,.66).multiplyScalar(Math.max(0,1-age/5)).toArray(colors,i*3);
 }
 paths.attributes.position.needsUpdate=paths.attributes.color.needsUpdate=true;
}
async function setup(){
 const loader=new GLTFLoader(),textures=new T.TextureLoader();
 const [rasp,friend,...maps]=await Promise.all([raspberry(loader),loadMeshyUnicorn('assets/coco.glb'),
   ...['assets/kingdom.webp','../cretaceous/assets/moonrise.png','assets/grass.webp'].map(url=>textures.loadAsync(url))]);
 maps.forEach(m=>m.colorSpace=T.SRGBColorSpace);
 const animate=kingdom(scene,...maps),pair=herd(scene,rasp,friend);
 const target=new T.Vector3(),dir=new T.Vector3(),palm=new T.Vector3();
 function pick(id){
   selected=id;$('#switch').textContent='Pick '+names[1-id];
   message(names[id]+' selected · Drag to orbit or tap either unicorn.');
   notice=t+3;
 }
 function act(kind){
   pair.action(kind,selected,t);
   focus=kind==='jump'?-30:t;
   notice=t+3.5;
   const name=names[selected];
   message(kind==='greet'?name+' says hello!':kind==='jump'?name+' · Cloud leap':'An apple for '+name+'!');
 }
 pick(selected);
 $('#switch').onclick=()=>{pick(1-selected);act('greet')};
 $('#call').onclick=()=>act('greet');
 $('#eat').onclick=()=>act('eat');
 $('#jump').onclick=()=>act('jump');
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch];if(paint)draw(e)};
 canvas.onpointermove=e=>{
   if(!drag)return;
   if(paint){draw(e);return}
   yaw=drag[2]+(e.clientX-drag[0])*.005;pitch=clamp(drag[3]+(e.clientY-drag[1])*.004,-.09,.68);
 };
 canvas.onpointerup=e=>{
   if(drag&&!paint&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<8){
     aim(e);
     const hit=ray.intersectObjects([...rasp.meshes,...friend.meshes])[0];
     if(hit){pick(Number(friend.meshes.includes(hit.object)));act('greet')}
   }
   drag=null;
 };
 canvas.onlostpointercapture=()=>drag=null;
 const hands=[],held=new Set();
 function pointAtFriend(controller){
   controller.getWorldPosition(point);dir.set(0,0,-1).transformDirection(controller.matrixWorld);
   ray.set(point,dir);
   const hit=ray.intersectObjects([...rasp.meshes,...friend.meshes])[0];
   if(hit)pick(Number(friend.meshes.includes(hit.object)));
 }
 let lastPinch=-10;
 for(let i=0;i<2;i++){
   const hand=r.xr.getHand(i),control=r.xr.getController(i);
   observer.add(hand,control);hands.push(hand);
   control.addEventListener('selectstart',()=>{
     held.add(control);pointAtFriend(control);
     if(t-lastPinch>.3)act('greet');
   });
   control.addEventListener('squeeze',()=>{pointAtFriend(control);act('jump')});
   for(const name of ['selectend','disconnected'])control.addEventListener(name,()=>held.delete(control));
   hand.addEventListener('pinchstart',()=>{lastPinch=t;pointAtFriend(control);act('eat')});
 }
 const buttons=[false,false];
 let openTime=0;
 function gestures(dt){
   let open=false;
   for(const h of hands){
     const w=h.joints.wrist,f=h.joints['index-finger-tip'],m=h.joints['middle-finger-tip'];
     if(!w?.visible||!f?.visible||!m?.visible)continue;
     w.getWorldPosition(palm);f.getWorldPosition(point);
     if(point.distanceTo(palm)>.13&&m.getWorldPosition(dir).distanceTo(palm)>.14){
       open=true;mark(point);
     }
   }
   openTime=open?openTime+dt:0;
   if(openTime>.36&&openTime-dt<=.36)act('greet');
   for(const c of held){c.getWorldPosition(point);dir.set(0,0,-1).transformDirection(c.matrixWorld);mark(point.addScaledVector(dir,.55))}
   for(const [i,source] of Array.from(r.xr.getSession().inputSources).entries()){
     const pressed=source.gamepad?.buttons[4]?.pressed;
     if(pressed&&!buttons[i]){pick(1-selected);act('greet')}
     buttons[i]=pressed;
   }
 }
 offerVR(r,$('#vr'),()=>{observer.position.y=0;held.clear();resize()});
 r.xr.addEventListener('sessionstart',()=>{observer.position.y=1.4});
 $('nav').hidden=false;
 const aimPoint=new T.Vector3(0,1.35,-5),focusPoint=aimPoint.clone();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let zoom=0;
 const clock=new T.Clock();
 let visible=true;
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(canvas);
 r.setAnimationLoop(()=>{
   const dt=Math.min(.12,clock.getDelta());
   if(!visible&&!r.xr.isPresenting)return;
   t+=dt;night=damp(night,Number(dark),2.7,dt);
   const jump=pair.flight(t);
   $('section').hidden=jump>.035||zoom>.15;
   if(t>notice&&!paint&&notice!==-1){
     message(names[selected]+' selected · Drag to orbit or tap either unicorn.');notice=-1;
   }
   if(r.xr.isPresenting){gestures(dt);r.xr.getCamera().getWorldPosition(target)}
   else{
     const close=t-focus<3.76&&jump<.02&&!reduced;
     zoom=damp(zoom,close?1:0,4,dt);
     const height=reduced?1.96:1.35+.64*jump;
     const focusAt=pair.friends[selected].pivot.position;
     focusPoint.lerp(focusAt,1-Math.exp(-dt*6));
     const radius=Math.max(6.99,3.61/(eye.aspect*Math.tan(eye.fov*Math.PI/360)))+(reduced?1.85:1.75*jump);
     const dist=T.MathUtils.lerp(radius,Math.max(selected?4.06:5.25,(selected?1.54:2.24)/(eye.aspect*Math.tan(eye.fov*Math.PI/360))),zoom);
     aimPoint.set(focusPoint.x*zoom,T.MathUtils.lerp(height,selected?.94:1.11,zoom),-5+(focusPoint.z+5)*zoom);
     eye.position.set(-Math.sin(yaw)*dist*Math.cos(pitch),.08+dist*Math.sin(pitch),Math.cos(yaw)*dist*Math.cos(pitch)).add(aimPoint);
     eye.lookAt(aimPoint);eye.getWorldPosition(target);
   }
   pair.tick(t,dt,target,night);animate(t,night,target);fade(dt);
   r.render(scene,eye);
 });
}
setup().catch(e=>{
 console.error(e);message('The vale could not load. ');
 const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>location.reload();$('p').append(retry);
});
