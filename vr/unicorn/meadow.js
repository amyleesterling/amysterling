import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {habitat} from '../cretaceous/habitat.js?v=2';
import {loadMeshyUnicorn} from './meshy-unicorn.js';
import {raspberry} from './raspberry.js';
import {offerVR} from '../enter.js';

const $=s=>document.querySelector(s),canvas=$('canvas'),scene=new T.Scene();
const r=new T.WebGLRenderer({canvas,antialias:true});
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.18;
const eye=new T.PerspectiveCamera(55,1,.035,400),observer=new T.Group();
scene.add(observer);observer.add(eye);
const {clamp,damp}=T.MathUtils;
let yaw=0,pitch=0,close=false,paint=false,drag,pet=-10,t=0,progress=0;
const coco=new URLSearchParams(location.search).get('friend')==='coco';
if(coco){
 $('#switch').textContent='Meet Raspberry';$('#switch').href='./';
 $('#call').textContent='Call Coco';message('Waiting for Coco…');
}else{
 document.body.classList.add('raspberry');
 $('small').textContent='MOONLIT MEADOW  /  M10';
 $('h1').textContent='Raspberry Mango';
}
function resize(){
 if(r.xr.isPresenting)return;
 r.setPixelRatio(Math.min(devicePixelRatio,1.55));r.setSize(innerWidth,innerHeight);
 eye.aspect=innerWidth/innerHeight;eye.fov=eye.aspect<.82?65:48;eye.updateProjectionMatrix();
}
resize();addEventListener('resize',resize);
function center(){yaw=0;pitch=0;if(!coco)$('section').hidden=false}
$('#reset').onclick=center;
function message(s){$('p').textContent=s}
function greet(){
 $('section').hidden=true;
 if(!coco){
   close=true;pet=t;message('Raspberry bows. Drag to walk around her or choose Paint light.');return;
 }
 center();
 if(!close){close=true;$('#call').textContent='Pet Coco';message('Coco is coming closer. Tap her mane to say hello.')}
 else{pet=t;message('A little bow! Choose Paint light and drag a ribbon through the air.')}
}
$('#call').onclick=greet;
$('#paint').onclick=()=>{
 $('section').hidden=true;paint=!paint;$('#paint').setAttribute('aria-pressed',paint);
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
 const a={clearMeadow:true},models=new GLTFLoader(),textures=new T.TextureLoader();
 const files={fern:'fern.glb',soil:'forrest_ground_01.jpg',bark:'bark_brown_02.jpg',sunrise:'sunrise.png',moonrise:'moonrise.png'};
 const [pony]=await Promise.all([coco?loadMeshyUnicorn('assets/coco.glb'):raspberry(models),...Object.entries(files).map(async([key,file])=>{
   a[key]=await (key==='fern'?models:textures).loadAsync('../cretaceous/assets/'+file);
   if(key!=='fern')a[key].colorSpace=T.SRGBColorSpace;
 })]);
 const animate=habitat(scene,a),shade=meadow();
 const rim=new T.PointLight(0xf8a1ff,15,7);rim.position.set(2,2,-5);
 const key=new T.PointLight(0xffdecf,coco?8:15,7);key.position.set(-1,2.6,-.5);
 scene.add(rim,key,pony.root);if(coco)pony.root.scale.setScalar(.59);
 // Keep the original sculpt's local gaze and the fitted eyelids aligned.
 if(coco)pony.root.rotation.y=-2.39;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch];if(paint)draw(e)};
 canvas.onpointermove=e=>{
   if(!drag)return;
   if(paint){draw(e);return}
   if(!coco&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>4)$('section').hidden=true;
   yaw=drag[2]+(e.clientX-drag[0])*.004;pitch=clamp(drag[3]+(e.clientY-drag[1])*.004,-1.2,1.2);
 };
 canvas.onpointerup=e=>{
   if(drag&&!paint&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<8){
     aim(e);if(ray.intersectObjects(pony.meshes).length)greet();
   }
   drag=null;
 };
 canvas.onlostpointercapture=()=>drag=null;
 const hands=[],held=new Set();
 for(let i=0;i<2;i++){
   const hand=r.xr.getHand(i),control=r.xr.getController(i);
   observer.add(hand,control);hands.push(hand);
   control.addEventListener('selectstart',()=>{held.add(control);greet()});
   for(const name of ['selectend','disconnected'])control.addEventListener(name,()=>held.delete(control));
   hand.addEventListener('pinchstart',()=>{pet=t});
 }
 const target=new T.Vector3(),dir=new T.Vector3(),palm=new T.Vector3();
 let openTime=0;
 function gestures(dt){
   let open=false;
   for(const h of hands){
     const w=h.joints.wrist,f=h.joints['index-finger-tip'],m=h.joints['middle-finger-tip'];
     if(!w?.visible||!f?.visible||!m?.visible)continue;
     w.getWorldPosition(palm);f.getWorldPosition(point);
     if(point.distanceTo(palm)>.13&&m.getWorldPosition(dir).distanceTo(palm)>.14){
       open=true;if(close)mark(point);
     }
   }
   openTime=open?openTime+dt:0;
   if(openTime>.36&&openTime-dt<=.36)greet();
   for(const c of held){c.getWorldPosition(point);dir.set(0,0,-1).transformDirection(c.matrixWorld);mark(point.addScaledVector(dir,.55))}
 }
 offerVR(r,$('#vr'),()=>{observer.position.y=0;held.clear();resize()});
 r.xr.addEventListener('sessionstart',()=>{observer.position.y=1.27});
 message(coco?'Drag to look around. In VR, hold out an open hand or press a trigger to call Coco.':'Drag to explore. In VR, raise a hand or press a trigger.');
 $('nav').hidden=false;
 let last=0;
 r.setAnimationLoop(now=>{
   const dt=clamp((now-last)/1000,0,.065);t+=dt;last=now;
   if(r.xr.isPresenting){gestures(dt);r.xr.getCamera().getWorldPosition(target)}
   else if(!coco){
     const dist=Math.max(5.38,2.32/(eye.aspect*Math.tan(eye.fov*Math.PI/360)));
     const angle=clamp(pitch,-.72/dist,.6);
     eye.position.set(-Math.sin(yaw)*dist*Math.cos(angle),1.34+dist*Math.sin(angle),-4.15+Math.cos(yaw)*dist*Math.cos(angle));
     eye.lookAt(0,1.14,-4.15);
   }else{
     eye.position.set(0,1.12,eye.aspect<.82?1:0);
     eye.rotation.set(-.043+pitch,yaw,0,'YXZ');eye.getWorldPosition(target);
   }
   const bow=Math.sin(Math.PI*clamp((t-pet)/1.7,0,1));
   if(!coco){
     pony.update(t,bow);
     shade.position.z=-4.15;shade.scale.set(3.4,1.35,1);
   }else{
     progress=Math.min(1,progress+(close?dt*.31:0));
     const u=progress*progress*(3-2*progress),walk=Math.sin(progress*Math.PI);
     pony.root.position.set(.36-.66*u,0,-3.65+.98*u);
     shade.position.x=pony.root.position.x;shade.position.z=pony.root.position.z;
     pony.root.rotation.y=-2.39+.25*walk;
     pony.update(t,{trot:walk,excitement:bow});pony.trackViewer(target,dt);
     pony.rig.head.rotation.z-=bow*.24;
   }
   animate(t,.91,bow);fade(dt);r.render(scene,eye);
 });
}
setup().catch(e=>{console.error(e);message('The meadow could not load. Reload to try again.')});

