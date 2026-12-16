// Run the real map, the camera and the Web Audio graph on a phone layout.
// Use a manual render clock so slow software rendering cannot skip the ending.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
   p.setDefaultTimeout(120000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   let downloads=0;
   p.on('response',r=>{
     if(r.status()>=400)errors.push(r.url());
     if(r.url().includes('garden-lullaby.mp3'))downloads++;
   });
   await p.addInitScript(()=>{
     const start=AudioBufferSourceNode.prototype.start;
     window.verses=[];
     AudioBufferSourceNode.prototype.start=function(...args){
       if(this.buffer?.duration>25&&this.buffer.duration<27){
         window.verses.push({duration:this.buffer.duration,offset:args[1]||0});
       }
       return start.apply(this,args);
     };
   });
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch(),body=(await response.text())
       .replace('r.setAnimationLoop(()=>{','window.step=(dt,draw)=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replaceAll('r.render(scene,eye)','if(draw)r.render(scene,eye)')
       .replace('});\nconst start=params.','};window.here=()=>({pos:eye.position.toArray(),page:storyPanel});\nconst start=params.');
     if(!body.includes('window.here='))throw Error('Failed to install the manual clock');
     await route.fulfill({response,body});
   });
   const here=()=>p.evaluate(()=>window.here());
   const step=(t,draw=false)=>p.evaluate(([t,draw])=>{
     while(t>.08){window.step(.08,false);t-=.08}
     window.step(t,draw);
   },[t,draw]);
   const press=id=>p.locator('#'+id).tap();
   async function capture(name){
     if(process.env.VALE_CAPTURE)await p.screenshot({path:process.env.VALE_CAPTURE+'-'+name+'.jpg',quality:94});
   }
   await p.goto(new URL('?place=garden',base).href);
   await p.locator('body[data-stage="garden"]').waitFor();
   await step(.1);
   await press('skip');await press('garden-stroll');
   await step(8,true);await capture('path');
   assert.match(p.url(),/garden=walk/);
   const moving=await here();
   assert.equal(moving.page.primary,'Skip to stop');
   await press('skip');
   assert.equal(await p.locator('#garden-stroll').innerText(),'Resume walk');
   assert.equal(await p.locator('#garden-plan canvas:visible').count(),2,'no route on the map');
   await step(10);
   assert.deepEqual((await here()).pos,moving.pos);
   await capture('map');
   await press('garden-stroll');await step(5);
   assert.notDeepEqual((await here()).pos,moving.pos);
   await press('skip');
   await press('garden-links [data-site=peacock]');
   await step(.04);
   assert.equal((await here()).page.site,10);
   assert.match(p.url(),/at=peacock/);
   assert.equal(downloads,0,'the lullaby should only be loaded for the ending');
   await p.keyboard.press('m');
   assert.equal(await p.locator('#garden-plan canvas:visible').count(),1,'route lingered at a stop');
   await press('garden-links [data-site=fountain]');
   await step(.04);
   assert.equal((await here()).page.primary,'Play lullaby');
   await press('forward');await step(.82);
   await p.waitForFunction(()=>window.verses.length===1);
   await press('pause');
   const still=await here();
   await step(5);
   assert.deepEqual((await here()).pos,still.pos);
   await press('pause');await step(.06);
   await p.waitForFunction(()=>window.verses.length===2);
   await step(13.95,true);await capture('goodnight');
   const age=await here();
   assert(age.pos[1]<34.2);
   await step(12);
   assert.equal((await here()).page.primary,'Play again');
   await press('forward');await step(.07);
   await p.waitForFunction(()=>window.verses.length===3);
   assert.equal(downloads,1,'replay should use the decoded song');
   const cues=await p.evaluate(()=>window.verses);
   assert(cues[0].offset<=.83&&cues[1].offset>.82&&cues[1].offset<.99&&cues[2].offset<.08);
   await press('extra');await step(.04);
   assert.equal((await here()).page.site,0);
   assert(!(await here()).page.stroll);

   // No moving camera or close-up under reduced motion.
   await p.emulateMedia({reducedMotion:'reduce'});
   await p.goto(new URL('?place=garden&garden=walk',base).href);
   await p.locator('body[data-stage="garden"]').waitFor();
   await step(.1);
   assert.equal((await here()).page.primary,'First stop');
   await press('forward');await step(.5);
   assert.equal((await here()).page.site,2);
   await p.keyboard.press('m');
   await press('garden-links [data-site=fountain]');
   await press('forward');await step(.04);
   const reduced=await here();
   await step(12);
   assert.deepEqual((await here()).pos,reduced.pos);
   assert.deepEqual(errors,[]);
   console.log('Touch map, pause and resume, replay and reduced motion passed',cues);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
