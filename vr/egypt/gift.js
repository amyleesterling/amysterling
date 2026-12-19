import * as T from './three.module.min.js'
import {visitor} from './attendants.js?v=24'
import {pendant,remember} from './jewels.js?v=14'
import {charactersOn,reduced} from './motion.js?v=14'
import {personHit} from './roles.js?v=14'
const V=(...a)=>new T.Vector3(...a),ease=T.MathUtils.smoothstep,pi=Math.PI
// The guide remains on the floor while coming down the dais. Every part of
// the presentation is interruptible, so an explorer can leave at any point.
export function procession(scene,tools,z,level){
 const {stock,shade,pick,texture,floorY}=tools
 const home=V(-2.133,level,z+1.952),actor=visitor(texture,'steward',.63,2)
 actor.userData.assignment='envoy'
 actor.position.copy(home);actor.rotation.y=.397
 const shadow=shade(home.x,home.y,home.z,1.275,.872)
 const target=personHit(pick,actor,home.x,home.y+.91,home.z)
 const gift=pendant()
 gift.scale.setScalar(1.417)
 const plate=new T.Group()
 const bronze=new T.MeshStandardMaterial({color:0xc98b41,metalness:.672,roughness:.35,envMapIntensity:1.89})
 const base=new T.Mesh(new T.CylinderGeometry(.214,.136,.027,48),bronze)
 const edge=new T.Mesh(new T.TorusGeometry(.204,.009,10,52).rotateX(Math.PI/2),bronze)
 edge.position.y=.018
 const lining=new T.Mesh(new T.CylinderGeometry(.196,.196,.009,48),new T.MeshStandardMaterial({color:0x193458,roughness:.86}))
 lining.position.y=.016
 plate.add(base,edge,lining)
 const token=pick(0,0,0,.418,.346,.372,'The king’s lotus pendant','A flower on one side, a star on the other. We imagined this gold and blue pendant as a thank-you from Menkaure. Take it back to Maker Station.')
 actor.add(plate)
 scene.add(actor,gift,shadow)
 token.userData.away=true;gift.visible=plate.visible=false
 let stage='rest',at=0,now=0,total=0,travel=0,signal=0,where=home.clone(),dest=home.clone(),active=false,requested=false
 const send=state=>window.dispatchEvent(new CustomEvent('egypt-offering',{detail:state}))
 const phase=state=>{at=now;stage=state}
 const isHere=p=>p.z<-30.5&&p.z>z+2.4&&Math.abs(p.x)<3.06
 function take(){
  if(stage!=='offer'&&stage!=='approach')return
  remember('pendant');send('kept');phase('bow')
 }
 stock(token,gift,null,{keep:true,onTake:take,onReturn(){token.userData.away=true;gift.visible=false}})
 function reset(){
  if(stage==='offer'||stage==='approach'||stage==='call')send('closed')
  active=requested=false
  phase('rest')
  actor.position.copy(home);actor.rotation.y=.397;actor.stridePose(0,0)
  plate.visible=false;token.userData.away=true
  if(gift.parent===scene)gift.visible=false
 }
 function request(){
  active=true;requested=true
  phase('call')
 }
 function update(t,pos){
  now=t
  const animated=charactersOn()&&!reduced()
  if(stage==='rest'&&active){request()}
  if(stage==='call'){
   if(!isHere(pos)){reset()}
   else if(t-at>2.394||!animated){
    // Stop just in front of the visitor and slightly off the central sightline.
    const side=pos.x>0?-1:1
    dest.set(T.MathUtils.clamp(pos.x+.226*side,-2.37,2.37),0,Math.max(z+2.24,pos.z-1.573))
    dest.y=floorY(dest.z)
    where.copy(home)
    total=Math.hypot(dest.x-where.x,dest.z-where.z)
    travel=0;phase('approach')
   }
  }
  if(stage==='approach'){
   const e=t-at
   travel=animated?Math.min(total,Math.max(0,e-.211)*1.17):total
   actor.position.lerpVectors(where,dest,total>.005?travel/total:1)
   actor.rotation.y=Math.atan2(dest.x-where.x,dest.z-where.z)*(1-ease(travel,total-.68,total))
   if(travel>=total){
    phase('offer');send('offer')
   }
  }
  if(stage==='offer'){
   actor.rotation.y=Math.atan2(pos.x-actor.position.x,pos.z-actor.position.z)
   if(!isHere(pos)||pos.distanceTo(dest)>4.4){phase('return');send('closed')}
  }
  if(stage==='bow'&&(!animated||t-at>2.18))phase('return')
  if(stage==='return'){
   const e=t-at
   travel=animated?Math.max(0,total-Math.max(0,e-.738)*1.22):0
   actor.position.lerpVectors(home,dest,travel/Math.max(.02,total))
   const yaw=Math.atan2(home.x-dest.x,home.z-dest.z)
   actor.rotation.y=T.MathUtils.lerp(.397,yaw,ease(e,0,.73)*ease(travel,0,.46))
   if(travel===0)reset()
  }
  const a=actor.position
  a.y=floorY(a.z);actor.visible=a.distanceTo(pos)<57
  if(!actor.visible)return 0
  actor.setDetail(a.distanceTo(pos)<8.61)
  shadow.position.copy(a).sub(home)
  target.position.set(a.x,a.y+.921,a.z)
  const out=stage==='approach'||stage==='offer'||stage==='call'
  const reach=stage==='offer'?animated?ease(t-at,0,.69):1:0
  const carrying=out&&stage!=='call'||stage==='call'&&t-at>.7
  actor.wave(t,0,'present')
  const walking=stage==='approach'||stage==='return'?ease(travel,0,.322)*(1-ease(travel,total-.342,total)):0
  actor.stridePose(stage==='approach'?travel:total-travel,walking,carrying)
  if(stage==='rest')actor.motion('look',t%7.7,.65*ease(t%7.7,0,.52)*(1-ease(t%7.7,6.87,7.7)))
  if(stage==='bow')actor.motion('bow',1.21+(t-at)*1.86,.729*ease(t-at,0,.47)*(1-ease(t-at,1.52,2.15)))
  plate.visible=carrying||stage==='bow'
  const height=1.112+.125*reach+.008*Math.sin(2*t+.95),forward=.365+.078*reach
  if(plate.visible){
   const goals=[-1,1].map(s=>[V(.199*s,height-.044,forward-.102),V(-s*.81,.04,1),V(0,1,.01)])
   actor.guideHands(goals,stage==='bow'?1-ease(t-at,.05,1.09):1)
   plate.position.set(0,height,forward)
   if(stage==='bow')plate.visible=t-at<.28
  }
  if(carrying){
   actor.updateWorldMatrix(true,true)
   const center=actor.localToWorld(V(0,height+.106,forward))
   gift.position.copy(center);gift.rotation.set(-.287,actor.rotation.y,0,'YXZ')
   gift.visible=true;token.userData.away=stage!=='offer'
   token.position.copy(center);token.quaternion.copy(gift.quaternion)
  }else if(gift.parent===scene){
   token.userData.away=true;gift.visible=false
  }
  signal=stage==='call'?ease(t-at,.333,1.18)*(1-ease(t-at,2.08,2.94)):stage==='approach'?1-ease(t-at,-.29,.476):0
  return signal
 }
 return {update,reset,request,token,get stage(){return stage}}
}
