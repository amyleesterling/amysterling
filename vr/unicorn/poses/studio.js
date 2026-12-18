import * as T from 'three';
import {GLTFLoader} from '../../cretaceous/assets/GLTFLoader.js';

// A broad key, a cool edge and a pair of white strips for the eyes.
// Linear HDR data gives the GLB's own roughness map control of each glint.
function softboxes(){
  const w=256,h=128,texels=new Uint16Array(w*h*4);
  const boxes=[
    [-.64,.54,.56,28,[9,8.1,7.3]], [.75,.25,.6,52,[4,4.5,6]],
    [.1,.8,-.7,12,[5.6,4.2,5.3]], [-.18,.27,1,150,[3.8,3.8,4.2]]
  ].map(([x,y,z,e,rgb])=>[new T.Vector3(x,y,z).normalize(),e,rgb]);
  const dir=new T.Vector3();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const phi=((x+.5)/w-.5)*Math.PI*2,theta=((y+.5)/h-.5)*Math.PI;
    dir.set(Math.cos(theta)*Math.cos(phi),Math.sin(theta),Math.cos(theta)*Math.sin(phi));
    const i=(y*w+x)*4, values=[.31,.285,.32];
    for (const [center,power,color] of boxes){
      const strength=Math.max(dir.dot(center),0)**power;
      for(let c=0;c<3;c++)values[c]+=strength*color[c];
    }
    for(let c=0;c<3;c++)texels[i+c]=T.DataUtils.toHalfFloat(values[c]);
    texels[i+3]=T.DataUtils.toHalfFloat(1);
  }
  const tex=new T.DataTexture(texels,w,h,T.RGBAFormat,T.HalfFloatType);
  tex.colorSpace=T.LinearSRGBColorSpace;
  tex.mapping=T.EquirectangularReflectionMapping;
  tex.needsUpdate=true;
  return tex;
}

