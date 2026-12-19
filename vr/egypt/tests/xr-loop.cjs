// One browser session, two eyes, bare hands and controllers. Replace only
// the WebXR device API. Three.js schedules its own next frame, processes
// joint poses and builds its own target rays. No app module is rewritten.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const base=new URL(process.env.EGYPT_URL||'http://localhost:8080/vr/egypt/')
const engine=process.env.WEBKIT?webkit:chromium

function device(){
 class Session extends EventTarget{
  constructor(){
   super()
   this.renderState={}
   this.inputSources=[]
   this.visibilityState='visible'
   this.environmentBlendMode='opaque'
   this.enabledFeatures=['hand-tracking','local-floor']
   this.requests=0
  }
  async requestReferenceSpace(){return new EventTarget()}
  updateRenderState(next){Object.assign(this.renderState,next)}
  requestAnimationFrame(fn){this.next=fn;return ++this.requests}
  cancelAnimationFrame(){this.next=null}
  async end(){this.ended=true;this.dispatchEvent(new Event('end'))}
  emit(type,props){this.dispatchEvent(Object.assign(new Event(type),props))}
  replace(added){
   const removed=this.inputSources
   this.inputSources=added
   this.emit('inputsourceschange',{added,removed})
  }
 }
 const xr=new EventTarget()
 xr.isSessionSupported=async()=>true
 xr.requestSession=async()=>window.headset=new Session()
 Object.defineProperty(navigator,'xr',{value:xr})
 // Use an ordinary canvas as a small stereo framebuffer in the test browser.
 Object.defineProperty(window,'XRWebGLBinding',{value:undefined})
 Object.defineProperty(window,'XRWebGLLayer',{value:class{
  constructor(){this.framebuffer=null;this.framebufferWidth=256;this.framebufferHeight=128}
  getViewport(view){return {x:view.eye==='left'?0:128,y:0,width:128,height:128}}
 }})
 WebGL2RenderingContext.prototype.makeXRCompatible=async()=>{}
}

async function enter(){
 const T=await import('./three.module.min.js')
 const before=T.Scene.prototype.onBeforeRender
 window.testXR={T,draws:0}
 T.Scene.prototype.onBeforeRender=function(renderer,scene,camera,...rest){
  if(renderer.xr.isPresenting&&camera.isArrayCamera){
   testXR.draws++
   Object.assign(testXR,{scene,renderer,xr:renderer.xr,eyes:camera.cameras.length})
  }
  return before.call(this,renderer,scene,camera,...rest)
 }
 document.getElementById('vr').click()
}

