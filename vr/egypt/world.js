import {soundStage} from './voices/stage.js?v=25'
import {relics,sculptures} from './relics.js?v=14'
import {atTable} from './gallery.js?v=25'
import {artisan} from './workshop.js?v=14'
import {prepareModels,modelCopy,exhibit,studyModel,compact,surfaceURL} from './models.js?v=14'
import {natureViews} from './arbor.js?v=14'
import {buildChamber,chamberViews} from './chamber.js?v=14'
import {pyramidViews,segment,steps,tiltOnPath,pyramidFloor,endPassage,buildPyramid} from './pyramid.js?v=25'
import {bakery} from './bakery.js?v=25'
import {masonry} from './masonry.js?v=14'
import {orchard} from './orchard.js?v=25'
import {palace,palaceFloor} from './palace.js?v=25'
import {createNavigation} from './xr-navigation.js?v=25'
import {objects} from './treasures.js?v=16'
import {houseSkin,sunMap,vesselSurface,hollowShade,tableLinen} from './surfaces.js?v=16'
import {homes,courtyard,foldedCloth} from './street.js?v=16'
import {pottersWheel,homePot} from './potter.js?v=20'
import {HDRLoader} from './HDRLoader.js'
import {collect,found,medallion} from './seal.js?v=14'
import {riverSurface} from './current.js?v=16'
import {buildNile,ship} from './nile.js?v=25'
import {buildVoyage,duration} from './voyage.js?v=25'
import {pigments} from './paint.js?v=14'
import {courtPeople} from './attendants.js?v=25'
import {carve} from './sphinx.js?v=14'
import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
let masonryBatches=[],scenery=[],courtMotion,courtTime=0,lastShadow=0
import {necklace,pendant,souvenirs} from './jewels.js?v=14'
import {createHandling,stock} from './handling.js?v=25'
import {biography,jobRing} from './roles.js?v=14'
let hologram=null,selectedActor=null
const who=id=>document.getElementById('who'+id)
export function closeRole(){
 if(!selectedActor)return
 selectedActor=null; soundStage.focus(null)
 if(hologram)hologram.removeFromParent()
 document.getElementById('hologram').hidden=true
 window.dispatchEvent(new Event('egypt-role-closed'))
 if(inVR())xrMenu?.closeStudy()
 dirty=true
}
function profile(actor){
 closeRole();navigator3D?.cancel();walk=0;keys.clear()
 const entry=biography(actor),{title,body,met,source,key}=entry
 const action=stop===8&&key==='potter'?'make-pot':key==='jeweler'?'necklace':stop===9&&key==='baker'?'make-bread':(key==='menkaure'||key==='envoy')?'royal-gift':null
 entry.label=action==='make-pot'?'Make a pot':action==='necklace'?'Make beads':action==='make-bread'?'Bake bread':action?'Royal gift':''
 const play=!action?null:()=>window.dispatchEvent(new Event(action))
 selectedActor=actor
 const phrase=soundStage.focus(actor)
 if(phrase){
  entry.phrase=phrase
  who('Phrase').querySelector('small').textContent='Hear Egyptian'
  who('Words').textContent=phrase.reading
  who('Meaning').textContent=phrase.meaning
 }
 who('Phrase').hidden=!phrase
 hologram??=jobRing(T);actor.add(hologram)
 dirty=true
 if(inVR()){xrMenu?.profile(entry,closeRole,play,()=>window.dispatchEvent(new Event('egypt-hear')));return}
 const el=document.getElementById('hologram')
 who('Name').textContent=title;who('Story').textContent=body
 who('Source').textContent=source
 who('Close').onclick=closeRole
 who('Play').hidden=!action
 who('Play').textContent=action==='necklace'?'Make necklace':entry.label
 who('Play').onclick=()=>{closeRole();play?.()}
 who('Object').onclick=()=>{closeRole();window.dispatchEvent(new CustomEvent('museum-object',{detail:met}))}
 const screen=actor.getWorldPosition(new T.Vector3()).project(cam)
 el.classList.toggle('left',screen.x>.035)
 el.hidden=false
 window.dispatchEvent(new Event('egypt-role-opened'))
}
import {trackedInput,reportXRInputError} from './tracked.js?v=26'
let hands=null,makingLot=false,tracking=null
import {footsteps} from './footpaths.js?v=14'
import {soundEffect,musician,gardenMusic} from './music.js?v=14'
let navigator3D=null,hoveringAt=0,walked=0
import {charactersOn,reduced,clocks} from './motion.js?v=14'
const timer=clocks()
let actorTime=0
window.addEventListener('egyptmotion',()=>{timer.reset();dirty=true})
let exitZone,renderer,scene,cam,rig,mode,advance,inspect,walk=0,yaw=0,pitch=0,drag,then=0,dirty=true,seed=1,blocked=[],limits,items=[],floorY=()=>0,portal,xrMenu
const controllers=[],hoverRay=new T.Raycaster()
const PI=Math.PI,rand=()=>((seed=seed*16807%2147483647)/2147483647),cache={},images=new T.ImageLoader(),keys=new Set(),ray=new T.Raycaster()
const maps=['white_plaster_rough_01','large_sandstone_blocks','rough_wood','sand_01','clay_plaster','monastery_stone_floor','granite_wall','rough_linen']
// The light probe is shared across visits. Only shiny surfaces need strong reflections.
let probe
function reflections(room){
 probe??=new HDRLoader().loadAsync('studio.hdr').then(t=>{
  t.mapping=T.EquirectangularReflectionMapping
  return t
 }).catch(()=>null)
 probe.then(t=>{if(scene===room&&t){room.environment=t;room.environmentIntensity=stop===8?.29:.38;dirty=true}})
}
const treasures=objects({shape,box,ring,oval,rod,ao,pick,lot})
const styles={
 adobe:[-1,0xffffff,3.14],quay:[-1,0xf5e5d1,3.24],worktop:[-1,0xd8d8d7,.994],
 ashlar:[-1,0xffe3be,3.2],bark:[-1,0xc6ac92],
 flax:[7,0xffddb2],oat:[7,0xffe2c0,.48],midnight:[7,0x263e56,.38],honey:[-1,0xe8bf91],
 glaze:[-1,0x01818c],lapis:[-1,0x18387a],carnelian:[-1,0xcd461c],
 electrum:[-1,0xffba49],bronze:[-1,0xe58c5e],bright:[-1,0xffc18c],
 reed:[0,0xd99843],straw:[0,0xffcf87],
 madder:[-1,0xffffff],indigo:[-1,0xffffff],loaf:[-1,0xfffafa],
 bloom:[-1,0xffffff],marsh:[-1,0xffffff],stars:[-1,0xffffff],
 plaster:[0,0xffe6bf,2],red:[0,0xb34420,2],rock:[1,0xffe4b9,4],stone:[0,0xffdeae,1.7],wood:[2,0x995c39,1.6],cedar:[2,0xf4bf7b,1.8],sand:[3,0xffecca,4],clay:[4,0xff9858,1.2],floor:[5,0xffecd7,3],granite:[6,0xffb294,4],black:[0,0x362d28],blue:[0,0x198b9c],linen:[7,0xfff4e7,.65],gold:[-1,0xffbd55],kelp:[0,0x536b2c],leaf:[0,0x95a443],date:[4,0x773019],syrup:[4,0x511e12],reedmat:[-1,0xf5e4bd,.92],berry:[4,0x913915],sky:[-1,0xa8eeff],fire:[-1,0xffd46b]}
const arriving=new WeakMap()
let preparingMaps=false
function texture(url,srgb=true){
 const key=url+'-'+srgb
 if(cache[key])return cache[key]
 const surface=cache[key]=new T.Texture()
 surface.wrapS=surface.wrapT=T.RepeatWrapping
 surface.anisotropy=4
 if(srgb)surface.colorSpace=T.SRGBColorSpace
 // A one-pixel swatch is only needed if the request stalls or fails.
 // Late arrivals keep the same material reference. Release the GPU storage
 // for the little swatch before uploading the full-sized replacement.
 const src=surfaceURL(url)
 const apply=image=>{
  if(cache[key]!==surface)return
  if(surface.image)surface.dispose()
  surface.image=image
  surface.needsUpdate=true
  dirty=true
 }
 const swatch=()=>{
  if(cache[key]!==surface||surface.image)return
  const pixel=document.createElement('canvas')
  pixel.width=pixel.height=1
  const brush=pixel.getContext('2d')
  const normal=/(?:-n|-nor_gl|_nor_gl)(?:-s)?\./.test(src)
  brush.fillStyle=normal?'#8080ff':/leaves\./.test(src)?'transparent':
   /\/lane(?:-s)?\./.test(src)?'#5ca545':/sky\.|clouds\./.test(src)?'#c4d9ee':
   srgb?'#e3d3bb':'#ffffff'
  brush.fillRect(0,0,1,1)
  apply(pixel)
 }
 let finish
 const ready=new Promise(resolve=>{finish=resolve})
 arriving.set(surface,{ready,swatch})
 const done=image=>{
  if(image)apply(image)
  else swatch()
  arriving.delete(surface)
  finish()
 }
 images.load(src,done,undefined,()=>{
  setTimeout(()=>{
   if(cache[key]===surface)images.load(src,done,undefined,()=>done())
   else done()
  },430)
 })
 return surface
}
// On first entry WebKit can present an untextured frame while the models
// are already visible. Keep the transition up for the current stop only.
// A slow connection never blocks the headset loop or holds up navigation
// indefinitely. Remaining maps replace their swatches as they arrive.
async function prepareSurfaces(){
 const maps=Object.values(cache).map(t=>arriving.get(t)).filter(Boolean)
 if(!maps.length)return
 if(inVR()){
  for(const m of maps)m.swatch()
  return
 }
 preparingMaps=true
 const label=document.createElement('div'),bar=document.createElement('progress')
 label.className='preparing'
 label.setAttribute('role','status')
 bar.max=maps.length;bar.value=0
 bar.setAttribute('aria-label','Scene details')
 label.append('Adding the details…',bar)
 document.getElementById('veil').append(label)
 let timeout
 try{
  const complete=Promise.all(maps.map(m=>m.ready.then(()=>{bar.value++})))
  await Promise.race([complete,new Promise(resolve=>{timeout=setTimeout(resolve,1700)})])
  for(const m of maps)m.swatch()
 }finally{
  clearTimeout(timeout)
  label.remove()
  preparingMaps=false
  dirty=true
 }
}
// Drop texture references from earlier stops, retaining shared materials and
// maps used in the new scene. A previous market or boat must not grow the
// GPU budget for the royal court.
function pruneMaterials(){
 const current=new Set(),keep=new Set()
 scene.traverse(o=>{
  const mat=o.material
  if(!mat||current.has(mat))return
  current.add(mat)
  for(const v of Object.values(mat))if(v?.isTexture)keep.add(v)
  if(mat.uniforms)for(const u of Object.values(mat.uniforms))if(u.value?.isTexture)keep.add(u.value)
 })
 for(const [key,resource] of Object.entries(cache)){
  if(resource.isTexture&&!keep.has(resource)){
   resource.dispose();delete cache[key]
  }else if(resource.isMaterial&&!current.has(resource)){
   if(resource.map&&!keep.has(resource.map))resource.map.dispose()
   resource.dispose();delete cache[key]
  }
 }
}
function woven(k){
 const cv=document.createElement('canvas');cv.width=cv.height=512
 const ctx=cv.getContext('2d')
 let n=148
 const rnd=()=>((n=n*16807%2147483647)/2147483647)
 const bar=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const color=k==='madder'?'#a44a31':'#205c63'
 bar(0,0,512,512,k==='loaf'?'#eeaf62':'#efd29d')
 if(k==='loaf'){
  for(let i=0;i<680;i++){
   const x=rnd()*512,y=rnd()*512,r=rnd()**5*29+4
   const gr=ctx.createRadialGradient(x,y,0,x,y,r)
   gr.addColorStop(0,i%3?'#702700b8':'#fffacfb9');gr.addColorStop(1,'#cf944400')
   bar(x-r,y-r,2*r,2*r,gr)
  }
 }else{
  for(let x=0;x<512;x+=256){
   bar(x,0,146,512,color)
   for(let d of [12,126])bar(x+d,0,6,512,'#ffdb8f')
   for(let d of [158,242])bar(x+d,0,4,512,color)
  }
  // Softer warp threads, bleached folds and narrow bands of twill.
  for(let j=0;j<512;j++){
   if(j%7===1)bar(j,0,1,512,'#f4d9aa43')
   if(j%8===5)bar(0,j,512,1,'#39190733')
   for(const x of [28,103,284,359]){
    const u=Math.abs(j%22-11)
    bar(x+u,j,3,1,'#f9d592aa')
   }
   bar(0,j,512,1,'rgba(54,19,2,'+rnd()*.27+')')
   bar(j,0,1,512,'rgba(255,243,203,'+rnd()*.24+')')
  }
  for(let i=0;i<200;i++){
   const x=rnd()*512,y=rnd()*512,r=rnd()**2*77+5
   const gr=ctx.createRadialGradient(x,y,0,x,y,r)
   gr.addColorStop(0,i%3?'#fff1cf17':'#4a241726');gr.addColorStop(1,'#f1e5c700')
   bar(x-r,y-r,r*2,r*2,gr)
  }
 }
 for(let j=0;j<9000;j++)bar(rnd()*512,rnd()*512,1+rnd()*2,1+rnd()*3,j%2?'#663e214d':'#ffffed57')
 const m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return m
}

