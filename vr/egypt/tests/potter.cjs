// Playwright, no credentials. Instrument ray projections in the test page only.
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const engine=process.env.WEBKIT?webkit:chromium
const base=new URL(process.env.EGYPT_URL||'http://localhost:8080/vr/egypt/')
async function verify(){
 const browser=await engine.launch(engine===webkit?{executablePath:webkit.executablePath()}:{
  executablePath:process.env.CHROMIUM||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
 })
 try{
  const width=Number(process.env.W)||390,height=Number(process.env.H)||807
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<500,
   reducedMotion:process.env.NORMAL?'no-preference':'reduce',deviceScaleFactor:1})
  const errors=[]
  page.setDefaultTimeout(120000)
  page.on('pageerror',error=>{errors.push(error.message);console.log(error.message)})
  page.on('console',msg=>{
   const s=msg.text()
   if(/CONTEXT_LOST|Could not load the model|Shader Error/.test(s))errors.push(s.slice(0,360))
  })
  page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base.href))errors.push(r.status()+' '+r.url())})
  await page.route('**/world.js*',async r=>{
   const response=await r.fetch()
   await r.fulfill({response,body:await response.text()+`
    window.craft=()=>({step:courtMotion?.wheel?.stage,finished:courtMotion?.wheel?.formed,
     view:viewIndex,held:hands.active?.userData.title,stop,tip:document.getElementById('tip').textContent})
    // A child can finish the piece and pick it up before another frame.
    // Check the actual GPU upload, not just the title or the CPU geometry.
    window.quickLift=async count=>{
     const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     items.find(o=>o.userData.title==='Spare clay').userData.fn()
     const hit=items.find(o=>o.userData.title==='Potter’s wheel')
     for(let j=1;j<=4;j++){
      hit.userData.fn()
      if(j===count)await wait()
     }
     const {object}=hit.userData.goods
     const position=object.geometry.attributes.position
     let uploaded=false,first=null
     position.onUpload(()=>{uploaded=true})
     object.onBeforeRender=()=>{if(first===null)first=uploaded}
     hands.grab(hit)
     await wait()
     const title=hands.active.userData.title
     hands.release(true)
     await wait()
     return {title,first}
    }
    window.projectItem=([name,dy])=>{
     const item=items.find(h=>h.userData.title===name)
     if(!item)throw Error('No '+name)
     const v=item.position.clone();v.y+=dy;v.project(cam)
     return [innerWidth*(1+v.x)*.5,innerHeight*(1-v.y)*.5]
    }
   `})
  })
  const tap=s=>page.tap(s)
  const photo=async name=>{
   if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'-'+name+'.jpg',quality:94})
  }
  const settle=async()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const state=()=>page.evaluate(()=>craft())
  const pick=async (title,dy=0)=>{
   await settle()
   const [x,y]=await page.evaluate(s=>projectItem(s),[title,dy])
   assert(x>1&&x<width-1&&y>5&&y<height-5,'Out of view '+title+' at '+x+','+y)
   await page.touchscreen.tap(x,y)
  }
  const visit=async link=>{
   await page.goto(new URL('?stop='+link,base).href)
   await page.waitForSelector('body.walk:not(.changing) #advance')
   await page.waitForLoadState('networkidle');await settle()
  }
  await visit('market&view=potter')
  assert.equal((await state()).view,5)
  await photo('clay')
  assert.match((await state()).tip,/clay/)
  for(const [index,kind] of ['jar','bowl','flask'].entries()){
   if(index){
    await pick('Spare clay')
    await page.waitForFunction(()=>craft().step===0)
   }
   for(let j=1;j<=4;j++){
    await pick('Potter’s wheel')
    await page.waitForFunction(n=>craft().step===n,j)
    if(j===4)await page.waitForFunction(()=>craft().finished)
    if(!index)await photo('step'+j)
   }
   const title='Your clay '+kind
   assert.equal(await page.evaluate(()=>localStorage.getItem('sophieGizaClay1')),String(index))
   await pick(title);await page.waitForSelector('#putBack')
   assert.equal((await state()).held,title)
   await photo(kind)
   if(index===0){
    await tap('#carry');await tap('#carry')
    await tap('#aboutHeld')
    await page.waitForSelector('#note[open]')
    assert.match(await page.textContent('#detail'),/kiln/)
    await tap('#close')
   }
   await tap('#putBack')
   await page.waitForFunction(()=>!craft().held)
   console.log('Shaped, picked up and returned',kind)
  }
  await tap('#explore');await tap('#angles button:text-is("Pottery")')
  await pick('Potter',.56)
  await page.waitForSelector('#hologram:not([hidden]) #whoPlay')
  assert.equal(await page.innerText('#whoPlay'),'Make a pot')
  await tap('#whoPlay')
  assert.equal((await state()).view,5)
  assert.equal(await page.textContent('#angles button[aria-current="true"]'),'Make a pot')
  assert((await state()).finished)
  await tap('#explore');await tap('#angles button:text-is("Street")')
  await tap('#explore');await tap('#angles button:text-is("Make a pot")')
  assert((await state()).finished)
  assert.match((await state()).tip,/flask/)
  if(!process.env.NORMAL){
   for(const [n,kind] of ['jar','bowl','flask'].entries()){
    const report=await page.evaluate(j=>quickLift(j),1+n%2)
    assert.deepEqual(report,{title:'Your clay '+kind,first:true})
   }
   console.log('Fast taps and immediate pickup of all three shapes passed.')
  }
  await visit('home')
  await photo('home')
  await pick('Your clay flask');await page.waitForSelector('#putBack')
  assert.equal((await state()).held,'Your clay flask')
  await tap('#putBack')
  assert.deepEqual(errors,[])
  console.log('PASS   Maker Station restored the finished pot',width,height)
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