import {MeshoptDecoder} from '../../egypt/meshopt.js';
async function prop(key,signal){
 if(!('DecompressionStream' in window)||!['minuet','moonowlet'].includes(key))return null;
 const id=key==='minuet'?'bird':'owl';
 const response=await fetch('models/'+id+'-set.gz',{signal});
 if(!response.ok)return null;
 const data=new Uint8Array(await response.arrayBuffer());
 const plate=data[0]===31?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():data;
 return perch(id,plate);
}
async function perch(id,plate){
 const root=new T.Group(),mint=id==='bird';
 let trunk;
 if(mint){trunk=await new T.TextureLoader().loadAsync('../assets/forest-trunk.webp');trunk.colorSpace=T.SRGBColorSpace;trunk.wrapS=trunk.wrapT=T.RepeatWrapping;trunk.anisotropy=4}
 const materials=[new T.MeshStandardMaterial({map:trunk,color:0xb77952,roughness:.81}),new T.MeshStandardMaterial({color:0xd29450,roughness:.73})];
 for(const j of JSON.parse(new TextDecoder().decode(plate))){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(j.position,3));g.setIndex(j.index);
  let mat;
  if(j.color){
   g.setAttribute('color',new T.Float32BufferAttribute(j.color,3));mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.53});
  }else{
   const uv=new Float32Array(g.attributes.position.count*2);
   for(let k=0;k<uv.length/2;k++){uv[2*k]=k%96/96;uv[2*k+1]=j.position[3*k+1]*.93}
   g.setAttribute('uv',new T.BufferAttribute(uv,2));mat=materials;
   let start=0;for(let k=1;k<=j.groups.length;k++)if(j.groups[k]!==j.groups[start]){g.addGroup(3*start,(k-start)*3,j.groups[start]);start=k}
  }
  g.computeVertexNormals();
  const item=new T.Mesh(g,mat);item.castShadow=item.receiveShadow=true;
  item.name=j.name||'Moonflower bough';root.add(item)
 }
 return root
}
function dispose(root){
  const resources=new Set();
  root.traverse(o=>{
    if(!o.isMesh)return;
    if(o.isSkinnedMesh)o.skeleton.dispose();
    resources.add(o.geometry);
    for(const m of [].concat(o.material)){
      resources.add(m);
      for(const v of Object.values(m))if(v?.isTexture)resources.add(v);
    }
  });
  for(const r of resources){
    if(r.isTexture)r.source?.data?.close?.();
    r.dispose();
  }
}
const portrait={
  gingham:-.23,sonnet:-.51,purl:-.075,picocrab:.2,sorbet:.24,capri:-.51,
  spindle:-.22,meringue:.07,nectarine:.02,verbena:-.46,plum:.02,lian:-.535,
  tindra:-.49,aster:-.56,calypso:.27,hugo:-.57,pippa:-.55,vienna:.06,
  ginkgo:-.3,lumi:-.29,fable:.14,sonora:.43,cadence:-.37,sorrel:-.315,minuet:.85,
  atlas:.36,bento:.27,carmine:.13,tango:.08,locket:-.35,miette:.154,moonowlet:-.41
};
// Use the emitted glTF joints themselves. Each line shows a parent link,
// including the controls that sit off the centerline of the animal.
function skeletonView(skin){
 const bones=skin.skeleton.bones,group=new T.Group();
 const make=(geometry,color,count,order)=>{
   const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}),count);
   mesh.renderOrder=order;mesh.frustumCulled=false;group.add(mesh);return mesh;
 };
 const n=bones.length,edges=bones.filter(b=>b.parent?.isBone);
 const balls=make(new T.SphereGeometry(.018,10,7),0xfffadd,n,6);
 const outline=make(new T.SphereGeometry(.024,10,7),0x482047,n,5);
 const body=make(new T.OctahedronGeometry(1),0xffffff,edges.length,4);
 const border=make(new T.OctahedronGeometry(1),0x3a2058,edges.length,3);
 const m=new T.Matrix4(),v=new T.Vector3(),a=v.clone(),b=v.clone(),y=new T.Vector3(0,1,0),q=new T.Quaternion(),size=v.clone();
 edges.forEach((bone,i)=>body.setColorAt(i,new T.Color(/(left|\.l$|L$)/.test(bone.name)?0x71f7eb:/right|\.r$|R$/.test(bone.name)?0xff93c1:0xffda77)));
 function update(){
  bones.forEach((bone,i)=>{
   v.setFromMatrixPosition(bone.matrixWorld);m.makeTranslation(v.x,v.y,v.z);
   balls.setMatrixAt(i,m);outline.setMatrixAt(i,m);
  });
  edges.forEach((bone,i)=>{
   a.setFromMatrixPosition(bone.parent.matrixWorld);b.setFromMatrixPosition(bone.matrixWorld);
   v.subVectors(b,a);const length=v.length(),r=Math.min(.025,.009+.054*length);
   q.setFromUnitVectors(y,v.normalize());v.copy(a).lerp(b,.5);
   body.setMatrixAt(i,m.compose(v,q,size.set(r,.5*length,r)));
   border.setMatrixAt(i,m.compose(v,q,size.addScalar(.005)));
  });
  for(const x of group.children)x.instanceMatrix.needsUpdate=true;
 }
 group.visible=false;return {group,update};
}
const $=s=>document.querySelector(s);
export function studio(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.005;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(21,1,.1,45);
 scene.environment=softboxes();scene.environmentIntensity=.54;
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const fill=new T.HemisphereLight(0xfff6f4,0xffd1e9,.86);scene.add(fill);
 for(const [x,y,z,c,p] of [[-3,5,4,0xffeedc,2.02],[4,2,3,0xdfeeff,.88],[1,3,-4,0xffdfef,2.65]]){
  const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);
  if(x===-3){
   l.castShadow=true;l.shadow.mapSize.set(768,768);
   Object.assign(l.shadow.camera,{top:1.8,bottom:-1.8,left:-1.8,right:1.8,near:.4,far:12});
   l.shadow.camera.updateProjectionMatrix();l.shadow.normalBias=.009;l.shadow.bias=-.00021;
  }
 }
 const prefersStill=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let root,clip,reel,animal,h,sizeX,zoom,yaw,pitch,stamp,frame=0,turn=false,speed=1,parts=[],playing=true,active=false,visible=true;
 const part=$('#scrub'),motion=$('#playback');
 const press=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
 function play(on){
  playing=on;motion.setAttribute('aria-label',on?'Pause animation':'Play animation');
  motion.querySelector('use').setAttribute('href',on?'#stop':'#play');schedule();
 }
 function change(name,on=true){
  if(!reel)return;
  reel.stopAllAction();clip=reel.clipAction(name);clip.reset().play();reel.update(0);
  $('#clips').value=name;part.value=0;stamp=null;play(on);
 }
 $('#clips').onchange=e=>change(e.target.value);
 motion.onclick=()=>play(!playing);
 part.oninput=()=>{
  if(!clip)return;play(false);
  clip.time=Number(part.value)/1000*(clip.getClip().duration-1e-6);
  reel.update(0);schedule();
 };
 $('#bones').onclick=()=>{
  const yes=!parts[0]?.group.visible;
  parts.forEach(p=>p.group.visible=yes);press('#bones',yes);schedule();
 };
 $('#speed').onclick=()=>{speed=speed===1?.5:1;$('#speed').textContent=speed===1?'1×':'½×';press('#speed',speed<1);};
 function draw(t){
  frame=0;
  if(!active||!root||!visible||document.hidden||canvas.hidden)return;
  const dt=stamp==null?0:Math.min(.08,(t-stamp)/1000);stamp=t;
  if(turn)yaw+=dt*.242;
  if(playing){
   reel.update(speed*dt);part.value=Math.round(1000*clip.time/clip.getClip().duration);
  }
  const d=(Math.max((h*Math.cos(pitch)+sizeX*Math.abs(Math.sin(pitch)))/.87,sizeX/(camera.aspect*.87))/Math.tan(camera.fov*Math.PI/360)+.27)/zoom;
  camera.position.set(Math.sin(yaw)*Math.cos(pitch)*d,Math.sin(pitch)*d,Math.cos(yaw)*Math.cos(pitch)*d);
  camera.lookAt(0,0,0);root.updateMatrixWorld(true);
  for(const p of parts)if(p.group.visible)p.update();
  renderer.render(scene,camera);
  if(playing||turn)schedule();
 }
 function schedule(){if(!frame&&active)frame=requestAnimationFrame(draw)}
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  renderer.setPixelRatio(Math.min(2.1,devicePixelRatio,Math.sqrt(2400000/(w*h))));
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();schedule();
 }
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(events=>{visible=events.at(-1).isIntersecting;stamp=null;schedule()}).observe(canvas);
 document.addEventListener('visibilitychange',()=>{stamp=null;schedule()});
 function home(){yaw=portrait[animal.key]||0;pitch=.105;zoom=1;turn=false;press('#rotate',false);schedule()}
 function orbit(dx,dy){turn=false;press('#rotate',false);yaw+=dx;pitch=T.MathUtils.clamp(pitch+dy,-1.54,1.54);schedule()}
 function magnify(k){zoom=T.MathUtils.clamp(zoom*k,.6,2.8);schedule()}
 $('#rotate').onclick=()=>{turn=!turn;press('#rotate',turn);stamp=null;schedule()};
 $('#plus').onclick=()=>magnify(1.17);$('#minus').onclick=()=>magnify(1/1.17);$('#reset').onclick=home;
 const touches=new Map(),dist=()=>{
  const [a,b]=touches.values();return Math.hypot(b.x-a.x,b.y-a.y);
 };
 canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  orbit(0,0);
 };
 canvas.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const gap=touches.size===2?dist():0,dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;p.y=e.clientY;
  if(gap>4)magnify(dist()/gap);
  else if(touches.size===1)orbit(-dx*5/canvas.clientWidth,dy*3.1/canvas.clientHeight);
 };
 for(const event of ['lostpointercapture','pointerup','pointercancel'])canvas.addEventListener(event,e=>touches.delete(e.pointerId));
 canvas.onkeydown=e=>{
  const cmds={ArrowLeft:()=>orbit(-.15,0),ArrowRight:()=>orbit(.15,0),ArrowUp:()=>orbit(0,.15),ArrowDown:()=>orbit(0,-.15),'+':()=>magnify(1.15),'=':()=>magnify(1.15),'-':()=>magnify(.87),Home:home,' ':()=>play(!playing)};
  if(Object.hasOwn(cmds,e.key)){e.preventDefault();e.stopPropagation();cmds[e.key]()}
 };
 function free(){
  active=false;
  if(root){reel.stopAllAction();reel.uncacheRoot(reel.getRoot());scene.remove(root);dispose(root);root=null;animal=null;}
  for(const p of parts){scene.remove(p.group);dispose(p.group);p.group.children.forEach(m=>m.dispose())}
  parts=[];clip=null;reel=null;
 }
 function show(){active=true;stamp=null;resize()}
 async function load(item,signal){
  if(animal===item)return;
  free();
  const [bytes,branch]=await Promise.all([fetch(item.model,{signal}).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),prop(item.key,signal).catch(()=>null)]);
  if(signal.aborted)return;
  const gltf=await loader.parseAsync(bytes,'');
  if(signal.aborted){dispose(gltf.scene);if(branch)dispose(branch);return}
  root=new T.Group();const character=gltf.scene;
  const box=new T.Box3().setFromObject(character,true),sz=box.getSize(new T.Vector3());
  const center=box.getCenter(new T.Vector3()),scale=2/Math.max(sz.x,sz.y,sz.z);
  if(branch){root.add(branch);center.y-=.075/scale}
  root.add(character);root.scale.setScalar(scale);
  root.position.copy(center).multiplyScalar(-scale);root.updateMatrixWorld(true);
  h=sz.y*scale*.5+(branch?.093:0);sizeX=0;
  const vec=new T.Vector3();
  character.traverse(o=>{
   if(!o.isMesh)return;
   o.frustumCulled=false;o.castShadow=o.receiveShadow=true;
   const pos=o.geometry.attributes.position;
   for(let i=0;i<pos.count;i++){
    o.getVertexPosition(i,vec).applyMatrix4(o.matrixWorld);
    sizeX=Math.max(sizeX,Math.hypot(vec.x,vec.z));
   }
   if(o.isSkinnedMesh)parts.push(skeletonView(o));
  });
  if(!parts.length||!gltf.animations.length)throw new Error('Missing armature');
  scene.add(root,...parts.map(p=>p.group));
  animal=item;stamp=null;reel=new T.AnimationMixer(character);
  character.animations=gltf.animations;
  $('#clips').replaceChildren(...gltf.animations.map(a=>new Option(a.name.replace(/([a-z])([A-Z])/g,'$1 $2'),a.name)));
  press('#bones',false);home();change(item.actions[1]||item.actions[0],!prefersStill);
 }
 return {load,show,free,suspend:()=>{active=false}};
}
