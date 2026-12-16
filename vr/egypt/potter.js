// The stall, wheel and keepsake all use the same clay profile and painting.
import * as T from './three.module.min.js'
import {seedRandom} from './masonry.js?v=14'
import {sunMap} from './surfaces.js?v=16'
import {reduced} from './motion.js?v=14'
import {soundEffect} from './music.js?v=14'

import {names,startingShape,validProfile} from './clay-profile.js?v=20'
import {validMarks,loadSigns} from './clay-paint.js?v=20'
import {vessel} from './clay-vessel.js?v=20'
import {studio} from './clay-studio.js?v=20'
import {tray} from './clay-tray.js?v=20'
import {xrStudio} from './clay-xr.js?v=20'

const {PI,sin,cos}=Math
const story='You worked the clay on a wheel. A real pot has to dry before it goes into the kiln. Your time machine skipped the wait! These colors and signs are yours to imagine.'
const key='sophieGizaPot2',legacy='sophieGizaClay1'
let latest=null
try{
 const raw=localStorage.getItem(key)
 if(raw&&raw.length<2000000){
  const data=JSON.parse(raw)
  if(validProfile(data?.shape)&&validMarks(data.marks)&&Number.isFinite(data.spin))latest=data
 }
}catch{}
if(!latest)try{
 // The first version stored just a template. Its white zigzag remains
 // recognizable for children bringing a pot back from that release.
 const old=localStorage.getItem(legacy)
 if(/^[012]$/.test(old)){
  latest={shape:startingShape(+old),spin:0,marks:[
   {tool:'water',ink:0,w:1/18,h:.173,path:[.5,.592]},
   {tool:'rim',ink:0,w:.05,h:.03,path:[.5,.9]}
  ]}
 }
}catch{}

export function homePot(scene,{texture,shade,pick,stock,redraw}){
 if(!latest)return false
 const {shape,marks,spin}=latest
 const item=vessel(texture)
 item.form(shape);item.paintAll(marks);item.fire(1)
 if(marks.length)loadSigns().then(ok=>{
  if(ok&&item.mesh.parent){item.paintAll(marks);redraw()}
 })
 const x=-1.059,y=.854,z=-3.227,title='Your clay '+names[shape.kind]
 item.mesh.position.set(x,y,z);item.mesh.scale.setScalar(1.33);item.mesh.name=title
 item.mesh.rotation.y=spin+.32
 const shadow=shade(x,y,z,.627,.623)
 scene.add(item.mesh,shadow)
 const height=(shape.h+.008)*1.33,d=Math.max(.355,Math.max(...shape.r)*2.72)
 const hit=pick(x,y+.49*height,z,d,height+.02,d,title,story)
 stock(hit,item.mesh,shadow,{keep:true})
 return true
}
// Low bench with a stone pivot, wooden turntable, throwing rib, burnishing
// pebble, wet clay and a water dish. Its sides keep the centre aisle free.
function bench(m,x,z,ao,block,box,scene,texture){
 const rand=seedRandom(4679)
 block(x,z,.93,2.025)
 for(const a of [-1,1]){
  for(const b of [-1,1]){
   m.shaft('teak',x+a*.339,.31,z+b*.843,.078,.616,.067,9)
   ao(x+a*.339,.001,z+b*.843,.42,.38)
  }
  m.box('ebony',x+a*.339,.535,z,.078,.117,1.93)
 }
 for(let j=-2;j<=2;j++)box('worktop',x+j*.182,.621,z,.18,.071,2.01+rand()*.019)
 ao(x,.002,z,1.72,3.58)
 m.shaft('dark',x,.679,z,.216,.049,.151)
 m.shaft('limestone',x,.727,z,.142,.053,.101)
 ao(x,.661,z,.761,.743)
 const y=.658
 // A dish of water and the curved edge of a wooden smoothing tool.
 m.lathe('carmine',x,y,z-.742,[[0,0],[.072,0],[.102,.023],[.136,.087],[.14,.109],[.13,.111],[.119,.079],[.065,.024],[0,.017]],32)
 m.shaft('azure',x,y+.075,z-.742,.117,.007,.118,34)
 m.ring('copper',x,y+.096,z-.742,.136,.004)
 ao(x,y,z-.742,.421,.421)
 m.oval('teak',x+.212,y+.019,z-.691,.05,.014,.155,.42,.01,0,13)
 m.oval('ebony',x+.18,y+.033,z-.768,.012,.002,.016,0,0,0,9)
 m.oval('black',x+.151,y+.019,z-.478,.034,.022,.051,.53,0,0,9)
 for(let i=0;i<2;i++)m.bar('teak',[x-.249+i*.041,y+.009,z-.805],[x-.177+i*.032,y+.009,z-.419],.011,.006,7)
 // Fresh clay on a reed pad, and thumb-sized scraps.
 m.box('teak',x-.205,y+.015,z+.52,.36,.022,.34,.075)
 const clay=new T.DodecahedronGeometry(.158,5)
 const p=clay.attributes.position
 for(let i=0;i<p.count;i++){
  const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
  const k=1+.106*cos(28*a+41*b)*sin(19*c)+.061*sin(54*c+12*a+8*b)
  p.setXYZ(i,a*k,Math.max(-.079,b*.727*k)+.078,c*k)
 }
 clay.computeVertexNormals()
 // The spare clay is a smooth handful with a flattened foot.
 const n=clay.attributes.normal
 for(let i=0;i<n.count;i++){
  const q=new T.Vector3(p.getX(i),p.getY(i)-.081,p.getZ(i)).normalize()
  if(p.getY(i)>.002)n.setXYZ(i,q.x,q.y,q.z)
 }
 const handful=new T.Mesh(clay,new T.MeshStandardMaterial({
  color:0xa15c41,map:texture('white_plaster_rough_01_diff.jpg'),
  normalMap:texture('clay_plaster_nor_gl.jpg',false),normalScale:new T.Vector2(.46,.46),roughness:.636
 }))
 handful.castShadow=handful.receiveShadow=true
 handful.position.set(x-.205,y+.027,z+.525)
 scene.add(handful)
 ao(x-.205,y+.027,z+.525,.398,.39)
 m.nearby(x,z,7.5,()=>{
  for(let i=0;i<34;i++){
   const a=rand()*2*PI,r=.366+rand()*.091
   const u=x+r*sin(a),v=z+r*cos(a),k=.006+rand()**3*.016
   m.oval(i%3?'carmine':'teak',u,y+.003,v,k*.91,k*.36,k*1.41,a,0,0,6)
  }
 })
}

