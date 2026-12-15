import {visitors} from './visitors.js?v=trail1';
import {lawn,sightings} from './trails.js?v=trail1';
import {wide,landAt,inGate,otherSide,loadRange,range,excursion,gateZ} from './ranges.js?v=trail1';
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {kingdom} from './kingdom.js?v=trail1';
import {herd} from './herd.js?v=trail1';

import {raspberry} from './raspberry.js?v=trail1';
import {offerVR} from '../enter.js';

import {places,friends} from "./atlas.js?v=trail1";
import {chimes} from "./chimes.js?v=trail1";
import {habitat,flight,landing} from "./habitats.js";
import {V,texture} from "../cretaceous/field.js";
const low=matchMedia("(pointer: coarse)").matches||innerWidth<700||/Quest/.test(navigator.userAgent);
const $=s=>document.querySelector(s),canvas=$('canvas'),scene=new T.Scene();
const r=new T.WebGLRenderer({canvas,antialias:!low});
r.shadowMap.enabled=!low;r.shadowMap.type=T.PCFSoftShadowMap;
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.18;
const eye=new T.PerspectiveCamera(55,1,.035,400),observer=new T.Group();
scene.add(observer);observer.add(eye);
const {clamp,damp}=T.MathUtils;
let focus=-30,notice=0,yaw=0,pitch=.07,paint=false,drag,t=0,night=0,dark=false;
function resize(){
 if(r.xr.isPresenting)return;
 r.setPixelRatio(Math.min(devicePixelRatio,low?1.22:1.5));r.setSize(innerWidth,innerHeight);
 eye.aspect=innerWidth/innerHeight;eye.fov=eye.aspect<.82?64:45;eye.updateProjectionMatrix();
}
resize();addEventListener('resize',resize);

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
const loader=new GLTFLoader(),textures=new T.TextureLoader(),sound=chimes(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const atlas=$('#atlas'),names=Object.keys(places),keys=new Set(),pointers=new Map();
const target=V(),look=V(),spot=V(),step=V(),forward=V(),head=V(),aimPoint=V(),focusPoint=V();
const params=new URLSearchParams(location.search);
if(params.get('preview')==='1')document.head.insertAdjacentHTML('beforeend','<style>header,section,main,aside{visibility:hidden!important}</style>');
let tour=null,selected=0,place,pair,world,animate,detail,busy=false,zoom=0,lens=1,walk=false,ride=false,fly=-40,found=false;
try{found=localStorage.getItem('vale.daisy')==='yes'}catch{}
let guests=[],guest=null;
const current=()=>guest?.f||pair.friends[selected];
const roster=()=>pair.friends.concat(guests.map(g=>g.f));
const companion=()=>guest?selected:1-selected;
const interact=kind=>guest?guest.act(kind,t):pair.action(kind,selected,t);
const discoveries=new Set();
try{for(const id of JSON.parse(localStorage.getItem('vale.sightings')||'[]'))discoveries.add(id)}catch{}
function discover(g){
 guest=g;g.met=true;
 const {id,spec}=g.f;
 if(!discoveries.has(id)){
   discoveries.add(id);
   try{localStorage.setItem('vale.sightings',JSON.stringify([...discoveries]))}catch{}
   sound.sing(g.f.pivot.position,spec.pitch,[1,1.25,1.5,2]);
   message('You found '+spec.name+'! Try a gentle pat.',5);
 }else message(spec.name+' · '+spec.trait+'.');
 labels();g.act('greet',t);
}
function approach(g){
 const p=g.f.pivot.position;
 if((walk||xr())&&target.distanceTo(p)<4.5){discover(g);return}
 // Find a clear spot on the near side, facing the same unicorn. Leave
 // head rotation to the headset in immersive mode.
 const start=xr()?target:eye.position;
 const angle=Math.atan2(start.x-p.x,start.z-p.z);
 for(const radius of [eye.aspect<.82?4.85:4.15,3.5,2.65,1.85])for(const da of [0,.54,-.54,1.2,-1.2,Math.PI]){
   const x=p.x+radius*Math.sin(angle+da),z=p.z+radius*Math.cos(angle+da),y=surface(x,z);
   if(y===null||wide(place)&&inGate({x,z}))continue;
   if(place==='sky'&&Math.abs(y-p.y)>.2)continue;
   go(V(x,y,z));
   if(!xr()){
     yaw=Math.atan2(p.x-x,z-p.z);
     pitch=Math.atan2(y+1.53-p.y-.54*g.f.pony.height,radius);
     lens=clamp(radius*Math.min(eye.aspect/.9,1)/4.15,.75,1);
   }
   discover(g);return;
 }
}
const art=k=>places[k].view||k;
const reverseArt=k=>places[k].reverse||k+'-back';
const xr=()=>r.xr.isPresenting;
function message(s,seconds=4){$('p').textContent=s;notice=t+seconds}
function idle(){
 if(!pair||busy||paint)return;
 const f=current();
 if(guest){message(guest.f.spec.name+' · '+guest.f.spec.trait+'.',Infinity);return}
 if(sightings[place]&&!ride){
   message((walk?'':f.spec.name+' · ')+(wide(place)?'Look beyond the bridge for a visiting unicorn.':place==='sky'?'Look for friends on the floating islands.':'Look for visitors on the hills. Tap a unicorn to get closer.'),Infinity);return
 }
 message(walk&&wide(place)?'Walk through the rose arch to '+places[otherSide(place)].name+'.':walk?'Drag to turn · Tap a spot to travel · Recenter to return':ride?'Drag to look around · Choose Dismount to return':place==='grove'&&!found?'Look for two little ears behind the pink flowers.':wide(place)?f.spec.name+' · Tap the arch to visit '+places[otherSide(place)].name+'.':f.spec.name+' · Tap a friend or the ground. Drag to look around.',Infinity);
}
function labels(){
 if(!pair)return;
 const f=current(),other=pair.friends[companion()];
 $('#switch').hidden=!other;
 $('#switch').textContent=other?.hidden?'Find foal':'Pick '+(other?.id==='sprinkles'?'Sprinkles':other?.id==='raspberry'?'Raspberry':other?.id==='sprout'?'Sprout':other?.id==='sakurabloom'?'Cherry':other?.spec.name||'');
 $('#eat').textContent='Feed '+f.spec.food;
 $('#jump').textContent=place==='lagoon'?'Dolphin leap':'Cloud leap';
 $('#ride').hidden=!!guest||!!f.spec.baby||f.id==='coco'||!!f.spec.mini;
 for(const id of ['call','pet','eat','jump'])$('#'+id).hidden=ride&&(place==='sky'||wide(place));
 $('#ride').textContent=ride?'Dismount':wide(place)?'Trail ride':place==='sky'?'Fly with Lark':place==='lagoon'?'Swim along':'Ride';
 $('#ride').setAttribute('aria-pressed',ride);
 $('#name').textContent=f.spec.name+'  ·  '+f.spec.breed;
 $('#about').textContent=f.spec.trait+'. Loves '+(({berry:'berries',peach:'peaches',mango:'mangoes',cherry:'cherries',blueberry:'blueberries',cloudberry:'cloudberries'})[f.spec.food]||f.spec.food+'s')+'. A gentle pat '+f.spec.spell+'.';
 if(!guest&&other&&!other.hidden&&pair.bond>0)$('#about').textContent+=' '+(pair.bond>=2?'Best friends with ':'Getting to know ')+other.spec.name+'.';
 $('#meet').hidden=!!guest||!other||other.hidden;$('#play').textContent=!guest&&other&&!other.hidden?'Play tag':'Gallop';
 $('#light').textContent=place==='frost'?(dark?'Brighten':'Starlight'):dark?'Daylight':'Moonlight';
 $('#seen').textContent=discoveries.size?'Met on the trail · '+[...discoveries].map(id=>friends[id]?.name).filter(Boolean).join(', '):'Look for distant unicorns and walk up to meet them.';
 $('h1').textContent=places[place].name;
 for(const b of $('#routes').children)b.setAttribute('aria-current',b.dataset.place===place);
}
function center(){
 guest=null;
 if(tour){current().shade.visible=true;tour=null}
 yaw=0;pitch=.07;focus=-30;notice=0;paint=walk=ride=false;fly=-40;zoom=0;lens=1;
 $('#paint').setAttribute('aria-pressed',false);labels();
}
function pick(i){
 if(ride)center();
 if(i>=pair.friends.length){approach(guests[i-pair.friends.length]);return}
 if(guest&&!xr())center();
 selected=i;guest=null;
 if(current().hidden){
   found=true;try{localStorage.setItem('vale.daisy','yes')}catch{}
   pair.action('find',i,t);message('You found Thistledown! Briar is her mum.');focus=t;
 }else message(current().spec.name+' · '+current().spec.trait+'.');
 labels();
}
function act(kind){
 if(!pair||busy)return;
 if(ride&&(place==='sky'||wide(place)))center();
 if(!guest&&(kind==='meet'||kind==='play'))center();
 interact(kind);focus=['jump','play','meet'].includes(kind)?-30:t;
 const {name,food,spell}=current().spec;
 message({greet:name+' says hello!',eat:(/^[aeiou]/.test(food)?'An ':'A ')+food+' for '+name+'!',pet:name+' '+spell+'!',jump:name+' takes off!',play:'Off they go!',meet:place==='frost'?'A little nuzzle for Pip.':place==='grove'?'A little nuzzle for Thistledown.':'A nose-to-nose hello.'}[kind]);
}
function dispose(group){
 if(!group)return;
 const unique=new Set();
 group.traverse(o=>{
   unique.add(o.geometry);unique.add(o.skeleton);unique.add(o.shadow);
   if(o.isInstancedMesh)unique.add(o);
   if(o.material){
     unique.add(o.material);
     for(const v of Object.values(o.material))if(v?.isTexture)unique.add(v);
     for(const u of Object.values(o.material.uniforms||{}))if(u.value?.isTexture)unique.add(u.value);
   }
 });
 for(const resource of unique)resource?.dispose?.();
 group.removeFromParent();
}
async function visit(key,friend){
 if(busy||!Object.hasOwn(places,key))return;
 if(place===key){center();return}
 busy=true;atlas.close();keys.clear();pointers.clear();drag=null;
 const next=new T.Group(),data=places[key],ids=data.residents;
 $('nav').hidden=true;message('Travelling to '+data.name+'…',Infinity);
 try{
   const [ponies,day,moon,grass,tree,rocks,gem,props,reverse]=await Promise.all([
     Promise.all(ids.map(id=>raspberry(loader,id==='coco'?'cococurl':id==='raspberry'?'sunberry':id))),
     textures.loadAsync('assets/'+art(key)+'.webp'),
     ['meadow','shore','sky'].includes(key)?textures.loadAsync('../cretaceous/assets/moonrise.png'):null,
     textures.loadAsync(key==='frost'?'assets/snow.webp':['court','meadow','shore','hollow'].includes(key)?'assets/turf.webp':key==='lagoon'?'assets/sand.webp':'assets/grass.webp'),
     ['grove','hollow'].includes(key)?loader.loadAsync('../nursery/assets/magnolia.glb'):null,
     ['grove','hollow','sky'].includes(key)?loader.loadAsync('../nursery/assets/rock_moss_set_01.glb'):null,
     ['grotto','sky'].includes(key)?textures.loadAsync('assets/gem.webp'):null,loadRange(loader,key),
     textures.loadAsync('assets/'+reverseArt(key)+'.webp')
   ]);
   for(const tex of [day,moon,grass,reverse])if(tex)tex.colorSpace=T.SRGBColorSpace;
   const land=kingdom(next,day,moon||day,grass,key,low||xr(),reverse);
   const extras=habitat(next,key==='hollow'?'grove':key,tree,rocks,gem,grass);
   const weather=props?range(next,key,props,low||xr()):null;
   const residents=herd(next,ponies,ids,sound,found,props);
   dispose(world);scene.add(next);scene.fog=next.fog||null;
   world=next;place=key;pair=residents;animate=land;detail=(time,pos)=>{extras(time);weather?.(time,pos,tour?current().pivot.position:null,xr()?null:eye)};
   guests=visitors(next,key,loader,sound,surface,dispose,()=>world===next);
   selected=Math.max(0,ids.indexOf(friend));if(current().hidden)selected=0;
   // Put the requested friend near the visitor, keeping the friendship key
   // and roster order stable. Do not reveal a hidden foal on a deep link.
   if(selected===1){
     const [first,second]=pair.friends;
     [first.route,second.route]=[second.route,first.route];
   }
   t=0;birth.fill(-20);center();dark=!!data.night;night=Number(dark);labels();
   pair.tick(0,0,V(0,1.5,2),night);focusPoint.copy(current().pivot.position);
   if(xr())observer.position.set(0,1.45,0);lastPet=-4;
   $('nav').hidden=false;message(data.note);
   history.replaceState(null,'','?place='+key+(friend?'&friend='+encodeURIComponent(friend):''));
   updateBoard();sound.sing(current().pivot.position,current().spec.pitch);
 }catch(e){
   console.error(e);dispose(next);$('nav').hidden=!pair;
   message('Cannot reach '+data.name+'. ',Infinity);
   const retry=document.createElement('button');retry.textContent='Try again';retry.onclick=()=>visit(key,friend);$('p').append(retry);
 }finally{busy=false}
}
for(const [key,data] of Object.entries(places)){
 const b=document.createElement('button');b.dataset.place=key;b.style.setProperty('--art','url(assets/'+art(key)+'.webp)');
 b.innerHTML='<span><b>'+data.name+'</b><em>'+data.residents.map(id=>id==='thistle'?'a hidden foal':friends[id].name).join(' &amp; ')+'</em></span>';
 b.onclick=()=>{atlas.close();visit(key)};$('#routes').append(b);
}
$('#map').onclick=()=>{if(pair&&!busy){labels();atlas.showModal()}};
$('#light').onclick=()=>{dark=!dark;labels()};
$('#audio').onclick=()=>$('#audio').setAttribute('aria-pressed',sound.toggle());
addEventListener('pointerdown',sound.unlock);addEventListener('keydown',sound.unlock);
$('#reset').onclick=center;
$('#paint').onclick=()=>{
 paint=!paint;$('#paint').setAttribute('aria-pressed',paint);
 if(paint)message('Draw a ribbon of light. Tap Paint light again to turn.',Infinity);else idle();
};
$('#switch').onclick=()=>{const reveal=pair.friends[companion()].hidden;pick(companion());if(!reveal)act('greet')};
for(const [button,kind] of Object.entries({call:'greet',eat:'eat',pet:'pet',jump:'jump',play:'play',meet:'meet'})){
 $('#'+button).onclick=()=>{atlas.close();act(kind)};
}
$('#ride').onclick=()=>{
 if(ride){center();return}
 center();ride=true;pitch=.13;labels();idle();
 if(place==='sky')fly=t;
 if(wide(place)){
   fly=t;tour=excursion(current());
   current().flight=current().eating=current().cast=-40;
 }
};
const surface=(x,z)=>wide(place)?landAt(x,z):place==='meadow'||place==='shore'?lawn(x,z):landing(x,z,place==='sky');
function go(p){
 if(wide(place)&&inGate(p)){visit(otherSide(place));return}
 if(tour)center();
 if(xr()){
   r.xr.getCamera().getWorldPosition(head);
   observer.position.x+=p.x-head.x;observer.position.z+=p.z-head.z;observer.position.y=1.45+p.y;
 }else{
   walk=true;ride=false;fly=-40;pitch=0;spot.copy(p);lens=1;labels();idle();
 }
}
const floorPt=V();
function ground(ray){
 // Sample along the ray so a raised walkway is hit before the ground behind it.
 for(let d=.4;d<34;d+=.12){
   ray.at(d,floorPt);const y=surface(floorPt.x,floorPt.z);
   if(y!==null&&Math.abs(floorPt.y-y)<.081){floorPt.y=y;return floorPt}
 }
 return null;
}
function hitGate(){
 if(!wide(place)||Math.abs(ray.ray.direction.z)<.001)return false;
 const d=(gateZ-ray.ray.origin.z)/ray.ray.direction.z;
 if(d<=0||d>35)return false;
 ray.ray.at(d,step);
 if(Math.abs(step.x)>1.43||step.y<.16||step.y>3.88)return false;
 visit(otherSide(place));return true;
}
function hitFriend(){
 const visible=roster();
 const hit=ray.intersectObjects(visible.flatMap(f=>f.pony.meshes),false)[0];
 return hit?visible.findIndex(f=>f.pony.meshes.includes(hit.object)):-1;
}
function tap(e){
 aim(e);
 const i=hitFriend();
 if(i>=pair.friends.length){pick(i);return}
 if(i>=0){const hidden=pair.friends[i].hidden;pick(i);if(!hidden)act('greet');return}
 if(hitGate())return;
 const p=ground(ray.ray);if(p)go(p);
}
function span(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
 if(!pair||busy)return;
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);
 if(pointers.size===2){drag={span:span(),lens};return}
 drag={x:e.x,y:e.y,yaw,pitch};if(paint)draw(e);
};
canvas.onpointermove=e=>{
 if(!drag||!pointers.has(e.pointerId))return;
 pointers.set(e.pointerId,e);
 if(pointers.size>1){if(drag.span)lens=clamp(drag.lens*span()/drag.span,.75,3.5);return}
 if(paint){draw(e);return}
 yaw=drag.yaw+(e.x-drag.x)*.005;pitch=clamp(drag.pitch+(e.y-drag.y)*.004,walk?-.98:-.09,walk?1.05:.68);
};
canvas.onpointerup=e=>{
 if(drag&&!drag.span&&!paint&&pointers.size===1&&Math.hypot(e.x-drag.x,e.y-drag.y)<8)tap(e);
 pointers.delete(e.pointerId);drag=null;
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);drag=null};
canvas.onwheel=e=>{e.preventDefault();lens=clamp(lens*Math.exp(-e.deltaY*.001),.75,3.5)};
addEventListener('keydown',e=>{
 if(atlas.open||xr()||!pair||busy)return;
 if(e.key==='Escape')center();
 if(!/^(w|a|s|d|arrowup|arrowdown|arrowright|arrowleft)$/i.test(e.key))return;
 e.preventDefault();if(!walk)go(V(0,0,-1.63));keys.add(e.key.toLowerCase());
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());
function explore(dt){
 const key=(a,b)=>Number(keys.has(a)||keys.has(b));
 const x=key('d','arrowright')-key('a','arrowleft'),z=key('w','arrowup')-key('s','arrowdown');
 step.set(x*Math.cos(yaw)+z*Math.sin(yaw),0,x*Math.sin(yaw)-z*Math.cos(yaw)).normalize().multiplyScalar(dt*2.44).add(spot);
 const y=surface(step.x,step.z);if(y!==null){step.y=y;spot.copy(step)}
 if(!busy&&wide(place)&&inGate(spot)&&keys.size)visit(otherSide(place));
 eye.position.copy(spot);eye.position.y+=1.53;
 eye.rotation.set(-pitch,-yaw,0,'YXZ');
}

// The board follows the teleport origin, never the orientation of the headset.
const board=new T.Mesh(new T.PlaneGeometry(.99,.49),new T.MeshBasicMaterial({transparent:true,toneMapped:false}));
board.visible=false;observer.add(board);board.position.set(-1.07,-.43,-1.51);board.rotation.y=.54;board.rotation.x=-.14;
const nextPlace=()=>names[(names.indexOf(place)+1)%names.length];
function updateBoard(){
 board.material.map?.dispose();
 board.material.map=texture(768,384,c=>{
   c.fillStyle='#241844';c.beginPath();c.roundRect(3,3,762,378,38);c.fill();
   c.lineWidth=5;c.strokeStyle='#ffdc9f';c.stroke();c.textAlign='center';
   c.font='bold 43px sans-serif';c.fillStyle='#ffe8b5';c.fillText('Travel  ·  '+places[nextPlace()].name+'  →',384,92);
   c.fillStyle='white';c.fillText('Pet',127,216);c.fillText('Feed',382,216);c.fillText('Leap',639,216);
   c.font='37px sans-serif';c.fillText('Switch friend     ·     Day / night',384,337);
   c.fillRect(12,127,744,3);c.fillRect(12,256,744,3);c.fillRect(256,127,3,129);c.fillRect(512,127,3,129);
 });
 board.material.needsUpdate=true;
}
function pressBoard(uv){
 if(uv.y>2/3)visit(nextPlace());
 else if(uv.y>1/3)act(['pet','eat','jump'][Math.min(2,Math.floor(uv.x*3))]);
 else if(uv.x>.55){dark=!dark;labels()}
 else if(guest||pair.friends.length>1)pick(companion());
}
const hands=[],held=new Set(),controllers=[],buttons=[],dir=V(),palm=V(),tips=V();
function aimControl(c){
 c.getWorldPosition(point);dir.set(0,0,-1).transformDirection(c.matrixWorld);ray.set(point,dir);
}
function select(c,pinch){
 if(busy||!pair)return;
 sound.unlock();aimControl(c);
 const panel=ray.intersectObject(board)[0];
 if(panel){pressBoard(panel.uv);return}
 const i=hitFriend();
 if(i>=pair.friends.length){pick(i);if(pinch&&guest===guests[i-pair.friends.length])act('eat');return}
 if(i>=0){
   const hidden=pair.friends[i].hidden;pick(i);if(!hidden)act(pinch?'eat':'greet');
 }else{
   if(hitGate())return;
   const p=ground(ray.ray);if(p){go(p);return}
   act(pinch?'eat':'greet');
 }
 if(!pinch)held.add(c);
}
for(let i=0;i<2;i++){
 const h=r.xr.getHand(i),c=r.xr.getController(i);
 observer.add(h,c);hands.push(h);
 const ring=new T.Mesh(new T.RingGeometry(.14,.18,32),new T.MeshBasicMaterial({color:0x99ffef,side:T.DoubleSide}));
 ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
 const line=new T.Line(new T.BufferGeometry().setFromPoints([V(),V(0,0,-1)]),new T.LineBasicMaterial({color:0xd4fbff,transparent:true,opacity:.51}));
 c.add(line);controllers.push({c,ring,line});
 c.addEventListener('selectstart',e=>{if(!e.data?.hand)select(c,false)});
 c.addEventListener('squeeze',()=>{if(pair&&!busy){aimControl(c);const i=hitFriend();if(i>=0)pick(i);act('jump')}});
 for(const name of ['selectend','disconnected'])c.addEventListener(name,()=>held.delete(c));
 h.addEventListener('pinchstart',()=>select(c,true));
}
let openTime=0,lastPet=-4;
function gestures(dt){
 let open=false;
 for(const {c,line,ring} of controllers){
   ring.visible=false;if(!c.visible)continue;
   aimControl(c);
   const panel=ray.intersectObject(board)[0],p=panel?null:ground(ray.ray);
   line.scale.z=panel?.distance||(p?p.distanceTo(ray.ray.origin):1.7);
   if(p){ring.visible=true;ring.position.copy(p);ring.position.y+=.045}
   if(held.has(c))mark(ray.ray.at(.55,point));
 }
 for(const h of hands){
   const w=h.joints.wrist,f=h.joints['index-finger-tip'],m=h.joints['middle-finger-tip'];
   if(!w?.visible||!f?.visible||!m?.visible)continue;
   w.getWorldPosition(palm);f.getWorldPosition(point);
   if(point.distanceTo(palm)>.13&&m.getWorldPosition(dir).distanceTo(palm)>.14){
     open=true;mark(point);
     for(const [index,a] of roster().entries()){
       const bone=a.pony.head||a.pony.rig.head;
       if(t-lastPet>1.9&&bone.getWorldPosition(tips).distanceTo(point)<.34){pick(index);act('pet');lastPet=t}
     }
   }
 }
 openTime=open?openTime+dt:0;
 if(openTime>.36&&openTime-dt<=.36&&t-lastPet>1.9)act('greet');
 for(const [i,source] of Array.from(r.xr.getSession().inputSources).entries()){
   const pressed=source.gamepad?.buttons[4]?.pressed;
   if(pressed&&!buttons[i]&&(guest||pair.friends.length>1))pick(companion());
   buttons[i]=pressed;
 }
}
offerVR(r,$('#vr'),()=>{
 observer.position.set(0,0,0);held.clear();board.visible=false;
 for(const {ring} of controllers)ring.visible=false;
 r.shadowMap.enabled=!low;center();resize();
});
r.xr.addEventListener('sessionstart',()=>{
 observer.position.set(0,1.45,0);center();board.visible=true;r.shadowMap.enabled=false;
});
const clock=new T.Clock();
let visible=true;
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(canvas);
function camera(dt,jump){
 const f=current(),p=f.pivot.position;
 const close=t-focus<3.76&&jump<.02&&!reduced;
 zoom=damp(zoom,close?1:0,4,dt);
 const show=jump>.035||zoom>.15||ride||walk||lens>1.2;
 if($('section').hidden!==show)$('section').hidden=show;
 if(eye.zoom!==lens){eye.zoom=lens;eye.updateProjectionMatrix()}
 if(walk){explore(dt);return}
 if(ride){
   const a=f.yaw-yaw+(tour?.08:place==='sky'?.14:.51);
   const h=f.pony.height;
   aimPoint.copy(p);aimPoint.y+=.64*h;
   const d=(eye.aspect<.85?5.4:4.24)+(place==='sky'?1.32:0);
   eye.position.set(-Math.sin(a)*d,.68+pitch*d,-Math.cos(a)*d).add(aimPoint);
   if(tour)eye.position.y=Math.max(eye.position.y,(landAt(eye.position.x,eye.position.z)??0)+1.35);
   look.set(Math.sin(a)*.57,.02,Math.cos(a)*.57).add(aimPoint);
   eye.lookAt(look);return;
 }
 const height=reduced?1.83:1.28+.68*jump;
 focusPoint.lerp(p,1-Math.exp(-dt*6));
 const half=eye.aspect*Math.tan(eye.fov*Math.PI/360);
 const alone=pair.friends.length===1;
 const radius=Math.max(alone?6.5:7.3,(alone?3.18:wide(place)&&eye.aspect<.82?3.19:3.67)/half)+(reduced?1.85:1.84*jump);
 const dist=T.MathUtils.lerp(radius,Math.max(3.2,f.pony.height*2.34,f.pony.height/half),zoom);
 aimPoint.set(focusPoint.x*zoom,T.MathUtils.lerp(height,f.pony.height*(f.id==="sprinkles"?.64:.51)+focusPoint.y,zoom),-5+(focusPoint.z+5)*zoom);
 eye.position.set(-Math.sin(yaw)*dist*Math.cos(pitch),.08+dist*Math.sin(pitch),Math.cos(yaw)*dist*Math.cos(pitch)).add(aimPoint);
 eye.lookAt(aimPoint);
}
r.setAnimationLoop(()=>{
 const dt=Math.min(.12,clock.getDelta());
 if(!pair||(!visible&&!xr()))return;
 t+=dt;night=damp(night,Number(dark),2.7,dt);
 if(t>notice&&!busy)idle();
 if(xr()){gestures(dt);r.xr.getCamera().getWorldPosition(target)}
 else eye.getWorldPosition(target);
 pair.tick(t,dt,target,night,ride?selected:-1);
 if(tour){if(tour(t-fly,current()))center()}
 else if(ride&&place==='sky'){
   const u=clamp((t-fly)/22,0,1),f=current();
   flight.getPointAt(u,f.pivot.position);flight.getTangentAt(u,forward);
   f.yaw=Math.atan2(forward.x,forward.z);f.pivot.rotation.set(-forward.y*.43,f.yaw,0,'YXZ');
   f.wings(t,Math.min(1,u*14,(1-u)*14));f.shade.visible=false;
   f.pony.update(t,{walk:0,cycle:0,tuck:Math.min(1,u*14,(1-u)*14),graze:0,bow:0,turn:0});
   if(u>=1)center();
 }else if(place==='sky')current().shade.visible=true;
 if(!xr()){camera(dt,pair.flight(t));eye.getWorldPosition(target)}
 for(const g of guests){
   g.update(t,dt,target,night);
   if((walk||xr())&&!busy&&!ride){
     const d=Math.hypot(g.f.pivot.position.x-target.x,g.f.pivot.position.z-target.z);
     if(guest===g&&d>6.1&&t-g.f.flight>2.75){guest=null;labels();idle()}
     if(!guest&&d<3.75&&!g.met){discover(g)}
     if(d>6.1)g.met=false;
   }
 }
 animate(t,night,target);detail(t,target);fade(dt);
 sound.listen(xr()?r.xr.getCamera():eye,place);r.render(scene,eye);
});
const start=params.get('place');
visit(Object.hasOwn(places,start)?start:names.find(k=>places[k].residents.includes(params.get('friend')))||'meadow',params.get('friend'));
