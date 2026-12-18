import {withRetry} from './asset-retry.js?v=duet23';
import {lines} from './dialogue.js?v=rose62';
import {sites,promenade} from './estate-plan.js?v=vista25';
import {fieldBook} from './footsteps.js?v=starlit58';
import {mapSign} from './map-sign.js?v=rose62';
import {gardenMap} from './estate-map.js?v=rose62';
import {inCastle,castleName,pointsToCastle,passages} from './castle-route.js?v=falls48';
import {stopLine} from './landmarks.js?v=tide55';
import {chart} from './chart.js?v=starlit58';
import {routesFor,outing} from './outings.js?v=orbit53';
import {prepareRegion,safeFloor,landOnSurface} from './realms.js?v=owls65';
import {journeyStart,shortcuts} from './processional.js?v=rose62';
import {tours,routeFor,nextStop,album} from './tours.js?v=peacock15';
import {visitors} from './visitors.js?v=rose62';
import {sightings} from './trails.js?v=photo24';
import {wide,inGate,otherSide,loadRange,range,gateZ} from './ranges.js?v=rose62';
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {kingdom} from './kingdom.js?v=rose62';
import {herd} from './herd.js?v=rose62';

import {raspberry} from './raspberry.js?v=canter33';
import {offerVR} from '../enter.js';
import {photoCamera} from './camera.js?v=vista25';
import {clearOrbit,familyView,familyWeight} from './lens.js?v=lily18';
import {trackedHead} from './headset.js?v=stereo16';
import {stereoView} from './stereo-view.js?v=optics27';

import {places,friends} from "./atlas.js?v=pearl7";
import {chimes} from "./chimes.js?v=owls65";
import {dressBows} from './lagoon-gift.js?v=nacre42';
import {sign,loadCharms} from './sign.js?v=queen60';
import {playDates} from './play-dates.js?v=queen60';
import {playMusic} from './play-music.js?v=charm40';
import {visitAt,visitorsBook} from './visitor-book.js?v=2';
import {prismControls} from './prism-controls.js?v=prism37';
import {storyRibbon} from './story-ribbon.js?v=petals36';
import {silkHand} from './silk-hand.js?v=forest45';
import {handLevels} from './hand-levels.js?v=ripple52';
import {handGrab} from './hand-grab.js?v=nacre42';
import {signMount} from './sign-mount.js?v=queen60';
import {V} from "../cretaceous/field.js";
const low=matchMedia("(pointer: coarse)").matches||innerWidth<700||/Quest/.test(navigator.userAgent);
const $=s=>document.querySelector(s),canvas=$('canvas'),scene=new T.Scene();
// A browser may decline the preferred GPU or multisampling but still
// provide a perfectly usable WebGL 2 context with its default options.
const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
  ||canvas.getContext('webgl2');
