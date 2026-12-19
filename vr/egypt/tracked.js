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
// A child can wrap their fingers around a nearby object without bringing
// thumb and index together. Size the gesture to the person's own knuckles.
const fingers=['index','middle','ring','pinky'].map(id=>[id+'-finger-tip',id+'-finger-phalanx-proximal'])
function curled(s){
 const wrist=get(s,'wrist').position
 // A grip around a jar leaves the fingertips a little beyond the
 // knuckles. Ignore an outstretched pointing finger and collapsed joints.
 const limit=s.closed?1.43:1.24
 let count=0
 for(const [tip,base] of fingers){
  const end=get(s,tip),knuckle=get(s,base)
  if(!end||!knuckle)continue
  const lengthSq=wrist.distanceToSquared(knuckle.position)
  if(lengthSq<.03**2||end.position.distanceToSquared(knuckle.position)<.01**2)continue
  const bent=wrist.distanceToSquared(end.position)<lengthSq*limit*limit
  if(tip==='index-finger-tip'){
   if(!bent)return false
  }else if(bent)count++
 }
 return count>=2
}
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
let lastFault=-Infinity
export function reportXRInputError(error){
 const now=performance.now()
 if(now-lastFault<3000)return
 lastFault=now
 console.error('Skipped a VR input update. Tracking will retry on the next frame.',error)
}
export function trackedInput(renderer,rig,controllers,carrying,tools){
 const xr=renderer.xr,ray=new T.Raycaster(),slots=[]
 let hinted=false
 const cancel=s=>{
  tools.clay?.()?.cancel(s);s.crafting=s.lastStudio=null
  carrying.releaseHand(s);s.lock=false
  s.pinched=s.closed=false;s.pressed=s.native=s.focus=null;s.suppress=s.reaching=s.openTime=0;s.wave.reset()
  s.dot.visible=s.beam.visible=false
 }
 const pointRay=s=>{
  if(!s.controller.visible)return null
  s.controller.updateWorldMatrix(true,false)
  ray.setFromXRController(s.controller)
  return ray
 }
 const nearPoint=s=>pinchWorld.copy(s.position).applyMatrix4(rig.matrixWorld)
 const nearHit=s=>carrying.closest(nearPoint(s),s.source.hand&&tools.market() ? .127 : .097)
 const margin=new T.Box3()
 function grab(s,kind,direct=false){
  if(!xr.isPresenting||!tools.enabled()||!updatePose(s)||carrying.isHolding(s)||tools.busy())return false
  const r=direct?null:pointRay(s)
  rig.updateWorldMatrix(true,false)
  if(carrying.holding){
   // A free hand can deliberately step back with a jar. Suppress other
   // menu actions while trying for the second grip.
   const control=kind==='squeeze'||!r?null:tools.button(r)?.object
   if(control?.userData.stepBack)control.userData.click()
   else if(!carrying.join(s,r))return false
  }else{
   const close=nearHit(s)
   // With a controller, grab the highlighted object even when the grip
   // brushes a different basket. With tracked fingers, direct touch wins.
   if(r&&(!close||!s.source.hand)&&tools.button(r))return false
   const aim=r&&tools.nearest(r)
   let pointed=aim?.object.userData.goods&&aim.distance<=carrying.reach(aim.object)?aim.object:null
   // Closing a pinch moves the hand ray. Keep the last highlighted piece
   // only for a tiny miss, never through a control, person or another hit.
   const recent=s.focus?.userData.goods?.touchBounds
   if(!aim&&r&&recent&&!s.focus.userData.away&&performance.now()<s.focusUntil&&
      recent.distanceToPoint(r.ray.origin)<=carrying.reach(s.focus)&&
      r.ray.intersectsBox(margin.copy(recent).expandByScalar(.085)))pointed=s.focus
   const hit=s.source.hand?close||pointed:pointed||close
   if(!hit||!carrying.grab(hit,s))return false
  }
  s.focus=null;s.reaching=0;s.pressed=kind;s.suppress=performance.now()+550;s.wave.reset()
  s.source?.gamepad?.hapticActuators?.[0]?.pulse?.(.28,48)?.catch?.(()=>{})
  return true
 }
 function letGo(s,kind){
  if(s.pressed!==kind)return
  s.pressed=null;s.suppress=performance.now()+375
  carrying.releaseHand(s)
 }
 for(let i=0;i<2;i++){
  const controller=xr.getController(i),grip=xr.getControllerGrip(i),hand=xr.getHand(i)
  rig.add(controller,grip,hand);controllers.push(controller)
  const beam=new T.Line(new T.BufferGeometry().setFromPoints([V(),zAxis]),new T.LineBasicMaterial({color:0xffdb89,transparent:true,opacity:.52}))
  const dot=new T.Mesh(new T.RingGeometry(.65,1,24),new T.MeshBasicMaterial({color:0xffe6a6,transparent:true,opacity:.92,side:T.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false}))
  dot.renderOrder=958;controller.add(beam,dot)
  beam.visible=dot.visible=false
  const s={controller,grip,hand,beam,dot,wave:waveDetector(),position:V(),forward:V(),quaternion:Q(),pinched:false,source:null,suppress:0,pressed:null,index:i,lock:false,
   native:null,closed:false,reaching:0,focus:null,focusUntil:0,openTime:0}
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
    // WebXR can recognize a pinch even if estimated fingertip centers
    // never cross the joint threshold. One signal owns each pickup.
    if(s.source?.hand){
     if(!tools.market()||tools.clay?.()||s.native||tools.busy()||!tools.enabled())return
     if(s.pressed&&s.pressed!=='pinch')return
     if(carrying.isHolding(s)||((!s.pinched||s.reaching>0)&&grab(s,'pinch'))){
      s.native=kind;s.pinched=true;s.openTime=0
     }else if(!s.pinched&&updatePose(s)&&carrying.closest(nearPoint(s),.31)){
      // Native pinch just short of a shelf. Allow contact to complete
      // it, but don't capture a pinch aimed at the navigation controls.
      const r=pointRay(s)
      if(!r||(!tools.button(r)&&!tools.nearest(r))){
       s.native=kind;s.pinched=true;s.openTime=0;s.reaching=.44
      }
     }
     return
    }
    const clay=tools.clay?.()
    if(clay){
     if(s.crafting||!tools.enabled()||carrying.holding||!updatePose(s))return
     s.crafting=kind;s.suppress=performance.now()+400
     clay.trigger(s,pointRay(s),kind,true)
     return
    }
    grab(s,kind)
   })
   controller.addEventListener(kind+'end',()=>{
    if(s.native===kind){
     s.native=null;s.openTime=0;letGo(s,'pinch')
     // The end event may precede the first open joint sample.
     s.pinched=true;s.reaching=0
     return
    }
    if(s.crafting===kind){
     s.crafting=null;s.suppress=performance.now()+375
     if(carrying.isHolding(s))carrying.releaseHand(s)
     tools.clay?.()?.trigger(s,null,kind,false);return
    }
    letGo(s,kind)
   })
  }
  controller.addEventListener('select',()=>{
   if(!xr.isPresenting||s.crafting||s.pinched||s.pressed||carrying.holding||performance.now()<s.suppress)return
   const clay=tools.clay?.()
   if(clay){
    if(!s.source?.hand&&tools.enabled()){
     clay.trigger(s,pointRay(s),'select',true);clay.trigger(s,null,'select',false)
     if(carrying.isHolding(s))carrying.releaseHand(s)
     s.suppress=performance.now()+375
    }
    return
   }
   if(pointRay(s))tools.choose(ray)
  })
  controller.addEventListener('squeeze',()=>{
   if(tools.clay?.()||s.crafting||s.source?.hand||!xr.isPresenting||carrying.holding||s.pressed||performance.now()<s.suppress)return
   tools.squeeze()
  })
 }
 // Bare hands can also bracket a big pot and lift it. A deliberate rise
 // of BOTH open hands is required, so simply reaching past a stall is safe.
 const aWorld=V(),bWorld=V()
 let cradle=null
 function cradleLift(){
  const [a,b]=slots
  const ready=a.tracked&&b.tracked&&a.source?.hand&&b.source?.hand
  if(cradle?.held){
   if(carrying.isHolding(a)&&carrying.isHolding(b)){
    if(!ready)return // allow normal tracking grace before letting go
    const separated=a.position.distanceTo(b.position)>cradle.gap+.13
    if(!separated)return
   }
   for(const s of slots){
    if(s.pressed==='cradle'){s.pressed=null;s.suppress=performance.now()+410}
   }
   if(carrying.active===cradle.hit)carrying.release()
   cradle=null;return
  }
  if(!ready||carrying.holding||!tools.market()||tools.busy()||!tools.enabled()||
     a.pinched||b.pinched||a.closed||b.closed||a.span<.034||b.span<.034){cradle=null;return}
  const gap=a.position.distanceTo(b.position)
  if(gap<.18||gap>1.16||Math.abs(a.position.y-b.position.y)>.23){cradle=null;return}
  rig.updateWorldMatrix(true,false)
  aWorld.copy(a.position).applyMatrix4(rig.matrixWorld)
  bWorld.copy(b.position).applyMatrix4(rig.matrixWorld)
  const hit=carrying.closest(aWorld)
  if(!hit?.userData.goods.large||carrying.closest(bWorld)!==hit){cradle=null;return}
  // Require hands on opposite sides in the horizontal plane, regardless
  // of which way the visitor is facing in the actual room.
  const c=hit.position
  if((aWorld.x-c.x)*(bWorld.x-c.x)+(aWorld.z-c.z)*(bWorld.z-c.z)>-.006){cradle=null;return}
  if(cradle?.hit!==hit){
   cradle={hit,ay:a.position.y,by:b.position.y}
   tools.tip('Lift both hands together')
   return
  }
  if(Math.min(a.position.y-cradle.ay,b.position.y-cradle.by)<.054)return
  if(!carrying.grab(hit,a))return
  if(!carrying.join(b,null,true)){carrying.release(true);cradle=null;return}
  cradle.held=true;cradle.gap=gap
  for(const s of slots){s.pressed='cradle';s.wave.reset();s.beam.visible=s.dot.visible=false}
 }
 const side=V(),heading=V()
 function missing(s,clay,dt){
  s.tracked=false
  s.beam.visible=s.dot.visible=false
  s.wave.reset()
  carrying.lost(s,dt)
  // A closed pinch seen again after an occlusion isn't a new press.
  // Wait for it to open before grabbing or activating anything else.
  s.focus=null;s.reaching=0
  if(!carrying.isHolding(s)){s.pressed=s.native=null;s.lock=false}
  if(clay){s.crafting=null;s.lastStudio=null;clay.cancel(s)}
 }
 function sample(s,t,dt,camera,clay,previewed){
  s.tracked=updatePose(s)
  if(!s.tracked)return missing(s,clay,dt)
  const isHand=!!s.source.hand
  if(clay){
   if(clay!==tools.clay?.()||!tools.enabled())return
   if(carrying.holding){
    s.beam.visible=s.dot.visible=false
    if(carrying.isHolding(s)){
     if(isHand&&s.span>.035){
      carrying.releaseHand(s);s.pinched=false;clay.cancel(s)
     }else carrying.updateGrip(s)
    }
    return
   }
   // A pinch that opened the wheel is still down. Don't stamp with
   // that same pinch on the first frame after the view changes.
   if(isHand&&s.pinched&&s.lastStudio!==clay&&s.span<.035)return
   s.lastStudio=clay
   const tip=isHand?pinchWorld.copy(get(s,'index-finger-tip').position).applyMatrix4(rig.matrixWorld):null
   if(isHand)s.pinched=s.span<(s.pinched?.035:.021)
   clay.frame(s,pointRay(s),tip)
   s.wave.reset()
   if(isHand)s.suppress=performance.now()+250
   return
  }
  s.lastStudio=null
  const market=isHand&&tools.market()&&tools.enabled()&&!tools.busy()
  if(s.native){
   // Some devices lose the end event after a tracking interruption.
   // Require a sustained, clearly open hand before overriding the device.
   s.openTime=s.span>.05&&!curled(s) ? s.openTime+Math.min(.06,dt) : 0
   if(s.openTime>.15){
    s.native=null;s.pinched=s.closed=false;s.reaching=s.openTime=0
    letGo(s,'pinch')
   }
  }
  if(market&&!s.native&&s.pressed!=='cradle'){
   const closed=curled(s)
   if(closed&&!s.closed&&!s.pinched&&s.span>=.027){
    if(!grab(s,'curl',true))s.reaching=.44
   }else if(s.closed&&!closed){
    if(s.pressed==='curl')letGo(s,'curl')
    s.reaching=0
   }
   s.closed=closed
  }
  if(isHand&&!s.native&&s.pressed!=='cradle'&&s.pressed!=='curl'){
   if(!s.pinched&&s.span<(market ? .027 : .021)){
    s.pinched=true
    if(!grab(s,'pinch')){
     const aim=pointRay(s)
     // If the hand is reaching the shelf, don't teleport to the floor
     // behind it. Allow a short approach, with direct contact only.
     const approaching=market&&(!aim||!tools.button(aim)&&!tools.nearest(aim))
     if(approaching)s.reaching=.44
     if(aim&&!carrying.holding&&!(approaching&&carrying.closest(nearPoint(s),.31))){
      // Some browsers send only joint poses for a pinch. Deliver one
      // selection here, then suppress the browser's duplicate select.
      if(performance.now()>s.suppress)tools.choose(ray)
      s.suppress=performance.now()+400
     }
    }
   }else if(s.pinched&&s.span>(market ? .042 : .035)){
    s.pinched=false;s.reaching=0;letGo(s,'pinch')
    s.suppress=performance.now()+220
   }
  }
  if(market&&s.reaching>0&&!s.pressed&&(s.pinched||s.closed)){
   s.reaching=Math.max(0,s.reaching-dt)
   grab(s,s.pinched?'pinch':'curl',true)
  }
  if(carrying.isHolding(s))carrying.updateGrip(s)
  if(tools.onBoat()){
   const raised=!s.pressed&&!s.pinched&&!s.source.gamepad?.buttons?.some(b=>b.pressed)
   if(s.wave.update(t*.001,wavePoint,camera.position,camera.quaternion,raised))tools.wave()
  }else s.wave.reset()
  const axes=s.source.gamepad?.axes
  if(axes?.length>=2&&!tools.busy()&&tools.enabled()){
   const x=axes[axes.length-2],y=axes[axes.length-1]
   // A fast reversal may cross the dead zone between rendered frames.
   // Count it once, just as if the stick had first returned to center.
   const mag=Math.hypot(x,y)
   if(mag<.34)s.lock=false
   if(mag>.73&&(!s.lock||(x*s.lastX+y*s.lastY)<-.5*mag)){
    s.lock=true;s.lastX=x/mag;s.lastY=y/mag
    heading.copy(zAxis).applyQuaternion(camera.quaternion);heading.y=0;heading.normalize()
    side.set(-heading.z,0,heading.x)
    tmp.copy(heading).multiplyScalar(-y).addScaledVector(side,x).applyQuaternion(rig.quaternion)
    tools.stride(tmp.x,tmp.z)
   }
  }
  const r=pointRay(s)
  s.beam.visible=!!r&&!carrying.isHolding(s)&&!s.pinched
  s.dot.visible=false
  if(!s.beam.visible)return
  // A button blocks the world ray. Use a missing hit, never the boolean
  // false, so hovering a control cannot throw and stop the XR frame loop.
  const menu=tools.button(r),hit=menu?null:tools.nearest(r)
  const onItem=hit?.object.userData.goods&&hit.distance<=carrying.reach(hit.object)
  if(market&&onItem&&!carrying.holding&&hit.object.userData.goods.touchBounds){
   s.focus=hit.object;s.focusUntil=performance.now()+170
   if(!hinted){hinted=true;tools.tip('Pinch and hold to lift')}
  }else if(menu||hit)s.focus=null
  const length=menu?.distance??hit?.distance??2.6
  s.beam.scale.z=Math.min(length,onItem?8:5.5)
  s.beam.material.opacity=isHand?.29:.53
  if(onItem||menu){
   s.dot.visible=true
   s.dot.material.color.setHex(onItem?0x77ffda:0xffe6a6)
   s.dot.position.z=-length+.012
   s.dot.scale.setScalar(Math.max(.007,.008*length))
  }
  if(!menu&&!hit&&!previewed&&!carrying.holding)return tools.floor(r.ray)
 }
 function frame(t,dt,camera){
  let previewed=false
  const clay=tools.clay?.()
  if(clay)rig.updateWorldMatrix(true,false)
  for(const s of slots){
   try{
    if(sample(s,t,dt,camera,clay,previewed))previewed=true
   }catch(error){
    // Apply normal tracking-loss grace to just this hand. Its partner
    // can keep holding a pot, and both hands get fresh poses next frame.
    reportXRInputError(error)
    missing(s,clay,dt)
   }
  }
  if(!clay)cradleLift()
  else cradle=null
  if(!previewed||carrying.holding)tools.floor(null)
 }
 return {slots,frame,reset(){cradle=null;hinted=false;for(const s of slots)cancel(s)}}
}
