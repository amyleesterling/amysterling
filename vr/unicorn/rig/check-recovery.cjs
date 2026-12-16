// Withhold one file at a time. Leave interaction code, asset decoding,
// sign updates and URL changes intact, without spending a GPU frame.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await b.newPage({hasTouch:true,viewport:{width:360,height:732}});
   const errors=[],missing=new Set();
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text()).replace('r.setAnimationLoop(()=>{','void (()=>{');
     await route.fulfill({response,body});
   });
   await p.route('**/*.glb*',route=>{
     const key=new URL(route.request().url()).pathname.split('/assets/').pop();
     if(missing.has(key))return route.fulfill({status:503,body:'Offline for test'});
     return route.continue();
   });
   const $=s=>p.locator(s),click=s=>$(s).click(),ready=s=>$(s+':visible').waitFor();
   const page=stage=>p.waitForFunction(k=>document.body.dataset.stage===k,stage);
   missing.add('sprinkles.glb');
   await p.goto(base);await ready('#retry');
   assert(!await $('#stay').isVisible());
   missing.clear();missing.add('coach/lark.glb');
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
   missing.add('coach/palace.glb');
   await click('#map');await click('[data-station=garden]');await ready('#retry');
   missing.clear();await click('#retry');await page('garden');
   assert(await $('#forward').isVisible());
   assert.deepEqual(errors,[]);
   console.log('Recovered from unavailable invitation, Pegasus, two residents and palace');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
