const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
   const p=await b.newPage({viewport:{width:1056,height:672},hasTouch:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,525))});
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text()).replace('r.setAnimationLoop(()=>{','window.frame=(dt,draw=true)=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replaceAll('r.render(scene,eye)','if(draw)r.render(scene,eye)')
       .replace('});\nconst start=params.',`};
        window.sky=()=>{
          const group=scene.getObjectByName('Rainbow studio');
          return {count:prism.count,active:prism.active,visible:group.visible,site:prism.site,
            geometry:group.children[0].children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.visible).map(m=>m.geometry.drawRange.count),
            held:prism.held,page:storyPanel?.site};
        };
        window.teleport=(place,spot)=>visit(place).then(()=>jumpToLandmark(region.sites.find(a=>a.id===spot)));
        const start=params.`);
     await route.fulfill({response,body});
   });
   const state=()=>p.evaluate(()=>window.sky());
   const snap=async(name,t=.1)=>{
     await p.evaluate(([t,draw])=>{for(;t>.05;t-=.05)frame(.05,false);frame(t,draw)},[t,!!process.env.VALE_CAPTURE]);
     if(process.env.VALE_CAPTURE)await p.screenshot({path:process.env.VALE_CAPTURE+'-'+name+'.jpg',quality:93});
   };
   const click=s=>p.locator(s).click();
   const tool=t=>click('[data-prism='+t+']');
   const ready=async()=>{
     await p.locator('body[data-stage=garden]').waitFor({timeout:55000});
     await snap('start');await click('#forward');await p.locator('#prism').waitFor();
   };
   const open=new URL('?place=garden&garden=clouds',base).href;
   await p.goto(open);await ready();assert.equal((await state()).count,0);
   await p.keyboard.press('m');
   assert(await p.locator('#garden-links [data-site=clouds]').isVisible());
   await p.keyboard.press('Escape');await click('#forward');
   await snap('paint');
   await p.mouse.click(237,298);await p.mouse.click(737,299);
   await snap('span');assert.equal((await state()).count,1);
   await click('.jewels button:nth-child(2)');
   await p.mouse.move(207,352);await p.mouse.down();
   for(let i=1;i<=60;i++)await p.mouse.move(207+10*i,352-76*Math.sin(i*Math.PI/30));
   await p.mouse.up();await snap('two');
   let s=await state();
   assert(s.active&&s.visible&&s.count===2&&s.geometry.every(n=>n>320));
   await tool('undo');assert.equal((await state()).count,1);
   await tool('keep');await snap('keep',2.75);
   s=await state();assert(!s.active&&s.visible&&s.count===1);
   await p.reload();await ready();assert.equal((await state()).count,1);
   await p.setViewportSize({width:390,height:844});
   await p.evaluate(()=>window.dispatchEvent(new Event('resize')));
   await tool('undo');
   await p.touchscreen.tap(59,373);await p.touchscreen.tap(336,365);await snap('touch');
   assert.equal((await state()).count,1);
   await p.keyboard.press('3');await p.keyboard.press('ArrowLeft');
   await tool('arch');assert.equal((await state()).count,2);
   await tool('send');await snap('launch',2.7);
   assert(!(await state()).active);
   for(const [place,id] of [['shore','oasis'],['grove','rainbow']]){
     await p.evaluate(([place,id])=>window.teleport(place,id),[place,id]);
     await snap(place+'-before');
     await click('#magic');await p.locator('#prism').waitFor();
     assert.equal((await state()).count,0);
     await p.touchscreen.tap(74,304);await p.touchscreen.tap(310,304);
     await tool('send');await snap(place,3.48);s=await state();
     assert(!s.active&&s.visible&&s.count===1);
     await click('#magic');await p.keyboard.press('m');
     assert(!await p.locator('#prism').isVisible());
     assert(await p.locator('#garden-links [data-landmark='+id+']').isVisible());
     await p.keyboard.press('Escape');
     await click('#wander');await snap(place+'-after');
     assert(!(await state()).visible);
   }
   assert.deepEqual(errors,[]);
   console.log('Drawing, two-point arches, colors, undo, reload, touch, launch and departure passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
