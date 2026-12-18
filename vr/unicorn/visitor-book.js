// Rose opens a little illuminated book at a landmark. Just one visitor
// is decoded at a time and the scene is released on returning to the trail.
import * as T from 'three';
import {GLTFLoader} from '../cretaceous/assets/GLTFLoader.js';
import {MeshoptDecoder} from '../egypt/meshopt.js';
import {portrait,prop} from './poses/portraits.js?v=2';
import {cast} from './poses/cast.js?v=5';
const sites=new Map();
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const label=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2');
for(const p of cast){
 if(p.key==='moonowlet'||!p.model)continue; // The owlet has her own colony and a live head tracker.
 const q=new URL(p.url).searchParams;
 sites.set(q.get('place')+'/'+(q.get('spot')||q.get('garden')),p);
}
export function visitAt(place,stop){return sites.get(place+'/'+stop)}
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function paper(c,w,h){
 // Gilt ruling and pressed corner leaves in the margins of the book.
 const g=c.createLinearGradient(0,0,w,0);
 for(const [i,color] of [[0,'#a27566'],[.035,'#efd4ab'],[.12,'#fff2d3'],[.44,'#fff7e7'],[.9,'#fff5de'],[1,'#ebc7a3']])g.addColorStop(i,color);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 c.strokeStyle='#b57335';c.lineWidth=4;c.strokeRect(21,21,w-42,h-42);
 c.strokeStyle='#e5ac5e';c.lineWidth=2;c.strokeRect(30,30,w-60,h-60);
 c.save();c.translate(0,h/2);c.strokeStyle='#d6995b';c.fillStyle='#e6b572';
 for(let i=0;i<28;i++){
  c.save();c.rotate(Math.PI*2*i/28);c.beginPath();c.moveTo(64,0);
  c.bezierCurveTo(160,-52,257,-39,303,0);
  c.bezierCurveTo(257,39,160,52,64,0);c.stroke();
  c.beginPath();c.ellipse(322,0,10,4,0,0,Math.PI*2);c.fill();c.restore();
 }
 c.restore();
 for(const sign of [-1,1]){
  c.save();c.translate(w-30,sign===1?30:h-30);c.scale(-1,sign);
  for(let j=0;j<2;j++){
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(53,57,67,2,189,20);c.stroke();
   for(let i=0;i<6;i++){
    c.fillStyle=i%2?'#bf793d':'#ca999d';
    c.beginPath();c.ellipse(39+24*i,25+6*Math.cos(i),16-i,5,.46,0,Math.PI*2);c.fill();
   }
   c.transform(0,1,1,0,0,0);
  }
  c.fillStyle='#d39da3';c.translate(46,46);
  for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.ellipse(14,0,12,6,0,0,Math.PI*2);c.fill()}
  c.restore();
 }
}
function volume(){
 const book=new T.Group(),gold=new T.MeshStandardMaterial({color:0xffc967,emissive:0x60260b,metalness:.43,roughness:.23});
 const cover=new T.MeshStandardMaterial({color:0x612a7d,emissive:0x23092e,roughness:.43});
 const ivory=new T.MeshStandardMaterial({map:paint(640,768,paper),emissive:0x331e0b,roughness:.79,side:T.DoubleSide});
 const leaves=new T.MeshStandardMaterial({color:0xffddb0,emissive:0x3d1a0a,roughness:.64});
 const ribbon=new T.MeshStandardMaterial({color:0xd72669,roughness:.35,emissive:0x500622,side:T.DoubleSide});
 function add(g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);book.add(o);return o;
 }
 // Each stack follows the curved back all the way into the gutter.
 const profile=u=>.024*Math.sin(u*Math.PI)+.031*(1-Math.exp(-8*u))-.014*u;
 function leaf(side,width,depth,drop,thickness,material){
  const n=30;
  if(!thickness){
   const g=new T.PlaneGeometry(width,2*depth,n,1).rotateX(-Math.PI/2);
   const pos=g.attributes.position;
   for(let i=0;i<pos.count;i++){
    const u=side*pos.getX(i)/width+.5;
    pos.setXYZ(i,side*width*u,profile(u)-drop,pos.getZ(i));
    g.attributes.uv.setX(i,u);
   }
   g.computeVertexNormals();add(g,material);return;
  }
  const outline=new T.Shape();
  for(let j=0;j<=n;j++){
   const u=j/n;
   outline[j?'lineTo':'moveTo'](side*width*u,profile(u)-drop);
  }
  for(let j=n;j>=0;j--){const u=j/n;outline.lineTo(side*width*u,profile(u)-drop-thickness)}
  outline.closePath();
  add(new T.ExtrudeGeometry(outline,{depth:2*depth,bevelThickness:.002,bevelSize:.002,bevelSegments:2}),material,0,0,-depth);
 }
 for(const side of [-1,1]){
  leaf(side,.604,.385,.064,.023,cover);leaf(side,.603,.386,.057,.006,gold);
  leaf(side,.586,.367,.029,.027,leaves);leaf(side,.586,.368,.024,.005,gold);
  leaf(side,.586,.367,.005,.019,leaves);leaf(side,.588,.37,0,0,ivory);
 }
 const back=add(new T.CylinderGeometry(.053,.053,.79,32),cover,0,-.047,0);back.rotation.x=Math.PI*.5;
 add(new T.TorusGeometry(.042,.004,9,32),gold,0,-.047,.397);
 add(new T.OctahedronGeometry(.038,1),new T.MeshStandardMaterial({color:0x3de6cf,emissive:0x09676c,metalness:.42,roughness:.16}),0,-.047,.397);
 const tab=new T.Shape();tab.moveTo(-.041,0);tab.lineTo(.041,0);tab.lineTo(.041,-.108);tab.lineTo(0,-.079);tab.lineTo(-.041,-.108);tab.closePath();
 add(new T.ExtrudeGeometry(tab,{depth:.003,bevelEnabled:false}),ribbon,.338,.021,.373).rotation.x=-.26;
 const gem=new T.OctahedronGeometry(.017,1),bead=new T.InstancedMesh(gem,gold,10);
 const matrix=new T.Matrix4();
 for(let j=0;j<10;j++)bead.setMatrixAt(j,matrix.makeTranslation((j<5?-1:1)*(.12+.101*(j%5)),-.039+profile(.2+.17*(j%5)),.386));
 book.add(bead);
 // Both ends of the soft footprint roll up with the pages. A flat
 // transparent plane would clip at the crests and leave two sharp lines.
 const shade=paint(256,256,(c,w,h)=>{
   const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,h/2-2);
   g.addColorStop(0,'rgba(66,12,29,.51)');g.addColorStop(.55,'rgba(83,16,35,.25)');g.addColorStop(1,'rgba(103,33,92,0)');
   c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 const shadePlane=new T.PlaneGeometry(1.176,.68,60,1).rotateX(-Math.PI/2);
 const pos=shadePlane.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,profile(Math.abs(pos.getX(i))/.588)+.001);
 add(shadePlane,new T.MeshBasicMaterial({map:shade,depthWrite:false,transparent:true}));
 // A short scattering of six folded gold stars on a new selection.
 // These stay near the gilded edges, clear of the creature's face.
 const starShape=new T.Shape();
 for(let j=0;j<8;j++){
  const a=Math.PI*j/4,r=j%2?.23:1;
  starShape[j?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r*1.36);
 }
 starShape.closePath();
 const spark=new T.InstancedMesh(new T.ExtrudeGeometry(starShape,{depth:.08,bevelSize:.03,bevelThickness:.12,bevelSegments:1}),
   new T.MeshStandardMaterial({color:0xffdf74,roughness:.28,metalness:.3,emissive:0xffb24b}),6);
 const pose=new T.Object3D();
 spark.frustumCulled=false;spark.visible=false;book.add(spark);
 function glint(age){
   spark.visible=age<1.38;
   if(!spark.visible)return;
   for(let i=0;i<6;i++){
    const side=i%2?1:-1,u=T.MathUtils.clamp((age-.065*i)/1.04,0,1);
    pose.scale.setScalar(.019*Math.sin(u*Math.PI)**2);
    pose.position.set(side*(.408+.11*Math.sin(u*2.8+i*.82)),.058+u*(.43+.093*(i%3)),.17*Math.cos(i*2.1));
    pose.rotation.set(.12*Math.cos(i+u),.37*Math.cos(i-u*4),side*(u-.5)*.94);
    pose.updateMatrix();spark.setMatrixAt(i,pose.matrix);
   }
   spark.instanceMatrix.needsUpdate=true;
 }
 return {book,glint};
}


