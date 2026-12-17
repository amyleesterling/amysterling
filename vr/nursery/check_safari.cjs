// Serve the zoo, set ZOO_URL and run with Node + Playwright.
// The XR lifecycle here is simulated. The mixer, sounds, listener, animation
// loop and Web Audio render graph belong to the real tour.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=new URL(process.env.ZOO_URL||'http://localhost:8000/vr/nursery/');
url.searchParams.set('stop','triceratops');
function monitor(){
 const keys=new WeakMap(),nodes=new WeakMap();
 window.stems=[];window.contexts=new Set();
 const read=Response.prototype.arrayBuffer,decode=BaseAudioContext.prototype.decodeAudioData;
 Response.prototype.arrayBuffer=async function(){
   const raw=await read.call(this);
   if(/\/assets\/(safari|underwater)\//.test(this.url))keys.set(raw,new URL(this.url).pathname.split('/').pop());
   return raw;
 };
 BaseAudioContext.prototype.decodeAudioData=async function(raw,...args){
   const buffer=await decode.call(this,raw,...args);
   if(keys.has(raw))keys.set(buffer,keys.get(raw));
   return buffer;
 };
 const bind=AudioNode.prototype.connect,play=AudioBufferSourceNode.prototype.start;
 const levels=new Float32Array(2048);
 AudioNode.prototype.connect=function(target,...args){
   if(target===this.context.destination&&this instanceof GainNode){
     contexts.add(this.context);
     const tap=this.context.createAnalyser();
     tap.fftSize=2048;
     bind.call(this,tap);
     window.peak=()=>{tap.getFloatTimeDomainData(levels);return Math.max(...levels)};
   }
   nodes.set(this,target);
   return bind.call(this,target,...args);
 };
 AudioBufferSourceNode.prototype.start=function(...args){
   const name=keys.get(this.buffer);
   if(name){
     const amp=nodes.get(this),pan=nodes.get(amp);
     const pos=()=>[pan.positionX?.value,pan.positionY?.value,pan.positionZ?.value];
     stems.push({name,amp,pan,mix:nodes.get(pan),pos,at:pos(),src:this,loop:this.loop,time:this.context.currentTime,offset:args[1]||0});
   }
   return play.apply(this,args);
 };
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await b.newPage({viewport:{width:910,height:610}});
   page.setDefaultTimeout(60000);
   const errors=[],files=[];
   page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
   page.on('response',r=>{
     if(r.status()>=400)errors.push(r.status()+' '+r.url());
     if(/\/assets\/(safari|underwater)\//.test(r.url()))files.push(r.url().split('/').pop().split('?')[0]);
   });
   await page.addInitScript(monitor);
   // Only expose the local renderer in this test. No XR test controls ship in the app.
   await page.route('**/ride.js*',async route=>{
     const response=await route.fetch();
     let body=await response.text();
     // Three stops window.requestAnimationFrame on sessionstart. A real
     // XRSession takes over that job, so supply its frames in the test.
     body=body.replace('renderer.setAnimationLoop(()=>','renderer.setAnimationLoop(window.xrFrame=()=>');
     if(process.env.ZOO_STATIC)body='let drawn=0;\n'+body
       .replaceAll('renderer.render(scene,camera)','(drawn++===0&&renderer.render(scene,camera))')
       .replaceAll('renderer.render(outing.scene,camera)','(drawn++===0&&renderer.render(outing.scene,camera))');
     body+='\nwindow.tour={audio,renderer,camera,rig,actions,mixPanel};';
     await route.fulfill({response,body});
   });
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:25000});
   const shot=async key=>{
     if(process.env.ZOO_CAPTURE)await page.screenshot({path:process.env.ZOO_CAPTURE+'-'+key+'.jpg',quality:91});
   };
   await wait(()=>window.tour&&document.querySelector('#startup').hidden);
   assert.equal(files.length,0);
   assert.equal(await page.evaluate(()=>tour.audio.levels.vehicle),0);
   await page.locator('#sound').click();
   await wait(()=>window.peak&&peak()>.0003&&stems.filter(s=>s.loop).length===3);
   await wait(()=>stems.some(s=>s.name.startsWith('Trike-')&&s.pan instanceof PannerNode&&
     s.at.some((v,k)=>Math.abs(s.pos()[k]-v)>.005)));
   console.log('Triceratops skull tracked. Audible stereo mix peak',await page.evaluate(()=>peak()));
   const speaker=await page.locator('#sound').boundingBox();
   await page.mouse.move(speaker.x+speaker.width/2,speaker.y+speaker.height/2);
   await page.mouse.down();
   await page.locator('#mix[open]').waitFor();
   await page.mouse.up();
   assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
   await page.locator('#mix .done').click();
   await page.locator('#explore').click();
   await shot('menu');
   await page.locator('#expedition .mix-open').click();
   await page.locator('#mix[open]').waitFor();
   for(const [width,height] of [[910,610],[320,568],[568,320],[390,844]]){
     await page.setViewportSize({width,height});
     const box=await page.locator('#mix').evaluate(d=>{
       const r=d.getBoundingClientRect();
       return [r.x>=0,r.y>=0,r.right<=innerWidth+.5,r.bottom<=innerHeight+.5,d.scrollWidth<=d.clientWidth,
         [...d.querySelectorAll('input')].every(e=>e.getBoundingClientRect().width>=80)];
     });
     assert(box.every(Boolean),width+' × '+height+' layout '+box);
     await shot('mix-'+width);
   }
   const adjust=async (key,value)=>page.locator('input[data-channel="'+key+'"]').evaluate((e,x)=>{
     e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));
   },value);
   for(const name of ['animals','vehicle','music'])await adjust(name,0);
   await wait(()=>peak()>.0001);
   await adjust('habitat',0);
   await wait(()=>peak()<.000001);
   await adjust('vehicle',80);
   await page.waitForTimeout(300);
   assert(await page.evaluate(()=>peak()<.000001),'An audible motor in the Jeep');
   await adjust('vehicle',0);
   await wait(()=>peak()<.000001);
   await adjust('animals',100);
   await wait(()=>peak()>.005);
   await adjust('habitat',72);
   await adjust('vehicle',31);
   await adjust('music',40);
   await page.locator('#mix .done').click();
   await page.locator('#expedition form button').click();
   await page.locator('#sound').click();
   await wait(()=>peak()<.000001);
   await page.keyboard.press('b');
   await adjust('music',0);await adjust('music',64);
   assert.equal(await page.evaluate(()=>document.querySelector('#sound').getAttribute('aria-pressed')),'false');
   await page.locator('#mix .done').click();
   await page.locator('#sound').click();
   await wait(()=>peak()>.0003);
   console.log('Independent mixes and master mute passed.');
   await page.evaluate(()=>{
     const {renderer:{xr},camera,rig}=tour;
     const flat=xr.getCamera,session=xr.getSession,getFrame=xr.getFrame;
     const head=camera.clone(false),left=camera.clone(false);
     head.position.set(.21,.13,-.16);head.rotation.y=.83;
     left.position.copy(head.position);left.position.x-=.033;
     window.turn=()=>{head.position.set(-.29,.06,.17);head.rotation.set(-.16,-1.04,.08)};
     window.begin=()=>{
       const mock=window.session=new EventTarget();
       mock.visibilityState='visible';mock.inputSources=[];
       xr.isPresenting=true;xr.getCamera=()=>left;xr.getSession=()=>mock;
       xr.getFrame=()=>({getViewerPose:()=>({transform:{position:head.position,orientation:head.quaternion}})});
       mock.end=async()=>{
         xr.isPresenting=false;xr.getCamera=flat;xr.getSession=session;xr.getFrame=getFrame;
         xr.dispatchEvent({type:'sessionend'});
       };
       xr.dispatchEvent({type:'sessionstart'});
       function frame(){
         if(!xr.isPresenting||xr.getSession()!==mock)return;
         window.xrFrame();requestAnimationFrame(frame);
       }
       requestAnimationFrame(frame);
     };
     window.visible=state=>{window.session.visibilityState=state;window.session.dispatchEvent(new Event('visibilitychange'))};
     window.tracked=()=>{
       const actual=[...contexts][0].listener,view=xr.isPresenting?head:camera;
       const world=rig.localToWorld(view.position.clone());
       const q=rig.getWorldQuaternion(view.quaternion.clone()).multiply(view.quaternion);
       const forward=world.clone().set(0,0,-1).applyQuaternion(q);
       const up=world.clone().set(0,1,0).applyQuaternion(q);
       return [['position',world],['forward',forward],['up',up]].every(([field,v])=>
         v.toArray().every((n,k)=>Math.abs(n-actual[field+'XYZ'[k]].value)<.008));
     };
     begin();
   });
   await wait(()=>tracked()&&peak()>.0003);
   await page.evaluate(()=>turn());
   await wait(()=>tracked()&&peak()>.0003);
   for(const state of ['visible-blurred','hidden']){
     await page.evaluate(state=>visible(state),state);
     await wait(()=>peak()<.000001);
     await page.evaluate(()=>visible('visible'));
     await wait(()=>peak()>.0003);
   }
   await page.evaluate(()=>session.end());
   await wait(()=>tracked()&&peak()>.0003);
   await page.evaluate(()=>visible('hidden')); // A stale session must have no influence.
   await page.evaluate(()=>tour.actions.sound());
   await wait(()=>peak()<.000001);
   await page.evaluate(()=>{begin();visible('visible');return session.end()});
   assert(await page.evaluate(()=>peak()<.000001&&contexts.size===1));
   assert.equal(await page.evaluate(()=>stems.filter(s=>s.loop).length),3);
   assert.deepEqual(await page.evaluate(()=>tour.audio.levels),{habitat:.72,vehicle:.31,animals:1,guide:.85});
   console.log('Simulated XR start, blur, hide, resume and muted return passed. One context, three persistent loops.');
   assert(files.every(f=>/^(Trike-|Baby-trot|Breeze|Stream|Insects)/.test(f)));
   assert(files.length<=14&&new Set(files).size===files.length);
   if(process.env.ZOO_DIVE){
     await page.evaluate(()=>{tour.actions.sound();return tour.actions.submarine()});
     await wait(()=>stems.some(s=>s.name==='Submerged.wav'&&s.amp.gain.value>.75));
     await wait(()=>stems.some(s=>s.name==='Bubble-trail-1.wav'));
     assert(await page.evaluate(()=>{
       const sea=stems.find(s=>s.name==='Submerged.wav');
       const air=stems.find(s=>s.name==='Breeze.wav');
       const bubbles=stems.find(s=>s.name==='Bubble-trail-1.wav');
       return sea.loop&&sea.src.buffer.numberOfChannels===2&&sea.src.loopEnd===sea.src.buffer.duration&&
         air.mix.gain.value<.001&&bubbles.mix===sea.pan&&bubbles.pan instanceof PannerNode;
     }));
     await page.evaluate(()=>{tour.actions.hold();tour.audio.setMusic(0);tour.audio.setLevel('vehicle',0)});
     await wait(()=>peak()>.0003);
     await page.evaluate(()=>tour.audio.setLevel('habitat',0));
     await wait(()=>peak()<.000001);
     await page.evaluate(()=>{tour.audio.setLevel('habitat',.72);begin()});
     await wait(()=>tracked()&&peak()>.0003);
     await page.evaluate(()=>visible('visible-blurred'));
     await wait(()=>peak()<.000001);
     await page.evaluate(()=>visible('visible'));
     await wait(()=>tracked()&&peak()>.0003);
     await page.evaluate(()=>session.end());
     await page.evaluate(()=>tour.actions.hold());
     await wait(()=>stems.some(s=>s.name==='Swim-past.wav'&&s.pan instanceof PannerNode&&
       s.mix===stems.find(x=>x.name.startsWith('Trike-')).mix&&s.pos()[0]<-1));
     const x=await page.evaluate(()=>stems.find(s=>s.name==='Swim-past.wav').pos()[0]);
     await wait(x=>stems.find(s=>s.name==='Swim-past.wav').pos()[0]<x-.4,x);
     await page.evaluate(()=>{tour.audio.setLevel('vehicle',.31);tour.audio.setMusic(.4);tour.actions.back()});
     await wait(()=>stems.some(s=>s.name==='Breeze.wav'&&s.mix.gain.value>.999));
     assert(await page.evaluate(()=>contexts.size===1&&stems.filter(s=>s.name==='Submerged.wav').length===1&&
       stems.find(s=>s.name==='Submerged.wav').amp.gain.value<.001));
     console.log('Underwater crossfade, pause, separate channels, XR resume, moving swimmer and return passed.');
   }
   await page.reload({waitUntil:'domcontentloaded'});
   await wait(()=>window.tour);
   assert.deepEqual(await page.evaluate(()=>tour.audio.levels),{habitat:.72,vehicle:.31,animals:1,guide:.85});
   assert.deepEqual(errors,[]);
   console.log('Saved mix and on-demand loading passed.');
   if(process.env.ZOO_VEHICLES){
     // Enter the actual flight, without accelerating the audio clock.
     const air=new URL(url);
     air.searchParams.delete('stop');
     air.searchParams.set('view','finale');air.searchParams.set('scene','flight');
     await page.setViewportSize({width:904,height:610});
     await page.goto(air.href,{waitUntil:'domcontentloaded'});
     await page.locator('#startup').waitFor({state:'hidden',timeout:120000});
     await page.locator('#sound').click();
     await wait(()=>stems.some(s=>s.name==='Heli-rotor.wav'&&s.amp.gain.value>.8));
     assert(!await page.evaluate(()=>stems.some(s=>s.name==='Cabin-air.wav')));
     await page.locator('#cabin').click();
     await wait(()=>stems.some(s=>s.name==='Cabin-air.wav'&&s.amp.gain.value>.8));
     await page.locator('#cabin').click();
     await wait(()=>stems.some(s=>s.name==='Cabin-air.wav'&&s.amp.gain.value<.001));
     await page.locator('#routes').click();
     await page.locator('#routes-panel .mix-open').click();
     await page.locator('#mix .reset').click();
     assert.deepEqual(await page.evaluate(()=>tour.audio.levels),{habitat:1,vehicle:0,animals:1,guide:.85});
     await page.locator('#mix .done').click();
     await page.locator('#routes-panel form button').click();
     await wait(()=>stems.some(s=>s.name==='Heli-rotor.wav'&&s.amp.gain.value>.8));
     const entries=await page.evaluate(()=>stems.filter(s=>/^(Heli-|Cabin-)/.test(s.name))
       .map(s=>[s.name,s.loop,s.time-s.offset]));
     assert.deepEqual(entries.map(e=>e.slice(0,2)),[['Heli-lift.wav',false],['Heli-rotor.wav',true],['Cabin-air.wav',true]]);
     const handover=entries[1][2]-entries[0][2];
     assert(handover>=4.69&&handover<=5.45,'Rotor started at '+handover);
     console.log('One lift, rotor at',handover.toFixed(2),'s, quiet external view, cabin, routes and reset passed.');
     assert.deepEqual(errors,[]);
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