function mat(k){
 if(cache[k])return cache[k]
 if(k==='adobe')return cache[k]=houseSkin(texture)
 let [id,col]=styles[k],src=maps[id]
 let m=new T.MeshStandardMaterial({color:col,roughness:k==='gold'?.275:.87,metalness:k==='gold'?.68:0,vertexColors:true})
 if(['madder','indigo','loaf'].includes(k)){
  m.map=woven(k)
  if(k==='loaf'){m.bumpMap=m.map;m.bumpScale=.012}
  else{
   m.normalMap=texture('rough_linen_nor_gl.jpg',false)
   m.normalScale.setScalar(.39);m.roughness=.946
  }
 }
 if(['bloom','marsh','stars'].includes(k)){
  m.map=pigments(k);m.normalMap=texture('white_plaster_rough_01_nor_gl.jpg',false);m.normalScale.setScalar(.24)
 }
 if(src){m.map=texture(src+'_diff.jpg');m.normalMap=texture(src+'_nor_gl.jpg',false);m.normalScale.setScalar(['granite','rock','floor'].includes(k)?.68:.35)}
 if(k==='flax')tableLinen(m)
 if(k==='ashlar'){
  m.map=texture('ashlar-Diffuse.webp');m.roughnessMap=texture('ashlar-Rough.webp',false)
  m.normalMap=texture('ashlar-nor_gl.webp',false);m.normalScale.setScalar(.63)
 }
 if(k==='quay'||k==='worktop'){
  const map=k==='quay'?'deck':'worktop'
  m.map=sunMap(texture,map);m.normalMap=sunMap(texture,map+'-n',false)
  m.normalScale.setScalar(k==='quay'?.47:.54);m.roughness=k==='quay'?.747:.665
 }
 if(k==='reedmat'){m.map=texture('estate/rush.webp');m.bumpMap=m.map;m.bumpScale=.008}
 if(['date','syrup'].includes(k)){m.normalScale.setScalar(.48);m.roughness=.37}
 if(k==='bark'){m.map=texture('bark.webp');m.bumpMap=m.map;m.bumpScale=.043}
 if(['electrum','bronze','bright'].includes(k)){
  m.metalness=.88;m.roughness=k==='bright'?.112:k==='bronze'?.285:.198
  m.envMapIntensity=1.28
 }
 if(['honey','glaze','lapis','carnelian','electrum','bronze','bright'].includes(k))vesselSurface(m,k,texture)
 if(k==='fire'||k==='sky')m.emissive.set(col).multiplyScalar(2)
 return cache[k]=m
}
let batch={}
function shape(g,k,x,y,z,rx=0,ry=0,rz=0,box=false){
 const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,c=[],scale=styles[k][2]||1.5,shade=.89+rand()*.17,off=rand(),off2=rand()
 for(let i=0;i<p.count;i++){
 const a=p.getX(i),b=p.getY(i),d=p.getZ(i)
 if(box)u.setXY(i,(Math.abs(n.getX(i))>.5?d:a)/scale+off,(Math.abs(n.getY(i))>.5?d:b)/scale+off2)
 let v=shade*(y+b<.07&&Math.abs(n.getY(i))<.5?.57:1)
 if(stop===12&&k==='sand')v*=.41+.59*T.MathUtils.smoothstep(y+b,-.04,.54)
 c.push(v,v,v)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 if(g.type==='LatheGeometry'||g.userData.hollow)hollowShade(g)
 g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
 ;(batch[k]??=[]).push(g)
}
function box(k,x,y,z,w,h,d,ry=0,rx=0,rz=0){shape(new T.BoxGeometry(w,h,d),k,x,y,z,rx,ry,rz,true)}
function oval(k,x,y,z,a,b,c,ry=0,rz=0){shape(new T.SphereGeometry(1,a<.075?10:18,a<.075?7:12).scale(a,b,c),k,x,y,z,0,ry,rz)}
function rod(k,x,y,z,r,h,t=r){shape(new T.CylinderGeometry(t,r,h,r<.1?12:24),k,x,y,z)}
function ring(k,x,y,z,r,b,vertical=false){shape(new T.TorusGeometry(r,b,r<.4?6:8,r<.4?28:48),k,x,y,z,vertical?0:PI/2)}
function block(x,z,w,d){blocked.push([x-w/2-.21,x+w/2+.21,z-d/2-.21,z+d/2+.21])}
const floors=[]
function ao(x,y,z,w,d,offset=.006){
 if(!cache.ao){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=128
 let ctx=canvas.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
 gr.addColorStop(0,'#100803e8');gr.addColorStop(.3,'#130905ae');gr.addColorStop(.66,'#190c083e');gr.addColorStop(1,'#23090000')
 ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
 const shadow=new T.CanvasTexture(canvas)
 shadow.colorSpace=T.SRGBColorSpace
 cache.ao=new T.MeshBasicMaterial({map:shadow,transparent:true,toneMapped:false,depthWrite:false,opacity:.76})
 }
 floors.push(new T.PlaneGeometry(w,d).rotateX(-PI/2).translate(x,y+offset,z))
}
function shade(x,y,z,w,d){
 ao(x,y,z,w,d)
 return new T.Mesh(floors.pop(),cache.ao)
}
// Separate an object's submeshes from the architectural batches at build
// time. Its floor shadow stays on the shelf and fades out while held.
function lot(build,options){
 if(makingLot||![3,5,6,8].includes(stop))return build()
 const parent=batch,start=scene.children.length,first=items.length,shadows=floors.length
 batch={};makingLot=true
 let result,parts
 try{result=build()}finally{makingLot=false;parts=batch;batch=parent}
 const hits=items.slice(first)
 if(!hits.length){
  for(const [k,value] of Object.entries(parts))(parent[k]??=[]).push(...value)
  return result
 }
 const nodes=scene.children.slice(start).filter(n=>!hits.includes(n))
 for(const [k,bits] of Object.entries(parts)){
  const piece=new T.Mesh(mergeGeometries(bits),mat(k))
  piece.castShadow=piece.receiveShadow=true
  nodes.push(piece)
 }
 if(nodes.length===0)return result
 const goods=nodes.length===1?nodes[0]:new T.Group()
 if(nodes.length!==1)goods.add(...nodes)
 const hit=hits[0]
 if(!goods.parent){
  // Baked positions are in room coordinates. Recenter to retain precision
  // when these shapes are removed from the table and rotated in the hand.
  const center=new T.Box3().setFromObject(goods).getCenter(new T.Vector3())
  if(goods.isMesh)goods.geometry.translate(-center.x,-center.y,-center.z)
  else for(const child of goods.children)child.position.sub(center)
  goods.position.copy(center);goods.name=hit.userData.title;scene.add(goods)
 }
 const planes=floors.splice(shadows)
 const shadow=planes.length?new T.Mesh(mergeGeometries(planes),cache.ao):null
 if(shadow)scene.add(shadow)
 stock(hit,goods,shadow,stop===8?{...options,market:true}:options)
 return result
}
function bake(){
 for(let [k,list] of Object.entries(batch)){
 let mesh=new T.Mesh(mergeGeometries(list),mat(k));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 if(floors.length)scene.add(new T.Mesh(mergeGeometries(floors),cache.ao))
 batch={};floors.length=0
}
function pick(x,y,z,w,h,d,title,desc,fn){
 const obj=new T.Mesh(new T.BoxGeometry(w,h,d),cache.hit??=new T.MeshBasicMaterial({visible:false}))
 obj.position.set(x,y,z);obj.userData={title,desc,fn};scene.add(obj);items.push(obj);return obj
}
function light(x,y,z,p,d=10,col=0xffb963){let l=new T.PointLight(col,p,d);l.position.set(x,y,z);scene.add(l)}
function sunny(){
 const market=stop===8
 scene.background=new T.Color(0xa6cbe0);scene.fog=new T.FogExp2(0xf2dfc3,market?.016:.012)
 const l=new T.DirectionalLight(0xffe4bf,market?5.32:4.3)
 l.position.set(market?6.3:4.65,market?23:21,market?3.7:-1.4);l.target.position.set(0,0,market?-11.8:-5.1);scene.add(l,l.target)
 const u=market?12:13,v=market?16:12
 l.castShadow=true;Object.assign(l.shadow.camera,{left:-u,right:u,bottom:-v,top:v,near:.15,far:68})
 // Changing an orthographic frustum does not update the projection matrix.
 // Refresh it so shadows actually reach the first stall and the last jar.
 l.shadow.camera.updateProjectionMatrix()
 l.shadow.mapSize.setScalar(compact?1536:2048);l.shadow.bias=-.00013;l.shadow.normalBias=.013;l.shadow.radius=2
 const bounce=new T.DirectionalLight(0xffdeb7,market?.32:.83);bounce.position.set(-5,4,6);scene.add(bounce)
 scene.add(new T.HemisphereLight(market?0xd3e6ff:0xfff9ec,0xffbd81,market?1.21:1.63))
}
// The two large jars by the river have a rounded rim and a pair of
// pierced grips. The stone bands follow the height of the carved piece.
function gateJar(r,h,sign){
 const profile=[[0,0],[.48,0],[.54,.009],[.57,.027],[.55,.05],[.60,.08],
  [.74,.164],[.852,.248],[.918,.321],[.98,.43],[1,.513],[.992,.573],
  [.968,.631],[.918,.687],[.844,.733],[.753,.776],[.639,.816],
  [.568,.842],[.521,.868],[.507,.902],[.516,.927],[.545,.939],
  [.621,.945],[.652,.957],[.657,.975],[.642,.989],[.61,.997],[.51,1],
  [.47,.994],[.445,.982],[.436,.951],[.42,.9],[.427,.856],[.516,.815],
  [.714,.732],[.823,.67],[.886,.576],[.894,.481],[.835,.342],[.674,.205],[.432,.095],[0,.082]]
 const pieces=[new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a*r,b*h)),68)]
 for(const side of [-1,1]){
  const loop=[[.601,.806],[.847,.825],[1.065,.81],[1.199,.765],[1.22,.708],[1.16,.657],[.952,.61]]
  const path=loop.map(([u,v])=>new T.Vector3(.48*side*r*u,h*v,.877*side*sign*r*u))
  pieces.push(new T.TubeGeometry(new T.CatmullRomCurve3(path),20,.034*h,12))
 }
 const g=mergeGeometries(pieces),p=g.attributes.position,uv=g.attributes.uv
 g.userData.hollow=true
 for(let i=0;i<p.count;i++){
  const a=Math.atan2(p.getX(i),p.getZ(i))/(2*PI)
  uv.setXY(i,a<0?1+a:a,.015+.97*p.getY(i)/h)
 }
 return g
}
function pot(x,y,z,h,type=0){
 if(stop===8&&!makingLot)return lot(()=>pot(x,y,z,h,type))
 const k=['clay','honey','glaze','red','cedar','electrum'][type],r=h*(type===4?.67:.34)
 const pts=type===4?[[0,0],[.74,0],[1,.93],[1,1],[.91,1],[.71,.08],[0,.08]]:[[0,0],[.46,0],[.63,.06],[.89,.27],[1,.51],[.98,.64],[.87,.73],[.52,.85],[.48,.93],[.61,.95],[.61,1],[.44,1],[.39,.84],[.8,.68],[.88,.49],[.42,.09],[0,.09]]
 const large=stop===8&&type===1&&h>1
 const vessel=large?gateJar(r,h,Math.sign(x)):new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a*r,b*h)),32)
 shape(vessel,k,x,y,z)
 if(type===4){
  for(let i=0;i<14;i++)rod(i%4?'reed':'straw',x,y+h*(.033+i*.072),z,r*(.781+i*.019),h*.056)
  for(let i=0;i<32;i++){
   const a=i*PI/16
   box('straw',x+Math.sin(a)*r*.893,y+h*.5,z+Math.cos(a)*r*.893,h*.018,h*1.01,h*.022,a,.169)
  }
  ring('straw',x,y+h,z,r,h*.036)
 }
 else{
 if(!large)ring(k,x,y+h*.99,z,r*.092+r*.49,h*.026)
 if(type!==1)for(let i of [.52,.57,.62])ring(i===.57?'black':type?'gold':'linen',x,y+h*i,z,r*(i===.62?.983:1),h*.014)
 if(!large)rod('black',x,y+h*.82,z,r*.49,.01)
 }
 ao(x,y,z,3.65*r,3.65*r)
 if(!y)block(x,z,r*1.45,r*1.45)
 pick(x,y+h/2,z,r*2,h,r*2,['Storage jar','Calcite jar','Blue vessel','Red ware','Reed basket','Gilded cup'][type],['Clay from the Nile valley could be shaped and fired into storage vessels. Some jars were closed with mud seals.','Polished calcite lets a little light through its walls. Craftspeople shaped these jars with stone tools.','Blue-green Egyptian faience gets its shining surface from a glaze. This imagined vessel borrows that color.','Iron-rich clay can turn a warm red during firing. Potters also used fine clay coatings called slips.','Reeds and grasses could be coiled and bound to make light containers for carrying food.','Gold could be hammered into thin sheets to cover a wooden object.'][type])
}
function table(x,z,w=1.9){
 box(stop===8?'worktop':'wood',x,.8,z,w,.1,.85);for(let a of [-1,1])for(let b of [-1,1])box('wood',x+a*(w/2-.1),.38,z+b*.32,.085,.77,.085)
 block(x,z,w,.85);ao(x,0,z,w*1.7,1.75)
}
function food(x,y,z,dates){
 if(stop===8&&!makingLot)return lot(()=>food(x,y,z,dates))
 if(stop===8){
  const item=dates?(z<-12?'figs':'fruit'):'bread'
  const o=exhibit(scene,item,x,y,z,item==='bread'?.354:item==='figs'?.561:.336,x>0?-.27:.51)
  if(o){
   const [w,h,d]=o.extent.map(r=>r*o.scale.x)
   if(!y)block(x,z,w,d)
   ao(x,y,z,w*1.78,d*1.82)
   pick(x,y+h/2,z,w,h+.11,d,dates?'Fruit basket':'Bread basket',dates?'Gardeners grew figs and grapes. Both could be dried to keep for later.':'Bread made from emmer wheat was a staple at Giza. Grinding the grain into flour was hard work.')
   return
  }
 }
 pot(x,y,z,.47,4)
 for(let i=0;i<(dates?64:15);i++){
 let a=rand()*6.28,b=Math.sqrt(rand())*.255
 oval(dates?'berry':'loaf',x+Math.sin(a)*b,y+.43+(.26-b)*.55+rand()*.055,z+Math.cos(a)*b,dates?.038:.11,dates?.036:.05,dates?.058:.115,a,a*.115)
 }
 pick(x,y+.48,z,.62,.25,.62,dates?'Dates':'Bread basket',dates?'Dates could be eaten fresh or dried and stored. Their sweetness made them useful in baking.':'Bread made from emmer wheat was a staple at Giza. Grinding the grain into flour was hard work.')
}
function chest(x,z){
 if(stop===8&&!makingLot)return lot(()=>chest(x,z))
 if(stop===8){
  const o=exhibit(scene,'coffer',x,0,z,.826,x>0?-.71:.68)
  if(o){
   block(x,z,1.28,1.26);ao(x,0,z,1.84,1.62)
   pick(x,.418,z,1.11,.86,1.05,'Painted chest','The painted patterns give the wood a colorful skin. Palace workers could store textiles and fine objects in decorated chests.')
   return
  }
 }
 box('wood',x,.34,z,1.14,.66,.69);box('red',x,.71,z,1.2,.09,.74)
 for(let a of [-.46,0,.46]){box('gold',x+a,.37,z+.35,.052,.7,.022);box('gold',x+a,.76,z,.052,.014,.72)}
 for(let i=0;i<9;i++)box(i%2?'blue':'gold',x-.4+i*.1,.51,z+.35,.085,.07,.025)
 block(x,z,1.15,.73);ao(x,0,z,1.8,1.35);pick(x,.36,z,1.2,.8,.8,'Painted chest','Wood was valuable. Joinery, paint and gilding transformed a simple storage box into a royal possession.')
}
function scribe(x,z){
 table(x,z,2.4);box('linen',x-.18,.86,z,.85,.01,.48)
 for(let a of [-.6,.24])box('stone',x+a,.9,z,.08,.09,.5)
 box('cedar',x+.61,.89,z,.24,.055,.56);rod('black',x+.61,.92,z-.14,.07,.022);rod('red',x+.61,.92,z+.06,.07,.022)
 for(let i=0;i<4;i++)box('wood',x+.82+i*.046,.89,z,.012,.014,.45,i*.07)
 for(let i=0;i<7;i++)for(let j=0;j<9;j++)box(j?'black':'red',x-.48+j*.072,.87,z-.17+i*.052,.025+rand()*.028,.005,.01)
 pot(x-.94,.85,z,.28,2)
 pick(x+.73,.94,z,.62,.25,.68,'Scribe’s palette','One well holds black ink made with soot. The other holds red ochre for important words and headings.')
 pick(x-.17,.93,z,.93,.2,.52,'Papyrus roll','Thin strips from the stem of the papyrus plant were layered, pressed and dried to form a writing surface.')
}
let sunset,skyTint
function desertSky(){
 skyTint={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(243,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{river:{value:stop===7||stop===12?1:0},dusk:skyTint,skyMap:{value:texture('sky.webp')},wisps:{value:texture(stop===7||stop===12||stop===8?'estate/clouds.webp':'sky.webp')}},
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',
  fragmentShader:`varying vec3 dir; uniform sampler2D skyMap,wisps; uniform float dusk,river;
  void main(){
    vec3 n=normalize(dir);
    float az=atan(n.x,n.z);
    vec2 uv=vec2(az*.159155+.752,asin(clamp(n.y,-1.,1.))*.31831+.5);
    vec3 c=textureLod(skyMap,uv,0.5).rgb;
    c=mix(vec3(1.,.68,.39),c*vec3(.85,1.11,1.23),smoothstep(-.06,.41,n.y));
    c+=vec3(1.,.59,.26)*pow(max(0.,dot(n,normalize(vec3(-.92,.42,.58)))),18.)*.34;
    if(river>.5){
     float sun=max(0.,dot(n,normalize(vec3(-.196,.234,-1.))));
     vec3 veil=textureLod(wisps,uv+vec2(.19,-.012),.48).rgb;
     c=mix(vec3(.94,.625,.327),c*vec3(.79,.946,1.16),smoothstep(-.051,.296,n.y));
     c=mix(c,veil*vec3(1.06,1.1,1.19),.48*smoothstep(.016,.291,n.y));
     c+=vec3(1.,.62,.24)*(.32*pow(sun,11.)+1.05*pow(sun,119.)+3.*pow(sun,1280.));
     c+=vec3(1.,1.,.82)*smoothstep(.99958,.99968,sun);
    }else if(dusk<.5){
     c=mix(c,textureLod(wisps,uv,.3).rgb,.28*smoothstep(.18,.52,n.y));
    }
    if(dusk>.5){
     float y=max(0.,n.y);
     float sun=max(0.,dot(n,normalize(vec3(-.587,.349,-.8))));
     vec3 evening=mix(vec3(1.,.299,.087),vec3(.145,.106,.235),smoothstep(0.,.32,y));
     evening=mix(evening,vec3(.014,.025,.084),smoothstep(.23,.7,y));
     evening+=vec3(1.,.42,.089)*(pow(sun,19.)*.62+pow(sun,350.)*2.3);
     evening+=vec3(1.,.87,.68)*smoothstep(.9996,.99972,sun);
     vec2 p=floor(uv*vec2(1620.,810.));
     float v=fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);
     float r=length(fract(uv*vec2(1620.,810.))-.5);
     evening+=vec3(smoothstep(.998,1.,v)*(1.-smoothstep(.03,.38,r))*smoothstep(.26,.65,y));
     c=evening*(.87+c*.23);
    }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
}
function limestone(){
 if(cache.lion)return cache.lion
 const m=new T.MeshStandardMaterial({color:0xfff4de,map:texture('limestone.jpg'),vertexColors:true,bumpMap:texture('limestone.jpg'),bumpScale:.094,roughness:.92,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   if(p.y>0.0){
     #include <normal_fragment_maps>
   }
  `)
  shader.uniforms.strata={value:texture('blocks.webp')}
  shader.vertexShader='varying vec3 localRock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localRock=(modelMatrix*vec4(position,1.0)).xyz;')
  shader.fragmentShader='varying vec3 localRock; uniform sampler2D strata;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 p=localRock;
   vec2 uv=vec2(p.x*.68+p.z*.81,p.y+.036*sin(p.x*2.)+.028*sin(p.z*2.));
   vec3 large=texture2D(map,uv*.165).rgb;
   vec3 small=texture2D(map,uv*.66).rgb;
   vec3 beds=texture2D(strata,uv*vec2(.11,.22)).rgb;
   float face=smoothstep(9.,14.,p.y);
   vec3 detail=(large+small*.64)*.61;
   detail*=mix(.295+beds*vec3(2.28,3.1,4.1),vec3(.903,.981,1.147),face);
   float cheek=smoothstep(2.46,3.06,abs(p.x))*(1.-smoothstep(.52,1.72,p.z));
   float fold=pow(.5+.5*cos((p.y-.094*abs(p.x)+.087*p.z)*15.63),3.);
   detail*=1.-.466*fold*cheek*smoothstep(10.92,13.,p.y)*(1.-smoothstep(17.2,18.9,p.y));
   float rim=1.-smoothstep(2.01,2.96,abs(p.x));
   detail*=1.-.29*rim*smoothstep(2.71,3.,p.z)*exp(-pow(abs(p.y-17.986)/.084,2.));
   float hood=smoothstep(18.55,19.1,p.y)*(1.-smoothstep(19.91,20.15,p.y));
   detail*=1.-.21*hood*pow(.5+.5*cos(26.*p.x/(p.y-15.501)+.56*p.z),5.);
   float variation=clamp((large.r-.45)*1.2,-.35,.43);
   detail*=1.+variation*(1.11-.834*face);
   diffuseColor.rgb*=detail;`)
 }
 return cache.lion=m
}
const viewpoints=[
 ['Face',10.18,19.84,.519,.145],
 ['Front',0,40,0,.21],
 ['Paws',0,14,0,.79],
 ['Side',50,1,1.36,.065],
 ['Tail',24,-64,2.42,.1],
 ['Temple',7,29,-2.73,.05]
]
let viewIndex=0
export function sphinxView(i){
 if(mode!=='sphinx')return
 navigator3D?.cancel()
 viewIndex=i
 const [,x,z,turn,tilt]=viewpoints[i]
 rig.position.set(x,i===0?11.8:0,z);yaw=turn;pitch=tilt;rig.rotation.y=inVR()?yaw:0
 drag=null;walk=0;keys.clear();lens();dirty=true
}
export function twilight(on){if(mode==='sphinx')sunset(on)}
function gathering(parent,entries,ao,block,pick){
 const crowd=courtPeople(parent,texture,entries,ao,block,pick,false)
 let last=-Infinity
 courtMotion={update(t,pos,renderer,force,cast){
  const xrMarket=stop===8&&renderer.xr.isPresenting
  crowd(cast,pos,xrMarket)
  if(xrMarket)return
  if(stop!==8&&force||cast<last||cast-last>.37){last=cast;renderer.shadowMap.needsUpdate=true}
 }}
}
function plateau(){
 mode='sphinx';limits=[-51,51,-68,58]
 const sun=new T.DirectionalLight(0xffe4bc,4.88)
 sun.position.set(-62,44,39);sun.target.position.set(0,0,-9)
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-54,right:54,bottom:-44,top:44,near:1,far:162})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00018;sun.shadow.normalBias=.043
 const fill=new T.HemisphereLight(0xfff1df,0xffbe86,.66)
 const rim=new T.DirectionalLight(0xffd898,1.13)
 rim.position.set(14,11,-22);scene.add(sun,sun.target,fill,rim)
 const lamps=[]
 for(const side of [-1,1]){
  const l=new T.PointLight(0xff902f,0,18)
  l.position.set(side*5,3.4,11);lamps.push(l);scene.add(l)
 }
 sunset=on=>{
  skyTint.value=Number(on)
  sun.position.set(...(on?[-73,17,-4]:[-62,44,39]))
  sun.color.set(on?0xff9d5b:0xffe4bc);sun.intensity=on?3.65:4.88
  fill.color.set(on?0xbac3ff:0xfff1df);fill.groundColor.set(on?0xdb7548:0xffbe86)
  fill.intensity=on?.61:.66;rim.intensity=on?.62:1.13
  for(const l of lamps)l.intensity=on?127:0
  scene.fog.color.set(on?0x9e5b59:0xffdfb1)
  renderer.shadowMap.needsUpdate=true;dirty=true
 }
 scene.fog=new T.FogExp2(0xffdfb1,.0050)
 desertSky()
 const m=limestone()
 const portrait=modelCopy('horizon')
 if(portrait){portrait.traverse(o=>{if(o.isMesh)o.material=m});scene.add(portrait)}
 const monument=new T.Mesh(carve(!portrait),m);monument.castShadow=monument.receiveShadow=true;scene.add(monument)
 // The base of the quarry, with stores and an unfinished court on the eastern terrace.
 for(let j=0;j<12;j++){
   let x=(j-5.5)*3.9
   for(let n=0;n<3;n++){
     box('stone',x,.62+n*1.23,52,3.885,1.22,3.86)
   }
 }
 block(0,52,47,4)
 for(let s of [-1,1]){
   for(let j=0;j<6;j++){
     const x=s*(10+2.8*j),h=j<4?5.6:2.5
     box('granite',x,h/2,47,1.73,h,1.73)
     block(x,47,1.73,1.73)
     if(j<3)box('granite',x+s*1.4,6.12,47,2.81,1.04,1.76)
   }
   for(let j=0;j<5;j++){
     for(let k=0;k<2;k++)box('stone',s*(23.3+k*.9),.38+k*.76,22-j*3.8,3.68,.75,3.78)
   }
   block(s*23.7,14.4,4.6,19)
 }
 for(let i=0;i<8;i++){
   box('granite',-34,3,37-i*4,1.88,6,1.88)
   box('granite',-34,6.62,37-i*4,1.99,1.26,4.01)
 }
 block(-34,23,2,30)
 box('granite',-40,3.3,23,6,6.6,34);block(-40,23,6,34)
 // Shallow paved causeway and dusty threshold
 for(let j=0;j<13;j++)for(let i=0;i<13;i++){
   const x=i*3.23-19.34+(j%2)*1.62,z=28.35+j*1.7
   box('stone',x,-.09,z,3.21,.19+rand()*.029,1.68)
 }
 block(0,-21,15.8,53);block(0,-47,13,2);block(0,-38,19.4,16);block(0,-8,17.2,18)
 box('sand',0,-.21,-8,300,.4,300)
 box('rock',0,.22,3.18,12,.46,5.2);ao(0,0,-21,33,98);ao(0,0,1,21,25)
 for(const s of [-1,1]){
   block(s*5.89,14,5.85,25.4);ao(s*5.89,0,14,11,42)
   block(s*7,-27,4.2,17);
   if(s<0)for(let i=0;i<3;i++)palm(s*(14+i*3.2),-49+rand()*3)
   box('stone',s*5.87,.095,13.45,5.91,.21,26.65)
   ao(s*7,0,-30,12,38)
   for(let j=0;j<23;j++){
     const h=3.4+rand()*3.3
     box('rock',s*(58+rand()*1.5),h/2-.6,61-6*j,9,h,6.6)
   }
   for(let i=0;i<3;i++){palm(s*(30+i*4),34+rand()*4)}
   for(let i=0;i<5;i++){
     let h=1.8+rand()*2.7
     box('stone',s*28,h/2,56-4*i,2.7,h,2.77)
     block(s*28,56-4*i,2.7,2.77)
   }
 }
 for(let i=0;i<45;i++){
   const x=rand()*110-55
   box('rock',x,1.44,-75-rand()*6,12,4+rand()*4,12)
 }
 for(let [x,z,r] of [[-130,-144,103],[37,-177,89],[-220,-66,46]]){
   shape(new T.ConeGeometry(r,r*.94,4).rotateY(PI/4),'plaster',x,r*.47-2,z)
 }
 for(let j=0;j<145;j++){
   let x=rand()*92-46,z=rand()*108-60,r=.035+rand()**3*.34
   if(z>26&&z<52&&Math.abs(x)<21)continue;oval('stone',x,-.005,z,r*1.5,r*.57,r,rand()*PI)
 }
 // Groups are set outside the central walking line.
 gathering(scene,[
   [9.55,22.43,1.1,.99,'official',0],[1,30.55,.92,.97,'woman',1],[2,31,-2.4,1.01,'official',2],
   [10.86,22.84,-1.12,.93,'helper',1],[12.64,22.31,-1.19,1,'porter',2],
   [-5.3,31.2,2.86,1.02,'porter',1],[-12,29.4,-1.11,.96,'sailor',2],
   [-17,20.8,1.2,1.03,'official',3],[-16,20.3,-.9,1,'porter',2],
   [-21,41,2.27,.97,'woman',0],[-20,40,-.89,.98,'helper',3],
   [14,44,.25,.99,'captain',2],[14.9,45,-2,1,'porter',1]
 ],ao,block,pick)
 for(const [x,z] of [[9.32,28.9],[-8,32],[17,40],[-16,44],[18,11],[-23,34]]){
   pot(x,.035,z,1.14,0);pot(x-.66,.035,z+.3,.69,3);pot(x+.72,.035,z+.42,.63,4)
   block(x,z,1.78,1)
 }
 // Long fronds at the edge of the approach
 palm(22.46,26.47,0,6.41)
 block(22.46,26.47,.59,.59)
 pick(0,3.3,49.5,49,6.6,6.9,'The unfinished temple','Builders used blocks from the Sphinx quarry to make a temple in front of the lion. They left it unfinished. We have no clear evidence that priests held regular ceremonies here in Menkaure’s time.')
 pick(-34,3,23,2,6,31,'Khafre’s Valley Temple','A causeway led uphill from the valley temple to Khafre’s pyramid complex. The builders’ settlement lay farther south.')
 pick(0,15,0,9.8,10.5,8.6,'The face of the Sphinx','The builders carved the face from the rock of the plateau. Look for the royal headcloth and cobra. We imagined the missing details, including the shape of the nose.')
 for(let s of [-1,1])pick(5.9*s,1.9,15,5.6,3.8,22,'Lion paws','Walk between the paws and look up. The head rises about 20 metres above the quarry floor.')
 pick(0,4,-21,16,8,52,'A stone lion','Head to tail, the Sphinx and its extended forelegs measure about 73 metres. The rock layers wear away at different rates.')
}

let leading=false,walkStatus=''
function passageStatus(force=false){
 if(stop!==2)return
 const id=segment(rig.position.z)
 const moving=!!navigator3D?.walking
 const key=id+'-'+moving
 if(walkStatus===key&&!force)return
 walkStatus=key
 if(!moving)leading=false
 window.dispatchEvent(new CustomEvent('egypt-path',{detail:{...steps[id],moving}}))
}
export function walkPyramid(){
 if(stop!==2||!navigator3D)return
 if(navigator3D.walking){navigator3D.cancel();passageStatus();dirty=true;return}
 const p=rig.position,z=steps[segment(p.z)].to
 if(inVR())rig.rotation.y=0
 else{yaw=0;pitch=tiltOnPath(p.z)}
 leading=true
 navigator3D.go(new T.Vector3(0,floorY(z),z),inVR()||reduced())
 passageStatus(true);dirty=true
}
function gallery(){
 exitZone=({z})=>z<endPassage+.411
 limits=[-1.19,1.19,endPassage,102.31]
 floorY=pyramidFloor
 leading=false;walkStatus=''
 courtMotion=buildPyramid(scene,{texture,block,ao,pick,desertSky})
}
function king(){
 limits=[-4.86,4.86,-2.267,7.688]
 const retrace=()=>{
  if(stop!==3||!exitZone)return
  exitZone=null;walk=0;keys.clear();navigator3D?.cancel()
  window.dispatchEvent(new Event('egypt-retrace'))
 }
 exitZone=({z})=>{if(z>6.752)retrace();return false}
 courtMotion=buildChamber(scene,{texture,pick,block,blocked,ao,shade,stock,panelText,retrace})
}
function palm(x,z,base=0,height=4.2+rand()*2.55){
 const h=base+height
 const trunk=new T.CylinderGeometry(.15,.24,height,12)
 const uv=trunk.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.25+uv.getX(i)*.5,uv.getY(i)*height*.45)
 shape(trunk,'bark',x,base+height/2,z)
 for(let j=0;j<6;j++)rod('bark',x,h-.065*j,z,.145,.085,.24-j*.002)
 // Curved midribs and opposite leaflets
 for(let i=0;i<17;i++){
 let a=i*2.4,r=2.6+rand()*1.2,q=i%5*.85+1.2
 const P=(t,u=0,v=0)=>new T.Vector3(x+Math.sin(a)*r*t+Math.cos(a)*u,h+q*t-3.3*t*t+v,z+Math.cos(a)*r*t-Math.sin(a)*u)
 const color=i%3?'kelp':'leaf'
 let pts=Array.from({length:10},(_,j)=>P(j/9))
 shape(new T.TubeGeometry(new T.CatmullRomCurve3(pts),8,.024,3),color,0,0,0)
 const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[]
 for(let j=0;j<27;j++)for(let side of [-1,1]){
 const t=j/27,b=side*(.05+Math.sin((.16+.84*t)*PI)*(.38+rand()*.2)),k=pos.length/3
 for(let point of [P(t),P(t+.05),P(t+.135,b,-Math.abs(b)*.58),P(t+.125,b,-Math.abs(b)*.59)])pos.push(...point.toArray())
 idx.push(k,k+1,k+2,k,k+2,k+3);uv.push(0,0,0,1,1,1,1,0)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 mat(color).side=T.DoubleSide;shape(geo,color,0,0,0)
 }
}
function painting(k,x,y,z,w,h,reps=1,turn=0,tilt=0){
 const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*reps)
 shape(g,k,x,y,z,tilt,turn)
}
function court(audience=false){
 if(!audience)exitZone=({x,z})=>Math.abs(x)<2.57&&z<-38.48
 limits=[-60.1,60.1,-51.65,101]
 for(const side of [-1,1])block(side*46.58,-26.16,46.6,56.99)
 floorY=palaceFloor
 courtMotion=palace(scene,{texture,floorY,lot,shade,stock,block,pick,ao,box,shape,rod,pot,oval,painting,ring,bake,scribe,food,table,treasures,advance,palm})
}
function riverGate(m,plants){
 // A real walk-through threshold, visible from the first row of stalls.
 const z=-22.7
 for(const sign of [-1,1]){
   const x=sign*2.82
   box('plaster',x,2.15,z,2.55,4.3,1.2)
   box('red',x,.5,z+.01,2.56,1,1.23)
   box('black',x,1.05,z,2.58,.08,1.26)
   block(x,z,2.55,1.2)
   for(let j=0;j<4;j++)box('plaster',x+(j-1.5)*.55,2.69,z+.62,.2,3.04,.21)
   box('wood',sign*1.54,1.84,z,.24,3.68,1.32)
   box('blue',sign*1.8,2.89,z+.77,.49,2.35,.06)
   for(let y of [1.78,1.9,3.94])box('gold',sign*1.8,y,z+.81,.5,.055,.015)
   // Leave room for hands between the jar and the last awning post.
   pot(sign*2.38,0,z+1.62,1.18,1)
 }
 box('wood',0,3.92,z,3.13,.76,1.14)
 box('plaster',0,4.36,z,8.5,.28,1.52)
 box('gold',0,4.17,z+.69,8.23,.055,.06)
 m.panel('lotus',0,4.365,z+.768,8.44,.268,5)
 for(const s of [-1,1]){
  m.panel('relief',s*2.97,2.639,z+.757,1.65,2.78)
  m.panel('signs',s*1.78,2.694,z+.848,2.96,.377,1,0,0,s*PI/2)
 }
 m.panel('sun',0,3.905,z+.699,3.214,.752)
 m.finish('The market gate')
 // A glimpse of the actual river and its moored boat beyond the gate.
 box('sand',0,-.25,-25.84,82,.488,7.43)
 box('wood',0,-.04,-31.85,3.61,.206,7.754)
 for(const s of [-1,1])for(let j=0;j<5;j++){
  rod('wood',s*1.747,.142,-28.814-j*1.553,.118,.734)
  for(let k=0;k<3;k++)shape(new T.TorusGeometry(.124,.021,4,10),'straw',s*1.747,.264+.043*k,-28.814-j*1.553,PI*.5)
 }
 const pool=riverSurface(scene,null,-.195,false)
 const ferry=ship(texture,'ferry')
 ferry.position.set(.821,-.204,-36.69);ferry.rotation.y=.258
 ferry.animate(0,false);scene.add(ferry)
 for(let j=0;j<15;j++){
  const x=-48+6.7*j,z=-65-rand()*4,h=2.541+rand()*4.11
  m.box('wall',x,h/2,z,6.851,h,6.353)
  m.box('carmine',x,h-.394,z,6.911,.18,6.416)
  m.box('limestone',x,h+.109,z,6.931,.265,6.48)
  for(const i of [-1,0,1])m.box('ebony',x+2*i,h-1.417,z+3.19,.678,.84,.118)
  if(j%4!==2)plants.palm(x+rand()*2,.11,-60.837-rand(),h+1.59+rand()*3.91,.981,false)
  for(let i=0;i<5;i++)plants.bush(x-2.55+i*1.432,.081,-60.994+rand()*.601,.778+.664*rand())
 }
 for(let j=-7;j<=7;j++)if(Math.abs(j)>1)plants.bush(1.588*j,.012,-28.84,.612+.517*rand())

 pick(0,2,z+.69,3,4.5,.24,'River gate','',advance)
 // Pass all the way through the gate before leaving. Backing up while
 // examining the jars beside it should keep the visitor in the market.
 exitZone=({x,z})=>Math.abs(x)<1.2&&z<-22.86
 return {pool,ferry}
}
function canopy(s,i,z){
 // Tensioned linen over each stall with a woven hem and a little sag.
 const color=i===1&&s<0||i===2&&s>0?'oat':(i+(s===1?1:0))%2?'madder':'indigo'
 const sheet=(drop=false)=>{
  const g=new T.PlaneGeometry(1,1,drop?2:10,46),p=g.attributes.position,uv=g.attributes.uv
  for(let j=0;j<p.count;j++){
   const u=uv.getX(j),v=uv.getY(j)
   const edge=Math.sin(v*PI),t=drop?0:u
   const drape=.26*edge+.034*Math.sin(v*42+.78*t)+.021*Math.sin(v*91)
   p.setXYZ(j,s*(1.22+2.96*t+.05*edge+(drop?.056*Math.sin(61*v)*u:0)),3.17+t*.67-drape-.16*Math.sin(t*PI)-(drop?u*(.272+.035*Math.cos(67*v)):0),z-1.92+3.84*v)
   uv.setXY(j,v*2,drop?.14*u:u*1.4)
  }
  g.computeVertexNormals()
  shape(g,color,0,0,0)
 }
 mat(color).side=T.DoubleSide
 sheet();sheet(true)
 for(const side of [-1,1]){
  box('wood',s*2.75,3.454,z+1.79*side,3.1,.085,.08,0,0,s*.218)
  for(let j=0;j<5;j++)shape(new T.TorusGeometry(.083,.018,4,11),'cedar',1.75*s,2.908+j*.037,z+side*1.78,PI*.5-.051)
 }
 // Bolts of cloth hung on the shaded side of the stall
 if(i===0||i===2){
  shape(new T.CylinderGeometry(.049,.049,3.192,9),'cedar',s*3.47,2.953,z,PI*.5)
  for(let a of [-1,1])rod('wood',s*3.47,3.135,z+1.414*a,.026,.482)
  for(let j=0;j<5;j++){
   const k=['linen','madder','linen','indigo','linen'][j],h=1.24+rand()*.64
   const g=new T.PlaneGeometry(.561,h,18,6)
   const p=g.attributes.position,uv=g.attributes.uv
   for(let q=0;q<p.count;q++){
    const t=uv.getX(q)
    p.setZ(q,.041*Math.sin(18*t)+.018*Math.sin(37*t)+.045*(1-uv.getY(q)))
    p.setY(q,p.getY(q)+(.017*Math.sin(22*t+j)+.011*Math.cos(9*t+j))*(1-uv.getY(q)))
   }
   g.computeVertexNormals();shape(g,k,s*3.476,2.964-h/2,z+1.06-j*.55,0,-s*PI/2)
  }
 }
}
function streetDetails(plants,m){
 // Rope and bundles of dates hanging over the tables
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   const z=-4-i*5.25
   const cord=new T.CatmullRomCurve3([-1.8,-.85,0,.85,1.8].map(t=>new T.Vector3(1.75*s,2.39+.128*t*t,z+t)))
   shape(new T.TubeGeometry(cord,24,.015,5),'cedar',0,0,0)
   for(let j=0;j<4;j++){
    const p=cord.getPoint(.13+.224*j)
    const drop=.127+rand()*.12
    rod('cedar',p.x,p.y-drop*.5,p.z,.006,drop)
    if((i+s+j)%3){
     // Small ripe dates on slender strands, dangling under their own weight.
     for(let n=0;n<5;n++){
      const a=n*2.4,h=.121+.094*rand(),r=.039+.035*rand()
      const line=new T.CatmullRomCurve3([p.clone().add(new T.Vector3(0,-drop,0)),new T.Vector3(p.x+r*Math.cos(a),p.y-drop-.06,p.z+r*Math.sin(a)),new T.Vector3(p.x+r*Math.cos(a)*.85,p.y-drop-h,p.z+r*Math.sin(a)*.85)])
      m.nearby(p.x,p.z,6.7,()=>m.add('teak',new T.TubeGeometry(line,4,.0022,3)))
      for(let q=0;q<5;q++){
       const b=line.getPoint(.24+.185*q),t=a+q*2.4
       const g=new T.SphereGeometry(1,5,3).scale(.0138,.025+rand()*.009,.015)
       shape(g,q%3?'date':'syrup',b.x+.012*Math.cos(t),b.y-.012,b.z+.012*Math.sin(t),.36*Math.sin(t),0,.53*Math.cos(t))
      }
     }
    }else{
     for(let n=0;n<6;n++){
      const h=.211+rand()*.176,a=n*2.4
      plants.inst(0,p.x,p.y-drop+.018,p.z,h*.49,h,h*.23,a,PI+.22+rand()*.413,rand()*.436,[0xddc466,0xc8c884,0x97af68][n%3])
     }
    }
    m.nearby(p.x,p.z,7.8,()=>{for(let h=0;h<3;h++)m.add('teak',new T.TorusGeometry(.023,.0049,3,7),p.x,p.y-drop+h*.009,p.z,0,PI/2)})
   }
   pick(s*1.75,2.19,z,.36,.61,3.41,'Dates and herbs','Drying fruit made it easier to keep. Can you see the small brown dates hanging from their stalks?')
   ao(s*2.37,.003,z,3.93,5.5)
   // A bound reed mat under the goods, cloth fronts and a low trestle.
   box(i%2?'madder':'indigo',s*2.38,.735,z+.441,1.736,.238,.022)
   for(const a of [-1,1])box('cedar',s*2.4,.298,z+.321*a,1.56,.048,.07)
   box('reedmat',s*2.4,.846,z,1.704,.024,.872)
   for(const a of [-1,1]){
    rod('cedar',1.75*s,3.08,z+1.78*a,.077,.435)
    rod('wood',1.75*s,.124,z+1.78*a,.116,.234)
   }
  }
  for(let j=0;j<3;j++)plants.palm(s*(5.28+j*1.66),0,-7-j*6.3,7.3+rand()*2.11,1,false)
  for(let j=0;j<130;j++){
   const r=.009+rand()**4*.052
   shape(new T.SphereGeometry(r,5,3).scale(1.55,.61,1),j%3?'stone':'clay',s*(.2+rand()*1.72),-.004,-2-20*rand(),0,j)
  }
 }
 // A screen above the start frames the sunlit street. Slits admit strips of daylight.
 for(let j=0;j<28;j++)box(j%3?'cedar':'wood',0,3.732-.065*Math.sin(j*.135),-1.38-.086*j,8.4,.046,.067,0,0,.012)
 for(let j of [-1.4,-3.65])box('wood',0,3.636,j,8.35,.118,.127)
}

function merchandise(name,x,y,z,h,a=0){
 if(stop===8&&!makingLot)return lot(()=>merchandise(name,x,y,z,h,a))
 const art=exhibit(scene,name,x,y,z,h,a)
 if(!art)return
 const [w,,d]=art.extent.map(r=>r*art.scale.x)
 const entry=relics.find(item=>item.id===name)
 ao(x,y+.002,z,w*1.98,d*2.04)
 if(y===0)block(x,z,w*.85,d*.85)
 if(entry){
  const target=pick(x,y+h*.5,z,w,h+.02,d,entry.title,entry.detail)
  target.userData.relic=entry.index
 }
}
function market(){
 sunny();desertSky()
 light(-1.6,2.38,-2.85,.82,3.26,0xffe7bb)
 gathering(scene,[
  [-2.35,-4.76,.65,.98,'woman',2,0,'potter'],[2.38,-4.78,-.4,1.01,'sailor',0,0,'jeweler'],
  [-2.36,-10.08,.7,.97,'grainseller',1],[2.43,-10.05,-.48,1,'steward',3],
  [-2.33,-15.22,.36,1.02,'captain',1],[2.39,-15.25,-.42,.95,'baker',2],
  [-1.16,-7.82,1.36,1.01,'porter',2],[1.22,-8.7,-1.74,.96,'woman',3,0,'lady'],
  [-1.42,-11.27,2.74,.98,'sailor',0],[-1.17,-12.4,-.09,1,'official',1],
  [1.18,-14.93,-.56,.94,'helper',1],[1.13,-18.03,-2.3,1.02,'dockworker',0],
  [-.92,-19.72,.8,1.01,'woman',2,0,'lady']
 ],ao,block,pick)
 limits=[-3.55,3.55,-23,1.24]
 const m=masonry(scene,texture)
 const plants=orchard(scene,{texture,block,ao},67)
 const {pool,ferry}=riverGate(m,plants)
 homes(scene,m,texture,ao)
 box('sand',0,-.169,6.5,240,.32,72)
 box('sand',0,-.103,-86,240,.47,51)
 shape(new T.ConeGeometry(60,55,4).rotateY(.624),'stone',-4,27,-132)
 for(let s of [-1,1]){
 for(let i=0;i<4;i++){
 let z=-4-i*5.25
 for(let a of [-1,1]){
 rod('wood',1.75*s,1.52,z+a*1.78,.074,3.04);block(1.75*s,z+a*1.78,.14,.14)
 }
 canopy(s,i,z)
 table(2.4*s,z,1.7)
 if(i===0&&s===1){
  lot(()=>{
   for(let j=0;j<5;j++)shape(foldedCloth(j),['linen','madder','linen','indigo','linen'][j],2.76,.906+j*.083,z,0,(j-1)*.084,0,true)
   pick(2.76,1.13,z,.73,.54,.59,'Folded linen','Cloth made from flax could be given as a reward for work. Look at the different colors of the folded pieces.')
  })
  merchandise('coffer',1.976,.861,z,.463,-.26)
  for(let j=0;j<4;j++){
   const a=j*PI/4
   shape(new T.CylinderGeometry(.102,.102,.845+j*.069,22),j%2?'madder':'indigo',3.519+.24*Math.cos(a),.53,z+.61+.24*Math.sin(a),.21,0,-.042)
  }
  pot(3.496,0,z+.698,.47,4)
 }
 else if(!i){
  treasures.vessel(-2.94,.861,z-.145,.54,'honey',1)
  treasures.vessel(-2.46,.861,z-.169,.519,'glaze',1)
  treasures.ewer(-1.981,.861,z-.182)
  treasures.vessel(-1.917,.861,z+.16,.149,'bronze',2)
  treasures.vessel(-2.32,.861,z+.16,.244)
  treasures.vessel(-2.643,.861,z+.16,.213,'lapis',1)
  for(let n=0;n<3;n++)treasures.vessel(-3.112+.145*n,.861,z+.186,.107,'honey',3)
 }
 else if(i===1){
  food(2.084*s,.861,z,s===1)
  merchandise(s>0?'figs':'wheat',2.84*s,.861,z,s>0?.552:.587,1.78)
  merchandise(s>0?'onions':'bread',2.46*s,0,z+.99,s>0?.398:.342,-.87*s)
 }else if(i===2){
  if(s<0){
   merchandise('nilotic',1.944*s,.861,z,.59,.376)
   merchandise('urn',2.58*s,.861,z-.083,.735,.45)
   treasures.vessel(-3.015,.861,z,.43,'glaze',1)
   treasures.vessel(-2.325,.861,z+.184,.196,'bronze',2)
  }else{
   merchandise('catch',1.963,.861,z,.152)
   merchandise('onions',2.808,.861,z,.385)
  }
  merchandise('nilotic',s*2.61,0,z+.932,.69,-.74*s)
 }else{
  merchandise(s>0?'fruit':'wheat',s*2.021,.861,z,.508,1.091)
  merchandise(s>0?'bread':'onions',s*2.817,.861,z,s>0?.281:.343)
  merchandise(s>0?'wheat':'figs',s*2.569,0,z+.994,.764)
 }
 if(!i)merchandise(s>0?'urn':'nilotic',s*2.9,0,z+.964,s>0?.956:.688,-.44*s)
 if(i===2)chest(s*2.58,z-1.05)
 }
 plants.palm(3.82*s,0,-25,6.46);plants.palm(7*s,0,-28,7.13)
 }
 streetDetails(plants,m)
 courtyard(m,plants,{ao,block,pot,merchandise,treasures})
 const wheel=pottersWheel(scene,{m,box,texture,shade,ao,block,pick,stock,inVR,
  focus(){lens();dirty=true},
  leave:leaveWheel,
  redraw(shadow=false){
   dirty=true
   if(shadow&&!inVR())renderer.shadowMap.needsUpdate=true
  },
  lift:(hit,slot)=>hands.grab(hit,slot)
 })
 m.finish('Market houses')
 food(-1.09,0,-5.13,true);food(1.14,0,-4.85,false)
 merchandise('urn',-1.336,0,-5.826,.843,.563);merchandise('nilotic',1.385,0,-5.693,.645,-.76)
 food(1.8,0,-7.2,true);food(-1.75,0,-6.5,false)
 // Reuse the sun shadow for buildings, tables and awnings in the headset.
 // Movers retain their contact shadows. Exclude them from the cached pass
 // so a lifted vessel never leaves its silhouette behind on the stall.
 const movers=new Set()
 const moving=o=>o?.traverse(m=>{if(m.isMesh&&m.castShadow)movers.add(m)})
 for(const o of scene.children)if(o.userData.job||o.name==='Clay on a wheel')moving(o)
 for(const hit of items)moving(hit.userData.goods?.object)
 moving(ferry)
 let immersive=false
 const wind=plants.finish(),people=courtMotion.update
 courtMotion={
  wheel,
  update(t,p,r,force,cast,dt){
   if(immersive!==r.xr.isPresenting){
    immersive=r.xr.isPresenting
    for(const mesh of movers)mesh.castShadow=!immersive
    r.shadowMap.needsUpdate=true
   }
   wheel.update(dt);people(t,p,r,force,cast);wind(t,p,immersive)
   ferry.animate(cast,false)
   ferry.position.y=-.205+.027*Math.sin(1.31*t)
   pool.update(t,null,ferry)
  },
  reflect(r,cam,t,p){if(p.z<-13.6)pool.reflect(r,cam,false,t)},
  dispose(){wheel.dispose();wind.dispose();pool.dispose()}
 }
}
function panelText(text,x,y,z,w,h,sign=false){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=224;let ctx=cv.getContext('2d')
 ctx.fillStyle='#14222a';ctx.fillRect(0,0,1024,224);ctx.strokeStyle='#d9ac56';ctx.lineWidth=6;ctx.strokeRect(8,8,1008,208)
 ctx.fillStyle='#ffdb94';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=sign?'125px Glyph':'600 60px Sans';ctx.fillText(text,512,112,949)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));obj.position.set(x,y,z);scene.add(obj);return obj
}
function station(end){
 limits=[-2.6,2.6,-5.6,-.42]
 for(let s of [-1,1]){
 box('wood',3*s,1.95,-3,.3,4,7);box('black',0,1.95,-3+s*3.2,6,4,.3)
 for(let j=0;j<7;j++)box('gold',s*2.68,1.98,-j,.07,4,.06)
 for(let j=0;j<3;j++){
 box('cedar',2.55*s,.68+j*.9,-4,.63,.08,3.6)
 for(let i=0;i<5;i++)pot(2.53*s,.72+j*.9,-2.64-i*.67,.37+rand()*.4,(j+i)%6)
 }
 block(s*2.6,-4,.75,3.6);light(s*2,2.8,-3.3,9)
 }
 box('floor',0,-.1,-3,6,.2,7);box('wood',0,4,-3,6,.2,7)
 ring('gold',0,2,-5.81,1.77,.11,true);ring('sky',0,2,-5.8,1.62,.021,true)
 const disk=new T.CircleGeometry(1.6,96),uv=disk.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,(end?.183:.40)+.56*uv.getX(i))
 portal=new T.Mesh(disk,new T.MeshBasicMaterial({map:texture(end?'../images/worlds/cretaceous-sm.webp':'market.webp'),toneMapped:false}));portal.position.set(0,2,-5.83);scene.add(portal)
 table(0,-3.13,3.2);chest(1.52,-4.7)
 for(let i=0;i<3;i++)ring(i===1?'blue':'gold',0,1.17,-3.06,.27+i*.057,.047,true)
 oval('fire',0,1.17,-3.06,.22,.22,.09)
 for(let j=0;j<12;j++){let a=j*PI/6;oval('sky',Math.sin(a)*.39,1.17+Math.cos(a)*.39,-3,.023,.023,.023)}
 // A soft lamp on the visitor's side keeps painted keepsakes legible
 // when they lift one in front of the backlit portal.
 if(end)light(-.41,2.03,.062,3.54,2.65,0xfff1dd)
 light(0,1.48,-2.45,5,4);light(0,2.46,-5,12,5,0x66deff)
 if(end){merchandise('bread',.969,.854,-3.158,.332,.018)}else pot(1,.85,-3.18,.68,2)
 if(!end||!homePot(scene,{texture,shade,pick,stock,redraw(){dirty=true}})){
  pot(-1.21,.85,-3.18,.71,5)
  if(!end||!souvenirs.strand.length)pot(-.82,.85,-3,.39)
 }
 if(end){
  const prize=(item,x,h,label,desc,beads=false)=>{
   item.position.set(x,h,-2.961)
   item.scale.setScalar(beads?1.44:2.78)
   item.rotation.x=-.291
   scene.add(item)
   const t=pick(x,h,-2.955,.459,beads?.519:.413,.19,label,desc)
   stock(t,item,null,{beads})
  }
  if(souvenirs.strand.length)prize(necklace(souvenirs.strand),-.64,1.236,'Your necklace','Here is the pattern you made at the jeweler’s bench.',true)
  if(souvenirs.pendant)prize(pendant(),.582,1.171,'The king’s lotus pendant','You brought a gift from the palace through time. Turn it to see the star.')
 }
 if(end&&found.size===3){
  const map=new T.CanvasTexture(medallion());map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const medal=new T.Mesh(new T.CircleGeometry(.363,80),new T.MeshBasicMaterial({map}))
  medal.position.set(0,1.225,-2.908);scene.add(medal)
  pick(0,1.23,-2.9,.84,.85,.112,'Sophie’s Nile medal','You found the crocodile, the grain boat and the river plants. Your time machine made this medal to remember all three.')
 }else pick(0,1.25,-3,1,1,.3,end?'More VR experiences':'Sun dial','',advance)
 const door=pick(0,2,-5.72,3.17,3.17,.146,end?'More VR experiences':'Travel to Giza','',advance)
 door.userData.portal=true
 if(end)panelText('MORE VR EXPERIENCES   ›',0,1.755,-5.66,2.48,.455)
 panelText(end?'MAKER STATION':'GIZA   /   2500 BCE',0,.67,-2.68,1.15,.25)
}
// Grounded shortcuts for touch explorers. Positive yaw looks left.
let river=null,riverTime=0,paused=false,lastDraw=-Infinity,manualLook=false
export function summon(){
 if((stop!==5&&stop!==6)||!courtMotion?.royalGift)return
 if(stop===6)return advance()
 hands.release(true);lookAtStop(5,0)
 courtMotion.royalGift.request();soundStage.greeting();dirty=true
}
export function acceptPendant(){
 if(inVR()||courtMotion?.royalGift?.stage!=='offer')return
 hands.grab(courtMotion.royalGift.token)
}
export function sailCommand(command){
 if(stop!==12||!river)return
 if(command==='crocodile'){riverTime=duration*11.55/36;paused=true;manualLook=false;yaw=0;pitch=-.115}
 if(command==='wave')return river.wave()
 if(command==='escort'){
  manualLook=false;yaw=0;pitch=-.115;paused=false;dirty=true
  return river.escort(inVR())
 }
 if(command==='dock')riverTime=duration
 if(command==='forward'||command==='dock'){manualLook=false;yaw=0;pitch=-.115}
 if(command==='go'||command==='dock')paused=false
 if(command==='pause')paused=true
 dirty=true
}
export function rideControls(buttons,message){
 if(buttons)xrMenu?.sailing(buttons)
 if(message)xrMenu?.message(message)
}
export function pauseRiver(value){paused=value;dirty=true}
const angles={
 2:pyramidViews,
 7:[[0,2.42,0,-.116],[0,2.42,0,-.254],[0,2.42,0,-.159],[.01,3.932,-.525,-.337],[-2.061,2.636,2.154,-.195],[7.27,4.96,.42,-.177]],
 9:[[0,-1.28,0,-.105],[.806,-2.256,-.378,-.324],[-3.32,-2.695,.178,-.307],[2.02,-3.17,-.691,-.329]],
 8:[[0,-1.25,0,-.066],[.21,-3.72,-.675,-.695],[-1.63,-2.88,.62,-.458],[0,-15.78,0,.204],[.205,-20.02,-1.12,-.386],[-1.19,-1.126,PI/2,-.534]],
 6:[[0,-7,0,.13],[-5.01,-11.82,0,-.57],[4.08,-11.59,-.49,-.385],[0,2.14,PI,-.112],[-2.51,22.14,PI-1.109,.009],[-5.02,-19.22,0,-.486],[-4.25,-30.42,.054,-.194],[-.13,89.33,PI,.056],null,...natureViews],
 5:[[0,-39.38,0,.039],[.136,-44.02,.079,.035],[2.76,-42.32,.678,.022],[0,-39.38,0,.039],[1.428,-43.385,.085,.037],[-2.392,-41.571,.296,.008],[2.392,-41.571,-.296,.008]],
 3:chamberViews
}
let stop=0,seatAtWheel=false
function workshop(){
 return stop===8&&courtMotion?.wheel?.active?courtMotion.wheel:null
}
function leaveWheel(hit){
 seatAtWheel=false;cam.clearViewOffset()
 if(hit){
  viewIndex=5;yaw=PI/2;pitch=-.48
  rig.position.set(cam.aspect<.85?-.985:-1.19,0,-1.126)
  rig.rotation.y=inVR()?yaw:0
  cam.position.set(0,1.58,0);cam.rotation.set(pitch,yaw,0,'YXZ')
  lens();dirty=true
  hands.grab(hit)
  window.dispatchEvent(new CustomEvent('egypt-potter',{detail:'Tap the spare clay to make another pot.'}))
 }else if(inVR())lookAtStop(8,0)
 else document.getElementById('angles').children[0].click()
}
// Place the existing stall at seated working distance once, using the
// visitor's real starting pose. After this they can lean, turn and reach.
function seatVisitor(camera){
 const wheel=workshop()
 if(!seatAtWheel||!wheel||camera.position.y<.15)return
 const dir=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion)
 rig.rotation.y=PI/2-Math.atan2(-dir.x,-dir.z)
 const offset=camera.position.clone().applyQuaternion(rig.quaternion)
 rig.position.copy(wheel.center).add(new T.Vector3(.507,.442,0)).sub(offset)
 rig.updateWorldMatrix(true,true);seatAtWheel=false
}
export function lookAtStop(n,i){
 if(n!==stop)return
 if(workshop()){
  courtMotion.wheel.close();seatAtWheel=false;cam.clearViewOffset()
  cam.position.set(0,1.58,0)
 }
 if(stop===5||stop===6)courtMotion?.royalGift?.reset()
 closeRole();hands?.release(true);navigator3D?.cancel();marketTrail.length=0
 if(!angles[n]?.[i])return
 if(stop===9)courtMotion?.demo?.stop()
 if(n===3){courtMotion.show(i!==5);renderer.shadowMap.needsUpdate=true}
 const portrait=cam.aspect<.85
 const portraitSpots={
  8:{4:[.205,-20.02,-1.151,-.386],5:[-.985,-1.126,PI/2,-.48]},
  3:{0:[-.406,.876,1.343,-.186],2:[-1.874,.661,0,-.127]},
  5:{0:[0,-34.864,0,.097],4:[1.356,-43.631,.144,.04]}
 }
 const [x,z,a,b]=portrait&&portraitSpots[n]?.[i]||angles[n][i]
 viewIndex=i;yaw=a;pitch=b;rig.position.set(x,floorY(z),z);rig.rotation.y=inVR()?a:0
 walk=0;keys.clear();drag=null;lens();dirty=true
 if(n===2)passageStatus(true)
 if(n===8&&i===5){
  betweenFrames.clear();navigator3D?.preview(null)
  seatAtWheel=inVR();courtMotion.wheel.open()
 }
}
// From the listening page, face a particular speaker from the open lane.
// The temporary card leaves normal walking and the route intact on close.
export function visitSpeaker(key){
 const actor=soundStage.actor(key)
 if(!actor||inVR()||workshop())return
 if(stop===8){
  const along={potter:-3.61,jeweler:-3.54,lady:-8.92,grainseller:-9.18,steward:-9.99,
   baker:-16.22,captain:-14.11,dockworker:-19.16}
  const z=along[key]
  if(!Number.isFinite(z))return
  rig.position.set(0,0,z)
  yaw=Math.atan2(-actor.position.x,z-actor.position.z)
  pitch=cam.aspect<.85?-.238:-.095
  viewIndex=-2
 }else if(stop===5&&key==='menkaure')lookAtStop(5,1)
 else if(stop===5&&key==='envoy'){
  // Bring her to rest at her post. The Royal gift button replays the
  // approach from the normal audience position after the conversation.
  lookAtStop(5,0)
  yaw=actor.rotation.y;pitch=cam.aspect<.85?-.223:-.094
  const z=actor.position.z+2.34*Math.cos(yaw)
  rig.position.set(actor.position.x+2.34*Math.sin(yaw),floorY(z),z)
  viewIndex=-2
 }
 lens()
 cam.rotation.set(pitch,yaw,0,'YXZ')
 cam.updateWorldMatrix(true,false)
 profile(actor)
}
export function bakeAction(action){
 if(stop!==9||!courtMotion?.demo)return
 const demo=courtMotion.demo
 if(action==='stop')return lookAtStop(9,0)
 if(!demo.active||action==='start'||demo.finished){
  lookAtStop(9,0)
  rig.position.z=inVR()?-2.17:-2.232
  pitch=-.198
  demo.command('start')
  lens()
 }else demo.command(action)
 renderer.shadowMap.needsUpdate=dirty=true
}
window.addEventListener('make-bread',()=>bakeAction('start'))
window.addEventListener('egypt-baking',({detail})=>{
 if(inVR()&&detail.phase>=0)xrMenu?.message(detail.message)
})
export function visitTreasure(index){
 if(stop!==6&&stop!==5)return
 closeRole();hands?.release(true);navigator3D?.cancel()
 const [x,z,a,b]=atTable(index,cam.aspect<.85)
 rig.position.set(x,floorY(z),z);yaw=a;viewIndex=-2
 const hit=items.find(m=>m.userData.relic===index)
 pitch=hit?Math.atan2(hit.position.y-cam.position.y,Math.abs(x-hit.position.x)):b
 walk=0;keys.clear();drag=null;lens();dirty=true
}
function lens(){
 const studio=workshop()
 if(studio&&!inVR()){
  pitch=studio.frameCamera(cam,rig)??pitch
  return
 }
 if(cam.view?.enabled)cam.clearViewOffset()
 const portrait=cam.aspect<.85
 cam.fov=mode==='sphinx'?(viewIndex===0?(portrait?41:30):viewIndex===-1?(portrait?39:34):viewIndex===1?(portrait?63:52):viewIndex===3?(portrait?83:65):portrait?79:66):(portrait?79:66)
 if(stop===2)cam.fov=portrait?83:71
 if(stop===10&&portrait)cam.fov=T.MathUtils.clamp(360/PI*Math.atan(.506/cam.aspect),87,102)
 if(stop===5)cam.fov=viewIndex===1?(portrait?46:36):viewIndex===2?(portrait?69:49):viewIndex===4?(portrait?64:37):(viewIndex===5||viewIndex===6)?(portrait?61:42):(portrait?84:54)
 if(stop===7)cam.fov=portrait?[72,64,83,72,64,76][viewIndex]:[57,46,72,62,46,60][viewIndex]
 if(stop===12)cam.fov=portrait?85:67
 if(stop===9)cam.fov=viewIndex===0?(portrait?67:52):viewIndex===1?(portrait?67:50):portrait?78:58
 if(stop===9&&courtMotion?.demo?.active)cam.fov=portrait?60:48
 if(stop===8)cam.fov=viewIndex===0?(portrait?78:65):viewIndex===2?(portrait?87:48):viewIndex===5?(portrait?82:52):65
 if(stop===6)cam.fov=viewIndex===0?(portrait?76:62):viewIndex===1?(portrait?87:45):viewIndex===3?(portrait?82:58):viewIndex===5?(portrait?90:45):viewIndex===10?(portrait?77:51):viewIndex===9?(portrait?84:64):63
 if(viewIndex===-2)cam.fov=portrait?71:45
 if(stop===3)cam.fov=portrait?[83,88,87,80,88,85][viewIndex]:[55,54,55,63,55,61][viewIndex]
 cam.updateProjectionMatrix()
}
function resize(){
 cam.aspect=innerWidth/innerHeight;lens()
 renderer.setSize(innerWidth,innerHeight);hands?.resize();dirty=true
}
function takingStep(){
 if(stop===2){
  if(!inVR()&&leading)pitch=T.MathUtils.lerp(pitch,tiltOnPath(rig.position.z),reduced()?1:.24)
  passageStatus()
 }
 if(stop===5&&viewIndex!==0||stop===6&&[-2,1,2,5,6,9,10].includes(viewIndex)||stop===8&&viewIndex!==0||stop===7&&viewIndex!==0||stop===3&&viewIndex!==0||stop===9&&viewIndex!==0){
  viewIndex=0;lens()
 }
 if(!inVR()&&pitch<-.52)pitch=-.278
 dirty=true
 if(exitZone?.(rig.position)){exitZone=null;walk=0;keys.clear();navigator3D?.cancel();advance()}
}
function canWalk(){
 return navigator3D&&!workshop()&&!(stop===7&&(viewIndex===1||viewIndex===2))&&!(stop===4&&viewIndex===0)
}
// Keep ground hops separate from moving on to the previous scene. Retrace
// the actual route after a tap or pinch, even if the visitor has turned.
const marketTrail=[],betweenFrames=new Map()
function walkTo(dest){
 const start=stop===8?rig.position.clone():null
 if(!navigator3D.go(dest,inVR()||reduced()))return false
 if(start&&start.distanceToSquared(dest)>.01){
  if(marketTrail.length===24)marketTrail.shift()
  marketTrail.push(start)
 }
 dirty=true
 return true
}
function marketStep(sign){
 if(stop!==8||!canWalk()||hands.inspecting||document.body.classList.contains('changing'))return
 navigator3D.cancel()
 const here=rig.position,map=navigator3D.map
 if(sign<0)while(marketTrail.length){
  const prev=marketTrail.pop()
  if(here.distanceToSquared(prev)<=.001){dirty=true;return}
  if(navigator3D.go(prev,inVR()||reduced())){dirty=true;return}
 }
 const dir=new T.Vector3(0,0,-1)
 if(inVR()){
  dir.applyQuaternion(renderer.xr.getCamera().quaternion).applyQuaternion(rig.quaternion)
  dir.y=0;dir.normalize()
 }else dir.set(-Math.sin(yaw),0,-Math.cos(yaw))
 // Short steps stop at the edge of the nearest stall. A tap must never
 // plan a detour through the opposite side of a table.
 const dest=here.clone()
 for(let i=10;i>0;i--){
  dest.copy(here).addScaledVector(dir,sign*i*.099)
  if(!map.clear(here,dest))continue
  if(sign>0)walkTo(dest)
  else navigator3D.go(dest,inVR()||reduced())
  dirty=true;return
 }
 if(inVR())xrMenu?.message('Try a clear spot on the ground')
}
function previewStep(x,y){
 if(!canWalk()||inVR()||document.querySelector('dialog[open]'))return
 hoverRay.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},cam)
 const point=hoverRay.ray
 const floor=navigator3D.map.aim(point)
 const hit=nearest(hoverRay)
 const ok=floor&&(!hit||point.origin.distanceTo(floor)<hit.distance-.018)
 if(navigator3D.preview(ok?point:null))dirty=true
}
function nearest(r){
 const all=r.intersectObjects(items,false)
 if(stop===12&&paused){
  const person=all.find(h=>h.object.userData.crew!==undefined&&h.distance<12)
  if(person)return person
 }
 return all.find(h=>{
  const data=h.object.userData
  return !data.away&&data.person?.visible!==false&&(!data.person||h.distance<15||stop===12)
 })
}
function choose(){
 if(workshop())return
 if(document.body.classList.contains('changing'))return
 if(inVR()&&xrMenu?.select(ray))return
 if(hands?.inspecting||hands?.hand)return
 if(selectedActor){closeRole();return}
 const hit=nearest(ray)
 const dest=canWalk()&&navigator3D.map.aim(ray.ray,stop===2?44:35)
 if(dest&&(!hit||ray.ray.origin.distanceTo(dest)<hit.distance-.05)){
  if(stop===2&&!inVR()&&Math.cos(yaw)>.948&&!reduced())leading=true
  if(walkTo(dest))return
  if(stop===2)passageStatus()
 }
 if(hit){
  const {fn,title,desc,relic,goods,person}=hit.object.userData
  if(person){
   if(stop===7&&(title==='The lookout'||person.userData.job==='captain')){
    if(collect('The lookout'))window.dispatchEvent(new Event('egypt-stamp'))
   }
   if(stop===12&&hit.object.userData.crew!==undefined&&!paused&&riverTime<duration)river.wave(hit.object.userData.crew)
   else profile(person)
   return
  }
  if(goods&&!inVR()){
   if(hands.holding)hands.release()
   if(hands.grab(hit.object))return
  }
  if(relic!==undefined){
   if(inVR())studyTreasure(relic)
   else window.dispatchEvent(new CustomEvent('inspect-treasure',{detail:relic}))
   return
  }
  if(fn&&!(fn===advance&&stop===5))fn()
  else if(inVR()){
   if(stop===7)collect(title)
   xrMenu?.message(stop===7?title+'   '+found.size+' / 3':title)
  }else inspect(title,desc,'Artifact guide')
  return
 }
 // A missed pick should never skip a stop. Aim down for a single short step.
 if(!navigator3D&&inVR()&&stop!==12&&mode!=='photo'&&ray.ray.direction.y<-.42){
  const d=ray.ray.direction
  const height=Math.max(0,ray.ray.origin.y-rig.position.y)
  const length=Math.min(height/-d.y,1.3/Math.max(.001,Math.hypot(d.x,d.z)))
  travel(d.x*length,d.z*length)
 }
}
function studyTreasure(index){
 xrMenu?.study({index,items:relics,async show(item,current){
  if(sculptures.has(item.id))await studyModel(item.id)
  if(current())return artisan(texture)(item,true)
 }})
}
function clearXR(){
 xrMenu?.dispose();xrMenu=null
}
function setupXR(n,options){
 const views={7:['Bank','Crocodile','Sail','Reeds','Flute player','Quiet shore'],3:['Coffer','Gifts','Mummies','Door','Jewels','Plain room'],4:viewpoints.map(v=>v[0]),
  5:['Court','King','Throne','Queen','Guards','Red guard'],6:['Courtyard','Treasures','Scribe','Garden','Fountains','Senet','Harp','River view','150 treasures','Grape arbor','Animals'],8:['Street','Bread','Pottery','Gate','Big jar','Make a pot'],9:['Baker','Wheat','Grinding','Ovens']}
 const changeView=views[n]&&(()=>{
  if(n===9&&courtMotion?.demo?.active&&!courtMotion.demo.finished){bakeAction('next');return}
  const ordered=n===5?[0,1,2,4,5,6]:n===7?[0,3,4,5]:views[n].map((_,i)=>i)
  const i=(ordered.indexOf(viewIndex)+1)%ordered.length
  if(n===6&&i===8){viewIndex=i;studyTreasure(0);return}
  if(n===4)sphinxView(i)
  else lookAtStop(n,ordered[i])
  if(n!==8||i!==5)xrMenu.message(views[n][n===7?ordered[i]:i])
 })
 xrMenu=createNavigation(rig,{...options,next:advance,stepBack:n===8?()=>marketStep(-1):null,changeView:n===2?walkPyramid:n===12?options.ride.secondary:n===10?options.replay:n===1?options.worlds:changeView,viewLabel:n===2?'Walk':n===10?'Play again':n===1?'More VR':'View'})
}
function init(){
 renderer=new T.WebGLRenderer({antialias:true,alpha:false})
 renderer.xr.enabled=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 renderer.setPixelRatio(Math.min(devicePixelRatio,compact?1.35:1.55))
 const canvas=renderer.domElement;document.getElementById('stage').append(canvas)
 cam=new T.PerspectiveCamera(65,1,.025,400);rig=new T.Group();rig.add(cam)
 resize();window.addEventListener('resize',resize)
 let tap=null
 hands=createHandling({rig,cam,texture,dirty:()=>{
  dirty=true
  if(stop!==8||!inVR())renderer.shadowMap.needsUpdate=true
 },showInfo:(a,b,c)=>inspect(a,b,c),cancelWalk:()=>{walk=0;keys.clear();navigator3D?.cancel()},inVR,items:()=>items,notify:t=>xrMenu?.message(t)})
 canvas.onwheel=e=>{if(!workshop())hands.wheel(e)}
 const touches=new Map()
 canvas.onpointerdown=e=>{
  tap=null;canvas.setPointerCapture(e.pointerId)
  if(workshop()){if(!inVR())workshop().pointer(e,cam,'start');return}
  if(hands.pointerDown(e))return
  navigator3D?.cancel()
  if(stop===2)passageStatus()
  if(stop===8&&e.pointerType==='touch'&&!hands.holding){
   touches.set(e.pointerId,{pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY})
   if(touches.size===2){
    const [a,b]=touches.values()
    // Two fingers can land on either side of a large jar. Only pick up
    // the visible item between them, never trigger the gate or a floor hop.
    ray.setFromCamera({x:(a.clientX+b.clientX)/innerWidth-1,y:1-(a.clientY+b.clientY)/innerHeight},cam)
    const hit=nearest(ray)?.object
    drag=null
    if(hit?.userData.goods?.large&&hands.grab(hit)){
     hands.pointerDown(a);hands.pointerDown(b)
    }
    return
   }
  }
  drag=[e.clientX,e.clientY,yaw,pitch];previewStep(e.clientX,e.clientY)
 }
 canvas.onpointerleave=()=>{workshop()?.pointerLeave();if(navigator3D?.preview(null))dirty=true}
 canvas.onpointermove=e=>{
 if(workshop()){if(!inVR())workshop().pointer(e,cam,'move');return}
 if(hands.pointerMove(e))return
 if(touches.has(e.pointerId)){
  const pt=touches.get(e.pointerId)
  pt.clientX=e.clientX;pt.clientY=e.clientY
 }
 if(!drag){
  if(e.timeStamp-hoveringAt>26){hoveringAt=e.timeStamp;previewStep(e.clientX,e.clientY)}
  return
 }
 if(Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)>6)navigator3D?.preview(null)
 if(stop===12&&!manualLook&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>6){
  drag[2]+=river.follow();drag[3]+=river.dip()
  manualLook=true
 }
 yaw=drag[2]-(e.clientX-drag[0])*.005;pitch=T.MathUtils.clamp(drag[3]-(e.clientY-drag[1])*.005,-1.35,1.35);dirty=true
 }
 // A touch can synthesize a second click over a newly opened dialog.
 // Select on click, once all pointer events for this tap have finished.
 canvas.onpointerup=e=>{
  touches.delete(e.pointerId)
  if(workshop()){if(!inVR())workshop().pointer(e,cam,'release');return}
  if(hands.pointerEnd(e))return
  if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7){
   tap={x:2*e.clientX/innerWidth-1,y:1-e.clientY/innerHeight*2}
  }
  drag=null
 }
 canvas.onclick=()=>{
  if(!tap||inVR())return
  ray.setFromCamera(tap,cam);tap=null;choose()
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{touches.delete(e.pointerId);drag=null;workshop()?.pointer(e,cam,'end');hands.pointerEnd(e)}
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(workshop()){
   if(!inVR())workshop().keydown(e)
   e.stopImmediatePropagation();return
  }
  if(selectedActor&&e.key==='Escape'){e.stopImmediatePropagation();closeRole();return}
  if(hands.key(e)){e.stopImmediatePropagation();e.preventDefault();return}
  if(hands.inspecting)return
  const sign={KeyW:1,KeyS:-1,ArrowUp:1,ArrowDown:-1}[e.code]
  if(stop===8&&sign&&!inVR()&&!e.repeat){
   navigator3D?.cancel()
   betweenFrames.set(e.code,sign)
  }
  keys.add(e.code)
 },true)
 window.addEventListener('keyup',e=>{
  const sign=betweenFrames.get(e.code)
  betweenFrames.delete(e.code)
  if(keys.delete(e.code)&&sign&&stop===8&&!inVR()&&!document.querySelector('dialog[open]'))marketStep(sign)
 })
 window.addEventListener('blur',()=>{keys.clear();walk=0;touches.clear();drag=null;tap=null;workshop()?.editor.finish()})
 tracking=trackedInput(renderer,rig,controllers,hands,{
  clay:()=>workshop()?.xr,
  enabled:()=>!!xrMenu&&!document.body.classList.contains('changing'),
  busy:()=>!!xrMenu?.inspecting,
  market:()=>stop===8,tip:text=>xrMenu?.message(text),
  button:r=>xrMenu?.hover(r),nearest,
  choose:r=>{if(xrMenu){ray.ray.copy(r.ray);choose()}},
  squeeze:()=>{if(selectedActor)closeRole();else if(xrMenu?.inspecting)xrMenu.closeStudy();else if(xrMenu&&![3,5,6,8,9].includes(stop))advance()},
  wave:()=>sailCommand('wave'),onBoat:()=>stop===12&&!paused&&riverTime>0&&riverTime<duration,
  floor:r=>canWalk()&&!xrMenu?.inspecting&&navigator3D.preview(r),
  stride:(x,z)=>{if(canWalk())travel(x*1.08,z*1.08)}
 })
 renderer.xr.addEventListener('sessionstart',()=>{rig.rotation.y=yaw;cam.clearViewOffset()})
 renderer.xr.addEventListener('sessionend',()=>{
  closeRole();tracking.reset();navigator3D?.cancel();clearXR();rig.rotation.y=0;cam.position.set(0,1.58,0)
  if(workshop()){seatAtWheel=false;courtMotion.wheel.close();courtMotion.wheel.open()}
  resize()
 })
 renderer.setAnimationLoop(frame)
}
function travel(dx,dz){
 if(stop===12)return
 navigator3D?.cancel()
 if(mode==='sphinx'&&viewIndex===0){sphinxView(2);return}
 if(stop===7&&(viewIndex===1||viewIndex===2))return
 if([3,5,6,7,8,9].includes(stop)&&viewIndex!==0){viewIndex=0;lens()}
 let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1)),p=rig.position
 const valid=(x,z)=>x>=limits[0]&&x<=limits[1]&&z>=limits[2]&&z<=limits[3]&&!blocked.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
 const x=p.x,z=p.z
 for(let i=0;i<n;i++){if(valid(p.x+dx/n,p.z))p.x+=dx/n;if(valid(p.x,p.z+dz/n))p.z+=dz/n}
 p.y=floorY(p.z);dirty=true
 if(stop===8&&(x!==p.x||z!==p.z))marketTrail.length=0
 if(stop===2){
  if(!inVR()&&!reduced()&&Math.abs(Math.cos(yaw))>.973&&z!==p.z){
   const tilt=Math.sign(Math.cos(yaw))*tiltOnPath(p.z)
   pitch=T.MathUtils.lerp(pitch,tilt,Math.min(1,Math.abs(z-p.z)*.653))
  }
  passageStatus()
 }
 walked+=Math.hypot(x-p.x,z-p.z)
 if(walked>.68){walked=0;soundEffect('step')}
 if(exitZone?.(p)){exitZone=null;walk=0;keys.clear();advance()}
}
window.addEventListener('egypt-caption',e=>xrMenu?.subtitle(e.detail))
function frame(t){
 if(!inVR())return drawFrame(t)
 // WebXR requests its next frame only after this callback returns. A
 // transient error outside the hand loop must not strand the headset.
 try{drawFrame(t)}
 catch(error){dirty=true;reportXRInputError(error)}
}
function drawFrame(t){
 const elapsed=Math.max(0,(t-then)/1000),dt=Math.min(.1,elapsed);then=t
 if(!scene||(preparingMaps||mode==='photo')&&!inVR())return
 const clear=!document.hidden&&!document.querySelector('dialog[open]')&&!document.body.classList.contains('changing')
 if(selectedActor&&!reduced()&&clear){hologram.rotation.y=t*.0013;dirty=true}
 if(clear&&navigator3D?.step(Math.min(.24,elapsed),performance.now()))dirty=true
 const moored=stop===12&&(riverTime>=duration||riverTime===0)
 const crafting=workshop()&&!inVR()
 const live=!crafting&&clear&&charactersOn()&&(courtMotion&&!courtMotion.static||river&&(!paused||moored))
 const clock=timer.step(t,clear,live,!!courtMotion&&!reduced())
 actorTime=clock.cast
 courtTime=clock.ambient
 if(crafting&&clear&&workshop().editor.mode==='kiln'){
  workshop().update(Math.min(.24,elapsed));dirty=true
 }else if(courtMotion&&!crafting&&!document.hidden&&(dirty||inVR()||clear&&!courtMotion.static&&(live||!reduced()||courtMotion.demo?.playing)&&t-lastDraw>=40)){
  courtMotion.update(courtTime,rig.position,renderer,dirty,actorTime,clear?Math.min(.44,(t-lastDraw)*.001):0);lastDraw=t;dirty=true
 }
 if((stop===7&&t-lastShadow>371)||(stop===12&&(dirty||(!paused||live)&&t-lastShadow>230))){
  renderer.shadowMap.needsUpdate=true;lastShadow=t
 }
 const moving=river&&!paused&&clear
 if(moving)riverTime+=clock.delta
 if(river&&(dirty||inVR()||(moving||live)&&t-lastDraw>=33)){
  river.step(riverTime,actorTime,moving?Math.min(.32,(t-lastDraw)*.001):0,rig.position);lastDraw=t
 }
 if(!inVR()&&!document.querySelector('dialog[open]')){
 betweenFrames.clear()
 const key=k=>Number(keys.has(k)),turn=key('ArrowLeft')-key('ArrowRight')
 if(turn){yaw+=turn*dt*1.8;dirty=true}
 let f=walk+key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown'),s=key('KeyD')-key('KeyA')
 if(walk)padStepped=true
 if(f||s)travel((s*Math.cos(yaw)-f*Math.sin(yaw))*dt*2.6,(-s*Math.sin(yaw)-f*Math.cos(yaw))*dt*2.6)
 const track=river&&!manualLook?river.follow(viewIndex,rig):0
 cam.rotation.set(pitch+(river&&!manualLook&&river.dip?river.dip():0),yaw+track,0,'YXZ')
 }
 if(river&&(dirty||lastDraw===t||inVR())){
  river.reflect(renderer,cam,dirty,riverTime);dirty=true
 }
 if(dirty||inVR()){
  if(stop===6)gardenMusic(rig.position.z)
  if(stop===6||stop===5)musician(Math.hypot(rig.position.x+4.09,rig.position.z+33.35))
  if(stop===7)musician(Math.hypot(rig.position.x+4.62,rig.position.z-4.36))
  const detail=stop===8&&inVR()?2.6:compact?6.5:9.5
  for(const prop of scenery)prop.setDetail(prop.parent!==scene||prop.position.distanceTo(rig.position)<(prop.name==='throne'?11:detail))
  for(const adjust of masonryBatches)adjust(rig.position)
  if(courtMotion) courtMotion.reflect?.(renderer,cam,courtTime,rig.position)
 }
 if(inVR()&&xrMenu){
  const xrCam=renderer.xr.getCamera()
  // Three schedules the next XR frame only after this callback returns.
  // Keep rendering the head pose even when a menu or gesture fails.
  try{
   seatVisitor(xrCam)
   xrMenu.working(!!workshop())
   xrMenu.update(xrCam,performance.now(),controllers,hoverRay)
  }catch(error){reportXRInputError(error)}
  try{tracking.frame(t,clock.delta,xrCam)}
  catch(error){reportXRInputError(error)}
 }
 if(dirty||inVR()){renderer.render(scene,cam);dirty=false}
 const quiet=!clear||!!workshop()||!!hands?.inspecting||!!(xrMenu?.inspecting&&!selectedActor)
 soundStage.tick(inVR()?renderer.xr.getCamera():cam,quiet,courtMotion?.royalGift?.stage)
}
let padStepped=false
export function move(d,action='walk'){
 if(action==='step')return marketStep(d)
 if(action==='press'){navigator3D?.cancel();padStepped=false}
 if(action==='end'&&!padStepped)marketStep(d)
 if(action==='end')d=0
 walk=d
}
export function inVR(){return !!renderer?.xr.isPresenting}
window.addEventListener('necklace',()=>{if(inVR())xrMenu?.beads()})
export function exitVR(){return renderer?.xr.getSession()?.end()}
export async function enterVR(){
 if(!await navigator.xr?.isSessionSupported('immersive-vr'))throw Error('No XR')
 if(!renderer)init()
 const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking']})
 // local-floor is only optional above. If the runtime withholds it, close the
 // session instead of leaving the visitor in a headset that never draws.
 try{renderer.xr.setReferenceSpaceType('local-floor');await renderer.xr.setSession(session)}
 catch(error){await session.end().catch(()=>{});throw error}
}
export async function show(n,img,next,note,options){
 closeRole();hands?.release(true);tracking?.reset();clearXR();timer.reset();navigator3D?.cancel()
 // Entering VR from a market link should leave the chosen jar in front
 // of the visitor. Keep the same room, orientation and route history.
 if(n===8&&stop===8&&inVR()&&scene&&navigator3D){
  walk=0;keys.clear();drag=null;rig.rotation.y=yaw
  setupXR(n,options)
  soundStage.enter(n,items)
  if(workshop()){seatAtWheel=true;workshop().open()}
  dirty=true;return
 }
 if(workshop()){courtMotion.wheel.close();seatAtWheel=false;cam.clearViewOffset()}
 marketTrail.length=0
 if(!renderer&&img)return
 if(!renderer)init()
 if(n===3)await document.fonts.load('125px Glyph')
 // The close encounter takes place inside the same hall. Keep its meshes and
 // shadow map when walking up to the king instead of rebuilding them.
 if(stop===6&&n===5&&!inVR()&&scene){
  stop=5;exitZone=null;lookAtStop(5,0);courtMotion.royalGift.request();soundStage.enter(n,items);return
 }
 const releaseModels=await prepareModels(n)
 advance=next;inspect=note;stop=n;viewIndex=0;timer.reset()
 sunset=null;courtMotion?.dispose?.();courtMotion=null;lastDraw=-Infinity
 if(river){river.dispose();river=null}
 manualLook=false
 if(scene){scene.remove(rig);scene.traverse(o=>{if(o.userData.sharedAsset){o.skeleton?.dispose();return}if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.shadow?.dispose();if(o.material&&!Object.values(cache).includes(o.material)){if(!Object.values(cache).includes(o.material.map))o.material.map?.dispose();o.material.dispose()}})}
 releaseModels()
 navigator3D=null;exitZone=null;scene=new T.Scene();scene.add(rig);seed=16;blocked=[];items=[];limits=[-1,1,-1,1];floorY=()=>0;portal=null;drag=null;walk=0;keys.clear()
 const lit=[2,3,5,6,7,8,9,12].includes(n)
 renderer.toneMapping=lit?T.ACESFilmicToneMapping:T.NoToneMapping
 renderer.toneMappingExposure=n===3?1.24:n===6||n===5?1.02:.91
 if(lit)reflections(scene)
 mode=img?'photo':'walk';yaw=0;pitch=-.09
 let [x,z]=({1:[0,-.66],2:[0,-1.55],3:[1.92,.15],6:[0,-4.22],8:[0,-1.8],10:[0,-.42]})[n]||[0,0]
 if(img){
 const picture=new T.Mesh(new T.PlaneGeometry(10,5.625),new T.MeshBasicMaterial({map:texture(img+'.webp')}))
 picture.position.set(0,1.65,-4.7);scene.add(picture)

 }else{
 scene.add(new T.HemisphereLight(0xffe4c4,0xe5a46e,n===2?.54:.4))
 if(n===1||n===10)station(n===10)
 if(n===2)gallery()
 if(n===3){king();yaw=1.54;pitch=-.06}
 if(n===4){plateau();x=19.7;z=42.13;yaw=.506;pitch=.196;viewIndex=-1}
 if(n===6||n===5)court(n===5)
 if(n===7){
  limits=[-11.14,11.14,2.24,10.18];floorY=()=>.201
  riverTime=0;lastDraw=-Infinity
  river=buildNile(scene,{texture,ao,rand,box,shape,block,pick,rod,pot,desertSky})
 }
 if(n===12){
  riverTime=options.ride.moored?duration:0;lastDraw=-Infinity
  paused=options.ride.waiting
  pitch=-.115
  river=buildVoyage(scene,{bake,texture,rand,box,shape,palm,rod,pot,oval,painting,ring,pick,desertSky},rig,options.ride)
 }
 if(n===8){market();pitch=.004}
 if(n===9){
  limits=[-5.018,5.018,-9.167,2.301]
  courtMotion=bakery(scene,{stock,shade,block,pick,ao,texture,advance,box,shape,table,light,sunny,desertSky,merchandise})
 }
 bake()
 }
 if([2,3,4,5,6,7,8,9].includes(n))navigator3D=footsteps(scene,limits,blocked,floorY,rig,takingStep,n,reduced)
 pruneMaterials()
 scenery=scene.children.filter(o=>o.userData.distanceDetail)
 masonryBatches=[]
 if(n===12||n===8)scene.traverse(o=>{if(o.userData.adjustRelief)masonryBatches.push(o.userData.adjustRelief)})
 lens();rig.position.set(x,floorY(z),z);rig.rotation.y=inVR()?yaw:0
 if(angles[n])lookAtStop(n,0)
 if(n===5)courtMotion.royalGift.request()
 if(!inVR())cam.position.set(0,1.58,0)
 else setupXR(n,options)
 await prepareSurfaces()
 soundStage.enter(n,items)
 renderer.shadowMap.needsUpdate=true;dirty=true
}
