// Serve the repository root first. No test instrumentation runs on the site.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
   page.setDefaultTimeout(90000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url)});
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await page.goto(base+'?place=grove');
   const click=s=>page.locator(s).click();
   await page.waitForSelector('nav:visible');
   assert.equal(await page.locator('#switch').innerText(),'Find foal');
   await click('#switch');await click('#map');await click('#meet');
   assert.match(await page.locator('p').innerText(),/nuzzle/);
   await click('#eat');await click('#pet');await click('#light');await click('#reset');
   for(const key of ['court','shore','hollow','frost','grotto','sky','lagoon','meadow','grove']){
     await click('#map');await click('[data-place="'+key+'"]');
     await page.waitForURL('**/?place='+key);
     console.log("Reached",key);
     await page.waitForSelector('nav:visible');
     if(key==='shore'||key==='hollow'){
       assert.equal(await page.locator('#switch').innerText(),key==='shore'?'Pick Cloudberry':'Pick Honeybee');
       await click('#pet');await click('#switch');await click('#eat');
       assert.match(await page.locator('p').innerText(),key==='shore'?/Cloudberry/:/Honeybee/);
       await click('#map');await click('#meet');
     }
     if(key==='court'){
       assert.equal(await page.locator('#eat').innerText(),'Feed doughnut');
       await click('#pet');assert.match(await page.locator('p').innerText(),/duck/);
       await click('#eat');await click('#switch');
       assert.equal(await page.locator('#ride').isVisible(),false);
       await click('#switch');
     }
     if(key==='frost'){
       await click('#map');await click('#meet');
       assert.match(await page.locator('p').innerText(),/Pip/);
     }
     if(['sky','lagoon','court','frost'].includes(key)){
       await click('#ride');assert.equal(await page.locator('#ride').innerText(),'Dismount');
       await click('#ride');
     }
     await click('#jump');
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   assert.equal(await page.locator('#switch').innerText(),'Pick Thistledown');
   assert.deepEqual(errors,[]);
   console.log('Cloudberry Vale browser smoke test passed.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
