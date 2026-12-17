// Exercise the real module with a deterministic clock. The local route
// changes only the frame scheduler in this isolated Playwright page.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}});
   const errors=[];
   let recordings=0;
   page.on('request',req=>{if(req.url().includes('pearl-ballet.mp3'))recordings++});
   page.setDefaultTimeout(140000);
   page.on('pageerror',err=>errors.push(err.message));
   page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
   page.on('response',response=>{if(response.status()>=400)errors.push(response.url())});
   await page.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text())
       .replace('r.setAnimationLoop(()=>{','window.frame=(dt,display)=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replaceAll('r.render(scene,eye)','if(display)r.render(scene,eye)')
       .replace('});\nconst start=params.',`};
         window.inspect=()=>({place,busy,friend:pair&&current()?.id,
           site:attraction?.id,sites:region?.sites.map(s=>s.id),
           route:region?.sites.map(s=>s.entry),feet:spot.toArray(),
           camera:eye.position.toArray(),riding:ride,ballet:recital?.time,
           actor:pair&&current()?.pivot.position.toArray(),wake:!!world?.getObjectByName('Ondine’s ribbons')});
         window.focusSpot=(x,y,z)=>{
           eye.updateMatrixWorld();const screen=V(x,y,z).project(eye);
           return [(1+screen.x)*innerWidth*.5,(1-screen.y)*innerHeight*.5];
         };
         window.glance=()=>target.toArray();
         window.stroke=(dot=false)=>{
           if(dot)mark(V(.5,1.6,-5));
           return {visible:brush.visible,version:paths.attributes.position.version};
         };
         const start=params.`);
     await route.fulfill({response,body});
   });
   const step=(dt=0,display=false)=>page.evaluate(([time,paint])=>{
     while(time>.05){window.frame(.05,false);time-=.05}
     window.frame(time,paint);return window.inspect();
   },[dt,display]);
   async function ready(key){
     await page.waitForFunction(k=>window.inspect?.().place===k&&!window.inspect().busy,key);
     const data=await step(.19,true);
     assert(data.camera.every(Number.isFinite));return data;
   }
   const click=selector=>page.locator(selector).click();
   const goto=async key=>{
     await click('#map');await click('#routes [data-place="'+key+'"]');
     return ready(key);
   };
   await page.goto(base+'?place=lagoon&friend=nereid');
   assert.equal((await ready('shore')).friend,'nereid');
   assert(!await page.locator('#meet').isVisible());
   await click('#dive');assert.equal((await ready('lagoon')).friend,'ondine');
   assert(!await page.evaluate(()=>window.stroke().visible));
   assert(await page.evaluate(()=>window.stroke(true).visible));
   await step(.5);assert(await page.evaluate(()=>window.stroke().visible));
   await step(4.7);const faded=await page.evaluate(()=>window.stroke());
   assert(!faded.visible);
   await step(.5);assert.deepEqual(await page.evaluate(()=>window.stroke()),faded);
   await click('#ride');assert((await step(29)).riding);await click('#ride');
   assert(!(await step()).riding);
   await click('#recital');
   const performance=await step(9,true);
   assert(performance.wake&&performance.site==='hall'&&performance.ballet>8.99);
   assert.equal(recordings,1,'one score for one performance');
   await click('#magic');await step(.43);
   await click('#ballet');
   const held=await step();
   assert(await page.locator('#magic').isDisabled());
   assert.deepEqual(await step(2),held,'dancer moved during the pause');
   await click('#ballet');
   await click('#map');
   assert.equal((await step(1)).ballet,held.ballet,'dance continued behind the map');
   await page.keyboard.press('Escape');
   const bow=await step(23,true);
   assert.equal(await page.locator('#ballet').textContent(),'Encore');
   assert(bow.wake&&bow.ballet>32);
   await click('#ballet');
   assert((await step(.6)).ballet<1);
   await click('#go-back');
   const home=await step(.12);
   assert(!home.wake&&home.ballet===undefined&&home.actor[2]>-8,'dancer did not return to her cove');
   await click('#dive');assert.equal((await ready('shore')).friend,'nereid');
   for(const place of process.argv.length>2?process.argv.slice(2):['shore','lagoon','grotto','sky','hollow','grove','frost','meadow','court']){
     const start=place==='shore'?await step():await goto(place);
     const ids=start.sites;
     assert(ids.length>=5,place+' needs landmarks');
     for(const [i,id] of ids.entries()){
       if(!i){await click('#area-map')}
       else await page.keyboard.press('m');
       assert.equal(await page.locator('#garden-links button:not([data-passage])').count(),ids.length);
       await click('#garden-links [data-landmark="'+id+'"]');
       const view=await step(.3);
       assert(!await page.locator('#atlas').isVisible());
       assert(view.camera.every(Number.isFinite));
       if(place==='shore'&&id==='inlet'){
         assert.equal(view.friend,'nereid');assert(await page.locator('#dive').isVisible());
       }else if(i&&!view.site){
         assert(view.friend,'contact or activity expected');
       }else if(i){
         assert.equal(view.site,id);
         assert(await page.locator('#sight').isVisible());
         assert(!await page.locator('#playbar').isVisible());
         await click('#magic');
         if(id==='echo'||id==='bells'||id==='lights')for(let n=1;n<8;n++)await page.keyboard.press(String(n));
         await step(1.62,true);
         const issue=await page.evaluate(()=>[...document.querySelectorAll('#sight button')].find(b=>{
           const {left,right,bottom}=b.getBoundingClientRect();
           return left<0||right>innerWidth+.5||bottom>innerHeight+.5;
         })?.id);
         assert(!issue,place+' '+id+' '+issue);
       }
     }
     await click('#go-back');assert(!(await step()).site);
     await page.keyboard.down('Shift');await page.keyboard.down('w');
     const a=await step(.05),b=await step(.48);
     await page.keyboard.up('w');await page.keyboard.up('Shift');
     assert(Math.abs(a.feet[2]-b.feet[2])>1.4,place+' walking');
     await click('#reset');
     console.log(place+' · '+ids.length+' map locations and their activities passed');
   }
   assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