if(!context)throw new DOMException('WebGL 2 unavailable','NotSupportedError');
const r=new T.WebGLRenderer({canvas,context,antialias:context.getContextAttributes()?.antialias});
const graphics=$('#graphics');
let restoring=false;
r.shadowMap.enabled=!low;r.shadowMap.type=T.PCFSoftShadowMap;
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.18;
const eye=new T.PerspectiveCamera(55,1,.035,400),observer=new T.Group();
scene.add(observer);observer.add(eye);
const {clamp,damp}=T.MathUtils;
let portrait=null,focus=-30,notice=0,yaw=0,pitch=.07,paint=false,drag,t=0,night=0,dark=false;
let framedSite=null;
let arrival=null;
function siteLens(site){
 if(site.span)return Math.min(site.lens,eye.aspect*Math.tan(eye.fov*Math.PI/360)*site.span);
 return eye.aspect<.68&&site.portraitLens?site.portraitLens:site.lens??(eye.aspect<.82?.77:.79);
}
let roomDrawn=false;
function resize(){
 if(r.xr.isPresenting)return;
 roomDrawn=false;
 // Retain the detail in eyes, blossoms and narrow carriage trim on HiDPI
 // screens. Keep a ceiling on drawing-buffer memory for large displays.
 const budget=low?3_500_000:9_000_000;
 const density=Math.sqrt(budget/Math.max(1,innerWidth*innerHeight));
 r.setPixelRatio(Math.min(devicePixelRatio,low?2.3:2.5,Math.max(1,density)));
 r.setSize(innerWidth,innerHeight);
 const auto=framedSite&&lens===siteLens(framedSite);
 eye.aspect=innerWidth/innerHeight;eye.fov=eye.aspect<.82?64:45;
 if(auto)lens=siteLens(framedSite);
 eye.updateProjectionMatrix();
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
brush.frustumCulled=false;brush.visible=false;scene.add(brush);
let cursor=0;
const hue=new T.Color(),point=new T.Vector3(),ray=new T.Raycaster();
function mark(p){brush.visible=true;p.toArray(xyz,3*cursor);birth[cursor]=t;cursor=(cursor+1)%dots}
function aim(e){ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},eye)}
function draw(e){aim(e);mark(ray.ray.at(1.4,point))}
function fade(dt){
 if(!brush.visible)return;
 // The most recent mark expires last. Leave both GPU buffers alone
 // between drawings, including when the whole realm has changed.
 if(t-birth[(cursor+dots-1)%dots]>=5){brush.visible=false;return}
 for(let i=0;i<dots;i++){
   const age=t-birth[i];xyz[i*3+1]+=dt*.08;
   hue.setHSL((birth[i]*.18+.65)%1,.89,.66).multiplyScalar(Math.max(0,1-age/5)).toArray(colors,i*3);
 }
 paths.attributes.position.needsUpdate=paths.attributes.color.needsUpdate=true;
}
const loader=withRetry(new GLTFLoader()),textures=withRetry(new T.TextureLoader());
const sound=chimes(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const atlas=$('#atlas'),names=Object.keys(places),keys=new Set(),pointers=new Map();
const target=V(),look=V(),spot=V(),step=V(),head=V(),aimPoint=V(),focusPoint=V();
const params=new URLSearchParams(location.search);
const preview=params.get('preview')==='1';
const atlasBook=fieldBook(),mapPoint=V();
addEventListener('pagehide',atlasBook.flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)atlasBook.flush()});
addEventListener('storage',e=>atlasBook.update(e.key));
if(preview)document.head.insertAdjacentHTML('beforeend','<style>header,section,main,aside,#crossing{visibility:hidden!important}</style>');
let recital=null;
let attraction=null,region=null,tour=null,selected=0,place,pair,world,animate,detail,busy=false,zoom=0,lens=1,walk=false,ride=false,found=false;
try{found=localStorage.getItem('vale.daisy')==='yes'}catch{}
let guests=[],guest=null,story=null,storyPanel=null,trail=null,encountered=false;
const keepsakes=album();
let reward=-1;
const area=()=>trail?.stops.find(stop=>stop.place===place);
const viewer=trackedHead(observer);
const immersive=()=>xr()?viewer(r.xr.getCamera()):null;
const combinedView=stereoView();
function detailCamera(){
 if(!xr())return eye;
 const rig=r.xr.getCamera();
 return combinedView(viewer(rig),rig.cameras);
}
const current=()=>guest?.f||pair.friends[selected];
const roster=()=>pair.friends.concat(guests.map(g=>g.f));
const companion=()=>guest?selected:pair.friends.length>1?(selected+1)%pair.friends.length:-1;
const interact=kind=>guest?guest.act(kind,t):pair.action(kind,selected,t);
const discoveries=new Set();
try{for(const id of JSON.parse(localStorage.getItem('vale.sightings')||'[]'))discoveries.add(id)}catch{}
function discover(g){
 showLandmark(null);guest=g;g.met=true;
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
 if(story||!pair||busy||paint)return;
 const f=current();
 if(guest){message(guest.f.spec.name+' · '+guest.f.spec.trait+'.',Infinity);return}
 if(region?.castle){
   message(walk?'Tap the floor to walk. Open Map to find the bell tower.':'Walk across the courtyard and up the rose steps.',Infinity);return;
 }
 if(place==='grove'&&!found&&!walk&&!ride){message('Look for two little ears behind the pink flowers.',Infinity);return}
 if(region&&!ride){
   const detail=region.sites.find(site=>Math.hypot(site.entry[0]-spot.x,site.entry[1]-spot.z)<4);
   const prompt=place==='shore'&&f.id==='nereid'?'Dive to meet Ondine.':place==='lagoon'?'Try Swim along to explore the reef.':place==='sky'?'Fly with Lark or follow the rainbow bridges.':'Open the map to choose a stop.';
   message(walk?(detail?detail.title+'  ·  ':'')+'Tap the ground to move. Choose Map to explore farther.':f.spec.name+'  ·  '+prompt,Infinity);return;
 }
 if(sightings[place]&&!ride){
   message((walk?'':f.spec.name+' · ')+(wide(place)?'Look beyond the bridge for a visiting unicorn.':place==='sky'?'Look for friends on the floating islands.':'Look for visitors on the hills. Tap a unicorn to get closer.'),Infinity);return
 }
 message(walk&&wide(place)?'Walk through the rose arch to '+places[otherSide(place)].name+'.':walk?'Drag to turn · Tap a spot to travel · Recenter to return':ride?'Drag to look around · Choose Dismount to return':place==='grove'&&!found?'Look for two little ears behind the pink flowers.':wide(place)?f.spec.name+' · Tap the arch to visit '+places[otherSide(place)].name+'.':f.spec.name+' · Tap a friend or the ground. Drag to look around.',Infinity);
}
function labels(){
 if(story||!pair)return;
 const f=current(),other=pair.friends[companion()],mate=guest?null:pair.friends[1-selected];
 $('#landmarks').hidden=!region;$('#area-map').hidden=!region||!!attraction;
 if(region)$('#landmarks span').textContent=(region.name||places[place].name)+' map';
 $('#recital').hidden=place!=='lagoon'||ride||!!guest;
 $('#dive').hidden=ride||!!guest||!!trail||!(place==='lagoon'||place==='shore'&&f.id==='nereid');
 $('#dive').textContent=place==='lagoon'?'To the shore':'Dive to Pearl Lagoon';
 $('#switch').hidden=!other;
 $('#switch').textContent=other?.hidden?'Find foal':'Pick '+(other?.id==='sprinkles'?'Sprinkles':other?.id==='raspberry'?'Raspberry':other?.id==='sprout'?'Sprout':other?.id==='sakurabloom'?'Cherry':other?.spec.name||'');
 $('#eat').textContent='Feed '+f.spec.food;
 $('#jump').textContent=place==='lagoon'?'Dolphin leap':'Cloud leap';
 $('#ride').hidden=!!guest||!!f.spec.baby||f.id==='coco'||!!f.spec.mini||!region?.ride;
 showRide(ride);
 for(const id of ['call','pet','eat','jump'])$('#'+id).hidden=ride;
 $('#ride').textContent=ride?'Dismount':wide(place)||region?.ridePoints?'Trail ride':place==='sky'?'Fly with Lark':place==='lagoon'?'Swim along':'Ride';
 $('#ride').setAttribute('aria-pressed',ride);
 $('#name').textContent=f.spec.name+'  ·  '+f.spec.breed;
 $('#about').textContent=f.spec.trait+'. Loves '+(({berry:'berries',peach:'peaches',mango:'mangoes',cherry:'cherries',blueberry:'blueberries',cloudberry:'cloudberries'})[f.spec.food]||f.spec.food+'s')+'. A gentle pat '+f.spec.spell+'.';
 if(mate&&!mate.hidden&&pair.bond>0)$('#about').textContent+=' '+(pair.bond>=2?'Best friends with ':'Getting to know ')+mate.spec.name+'.';
 $('#meet').hidden=!mate||mate.hidden;$('#play').textContent=mate&&!mate.hidden?'Play tag':place==='lagoon'?'Chase bubbles':'Gallop';
 $('#light').classList.toggle('night',dark);
 $('#light').title=$('#light span').textContent=place==='frost'?(dark?'Brighten':'Starlight'):dark?'Daylight':'Moonlight';
 $('#seen').textContent=discoveries.size?'Met on the trail · '+[...discoveries].map(id=>friends[id]?.name).filter(Boolean).join(', '):'Look for distant unicorns and walk up to meet them.';
 $('h1').textContent=region?.name||places[place].name;
 for(const b of $('#routes').children)b.setAttribute('aria-current',b.dataset.place===place);
}
function homeXR(){
 if(!xr()||!pair)return;
 const [x,z]=current().home||[0,-5];
 observer.rotation.y=0;
 observer.position.set(x,1.45,z+5);
}
function center(keepPosition=false){
 arrival=null;
 framedSite=null;
 if(story){story.command('reset');return}
 showLandmark(null);guest=null;
 if(tour){
   const f=current();tour.stop?.();
   f.shade.visible=true;f.pivot.position.copy(f.route.pos);f.yaw=f.route.yaw;
   f.pivot.rotation.set(0,f.yaw,0,'YXZ');focusPoint.copy(f.route.pos);
   tour=null;
   if(!busy)guided();
 }
 portrait=null;yaw=0;pitch=.07;focus=-30;notice=0;paint=walk=ride=false;zoom=0;lens=1;
 $('#paint').setAttribute('aria-pressed',false);labels();if(keepPosition!==true)homeXR();
 if(!busy&&!preview&&(location.search.includes('spot=')||location.search.includes('owl=')))history.replaceState(null,'','?place='+place+(region?.castle?'&spot=forecourt':'')+(selected===2?'&friend=nereid':'')+(trail?'&trail='+trail.id:''));
}
function pick(i){
 arrival=null;
 portrait=null;
 if(ride)center();
 if(i>=pair.friends.length){approach(guests[i-pair.friends.length]);return}
 const previous=guest||pair.friends[selected]?.home;
 const recenter=!xr()&&(previous!==pair.friends[i].home||walk&&target.distanceTo(pair.friends[i].pivot.position)>7.5);
 selected=i;guest=null;
 if(recenter){center();focusPoint.copy(current().pivot.position)}
 if(xr()&&previous!==current().home)homeXR();
 if(current().hidden){
   found=true;try{localStorage.setItem('vale.daisy','yes')}catch{}
   pair.action('find',i,t);if(place==='grove')region.perform('glade',t);
   guided();updateBoard();message('You found Thistledown! Briar is her mum.');focus=t;
 }else message(current().spec.name+' · '+current().spec.trait+'.');
 labels();
}
function act(kind){
 if(!pair||busy||story)return;
 if(ride)center();
 if(!guest&&(kind==='meet'||kind==='play'))center();
 interact(kind);
 portrait=kind==='meet'&&!xr()&&!guest?familyView(pair):null;
 if(!guest&&kind==='pet'){
   if(place==='sky')region.tick.play('lark',t);
   if(place==='court')region.perform('blossom',t);
   if(place==='frost')region.perform('crossing',t);
   if(place==='hollow')region.perform('meadow',t);
 }
 if(!guest&&area()?.kind===kind&&(kind==='meet'?!pair.friends[1]?.hidden:current().id===area().friend)){
   const earlier=keepsakes.count(trail);
   encountered=true;keepsakes.mark(place);
   if(earlier<3&&keepsakes.count(trail)===3)reward=tours.indexOf(trail);
   guided();updateBoard();
 }
 focus=['jump','play','meet'].includes(kind)?-30:t;
 const {name,food,spell}=current().spec;
 message({greet:name+' says hello!',eat:(/^[aeiou]/.test(food)?'An ':'A ')+food+' for '+name+'!',pet:name+' '+spell+'!',jump:name+' takes off!',play:'Off they go!',meet:place==='frost'?'A little nuzzle for Pip.':place==='grove'?'A little nuzzle for Thistledown.':'A nose-to-nose hello.'}[kind]);
}
function dispose(group){
 if(!group)return;
 if(group===world)finishRecital();
 // Each GLTF load has its own decoded images. The GPU disposal events
 // release the textures. Close their bitmaps once, after the last use.
 const unique=new Set(),images=new Set();
 group.traverse(o=>{
   unique.add(o.geometry);unique.add(o.skeleton);unique.add(o.shadow);
   if(o.isInstancedMesh)unique.add(o);
   if(o.material)for(const mat of Array.isArray(o.material)?o.material:[o.material]){
     if(!mat||unique.has(mat))continue;
     unique.add(mat);
     for(const v of Object.values(mat))if(v?.isTexture)unique.add(v);
     for(const u of Object.values(mat.uniforms||{}))if(u.value?.isTexture)unique.add(u.value);
   }
 });
 for(const resource of unique){
   if(resource?.isTexture&&typeof ImageBitmap!=='undefined'&&resource.image instanceof ImageBitmap)images.add(resource.image);
   resource?.dispose?.();
 }
 for(const image of images)image.close();
 group.removeFromParent();
 if(group===world&&mapOwner&&mapOwner!==sites){
   paintMap=mapOwner=null;$('#garden-plan').replaceChildren();$('#garden-links').replaceChildren();
 }
}
// Retain the last successful world and its controls until all required
// assets arrive. A failed request can be retried from the sign or the page.
let travelText='',retryTravel=null,musicCheck;
function syncSound(){
 recital?.resync();
 sound.quiet(restoring||(!visible&&!xr())||document.hidden||busy||atlas.open||musicCheck?.open||photos.active||bookPage||!!travelText);
}
function travelNotice(text='',retry=null){
 travelText=text;retryTravel=retry;
 const box=$('#crossing');
 $('main').hidden=!!text;box.hidden=!text;
 $('#map').disabled=!!text&&!retry;
 box.firstElementChild.textContent=text;
 box.lastElementChild.hidden=!retry;
 $('#stay').hidden=!world;
 $('#retry').onclick=retry;
 updateBoard();
}
function stay(){
 travelNotice();syncSound();
}
$('#stay').onclick=stay;
async function visit(key,friend,path=null,marker){
 if(busy||!Object.hasOwn(places,key))return;
 visiting.stop();
 const castle=inCastle(key,marker);
 if(!story&&place===key&&!!region?.castle===castle&&path===trail&&(!friend||current().id===friend)){
   const chosen=marker==='owl'&&region?.owlView?region.owlView:region?.sites.find(site=>site.id===marker);
   if(chosen)jumpToLandmark(chosen);else center();
   atlas.close();bookPage=false;stay();return;
 }
 const home=castle&&place&&!story&&!region?.castle?
   {title:'Back to '+places[place].name,key:place,spot:attraction?.id,path:trail}:
   {title:'Back to Wildrose Falls',key:'grove'};
 story?.cancelTravel();
 busy=true;sound.quiet(true);atlas.close();keys.clear();pointers.clear();drag=null;
 const next=new T.Group(),data=places[key],ids=data.residents;
 const name=castle?castleName:data.name;
 travelNotice('Travelling to '+name+'…');
 try{
   const [ponies,day,moon,grass,rocks,gem,props,reverse,buildRegion]=await Promise.all([
     Promise.all(ids.map(id=>id==='ondine'?import('./ondine.js?v=nacre30').then(m=>m.ondine(loader)):raspberry(loader,id==='coco'?'cococurl':id==='raspberry'?'sunberry':id))),
     textures.loadAsync('assets/'+(castle?'falls/valley':art(key))+'.webp'),
     ['meadow','shore','sky'].includes(key)?textures.loadAsync('../cretaceous/assets/moonrise.png'):null,
     textures.loadAsync(key==='frost'?'assets/snow.webp':['court','meadow','hollow','sky'].includes(key)?'assets/turf.webp':key==='shore'||key==='lagoon'?'assets/seashell/sand.webp':'assets/grass.webp'),
     !castle&&['grove','hollow','sky'].includes(key)?loader.loadAsync('../nursery/assets/rock_moss_set_01.glb'):null,
     key==='grotto'?textures.loadAsync('assets/gem.webp'):null,castle?null:loadRange(loader,key),
     castle?null:textures.loadAsync('assets/'+reverseArt(key)+'.webp'),
     castle?import('./waterfall-castle.js?v=rose62').then(m=>m.prepareWaterfall(textures)):prepareRegion(key,loader,textures)
   ]);
   for(const tex of [day,moon,grass,reverse])if(tex)tex.colorSpace=T.SRGBColorSpace;
   const land=kingdom(next,day,moon||day,castle?'palace':key,low||xr(),reverse);
   const biome=buildRegion?.(next,{grass,low:low||xr(),sky:day,gem,rocks,sound,props});
   const extras=biome?.tick||(()=>{});
   const weather=props?range(next,key,props,low||xr(),biome?.height):null;
   if(biome){
     if(!castle)routesFor(biome,key);
     passages(biome,key,home);
   }
   const residents=herd(next,ponies,ids,sound,found,props);
   story?.stop();gardenGames.enter();story=null;storyPanel=null;trail=path;encountered=false;
   document.body.dataset.mode='friends';delete document.body.dataset.stage;
   document.body.classList.remove('roaming','playing','at-stop');$('#activities').setAttribute('aria-expanded','false');
   observer.rotation.y=0;
   $('#map').disabled=false;$('#light').hidden=false;$('article').hidden=false;
   $('#garden-flight').hidden=true;$('#storybook').hidden=true;$('section').hidden=false;$('#chapter').textContent='Cloudberry Vale';
   scene.environment=biome?.environment||null;scene.environmentIntensity=castle?.38:1;r.toneMappingExposure=castle?1.065:1.18;resize();
   eye.zoom=1;eye.rotation.order='XYZ';eye.updateProjectionMatrix();
   dispose(world);scene.add(next);scene.fog=next.fog||null;
   world=next;place=key;pair=residents;region=biome;guest=null;tour=null;animate=land;detail=(time,pos,view=detailCamera())=>{
     extras(time,pos,view,night);weather?.(time,pos,tour?current().pivot.position:null,view);
   };
   guests=castle?[]:visitors(next,key,loader,sound,surface,dispose,()=>world===next);
   selected=Math.max(0,ids.indexOf(friend));if(current().hidden)selected=0;
   // Put the requested friend near the visitor, keeping the friendship key
   // and roster order stable. Do not reveal a hidden foal on a deep link.
   if(selected===1){
     const [first,second]=pair.friends;
     [first.route,second.route]=[second.route,first.route];
   }
   t=0;birth.fill(-20);center();dark=!!data.night;night=Number(dark);labels();
   pair.tick(0,0,V(0,1.5,2),night);focusPoint.copy(current().pivot.position);
   homeXR();lastPet=-4;
   $('nav').hidden=$('p').hidden=false;message(data.note);guided();
   if(!preview)history.replaceState(null,'','?place='+key+(friend?'&friend='+encodeURIComponent(friend):'')+(trail?'&trail='+trail.id:''));
   travelNotice();sound.sing(current().pivot.position,current().spec.pitch);
   const chosen=marker==='owl'&&region?.owlView?region.owlView:region?.sites.find(site=>site.id===marker);if(chosen)jumpToLandmark(chosen);
 }catch(e){
   console.error(e);dispose(next);
   travelNotice('We couldn’t reach '+name+'.',()=>visit(key,friend,path,marker));
 }finally{busy=false;syncSound()}
}
// The itinerary has an optional activity at every stop. The same links
// work in the garden, in Explore and on the headset sign.
let bookPage=false,tab='Guides',pressBoard=()=>{};
const textButton=(id,label)=>{
 const b=$(id);b.hidden=!label;
 if(label)(b.querySelector('span')||b).textContent=label;
};
storyRibbon($('#storybook'),$('#story-bow'));
storyRibbon($('#sight'),$('#sight-bow'));
const games=playDates({reading:sound.readingLine,time:()=>t,onAction:localSound,caption:localCaption,changed:updateBoard,
 voiceButton:()=>voiceButton(),showMap,nextLandmark});
