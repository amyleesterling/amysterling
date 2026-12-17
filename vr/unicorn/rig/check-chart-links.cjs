// Fresh links load the real playable map, including the compressed phone route.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try{
    for(const [query,count] of [['garden&garden=map',11],['grove&spot=castle&map=1',8],['grotto&map=1',6]]){
      const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:790}});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{window.requestAnimationFrame=()=>0});
      await page.goto(new URL('?packed&place='+query,base).href,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>document.querySelector('dialog[open] #garden-links button'),null,{polling:150,timeout:90000});
      const links=page.locator('#garden-links button:not([data-passage])');
      const names=await links.allTextContents();
      console.log(query,names.length,names[0]);
      assert.equal(names.length,count+(query.includes('garden')?2:0));
      assert.equal(await page.locator('#garden-plan button').count(),count);
      assert(await page.locator('#garden-view').isVisible());
      if(query.includes('garden')){
        assert(names[2].includes('Cherry Orchard'));
        assert.deepEqual(names.slice(-2),['Butterfly tour','Walk with Maribel']);
        await links.nth(2).evaluate(b=>b.click());
        await page.waitForFunction(()=>!document.querySelector('dialog[open] #garden-links'),null,{polling:50});
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
