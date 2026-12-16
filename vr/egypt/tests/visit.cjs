// Use an HTTP server with Range support for audio seeking. No live writes.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=new URL(process.env.EGYPT_URL||'http://localhost:8080/vr/egypt/')
const target=path=>new URL(path,base).href

async function verify(){
 const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM||undefined,
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
 })
 try{
  const page=await browser.newPage({
   viewport:{width:375,height:693},hasTouch:true,isMobile:true,
   deviceScaleFactor:1,reducedMotion:'reduce'
  })
  const errors=[],tracks=new Set()
  page.setDefaultTimeout(120000)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',msg=>{
   const s=msg.text()
   if(/CONTEXT_LOST|Could not load the model|Shader Error/.test(s))errors.push(s.slice(0,250))
  })
  page.on('response',r=>{
   if(r.status()>=400&&r.url().startsWith(base.href))errors.push(r.status()+' '+r.url())
   if(r.url().endsWith('.mp3'))tracks.add(r.url())
  })
  const tap=selector=>page.tap(selector)
  async function arrive(title,step){
   await page.locator('body:not(.changing) #name:text-is("'+title+'")').waitFor()
   assert((await page.textContent('#kicker')).startsWith('Step '+step+' of 11'))
   await page.waitForLoadState('networkidle')
   const b=await page.locator('#advance').boundingBox()
   assert(b&&b.y+b.height<=694&&b.height>=43&&b.x+b.width<=376)
   assert.equal(await page.locator('dialog[open]').count(),0)
   console.log(step,title)
  }
  async function next(title,step){
   await tap('#advance')
   await arrive(title,step)
  }
  async function view(name){
   await tap('#explore')
   await tap('#angles button:text-is("'+name+'")')
  }
  // Test a standalone player with no WebGL initialization or automatic sound.
  await page.goto(target('soundtrack/'))
  await page.waitForSelector('#queue button')
  assert.equal(await page.locator('canvas').count(),0)
  assert.equal(tracks.size,0)
  const buttons=page.locator('#queue button')
  assert.equal(await buttons.count(),7)
  for(let i=0;i<7;i++){
   await buttons.nth(i).tap()
   await page.waitForFunction(index=>{
    const a=document.querySelector('audio')
    return document.querySelectorAll('#queue button')[index].getAttribute('aria-current')==='true'&&
     a.currentSrc===document.querySelector('#file').href&&!a.paused&&a.currentTime>.06
   },i)
  }
  await tap('#play')
  assert.equal(tracks.size,7)
  await page.goto(target(''))
  await page.waitForSelector('#begin:enabled')
  await tap('#begin')
  await arrive('Maker Station',1)
  await next('Village market',2)
  await next('Market dock',3)
  assert.equal(await page.getAttribute('#advance','aria-label'),'Set Sail to the Royal Dock')
  await next('Nile voyage',3)
  await page.waitForFunction(()=>document.querySelector('#wake').style.transform!=='scaleX(0)')
  await tap('#advance')
  assert.equal(await page.getAttribute('#sail','data-state'),'paused')
  await tap('#advance')
  assert.equal(await page.getAttribute('#sail','data-state'),'sailing')
  await tap('#sail')
  await arrive('Royal landing',3)
  await next('Royal palace',4)
  await view('Vines')
  await view('Animals')
  await view('Garden')
  await tap('#stopWalk')
  await next('King Menkaure',5)
  await view('Queen')
  await arrive('The queen',5)
  await view('Guards')
  await arrive('Palace guards',5)
  await next('The Nile',6)
  await next('Great Sphinx',7)
  await next('Great Pyramid',8)
  for(const label of ['Go inside','Walk up','Walk the gallery','Enter the chamber']){
   await tap('#walkPath')
   await page.waitForFunction(text=>document.querySelector('#walkPath').textContent===text,label)
  }
  await tap('#walkPath')
  await arrive('King’s Chamber',9)
  for(const title of ['Plain room','Gifts','Jewels','Mummies','Door'])await view(title)
  await page.touchscreen.tap(187,336)
  await arrive('Great Step',8)
  await next('King’s Chamber',9)
  await next('The baker',10)
  await next('Welcome home!',11)
  await tap('#replay')
  await arrive('Maker Station',1)
  assert.deepEqual(errors,[])
  console.log('Seven tracks, eleven stops, reverse passage and replay passed.')
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