import {Garden,V,rand,TAU,halo,shadow} from '../cretaceous/field.js';
function meadow(){
 const greens=new Garden(),petals=new Garden(),tips=[];
 for(let i=0;i<340;i++){
   const z=rand(-10,-1),x=rand(-5,5);
   if(Math.abs(x)<1.25&&z>-5.2)continue;
   const base=V(x,-.025,z),h=rand(.07,.33);
   for(let j=0;j<6;j++)greens.blade(base,j*2.4,h*.71,h*rand(.3,1),h*.3,h*.095,'#112739','#51c592',4);
   if(i%3)continue;
   const top=V(x,h*1.25,z);
   greens.stem(base,top,.007,.004,'#245561','#75cba5');
   const tint=['#ff9add','#93ffef','#c4a2ff','#ffdb8a'][i%4];
   for(let j=0;j<6;j++)petals.blade(top,j*TAU/6,h*.32,h*.19,-h*.04,h*.095,'#fff8da',tint,5);
   tips.push(x,h*1.3,z);
 }
 greens.build(scene);
 petals.build(scene,false,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(tips,3));
 scene.add(new T.Points(geometry,new T.PointsMaterial({map:halo([[0,.84],[.32,.28],[1,0]]),color:0xffb3fc,size:.51,blending:T.AdditiveBlending,transparent:true,depthWrite:false})));
 return shadow(scene,0,.012,0,2,1.3,.67);
}
