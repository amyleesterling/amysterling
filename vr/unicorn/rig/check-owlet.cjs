// Hold the game clock to inspect each reply without depending on GPU speed.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const save=process.env.VALE_CAPTURE;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:1052,height:765},hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(90000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await p.route('**/meadow.js*',async route=>{
   const response=await route.fetch();
   const body=(await response.text()).replace('r.setAnimationLoop(()=>{','window.frame=(dt,draw=false)=>{')
    .replace('const dt=Math.min(.12,clock.getDelta());','')
    .replaceAll('r.render(scene,eye)','if(draw)r.render(scene,eye)')
    .replace('});\nconst start=params.',`};
      window.ready=()=>!busy&&region?.owlView;
      window.view=()=>{
        const birds=[];
        scene.traverseVisible(o=>{
          if(o.name!=='Moon owlet')return;
          const a=o.localToWorld(V(0,.87,0)).project(eye);
          const foot=o.localToWorld(V(0,.13,0)).project(eye);
          const tip=o.localToWorld(V(0,1.21,0)).project(eye);
          birds.push({x:a.x,y:a.y,foot:foot.y,tip:tip.y,tris:o.geometry.drawRange.count/3,d:a.z});
        });
        birds.sort((a,b)=>a.d-b.d);
        return {eye:eye.position.toArray(),birds};
      };
      const start=params.`);
   await route.fulfill({response,body});
  });
  await p.goto(new URL('?place=grotto&owl=1&modules',base).href);
  await p.waitForFunction(()=>window.ready?.());
  const step=async (dt,shot='')=>{
   const v=await p.evaluate(([dt,render])=>{
    while(dt>.0334){frame(1/30);dt-=1/30}
    frame(dt,render);
    return view();
   },[dt,!!(shot&&save)]);
   if(shot&&save)await p.screenshot({path:save+'-'+shot+'.jpg',quality:96});
   return v;
  };
  for(const [width,height,shot] of [[1052,765,'front'],[392,852,'phone'],[844,390,'wide']]){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>window.dispatchEvent(new Event('resize')));
   const {birds,eye}=await step(.546,shot),a=birds[0];
   console.log(shot,a,eye);
   assert.ok(a&&a.tris===96000&&Math.abs(a.x)<.13&&Math.abs(a.y)<.76&&a.foot>-.87&&a.tip<.97);
   if(shot==='wide')continue;
   const x=Math.round((1+a.x)*width/2),y=Math.round((1-a.y)*height/2);
   const calls=shot==='front'?[/Hoo, hoo!/,/One little whistle/,/tiny ears twitch/]:[/Hoo, hoo!/];
   for(let i=0;i<calls.length;i++){
    await p.touchscreen.tap(x,y);
    const msg=await p.locator('body').innerText();
    assert.match(msg,calls[i]);
    if(shot==='front'){
     const d=[.325,.7,.467][i];
     await step(d,['bow','whistle','twitch'][i]);
     await step(1.67-d);
    }else await step(1.8);
   }
  }
  assert.deepEqual(errors,[]);
  console.log('Three replies, portrait and landscape framing, touch and shaders passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
