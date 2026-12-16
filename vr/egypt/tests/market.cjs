// Playwright instruments the loaded world module in this test page only.
// No headset, account or controller hardware is required.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=new URL(process.env.EGYPT_URL||'http://localhost:8080/vr/egypt/')
const engine=process.env.WEBKIT?webkit:chromium

function marketChecks(){
 const v=(...p)=>new T.Vector3(...p)
 let count=0
 const check=(pass,label)=>{if(!pass)throw Error(label);count++}
 const near=(a,b)=>a.distanceTo(b)<1e-5
 const state=()=>rig.position.clone()
 const goods=items.filter(h=>h.userData.goods)
 check(goods.length>=56,'market stock')
 for(const [x,z] of angles[8])check(navigator3D.map.valid(x,z),'view inside a stall')
 for(const h of goods){
  const g=h.userData.goods,o=g.object,p=o.parent,home=o.position.clone()
  check(hands.grab(h)&&h.userData.away,'pickup '+h.userData.title)
  check(hands.release(true)&&o.parent===p&&near(o.position,home),'return '+h.userData.title)
 }
 const before=renderer.xr.isPresenting
 renderer.xr.isPresenting=true
 try{
  setupXR(8,{previous:()=>{},toggleSound:()=>{},soundOn:()=>false,action:'Next',destination:'Boat'})
  const [left,right]=tracking.slots
  const frame=()=>tracking.frame(performance.now(),.04,cam)
  const source=s=>{
   s.source={hand:null,gamepad:{axes:[0,0,0,0],buttons:[]}}
   s.controller.visible=s.grip.visible=true
   s.controller.quaternion.identity();s.grip.quaternion.identity()
  }
  source(left);source(right)
  const push=(x,y)=>{left.source.gamepad.axes=[0,0,x,y];frame()}
  lookAtStop(8,0);cam.quaternion.identity()
  const start=state()
  push(0,-1)
  const forward=state()
  check(forward.z<start.z-1,'step forward')
  push(0,-1);push(.04,-.95)
  check(near(forward,state()),'held stick must not repeat')
  push(0,1);push(.02,1)
  check(near(start,state()),'immediate reversal without a neutral frame')
  push(0,0);push(-1,0);push(1,0)
  check(near(start,state()),'strafe reversal')
  push(0,0)
  const dest=v(.28,0,-6.4)
  check(walkTo(dest)&&near(dest,state()),'point and jump')
  rig.rotation.y=.86;marketStep(-1)
  check(near(state(),start),'step back after turning')
  rig.rotation.y=0
  const big=goods.find(h=>h.userData.title==='Calcite jar'&&h.position.z<-20&&h.position.x>0)
  // The menu follows the wearer. Its middle must stay clear for the jar
  // at both child and adult eye heights, including pitches near the buttons.
  const eye=new T.PerspectiveCamera(),beam=new T.Raycaster()
  lookAtStop(8,4)
  for(const h of [.94,1.24,1.58,1.81]){
   eye.position.set(0,h,0)
   xrMenu.update(eye,performance.now(),[],beam)
   const origin=rig.localToWorld(eye.position.clone())
   beam.set(origin,big.position.clone().sub(origin).normalize())
   check(!xrMenu.hover(beam)&&nearest(beam)?.object===big,'jar occluded at height '+h)
  }
  const step=rig.getObjectByName('Step back')
  check(!!step,'Step back in VR')
  lookAtStop(8,0);walkTo(dest)
  xrMenu.update(eye,performance.now(),[],beam)
  const origin=rig.localToWorld(eye.position.clone())
  beam.set(origin,step.getWorldPosition(v()).sub(origin).normalize())
  check(xrMenu.select(beam)&&near(state(),start),'VR step back button')
  const wide=goods.find(h=>h.userData.title==='Two-handled vessel'&&h.position.x>0)
  for(const hit of [big,wide]){
   check(hit?.userData.goods.large,'large item')
   const {object,shade}=hit.userData.goods
   const parent=object.parent,home=object.position.clone()
   const putAt=distance=>{
    rig.position.set(hit.position.x,0,hit.position.z+distance)
    rig.updateWorldMatrix(true,true)
    return rig.worldToLocal(hit.position.clone())
   }
   const returned=()=>check(!hands.holding&&!hit.userData.away&&object.parent===parent&&near(home,object.position)&&(!shade||shade.visible),'last hand restores model and shadow')
   const pose=(s,x,y,z,span=.05)=>{
    s.source={hand:{},handedness:s===left?'left':'right'}
    s.controller.visible=false;s.hand.visible=true
    const parts=s.hand.joints
    for(const id of ['index-finger-tip','thumb-tip','wrist']){
     const part=parts[id]??=new T.Group()
     part.visible=true
     part.position.set(x+(id==='wrist'?0:id==='thumb-tip'?-.5*span:.5*span),y,z+(id==='wrist'?.13:0))
    }
   }
   for(const first of [left,right]){
    const other=first===left?right:left,center=putAt(.52)
    const pinch=(s,span)=>pose(s,(s===left?-1:1)*(hit===big?.38:.16),center.y,center.z,span)
    pinch(first,.055);pinch(other,.055);frame()
    check(!hands.holding,'open hands')
    pinch(first,.012);pinch(other,.012);frame()
    check(hands.active===hit&&hands.isHolding(left)&&hands.isHolding(right),'two grips on the same vessel')
    const pivot=hands.pivot,scale=pivot.scale.clone()
    check(near(pivot.position,center),'midpoint on pickup')
    pose(left,0,1.16,-.29,.012);pose(right,0,1.16,-.71,.012);frame()
    check(near(pivot.position,v(0,1.16,-.5)),'lift')
    check(near(pivot.scale,scale)&&pivot.quaternion.angleTo(new T.Quaternion())>1.4,'turn without stretching')
    const here=pivot.position.clone(),q=pivot.quaternion.clone()
    pinch(first,.06);frame();frame()
    check(!hands.isHolding(first)&&hands.isHolding(other)&&near(here,pivot.position)&&q.angleTo(pivot.quaternion)<1e-5,'handoff without snapping')
    for(const joint of Object.values(other.hand.joints))joint.position.y+=.25
    frame();check(Math.abs(pivot.position.y-1.41)<.001,'remaining hand moves jar')
    pinch(other,.06);frame();returned()
   }
   const center=putAt(.52)
   const open=(x,liftL=0,liftR=liftL)=>{
    pose(left,-x,center.y+liftL,center.z);pose(right,x,center.y+liftR,center.z);frame()
   }
   open(.135);open(.135,.11,0)
   check(!hands.holding,'no pickup from only one open hand')
   open(.135,.11,.11)
   check(hands.active===hit&&hands.isHolding(left)&&hands.isHolding(right),'lift with two open hands')
   open(.135,.31)
   check(Math.abs(hands.pivot.position.y-center.y-.31)<.001,'both open hands carry')
   open(.24,.31);returned()
   pose(left,-.14,center.y,center.z,.01);pose(right,.14,center.y,center.z,.01);frame()
   left.hand.joints.wrist.visible=false
   frame();frame();check(hands.isHolding(left),'brief occlusion')
   for(let i=0;i<8;i++)frame()
   check(hands.isHolding(right)&&!hands.isHolding(left),'tracking loss leaves one grip')
   right.hand.joints.wrist.visible=false
   for(let i=0;i<10;i++)frame()
   returned()
   tracking.reset();source(left);source(right)
   const fire=(s,type)=>s.controller.dispatchEvent({type})
   // Both controllers can aim at the original jar. Mix trigger and grip.
   const remote=putAt(1.7)
   for(const s of [left,right]){
    s.grip.position.set(s===left?-.26:.26,1.16,-.29)
    s.controller.position.set(s===left?-.06:.06,remote.y,0)
    s.controller.updateMatrix();s.grip.updateMatrix()
   }
   fire(left,'squeezestart');fire(right,'selectstart')
   check(hands.active===hit&&hands.isHolding(left)&&hands.isHolding(right),'two pointing controllers on '+hit.userData.title)
   fire(right,'select');fire(right,'selectend')
   check(hands.isHolding(left)&&!hands.isHolding(right),'release trigger')
   // Holding a jar with one controller must not strand the visitor.
   const atStart=v(0,0,-1.25)
   rig.position.set(0,0,-3.67);rig.updateWorldMatrix(true,true)
   marketTrail.push(atStart)
   xrMenu.update(eye,performance.now(),[],beam)
   right.controller.position.set(.16,1.32,-.1)
   const backDir=rig.worldToLocal(step.getWorldPosition(v())).sub(right.controller.position).normalize()
   right.controller.quaternion.setFromUnitVectors(v(0,0,-1),backDir);right.controller.updateMatrix()
   right.controller.updateWorldMatrix(true,false)
   beam.setFromXRController(right.controller)
   check(xrMenu.hover(beam)?.object===step,'aim free controller at Step back')
   fire(right,'selectstart');fire(right,'select');fire(right,'selectend')
   check(hands.isHolding(left)&&!hands.isHolding(right)&&near(state(),atStart),'step back while holding')
   fire(left,'squeezeend');returned()
   putAt(1.7)
   right.controller.quaternion.identity()
   right.controller.position.set(.06,remote.y,0);right.controller.updateMatrix()
   fire(right,'selectstart');fire(left,'squeezestart')
   fire(left,'disconnected')
   check(hands.isHolding(right)&&!hands.isHolding(left),'controller disconnect')
   tracking.reset();returned()
   source(left);source(right)
  }
  // Begin with wet clay, shape it with real selection callbacks, then
  // verify that a controller takes the very mesh that was on the wheel.
  lookAtStop(8,5)
  const clay=items.find(h=>h.userData.title==='Potter’s wheel')
  const wheel=courtMotion.wheel
  check(!!clay&&!clay.userData.goods,'unfinished pot cannot be lifted')
  let stage=0
  for(const h of [.94,1.24,1.58,1.81]){
   eye.position.set(0,h,0)
   xrMenu.update(eye,performance.now(),[],beam)
   const at=rig.localToWorld(eye.position.clone())
   ray.set(at,clay.position.clone().sub(at).normalize())
   check(!xrMenu.hover(ray)&&nearest(ray)?.object===clay,'wheel visible at height '+h)
   choose()
   wheel.update(1)
   check(wheel.stage===++stage,'shaped the clay at height '+h)
  }
  const pot=clay.userData.goods
  check(wheel.formed&&pot?.object.name==='Your clay jar','finished stock')
  rig.updateWorldMatrix(true,true)
  const local=rig.worldToLocal(clay.position.clone())
  left.controller.position.set(0,local.y,0)
  left.controller.quaternion.identity();left.controller.updateMatrix()
  left.grip.position.set(0,1.04,-.37);left.grip.updateMatrix()
  left.controller.dispatchEvent({type:'selectstart'})
  check(hands.active===clay&&clay.userData.away&&!pot.shade.visible,'lift the new jar')
  left.controller.dispatchEvent({type:'selectend'})
  check(!hands.holding&&pot.object.parent===scene&&pot.shade.visible,'return the new jar')
 }finally{
  tracking.reset()
  for(const s of tracking.slots)s.source=null
  renderer.xr.isPresenting=before;clearXR();lookAtStop(8,0)
 }
 return {checks:count,objects:goods.length}
}

