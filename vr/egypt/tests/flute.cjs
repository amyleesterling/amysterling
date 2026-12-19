// Measure the animated skin, not a second copy of the rig's mouth offset.
// Inject the probe only in Playwright's response to the local test page.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=new URL(process.env.EGYPT_URL||'http://localhost:8080/vr/egypt/')
const engine=process.env.WEBKIT?webkit:chromium

function checkFlute(){
 const player=scene.getObjectByName('Court · flutist')
 const pipe=player.getObjectByName('End-blown reed flute')
 let skin
 player.getObjectByName('flutist').traverse(o=>{if(o.isSkinnedMesh)skin=o})
 // These four vertices bracket the center of the lower lip in flutist.glb.
 // Both levels of detail and the pocket model share their vertex layout.
 const bottomLip=[19860,19861,19862,19865]
 const tips=skin.skeleton.bones.filter(b=>/(Index|Middle|Ring|Thumb)4$/.test(b.name))
 const face=new T.Vector3(),point=new T.Vector3(),range=new T.Box3()
 let mouth=0,grip=0
 for(let frame=0;frame<1440;frame++){
  if(frame%360===0)player.setDetail(frame%720===0)
  player.wave(frame/24)
  player.updateMatrixWorld(true)
  face.set(0,0,0)
  for(const i of bottomLip)face.add(skin.localToWorld(skin.getVertexPosition(i,point)))
  face.multiplyScalar(1/bottomLip.length)
  range.expandByPoint(face)
  mouth=Math.max(mouth,pipe.worldToLocal(face).length())
  for(const finger of tips){
   pipe.worldToLocal(finger.getWorldPosition(point))
   if(point.y>-.16||point.y<-.44)throw Error('Finger slipped along the flute: '+finger.name)
   grip=Math.max(grip,Math.hypot(point.x,point.z))
  }
 }
 return {mouth,grip,fingers:tips.length,motion:range.getSize(point).length(),compact}
}

async function verify(){
 const browser=await engine.launch(engine===webkit?{executablePath:webkit.executablePath()}:{
  executablePath:process.env.CHROMIUM||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
 })
 try{
  const page=await browser.newPage({viewport:{width:620,height:465}})
  page.setDefaultTimeout(120000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/world.js*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+'\nwindow.checkFlute='+checkFlute.toString()})
  })
  for(const quality of ['light','full'])for(const stop of ['nile','king']){
   await page.goto(new URL('?stop='+stop+'&quality='+quality,base).href,{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>window.checkFlute&&document.body.classList.contains('changing')===false&&document.getElementById('name').innerText.length>0)
   const r=await page.evaluate(()=>window.checkFlute())
   assert.equal(r.compact,quality==='light')
   assert.equal(r.fingers,8)
   assert(r.motion>.02,'player must move during the sample')
   assert(r.mouth<.002,'mouthpiece drifted away from the lip')
   assert(r.grip<.032,'fingers lost their grip')
   console.log('PASS',stop,quality,'1440 poses, max lip error',(1000*r.mouth).toFixed(2),'mm')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
