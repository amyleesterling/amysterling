import * as T from './three.module.min.js'
import {personHit} from './roles.js?v=14'
import {playPose} from './performance.js?v=14'
import {performanceInstrument} from './instruments.js?v=24'
import {modelCopy,object3D} from './models.js?v=14'

const {sin,cos,PI,max,min,abs,sqrt}=Math
const v=(...a)=>new T.Vector3(...a),q=()=>new T.Quaternion()
const orient=(x=0,y=0,z=0)=>q().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const turn=(p,angle)=>q().setFromAxisAngle(p,angle)
const px=v(1,0,0),py=v(0,1,0),pz=v(0,0,1)
const ease=(u,a,b)=>T.MathUtils.smoothstep(u,a,b)
const roleModel={helper:'sailor',woman:'lady',scribe:'official',bearer2:'plume',host:'steward',usher:'bearer'}

// Rotations are solved in the actor's own coordinate system first. Nothing
// here depends on which way a ship faces, or which aisle the actor is in.
function skeleton(model){
 model.updateMatrixWorld(true)
 const joints={}
 model.traverse(o=>{
  if(o.isBone){
   const k=o.name.replace(/^mixamorig:?/,'')
   joints[k]={o,bind:o.quaternion.clone(),pos:o.getWorldPosition(v()),rot:o.getWorldQuaternion(q())}
  }
 })
 return joints
}
function align(start,end,to){
 const axis=end.pos.clone().sub(start.pos).normalize()
 return q().setFromUnitVectors(axis,to.normalize()).multiply(start.rot)
}
function frame(direction,palm){
 const y=direction.clone().normalize()
 const x=v().crossVectors(y,palm).normalize()
 const z=v().crossVectors(x,y)
 return q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
function arm(j,side){
 const key=side>0?'Left':'Right'
 const upper=j[key+'Arm'],elbow=j[key+'ForeArm'],hand=j[key+'Hand']
 const shoulder=j[key+'Shoulder']||j.Spine2
 const finger=i=>j[key+'Hand'+i+'1']?.pos
 const A=upper.pos,B=elbow.pos,C=hand.pos
 const l1=B.distanceTo(A),l2=C.distanceTo(B)
 const d=(finger('Middle')||C.clone().add(C.clone().sub(B))).clone().sub(C)
 const thumb=finger('Index')&&finger('Pinky')?finger('Index').clone().sub(finger('Pinky')):pz
 const palm=v().crossVectors(d,thumb).multiplyScalar(side).normalize()
 const local=frame(d,palm).invert().multiply(hand.rot)
 // Some rigs have extra twist bones between the elbow and wrist.
 const relative=(parent,world,child,start)=>child.bind.clone().multiply(child.rot.clone().invert()).multiply(start.rot).multiply(parent.clone().invert()).multiply(world)
 // Given a wrist point, solve a two-link chain on a plane facing the pole.
 const pose=(goal,pole,dir,normal)=>{
  const to=goal.clone().sub(A)
  const reach=min(l1+l2-.0012,max(abs(l1-l2)+.004,to.length()))
  to.normalize()
  const bend=pole.clone().addScaledVector(to,-pole.dot(to)).normalize()
  const s=(l1*l1-l2*l2+reach*reach)/(2*reach)
  const up=to.clone().multiplyScalar(s).addScaledVector(bend,sqrt(max(0,l1*l1-s*s)))
  const low=to.clone().multiplyScalar(reach).sub(up)
  const rotA=align(upper,elbow,up)
  // Keep the forearm in the same plane through the full arc. This avoids
  // long-axis flips when the hand travels up past the shoulder.
  const anchor=rotA.clone().multiply(upper.rot.clone().invert())
  const rotated=C.clone().sub(B).normalize().applyQuaternion(anchor)
  const rotB=q().setFromUnitVectors(rotated,low.normalize()).multiply(anchor).multiply(elbow.rot)
  const rotC=frame(dir,normal).multiply(local)
  return [relative(shoulder.rot,rotA,upper,shoulder),relative(rotA,rotB,elbow,upper),relative(rotB,rotC,hand,elbow)]
 }
 const s=side,r=l1+l2
 const idle=pose(A.clone().add(v(.135*s,-.955,.212).multiplyScalar(r)),v(.32*s,-.35,-1),v(.043*s,-1,.16),v(-s,0,-.2))
 const stand=pose(A.clone().add(v(.18*s,-.984,.084).multiplyScalar(r)),v(.42*s,-.35,-1),v(.07*s,-1,.045),v(-s,0,-.1))
 const wave=pose(A.clone().add(v(.56*s,.27,.44).multiplyScalar(r)),v(.89*s,-1,-.48),v(.09*s,1,.12),v(0,-.1,1))
 const greet=pose(A.clone().add(v(.19*s,-.461,.566).multiplyScalar(r)),v(.45*s,-1,-.69),v(-.65*s,.15,1),v(0,1,0))
 const fold=pose(v(.079*s,A.y-.294+s*.018,.194-s*.021),v(.88*s,-1,-.37),v(-s,-.24,.11),v(0,.11,-1))
 const grip=pose(v(.377*s,1.093,.196),v(.5*s,-1,-.9),v(.12*s,-.34,1),v(-s,.05,0))
 const carry=pose(v(.182*s,.951,.257),v(s,-.79,-.83),v(-.37*s,.12,1),v(-s,.93,-.03))
 const seated=pose(v(.337*s,.907+.148,.076),v(.28*s,-.75,-.95),v(.06*s,-.32,1),v(.02*s,-1,.08))
 let bones=[upper,elbow,hand]
 function apply(from,to,u,tilt=0){
  for(let i=0;i<3;i++){
   const bone=bones[i].o
   bone.quaternion.copy(from[i])
   if(u>0)bone.quaternion.slerp(to[i],u)
  }
  if(tilt)hand.o.quaternion.multiply(turn(pz,tilt))
 }
 return {apply,pose,side,hand:hand.o,carry,idle,stand,wave,greet,fold,grip,seated}
}

export function visitor(texture,role,phase=0,tone=0){
 const group=new T.Group()
 const name=roleModel[role]||role
 const model=modelCopy(name)||modelCopy(['queen','host','lotuslady','steward'].includes(role)?'lady':'official')
 group.name='Court · '+role
 group.userData.job=role;group.userData.tone=tone
 group.stridePose=()=>{}
 group.motion=()=>{}
 group.wave=()=>{}
 group.setDetail=()=>{}
 if(!model)return group
 const j=skeleton(model),arms=[arm(j,-1),arm(j,1)]
 group.add(model)
 group.setDetail=model.setDetail
 group.hands=arms.map(a=>a.hand)
 const play=playPose(j),instrument=performanceInstrument(role,j,arms)
 group.stridePose=play.stride
 group.motion=play.sample
 group.worldHand=(idx,target)=>arms[idx].hand.getWorldPosition(target)
 group.guideHands=(goals,weight=1)=>{
  for(let i=0;i<2;i++){
   const a=arms[i],s=a.side,g=goals[i]
   if(!g)continue
   const pose=a.pose(g[0],v(.59*s,-.9,-.91),g[1]||v(-.46*s,.09,1),g[2]||v(0,1,0))
   a.apply(a.idle,pose,weight)
  }
 }
 const seated=role==='menkaure',fan=role==='bearer'||role==='bearer2',guard=role.startsWith('guard'),queen=role==='queen'
 const holding=role==='helper'||role==='porter'&&tone===2
 const goods=holding?object3D('bread'):null
 if(goods){
  goods.position.set(0,.968,.338)
  goods.scale.setScalar(.482/Math.max(...goods.extent))
  group.add(goods);goods.setDetail(false)
 }
 if(seated){
  // Put both heels ahead of the cushion, keeping sandals parallel to the floor.
  j.Hips.o.position.y-=.155
  j.Hips.o.position.z+=.016
  for(let side of [-1,1]){
   const k=side===1?'Left':'Right',thigh=j[k+'UpLeg'],leg=j[k+'Leg'],foot=j[k+'Foot']
   const a=align(thigh,leg,v(.081*side,-.064,1)),b=align(leg,foot,v(.037*side,-1,.095))
   thigh.o.quaternion.copy(j.Hips.rot).invert().multiply(a)
   leg.o.quaternion.copy(a).invert().multiply(b)
   foot.o.quaternion.copy(b).invert().multiply(foot.rot)
  }
 }
 const mixer=model.animations.length?new T.AnimationMixer(model):null
 if(mixer){
  const step=mixer.clipAction(model.animations[0])
  group.walk=t=>{if(!step.isRunning())step.play();mixer.setTime(t)}
  group.stride=step.getClip().duration
 }
 const rest=(k,x,y,z)=>{const a=j[k];if(a)a.o.quaternion.copy(a.bind).multiply(orient(x,y,z))}
 const salute=arms[0].pose(v(-.41,1.443,.369),v(-.9,-.76,-.69),v(-.09,.89,.55),v(.79,-.13,.82))
 group.wave=(t,strength=0,acting='',look=1)=>{
  const u=t+phase*2.37,idle=sin(u*1.49),nod=sin(.763*u),glance=cos(.613*u)
  const welcome=ease(sin(.674*u),.096,.858),leaving=acting==='leave',onBoat=acting==='crew'
  const scribe=role==='scribe',music=!!instrument
  const posture=guard?.48:fan?.55:seated?.52:music?.29:1
  // Set a complete base pose before blending a new clip or a visitor action.
  for(const k of ['LeftShoulder','RightShoulder','Hips'])rest(k,0,0,0)
  rest('Spine',.019*idle*posture,.044*glance*posture,.018*nod*posture)
  rest('Spine1',.026*nod*posture,.042*sin(.971*u)*posture,.016*glance*posture)
  rest('Spine2',.012*idle,.018*glance,0)
  rest('Neck',.023*idle,.041*glance,0)
  const head=leaving?.325-.39*look:scribe?.27+.172*welcome:role==='harpist'?.264:role==='flutist'?.062:queen?.064:.037
  rest('Head',.039*idle+.027*nod+head,glance*(guard?.241:seated?.155:onBoat||leaving||music?.062:.213)+.051*sin(1.718*u),.039*sin(u)*posture)
  if(goods)goods.position.set(.018*glance,.965+.016*idle,.338+.014*nod)
  for(const a of arms){
   const side=a.side,preferred=tone%2===0?1:-1,gesture=side===preferred
   if(goods){a.apply(a.carry,a.greet,.046+.036*idle);continue}
   if(seated){
    const lift=side<0?strength:.093*welcome
    a.apply(a.seated,side<0?salute:a.greet,lift,side<0?.192*sin(4.5*t)*lift:0);continue
   }
   if(fan&&side===(tone===2?1:-1)){a.apply(a.grip,a.grip,0);continue}
   if(leaving||onBoat||acting==='dock'){
    // A closed arm at the berth and a continuous shoulder-to-elbow lift.
    if(gesture)a.apply(a.stand,a.wave,strength,.376*strength*sin(5.44*u))
    else a.apply(a.stand,a.idle,.38+.29*sin(u*1.14+side))
    continue
   }
   if(guard){
    a.apply(a.stand,a.fold,side<0?.67*ease(sin(.524*u),.5,1):.027+.022*sin(u+side))
   }else if(queen||role==='steward'){
    a.apply(a.fold,a.greet,side===-1?.11+.704*welcome:.051+.048*nod)
   }else if(strength>0&&gesture){
    a.apply(a.idle,a.wave,strength,.318*strength*sin(5.94*u))
   }else if(scribe||role==='lotuslady'&&gesture){
    a.apply(a.fold,a.greet,.395+.263*sin(2.33*u+side))
   }else if(gesture&&!fan){
    a.apply(a.idle,a.greet,.044+.718*welcome)
   }else a.apply(a.stand,a.idle,.5+.46*sin(u*.934+side))
  }
  if(music){
   if(role==='harpist')play.gesture('sway',u*.88,.21,2,4)
   else play.gesture('agree',u,.21,1,3)
   instrument(t)
  }else if(!acting&&!goods&&!fan&&!seated){
   if(guard)play.gesture('look',u,.84,5,5)
   else if(role==='grainseller')play.gesture('sell',u,.96,1)
   else if(role==='steward')play.gesture('bow',u,.75,8)
   else if(role==='dockworker')play.gesture('wave',u,.84,7)
   else if(role==='baker'||role==='sailor'||role==='woman')play.gesture('chat',u,.82,4)
   else if(role==='official'||role==='lady')play.gesture('listen',u,.84,4)
   else play.gesture('agree',u,.68,4,5)
  }
 }
 group.bending=(t,bend)=>{
  group.wave(t,0,'work')
  rest('Spine',.05*bend,.01*sin(t*2),0)
  rest('Spine1',.05*bend,0,0)
  rest('Spine2',.03*bend,0,0)
  rest('Head',.513*bend+.024*sin(t*3),.293*sin(.54*t)*bend,0)
 }
 group.wave(0)
 return group
}


export function courtPeople(scene,texture,entries,ao,block,pick,patrol=true){
 const people=entries.map(([x,z,turn,size,role,tone,y=0,assignment],i)=>{
  const p=visitor(texture,role,i*.73,tone)
  scene.add(p);p.position.set(x,y,z);p.scale.setScalar(size);p.rotation.y=turn
  ao(x,y,z,1.19,.77)
  for(const s of [-1,1])ao(x+s*.11*Math.cos(turn),y+.002,z+.036-s*.11*Math.sin(turn),.343,.514)
  block(x,z,.53,.45)
  p.userData.assignment=assignment
  personHit(pick,p,x,y+.94,z)
  return p
 })
 const walkers=!patrol?[]:[[-9.99,'official',.43,-22],[9.99,'guardred',.12,-22],[-28.1,'bearer',.22,38],[1.43,'official',.106,24],[-1.47,'bearer',.57,51]].map(([x,name,phase,z],i)=>{
  const actor=visitor(texture,name,i)
  if(!actor.walk)return
  scene.add(actor)
  if(z>0)actor.userData.assignment='gardener'
  const hit=personHit(pick,actor,x,.94,z,.65,1.881,.54)
  return {actor,x,z,phase,name,hit}
 }).filter(Boolean)
 const animate=(t,pos,xrMarket=false)=>{
  for(const p of people){
   const d=p.position.distanceTo(pos)
   p.visible=d<65
   if(p.visible){
    p.setDetail(d<(xrMarket?2.85:patrol?6:5.74))
    const interval=xrMarket&&d<11 ? .054 : .108
    if(d<(xrMarket?4.6:22)||p.lastPose===undefined||Math.abs(t-p.lastPose)>interval){p.wave(t);p.lastPose=t}
   }
  }
  for(const {actor,x,z,phase,name,hit} of walkers){
   // Long, narrow loops with rounded turns. Feet keep moving through the bend.
   const a=(t*1.14+phase*48)%48
   const loop=r=>{
    const i=r%24,side=r<24?1:-1
    const k=PI/4
    return i<20?[x+side*4/PI,z+side*(i-10),side>0?0:PI]:
      [x+side*cos((i-20)*k)/k,z+side*(10+sin((i-20)*k)/k),(side>0?0:PI)-(i-20)*k]
   }
   const [u,w,h]=loop(a)
   actor.position.set(u,(z>0?-2.23:.005)-(name==='guardred'?.002:.022),w);actor.rotation.y=h
   if(hit)hit.position.set(u,actor.position.y+.936,w)
   const d=actor.position.distanceTo(pos)
   actor.visible=d<48
   if(actor.visible){actor.setDetail(d<9);actor.walk(t*.96+phase)}
  }
 }
 animate.people=people
 return animate
}
