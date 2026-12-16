// Compare the same new visit with and without the public bundle. Leave
// scene construction and asset decoding intact, holding only the drawing
// loop so this check is independent of the speed of a software GPU.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   async function enter(mode){
     const page=await browser.newPage({hasTouch:true,viewport:{width:364,height:649}});
     const requests=[],errors=[];
     const models=[],trouble=mode==='fallback';
     const packed=mode!=='modules';
     page.on('pageerror',e=>errors.push(e.message));
     page.on('request',r=>{
       if(r.resourceType()==='script')requests.push(r.url());
       if(r.url().includes('.glb'))models.push(new URL(r.url()).pathname);
     });
     await page.addInitScript(()=>{window.requestAnimationFrame=()=>0});
     if(trouble)await page.route('**/cloudberry.min.js*',r=>r.fulfill({status:503,body:'Try again'}));
     let count=0;
     if(mode==='packed')await page.route('**/maribel.glb*',r=>{
       if(!count++)return r.fulfill({status:503,body:'Interrupted'});
       return r.continue();
     });
     await page.goto(new URL('?place=garden&garden=walk&at=bedtime&'+(packed?'packed':'modules'),base).href,
       {waitUntil:'domcontentloaded'});
     await page.waitForFunction(()=>document.body.dataset.stage==='garden'||document.querySelector('#graphics').open||
       !!document.querySelector('#retry').getClientRects().length,null,{polling:90,timeout:135000});
     const state=await page.evaluate(()=>({
       title:document.querySelector('h1').textContent,
       prompt:document.querySelector('#line').textContent,
       action:document.querySelector('#forward').textContent.trim(),
       url:location.search
     }));
     assert.deepEqual(errors,[]);
     assert.equal(state.title,'Peacock Glade',JSON.stringify(state));
     assert.equal(state.action,'Play lullaby');
     assert.equal(requests.some(x=>x.includes('/cloudberry.min.js')),packed);
     assert.equal(requests.some(x=>x.includes('/meadow.js')),!packed||trouble);
     assert(!models.some(x=>/dawn|dusk/.test(x)),'Started downloads for the flight team at bedtime');
     if(mode==='packed')assert.equal(count,2,'Maribel was not retried exactly once');
     await page.close();
     return {state,models:[...new Set(models)].sort(),requests:requests.length};
   }
   const raw=await enter('modules'),fast=await enter('packed'),fallback=await enter('fallback');
   for(const other of [fast,fallback]){
     assert.deepEqual(other.state,raw.state);
     assert.deepEqual(other.models,raw.models);
   }
   assert(fast.requests<=9&&fast.requests<raw.requests/4,JSON.stringify([raw,fast]));
   console.log('Fresh garden script requests',raw.requests,'to',fast.requests,
    'with equivalent scene, automatic asset retry and working module fallback');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
