// Start in the garden without the carriage, call both horses, pause
// in midair, leave early, then find the same two skeletons on the dock.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await browser.newPage({viewport:{width:884,height:520}});
   page.setDefaultTimeout(150000);
   const errors=[],horses=[];
   let music=0;
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   page.on('response',r=>{
     if(r.status()>=400)errors.push(r.url());
     if(/(dawn|dusk)\.glb/.test(r.url()))horses.push(new URL(r.url()).pathname);
     if(r.url().includes('rainbow-duet.mp3'))music++;
   });
   await page.addInitScript(()=>{
     window.clips=[];
     const start=AudioBufferSourceNode.prototype.start;
     AudioBufferSourceNode.prototype.start=function(...args){
       if(Math.abs(this.buffer?.duration-36)<.1)window.clips.push(args[1]||0);
       return start.apply(this,args);
     };
   });
   await page.route('**/meadow.js*',async route=>{
     const response=await route.fetch(),body=(await response.text())
       .replace('r.setAnimationLoop(()=>{','window.step=(dt,draw)=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replaceAll('r.render(scene,eye)','if(draw)r.render(scene,eye)')
       .replace('});\nconst start=params.',`};
        window.take=()=>{
          const stage=world.getObjectByName('Flight at Cloud Lookout');
          const pair=[],plumage=[];
          world.traverse(node=>{
            if(node.name!=='FlightPlumage')return;
            pair.push(node.uuid);
            const {opacity,alphaTest,transparent}=node.material;
            plumage.push({opacity,alphaTest,transparent});
          });
          return {shot:eye.getWorldDirection(new T.Vector3()).toArray(),fov:eye.fov,
            page:storyPanel,visible:stage?.visible,pair:pair.sort(),plumage,wings:stage?.children.filter(n=>n.isGroup).map(f=>f.position.toArray())}
        };
        window.move=(key,goal)=>visitStory(key,goal);
        const start=params.`);
     await route.fulfill({response,body});
   });
   const step=(t,draw=false)=>page.evaluate(([t,draw])=>{
     while(t>.08){window.step(.08,false);t-=.08}
     window.step(t,draw);
     return window.take();
   },[t,draw]);
   const click=id=>page.locator('#'+id).click();
   const capture=async name=>{
     if(process.env.VALE_CAPTURE)await page.screenshot({path:process.env.VALE_CAPTURE+'-'+name+'.jpg',quality:94});
   };
   await page.goto(new URL('?place=garden&garden=walk&at=clouds',base).href);
   await page.locator('body[data-stage=garden]').waitFor();
   const intro=await step(.1);
   assert.equal(intro.page.site,9);
   assert.equal(intro.pair.length,0);
   assert.equal(horses.length,0);
   await click('forward');
   await page.locator('#prism [data-prism=send]').click();
   await page.waitForFunction(()=>{window.step(0,false);return window.take().visible});
   const opening=await step(3.15);
   assert.equal(opening.page.text,intro.page.text,'reply began before the flight');
   const arrival=await step(.68);
   assert.equal(arrival.page.text,'Here come Dawn and Dusk!');
   const emerging=await step(.28);
   function checkMask(view){
     assert.equal(view.plumage.length,2);
     for(const {opacity,alphaTest,transparent}of view.plumage){
       assert(opacity>0&&opacity<.44&&transparent);
       assert(Math.abs(alphaTest/opacity-.44)<.00001,'plumage lost in fade');
     }
   }
   checkMask(emerging);
   const first=await step(5.49,true);await capture('dawn');
   assert(first.page.pause&&first.wings.length===2&&first.fov<intro.fov);
   assert.equal(first.pair.length,2);
   await page.waitForFunction(()=>window.clips.length>0);
   await click('pause');
   const held=await step(4.2);
   assert(held.page.paused);
   assert.deepEqual(held.wings,first.wings);assert.deepEqual(held.shot,first.shot);
   await click('pause');
   const dusk=await step(12.89,true);await capture('dusk');
   assert(dusk.fov<intro.fov&&!dusk.page.paused);
   const tracks=await page.evaluate(()=>window.clips);
   assert(tracks.length===2&&tracks[1]>6&&tracks[1]<6.2,'incorrect music resume '+tracks);
   await step(11.84,true);await capture('both');
   checkMask(await step(4.4));
   const done=await step(.96);
   assert(!done.visible&&!done.page.pause&&done.page.primary==='Make a rainbow');
   assert.equal(done.page.text,'Two rainbows! One for each of us.');
   assert.equal(music,1);
   await click('forward');
   await page.locator('#prism [data-prism=send]').click();
   await step(8.32);
   await click('extra');
   const walking=await step(2.29);
   assert(!walking.visible&&walking.page.stroll&&walking.page.site===-1);
   await page.evaluate(()=>window.move('garden',9));await step(.18);
   await click('forward');
   await page.locator('#prism [data-prism=send]').click();
   const fixed=await step(10.7);
   assert(fixed.visible&&fixed.fov>=64,'free visit should keep its wide angle');
   await page.evaluate(()=>window.move('coach',0));
   const dock=await step(.12,true);await capture('coach');
   assert(!dock.visible&&dock.wings.length===0);
   assert.deepEqual(dock.pair,first.pair);
   for(const {opacity,alphaTest,transparent} of dock.plumage)assert(opacity===1&&alphaTest===.44&&!transparent);
   assert.equal(horses.length,2);
   assert.deepEqual(errors,[]);
   console.log('One download per Pegasus. Audio cue points, pause, replay, early exit, manual view and coach return passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
