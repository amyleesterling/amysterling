// Use the normal DOM, game clock and touch controls. Submit frames for
// the PNG and record the camera and scene state during the other moves.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:345,height:720},hasTouch:true});
   const errors=[];
   p.setDefaultTimeout(360000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,480))});
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text()).replace('r.setAnimationLoop(()=>{','window.step=dt=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replace('});\nconst start=params.',`};
         const render=r.render.bind(r);
         window.last={};
         const measured=v=>v.toArray().map(n=>Math.round(n*1e10)/1e10);
         window.snap=()=>({position:measured(eye.position),q:measured(eye.quaternion),
           lens:eye.zoom,at:story.location,where:story.phase,progress:document.querySelector('#progress div').style.transform});
         window.go=async area=>{await story.go('garden',area);window.step(0)};
         r.render=(s,camera)=>{
           const rim=scene.getObjectByName('Below the garden'),clouds=scene.getObjectByName('Clouds at the garden rim');
           last={p:camera.position.toArray(),q:camera.quaternion.toArray(),near:camera.near,
             clip:camera.far,z:camera.zoom,frustum:camera.projectionMatrix.toArray(),
             fog:[scene.fog.near,scene.fog.far,scene.fog.color.getHex()],
             rim:rim?.visible,bank:clouds?.visible,
             swallowtail:scene.getObjectByName('Blue swallowtail')?.visible??false};
           if(window.real)render(s,camera);
         };
         const start=params.`);
     await route.fulfill({response,body});
   });
   const click=id=>p.locator('#'+id).click();
   const draw=()=>p.evaluate(()=>{step(.091);return last});
   const snap=()=>p.evaluate(()=>snap());
   const toggle=async()=>{await click('photo-high');return draw()};
   const drag=async(x,y,u,v)=>{
     await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(u,v);await p.mouse.up();
     return draw();
   };
   await p.goto(new URL('?place=garden&garden=above',base).href,{waitUntil:'domcontentloaded'});
   await p.locator('#snapshot').waitFor();
   const title=await p.locator('#heading h1').textContent();
   const start=await snap(),a=await draw();
   assert.equal(start.where,'garden');assert.equal(start.at.where,0);
   assert(a.p[1]>150&&a.rim&&a.bank&&!a.swallowtail);
   assert.equal(await p.locator('#photo-high').getAttribute('aria-pressed'),'true');
   for(const width of [280,320,345,390,432,896,1280]){
     await p.setViewportSize({width,height:width>640?428:720});
     const fits=await p.evaluate(()=>{
       const buttons=[...document.querySelectorAll('.camera-top button')].map(e=>e.getBoundingClientRect());
       return buttons.every((b,i)=>b.width>40&&b.left>=0&&b.right<=innerWidth+.2&&
         buttons.every((a,j)=>i===j||b.left>=a.right||b.right<=a.left||b.bottom<=a.top||b.top>=a.bottom));
     });
     assert(fits,'Camera actions must fit at '+width);
   }
   await p.setViewportSize({width:345,height:720});
   const b=await drag(85,330,224,267);
   assert.notDeepEqual(b.p,a.p);assert(b.rim);
   for(const key of ['ArrowDown','ArrowDown','ArrowLeft','+','+','+'])await p.keyboard.press(key);
   const c=await draw();
   assert(c.z>1.25);
   const d=await drag(80,220,311,481);
   assert.deepEqual(c.p,d.p);assert.deepEqual(c.q,d.q);assert.notDeepEqual(c.frustum,d.frustum);
   await click('photo-reset');assert.deepEqual(await draw(),a);
   const ground=await toggle();
   assert(ground.p[1]<50&&!ground.rim&&!ground.bank);
   assert.deepEqual(await snap(),start);
   assert.deepEqual(await toggle(),a);
   await p.evaluate(()=>window.real=true);
   await click('photo-take');await p.locator('#photo-save').waitFor();
   assert(!await p.locator('#photo-high').isVisible());
   const dims=await p.evaluate(async()=>{
     const photo=document.querySelector('#photo-image');
     await photo.decode();return [photo.naturalWidth,photo.naturalHeight];
   });
   assert(dims[1]===2560&&Math.abs(dims[0]-345*2560/720)<2);
   const [file]=await Promise.all([p.waitForEvent('download'),click('photo-save')]);
   assert.equal(file.suggestedFilename(),'Cloudberry-Vale-The-Royal-Garden.png');
   if(process.env.VALE_CAPTURE)await file.saveAs(process.env.VALE_CAPTURE+'-above.png');
   await p.evaluate(()=>window.real=false);
   await click('photo-retake');assert.deepEqual(await draw(),a);
   await click('photo-done');await p.evaluate(()=>step(0));
   assert.deepEqual(await snap(),start);
   assert.equal(await p.locator('#heading h1').textContent(),title);
   for(const stop of [-2,{walk:'bedtime'},9,8,0]){
     await p.evaluate(s=>go(s),stop);
     const before=await p.evaluate(()=>{step(.03);return last}),at=await snap();
     await p.keyboard.press('c');
     assert(await p.locator('#photo-high').isVisible());
     const sky=await toggle();assert(sky.rim&&!sky.swallowtail);
     const back=await toggle();
     assert.deepEqual(back.fog,before.fog);
     assert.equal(back.swallowtail,before.swallowtail);
     assert.equal(back.bank,before.bank);
     assert.deepEqual(await snap(),at);
     await toggle();await p.keyboard.press('Escape');
     const after=await p.evaluate(()=>{step(0);return last});
     assert.deepEqual(after.fog,before.fog);
     assert(!after.rim);
     assert.deepEqual(await snap(),at);
   }
   assert.deepEqual(errors,[]);
   console.log('Garden orbit, crop, PNG',dims,'and seven widths passed. The walk, butterfly and twilight resume in place.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
