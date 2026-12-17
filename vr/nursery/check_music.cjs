// Run with Playwright and a static server at ZOO_URL. Monitor the actual
// media source in the Jeep, advance recordings close to their natural ends,
// and check that only the chosen theme can play during a regular visit.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.ZOO_URL||'http://localhost:8000/vr/nursery/';
const sequence=['dino-5','dino-5'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
   const errors=[],files=new Set();
   p.setDefaultTimeout(120000);
   p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
   p.on('response',res=>{if(res.status()>=400)console.warn(res.status(),res.url().split('/').at(-1))});
   p.on('request',r=>{if(r.url().includes('/assets/music/'))files.add(r.url().split('/').at(-1))});
   await p.addInitScript(()=>{
     const source=AudioContext.prototype.createMediaElementSource;
     AudioContext.prototype.createMediaElementSource=function(a){
       const node=source.call(this,a);
       if(!window.clips)window.clips=[];
       window.clips.push(a);
       const analyser=this.createAnalyser();node.connect(analyser);analyser.fftSize=2048;
       const buf=new Float32Array(analyser.fftSize);
       window.peak=()=>{analyser.getFloatTimeDomainData(buf);return Math.max(...buf)};
       return node;
     };
   });
   // Optional software-renderer mode. Retain the first finished frame
   // while the real animation, UI, Web Audio graph and audio clocks run.
   if(process.env.ZOO_STATIC)await p.route('**/ride.js*',async route=>{
     const response=await route.fetch();
     const body='let proof=0;\n'+(await response.text()).replaceAll('renderer.render(scene,camera)','(proof++===0&&renderer.render(scene,camera))');
     await route.fulfill({response,body});
   });
   await p.goto(url,{waitUntil:'domcontentloaded'});
   const snap=async id=>{
     if(process.env.ZOO_CAPTURE)await p.screenshot({path:'/tmp/'+process.env.ZOO_CAPTURE+'-'+id+'.jpg',quality:92});
   };
   const click=id=>p.locator('#'+id).click();
   await p.waitForFunction(()=>document.querySelector('#sound').onclick);
   await p.locator('#startup').waitFor({state:'hidden'});
   console.log('Jeep ready.');
   assert.equal(await p.locator('#open-soundcheck').count(),0);
   assert.equal(files.size,0);
   await click('sound');
   await p.waitForTimeout(400);
   assert.equal(files.size,0,'Animals and habitat must never start the music');
   await click('explore');await click('music');
   await p.locator('#expedition form button').click();
   const playing=async file=>{
     await p.waitForFunction(name=>{
       const a=window.clips?.[0];
       return a&&!a.paused&&!a.seeking&&a.readyState>=3&&Number.isFinite(a.duration)
         &&a.currentSrc.endsWith(name+'.mp3')&&a.currentTime>.23&&window.peak()>.00008;
     },file);
     const [n,length,peak]=await p.evaluate(()=>[clips.length,clips[0].duration,peak()]);
     assert.equal(n,1);assert(length>60&&length<240);
     console.log(file,length.toFixed(2)+'s, audio peak',peak.toFixed(4));
   };
   await playing(sequence[0]);
   assert.equal(files.size,1);
   await click('explore');await snap('controls');
   await click('music');
   assert.equal(await p.locator('#music').getAttribute('aria-checked'),'false');
   assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'true');
   const stopped=await p.evaluate(()=>[clips[0].paused,clips[0].currentTime]);
   assert.equal(await p.locator('#expedition input').inputValue(),'0');
   assert(stopped[0]);await click('music');await playing(sequence[0]);
   assert(await p.evaluate(t=>clips[0].currentTime>=t-.021,stopped[1]));
   await p.locator('#expedition input').focus();
   await p.keyboard.press('Home');
   assert(await p.evaluate(()=>clips[0].paused));
   assert.equal(await p.locator('#music').getAttribute('aria-checked'),'false');
   await p.keyboard.press('End');
   await playing(sequence[0]);
   assert.equal(await p.locator('#routes-panel input').inputValue(),'100');
   await p.locator('#expedition form button').click();
   await click('sound');assert(await p.evaluate(()=>clips[0].paused));
   await click('sound');await playing(sequence[0]);
   for(const file of sequence.slice(1)){
     await p.evaluate(()=>{const a=clips[0];a.currentTime=a.duration-.83});
     await playing(file);
   }
   assert.deepEqual([...files],sequence.slice(0,-1).map(s=>s+'.mp3'));
   await snap('jeep');
   // A dive temporarily borrows the one streaming element. On resurfacing
   // the park song continues from the saved position.
   await p.evaluate(()=>{clips[0].currentTime=54});
   await p.waitForFunction(()=>clips[0].currentTime>54.1);
   await click('explore');await click('submarine');await playing('deep-currents');
   await click('back');await playing(sequence[0]);
   assert(await p.evaluate(()=>clips[0].currentTime>=54));
   assert.deepEqual(errors,[]);
   console.log('Rotation, both switches, volume, submarine and park resume passed.');
   if(process.env.ZOO_SOUNDCHECK){
     const link=new URL(url);link.searchParams.set('soundcheck','1');
     const name='soundcheck-sample.mp3',sent=[];
     p.on('request',r=>{if(r.method()!=='GET'||r.url().includes(name))sent.push(r.method())});
     await p.goto(link.href,{waitUntil:'domcontentloaded'});
     await p.locator('#soundcheck[open]').waitFor();
     const count=()=>p.locator('#listen-track option').count();
     assert.equal(await count(),sequence.length-1);
     const input=p.locator('#soundcheck [type=file]');
     await input.setInputFiles({name,mimeType:'audio/mpeg',buffer:require('node:fs').readFileSync(
       require('node:path').join(__dirname,'assets/music/valley-of-the-young.mp3'))});
     await p.waitForFunction(()=>document.querySelector('#listen-track').selectedOptions[0].text==='soundcheck-sample');
     assert.equal(await count(),sequence.length);
     await p.locator('#soundcheck .play').click();
     await p.waitForFunction(()=>window.clips?.[0].currentSrc.startsWith('blob:')&&clips[0].currentTime>.3&&peak()>.00008);
     await p.evaluate(()=>{clips[0].currentTime=clips[0].duration-.8});
     await playing(sequence[0]);
     await p.reload({waitUntil:'domcontentloaded'});
     await p.locator('#soundcheck[open]').waitFor();
     assert.equal(await count(),sequence.length-1);
     assert.deepEqual(sent,[]);assert.deepEqual(errors,[]);
     console.log('Private file, rotation into v5 and clearing on reload passed.');
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
