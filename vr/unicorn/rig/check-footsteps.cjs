// Follow a real walk, a map jump and a reload. The only substitutions
// are the application clock and a second render of the floating sign.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const save=process.env.VALE_CAPTURE;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await b.newPage({viewport:{width:1216,height:816},hasTouch:true});
   const errors=[];
   p.setDefaultTimeout(75000);
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,125))});
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text())
       .replace('r.setAnimationLoop(()=>{','window.frame=(dt,display)=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replaceAll('r.render(scene,eye)','if(display)r.render(scene,eye)')
       .replace('});\nconst start=params.',`};
       window.mapTest=()=>({place,busy,mode:story?.phase,visited:atlasBook.count('grotto',region?.sites||[]),walk,spot:spot.toArray()});
       window.drawSign=()=>{
         tab=story?'Garden trail':'Tracks';storyMap();
         return board.material.map.image.toDataURL();
       };
       window.jumpSign=(x,y)=>pressBoard({x:x/1024,y:1-y/512});
       const start=params.`);
     await route.fulfill({response,body});
   });
   const step=(dt=.25,display=false)=>p.evaluate(([t,draw])=>{
     while(t>.05){window.frame(.05,false);t-=.05}
     window.frame(t,draw);return window.mapTest();
   },[dt,display]);
   const map=async name=>{
     await p.keyboard.press('m');
     await p.locator('#garden-links button').first().waitFor();
     const progress=await p.locator('#map-progress').textContent();
     if(save)await p.screenshot({path:save+'-'+name+'.jpg',quality:92});
     assert.equal(await p.locator('#garden-plan .footsteps').count(),1);
     assert.equal(await p.locator('#garden-links button[data-visited]').count(),await p.locator('#garden-plan button[data-visited]').count());
     assert(await p.evaluate(()=>document.querySelector('#atlas').scrollWidth<=document.querySelector('#atlas').clientWidth+1));
     console.log(name,progress);
     return progress;
   };
   const load=async url=>{
     await p.goto(base+'?place='+url);
     await p.waitForFunction(()=>window.mapTest&&!mapTest().busy&&(mapTest().place||mapTest().mode));
     return step(.36,true);
   };
   const paper=async name=>{
     const card=await p.evaluate(()=>drawSign());
     if(save)fs.writeFileSync(save+'-'+name+'.png',Buffer.from(card.split(',')[1],'base64'));
   };
   await load('grotto&spot=echo');
   assert.equal(await map('arrival'),'1 of 6 visited');
   await p.locator('#garden-links [data-landmark=bridge]').tap();
   await step(.3);
   await p.keyboard.down('ArrowUp');await p.keyboard.down('Shift');
   const walk=await step(5.6);
   await p.keyboard.up('ArrowUp');await p.keyboard.up('Shift');
   assert(walk.walk);
   assert.equal(await map('stroll'),'2 of 6 visited');
   const cells=await p.evaluate(()=>JSON.parse(localStorage.getItem('vale.steps.1.grotto')).ground);
   assert(cells.length>=13,'walking tracks');
   const middle=256-12+512*(336-4);
   assert(!cells.includes(middle),'ghost trail across the teleport');
   await p.locator('#garden-plan [data-landmark=orrery]').click();
   await step(.61,true);
   assert.equal(await map('orrery'),'3 of 6 visited');
   await p.reload();
   await p.waitForFunction(()=>window.mapTest?.().place==='grotto'&&!mapTest().busy);
   await p.setViewportSize({width:375,height:755});
   await step(.45,true);
   assert.equal(await map('return'),'3 of 6 visited');
   await p.keyboard.press('Escape');
   await paper('tracks');
   assert(await p.evaluate(()=>jumpSign(868,346)));
   assert.equal((await step()).visited,4);
   await load('garden&garden=roses');
   await step(2.2,true);
   assert.equal(await map('roses'),'1 of 11 visited');
   await p.keyboard.press('Escape');await paper('estate');
   assert(await p.evaluate(()=>jumpSign(584,143)));
   await step(1.3);
   assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
