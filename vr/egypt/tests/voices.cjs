// Serve the site with byte ranges. Inject observation points only in this page.
// All interactions use the tour's own audio context, assets and controls.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=new URL(process.env.EGYPT_URL||'http://localhost:8080/vr/egypt/')
const engine=process.env.WEBKIT?webkit:chromium

function observe(animated){
 const edges=new WeakMap(),connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start
 const list=window.recorded=[],calls=window.calls=[]
 let latest=null
 AudioNode.prototype.connect=function(dest,...rest){
  if(!edges.has(this))edges.set(this,dest)
  return connect.call(this,dest,...rest)
 }
 AudioBufferSourceNode.prototype.start=function(...args){
  const pan=edges.get(edges.get(this))
  if(pan instanceof PannerNode){
   const context=this.context,scope=context.createAnalyser()
   scope.fftSize=8192
   const data=new Float32Array(scope.fftSize)
   pan.connect(scope)
   const entry={x:pan.positionX?.value,kind:pan.panningModel,peak:0,duration:this.buffer.duration}
   entry.samples=this.buffer.getChannelData(0).some(x=>Math.abs(x)>.005)
   list.push(entry);latest=entry
   const measure=()=>{
    scope.getFloatTimeDomainData(data)
    for(const x of data)entry.peak=Math.max(entry.peak,Math.abs(x))
   }
   const interval=setInterval(measure,60)
   this.addEventListener('ended',()=>{measure();clearInterval(interval);scope.disconnect();entry.ended=true})
  }
  return start.apply(this,args)
 }
 addEventListener('egypt-speaking',e=>{
  window.talking=e.detail
  if(e.detail&&!document.getElementById('vendorCalls').checked&&document.getElementById('speech').hidden){
   window.manualWithoutCaptions=true
  }
 })
 addEventListener('egypt-caption',e=>{
  const last=calls.at(-1)
  if(last&&!last.endedAt)last.endedAt=performance.now()
  if(e.detail&&!e.detail.unavailable){
   console.debug('voice-check',e.detail.id)
   calls.push({id:e.detail.id,x:latest.x,at:performance.now()})
   latest.id=e.detail.id
   // With continuous animation, a software renderer can take seconds for a
   // frame. Keep this one transient click inside the page on those runs.
   if(animated&&calls.length===1)queueMicrotask(()=>{
    const speech=document.getElementById('speech')
    if(!speech.hidden&&speech.innerText.includes('bowl for water'))speech.click()
   })
  }
 })
}
function inspect(){
 window.checkVoice={
  pickJar(){
   const jar=items.find(i=>i.userData.goods&&/jar/i.test(i.userData.title))
   return hands.grab(jar)
  },
  walkToGrain(){rig.position.set(0,0,-8.5);yaw=pitch=0;dirty=true},
  visitSpeaker,
  checkMenu(){
   const group=new T.Group()
   let on=false,heard=0
   const menu=createNavigation(group,{toggleSound(){on=!on},soundOn:()=>on,action:'Next',destination:'Boat',previous(){},next(){}})
   const button=name=>group.getObjectByName(name)
   const tap=name=>button(name).userData.click()
   const line={name:'Potter',reading:'Henu nefer!',meaning:'A fine bowl!'}
   const result=[]
   tap('Sound');menu.update(cam,123,[],new T.Raycaster())
   result.push(!!button('Mute'))
   menu.subtitle(line);menu.message('Turn to the left')
   result.push(!!button('Egyptian translation'))
   menu.subtitle(null)
   result.push(!button('Egyptian translation'))
   menu.profile({title:line.name,source:'Market',body:'A maker of jars.',phrase:line},()=>menu.closeStudy(),null,()=>heard++)
   tap('Hear');tap('Done')
   result.push(heard===1&&!menu.inspecting&&button('Mute').visible)
   menu.dispose()
   result.push(!group.children.length)
   return result
  }
 }
}
async function verify(){
 const browser=await engine.launch(engine===webkit?{executablePath:webkit.executablePath()}:{
  executablePath:process.env.CHROMIUM||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
 })
 try{
  const p=await browser.newPage({viewport:{width:390,height:807},isMobile:true,hasTouch:true,
   deviceScaleFactor:process.env.NORMAL ? .5 : 1,reducedMotion:process.env.NORMAL?'no-preference':'reduce'})
  const files=[],errors=[]
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('console',m=>{if(m.text().startsWith('voice-check'))console.log(m.text())})
  p.on('request',r=>{if(r.url().endsWith('.mp3'))files.push(r.url())})
  await p.addInitScript(observe,!!process.env.NORMAL)
  await p.route('**/world.js*',async r=>{
   const res=await r.fetch()
   await r.fulfill({response:res,body:await res.text()+'\n;('+inspect.toString()+')()'})
  })
  const load=async place=>{
   await p.goto(new URL('?stop='+place,base).href)
   await p.locator('body.walk:not(.changing) #advance').waitFor()
   await p.waitForLoadState('networkidle')
  }
  const calls=()=>p.evaluate(()=>window.calls.map(c=>c.id))
  const wait=id=>p.waitForFunction(id=>calls.some(c=>c.id===id),id)
  const toggle=()=>p.tap('#listen')
  await load('market')
  console.log('Market ready')
  assert.equal(files.length,0)
  assert.deepEqual(await p.evaluate(()=>checkVoice.checkMenu()),[true,true,true,true,true])
  await toggle()
  await wait('potter')
  if(!process.env.NORMAL){
   assert.match(await p.innerText('#speech'),/bowl for water/i)
   await p.waitForFunction(()=>recorded.some(s=>s.id==='potter'&&s.peak>.001),null,{timeout:7000})
   await p.tap('#speech')
  }
  await p.waitForFunction(()=>calls.filter(c=>c.id==='potter').length===2)
  await wait('jeweler')
  const voices=await p.evaluate(()=>recorded.filter(item=>item.id))
  assert.equal(voices[0].kind,'HRTF')
  assert.ok(voices.some(s=>s.id==='potter'&&s.samples&&(s.peak>.001||process.env.NORMAL&&s.ended)),
   'non-silent output through the panner')
  if(voices[0].x!=null)assert.ok(voices[0].x<0&&voices.at(-1).x>0,'left and right stalls')
  await p.evaluate(()=>checkVoice.walkToGrain())
  await wait('grainseller')
  assert.deepEqual((await calls()).slice(0,5),['potter','potter','jeweler','lady','grainseller'])
  const timed=await p.evaluate(()=>calls.slice(1,4))
  for(const line of timed)assert.ok(line.endedAt-line.at>=6750,line.id+' caption vanished too quickly')
  console.log('Directional sound, caption replay and the grain exchange passed.')
  await toggle()
  assert.ok(await p.evaluate(()=>speech.hidden&&!talking))
  await p.tap('#options')
  await p.uncheck('#vendorCalls')
  await p.uncheck('#captions')
  await p.tap('#settings [data-dismiss]')
  await p.evaluate(()=>checkVoice.visitSpeaker('potter'))
  await p.tap('#whoPhrase')
  await p.waitForFunction(()=>window.manualWithoutCaptions)
  assert.ok(await p.evaluate(()=>speech.hidden))
  await p.tap('#whoClose')
  const count=await p.evaluate(()=>recorded.length)
  assert.ok(await p.evaluate(()=>checkVoice.pickJar()))
  await p.waitForFunction(()=>document.body.classList.contains('looking'))
  await p.tap('#putBack')
  // On a slow software renderer a frame can exceed the entire impact.
  // Require real-time analyser output on the standard touch run. With
  // continuous animation also accept a started source with nonzero PCM.
  await p.waitForFunction(([count,animated])=>recorded.slice(count).some(s=>
   !s.id&&s.samples&&(s.peak>.001||animated&&s.ended)),[count,!!process.env.NORMAL],{timeout:20000})
  assert.ok(files.some(name=>name.endsWith('/sounds/clay.mp3')),'jar makes a clay sound')
  console.log('Manual speech without captions and the jar sound passed.')
  await p.route('**/voices/dockworker.mp3',r=>r.fulfill({status:503,body:''}),{times:1})
  await p.evaluate(()=>checkVoice.visitSpeaker('dockworker'))
  await p.tap('#whoPhrase')
  await p.locator('#whoPhrase small:text-matches("Retry")').waitFor()
  await p.evaluate(()=>{window.manualWithoutCaptions=false})
  await p.tap('#whoPhrase')
  await p.waitForFunction(()=>window.manualWithoutCaptions)
  assert.equal(files.filter(s=>s.endsWith('/dockworker.mp3')).length,2)
  await p.tap('#whoClose')
  let unblock
  const held=new Promise(done=>{unblock=done})
  await p.route('**/voices/captain.mp3',async r=>{await held;await r.continue()})
  await p.evaluate(()=>checkVoice.visitSpeaker('captain'))
  const began=p.waitForRequest('**/voices/captain.mp3')
  await p.tap('#whoPhrase');await began
  await toggle()
  const pending=await p.evaluate(()=>recorded.length)
  unblock();await p.waitForLoadState('networkidle')
  await p.waitForTimeout(600)
  assert.equal(await p.evaluate(()=>recorded.length),pending,'late file after mute')
  console.log('XR control simulation, failed download, retry and mute passed.')
  await load('king')
  await toggle()
  await wait('menkaure')
  assert.match(await p.innerText('#speech'),/Welcome in peace/)
  await wait('envoy')
  assert.deepEqual(await calls(),['menkaure','envoy'])
  assert.match(await p.innerText('#speech'),/prosperity and health/)
  console.log('Menkaure and the gift bearer spoke in order.')
  await p.goto(new URL('voices/#baker',base).href)
  await p.locator('#people button').first().waitFor()
  assert.equal(await p.locator('#people button').count(),10)
  assert.match(await p.getAttribute('#visit','href'),/stop=baker&speaker=baker/)
  assert.ok(await p.evaluate(()=>voice.paused))
  await p.tap('#slow');await p.tap('#listen')
  await p.waitForFunction(()=>voice.currentTime>0&&voice.playbackRate===.75)
  await p.tap('#slow')
  await p.evaluate(()=>{
   window.played=[]
   voice.onplaying=()=>played.push(voice.currentSrc)
  })
  await p.tap('#tour')
  await p.waitForFunction(()=>played.length>=10&&voice.paused&&document.querySelector('#tour span').textContent==='Play all')
  assert.equal(await p.evaluate(()=>new Set(played).size),10)
  assert.deepEqual(errors,[])
  console.log('The phone guide played all ten lines.')
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
