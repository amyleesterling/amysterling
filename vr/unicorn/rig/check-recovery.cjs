// Withhold one file at a time. Leave interaction code, asset decoding,
// sign updates and URL changes intact, without spending a GPU frame.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await b.newPage({hasTouch:true,viewport:{width:360,height:732}});
   const errors=[],missing=new Set(),loaded=new Set();
   p.setDefaultTimeout(75000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text()).replace('r.setAnimationLoop(()=>{','void (()=>{').replace('const start=params.',`
       window.hasLand=()=>[pair,region,animate,detail].map(Boolean);
       window.holdMaps=()=>{
         const maps=new Set();
         world.traverse(o=>{
           if(!o.material)return;
           for(const m of Object.values(o.material))if(m?.isTexture&&m.image instanceof ImageBitmap)maps.add(m.image);
         });
         window.mapsAlive=()=>Array.from(maps).filter(image=>image.width>0).length;
         return maps.size;
       };
       window.seek=(id)=>visitStory('garden',sites.findIndex(s=>s.id===id));
       window.walkHome=()=>{
         for(const [key,frames] of [['a',16],['s',44]]){
           keys.add(key);
           for(let i=0;i<frames;i++)story.frame(.05);
           keys.clear();
         }
         return story.phase;
       };
       const start=params.`);
     await route.fulfill({response,body});
   });
   let postponed;
   await p.route('**/*.glb*',route=>{
     const key=new URL(route.request().url()).pathname.split('/assets/').pop();
     loaded.add(key);
     if(postponed&&key==='coach/palace.glb')return postponed(route);
     if(missing.has(key))return route.fulfill({status:503,body:'Offline for test'});
     return route.continue();
   });
   const $=s=>p.locator(s),click=s=>$(s).click(),ready=s=>$(s+':visible').waitFor();
   const page=stage=>p.waitForFunction(k=>document.body.dataset.stage===k,stage);
   missing.add('maribel.glb');
   await p.goto(base);await ready('#retry');
   assert(!await $('#stay').isVisible());
   missing.clear();missing.add('coach/dawn.glb');
   await click('#retry');await page('welcome');
   await click('#forward');await p.getByRole('button',{name:'Try again'}).waitFor();
   assert(await $('#forward').isVisible());
   missing.clear();await click('#forward');await page('entrance');
   await click('#skip');await page('coach');
   missing.add('sunberry.glb');
   const petals='#paths button:first-child';
   await click('#map');await click(petals);await ready('#stay');
   await click('#stay');assert(await $('#forward').isVisible());
   assert.match(await $('#forward').innerText(),/Climb aboard/);
   missing.clear();
   await click('#map');await click(petals);await ready('#moment');
   await click('#moment');assert.equal(await $('#moment').innerText(),'Again');
   missing.add('sprout.glb');await click('#continue');await ready('#retry');
   await click('#stay');assert.equal(await $('#moment').innerText(),'Again');
   await click('#continue');await ready('#retry');missing.clear();await click('#retry');
   await ready('#moment');assert.equal(await $('#moment').innerText(),'Find the rainbow');
   const bitmaps=await p.evaluate(()=>window.holdMaps());
   assert.ok(bitmaps>0);
   loaded.clear();missing.add('coach/palace.glb');
   await click('#map');await click('[data-station=garden]');await ready('#retry');
   assert.deepEqual(await p.evaluate(()=>window.hasLand()),[true,true,true,true]);
   assert.equal(await p.evaluate(()=>window.mapsAlive()),bitmaps);
   missing.clear();await click('#retry');await page('garden');
   assert.deepEqual(await p.evaluate(()=>window.hasLand()),[false,false,false,false]);
   assert.equal(await p.evaluate(()=>window.mapsAlive()),0);
   assert(await $('#forward').isVisible());
   for(const id of ['dawn','dusk'])assert(!loaded.has('coach/'+id+'.glb'),'unnecessary team in garden');
   const arrivals=['dawn','dusk'].map(id=>p.waitForRequest('**/coach/'+id+'.glb*'));
   assert.equal(await p.evaluate(()=>window.walkHome()),'castle');
   await Promise.all(arrivals);
   await click('#map');await click('[data-station=coach]');await page('coach');
   for(const id of ['dawn','dusk'])assert(loaded.has('coach/'+id+'.glb'),'missing team in carriage');
   // Two requests target different parts of the garden during one download.
   // A retry must honor the last choice. Changing worlds must cancel both.
   async function firstChoice(){
     let release;
     const gate=new Promise(resolve=>{release=resolve});
     postponed=route=>{release(route)};
     await p.goto(base);await page('welcome');
     await p.evaluate(()=>{window.arrival=window.seek('peacock')});
     const first=await gate;
     await p.evaluate(()=>{window.finish=window.seek('bells')});
     postponed=null;
     return first;
   }
   const first=await firstChoice();
   await first.fulfill({status:503,body:'Offline for test'});
   // A single 503 is now retried automatically. The second destination
   // wins both when that succeeds and if the guest has to try manually.
   await page('garden');await p.waitForURL(/garden=bells/);
   assert.equal(await $('h1').innerText(),'Bluebell Wood');
   const blocked=await firstChoice();
   missing.add('coach/palace.glb');
   await blocked.fulfill({status:503,body:'Still offline for test'});
   await p.getByRole('button',{name:'Try again'}).waitFor();
   missing.clear();
   await click('#forward');await page('garden');
   await p.waitForURL(/garden=bells/);
   assert.equal(await $('h1').innerText(),'Bluebell Wood');
   const late=await firstChoice();
   await click('#map');await click(petals);await ready('#moment');
   await late.continue();
   await p.evaluate(()=>Promise.all([window.arrival,window.finish]));
   assert.equal(await p.evaluate(()=>document.body.dataset.mode),'friends');
   assert.match(p.url(),/place=meadow/);
   console.log('Last garden choice, retries and superseded journeys passed, released '+bitmaps+' decoded maps');
   assert.deepEqual(errors,[]);
   console.log('Recovered from unavailable invitation, Pegasus, two residents and palace');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
