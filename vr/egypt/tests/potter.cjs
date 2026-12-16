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
    window.craft=()=>{
     const w=courtMotion?.wheel
     const state=w?.editor.state
     return {view:viewIndex,mode:state?.mode,finished:w?.formed,shape:state?.shape,marks:state?.marks,
      held:hands.active?.userData.title,stop,tip:document.getElementById('clayHint')?.textContent}
    }
    window.projectClay=([angle,h])=>{
     const w=courtMotion.wheel,s=w.editor.state.shape
     const r=s.r[Math.round((s.r.length-1)*h)]
     const pt=w.center.clone().add(new T.Vector3(r*Math.cos(angle),.004+(s.h-.004)*h,-r*Math.sin(angle))).project(cam)
     return [(pt.x+1)*innerWidth/2,(1-pt.y)*innerHeight/2]
    }
    // A child can finish the piece and pick it up before another frame.
    // Check the real GPU upload and the shape it received.
    window.quickLift=async kind=>{
     const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     const w=courtMotion.wheel
     w.editor.commit('new');w.editor.commit('start:'+kind)
     await wait()
     w.editor.commit('paint');w.editor.commit('tool:owl')
     w.editor.begin('tip',{u:.5,v:.45,exterior:true},{x:0,y:.15})
     w.editor.end('tip')
     w.editor.commit('fire')
     const hit=items.find(o=>o.userData.title==='Your clay '+['jar','bowl','flask'][kind])
     const {object}=hit.userData.goods
     const position=object.geometry.attributes.position
     let uploaded=false,first=null
     position.onUpload(()=>{uploaded=true})
     object.onBeforeRender=()=>{if(first===null)first=uploaded}
     w.editor.commit('lift')
     await wait()
     const title=hands.active.userData.title
     hands.release(true)
     await wait()
     return {title,first}
    }
    window.pigment=([title,u,v])=>{
     const o=scene.getObjectByName(title)||items.find(h=>h.userData.title===title)?.userData.goods?.object
     const c=o.material.map.image
     const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     let hash=0,ink=0
     for(let i=0;i<bytes.length;i+=4){
      if(!bytes[i+3])continue
      ink++
      hash=(Math.imul(hash,31)+i+bytes[i]*101+bytes[i+1]*11+bytes[i+2])|0
     }
     const opacity=bytes[(Math.floor(v*c.height)*c.width+Math.floor(u*c.width))*4+3]
     return {ink,hash,opacity,vertices:o.geometry.attributes.position.count}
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
   await page.waitForSelector(link.startsWith('market')?'body.throwing:not(.changing) #clayTray':'body.walk:not(.changing) #advance')
   await page.waitForLoadState('networkidle');await settle()
  }
  const cmd=key=>tap('[data-clay="'+key+'"]')
  const onPot=(angle,h)=>page.evaluate(s=>projectClay(s),[angle,h])
  const press=async (angle,h)=>page.touchscreen.tap(...await onPot(angle,h))
  const wet='Clay on a wheel'
  const pigment=(title=wet,u=.5,v=.5)=>page.evaluate(p=>window.pigment(p),[title,u,v])
  const swipe=async(a,b,touch=false)=>{
   if(engine===chromium&&touch){
    const cdp=await page.context().newCDPSession(page)
    const input=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y])=>({x,y}))})
    await input('touchStart',[a])
    for(let i=1;i<=4;i++)await input('touchMove',[a.map((x,j)=>x+(b[j]-x)*i/4)])
    await input('touchEnd',[]);await cdp.detach()
   }else{
    await page.mouse.move(...a);await page.mouse.down()
    await page.mouse.move(...b,{steps:5});await page.mouse.up()
   }
  }
  await visit('market&view=potter')
  const start=await state()
  assert.equal(start.mode,'shape')
  assert.equal(start.view,5)
  assert.match(start.tip,/indent/)
  await photo('shape')
  // A click makes a local impression. A drag away from the center widens
  // the selected row on the left and right. No forced stage progression.
  await page.mouse.click(...await onPot(0,.5))
  const mid=s=>s.shape.r[28]
  const indent=await state()
  assert(mid(indent)<mid(start)-.01)
  assert(Math.abs(start.shape.r[0]-indent.shape.r[0])<.001)
  await cmd('undo')
  assert.deepEqual((await state()).shape,start.shape)
  await cmd('redo')
  assert.deepEqual((await state()).shape,indent.shape)
  await cmd('undo')
  for(const side of [-1,1]){
   const a=await onPot(side*.42,.5)
   await swipe(a,[a[0]+side*Math.min(width*.078,48),a[1]-15],side<0)
   const wide=await state()
   assert(mid(wide)>mid(start)+.01,'drag outward on '+side)
   assert(wide.shape.h>start.shape.h+.004)
   if(side<0)await cmd('undo')
  }
  const wide=await state()
  await cmd('smooth');await cmd('undo')
  assert.deepEqual((await state()).shape,wide.shape)
  await cmd('paint')
  await settle()
  const a=await onPot(-.36,.5),b=await onPot(.36,.5)
  await swipe(a,b,true)
  const brushed=await pigment()
  assert(brushed.ink>140&&brushed.opacity>0,'paint stroke intersects the center of the jar')
  assert((await state()).marks[0].path.length>=4)
  await cmd('tool:erase')
  await press(0,.5)
  assert((await pigment()).ink<brushed.ink)
  await cmd('undo')
  assert.deepEqual(await pigment(),brushed)
  await cmd('undo')
  assert.equal((await pigment()).ink,0)
  for(const [id,color,angle,y] of [['water',1,0,.27],['rim',0,0,.77],['ankh',3,0,.52],['eye',0,-.67,.52],['lotus',0,.67,.52]]){
   await cmd('tool:'+id);await cmd('ink:'+color);await press(angle,y)
  }
  const painted=await pigment(),pattern=(await state()).marks
  assert.equal(pattern.length,5)
  assert(painted.ink>brushed.ink)
  await photo('paint')
  await cmd('shape');await settle();await press(0,.395)
  assert.deepEqual(await pigment(),painted)
  await cmd('undo')
  await cmd('paint');await cmd('right');await settle()
  await cmd('tool:scarab');await press(0,.49)
  const turned=(await state()).marks.at(-1)
  assert(turned.path[0]<.46,'wheel turns beneath the brush')
  await cmd('undo');await cmd('left')
  assert.deepEqual((await state()).marks,pattern)
  assert.equal(await page.evaluate(()=>localStorage.getItem('sophieGizaPot2')),null)
  const firePot=async()=>{
   await cmd('fire')
   await page.waitForSelector('#clayStudio[data-mode="ready"]')
   await settle()
  }
  await firePot()
  await photo('fired')
  assert.deepEqual(await pigment('Your clay jar'),painted)
  const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('sophieGizaPot2')))
  assert.deepEqual(data.shape,wide.shape);assert.deepEqual(data.marks,pattern)
  console.log('Indent, widen, lift, undo, redo, brush, erase, stamp, band, reshape, turn and fire passed.')
  for(const [index,kind] of ['jar','bowl','flask'].entries()){
   if(index){
    await pick('Spare clay')
    await page.waitForSelector('body.throwing #clayStudio[data-mode="shape"]')
    assert.equal((await state()).shape.kind,index)
    assert.equal((await state()).marks.length,0)
    await cmd('paint');await settle();await cmd('tool:owl');await press(0,.46)
    await firePot()
   }
   const title='Your clay '+kind
   if(index)await cmd('lift')
   else await press(0,.48)
   await page.waitForSelector('#putBack')
   assert.equal((await state()).held,title)
   if(!index)assert.deepEqual(await pigment(title),painted)
   await photo(kind)
   if(!index){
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
  await cmd('leave')
  await tap('#explore');await tap('#angles button:text-is("Make a pot")')
  assert((await state()).finished)
  assert.match((await state()).tip,/flask/)
  if(!process.env.NORMAL){
   for(const [n,kind] of ['jar','bowl','flask'].entries()){
    const report=await page.evaluate(j=>quickLift(j),n)
    assert.deepEqual(report,{title:'Your clay '+kind,first:true})
    await tap('#explore');await tap('#angles button:text-is("Make a pot")')
   }
   console.log('Fast firing and immediate pickup of all three shapes passed.')
  }
  const beforeHome=await pigment('Your clay flask')
  await visit('home')
  assert(beforeHome.ink>0)
  assert.deepEqual(await pigment('Your clay flask'),beforeHome)
  await photo('home')
  await pick('Your clay flask');await page.waitForSelector('#putBack')
  assert.equal((await state()).held,'Your clay flask')
  await photo('kept')
  await tap('#putBack')
  assert.deepEqual(errors,[])
  console.log('PASS   Maker Station restored the finished pot',width,height)
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
