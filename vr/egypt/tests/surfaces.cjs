// Hold one request past the transition, fail one normal twice, and fail
// the mineral map once. Interception and instrumentation stay in this page.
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
  const p=await browser.newPage({
   viewport:{width:390,height:807},hasTouch:true,isMobile:true,reducedMotion:'reduce'
  })
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(/GL_INVALID|CONTEXT_LOST|GL_INVALID_VALUE|WebGLState|Shader Error/.test(m.text()))errors.push(m.text().slice(0,190))})
  p.setDefaultTimeout(90000)
  let blocked,retries=0,failures=0
  await p.route('**/world.js*',async r=>{
   const response=await r.fetch()
   const body=(await response.text()).replace('renderer.render(scene,cam);dirty=false',
    'window.firstPaint??=window.mapsNow();renderer.render(scene,cam);dirty=false')
   await r.fulfill({response,body:body+`
    window.mapsNow=()=>Object.fromEntries(Object.entries(cache)
     .filter(([id,m])=>m.isTexture)
     .map(([id,m])=>[id,m.image?.width||0]))
   `})
  })
  await p.route('**/estate/sun/lime-s.webp',r=>{blocked=r})
  await p.route('**/estate/sun/worktop-n-s.webp',r=>{failures++;return r.abort()})
  await p.route('**/estate/sun/calcite-s.webp',r=>++retries===1?r.abort():r.continue())
  await p.goto(new URL('?stop=market&view=potter&quality=light',base).href,{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>!!window.firstPaint&&!document.body.classList.contains('changing'))
  const first=await p.evaluate(()=>window.firstPaint)
  assert(Object.keys(first).length>10)
  for(const [id,size] of Object.entries(first))assert(size>0,'Empty texture on first frame '+id)
  const lime='estate/sun/lime-s.webp-true',grain='estate/sun/worktop-n-s.webp-false',calcite='estate/sun/calcite-s.webp-true'
  assert.equal(first[lime],1)
  await p.waitForFunction(id=>mapsNow()[id]>1,calcite)
  const photo=async name=>{if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'-'+name+'.jpg'})}
  await photo('swatch')
  assert(blocked)
  await blocked.continue()
  await p.waitForLoadState('networkidle')
  await p.waitForFunction(id=>mapsNow()[id]>1,lime)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const later=await p.evaluate(()=>mapsNow())
  await photo('finished')
  assert.equal(later[lime],832)
  assert.equal(later[grain],1)
  assert.equal(failures,2)
  assert.equal(retries,2)
  assert.deepEqual(errors,[])
  console.log('First frame',Object.keys(first).length,'maps populated. Retry, permanent fallback and late full-size replacement passed.')
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
