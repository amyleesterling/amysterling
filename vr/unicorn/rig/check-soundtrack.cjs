// Run with a local web server that accepts Range requests on MP3 files.
// Use real media elements, a live Web Audio context, the same controls as
// the game, and the natural ended event. A seek just shortens each listen.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await b.newPage({hasTouch:true,viewport:{width:780,height:440}});
   const files=new Set(),errors=[];
   p.setDefaultTimeout(51000);
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   p.on('request',r=>{if(r.url().includes('/assets/music/'))files.add(r.url().split('/').at(-1))});
   await p.addInitScript(()=>{
     window.clips=[];
     const wrap=AudioContext.prototype.createMediaElementSource;
     AudioContext.prototype.createMediaElementSource=function(a){
       clips.push(a);
       const w=wrap.call(this,a),patch=w.connect.bind(w);
       w.connect=g=>{
         const probe=this.createAnalyser();
         probe.fftSize=2048;
         const data=new Float32Array(probe.fftSize);
         g.connect(probe);
         window.meter=()=>{
           probe.getFloatTimeDomainData(data);
           return {peak:Math.max(...data),gain:g.gain.value};
         };
         return patch(g);
       };
       return w;
     };
   });
   await p.route('**/score-check',route=>route.fulfill({contentType:'text/html',body:
    '<script type="importmap">{"imports":{"three":"../cretaceous/assets/three.module.js"}}</script><button>Begin</button>'}));
   await p.goto(base+'score-check');
   await p.evaluate(async()=>{
     window.sound=(await import('./chimes.js')).chimes();
     const {PerspectiveCamera}=await import('three');
     const eye=new PerspectiveCamera();
     document.querySelector('button').onclick=sound.unlock;
     window.where='journey';window.phase='welcome';window.cart={air:0,speed:0,distance:0};
     window.step=()=>{
       if(where==='journey')sound.journey(phase,0,cart);
       sound.listen(eye,where,window.playingInstrument);
     };
     setInterval(step,32);
   });
   await p.locator('button').click();
   const jump=name=>p.evaluate(key=>{window.where=key;step()},name);
   const phase=(name,air=0)=>p.evaluate(([key,a])=>{window.phase=key;cart.air=a;step()},[name,air]);
   const playing=async file=>{
     await p.waitForFunction(name=>{
       const a=clips[0];
       return a&&!a.paused&&a.currentSrc.endsWith(name+'.mp3')&&a.currentTime>.31&&meter().peak>.00002;
     },file);
     const [n,length,peak]=await p.evaluate(()=>[clips.length,clips[0].duration,meter().peak]);
     assert.equal(n,1);assert(length>60&&length<300);
     console.log(file,length.toFixed(2)+'s, peak after gain',peak.toFixed(5));
   };
   const next=async file=>{
     await p.evaluate(()=>{const a=clips[0];a.currentTime=a.duration-.88});
     await playing(file);
   };
   const silence=()=>p.waitForFunction(()=>clips[0]?.paused);
   for(const name of ['entrance','coach','board','seated','flight'])await phase(name);
   assert.equal(files.size,0);
   await phase('flight',.001);
   await playing('rainbow-wonder');
   const pause=await p.evaluate(()=>{sound.quiet(true);return clips[0].currentTime});
   await silence();
   await p.evaluate(()=>sound.quiet(false));await phase('flight',.9);
   await playing('rainbow-wonder');assert(await p.evaluate(t=>clips[0].currentTime>=t-.01,pause));
   for(const name of ['arrived','step','dock','walk','doors','castle','garden'])await phase(name);
   assert.equal(files.size,1);
   await next('unicorn-meadow');
   await p.evaluate(()=>{window.playingInstrument=true});
   await p.waitForFunction(()=>meter().gain<.084);
   await p.evaluate(()=>{window.playingInstrument=false});
   await p.waitForFunction(()=>meter().gain>.56);
   // A spoken invitation should lower the score, finish naturally
   // and return to the same point in the song without another stream.
   const at=await p.evaluate(async()=>{
     const {playLines}=await import('./play-lines.js');
     window.invite=playLines['pod-pip'];sound.caption(invite);sound.read();
     return clips[0].currentTime;
   });
   await p.waitForFunction(()=>sound.readingLine(invite)&&meter().gain<.17);
   await p.waitForFunction(()=>!sound.readingLine(invite)&&meter().gain>.55);
   const elapsed=await p.evaluate(()=>{sound.read();return clips[0].currentTime});
   assert(elapsed-at>3.2);
   await playing('unicorn-meadow');
   console.log('Speech mix and return to the same song passed.');
   for(const name of ['gentle-uplift','welcome-to-the-realm','unicorn-meadow'])await next(name);
   await jump('lagoon');await playing('deep-currents');
   await p.evaluate(()=>sound.ballet('prepare'));await silence();
   await p.evaluate(()=>sound.ballet());await playing('deep-currents');
   await next('weightless-drift');
   await next('deep-currents');
   await jump('grotto');await jump('meadow');await jump('frost');
   await playing('glassy-haze');await next('aurora-over-winter');
   await jump('grotto');await playing('celestial-stillness');
   await next('weightless-drift');await jump('sky');await playing('weightless-drift');
   await p.evaluate(()=>sound.toggleMusic());await silence();
   await p.evaluate(()=>sound.toggleMusic());await playing('weightless-drift');
   await p.evaluate(()=>sound.toggle());await silence();
   await p.evaluate(()=>sound.toggle());await playing('weightless-drift');
   await phase('welcome');await jump('journey');
   await p.waitForFunction(()=>!clips[0].hasAttribute('src'));
   assert.equal(files.size,9);assert.deepEqual(errors,[]);
   console.log('One-shot takeoff, garden rotation, music mix, ballet, reef, ice and sky passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
