// Run against a server that supports media byte ranges. The two simulated
// startup failures are local to Playwright, even if the host is the live site.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=new URL(process.env.EGYPT_URL||'http://localhost:8080/vr/egypt/')
const engine=process.env.WEBKIT?webkit:chromium

async function verify(){
 const browser=await engine.launch(engine===webkit?{executablePath:webkit.executablePath()}:{
  executablePath:process.env.CHROMIUM||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
 })
 try{
  const page=await browser.newPage({
   viewport:{width:390,height:807},hasTouch:true,isMobile:true,deviceScaleFactor:1
  })
  let attempts=0,requests=0
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(r.url().endsWith('.mp3'))requests++})
  await page.route('**/world.js*',route=>++attempts<=2?
   route.fulfill({status:503,body:'Temporary failure',contentType:'text/plain'}):route.continue())
  await page.addInitScript(()=>{
   // Observe the actual streams and the music output, before other sound effects.
   const edges=new Map(),sources=[],original=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(node,...rest){
    const result=original.call(this,node,...rest)
    edges.set(this,node)
    if(this instanceof MediaElementAudioSourceNode)sources.push(this)
    return result
   }
   window.streams=sources
   window.monitor=()=>{
    const bed=edges.get(edges.get(sources[0]))
    const scope=bed.context.createAnalyser()
    scope.fftSize=8192
    const data=new Float32Array(scope.fftSize)
    bed.connect(scope)
    window.level=()=>{scope.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs))}
    window.gain=()=>bed.gain.value
   }
  })
  await page.goto(base.href)
  await page.locator('#begin:text-is("Try again")').waitFor()
  await page.waitForTimeout(1250)
  assert.equal(attempts,2)
  await page.tap('#begin')
  await page.locator('#begin:text-is("Start journey")').waitFor()
  assert.equal(attempts,3)
  assert.equal(requests,0)
  await page.tap('#listen')
  await page.waitForFunction(()=>streams.length===1)
  await page.evaluate(()=>monitor())
  await page.tap('#options')
  const expectMusic=async key=>{
   await page.waitForFunction(k=>{
    const playing=streams.map(s=>s.mediaElement).filter(a=>!a.paused)
    return playing.length===1&&playing[0].src.endsWith('/'+k+'.mp3')&&
     playing[0].currentTime>.2&&level()>.0001
   },key)
   console.log('Playing',key)
  }
  await expectMusic('lotus')
  for(const key of ['market','palace','sphinx','garden','pyramid','bakery']){
   await page.selectOption('#musicChoice',key)
   await expectMusic(key)
  }
  await page.evaluate(async()=>{
   const url=performance.getEntriesByType('resource').find(r=>/\/music\.js\?v/.test(r.name)).name
   window.score=await import(url)
   score.room(6);score.gardenMusic(3)
  })
  await expectMusic('bakery')
  assert.equal(await page.textContent('#nowPlaying'),'On repeat')
  await page.selectOption('#musicChoice','auto')
  await expectMusic('garden')
  assert.equal(await page.textContent('#nowPlaying'),'Shade of the Vines')
  await page.evaluate(()=>score.gardenMusic(-1))
  await expectMusic('palace')
  await page.evaluate(()=>score.duck(true))
  await page.waitForFunction(()=>gain()<.06)
  await page.evaluate(()=>score.duck(false))
  await page.waitForFunction(()=>gain()>.25)
  await page.locator('#scoreVolume').fill('0')
  await page.waitForFunction(()=>gain()<.001&&level()<.001)
  await page.locator('#scoreVolume').fill('80')
  await page.waitForFunction(()=>gain()>.22&&level()>.001)
  await page.tap('#sound')
  await page.waitForFunction(()=>streams.every(s=>s.mediaElement.paused))
  assert.equal(await page.evaluate(()=>streams.length),2)
  assert.deepEqual(errors,[])
  console.log('Startup recovery, seven tracks, scene changes, narration, volume and mute passed.')
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
