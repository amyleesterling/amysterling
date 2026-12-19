import * as T from './three.module.min.js'
import {relics,sculptures} from './relics.js?v=14'
import {artisan} from './workshop.js?v=14'
import {studyModel} from './models.js?v=14'
import {soundStage} from './voices/stage.js?v=25'
import {soundEffect} from './music.js?v=14'
const V=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion(),clamp=T.MathUtils.clamp
const $=id=>document.getElementById(id)
const bounds=new T.Box3(),center=V()
function measure(object){
 object.updateWorldMatrix(true,true)
 bounds.setFromObject(object,true)
 const size=bounds.getSize(V())
 return {diameter:Math.max(size.x,size.y,size.z),center:bounds.getCenter(V())}
}
// Keep the actual displayed object and shadow independent of the room mesh.
// A release always restores exactly the original parent, pose and dimensions.
export function stock(hit,object,shade,options={}){
 if(!hit||!object)return
 hit.userData.goods={object,shade,...options}
 if(options.market){
  // Some vessels have projecting handles. Include their rendered, rotated
  // silhouette in the pick box, while keeping small targets easy to touch.
  // The stall is stationary. Reuse this measurement at pickup instead
  // of walking the vertices of a detailed vessel on the input frame.
  const {diameter,center}=measure(object)
  hit.userData.goods.restBounds={diameter,center}
  const size=bounds.getSize(V()),{width,height,depth}=hit.geometry.parameters
  const pad=diameter>.5?.035:.006
  hit.position.copy(center)
  hit.scale.set(Math.max(1,(size.x+pad)/width),Math.max(1,(size.y+pad)/height),Math.max(1,(size.z+pad)/depth))
  hit.userData.goods.large=diameter>.53
  hit.userData.goods.touchBounds=new T.Box3().setFromObject(hit)
 }
 return hit
}
const reach=hit=>hit?.userData.goods?.large?8:5
export function createHandling({rig,cam,texture,dirty,showInfo,cancelWalk,inVR,items,notify}){
 const pivot=new T.Group(),turn=new T.Group()
 pivot.name='Held treasure';pivot.add(turn)
 const shadeLayer=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshBasicMaterial({color:0x0b1620,transparent:true,opacity:.53,depthWrite:false,depthTest:true,toneMapped:false}))
 shadeLayer.position.z=-.925;shadeLayer.renderOrder=905
 const fingers=new Map(),card=$('handling'),name=$('thing'),message=$('handlingHelp')
 let record=null,zoom=1,carry=false,baseDistance=0,startZoom=1
 const empty=()=>{fingers.clear();baseDistance=0}
 const heldTweak=(object,set,records)=>{
  object.traverse(o=>{
   if(!o.isMesh)return
   if(set)records.push([o,o.castShadow,o.frustumCulled])
   o.castShadow=false;o.frustumCulled=false
  })
 }
 const fixScale=()=>{
  if(!record||record.hand)return
  const view=cam.fov*Math.PI/360,y=.54,limit=2*y*Math.tan(view)*Math.min(1,cam.aspect)
  const size=limit*(carry?.195:.578)*zoom
  pivot.scale.setScalar(size/record.diameter)
  pivot.position.set(carry?y*Math.tan(view)*cam.aspect*.56:0,carry?-y*Math.tan(view)*.32:y*Math.tan(view)*.043,-y)
  shadeLayer.visible=!carry
  card.classList.toggle('small',carry)
  document.body.classList.toggle('looking',!carry)
  $('carry').textContent=carry?'Inspect':'Carry'
  message.textContent=carry?'Tap the floor to walk.':'Drag to turn • Pinch or scroll to zoom'
  dirty()
 }
 function upgraded(item,r){
  // Fine table geometry only while the visitor holds this particular piece.
  const sculpted=sculptures.has(item.id)
  const ready=sculpted?studyModel(item.id):Promise.resolve()
  ready.then(()=>{
   if(record!==r)return
   const art=artisan(texture)(item,true)
   if(!art)return
   const d=Math.max(...art.extent)
   art.scale.setScalar(r.diameter/d);art.position.y=-art.extent[1]*art.scale.y/2
   r.object.visible=false
   art.quaternion.copy(r.object.quaternion)
   turn.add(art);r.fine=art
   heldTweak(art,true,r.shadows)
   dirty()
  }).catch(()=>{}) // A lost connection still leaves the physical shelf model in hand.
 }
 function grab(hit,hand=null){
  const meta=hit?.userData,good=meta?.goods
  if(!good||meta.away||record)return false
  const object=good.object
  if(!object.parent)return false
  cancelWalk();empty()
  const {diameter,center:middle}=good.restBounds||measure(object)
  if(!Number.isFinite(diameter)||diameter<.001)return false
  const parent=object.parent
  const r=record={hit,object,hand,parent,position:object.position.clone(),quaternion:object.quaternion.clone(),scale:object.scale.clone(),diameter,shadows:[]}
  meta.away=true
  soundStage.holding(meta.title)
  if(good.shade)good.shade.visible=false
  const q=object.getWorldQuaternion(Q()),scale=object.getWorldScale(V()),p=object.getWorldPosition(V()).sub(middle)
  turn.add(object)
  object.position.copy(p);object.quaternion.copy(q);object.scale.copy(scale)
  object.setDetail?.(true)
  heldTweak(object,true,r.shadows)
  turn.rotation.set(0,0,0)
  pivot.position.setScalar(0);pivot.quaternion.identity()
  if(hand){
   rig.add(pivot)
   // Big market pieces stay large enough to cradle with both hands.
   r.extent=clamp(diameter,.092,good.large?.56:.263)
   pivot.scale.setScalar(r.extent/diameter)
   r.initial=hand.quaternion.clone().invert()
   r.offset=hand.forward.clone().multiplyScalar(r.extent*.25).applyQuaternion(r.initial)
   r.missing=new Map()
   updateGrip(hand)
   notify(good.large?(hand.source?.hand?'Pinch with both hands':'Try both grips'):meta.title)
  }else{
   cam.add(pivot,shadeLayer)
   card.hidden=false;name.textContent=meta.title
   carry=false;zoom=1
   $('putBack').textContent=good.keep?'Keep it':'Put back'
   $('makeBeads').hidden=!good.beads
   $('aboutHeld').hidden=!meta.desc
   // Preserve the side the visitor saw when they picked up the object.
   turn.quaternion.copy(cam.getWorldQuaternion(Q())).invert()
   fixScale()
  }
  if(good.fine&&Number.isInteger(meta.relic))upgraded(relics[meta.relic],r)
  soundEffect(good.keep?'gift':'pick')
  good.onTake?.()
  dirty()
  return true
 }
 const direction=V(),axis=V(),motion=Q(),other=Q(),swing=Q()
 function isHolding(hand){
  return !!hand&&(record?.hand===hand||record?.second===hand)
 }
 function join(hand,ray,lift=false){
  const r=record
  if(!r?.hand||r.second||!hand||r.hand===hand)return false
  // The first pinch already moved the jar. Also accept a second pinch or
  // ray at the opposite handle back on the stall, in the same motion.
  const dist=hand.position.distanceTo(pivot.position)
  const near=dist<r.extent*.52+.135
  const local=point=>center.copy(point).applyMatrix4(rig.matrixWorld)
  const aimed=ray&&ray.ray.distanceToPoint(local(pivot.position))<r.extent*.5+.088
  r.hit.updateWorldMatrix(true,false)
  if(!near&&!aimed){
   const box=bounds.setFromObject(r.hit)
   const atStall=box.distanceToPoint(local(hand.position))<.115
   const pointed=ray&&ray.intersectObject(r.hit,false)[0]?.distance<=reach(r.hit)
   if(!atStall&&!pointed)return false
  }
  // Once, at pickup, fit a big vessel to the initial grip span. Never
  // stretch it during inspection, even as the hands move closer together.
  const good=r.hit.userData.goods
  if(good.large){
   const size=good.touchBounds.getSize(axis)
   const gap=hand.position.distanceTo(r.hand.position)
   const fit=gap*r.diameter/Math.max(size.x,size.z)
   r.extent=clamp(fit,Math.min(.43,r.diameter),Math.min(lift?1.06:.79,r.diameter))
   pivot.scale.setScalar(r.extent/r.diameter)
  }
  r.second=hand
  r.pair={start:pivot.quaternion.clone(),a:r.hand.quaternion.clone().invert(),b:hand.quaternion.clone().invert(),
    line:V().subVectors(hand.position,r.hand.position)}
  if(r.pair.line.length()<.065)r.pair.line.setScalar(0)
  else r.pair.line.normalize()
  updateGrip(hand)
  notify(lift?'Spread hands to put back':'Two hands · Lift and turn')
  return true
 }
 function updateGrip(hand){
  if(!isHolding(hand))return
  const r=record,a=r.hand,b=r.second
  r.missing.set(hand,0)
  if(!b){
   // Relative wrist rotation and offset also keep the exact pose when
   // transferring from two hands back to either one.
   pivot.quaternion.multiplyQuaternions(a.quaternion,r.initial)
   pivot.position.copy(r.offset).applyQuaternion(a.quaternion).add(a.position)
   return
  }
  if(r.missing.get(a)||r.missing.get(b))return
  pivot.position.lerpVectors(a.position,b.position,.5)
  const pair=r.pair
  direction.subVectors(b.position,a.position)
  if(direction.lengthSq()<.065**2)return
  direction.normalize()
  if(!pair.line.lengthSq())pair.line.copy(direction)
  // Average the wrist twist. Align the initial grip axis with the current
  // line between the hands, without scaling the object as hands separate.
  motion.multiplyQuaternions(a.quaternion,pair.a)
  other.multiplyQuaternions(b.quaternion,pair.b)
  motion.slerp(other,.5)
  axis.copy(pair.line).applyQuaternion(motion)
  swing.setFromUnitVectors(axis,direction)
  pivot.quaternion.copy(swing).multiply(motion).multiply(pair.start)
 }
 function releaseHand(hand){
  if(!isHolding(hand))return false
  const r=record
  if(!r.second)return release()
  if(r.hand===hand)r.hand=r.second
  r.second=r.pair=null
  r.missing.delete(hand)
  r.initial.copy(r.hand.quaternion).invert()
  r.offset.subVectors(pivot.position,r.hand.position).applyQuaternion(r.initial)
  r.initial.multiply(pivot.quaternion)
  notify('Let go to put it back')
  return true
 }
 function release(silent=false){
  const r=record
  if(!r)return false
  record=null;empty()
  const {object,hit}=r,good=hit.userData.goods
  if(r.fine){
   r.fine.removeFromParent()
   if(r.fine.isMesh){r.fine.geometry.dispose();r.fine.material.dispose()}
  }
  for(const [o,shadow,frustum] of r.shadows){o.castShadow=shadow;o.frustumCulled=frustum}
  r.parent.add(object);object.position.copy(r.position);object.quaternion.copy(r.quaternion);object.scale.copy(r.scale);object.visible=true
  if(good.shade)good.shade.visible=true
  hit.userData.away=false
  pivot.removeFromParent();shadeLayer.removeFromParent()
  card.hidden=true;document.body.classList.remove('looking')
  good.onReturn?.()
  if(!silent&&!soundStage.returned(hit.userData.title,hit.position))soundEffect('return')
  dirty()
  return true
 }
 function about(){
  const meta=record?.hit.userData
  if(meta?.desc)showInfo(meta.title,meta.desc,'In your hand')
 }
 $('putBack').onclick=()=>release()
 $('aboutHeld').onclick=about
 $('carry').onclick=()=>{carry=!carry;zoom=1;empty();fixScale()}
 $('makeBeads').onclick=()=>{release();window.dispatchEvent(new Event('necklace'))}
 const separation=()=>{
  const [p,q]=fingers.values()
  return p&&q?Math.hypot(p.x-q.x,p.y-q.y):0
 }
 const rotate=(x,y)=>{
  turn.quaternion.premultiply(Q().setFromEuler(new T.Euler(y*.011,x*.011,0,'YXZ')))
  dirty()
 }
 function scale(x){zoom=clamp(x,.55,1.47);fixScale()}
 return {
  grab,release,join,isHolding,releaseHand,reach,updateGrip,resize:fixScale,
  get hand(){return record?.hand},
  get holding(){return !!record},
  get inspecting(){return !!record&&!carry&&!record.hand},
  get active(){return record?.hit},
  get pivot(){return pivot},
  closest(p,margin=.097){
   let best,score=margin
   for(const hit of items()){
    if(!hit.userData.goods||hit.userData.away)continue
    let box=hit.userData.goods.touchBounds
    if(!box){
     hit.updateWorldMatrix(true,false)
     if(!hit.geometry.boundingBox)hit.geometry.computeBoundingBox()
     box=bounds.copy(hit.geometry.boundingBox).applyMatrix4(hit.matrixWorld)
    }
    const d=box.distanceToPoint(p)+.04*box.getCenter(center).distanceTo(p)
    if(d<score){best=hit;score=d}
   }
   return best
  },
  lost(hand,dt){
   if(!isHolding(hand))return
   const dtMissing=(record.missing.get(hand)||0)+dt
   record.missing.set(hand,dtMissing)
   if(dtMissing>.285)releaseHand(hand)
  },
  pointerDown(e){
   if(!this.inspecting)return false
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(fingers.size===2){baseDistance=separation();startZoom=zoom}
   return true
  },
  pointerMove(e){
   if(!this.inspecting)return false
   const p=fingers.get(e.pointerId)
   if(!p)return true
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   p.x=e.clientX;p.y=e.clientY
   if(fingers.size===1)rotate(dx,dy)
   if(fingers.size===2&&baseDistance>1){
    rotate(dx*.5,dy*.5)
    scale(startZoom*separation()/baseDistance)
   }
   return true
  },
  pointerEnd(e){fingers.delete(e.pointerId);return this.inspecting},
  wheel(e){if(this.inspecting){e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.0015))}},
  key(e){
   if(!record||inVR())return false
   if(e.code==='Escape'){release();return true}
   if(!this.inspecting)return false
   if(e.key==='+'||e.key==='=')scale(zoom*1.1)
   if(e.key==='-')scale(zoom/1.1)
   if(e.key.startsWith('Arrow'))rotate((Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'))*12,(Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))*12)
   return e.key.startsWith('Arrow')||e.key==='-'||e.key==='+'
  }
 }
}
