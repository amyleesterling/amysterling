import * as T from './three.module.min.js'
import {GLTFLoader} from './GLTFLoader.js'
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),zAxis=new T.Vector3(0,0,-1)
const loader=new GLTFLoader()
// Detect a raised hand moving left, right and back again. Keep a fixed
// sideways axis for the gesture so turning the head cannot fake a wave.
// Positions are expressed in the tracking space, independent of the boat.
export function waveDetector(){
 let active=false,lastTime=0,first=0,busyUntil=0,dir=0,peak=0,reversals=0
 const origin=V(),right=V(),sample=V()
 function reset(){active=false;dir=0;reversals=0;peak=0}
 function update(time,pose,head,orientation,free=true){
  if(!free||time<busyUntil||!pose||pose.y<head.y-.438||pose.y>head.y+.58){
   reset();return false
  }
  if(time-lastTime>.245||time-first>1.95)reset()
  lastTime=time
  if(!active){
   right.set(1,0,0).applyQuaternion(orientation)
   right.y=0;right.normalize()
   first=time;origin.copy(pose);active=true
   return false
  }
  sample.subVectors(pose,origin)
  const x=sample.dot(right)
  if(Math.abs(sample.y)>.267||sample.lengthSq()-x*x>.128){reset();return false}
  if(!dir){
   if(Math.abs(x)<.048)return false
   dir=Math.sign(x);peak=x
   return false
  }
  if((x-peak)*dir>0){peak=x;return false}
  if((peak-x)*dir<.074)return false
  peak=x;reversals++;dir=-dir
  if(reversals<2||time-first<.23)return false
  reset();busyUntil=time+1.4
  return true
 }
 return {update,reset}
}
function drawPalm(handedness,slot){
 const check=slot.source
 loader.load(new URL('estate/hands/'+handedness+'.glb',import.meta.url).href,gltf=>{
  const root=gltf.scene,skin=root.getObjectByProperty('isSkinnedMesh',true)
  if(!skin)return
  skin.frustumCulled=false
  skin.material=new T.MeshStandardMaterial({color:0x91d7cb,emissive:0x133539,metalness:.17,roughness:.41,transparent:true,opacity:.64,depthWrite:false})
  skin.renderOrder=61
  root.visible=false
  if(slot.source!==check)return
  slot.hand.add(root)
  slot.model=root;slot.bones=skin.skeleton.bones
 },undefined,()=>{})
}
const get=(s,name)=>s.hand.joints[name]?.visible?s.hand.joints[name]:null
const tmp=V(),point=V(),wavePoint=V(),pinchWorld=V()
export function updatePose(s){
 const hand=!!s.source?.hand
 if(hand){
  const a=get(s,'index-finger-tip'),b=get(s,'thumb-tip'),palm=get(s,'wrist')
  if(s.model)s.model.visible=!!(palm&&a&&b)
  if(!a||!b||!palm||!s.hand.visible)return false
  for(const bone of s.bones||[]){
   const joint=get(s,bone.name)
   if(joint){bone.position.copy(joint.position);bone.quaternion.copy(joint.quaternion)}
  }
  s.span=a.position.distanceTo(b.position)
  s.position.lerpVectors(a.position,b.position,.5)
  s.quaternion.copy(palm.quaternion)
  s.forward.subVectors(s.position,palm.position).normalize()
  const tip=get(s,'middle-finger-tip')
  wavePoint.lerpVectors(palm.position,tip?.position||a.position,.77)
 }else{
  const origin=s.grip.visible?s.grip:s.controller
  if(!origin.visible||!s.source)return false
  s.quaternion.copy(origin.quaternion)
  s.forward.copy(zAxis).applyQuaternion(s.quaternion)
  s.position.copy(origin.position).addScaledVector(s.forward,.087)
  wavePoint.copy(s.position).addScaledVector(s.forward,.081)
 }
 return true
}
export function trackedInput(renderer,rig,controllers,carrying,tools){
 const xr=renderer.xr,ray=new T.Raycaster(),slots=[]
 const cancel=s=>{
  if(carrying.hand===s)carrying.release()
  s.pinched=false;s.pressed=null;s.suppress=0;s.wave.reset()
  s.dot.visible=s.beam.visible=false
 }
 const pointRay=s=>{
  if(!s.controller.visible)return null
  s.controller.updateWorldMatrix(true,false)
  ray.setFromXRController(s.controller)
  return ray
 }
 function grab(s,kind){
  if(!xr.isPresenting||!tools.enabled()||!updatePose(s)||carrying.holding||tools.busy())return false
  const r=pointRay(s)
  rig.updateWorldMatrix(true,false)
  const close=carrying.closest(pinchWorld.copy(s.position).applyMatrix4(rig.matrixWorld))
  if(!close&&r&&tools.button(r))return false
  const target=close||(r&&tools.nearest(r))
  const hit=target?.object||target
  if(!hit?.userData.goods||(!close&&target.distance>5))return false
  if(!carrying.grab(hit,s))return false
  s.pressed=kind;s.suppress=performance.now()+550;s.wave.reset()
  s.source?.gamepad?.hapticActuators?.[0]?.pulse?.(.28,48)?.catch?.(()=>{})
  return true
 }
 function letGo(s,kind){
  if(s.pressed!==kind)return
  s.pressed=null;s.suppress=performance.now()+375
  if(carrying.hand===s)carrying.release()
 }
 for(let i=0;i<2;i++){
  const controller=xr.getController(i),grip=xr.getControllerGrip(i),hand=xr.getHand(i)
  rig.add(controller,grip,hand);controllers.push(controller)
  const beam=new T.Line(new T.BufferGeometry().setFromPoints([V(),zAxis]),new T.LineBasicMaterial({color:0xffdb89,transparent:true,opacity:.52}))
  const dot=new T.Mesh(new T.RingGeometry(.65,1,24),new T.MeshBasicMaterial({color:0xffe6a6,transparent:true,opacity:.92,side:T.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false}))
  dot.renderOrder=958;controller.add(beam,dot)
  beam.visible=dot.visible=false
  const s={controller,grip,hand,beam,dot,wave:waveDetector(),position:V(),forward:V(),quaternion:Q(),pinched:false,source:null,suppress:0,pressed:null,index:i,lock:false}
  slots.push(s)
  controller.addEventListener('connected',e=>{
   s.source=e.data
   if(s.source?.hand)drawPalm(s.source.handedness==='left'?'left':'right',s)
  })
  controller.addEventListener('disconnected',()=>{
   cancel(s);s.source=null
   if(s.model){
    s.model.removeFromParent()
    s.model.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.skeleton?.dispose()})
    s.bones=null;s.model=null
   }
  })
  for(const kind of ['select','squeeze']){
   controller.addEventListener(kind+'start',()=>{
    if(s.source?.hand)return
    grab(s,kind)
   })
   controller.addEventListener(kind+'end',()=>letGo(s,kind))
  }
  controller.addEventListener('select',()=>{
   if(!xr.isPresenting||s.pinched||s.pressed||carrying.hand===s||performance.now()<s.suppress)return
   if(pointRay(s))tools.choose(ray)
  })
  controller.addEventListener('squeeze',()=>{
   if(s.source?.hand||!xr.isPresenting||carrying.holding||s.pressed||performance.now()<s.suppress)return
   tools.squeeze()
  })
 }
 const side=V(),heading=V()
 function frame(t,dt,camera){
  let previewed=false
  for(const s of slots){
   if(!updatePose(s)){
    s.beam.visible=s.dot.visible=false
    s.wave.reset();carrying.lost(s,dt)
    if(!carrying.hand){s.pinched=false;s.pressed=null}
    continue
   }
   const isHand=!!s.source.hand
   if(isHand){
    if(!s.pinched&&s.span<.021){
     s.pinched=true
     if(!grab(s,'pinch')&&pointRay(s)&&!carrying.holding){
      // Some browsers send only joint poses for a pinch. Deliver one
      // selection here, then suppress the browser's duplicate select.
      if(performance.now()>s.suppress)tools.choose(ray)
      s.suppress=performance.now()+400
     }
    }else if(s.pinched&&s.span>.035){
     s.pinched=false;letGo(s,'pinch')
     s.suppress=performance.now()+220
    }
   }
   if(carrying.hand===s)carrying.updateGrip(s)
   if(tools.onBoat()){
    const raised=!s.pressed&&!s.pinched&&!s.source.gamepad?.buttons?.some(b=>b.pressed)
    if(s.wave.update(t*.001,wavePoint,camera.position,camera.quaternion,raised))tools.wave()
   }else s.wave.reset()
   const axes=s.source.gamepad?.axes
   if(axes?.length>=2&&!tools.busy()&&tools.enabled()){
    const x=axes[axes.length-2],y=axes[axes.length-1]
    if(Math.hypot(x,y)<.34)s.lock=false
    if(!s.lock&&Math.hypot(x,y)>.73){
     s.lock=true
     heading.copy(zAxis).applyQuaternion(camera.quaternion);heading.y=0;heading.normalize()
     side.set(-heading.z,0,heading.x)
     tmp.copy(heading).multiplyScalar(-y).addScaledVector(side,x).applyQuaternion(rig.quaternion)
     tools.stride(tmp.x,tmp.z)
    }
   }
   const r=pointRay(s)
   s.beam.visible=!!r&&carrying.hand!==s&&!s.pinched
   s.dot.visible=false
   if(!s.beam.visible)continue
   const menu=tools.button(r),hit=!menu&&tools.nearest(r)
   const onItem=hit?.distance<5&&hit.object.userData.goods
   const length=menu?.distance??hit?.distance??2.6
   s.beam.scale.z=Math.min(length,5.5)
   s.beam.material.opacity=isHand?.29:.53
   if(onItem||menu){
    s.dot.visible=true
    s.dot.position.z=-length+.012
    s.dot.scale.setScalar(Math.max(.007,.008*length))
   }
   if(!menu&&!hit&&!previewed&&!carrying.holding)previewed=tools.floor(r.ray)
  }
  if(!previewed)tools.floor(null)
 }
 return {slots,frame,reset(){for(const s of slots)cancel(s)}}
}