async function exercise(inject){
 const {T}=testXR
 const check=(v,label)=>{if(!v)throw Error(label)}
 const v=(...args)=>new T.Vector3(...args),q=()=>new T.Quaternion()
 const front=v(0,0,-1),one=v(1,1,1)
 const pose=(pos,rot=q())=>({transform:{matrix:new T.Matrix4().compose(pos,rot,one).elements},radius:.009})
 const view=side=>({...pose(v(.031*side,1.36,0)),eye:side<0?'left':'right',
  projectionMatrix:new T.Matrix4().makePerspective(-.04,.04,.04,-.04,.04,300).elements})
 const head={views:[view(-1),view(1)]}
 const jointNames=['wrist','thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip']
 for(const finger of ['index','middle','ring','pinky']){
  for(const part of ['metacarpal','phalanx-proximal','phalanx-intermediate','phalanx-distal','tip']){
   jointNames.push(finger+'-finger-'+part)
  }
 }
 function source(side,hand){
  const s={handedness:side<0?'left':'right',targetRayMode:'tracked-pointer',
   pos:v(.23*side,1.06,-.24),rot:q(),span:.054,profiles:[],gamepad:{axes:[0,0,0,0],buttons:[]}}
  s.targetRaySpace={s}
  if(hand)s.hand=new Map(jointNames.map(jointName=>[jointName,{s,jointName}]))
  else s.gripSpace={s}
  return s
 }
 const sensor={session:headset,getViewerPose:()=>head,
  getPose:({s})=>pose(s.pos,s.rot),
  getJointPose({s,jointName}){
   if(s.missing)return null
   if(s.pose)return pose(s.pos.clone().add(s.pose.get(jointName)))
   const p=s.pos.clone()
   if(jointName==='wrist')p.z+=.13
   if(s.curled&&/^(middle|ring|pinky)-finger-tip$/.test(jointName))p.z+=.069
   if(jointName==='index-finger-tip')p.x+=s.span/2
   if(jointName==='thumb-tip')p.x-=s.span/2
   return pose(p)
  }
 }
 let now=performance.now()
 function tick(){
  const fn=headset.next,n=testXR.draws
  headset.next=null
  check(fn,'XR loop stopped before frame '+n)
  fn(now+=34,sensor)
  check(headset.next&&testXR.draws===n+1&&testXR.eyes===2,'Missing stereo frame or next request at '+n)
  check(!headset.ended,'Unexpected headset exit')
 }
 tick()
 const {xr,scene}=testXR,rig=xr.getController(0).parent
 let refreshes=0
 const shadows=testXR.renderer.shadowMap,renderShadow=shadows.render
 shadows.render=function(...args){
  if(this.needsUpdate)refreshes++
  return renderShadow.apply(this,args)
 }
 const pos=()=>rig.position.clone()
 const name=s=>rig.getObjectByName(s)
 const dot=i=>xr.getController(i).children.find(o=>o.geometry?.type==='RingGeometry')
 const aim=(s,object,dy=0)=>{
  const to=rig.worldToLocal(object.getWorldPosition(v()))
  to.y+=dy
  s.rot.setFromUnitVectors(front,to.sub(s.pos).normalize())
 }
 const away=s=>s.rot.setFromUnitVectors(front,v(0,.8,-.6))
 const left=source(-1,true),right=source(1,true)
 headset.replace([left,right]);tick()
 const targets=scene.children.filter(o=>o.userData.title)
 const potter=targets.find(h=>h.userData.title==='Potter')
 const step=name('Step back')
 check(potter&&step,'Expected the market and its controls')
 const buttons=step.parent.children.filter(o=>o.userData.click)
 for(const b of buttons){
  aim(left,b);aim(right,b);tick()
  check(dot(0).visible&&dot(1).visible,'Lost a hand hovering '+b.name)
 }
 console.info('Both hands hovered all '+buttons.length+' market controls')
 // Pinch a worker, let go over the menu, then dismiss with an empty pinch.
 const initial=pos()
 aim(left,potter,.54)
 left.span=.012;tick()
 check(name('Done')&&name('Make a pot'),'No job card after pinch')
 left.span=.052
 aim(right,name('Done'));aim(left,name('Make a pot'));tick()
 check(dot(0).visible&&dot(1).visible,'Hands stopped on job card')
 await new Promise(resolve=>setTimeout(resolve,260))
 away(left);left.span=.012;tick()
 check(!name('Done')&&step.visible&&pos().equals(initial),'Pinch away must close only the job card')
 left.span=.052;away(right);tick()
 console.info('Worker card opened and closed with bare hands')
 // Find a visible object at the first stall, clear of the navigation row.
 const ray=new T.Raycaster()
 const goods=targets.filter(o=>o.userData.goods&&o.position.z>-5.5)
 const object=goods.find(o=>{
  aim(left,o)
  ray.set(rig.localToWorld(left.pos.clone()),front.clone().applyQuaternion(left.rot).applyQuaternion(rig.quaternion))
  return !ray.intersectObjects(buttons,false).length&&ray.intersectObjects(targets,false)[0]?.object===o
 })
 check(object,'No reachable market object')
 left.span=.012;tick()
 check(object.userData.away,'Failed to lift '+object.userData.title)
 const center=object.userData.goods.object.getWorldPosition(v())
 left.pos.y+=.12
 aim(right,step);tick()
 check(object.userData.goods.object.getWorldPosition(v()).y>center.y+.08,'Held item stopped following hand')
 left.missing=true;tick();tick()
 check(object.userData.away,'Brief occlusion dropped the object')
 left.missing=false;left.pos.y+=.04;tick()
 check(xr.getHand(0).joints.wrist.visible&&object.userData.away,'Grip did not recover')
 left.span=.052;tick()
 check(!object.userData.away,'Opening hand did not return the object')
 console.info('Pickup, move, loss of a hand pose, recovery and release passed')

 const select=(inputSource,type)=>headset.emit(type,{frame:sensor,inputSource})
 // A headset can recognize a pinch even if the estimated centers of the
 // two tips never get close enough to trigger Three's joint threshold.
 away(right)
 for(const kind of ['select','squeeze']){
  aim(left,object);left.span=.033;tick()
  select(left,kind+'start');tick()
  check(object.userData.away,kind+'start from a tracked hand did not lift the artifact')
  left.pos.y+=.045;left.span=.039;tick()
  check(object.userData.away,'Joint jitter overrode the active '+kind)
  left.span=.054;select(left,kind);select(left,kind+'end');tick()
  check(!object.userData.away&&pos().equals(initial),'Native release also activated something else')
  left.pos.y-=.045
 }
 console.info('Native tracked-hand pinch and squeeze lifted the same artifact')
 // Recover if the browser drops an end event, but never on a single
 // noisy frame with a larger gap between finger tips.
 aim(left,object);left.span=.033;tick()
 select(left,'selectstart');tick()
 left.span=.055;tick()
 check(object.userData.away,'One noisy sample dropped a native grip')
 for(let i=0;i<5;i++)tick()
 check(!object.userData.away,'Lost selectend left the hand locked')

 // Pinch just before touching a shelf, with the aim ray pointing past it.
 const openPos=left.pos.clone(),point=rig.worldToLocal(object.getWorldPosition(v()))
 away(left)
 left.pos.copy(point);left.pos.y+=.54;tick()
 left.span=.012;tick()
 left.pos.copy(point);tick()
 check(object.userData.away,'Closing fingers before contact missed the artifact')
 left.span=.056;tick()
 check(!object.userData.away,'Opening the early pinch did not put it back')
 left.curled=true;tick()
 check(object.userData.away,'Wrapping fingers around an artifact did not lift it')
 left.curled=false;tick()
 check(!object.userData.away,'Opening the fist did not put it back')
 left.pos.copy(openPos);tick()
 left.curled=true;aim(left,object);tick()
 check(!object.userData.away,'A distant fist took an artifact from the shelf')
 left.curled=false;away(left);tick()
 // Use the shipped hand skeletons to compare pointing and wrapping
 // at the same contact point, including smaller hands. A relaxed jar
 // grip does not bring each fingertip all the way back to the wrist.
 for(const hand of [left,right]){
  const data=await (await fetch('estate/hands/'+hand.handedness+'.glb')).arrayBuffer()
  const size=new DataView(data).getUint32(12,true)
  const {nodes}=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,size)))
  const sign=hand===left?1:-1,axis=v(0,0,sign)
  const rest=hand.pos.clone()
  function posture(scale,gesture){
   const points=new Map(nodes.filter(n=>jointNames.includes(n.name)).map(n=>[n.name,v(...n.translation)]))
   for(const digit of ['index','middle','ring','pinky']){
    if(gesture==='open'||gesture==='point'&&digit==='index')continue
    const chain=['phalanx-proximal','phalanx-intermediate','phalanx-distal','tip'].map(id=>points.get(digit+'-finger-'+id))
    for(const [k,angle] of [60,70,40].entries()){
     const center=chain[k]
     for(const joint of chain.slice(k+1))joint.sub(center).applyAxisAngle(axis,angle*Math.PI/180).add(center)
    }
   }
   const center=v().lerpVectors(points.get('index-finger-tip'),points.get('thumb-tip'),.5)
   for(const p of points.values())p.sub(center).multiplyScalar(scale)
   hand.pose=points
   tick()
  }
  hand.pos.copy(point);away(hand)
  for(const scale of [.68,1,1.16]){
   posture(scale,'open');posture(scale,'point')
   check(!object.userData.away,'Pointing took the jar')
   posture(scale,'grip')
   check(object.userData.away,'A relaxed '+hand.handedness+' grip missed the jar at scale '+scale)
   posture(scale,'open')
   check(!object.userData.away,'Uncurling the hand did not release the jar')
  }
  hand.pose=null;hand.pos.copy(rest);tick()
 }
 check(refreshes===0,'The market rebuilt its sun shadows during pickup')
 shadows.render=renderShadow
 console.info('Early pinch and direct grip work without a pointing ray')

 // Force a single world hit-test failure in the left hand. Verify the
 // right hand, the view and the next frame without touching any controls.
 if(inject){
  const original=T.Raycaster.prototype.intersectObjects
  let injected=0
  T.Raycaster.prototype.intersectObjects=function(items,...args){
   if(items.some(o=>o===potter)&&!injected++){
    throw Error('simulated interrupted market sample')
   }
   return original.call(this,items,...args)
  }
  try{
   away(left);aim(right,step);tick()
   check(injected&&dot(1).visible,'Bad input blocked the other hand')
   aim(left,step);tick()
   check(dot(0).visible&&dot(1).visible,'Hands failed to recover automatically')
  }finally{T.Raycaster.prototype.intersectObjects=original}
  // Three schedules another animation frame after the callback returns.
  // One interrupted frame after drawing must also leave the session alive.
  const after=scene.onAfterRender
  let late=0
  scene.onAfterRender=()=>{
   late++
   throw Error('simulated interrupted market sample after drawing')
  }
  try{tick()}finally{scene.onAfterRender=after}
  tick()
  check(late===1&&dot(0).visible&&dot(1).visible,'Did not recover from a late frame error')
  console.info('Fault injection passed')
 }
 const a=source(-1,false),b=source(1,false)
 headset.replace([a,b])
 for(const button of buttons){
  aim(a,button);aim(b,button);tick()
  check(dot(0).visible&&dot(1).visible,'Controller hover failed on '+button.name)
 }
 // Actual select and release events from the runtime rather than a menu call.
 aim(a,object);tick()
 select(a,'selectstart');tick()
 check(object.userData.away,'Controller grip failed')
 aim(b,step);tick()
 select(a,'select');select(a,'selectend');tick()
 check(!object.userData.away&&dot(1).visible,'Lost second pointer on release')
 // Activate a view, then a real floor target, and verify that the next
 // button press still works after a change in the tracking origin.
 away(a);aim(b,name('View'));tick()
 const click=s=>{for(const kind of ['selectstart','select','selectend'])select(s,kind)}
 const start=pos()
 click(b);tick()
 check(!pos().equals(start),'View button did not respond')
 const changed=pos()
 const ground=v(0,0,-6.1)
 b.rot.setFromUnitVectors(front,rig.worldToLocal(ground.clone()).sub(b.pos).normalize())
 tick();click(b);tick()
 check(pos().distanceTo(ground)<.01,'Floor selection did not move')
 aim(b,step);tick();click(b);tick()
 check(pos().distanceTo(changed)<.01,'Step back failed after a floor selection')
 away(a);away(b);tick()
 return {stereoFrames:testXR.draws,requested:headset.requests,roles:!!potter,held:object.userData.title}
}

async function run(){
 const browser=await engine.launch(engine===webkit?{executablePath:webkit.executablePath()}:{
  executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
 })
 try{
  const p=await browser.newPage({viewport:{width:390,height:807},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'})
  p.setDefaultTimeout(120000)
  const errors=[]
  let warnings=0
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{
   if(e.text().includes('Skipped a VR input update')){
    if(!e.text().includes('simulated interrupted market sample'))errors.push(e.text())
    warnings++
   }else if(e.type()==='error')errors.push(e.text().slice(0,200))
   else if(e.type()==='info')console.log(e.text().slice(0,160))
  })
  await p.addInitScript(device)
  await p.goto(new URL('?stop=market',base).href)
  await p.locator('body.market:not(.changing) #reverse').waitFor()
  await p.waitForLoadState('networkidle')
  await p.evaluate(enter)
  await p.waitForFunction(()=>window.headset?.next&&!document.body.classList.contains('changing')&&document.body.classList.contains('market'))
  const result=await p.evaluate(exercise,true)
  assert.deepEqual(errors,[])
  assert.ok(warnings>=1&&warnings<=2,'Transient errors should be logged with throttling')
  assert.equal(result.requested,result.stereoFrames+1)
  console.log('PASS',result)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
