// Travel several complete loops on the local server. Render a small real
// WebGL view on each stop and check GPU resource counters after disposal.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const route=(process.argv[2]||'shore,lagoon,garden').split(',');
const laps=Number(process.argv[3]||4);
assert(laps>=3&&route.length>1,'Supply at least two places and three laps');
const desktop=process.argv[4]==='wide';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({hasTouch:!desktop,viewport:desktop?{width:854,height:492}:{width:338,height:648}});
    page.setDefaultTimeout(460000);
    const err=[];
    page.on('pageerror',e=>err.push(e.message));
    page.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,220))});
    await page.route('**/meadow.js*',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('r.setAnimationLoop(()=>{','window.drawStop=()=>{')
        .replace('const dt=Math.min(.12,clock.getDelta());','const dt=.052;')
        .replace('});\nconst start=params.',`};
          const former=[];
          window.measure=async(key,first)=>{
            if(!first){
              former.push(new WeakRef(world));
              if(journeyStart(key))await visitStory(key);else await visit(key);
            }
            if(busy||(story?story.phase:place)!==key)throw Error('Failed to travel to '+key);
            r.setPixelRatio(1);
            r.setSize(216,132,false);
            drawStop();
            const ctx=r.getContext();
            const sample=new Uint8Array(4);
            ctx.readPixels(108,66,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,sample);
            return {key,...r.info.memory,programs:r.info.programs.length,calls:r.info.render.calls,gl:ctx.getError()};
          };
          window.ready=()=>!busy&&(story||pair);
          window.former=()=>former.filter(ref=>ref.deref()).length;
          const start=params.`);
      await route.fulfill({response,body});
    });
    const cdp=await page.context().newCDPSession(page);
    await page.goto(base+'?place='+route[0]);
    await page.waitForFunction(()=>Boolean(window.ready?.()));
    const counts=[];
    for(let lap=0;lap<laps;lap++){
      for(const key of route){
        const result=await page.evaluate(([k,f])=>measure(k,f),[key,!counts.length]);
        await cdp.send('HeapProfiler.collectGarbage');
        const m=await cdp.send('Runtime.getHeapUsage');
        result.mb=Math.round(m.usedSize/1048576);
        result.buffers=Math.round((m.backingStorageSize||0)/1048576);
        result.retained=await page.evaluate(()=>former());
        console.log(lap+1,JSON.stringify(result));
        assert(result.calls>2);assert.equal(result.gl,0);
        assert.deepEqual(err,[]);
        counts.push(result);
      }
    }
    for(const k of route){
      const marks=counts.filter(c=>c.key===k);
      // The first environment map leaves an internal PMREM scratch
      // target in Three. Compare subsequent loops once it is warm.
      const warm=marks[1],last=marks.at(-1);
      assert(last.textures<=warm.textures+2&&last.geometries<=warm.geometries+5,k+' GPU resources grew on repeat');
      assert.equal(last.retained,0,k+' retained a previous world');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