async function verify(){
 const browser=await engine.launch(engine===webkit?{executablePath:webkit.executablePath()}:{
  executablePath:process.env.CHROMIUM||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
 })
 try{
  const page=await browser.newPage({
   viewport:{width:390,height:807},hasTouch:true,isMobile:true,
   deviceScaleFactor:1,reducedMotion:process.env.NORMAL?'no-preference':'reduce'
  })
  const errors=[]
  page.setDefaultTimeout(95000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/world.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+'\nwindow.checkGrips='+marketChecks.toString()+
    '\nwindow.marketState=()=>({position:rig.position.toArray(),walking:navigator3D.walking,scale:hands.pivot.scale.x,held:hands.active?.userData.title,stop})'})
  })
  const tap=id=>page.tap('#'+id)
  const settle=async()=>{
   await page.waitForFunction(()=>!window.marketState().walking)
   return page.evaluate(()=>window.marketState())
  }
  await page.goto(new URL('?stop=market',base).href)
  await page.waitForSelector('body.market:not(.changing) #reverse')
  await page.waitForLoadState('networkidle')
  if(process.env.ONLYXR)return console.log('PASS',await page.evaluate(()=>window.checkGrips()))
  const start=await settle()
  await tap('forward')
  const forward=await settle()
  assert(forward.position[2]<start.position[2]-.9)
  await tap('reverse')
  assert.deepEqual((await settle()).position,start.position)
  await page.touchscreen.tap(195,603)
  const walk=await settle()
  assert(walk.position[2]<-2)
  await tap('reverse')
  assert.deepEqual((await settle()).position,start.position)
  console.log('Tap and ground movement, with retracing, passed.')
  const press=async(id,condition)=>{
   const rect=await page.locator('#'+id).boundingBox()
   await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2)
   await page.mouse.down()
   await page.waitForFunction(condition)
   await page.mouse.up()
  }
  await press('forward',()=>marketState().position[2]<-1.62)
  await press('reverse',()=>marketState().position[2]>-1.56)
  await page.evaluate(()=>{
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',key:'w'}))
  })
  const k=await settle()
  await page.evaluate(()=>{
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyS',key:'s'}))
  })
  assert((await settle()).position[2]>k.position[2]+.8)
  console.log('Held arrows and quick keyboard reversal passed.')
  await tap('explore');await tap('walkToggle')
  assert(!await page.isVisible('#reverse'))
  await tap('explore');await tap('walkToggle')
  await tap('explore');await page.getByRole('button',{name:'Big jar',exact:true}).tap()
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await page.touchscreen.tap(195,403)
  await page.waitForSelector('#putBack')
  assert.equal((await settle()).held,'Calcite jar')
  if(engine===chromium){
   await tap('putBack')
   const cdp=await page.context().newCDPSession(page)
   const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   const a={id:1,x:100,y:378},b={id:2,x:258,y:378}
   await touch('touchStart',[a])
   await touch('touchStart',[a,b])
   const initial=await settle()
   assert.equal(initial.held,'Calcite jar')
   await touch('touchMove',[{...a,x:74,y:421},{...b,x:292,y:421}])
   await touch('touchEnd',[])
   const zoomed=await settle()
   assert(zoomed.scale>initial.scale*1.15)
   await cdp.detach()
  }
  const picked=await settle()
  await tap('carry');await tap('reverse')
  const carrying=await settle()
  assert.equal(carrying.held,'Calcite jar')
  assert.equal(carrying.stop,8)
  assert.notDeepEqual(carrying.position,picked.position)
  await tap('putBack')
  assert(!(await settle()).held)
  console.log('Jar view, inspect, carry, reverse and return passed.')
  console.log('PASS',await page.evaluate(()=>window.checkGrips()))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
