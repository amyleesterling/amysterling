// Run locally against the Three.js tour with Playwright. Simulate the OS
// launch and hold the first model request so a fast disk can't hide a race.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=new URL(process.env.ZOO_URL||'http://localhost:8000/vr/nursery/');
if(!['localhost','127.0.0.1'].includes(base.hostname))throw Error('Local test only');
function runtime(){
 const xr=renderer.xr;
 window.trace={requests:0,splashes:0,frames:0,ended:0};
 window.getDigitalGoodsService=()=>{};
 const fake=Object.assign(new EventTarget(),{
   isSessionSupported:async kind=>kind==='immersive-vr',
   requestSession:async kind=>{
     if(kind!=='immersive-vr')throw Error(kind);
     trace.requests++;
     return Object.assign(new EventTarget(),{inputSources:[],visibilityState:'visible',end:async()=>{
       const old=xr.getSession();
       xr.isPresenting=false;xr.getSession=()=>null;trace.ended++;
       xr.dispatchEvent({type:'sessionend'});
       old.dispatchEvent(new Event('end'));
     }})
   }
 });
 Object.defineProperty(navigator,'xr',{value:fake,configurable:true});
 xr.setSession=async session=>{
   xr.isPresenting=true;
   xr.getSession=()=>session;
   xr.dispatchEvent({type:'sessionstart'});
 };
 xr.getFrame=()=>({getViewerPose:()=>({transform:{position:new T.Vector3(),orientation:new T.Quaternion()}})});
 const render=renderer.render.bind(renderer);
 renderer.render=(s,cam)=>{
   if(s!==entrance){trace.frames++;return}
   const show=s.getObjectByName('Zoo entrance');
   if(!show||!show.visible)throw Error('Missing headset splash');
   trace.splashes++;trace.label=show.parent.children[0].name;
   xr.enabled=false;cam.fov=88;cam.updateProjectionMatrix();
   try{render(s,cam)}finally{xr.enabled=true}
 };
 renderer.setAnimationLoop=cb=>{
   function next(){cb();requestAnimationFrame(next)}
   requestAnimationFrame(next)
 };
 window.testQuest={
   get runningTime(){return t},
   get inJeep(){return !opening&&rig.parent===scene&&!rig.getObjectByName('Zoo entrance')},
   pause(state){const s=xr.getSession();s.visibilityState=state;s.dispatchEvent(new Event('visibilitychange'))},
   leave(){return dash.leave()},
   async enter(){await document.querySelector('#vr').onclick()},
   get pressed(){return document.querySelector('#sound').getAttribute('aria-pressed')},
   get retry(){return !!rig.getObjectByName('Zoo entrance')&&document.querySelector('#recovery').hidden===false}
 };
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  for(const mode of ['launch','dropout','early-exit','hidden']){
   const page=await b.newPage({viewport:{width:992,height:724},userAgent:'Mozilla/5.0 (Linux; Android 12; Quest 3) OculusBrowser/34.2'});
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
   if(mode==='hidden')await page.addInitScript(()=>{
     window.mockHidden=true;
     Object.defineProperty(document,'hidden',{get:()=>mockHidden,configurable:true})
   });
   let unblock;const loaded=new Promise(r=>{unblock=r});
   let requests=0;
   await page.route(/\.glb(?:\?|$)/,async route=>{
     requests++;await loaded;
     if(mode==='dropout')await route.abort('failed');
     else await route.continue();
   });
   await page.route('**/ride.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text()).replace('const launchInstalled=headset', '('+runtime.toString()+')();\nconst launchInstalled=headset');
     await route.fulfill({response,body});
   });
   const wait=f=>page.waitForFunction(f,undefined,{timeout:24000});
   await page.goto(new URL('?source=quest',base).href,{waitUntil:'domcontentloaded'});
   if(mode==='hidden'){
     await wait(()=>window.testQuest);
     assert.equal(await page.evaluate(()=>trace.requests),0);
     await page.evaluate(()=>{mockHidden=false;document.dispatchEvent(new Event('visibilitychange'))});
   }
   await wait(()=>window.trace?.splashes>6&&trace.label.includes('Stegosaurus'));
   assert.ok(requests>0);
   assert.equal(await page.evaluate(()=>trace.frames),0);
   await page.addStyleTag({content:'body > :not(#world){visibility:hidden !important}'});
   if(process.env.ZOO_CAPTURE&&mode==='launch')await page.screenshot({path:'loading-in-headset.png'});
   if(mode==='early-exit')await page.evaluate(()=>testQuest.leave());
   unblock();
   if(mode==='dropout'){
     await wait(()=>trace.label.includes('connection')&&testQuest.retry);
     if(process.env.ZOO_CAPTURE)await page.screenshot({path:'error-in-headset.png'});
     await page.evaluate(()=>testQuest.leave());
     assert.equal(await page.evaluate(()=>trace.ended),1);
   }else{
     await wait(()=>trace.frames>1&&testQuest.inJeep&&document.querySelector('#startup').hidden);
     assert.equal(await page.evaluate(()=>trace.requests),1);
     assert.equal(await page.evaluate(()=>testQuest.pressed),'true');
     if(mode==='early-exit'){
       assert.equal(await page.evaluate(()=>trace.ended),1);
       await page.evaluate(()=>testQuest.enter());
     }
     for(const state of ['visible-blurred','hidden']){
       const before=await page.evaluate(s=>{testQuest.pause(s);return testQuest.runningTime},state);
       await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
       assert.equal(await page.evaluate(()=>testQuest.runningTime),before);
       await page.evaluate(()=>testQuest.pause('visible'));
       await page.waitForFunction(before=>testQuest.runningTime>before,before);
     }
     await page.evaluate(()=>testQuest.leave());
     assert.equal(await page.evaluate(()=>trace.ended),mode==='early-exit'?2:1);
   }
   assert.deepEqual(errors,[]);
   console.log(mode,await page.evaluate(()=>trace));
   await page.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
