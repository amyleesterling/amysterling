// Trigger real WebGL loss on a phone-sized drawing buffer. Hold the
// animation clock so a slow software renderer never advances the walk.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await browser.newPage({hasTouch:true,viewport:{width:360,height:640}});
   const exceptions=[];
   page.on('pageerror',e=>exceptions.push(e.message));
   page.setDefaultTimeout(120000);
   const here=new URL('?place=garden&garden=lilies',base).href;
   const card=page.locator('#graphics');
   const missing=route=>route.abort('failed');
   await page.route('**/meadow.js*',missing);
   await page.goto(here);
   await card.waitFor();
   assert.match(await card.innerText(),/connection/i);
   await page.keyboard.press('Escape');
   assert(await card.isVisible());
   await page.unroute('**/meadow.js*',missing);
   await page.addInitScript(()=>{
     const get=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(name,options){
       if(name==='webgl2'&&(!sessionStorage.fallback||options?.powerPreference==='high-performance'))return null;
       return get.call(this,name,options);
     };
   });
   await page.locator('#reload').click();await card.waitFor();
   await page.locator('#graphics-help').filter({hasText:'WebGL 2'}).waitFor();
   for(const [width,height] of [[320,548],[568,320],[1420,860],[388,751]]){
     await page.setViewportSize({width,height});
     assert(await card.evaluate(o=>o.scrollWidth<=o.clientWidth+1&&o.scrollHeight<=o.clientHeight+1),'recovery card overflow');
   }
   if(process.env.VALE_CAPTURE)await page.screenshot({path:process.env.VALE_CAPTURE});
   await page.evaluate(()=>{sessionStorage.fallback='1'});
   await page.route('**/meadow.js*',async route=>{
     const response=await route.fetch(),body=(await response.text())
       .replace('r.setAnimationLoop(()=>{','window.step=dt=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replace('});\nconst start=params.',`};
       const gl=r.getContext();
       const simulator=gl.getExtension('WEBGL_lose_context');
       window.gpu={simulator,keys,r,clock,state:()=>[story.location,restoring,keys.size]};
       window.colours=()=>{
         const pixel=new Uint8Array(4),palette=new Set();
         for(let i=1;i<6;i++){
           gl.readPixels(Math.floor(gl.drawingBufferWidth*i/6),Math.floor(gl.drawingBufferHeight/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
           palette.add(pixel.join(','));
         }
         return palette.size;
       };
       const start=params.`);
     await route.fulfill({response,body});
   });
   await page.setViewportSize({width:320,height:360});
   await page.locator('#reload').click();
   await page.waitForFunction(()=>window.step&&document.body?.dataset.stage==='garden'&&!document.querySelector('#graphics').open);
   assert.match(page.url(),/garden=lilies/);
   const before=await page.evaluate(()=>{
     window.step(.1);
     window.gpu.keys.add('w');
     return {state:window.gpu.state(),shades:window.colours(),memory:{...window.gpu.r.info.memory}};
   });
   assert(before.shades>=3,'blank first frame');
   assert.equal(before.state[0].where,3);
   await page.keyboard.press('c');
   assert(await page.locator('#snapshot').isVisible());
   await page.evaluate(()=>window.gpu.simulator.loseContext());
   await card.waitFor();
   assert(!await page.locator('#snapshot').isVisible());
   await page.keyboard.press('m');
   assert.equal(await page.locator('#atlas').isVisible(),false);
   await page.keyboard.press('Escape');
   assert(await card.isVisible());
   const paused=await page.evaluate(()=>{window.step(15);return window.gpu.state()});
   assert.deepEqual(paused,[before.state[0],true,0]);
   await page.evaluate(()=>window.gpu.simulator.restoreContext());
   await card.waitFor({state:'hidden'});
   const after=await page.evaluate(()=>{
     window.step(.08);
     return {state:window.gpu.state(),shades:window.colours(),memory:{...window.gpu.r.info.memory}};
   });
   assert(after.shades>=3,'blank restored frame');
   assert.deepEqual(after.state,[before.state[0],false,0]);
   assert.deepEqual(exceptions,[]);
   await page.keyboard.press('m');
   await page.locator('#atlas[data-garden]').waitFor();
   console.log('Missing module, unavailable graphics, default GPU and restored real scene passed',before.memory,after.memory);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