function rainbowSpot(){
 if(story)return storyPanel?.site===9&&!storyPanel.tour?'clouds':null;
 if(place==='shore'&&attraction?.id==='oasis')return 'oasis';
 if(place==='grove'&&attraction?.id==='rainbow')return 'falls';
 return null;
}
const prism=prismControls({scene,sound,head:()=>immersive()||eye,reduced,changed:updateBoard,finish:id=>{
 if(id==='clouds')story?.command('show');
 else if(attraction)localSound(region.perform(attraction.id,t));
}});
function gardenCaption(text){
 $('#line').textContent=text;syncReading(text);
}
function gardenAction(event){
 story?.playToy(event);gardenGames.launch(event);
}
const gardenGames=playDates({garden:true,reading:sound.readingLine,time:()=>story?.time||0,onAction:gardenAction,caption:gardenCaption,
 changed:updateBoard,voiceButton:()=>voiceButton(),showMap});
const concert=playMusic({scene,sound,head:()=>immersive()||eye,low,xr,changed:updateBoard,notify:n=>story?.playNote(n)});
const visiting=visitorsBook({scene,sound,head:()=>immersive()||eye,xr,reduced,changed:updateBoard,dispose,
 closeToMap:()=>{visiting.stop();showMap(!story)}});
const studio=()=>visiting.active?visiting:concert.active?concert:prism;
// A bookmark can only open at its own stop. Traveling, changing friends,
// or closing it won't pull the player back into an earlier encounter.
let bookmark=preview?null:params.get('guest');
const invite=$('#meet-visitor');
function visitorHere(){
 if(story){
   const p=storyPanel;
   return p?.phase==='garden'&&p.site>0&&!p.tour&&!p.stroll&&!p.pause
     ?visitAt('garden',sites[p.site]?.id):null;
 }
 if(!pair||!region||ride||guest||recital||tour)return null;
 const site=attraction||arrival||(!walk&&(region.sites.find(s=>s.friend===current().id)||region.sites[0]));
 return site?visitAt(place,site.id):null;
}
function syncVisitor(){
 const row=visitorHere();
 if(!row){if(!invite.hidden)invite.hidden=true;return}
 if(invite.hidden||invite.dataset.key!==row.key){
   const tray=story?$('#journey-actions'):attraction?$('#local-actions'):$('#playbar');
   tray.insertBefore(invite,story?$('#forward'):attraction?$('#wander'):tray.firstChild);
   invite.querySelector('span').textContent='Meet '+row.name;
   invite.dataset.key=row.key;invite.hidden=false;
 }
}
function meetVisitor(){
 const row=visitorHere();
 if(!row||busy||studio().active||bookPage||atlas.open||travelText||games.active||gardenGames.active)return;
 keys.clear();pointers.clear();held.clear();drag=null;
 visiting.open(row,invite);
}
function offerVisitor(){
 const row=visitorHere();
 return row?[[('Meet '+row.name),meetVisitor,'gold',35]]:[];
}
function openBookmark(){
 if(!bookmark||busy||travelText||bookPage||atlas.open)return;
 if(invite.dataset.key===bookmark&&!invite.hidden)meetVisitor();
 bookmark=null;
}
invite.onclick=meetVisitor;
function musicSpot(panel=storyPanel){
 return !panel?.tour&&!panel?.pause&&[5,7].includes(panel?.site)?panel.site:null;
}
function makeMusic(){
 const site=musicSpot();if(!site||busy)return;
 keys.clear();pointers.clear();held.clear();drag=null;
 concert.open(site);
}
$('#story-jam').onclick=makeMusic;
function paintSky(){
 const at=rainbowSpot();if(!at||busy)return;
 keys.clear();pointers.clear();held.clear();drag=null;
 prism.open(at);
}
function showStory(panel,game){
 attraction=null;games.enter();$('#sight').hidden=true;
 const {phase,text,title,primary,extra,skip,pause,paused,free,site}=panel;
 const atStop=site>0&&!panel.tour;
 storyPanel=panel;
 syncReading(paused||free&&!atStop?'':text);
 if(ride)showRide(false);
 document.body.dataset.mode='journey';document.body.dataset.stage=phase;
 document.body.classList.remove('guided','playing');
 document.body.classList.toggle('roaming',free);
 document.body.classList.toggle('at-stop',atStop);
 $('#story-jam').hidden=!musicSpot(panel);
 $('#garden-flight').hidden=phase!=='garden'||site!==0||!!panel.tour||!!panel.stroll||!primary;
 $('#area-map').hidden=true;$('#landmarks').hidden=true;$('#map').disabled=false;$('#light').hidden=true;$('nav').hidden=true;$('article').hidden=true;
 $('#trail').hidden=$('p').hidden=true;$('#storybook').hidden=false;
 $('#chapter').textContent=panel.chapter||(panel.tour?'Butterfly tour':'Cloudberry Vale');$('#chapter').hidden=phase==='welcome';
 $('h1').textContent=title;
 $('section').hidden=free&&!atStop||['board','step','flight','seated','walk','enter','stroll'].includes(phase);
 $('#line').textContent=text;$('#speaker').hidden=!text||pause||free||!!panel.tour||!!panel.stroll;
 $('#progress').hidden=!pause;
 textButton('#forward',primary);textButton('#extra',extra);textButton('#skip',skip);
 textButton('#pause',pause?(paused?'Resume':'Pause'):'');
 gardenGames.enter(sites[site],game,text);
 $('#return').hidden=!free||phase==='garden'&&site!==0;
 if(shortcuts.includes(phase)&&!preview){
   const walkLink=panel.stroll?'&garden=walk'+(panel.marker?'&at='+panel.marker:''):'';
   const link='?place='+phase+(panel.tour?'&garden=flight':walkLink||(atStop?'&garden='+sites[site].id:''));
   if(location.search!==link&&!(phase==='welcome'&&!location.search))history.replaceState(null,'',link);
 }
 if(!bookPage)updateBoard();
}
for(const [id,cmd] of Object.entries({'garden-flight':'tour',forward:'primary',pause:'pause',skip:'skip',extra:'extra',return:'reset'})){
 $('#'+id).onclick=()=>{if(!busy)story?.command(cmd)};
}
async function visitStory(phase,stop=0){
 visiting.stop();
 if(busy)return;
 atlas.close();keys.clear();pointers.clear();drag=null;held.clear();bookPage=false;
 if(story){
   travelNotice();
   const journey=story;
   await journey.go(phase,stop);
   if(story===journey&&!busy)syncSound();
   return;
 }
 busy=true;sound.quiet(true);
 travelNotice(phase==='welcome'?'Finding Princess Rose…':'Travelling to the kingdom…');
 const next=new T.Group();
 let intro;
 try{
   const {journey}=await import('./journey.js?v=gate63');
   intro=await journey(next,{loader,textures,sound,eye,observer,xr:immersive,detailCamera,low,reduced,keys,dispose,
     present:showStory,choose:()=>openBook(true),guide:startTrail,showMap,preview,paintSky,makeMusic,onToy:gardenAction,reward,
     prizes:tours.map(path=>keepsakes.count(path)===path.stops.length),
     progress:u=>{$('#progress div').style.transform='scaleX('+u+')'}});
   await intro.launch(phase);reward=-1;
   if(phase==='garden'&&stop>0)intro.jumpTo(stop);
   else if(phase==='garden'&&stop===-2)intro.command('tour');
   else if(phase==='garden'&&stop?.walk)intro.startWalk(stop.walk);
   dispose(world);world=next;story=intro;scene.add(next);
   scene.fog=story.fog;scene.environment=story.environment;scene.environmentIntensity=.41;r.toneMappingExposure=1.06;
   // These per-land callbacks close over the sky and landmark graph.
   // Let them go only once the replacement journey has actually loaded.
   pair=place=guest=tour=trail=region=animate=detail=undefined;
   guests=[];paint=ride=walk=false;
   birth.fill(-20);brush.visible=false;story.frame(0);travelNotice();
 }catch(error){
   console.error(error);intro?.stop();dispose(next);
   travelNotice('The carriage couldn’t reach us.',()=>visitStory(phase,stop));
 }finally{busy=false;syncSound()}
}
for(const b of $('#stations').children)b.onclick=()=>visitStory(b.dataset.station);
function startTrail(index,destination,marker){
 const path=tours[index],stop=path.stops.find(point=>point.place===destination)||path.stops[0];
 bookPage=false;visit(stop.place,stop.friend,path,marker);
}
function momentTitle(){
 const step=area();if(!step)return '';
 return place==='grove'&&!found?'Find Thistledown':step.action;
}
function guided(){
 $('#chapter').hidden=false;
 const step=area();$('#trail').hidden=!step;
 document.body.classList.toggle('guided',!!step);
 if(!step){document.body.classList.remove('playing');syncReading('');return}
 $('#trail').style.setProperty('--tint',trail.color);
 const i=trail.stops.indexOf(step),next=nextStop(trail,place),done=keepsakes.count(trail)===trail.stops.length;
 $('#count').textContent=trail.name+'  ·  '+(i+1)+' of '+trail.stops.length;
 $('#hint').textContent=encountered?(done?lines[trail.id+'-gift']:step.after):
   place==='grove'&&!found?lines.hidden:step.hint;
 syncReading($('#hint').textContent);
 textButton('#moment',encountered?'Again':momentTitle());
 textButton('#continue',next?'Next stop →':'Royal garden →');
 $('#moment').classList.toggle('gold',!encountered);$('#continue').classList.toggle('gold',encountered);
}
function performMoment(){
 if(busy||!area())return;
 center();
 if(place==='grove'&&!found){pick(1);return}
 const encounter=area();
 selected=places[place].residents.indexOf(encounter.friend);focusPoint.copy(current().pivot.position);homeXR();labels();act(encounter.kind);
}
function continueTrail(){
 if(!area())return;
 const next=nextStop(trail,place);
 if(next)visit(next.place,next.friend,trail);
 else visitStory('garden');
}
$('#activities').onclick=()=>{
 const open=document.body.classList.toggle('playing');
 $('#activities').setAttribute('aria-expanded',open);
};
$('#moment').onclick=performMoment;
$('#continue').onclick=continueTrail;
$('#leave').onclick=()=>{
 trail=null;guided();idle();history.replaceState(null,'','?place='+place);updateBoard();
};
for(const [i,path] of tours.entries()){
 const b=document.createElement('button');
 b.style.setProperty('--tint',path.color);
 b.style.setProperty('--art','url(assets/'+art(path.stops[0].place)+'.webp)');
 b.innerHTML='<b>'+path.name+'</b><em>'+path.stops.map(stop=>places[stop.place].name).join('  ·  ')+'</em><span></span>';
 b.onclick=()=>startTrail(i);$('#paths').append(b);
}
let paintMap,mapOwner,stepAge=1;
const atlasKey=()=>region?.castle?'waterfall-castle':place;
const checkName=(key,site)=>atlasBook.visited(key,site)?'✓ '+site.title:site.title;
function walkingPoint(){
 if(xr())return immersive().getWorldPosition(mapPoint);
 if(walk)return spot;
 if(ride)return current().pivot.position;
 // The orbit camera can be on the other side of a stream. Stay at
 // the named view instead of following the camera or a grazing animal.
 const site=region.sites.find(s=>s.friend===current().id)||region.sites[0];
 return mapPoint.set(site.entry[0],0,site.entry[1]);
}
function steps(dt=1){
 if(preview||busy||travelText||atlas.open||bookPage)return;
 stepAge+=dt;
 if(stepAge<.117)return;
 stepAge=0;
 if(story){
   const p=story.location;
   if(p)atlasBook.record('garden',sites,p,sites[p.where]);
 }else if(region){
   atlasBook.record(atlasKey(),region.sites,walkingPoint(),attraction);
 }
}
function localCaption(text){
 $('#local-hint').textContent=text;
 syncReading(text);
}
function finishRecital(){
 if(!recital)return;
 recital.stop(dispose);
 $('#local-chart').hidden=false;$('#go-back').textContent='Recenter';
 recital=null;
}
const atHall=()=>place==='lagoon'&&attraction?.id==='hall';
function recitalLabel(){
 return !recital?'Watch ballet':recital.done?'Encore':recital.held?'Resume':'Pause';
}
function recitalText(){
 return recital.done?'One last bow for you.':recital.held?'The Pearl Ballet is paused.':'The Pearl Ballet';
}
function recap(){
 $('#local-title').textContent=attraction.title;
 $('#local-hint').textContent=recitalText();
 $('#ballet').textContent=recitalLabel();
 $('#local-chart').hidden=true;$('#go-back').textContent='To the cove';
 $('#magic').textContent='Send a pearl';
 $('#magic').disabled=recital.held;
 updateBoard();
}
function stageDepth(){
 return xr()?0:region.sightline(eye);
}
function toggleBallet(){
 if(busy||!atHall())return;
 if(recital&&!recital.done){
   recital.pause();
 }else{
   finishRecital();
   // Only a flat-screen visitor who chose the show moves to the stalls.
   // A headset keeps its tracking origin, gaze and room-scale offsets.
   if(!xr()){
     spot.set(12,surface(12,-18),-18);
     pitch=-.14;yaw=0;lens=eye.aspect<.82?.77:.79;
   }
   keys.clear();drag=null;pointers.clear();
   sound.unlock();syncReading('');
   recital=region.ballet(current(),sound,reduced,stageDepth());
 }
 recap();
}
$('#ballet').onclick=toggleBallet;
$('#recital').onclick=()=>{
 if(busy||place!=='lagoon')return;
 jumpToLandmark(region.sites.find(q=>q.id==='hall'));
 toggleBallet();
};
function showLandmark(site){
 if(attraction===site)return;
 finishRecital();
 attraction=site;$('#sight').hidden=!site;
 $('#area-map').hidden=!region||!!site;
 $('#ballet').hidden=!atHall();
 const game=site&&region?.activities?.[site.id];
 $('#magic').classList.toggle('gold',!atHall()&&!game);
 games.enter(site,game,site&&stopLine(place,site)?.[1]);
 $('#magic').disabled=false;
 if(atHall())$('#ballet').textContent=recitalLabel();
 if(site){
   if(!preview)atlasBook.record(atlasKey(),region.sites,walkingPoint(),site);
   const [action,prose]=stopLine(place,site);
   $('#local-title').textContent=site.title;$('#magic').textContent=action;
   localCaption(prose);
 }else if(!story)guided();
 updateBoard();
}
function checkLandmark(){
 if(!region||ride||guest||(!walk&&!xr()))return;
 if(region.where){showLandmark(region.where(target.x,target.z)||null);return}
 if(recital&&Math.hypot(target.x-12,target.z+18)>3.18){
   showLandmark(null);
 }
 if(region.atInstrument?.(target.x,target.z)){
   showLandmark(region.sites.find(s=>s.id==='echo'));return;
 }
 if(attraction&&Math.hypot(target.x-attraction.entry[0],target.z-attraction.entry[1])<8.72)return;
 showLandmark(region.sites.find(s=>stopLine(place,s)&&Math.hypot(target.x-s.entry[0],target.z-s.entry[1])<5.3)||null);
}
function localSound(action){
 if(!action)return;
 if(action.goTo){
   const site=region?.sites.find(s=>s.id===action.goTo);
   if(site)jumpToLandmark(site);
   return;
 }
 if(games.active||games.title&&action.game)games.launch(action);
 else if(action.text){
   if(attraction){localCaption(action.text);updateBoard()}
   else message(action.text);
 }
 if(action.hz&&!action.song)sound.sing(action.at.clone().lerp(target,.73),action.hz,action.notes,.216);
}
function doLandmark(){
 if(!attraction||busy)return;
 if(rainbowSpot()){paintSky();return}
 if(recital){recital.offer();return}
 localSound(region.perform(attraction.id,t));
 if(place==='sky'){
   const id={berry:'cloudberry',petal:'sakurabloom'}[attraction.id];
   if(id)guests.find(g=>g.f.id===id)?.act(attraction.id==='berry'?'greet':'pet',t);
 }
}
function nextLandmark(){
 if(attraction)jumpToLandmark(region.sites[(region.sites.indexOf(attraction)+1)%region.sites.length]);
}
$('#magic').onclick=doLandmark;
$('#go-back').onclick=center;
$('#wander').onclick=nextLandmark;
$('#local-chart').onclick=()=>showMap(true);
function jumpToLandmark(site){
 if(story||!region||!site)return;
 if(site.passage){
   const {key,spot,path}=site.passage;
   visit(key,undefined,path,spot);return;
 }
 const [x,z]=site.entry,[a,b]=site.aim,y=surface(x,z);
 if(y===null)return;
 atlas.close();bookPage=false;keys.clear();drag=null;pointers.clear();
 center(true);
 const subject=places[place].residents.indexOf(site.friend);
 selected=Math.max(0,subject);
 labels();focusPoint.copy(current().pivot.position);
 if(site!==region.sites[0]&&subject<0){
   // A named view has a bearing. Rotate only the tracking origin, before
   // measuring the room offset. Free teleports never turn the player.
   const bearing=Math.atan2(a-x,z-b);
   if(xr())observer.rotation.y=-bearing;
   go(V(x,y,z));
   if(!xr()){
     yaw=bearing;pitch=site.pitch??(place==='lagoon'?-.14:.019);
     framedSite=site;lens=siteLens(site);
   }
 }else homeXR();
 if(!preview)atlasBook.record(atlasKey(),region.sites,{x,z},site===region.owlView?null:site);
 if(stopLine(place,site))showLandmark(site);
 arrival=site;
 updateBoard();syncSound();sound.sing(V(x,y,z),current().spec.pitch);
 message(site.note||site.title,5);
 if(!preview)history.replaceState(null,'','?place='+place+(site===region.owlView?'&owl=1':'&spot='+site.id)+(trail?'&trail='+trail.id:''));
}
function gardenChoice(goal){
 if(storyPanel?.stroll){
   if(goal?.walk){
     if(xr())closeStoryMap();else atlas.close();
     return;
   }
   if(sites[goal])goal={walk:sites[goal].id};
 }
 visitStory('garden',goal);
}
function showMap(local=false){
 const here=local===true&&region;
 if(busy)return;
 steps();atlasBook.flush();
 keys.clear();pointers.clear();drag=null;
 sound.quiet(true);
 if(xr()){bookPage=true;tab=here?'Map':'Garden';storyMap();return}
 atlas.dataset.garden='open';$('#garden-view').hidden=false;
 const label=here?(here.name||places[place].name):'The royal garden';
 $('#title').textContent=label;
 const plan=$('#garden-plan'),links=$('#garden-links'),owner=here||sites;
 plan.setAttribute('aria-label','Map of '+label);
 const page=here?atlasKey():'garden',list=here?.sites||sites;
 const count=atlasBook.count(page,list);
 $('#map-progress').textContent=count===list.length?'All '+count+' stops visited!':count+' of '+list.length+' visited';
 $('#garden-help span').textContent=storyPanel?.stroll?'Choose a stop or resume your walk.':here?.activities?'Follow your mint trail. Pink hearts mark games.':'Pick a stop to visit. The mint trail shows where you’ve been.';
 if(mapOwner!==owner){
   plan.replaceChildren();links.replaceChildren();
   paintMap=here?chart(here,plan,links,jumpToLandmark):gardenMap(plan,links,gardenChoice);
   mapOwner=owner;
 }
 paintMap(here?walkingPoint():story?.location,atlasBook,page,!!storyPanel?.stroll);
 if(!atlas.open)atlas.showModal();
 atlas.scrollTop=0;
 ($('#garden-links [aria-current=location]')||$('#garden-links button'))?.focus({preventScroll:true});
}
$('#garden-map').onclick=()=>showMap();
$('#area-map').onclick=$('#landmarks').onclick=()=>showMap(true);
$('#explore-all').onclick=()=>openBook();
function openBook(paths=false){
 if(busy)return;
 keys.clear();pointers.clear();drag=null;
 if(story)sound.journey();
 sound.quiet(true);
 steps();atlasBook.flush();
 if(xr()){bookPage=true;tab='Guides';storyMap();return}
 delete atlas.dataset.garden;$('#garden-view').hidden=true;
 labels();
 for(const [i,b] of [...$('#paths').children].entries()){
   const path=tours[i],count=keepsakes.count(path);
   b.querySelector('span').textContent=count===3?'✦ '+path.gift:count+' / 3';
 }
 for(const b of $('#routes').children){
   const seen=atlasBook.seen(b.dataset.place);
   b.toggleAttribute('data-visited',seen);
   b.setAttribute('aria-label',places[b.dataset.place].name+(seen?' · Visited':''));
 }
 for(const b of $('#stations').children)b.setAttribute('aria-current',b.dataset.station===story?.phase);
 $('#title').textContent=paths?'Choose a trail':'Where to next?';
 $('#seen').hidden=!!story||!pair;
 if(!atlas.open)atlas.showModal();else $('#garden-map').focus({preventScroll:true});
 atlas.scrollTop=0;
}
const voiceButton=()=>[sound.reading?'Voice off':'Read aloud',readAloud];
function storyBoard(){
 const p=storyPanel;
 if(gardenGames.active){pressBoard=sign(board,gardenGames.sign());return}
 const action=p.pause?(p.paused?'Resume':'Pause'):p.primary;
 const main=action?[action,()=>story.command(p.pause?'pause':'primary'),'gold',48]:['Travelling…'];
 pressBoard=sign(board,[
   [.16,[p.title,null,'heading',43],...offerVisitor()],
   [.26,[p.text,null,'',36]],
   [.30,main,...(gardenGames.title?[[gardenGames.title,()=>gardenGames.launch(),'gold',37]]:[]),
       ...(musicSpot(p)?[['Make music',makeMusic,'gold',39]]:[])],
   [.28,p.extra?[p.extra,()=>story.command('extra')]:voiceButton(),
     p.skip?[p.skip,()=>story.command('skip')]:['Recenter',()=>story.command('reset')],['Explore',()=>openBook()]]
 ]);
}
function storyMap(){
 if(tab==='Tracks'||tab==='Garden trail'){
   const local=tab==='Tracks'&&region;
   pressBoard=mapSign(board,atlasBook,local?atlasKey():'garden',local,
     local?walkingPoint():story?.location,local?jumpToLandmark:gardenChoice,
     ()=>{tab=local?'Map':'Garden';storyMap()},closeStoryMap);
   return;
 }
 const rows=[[.2,['Where to next?',null,'heading',41],voiceButton()]];
 if(tab==='Guides'){
   rows[0].splice(2,0,[sound.musicOn?'Music off':'Music on',toggleScore,'',32]);
   for(const [i,path] of tours.entries()){
     const n=keepsakes.count(path);
     rows.push([.18,[path.name+'   ·   '+(n===path.stops.length?path.gift:n+' / '+path.stops.length),()=>startTrail(i)]]);
   }
 }else if(tab==='Places'){
   const tiles=names.map(key=>[(atlasBook.seen(key)?'✓ ':'')+places[key].name,()=>{bookPage=false;visit(key)},'',34]);
   while(tiles.length)rows.push([.18,...tiles.splice(0,3)]);
 }else if(tab==='Map'&&region){
   rows[0]=[.2,[region.name||places[place].name,null,'heading',34],
     ['My trail · '+atlasBook.count(atlasKey(),region.sites)+'/'+region.sites.length,()=>{tab='Tracks';storyMap()},'gold',33],['All places',()=>{tab='Places';storyMap()}]];
   const stops=(region.mapSites||region.sites).map(site=>[site.passage?site.title:checkName(atlasKey(),site),()=>jumpToLandmark(site),site.passage?'gold':region.activities?.[site.id]?'game':'',32]);
   if(['lagoon','shore'].includes(place))stops.push([place==='shore'?'Dive to lagoon':'To the shore',()=>{bookPage=false;crossSea()},'gold',35]);
   const span=stops.length>6?3:2;
   while(stops.length)rows.push([.18,...stops.splice(0,span)]);
   while(rows.length<4)rows.push([.18,['']]);
 }else if(tab==='Garden'){
   rows[0]=[.2,['My trail · '+atlasBook.count('garden',sites)+'/'+sites.length,()=>{tab='Garden trail';storyMap()},'gold',33],[storyPanel?.stroll?'Resume walk':'Rose’s walk',()=>gardenChoice({walk:'start'}),'gold',35],[(atlasBook.visited('garden',sites[0])?'✓ ':'')+'Fountain',()=>visitStory('garden')]];
   const stops=promenade.map(i=>[checkName('garden',sites[i]),()=>gardenChoice(i),story?.location?.where===i?'gold':'',34]);
   stops.shift();
   while(stops.length)rows.push([.18,...stops.splice(0,stops.length===4?4:3)]);
 }else{
   const route=(label,key)=>[label,()=>visitStory(key)];
   rows.push([.18,route('Invitation','welcome'),route('Carriage','coach')],
     [.18,route('Take a seat','seated'),route('Sky dock','dock')],
     [.18,route('Castle hall','castle'),route('Royal garden','garden')]);
 }
 if(tab==='Places'&&region)rows[0][2]=['Local map',()=>showMap(true),'gold'];
 const tabs=['Guides','Places','Castle','Garden'].map(name=>[name,()=>{tab=name;storyMap()},name===tab?'gold':'',34]);
 rows.push([.26,...tabs,['Close',closeStoryMap,'',34]]);
 pressBoard=sign(board,rows);
}
function closeStoryMap(){bookPage=false;syncSound();updateBoard()}