export function pottersWheel(scene,{m,box,ao,stock,shade,block,texture,pick,redraw,lift,focus,leave,inVR}){
 const x=-2.31,z=-1.126,y=.826
 bench(m,x,z,ao,block,box,scene,texture)
 const wheel=new T.Group()
 wheel.position.set(x,y,z)
 const disk=new T.Mesh(new T.CylinderGeometry(.332,.326,.074,52),new T.MeshStandardMaterial({
  map:sunMap(texture,'worktop'),normalMap:sunMap(texture,'worktop-n',false),normalScale:new T.Vector2(.29,.29),color:0xd8c8ae,roughness:.72
 }))
 disk.position.y=-.037;disk.castShadow=disk.receiveShadow=true;wheel.add(disk)
 const groove=new T.MeshStandardMaterial({color:0x543427,roughness:.86})
 for(const [r,h] of [[.296,-.0009],[.319,-.0009],[.329,-.027],[.329,-.043]]){
  const ring=new T.Mesh(new T.TorusGeometry(r,.0029,4,56),groove)
  ring.rotation.x=.5*PI;ring.position.y=h;wheel.add(ring)
 }

 const item=vessel(texture),mesh=item.mesh,shadeSpot=shade(x,y,z,.526,.526)
 mesh.position.set(x,y,z);mesh.rotation.y=PI/2;mesh.name='Clay on a wheel'
 scene.add(wheel,mesh,shadeSpot)
 let active=false,disposed=false,spin=0,firing=0,web=null,xr=null,layout=''
 const hit=pick(x,y+.16,z,.322,.335,.322,'Potter’s wheel',story,enter)
 pick(x,y-.035,z,.606,.084,.606,'Turn the wheel','',enter)
 pick(x-.205,.765,z+.523,.325,.247,.295,'Spare clay','',()=>{
  if(hit.userData.away||editor.mode==='kiln')return
  if(editor.mode==='ready')newPot()
  enter()
 })
 const editor=studio(item,{refresh,draw:redraw,turn,action,feedback:()=>soundEffect('dough')})
 const ray=new T.Raycaster()
 function turn(amount){
  spin=(spin+amount)%(PI*2)
  mesh.rotation.y=PI/2+spin;wheel.rotation.y=spin;redraw(true)
 }
 function enter(){
  if(!active&&!hit.userData.away)window.dispatchEvent(new Event('make-pot'))
 }
 function refresh(){
  if(!active)return
  const state=editor.state
  if(inVR()){
   xr?.refresh(state)
   return
  }
  web?.show(state)
  if(layout!==state.mode){
   layout=state.mode;focus()
  }
 }
 function open(){
  if(hit.userData.away)return
  active=true;layout=''
  if(inVR()){
   web?.hide()
   xr??=xrStudio(wheel.position,item,editor,slot=>lift(hit,slot))
   xr.show()
  }else{
   xr?.hide()
   web??=tray(editor.commit)
  }
  refresh()
  loadSigns().then(ok=>{
   if(disposed||!ok)return
   web?.thumbnails();editor.repaint();refresh();redraw()
  })
 }
 function close(){
  editor.finish();active=false;web?.hide();xr?.hide()
 }
 function newPot(){
  const kind=(editor.state.shape.kind+1)%3
  delete hit.userData.goods
  hit.userData.title='Potter’s wheel';mesh.name='Clay on a wheel'
  hit.position.set(x,y+.16,z);hit.scale.setScalar(1)
  spin=0;turn(0);editor.reset(kind)
 }
 function action(id){
  if(id==='fire'){
   firing=0;soundEffect('dough')
   if(reduced())update(2)
   redraw()
  }else if(id==='new')newPot()
  else if(id==='lift'||id==='leave'){
   if(editor.mode==='kiln')return
   close();leave(id==='lift'?hit:null)
  }
 }
 function update(dt){
  if(editor.mode!=='kiln')return
  firing=Math.min(1,firing+(reduced()?1:dt/1.24))
  item.fire(firing)
  mesh.rotation.y=PI/2+spin+(reduced()?0:2*PI*T.MathUtils.smootherstep(firing,0,1))
  if(firing<1){redraw();return}
  turn(0);item.finish()
  const {shape,marks}=editor.state
  latest={shape,marks,spin}
  let saved=false
  try{
   localStorage.setItem(key,JSON.stringify(latest));saved=true
   localStorage.setItem(legacy,String(shape.kind))
  }catch{}
  mesh.name=hit.userData.title='Your clay '+names[shape.kind]
  stock(hit,mesh,shadeSpot,{market:true})
  soundEffect('gift');editor.ready(saved)
 }
 function frameCamera(cam,rig){
  if(!active||inVR()||!web)return
  const rect=web.bounds()
  const d=.81,eye=.428,tilt=-Math.atan2(eye-.171,d)
  rig.position.set(x+d,0,z);rig.rotation.y=0
  cam.position.set(0,y+eye,0)
  cam.rotation.set(tilt,PI/2,0,'YXZ')
  const pixels=Math.max(130,Math.min((rect.height-8)/.478,(rect.width-34)/.436))
  cam.fov=2*Math.atan(innerHeight/(2*pixels*Math.hypot(d,eye-.171)))*180/PI
  cam.setViewOffset(innerWidth,innerHeight,(innerWidth-rect.right-rect.left)*.5,(innerHeight-rect.bottom-rect.top)*.5,innerWidth,innerHeight)
  cam.updateWorldMatrix(true,false)
  return tilt
 }
 function pointer(e,cam,phase){
  const id=e.pointerId
  if(phase==='end'){editor.end(id);return}
  const hover=phase==='move'&&!editor.active&&editor.mode==='shape'&&e.pointerType==='mouse'&&!e.buttons
  if(!hover&&phase!=='start'&&!editor.gesture(id))return
  ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam)
  if(hover){
   if(item.guide(item.contact(ray)?.v))redraw()
   return
  }
  const contact=phase==='start'||editor.mode==='paint'?item.contact(ray):null
  const pt=ray.ray.at((x-ray.ray.origin.x)/ray.ray.direction.x,new T.Vector3())
  const pos={x:z-pt.z,y:pt.y-y}
  if(phase==='start'){
   if(editor.mode==='ready'){
    if(contact)editor.commit('lift')
    return
   }
   editor.begin(id,contact,pos)
  }else{
   editor.move(id,pos,contact)
   if(phase==='release')editor.end(id)
  }
 }
 function keydown(e){
  const cmd=e.key==='Escape'?'leave':e.key==='ArrowLeft'?'left':e.key==='ArrowRight'?'right':
   (e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'?(e.shiftKey?'redo':'undo'):null
  if(cmd){editor.commit(cmd);e.preventDefault()}
 }
 return {open,close,update,frameCamera,pointer,keydown,editor,
  pointerLeave(){if(!editor.active&&item.guide())redraw()},
  get active(){return active},get xr(){return active?xr:null},get formed(){return editor.mode==='ready'},
  get center(){return wheel.position},
  dispose(){disposed=true;web?.dispose();xr?.dispose()}
 }
}
