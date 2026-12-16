// Hold the clock, use the actual renderer and save the captured PNGs
// through the same link available to a visitor. No screenshot upscaling.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   for(const phone of [true,false]){
     const width=phone?390:1440,height=phone?844:810;
     const p=await browser.newPage({viewport:{width,height},hasTouch:phone,acceptDownloads:true});
     p.setDefaultTimeout(260000);
     const errors=[];
     p.on('pageerror',e=>errors.push(e.message));
     p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
     await p.addInitScript(()=>{
       window.buffers=new Set();
       const create=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL);
       URL.createObjectURL=data=>{
         const url=create(data);
         if(data.type==='image/png')buffers.add(url);
         return url;
       };
       URL.revokeObjectURL=url=>{buffers.delete(url);return revoke(url)};
     });
     await p.route('**/meadow.js*',async route=>{
       const response=await route.fetch();
       const body=(await response.text()).replace('r.setAnimationLoop(()=>{','window.step=dt=>{')
         .replace('const dt=Math.min(.12,clock.getDelta());','')
         .replace('story.frame(travelText', 'window.storyTime=(window.storyTime||0)+dt;story.frame(travelText')
         .replace('});\nconst start=params.',`};
           window.exposure=()=>({
             view:eye.projectionMatrix.toArray(),pose:eye.matrixWorld.toArray(),
             active:photos.active,where:location.search,dimensions:[canvas.width,canvas.height],
             progress:document.querySelector('#progress div').style.transform,
             clock:window.storyTime,paused:storyPanel?.paused
           });
           const start=params.`);
       await route.fulfill({response,body});
     });
     const click=id=>p.locator('#'+id).click();
     const capture=async name=>{
       if(process.env.VALE_CAPTURE)await p.screenshot({path:process.env.VALE_CAPTURE+'-'+name+'.jpg',quality:95});
     };
     const query=phone?'?place=garden&garden=flight':'?place=welcome';
     await p.goto(new URL(query,base).href,{waitUntil:'domcontentloaded'});
     await p.waitForFunction(()=>!document.querySelector('#crossing').hidden?false:
       document.body.dataset.mode==='journey');
     const state=await p.evaluate(mobile=>{step(mobile?12.6:.72);return exposure()},phone);
     await capture(phone?'before':'maribel');
     if(phone)await click('camera');else await p.keyboard.press('c');
     assert(await p.locator('#snapshot').isVisible());
     assert.deepEqual(await p.evaluate(()=>{step(.11);return exposure()}),{...state,active:true});
     assert(!await p.locator('header').isVisible());
     if(phone){
       await p.mouse.move(140,332);await p.mouse.down();
       await p.mouse.move(106,364);await p.mouse.up();
       await p.mouse.wheel(0,-306);
       await p.waitForFunction(()=>Number(document.querySelector('#photo-zoom').value)>1);
       await p.evaluate(()=>step(.1));
     }else{
       await p.keyboard.press('ArrowRight');
       await p.keyboard.press('+');
       assert.equal(await p.locator('#photo-power').innerText(),'1.1×');
       await click('photo-reset');
       assert.equal(await p.locator('#photo-power').innerText(),'1×');
     }
     await capture(phone?'edit':'wide');
     await click('photo-take');
     await p.locator('#photo-save').waitFor();
     const [w,h,n]=await p.evaluate(async()=>{
       const img=document.querySelector('#photo-image');
       await img.decode();return [img.naturalWidth,img.naturalHeight,buffers.size];
     });
     assert.equal(n,1);
     assert(Math.abs(w/h-width/height)<.001);
     assert(Math.abs(Math.max(w,h)-(phone?2560:3840))<=1);
     assert.deepEqual(await p.evaluate(()=>exposure()),{...state,active:true});
     await capture(phone?'phone':'desktop');
     const [file]=await Promise.all([p.waitForEvent('download'),click('photo-save')]);
     const png=fs.readFileSync(await file.path());
     assert(png.length>200000&&png.toString('ascii',1,4)==='PNG');
     assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h);
     if(process.env.VALE_CAPTURE)await file.saveAs(process.env.VALE_CAPTURE+(phone?'-garden':'-maribel')+'.png');
     if(phone){
       await click('photo-retake');
       assert.equal(await p.evaluate(()=>buffers.size),0);
       await click('photo-reset');await click('photo-done');
     }else await p.keyboard.press('Escape');
     assert.deepEqual(await p.evaluate(()=>exposure()),state);
     assert.equal(await p.evaluate(()=>buffers.size),0);
     await click('map');await click('camera-map');
     assert(!await p.locator('#atlas').isVisible());
     assert(await p.locator('#snapshot').isVisible());
     await p.keyboard.press('c');
     assert.deepEqual(await p.evaluate(()=>exposure()),state);
     const after=await p.evaluate(()=>{step(.06);return exposure()});
     assert(phone?after.progress!==state.progress:after.clock>state.clock);
     assert.deepEqual(errors,[]);
     console.log(file.suggestedFilename(),w,h,png.length,'bytes. Saved, released and resumed.');
     await p.close();
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
