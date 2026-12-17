// Emulate isolated HTTP failures in the same files used by a visitor.
// Module graphs get one page retry. Art failures stay in the current view.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.ZOO_URL||'http://localhost:8000/vr/nursery/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  for(const test of ['transient','offline-script']){
   const p=await browser.newPage({viewport:{width:624,height:354}});
   p.setDefaultTimeout(90000);
   const tries={};let entries=0;
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',async r=>{
     const req=r.request(),file=new URL(req.url()).pathname.split('/').pop();
     if(req.isNavigationRequest())entries++;
     if(['coats.js','oral-relief.webp','patago.glb'].includes(file)){
       tries[file]=(tries[file]||0)+1;
       if(tries[file]===1||test==='offline-script')
         return r.fulfill({status:503,contentType:'text/plain',body:'temporarily unavailable'});
     }
     return r.continue();
   });
   await p.goto(new URL('?view=finale&scene=goodbye',base).href,{waitUntil:'domcontentloaded'});
   if(test==='transient'){
     await p.waitForFunction(()=>document.getElementById('startup')?.hidden);
     assert.equal(tries['oral-relief.webp'],2);assert.equal(tries['patago.glb'],2);
     assert.equal(await p.evaluate(()=>sessionStorage.getItem('zoo.entryRetry')),null);
     assert.equal(new URL(p.url()).searchParams.get('scene'),'goodbye');
   }else{
     await p.locator('#startup.interrupted').waitFor();
     assert(await p.locator('#retry').isVisible());
   }
   assert.equal(tries['coats.js'],2);assert.equal(entries,2);assert.deepEqual(errors,[]);
   console.log(test,'passed',tries);
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
