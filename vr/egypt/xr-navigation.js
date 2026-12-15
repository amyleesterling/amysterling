// A short row below the horizon, independent of the browser's HTML controls.
// Keep a stable bearing during small head motions so targets stay easy to hit.
import * as T from './three.module.min.js'

export function createNavigation(rig,{action,destination,previous,next,exit,changeView,ride,viewLabel='View'}){
 const root=new T.Group(),bar=new T.Group()
 rig.add(root);root.add(bar)
 bar.position.set(0,-.57,-1.48)
 bar.rotation.x=-.35
 let buttons=[]
 let tag,expires=0,turnStart=null,initial=true
 function tile(text,sub,width,height,gold){
  const c=document.createElement('canvas')
  c.width=Math.round(width*1400);c.height=Math.round(height*1400)
  const g=c.getContext('2d'),w=c.width,h=c.height
  g.fillStyle=gold?'#ffd584':'#19242bf2';g.strokeStyle='#ffda96';g.lineWidth=5
  g.beginPath();g.roundRect(4,4,w-8,h-8,h*.36);g.fill();g.stroke()
  g.fillStyle=gold?'#211509':'#ffefd0';g.textAlign='center';g.textBaseline='middle'
  g.font='bold '+Math.floor(h*.38)+'px Arial';g.fillText(text,w*.5,h*(sub?.35:.5),w*.85)
  if(sub){g.font='bold '+Math.floor(h*.24)+'px Arial';g.fillText(sub,w*.5,h*.73,w*.85)}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false})
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),mat)
  mesh.renderOrder=1000;bar.add(mesh)
  return mesh
 }
 function add(text,sub,width,fn,gold=false){
  const mesh=tile(text,sub,width,.146,gold)
  mesh.userData.click=fn
  buttons.push(mesh)
 }
 add(exit?'Exit VR':'← Back','',.244,previous)
 if(changeView)add(ride?.label||viewLabel,'',ride||viewLabel.length>5 ? .278 : .22,changeView)
 add(action+(action==='Next'?' →':''),action==='Play again'?'':destination,.322,next,true)
 let x=-buttons.reduce((v,b)=>v+b.geometry.parameters.width+.028,-.028)/2
 for(const b of buttons){
  const w=b.geometry.parameters.width
  b.position.x=x+w/2;x+=w+.028
 }
 const travelButtons=buttons
 let inspection=null
 // The buttons keep the same height and aiming distance in the collection.
 // The object stays at eye level, so children need not reach up to a high shelf.
 function closeStudy(){
  if(!inspection)return
  inspection.remove()
  inspection=null
  for(const mesh of buttons)remove(mesh)
  buttons=travelButtons
  for(const mesh of buttons)mesh.visible=true
  if(tag){remove(tag);tag=null}
 }
 function study({index,items,show}){
  closeStudy()
  for(const mesh of buttons)mesh.visible=false
  buttons=[]
  let object=null,seq=0
  const holder=new T.Group()
  holder.name='Treasure in hand'
  holder.position.set(0,.008,-.91)
  root.add(holder)
  const clear=()=>{
   seq++
   if(object){
    holder.remove(object)
    // Collection sculptures share the scene's GPU buffers. Hand-crafted
    // objects have a one-off geometry and material just for this inspection.
    if(object.isMesh){object.geometry.dispose();object.material.dispose()}
    object=null
   }
  }
  inspection={remove(){clear();holder.removeFromParent()}}
  const label=text=>{
   if(tag)remove(tag)
   tag=tile(text,'',1.041,.103,false)
   tag.position.y=.159;expires=Infinity
  }
  async function view(change){
   clear()
   const ticket=seq
   index=(index+change+items.length)%items.length
   const item=items[index]
   label('Opening '+item.title+'…')
   try{
    const art=await show(item,()=>ticket===seq)
    if(seq!==ticket)return
    if(!art)throw Error('missing')
    object=art
    const size=.44/Math.hypot(...art.extent)
    art.scale.setScalar(size)
    art.position.y=-art.extent[1]*size*.5
    art.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
    holder.rotation.set(art.extent[1]/Math.max(...art.extent)<.34?.74:.172,.4,0,'XYZ')
    holder.add(art)
    label((index+1)+' / '+items.length+'    '+item.title)
   }catch{
    if(seq===ticket)label('Couldn’t load this treasure. Try the next one.')
   }
  }
  add('←','',.163,()=>view(-1))
  add('Turn','',.206,()=>{holder.rotation.y+=Math.PI/4})
  add('Tilt','',.181,()=>{holder.rotation.x+=Math.PI/6})
  add('→','',.163,()=>view(1))
  add('Done','',.21,closeStudy,true)
  let left=-buttons.reduce((v,b)=>v+b.geometry.parameters.width+.024,-.024)/2
  for(const b of buttons){
   const w=b.geometry.parameters.width
   b.position.x=left+w/2;left+=w+.024
  }
  view(0)
 }
 function remove(mesh){
  mesh.removeFromParent();mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()
 }
 const facing=new T.Vector3()
 return {
  update(camera,now,controllers,raycaster){
   if(tag&&now>=expires){remove(tag);tag=null}
   root.position.copy(camera.position)
   facing.set(0,0,-1).applyQuaternion(camera.quaternion)
   const yaw=Math.atan2(-facing.x,-facing.z)
   const turned=Math.cos(yaw-root.rotation.y)<.25&&Math.abs(facing.y)<.8
   if(!turned)turnStart=null
   else turnStart??=now
   if(initial||(turned&&now-turnStart>600)){
    root.rotation.y=yaw;initial=false;turnStart=null
   }
   root.updateWorldMatrix(true,true)
   for(const b of buttons)b.scale.setScalar(1)
   for(const controller of controllers){
    if(!controller.visible)continue
    controller.updateWorldMatrix(true,false)
    raycaster.setFromXRController(controller)
    const hit=raycaster.intersectObjects(buttons,false)[0]
    if(hit)hit.object.scale.setScalar(1.07)
   }
  },
  study,closeStudy,
  get inspecting(){return !!inspection},
  select(raycaster){
   const hit=raycaster.intersectObjects(buttons,false)[0]
   if(!hit)return !!inspection
   hit.object.userData.click()
   return true
  },
  sailing(label,destination){
   if(!ride||inspection)return
   for(const [b,text,sub,gold] of [[buttons[1],label,'',false],[buttons[2],'Next →',destination,true]]){
    const replacement=tile(text,sub,b.geometry.parameters.width,.146,gold)
    b.material.map.dispose();b.material.dispose()
    b.material=replacement.material
    replacement.removeFromParent();replacement.geometry.dispose()
   }
  },
  message(text){
   if(inspection)return
   if(tag)remove(tag)
   tag=tile(text,'',.76,.115,false)
   tag.position.y=.155
   expires=performance.now()+2800
  },
  dispose(){
   closeStudy()
   for(const b of buttons)remove(b)
   if(tag)remove(tag)
   root.removeFromParent()
  }
 }
}