for(const [key,data] of Object.entries(places)){
 const b=document.createElement('button');b.dataset.place=key;b.style.setProperty('--art','url(assets/'+art(key)+'.webp)');
 b.innerHTML='<span><b>'+data.name+'</b><em>'+data.residents.map(id=>id==='thistle'?'a hidden foal':friends[id].name).join(' &amp; ')+'</em></span>';
 b.onclick=()=>{atlas.close();visit(key)};$('#routes').append(b);
}
$('#map').onclick=()=>openBook();
$('#light').onclick=()=>{dark=!dark;labels()};
function syncReading(text){
 $('#voice').hidden=!window.AudioContext||(!storyPanel&&!area()&&!attraction);
 sound.caption(text);
}
function readAloud(){
 $('#voice').setAttribute('aria-pressed',sound.read());
 $('#audio').setAttribute('aria-pressed',sound.enabled);
 updateBoard();
}
$('#voice').onclick=readAloud;
function showMusic(){
 $('#vale-music').setAttribute('aria-pressed',String(sound.musicOn));
 $('#vale-music span').textContent=sound.musicOn?'Music on':'Music off';
}
function toggleScore(){
 sound.toggleMusic();showMusic();
 $('#audio').setAttribute('aria-pressed',String(sound.enabled));
 if(xr())updateBoard();
}
showMusic();$('#vale-music').onclick=toggleScore;
$('#audio').onclick=()=>$('#audio').setAttribute('aria-pressed',sound.toggle());
atlas.addEventListener('close',syncSound);
document.addEventListener('visibilitychange',syncSound);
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
function crossSea(){
 if(place==='lagoon')visit('shore','nereid');
 else visit('lagoon','ondine');
}
$('#dive').onclick=crossSea;
function showRide(inSaddle){
 document.body.classList.toggle('riding',inSaddle);
 for(const id of ['outride','hold','next-view','alight'])$('#'+id).hidden=!inSaddle;
 if(inSaddle){
   $('#hold').textContent=tour.held?'Resume':'Pause';
   const bar=$('#ride-progress');
   bar.replaceChildren(bar.firstElementChild,...tour.stops.map(v=>{
     const marker=document.createElement('i');
     marker.style.left=(100*v.at/tour.duration)+'%';return marker;
   }));
   renderRide();
 }
}
function renderRide(){
 const fraction=tour.elapsed/tour.duration,stop=tour.stopAt();
 const bar=$('#ride-progress');
 bar.firstElementChild.style.transform='scaleX('+fraction+')';
 const value=Math.round(100*fraction);
 if(value!==tour.percent){tour.percent=value;bar.setAttribute('aria-valuenow',value)}
 if(tour.lastSite!==stop.site){
   $('#view-name').textContent=stop.site.title;
   $('#alight').setAttribute('aria-label','Visit '+stop.site.title);
   tour.lastSite=stop.site;
 }
}
function toggleHold(){
 if(!tour)return;
 tour.held=!tour.held;
 $('#hold').textContent=tour.held?'Resume':'Pause';
}
$('#hold').onclick=toggleHold;
$('#next-view').onclick=()=>{
 if(!tour)return;
 tour.next();yaw=0;pitch=.13;lens=1;renderRide();
};
$('#alight').onclick=()=>{if(tour)jumpToLandmark(tour.stopAt().site)};
$('#ride').onclick=()=>{
 if(ride){center();return}
 if(busy||!region?.ride)return;
 center();ride=true;pitch=.13;
 const f=current();
 tour=outing(region,f,pair.friends[1-selected],t,reduced);
 f.flight=f.eating=f.cast=-40;
 syncReading('');labels();idle();
};
const surface=(x,z)=>region?safeFloor(region,x,z):null;
function go(p){
 if(story)return;
 arrival=null;
 framedSite=null;
 if(wide(place)&&inGate(p)){visit(otherSide(place));return}
 if(tour)center();
 if(xr()){
   immersive().getWorldPosition(head);
   observer.position.x+=p.x-head.x;observer.position.z+=p.z-head.z;observer.position.y=1.45+p.y;
 }else{
   walk=true;ride=false;pitch=0;spot.copy(p);lens=1;labels();idle();
 }
}
const floorPt=V();
function ground(ray){
 return story?story.ground(ray):landOnSurface(region,ray,floorPt);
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
function touchRegion(){
 const action=region?.touch?.(ray,t);
 if(!action&&pointsToCastle(place,ray.ray,region)){
   visit('grove',undefined,null,'castle');return true;
 }
 if(!action)return false;
 localSound(action);return true;
}
function tap(e){
 aim(e);
 if(story){story.select(ray);return}
 if(tour)return;
 if(recital){recital.offer();return}
 const i=hitFriend();
 if(i>=pair.friends.length){pick(i);return}
 if(i>=0){const hidden=pair.friends[i].hidden;pick(i);if(!hidden)act('greet');return}
 if(hitGate()||touchRegion())return;
 const p=ground(ray.ray);if(p)go(p);
}
function span(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
 if((!pair&&!story)||busy||travelText)return;
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);
 if(studio().active){aim(e);studio().down(e.pointerId,'pointer',ray.ray);return}
 if(story){
   drag=pointers.size===2?{span:span(),...story.view}:{x:e.x,y:e.y,...story.view};return;
 }
 portrait=null;
 if(pointers.size===2){drag={span:span(),lens};return}
 drag={x:e.x,y:e.y,yaw,pitch};if(paint)draw(e);
};
canvas.onpointermove=e=>{
 if(studio().active){aim(e);studio().move(e.pointerId,ray.ray);return}
 if(!drag||!pointers.has(e.pointerId))return;
 pointers.set(e.pointerId,e);
 if(story){
   if(!story.canTurn)return;
   if(pointers.size>1){if(drag.span)story.look(drag.yaw,drag.pitch,drag.lens*span()/drag.span);return}
   if(!drag.span)story.look(drag.yaw+(e.x-drag.x)*.005,drag.pitch+(e.y-drag.y)*.004);
   return;
 }
 if(pointers.size>1){if(drag.span)lens=clamp(drag.lens*span()/drag.span,.54,3.5);return}
 if(paint){draw(e);return}
 if(Math.abs(e.x-drag.x)+Math.abs(e.y-drag.y)>2)framedSite=null;
 yaw=drag.yaw+(e.x-drag.x)*.005;pitch=clamp(drag.pitch+(e.y-drag.y)*.004,walk?-.98:-.09,walk?1.05:.68);
};
canvas.onpointerup=e=>{
 if(studio().up(e.pointerId,'pointer')){pointers.delete(e.pointerId);return}
 if(drag&&!drag.span&&!paint&&pointers.size===1&&Math.hypot(e.x-drag.x,e.y-drag.y)<8)tap(e);
 pointers.delete(e.pointerId);drag=null;
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{studio().up(e.pointerId,'pointer',true);pointers.delete(e.pointerId);drag=null};
canvas.onwheel=e=>{e.preventDefault();if(studio().active)return;
 if(story){const v=story.view;if(story.canTurn)story.look(v.yaw,v.pitch,v.lens*Math.exp(-e.deltaY*.001));return}
 lens=clamp(lens*Math.exp(-e.deltaY*.001),.54,3.5)};
addEventListener('keydown',e=>{
 if(e.defaultPrevented||photos.active||restoring||atlas.open||xr()||(!pair&&!story)||busy||travelText)return;
 if(studio().active&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='m'){
   e.preventDefault();studio().stop();showMap(!story);return;
 }
 if(studio().keys(e))return;
 if(e.key.toLowerCase()==='c'&&!e.repeat&&!e.metaKey&&!e.altKey&&!e.ctrlKey){
   e.preventDefault();photos.open();return;
 }
 if(story){
   if(gardenGames.key(e))return;
   const k=e.key.toLowerCase();
   if(k==='escape')story.command('reset');
   if(k==='m'&&story.phase==='garden'){showMap();return}
   if(k==='shift')keys.add(k);
   if(story.interactive&&/^(w|a|s|d|arrowup|arrowdown|arrowright|arrowleft)$/.test(k)){e.preventDefault();keys.add(k)}
   if(!e.repeat&&e.target===document.body&&(k===' '||k==='enter')){
     e.preventDefault();story.command(storyPanel.pause?'pause':'primary');
   }
   return;
 }
 if(games.key(e))return;
 if(e.key==='Escape')center();
 if(tour){
   if(!e.repeat&&e.key===' '&&e.target===document.body){e.preventDefault();toggleHold()}
   if(!e.repeat&&e.key==='ArrowRight'){e.preventDefault();$('#next-view').click()}
   if(e.key.toLowerCase()==='m')showMap(true);
   return;
 }
 if(['echo','bells','lights','watermusic'].includes(attraction?.id)&&region?.note&&/^[1-7]$/.test(e.key)&&!e.repeat){
   localSound(region.note(Number(e.key)-1,t));return;
 }
 if(e.key.toLowerCase()==='m'&&region){showMap(true);return}
 if(e.key==='Shift')keys.add('shift');
 if(!/^(w|a|s|d|arrowup|arrowdown|arrowright|arrowleft)$/i.test(e.key))return;
 e.preventDefault();
 if(!walk){
   const [x,z]=current().home||[0,-5],holding=keys.has('shift');
   const a=region&&surface(eye.position.x,eye.position.z);
   if(a!=null&&!ride)go(V(eye.position.x,a,eye.position.z));
   else go(V(x,surface(x,z+3.37)??0,z+3.37));
   if(holding)keys.add('shift');
 }
 keys.add(e.key.toLowerCase());
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());
function explore(dt){
 const key=(a,b)=>Number(keys.has(a)||keys.has(b));
 const x=key('d','arrowright')-key('a','arrowleft'),z=key('w','arrowup')-key('s','arrowdown');
 step.set(x*Math.cos(yaw)+z*Math.sin(yaw),0,x*Math.sin(yaw)-z*Math.cos(yaw)).normalize().multiplyScalar(dt*(keys.has('shift')?5.98:2.44)).add(spot);
 if(x||z){
   for(const [tx,tz] of [[step.x,step.z],[step.x,spot.z],[spot.x,step.z]]){
     const y=surface(tx,tz);
     if(y!==null&&Math.abs(y-spot.y)<1.17&&(tx!==spot.x||tz!==spot.z)){spot.set(tx,y,tz);break}
   }
 }
 if(!busy&&wide(place)&&inGate(spot)&&keys.size)visit(otherSide(place));
 // A tabletop viewed from standing height hides the ingredients behind
 // the saucers. Lift the fixed invitation view only on a flat screen.
 const lift=xr()?0:toyLift;
 eye.position.copy(spot);eye.position.y+=1.53+lift;
 eye.rotation.set(-pitch+(xr()?0:toyAim)-Math.atan2(lift,5.86),-yaw,0,'YXZ');
}

// The board follows the teleport origin, never the orientation of the headset.
const board=new T.Mesh(new T.PlaneGeometry(.99,.49),new T.MeshBasicMaterial({
 transparent:true,toneMapped:false,depthTest:false,depthWrite:false
}));
board.visible=false;observer.add(board);board.renderOrder=1000;
const easel=signMount(board);
dressBows(()=>easel.refresh());
loadCharms().then(()=>{easel.refresh();if(xr())updateBoard()});
function positionBoard(){
 easel.position(['board','seated','flight','arrived'].includes(storyPanel?.phase));
}
const nextPlace=()=>trail?nextStop(trail,place)?.place:(names[(names.indexOf(place)+1)%names.length]);
function updateBoard(){
 syncVisitor();
 if(!xr())return;
 positionBoard();
 if(bookPage){storyMap();return}
 if(studio().active){pressBoard=sign(board,studio().sign());return}
 if(travelText){
   const rows=[[.58,[travelText,null,'heading',41]]];
   if(retryTravel)rows.push([.42,['Try again',retryTravel,'gold'],world?['Stay here',stay]:['Explore',()=>openBook()]]);
   pressBoard=sign(board,rows);return;
 }
 if(storyPanel){storyBoard();return}
 if(!pair)return;
 if(attraction){
   if(games.active){pressBoard=sign(board,games.sign());return}
   const [verb,prose]=stopLine(place,attraction);
   // Keep the map, next stop and return controls in their familiar
   // positions. Only the middle row gains a button in Nacre Hall.
   const activity=atHall()
     ? [[recitalLabel(),toggleBallet,'gold',36],
        [recital?'Send a pearl':verb,recital?.held?null:doLandmark,'',36]]
     : games.title?[[games.title,()=>games.launch(),'gold',36],[verb,doLandmark,'',33]]
       : [[verb,doLandmark,'gold',40]];
   pressBoard=sign(board,[
     [.19,[attraction.title,null,'heading',43],...offerVisitor(),voiceButton()],
     [.29,[recital?recitalText():$('#local-hint').textContent||prose,null,'',34]],
     [.25,...activity,['Next stop',nextLandmark]],
     [.27,['Local map',()=>showMap(true)],[recital?'To the cove':'Recenter',center],['Explore',()=>openBook()]]
   ]);return;
 }
 const next=places[nextPlace()]?.name||'Royal garden';
 const onward=[next+'  →',()=>trail?continueTrail():visit(nextPlace()),'gold',40];
 const toggle=()=>{dark=!dark;labels();updateBoard()};
 const other=guest||pair.friends.length>1?['Switch friend',()=>{pick(companion());updateBoard()}]:['Greet',()=>act('greet')];
 const light=[dark?'Daylight':'Moonlight',toggle];
 const actions=[['Pet',()=>act('pet')],['Feed',()=>act('eat')],['Leap',()=>act('jump')]];
 const explore=['Explore',()=>openBook()],garden=['Royal garden',()=>visitStory('garden')];
 pressBoard=sign(board,trail?[
   [.23,[$('#hint').textContent,null,'heading',35]],
   [.22,[encountered?'Again':momentTitle(),performMoment],...offerVisitor(),onward],
   [.18,...actions],
   [.18,other,light,['End tour',()=>$('#leave').click()]],
   [.19,explore,garden,voiceButton()]
 ]:[
   [.25,onward,...offerVisitor(),explore],
   [.24,region?['Local map',()=>showMap(true)]:['Guided trails',()=>openBook()],garden],
   [.25,...actions],
   [.26,other,light]
 ]);
}
const hands=[],held=new Set(),controllers=[],buttons=[],dir=V(),palm=V(),tips=V();
function aimControl(c){
 c.getWorldPosition(point);dir.set(0,0,-1).transformDirection(c.matrixWorld);ray.set(point,dir);
}
function select(c,pinch){
 if(busy||easel.grab||(!pair&&!story&&!retryTravel))return;
 sound.unlock();aimControl(c);
 if(easel.press(c,pinch?'pinch':'trigger',easel.hit(ray),pressBoard))return;
 if(bookPage){closeStoryMap();return}
 if(travelText)return;
 if(studio().down(c,pinch?'pinch':'trigger',ray.ray))return;
 if(story){story.select(ray);return}
 if(recital){recital.offer();return}
 const i=hitFriend();
 if(i>=pair.friends.length){pick(i);if(pinch&&guest===guests[i-pair.friends.length])act('eat');return}
 if(i>=0){
   const hidden=pair.friends[i].hidden;pick(i);if(!hidden)act(pinch?'eat':'greet');
 }else{
   if(hitGate()||touchRegion())return;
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
 const control={c,h,ring,line,pinch:false,gripped:false,glove:silkHand(observer,h)};
 control.handGrab=handGrab(board,easel,control,()=>sound.unlock());
 c.add(line);controllers.push(control);
 c.addEventListener('selectstart',e=>{if(!e.data?.hand)select(c,false)});
 c.addEventListener('squeezestart',()=>{
   sound.unlock();aimControl(c);
   control.gripped=busy||easel.press(c,'grip',easel.hit(ray),pressBoard);
 });
 c.addEventListener('squeezeend',()=>easel.release(c,'grip'));
 c.addEventListener('squeeze',()=>{if(control.gripped||easel.grab||studio().active){control.gripped=false;return}if(bookPage){closeStoryMap();return}if(travelText)return;if(story&&!busy){story.command(storyPanel.pause?'pause':'primary');return}if(pair&&!busy){aimControl(c);const i=hitFriend();if(i>=0)pick(i);act('jump')}});
 for(const name of ['selectend','disconnected'])c.addEventListener(name,()=>{held.delete(c);control.pinch=false;studio().up(c,name==='selectend'?'trigger':null,name!=='selectend');easel.release(c,name==='selectend'?'trigger':null)});
 // Three emits pinchstart after updating the fingers, but before reading
 // this frame's ray. Read it once both the joints and the ray are current.
 h.addEventListener('pinchstart',()=>{
   control.pinch=!busy&&!!h.joints['thumb-tip']?.visible&&!!h.joints['index-finger-tip']?.visible;
 });
 h.addEventListener('pinchend',()=>{if(control.wait)control.wait.lifted=true;control.pinch=false;studio().up(c,'pinch');easel.release(c,'pinch')});
 h.addEventListener('disconnected',()=>{control.pinch=false;control.wait=null;control.glove.hide();control.handGrab.clear();easel.release(c)});
}
function pinches(dt=.12){
 for(const control of controllers){
   if(!control.pinch&&!control.wait)continue;
   const {c,h,handGrab}=control;
   control.pinch=false;
   if(busy||easel.grab||!c.visible||!h.visible||
      !h.joints['thumb-tip']?.visible||!h.joints['index-finger-tip']?.visible){
     control.wait=null;continue;
   }
   // A fist may begin with the thumb touching the index finger. Give
   // the other fingers a fraction of a second to follow. Retain the
   // original target so a tiny movement does not switch buttons.
   if(!control.wait&&handGrab.armed){
     aimControl(c);
     const hit=easel.hit(ray);
     if(hit)control.wait={hit,age:0,page:pressBoard};
   }
   const tap=control.wait;
   if(!tap){select(c,true);continue}
   tap.age+=dt;
   if(!tap.lifted&&tap.age<.096)continue;
   control.wait=null;
   if(tap.page!==pressBoard)continue;
   sound.unlock();
   easel.press(c,'pinch',tap.hit,pressBoard);
   if(tap.lifted)easel.release(c,'pinch');
 }
}
const armGame=handLevels();
let openTime=0,lastPet=-4,stickDown=false;
function gestures(dt){
 const head=immersive()?.position;
 for(const control of controllers){
   const {c,h,handGrab,glove}=control;
   if(!h.visible&&!handGrab.held()){handGrab.clear();control.wait=null;glove.hide();continue}
   if(c.visible)aimControl(c);
   const hit=c.visible&&easel.hit(ray);
   if(handGrab.update(dt,hit,head)){control.pinch=false;control.wait=null}
   glove.update(dt,handGrab.held(),handGrab.armed);
 }
 pinches(dt);
 const stick=Array.from(r.xr.getSession()?.inputSources||[]).some(s=>s.gamepad?.buttons[3]?.pressed);
 if(stick&&!stickDown)easel.reset();
 stickDown=stick;
 let open=false;
 easel.clearAim();
 for(const {c,h,line,ring,handGrab} of controllers){
   ring.visible=false;
   line.visible=!handGrab.held();
   if(handGrab.held())continue;
   if(!c.visible){easel.release(c);studio().up(c,null,true);continue}
   if(!h.visible||!h.joints['thumb-tip']?.visible||!h.joints['index-finger-tip']?.visible){easel.release(c,'pinch');studio().up(c,'pinch',true)}
   aimControl(c);
   easel.move(c,ray.ray);
   const panel=easel.hit(ray);
   if(!easel.grab||easel.grab.c===c)easel.aim(panel);
   if(studio().active){
     const note=!panel&&studio().move(c,ray.ray);
     line.scale.z=panel?.distance||note||(studio().site==='clouds'?8.12:concert.active?2.49:4.8);
     continue;
   }
   const sign=panel||bookPage?null:story?.signTarget(ray);
   const p=panel||bookPage||sign?null:ground(ray.ray);
   line.scale.z=panel?.distance||sign?.distance||(p?p.distanceTo(ray.ray.origin):1.7);
   if(p){ring.visible=true;ring.position.copy(p);ring.position.y+=.045}
   if(held.has(c))mark(ray.ray.at(.55,point));
 }
 if(easel.grab||studio().active||story||bookPage||travelText||!pair)return;
 const mirrorGame=games.active&&region?.activities?.[attraction?.id];
 if(mirrorGame?.hands){
   openTime=0;
   if(!busy&&!atlas.open)localSound(armGame(mirrorGame,controllers,immersive(),dt,t));
   return;
 }
 for(const {h,handGrab} of controllers){
   if(handGrab.armed)continue;
   const w=h.joints.wrist,f=h.joints['index-finger-tip'],m=h.joints['middle-finger-tip'];
   if(!h.visible||!w?.visible||!f?.visible||!m?.visible)continue;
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
 // The last XR animation frame can outlive the session on exit.
 for(const [i,source] of Array.from(r.xr.getSession()?.inputSources||[]).entries()){
   const pressed=source.gamepad?.buttons[4]?.pressed;
   if(pressed&&!buttons[i]&&(guest||pair.friends.length>1)){pick(companion());updateBoard()}
   buttons[i]=pressed;
 }
}
offerVR(r,$('#vr'),()=>{
 observer.position.set(0,0,0);observer.rotation.y=0;held.clear();board.visible=false;studio().stop();bookPage=false;
 for(const control of controllers){control.ring.visible=false;control.glove.hide();control.pinch=false;control.wait=null;control.handGrab.clear()}
 buttons.length=0;openTime=0;stickDown=false;easel.reset();
 syncSound();
 r.shadowMap.enabled=!low;if(story)story.onXR();else center();resize();
});
// Render peripheral blossom detail and fine lettering at native XR scale.
r.xr.setFramebufferScaleFactor(1);
r.xr.setFoveation(.18);
r.xr.addEventListener('sessionstart',()=>{
 photos.leave();studio().stop();
 observer.position.set(0,1.45,0);board.visible=true;r.shadowMap.enabled=false;
 if(story)story.onXR();else center();updateBoard();
});
const clock=new T.Clock();
const photos=photoCamera({renderer:r,scene,eye,low,
 allowed:()=>!preview&&!restoring&&!xr()&&!busy&&!travelText&&!!(story||pair),
 canRise:()=>story?.phase==='garden',
 prepare(view,high,turn,tilt){
   if(high)story.overhead(view,turn,tilt);
   else if(story)story.frameDetails(view);
   else if(detail)detail(t,view.position,view);
 },
 freeze(){
   atlas.close();keys.clear();pointers.clear();drag=null;sound.quiet(true);
 },
 resume(){clock.getDelta();syncSound()}
});
// Three.js rebuilds its GPU resources. Hold the simulation clock and
// release pressed keys so the visitor stays exactly where they stopped.
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();
 restoring=true;photos.leave();easel.release();keys.clear();pointers.clear();held.clear();drag=null;openTime=0;
 for(const control of controllers){control.ring.visible=false;control.glove.hide();control.pinch=false;control.wait=null;control.handGrab.clear()}
 sound.quiet(true);
 if(!graphics.open)graphics.showModal();
});
canvas.addEventListener('webglcontextrestored',()=>{
 restoring=false;resize();clock.getDelta();
 graphics.close();syncSound();
});
let visible=true;
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncSound()}).observe(canvas);
let toyZoom=1,toyLift=0,toyAim=0;
function camera(dt,jump){
 const f=current(),p=f.pivot.position;
 const close=t-focus<3.76&&jump<.02&&!reduced;
 zoom=damp(zoom,close?1:0,4,dt);
 const show=jump>.035||zoom>.15||ride||walk||lens>1.2;
 if($('section').hidden!==show)$('section').hidden=show;
 // The bakery opens on the whole village before we focus on the counter.
 // Leave the lens entirely to a walking guest or a tracked headset.
 const focusToy=games.active&&walk&&framedSite===attraction&&attraction?.playZoom&&
   Math.hypot(spot.x-attraction.entry[0],spot.z-attraction.entry[1])<.15;
 // Only the untouched, flat-screen invitation follows a departing
 // animal. Moving, looking away, or putting on a headset releases it.
 const focusView=focusToy&&!xr()&&!reduced&&Math.abs(pitch-(attraction.pitch||0))<.001?
   region?.activities?.[attraction.id]?.framing?.(t,eye.aspect):null;
 const track=focusView?.turn||0;
 toyAim=!xr()&&walk&&!reduced?damp(toyAim,track,5,dt):0;
 if(Math.abs(toyAim-track)<.00017)toyAim=track;
 const magnify=focusToy?attraction.playZoom[eye.aspect<.78?1:0]*(focusView?.zoom||1):1;
 const high=focusToy&&attraction.playHeight||0;
 toyLift=walk&&!reduced?damp(toyLift,high,6,dt):high;
 if(Math.abs(toyLift-high)<.00023)toyLift=high;
 toyZoom=walk&&!reduced?damp(toyZoom,magnify,6,dt):magnify;
 if(Math.abs(toyZoom-magnify)<.00023)toyZoom=magnify;
 const viewLens=lens*toyZoom;
 if(eye.zoom!==viewLens){eye.zoom=viewLens;eye.updateProjectionMatrix()}
 if(walk){explore(dt);return}
 if(ride){
   const a=f.yaw-yaw+(tour?.08:.51);
   const h=f.pony.height;
   aimPoint.copy(p);aimPoint.y+=.64*h;
   const d=(eye.aspect<.85?5.4:4.24)+(place==='sky'?1.32:0);
   eye.position.set(-Math.sin(a)*d,.68+pitch*d,-Math.cos(a)*d).add(aimPoint);
   if(tour?.follow)tour.follow(eye,a,pitch,d+1.41,aimPoint);
   else if(tour)eye.position.y=Math.max(eye.position.y,(surface(eye.position.x,eye.position.z)??0)+1.35);
   look.set(Math.sin(a)*.57,.02,Math.cos(a)*.57).add(aimPoint);
   eye.lookAt(look);return;
 }
 const aquatic=f.id==='ondine';
 const height=reduced?1.83:(aquatic?1.53:1.28)+.68*jump;
 focusPoint.lerp(p,1-Math.exp(-dt*6));
 const half=eye.aspect*Math.tan(eye.fov*Math.PI/360);
 const alone=pair.friends.length===1||f.home;
 const radius=Math.max(aquatic?5.75:alone?6.5:7.3,(aquatic?2.78:alone?3.18:wide(place)&&eye.aspect<.82?3.19:3.67)/half)+(reduced?1.85:1.84*jump);
 let dist=T.MathUtils.lerp(radius,Math.max(3.2,f.pony.height*2.34,f.pony.height/half),zoom);
 const [cx,cz]=f.home||[0,-5];
 const x=aquatic?focusPoint.x-.78*Math.sin(f.yaw):cx;
 const z=aquatic?focusPoint.z-.78*Math.cos(f.yaw):cz;
 aimPoint.set(T.MathUtils.lerp(x,focusPoint.x,zoom),T.MathUtils.lerp(height,f.pony.height*(f.id==="sprinkles"?.64:.51)+focusPoint.y,zoom),T.MathUtils.lerp(z,focusPoint.z,zoom));
 if(portrait){
   const age=t-portrait.at;
   const blend=reduced?0:familyWeight(age);
   yaw=portrait.angle*(reduced?1:blend);
   aimPoint.x+=(portrait.x-aimPoint.x)*blend;
   aimPoint.z+=(portrait.z-aimPoint.z)*blend;
   aimPoint.y+=(1.018-aimPoint.y)*blend;
   dist*=1-(eye.aspect<.82?.086:.21)*blend;
   if(age>=8)portrait=null;
 }
 eye.position.set(-Math.sin(yaw)*dist*Math.cos(pitch),.08+dist*Math.sin(pitch),Math.cos(yaw)*dist*Math.cos(pitch)).add(aimPoint);
 clearOrbit(region,eye.position,aimPoint);
 eye.lookAt(aimPoint);
}
r.setAnimationLoop(()=>{
 const dt=Math.min(.12,clock.getDelta());
 if(restoring||!visible&&!xr())return;
 if(photos.active){photos.draw();return}
 if(!pair&&!story){if(xr())r.render(scene,eye);return}
 if(visiting.active){
   if(xr())gestures(dt);
   visiting.tick(dt);
   sound.listen(immersive()||eye,story?'journey':place,true);
   r.render(scene,eye);return;
 }
 // Hold on a single rendered frame during a file scan. Draw again when
 // the window changes shape or the room closes.
 if(musicCheck?.open&&!busy&&!xr()){
   if(roomDrawn)return;
   roomDrawn=true;
 }else roomDrawn=false;
 concert.tick(atlas.open||bookPage?0:dt,musicSpot());
 prism.tick(storyPanel?.paused||atlas.open||bookPage?0:dt,rainbowSpot());
 if(story){
   if(xr()&&!busy)gestures(dt);
   story.frame(travelText||bookPage||atlas.open?0:dt);
   syncVisitor();openBookmark();
   if(!busy&&!bookPage&&!atlas.open)gardenGames.tick();
   steps(dt);
   sound.listen(immersive()||eye,'journey',studio().active);r.render(scene,eye);return;
 }
 const rate=(tour||recital||games.active)&&(tour?.held||recital?.held||busy||travelText||bookPage||atlas.open)?0:dt;
 t+=rate;night=damp(night,Number(dark),2.7,dt);
 if(t>notice&&!busy)idle();
 if(!busy&&!bookPage&&!atlas.open)games.tick();
 if(xr()){gestures(dt);immersive().getWorldPosition(target)}
 else eye.getWorldPosition(target);
 if(recital){
   if(recital.frame(rate,stageDepth(),clock.elapsedTime))recap();
 }else pair.tick(t,rate,target,night,ride?selected:-1,tour);
 if(tour){
   if(tour.advance(rate))center();
   else renderRide();
 }
 if(!xr()){camera(dt,pair.flight(t,selected));eye.getWorldPosition(target)}
 for(const g of guests){
   g.update(t,rate,target,night);
   if((walk||xr())&&!busy&&!ride){
     const d=Math.hypot(g.f.pivot.position.x-target.x,g.f.pivot.position.z-target.z);
     if(guest===g&&d>6.1&&t-g.f.flight>2.75){guest=null;labels();idle()}
     if(!guest&&!attraction&&d<3.75&&!g.met){discover(g)}
     if(d>6.1)g.met=false;
   }
 }
 if(!busy)checkLandmark();
 steps(dt);
 if(region&&!xr())eye.updateMatrixWorld();
 animate(t,night,target);detail(t,target);fade(dt);
 syncVisitor();openBookmark();
 const performing=studio().active||attraction?.id==='watermusic'||(games.active&&region?.activities?.[attraction?.id]?.musical);
 sound.listen(immersive()||eye,region?.castle?'palace':place,performing);r.render(scene,eye);
});
const start=params.get('place'),friend=params.get('friend'),path=routeFor(params.get('trail'));
const destination=friend==='nereid'&&start==='lagoon'?'shore':Object.hasOwn(places,start)?start:names.find(k=>places[k].residents.includes(friend));
if(path&&(!destination||path.stops.some(stop=>stop.place===destination)))startTrail(tours.indexOf(path),destination,params.get('spot'));
else if(destination)visit(destination,friend,null,params.get('spot')||(destination==='grotto'&&params.get('owl')==='1'?'owl':null)).then(()=>{
  if(params.get('map')==='1'&&place===destination&&region)showMap(true);
});
else{
 const area=params.get('garden');
 const stop=area==='walk'?{walk:params.get('at')||'start'}:area==='flight'?-2:sites.findIndex(s=>s.id===area);
 const above=start==='garden'&&area==='above';
 visitStory(journeyStart(start)?start:'welcome',above?0:stop).then(()=>{
   if(above&&story?.phase==='garden')photos.open(true);
   else if(start==='garden'&&story?.phase==='garden'&&(area==='map'||params.get('map')==='1'))showMap();
 });
}
// Keep the optional WAV picker off the ordinary route, including in the
// packed build. No file is opened without a selection in the Music room.
if(params.get('soundcheck')==='1'){
 const module='./music-check.js?v=listen54';
 import(module).then(({musicCheckPanel})=>{
   musicCheck=musicCheckPanel({
     sync:syncSound,
     current:()=>sound.playingLocal,
     ready:()=>!busy&&!xr()&&!photos.active&&!studio().active&&!recital&&!travelText,
     play(urls,slot,realm){
       if(urls?.size){
         if(!sound.musicOn)toggleScore();
         if(!sound.enabled)$('#audio').click();
         sound.unlock();
       }
       if(realm&&(story||place!==realm||region?.castle))visit(realm);
       sound.listenLocal(urls,slot);syncSound();
     }
   });
   syncSound();
 }).catch(e=>{console.error(e);message('The music picker could not load. Please refresh the page.')});
}