export function visitorsBook({scene,head,xr,sound,reduced,changed,dispose,closeToMap}){
 const $=id=>document.getElementById(id);
 const panel=$('visitor-panel'),actions=$('visitor-actions'),output=panel.querySelector('output');
 const mount=new T.Group(),puppet=new T.Group();
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const forward=V(),point=V(),hit=new T.Sphere(V(),.5);
 let entry=null,book,glint,request,model,reel,clips=[],clip=null,previous,showTime=0,selected=0,failed=false,lift=0;
 let glintTime=2;
 let touch=null,angle=0,aim=0,back,branch,spin=0;
 const clock=()=>!model&&!failed;
 function position(){
  const cam=head();
  cam.getWorldPosition(mount.position);
  if(xr()){
   // Fix this miniature in the room. Lean in or walk around it without
   // having it follow your face. Only Recenter changes this anchor.
   forward.set(0,0,-1).transformDirection(cam.matrixWorld);
   mount.rotation.set(0,Math.atan2(-forward.x,-forward.z),0);
   mount.position.add(forward.set(0,-.055,-1.44).applyQuaternion(mount.quaternion));
   mount.scale.setScalar(.92);
  }else{
   const depth=1.15;
   const span=depth*Math.tan(cam.fov*Math.PI/360)/cam.zoom;
   const reserve=Math.min(.59,(panel.offsetHeight+20)/Math.max(innerHeight,1));
   cam.getWorldQuaternion(mount.quaternion);
   mount.position.add(forward.set(0,span*(reserve-.035),-depth).applyQuaternion(mount.quaternion));
   mount.scale.setScalar(Math.min(.99,span*cam.aspect*1.26,span*(1-reserve)*1.23));
  }
  mount.updateMatrixWorld(true);
 }
 function turn(){
  if(!model)return;
  const start=-portrait[entry.key]||0;
  spin=(spin+1)%4;aim=start+spin*Math.PI*.5;
  aim+=Math.round((angle-aim)/(2*Math.PI))*Math.PI*2;
  if(reduced)angle=aim;
 }
 function anchor(){aim=angle=-portrait[entry.key]||0;spin=0;position()}
 function stop(){
  if(!entry)return;
  request?.abort();request=null;
  const old=entry;entry=null;
  reel?.stopAllAction();if(reel)reel.uncacheRoot(model);
  reel=null;clips=[];previous=null;clip=null;
  if(model){puppet.remove(model);dispose(model);model=null}
  if(branch){puppet.remove(branch);dispose(branch);branch=null}
  scene.remove(mount);touch=null;panel.hidden=true;
  delete document.body.dataset.visitor;document.body.classList.remove('visiting');
  back?.focus({preventScroll:true});back=null;
  const link=new URL(location.href);
  if(link.searchParams.get('guest')===old.key){link.searchParams.delete('guest');history.replaceState(null,'',link)}
  changed();
 }
 function select(i){
  if(failed){load(entry);return}
  if(!model||!clips[i])return;
  selected=i;
  if(!reduced)glintTime=0;
  const incoming=reel.clipAction(clips[i]);
  if(incoming!==clip){
   if(previous&&previous!==incoming)previous.stop();
   previous=clip;
   previous?.fadeOut(.17);
   incoming.reset().setEffectiveWeight(1).play();
   if(previous)incoming.fadeIn(.17);
   clip=incoming;
  }else clip.reset().play();
  reel.update(0);panel.dataset.action=clip.getClip().name;
  for(const [j,b] of [...actions.children].entries())b.setAttribute('aria-pressed',String(j===i));
  if(!reduced||i!==0)sound.sing(mount.position,349.23*Math.pow(2,(entry.n%7)/12),i%2?[1,1.25,1.5]:[1.5,1.125],.092);
  output.textContent=entry.name+' · '+label(clips[i].name);changed();
 }
 function choices(){
  actions.replaceChildren();
  const names=failed?['Try again']:clips.map(a=>label(a.name));
  names.forEach((name,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=name;
   b.setAttribute('aria-keyshortcuts',String(i+1));
   b.onclick=()=>select(i);actions.appendChild(b);
  });
  $('visitor-turn').hidden=!model;
 }
 async function load(row){
  request?.abort();request=new AbortController();
  const {signal}=request;failed=false;showTime=0;delete panel.dataset.action;
  output.textContent='Calling '+row.name+'…';choices();changed();
  let body,limb;
  try{
   // Fetch and decode on demand. Opening a meadow never preloads the rest
   // of the cast. Abort network requests when the book closes.
   const response=await fetch('poses/'+row.model,{signal});
   if(!response.ok)throw Error('Visitor unavailable '+response.status);
   const file=await loader.parseAsync(await response.arrayBuffer(),'');
   body=file.scene;
   if(signal.aborted){dispose(body);return}
   if(row.key==='minuet')limb=await prop(row.key,signal,'poses/').catch(()=>null);
   if(signal.aborted){dispose(body);dispose(limb);return}
   const list=file.animations;
   if(list.length!==row.actions.length||!list.every((a,i)=>a.name===row.actions[i]))throw Error('Unknown poses');
   body.traverse(o=>{
    if(!o.isMesh)return;
    o.frustumCulled=false;
    const mat=o.material;
    mat.emissiveMap=mat.map;
    mat.emissive.setRGB(.18,.142,.163);
    mat.envMapIntensity=.65;
   });
   // Measure the bind pose before mounting it so the original armature,
   // rest axes and skin transforms stay together under the turntable.
   const box=new T.Box3().setFromObject(body,true);
   if(limb)box.expandByObject(limb,true);
   const size=box.getSize(V()),center=box.getCenter(V());
   const k=(row.key==='tango'?.79:row.key==='hugo'?.82:.92)/Math.max(size.x,size.y,size.z);
   const afloat=['sonora','meringue','calypso','atlas','bento'].includes(row.key);
   lift=afloat?.087:0;
   const floor=-.5*k*size.y-.042-.5*lift;
   book.position.y=floor;
   puppet.position.set(0,floor+.038+lift,0);
   puppet.scale.setScalar(k);
   const at=body.position.clone().sub(V(center.x,box.min.y,center.z));
   body.position.copy(at);
   if(limb){limb.position.sub(V(center.x,box.min.y,center.z));branch=limb;puppet.add(limb)}
   model=body;puppet.add(body);puppet.rotation.y=angle;
   reel=new T.AnimationMixer(model);clips=list;
   choices();select(reduced?0:1);position();
  }catch(error){
   if(signal.aborted)return;
   if(body&&body!==model)dispose(body);
   if(limb&&limb!==branch)dispose(limb);
   failed=true;output.textContent=row.name+' couldn’t join us yet.';choices();changed();
   console.warn('Character book',row.key,error);
  }
 }
 function open(row,trigger){
  if(!row||entry)return;
  if(!book){({book,glint}=volume());mount.name='Rose’s book';mount.add(book,puppet)}
  glint(glintTime=2);
  sound.unlock();scene.add(mount);book.position.y=-.31;
  entry=row;back=trigger;panel.hidden=false;document.body.dataset.visitor=row.key;
  document.body.classList.add('visiting');anchor();load(row);
  $('visitor-back').focus({preventScroll:true});
  const link=new URL(location.href),site=new URL(row.url);
  for(const k of ['place','garden','spot'])if(site.searchParams.has(k))link.searchParams.set(k,site.searchParams.get(k));
  link.searchParams.set('guest',row.key);
  history.replaceState(null,'',link);
 }
 function tick(dt){
  if(!entry)return;
  if(!xr())position();
  if(!model)return;
  showTime+=dt;
  if(glintTime<1.38)glint(glintTime+=dt);
  // Each GLB starts and ends at its authored neutral pose.
  reel.update(dt);angle=T.MathUtils.damp(angle,aim,9,dt);puppet.rotation.y=angle;
  if(lift&&!reduced)puppet.position.y=book.position.y+.038+lift+.019*Math.sin(2*showTime);
 }
 function sign(){
  return [
   [.23,[entry.name,null,'heading',46]],
   [.27,[clock()?'Calling '+entry.name+'…':failed?'Let’s try that again.':'Choose a move or tap '+entry.name+'.',null,'',37]],
   [.25,...(clock()?[['Opening the book…']]:failed?[['Try again',()=>load(entry),'gold']]:clips.map((c,i)=>[label(c.name),()=>select(i),i===selected?'gold':'',33]))],
   [.25,['Back',stop],['Turn',turn],['Recenter',anchor],['Map',closeToMap]]
  ];
 }
 function keys(e){
  if(!entry)return false;
  if(e.ctrlKey||e.metaKey||e.altKey)return true;
  if(e.key==='Escape')stop();
  else if(/^[1-5]$/.test(e.key)&&!e.repeat)select(+e.key-1);
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();aim+=e.key==='ArrowRight'?.38:-.38}
  return true;
 }
 // The same sphere is used for a fingertip ray, controller or mouse.
 function hitTest(ray){
  hit.center.copy(mount.position);hit.radius=.58*mount.scale.x;
  return ray.intersectSphere(hit,point)?point.distanceTo(ray.origin):0;
 }
 function down(id,mode,ray){
  if(!entry)return false;
  if(model&&hitTest(ray)){
   const start=mount.worldToLocal(point).x;
   touch={id,mode,start,from:angle,moved:false};
  }
  return true;
 }
 function move(id,ray){
  const d=hitTest(ray);
  if(d&&touch?.id===id){
   const delta=mount.worldToLocal(point).x-touch.start;
   if(Math.abs(delta)>.046)touch.moved=true;
   if(touch.moved)angle=aim=touch.from+delta*3.4;
  }
  return d;
 }
 function up(id,mode,cancel=false){
  if(!entry)return false;
  if(touch?.id===id&&(!mode||mode===touch.mode)){
   if(!cancel&&!touch.moved&&clips.length>1)select(selected%(clips.length-1)+1);
   touch=null;
  }
  return true;
 }
 $('visitor-turn').onclick=turn;
 $('visitor-back').onclick=stop;
 $('visitor-map').onclick=closeToMap;
 return {get active(){return !!entry},open,stop,sign,tick,move,up,down,keys};
}
