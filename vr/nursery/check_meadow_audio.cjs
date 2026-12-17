// Play the MP3 through a browser and the real zoo audio graph. Advance
// the film clock by chapter as well as changing the XR visibility state.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await b.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/ride.js*',q=>q.fulfill({body:'',contentType:'text/javascript'}));
   await p.goto(process.env.ZOO_URL||'http://localhost:8000/vr/nursery/');
   await p.evaluate(async()=>{
     const {soundscape}=await import('./sound.js');
     const T=await import('three'),c=new T.PerspectiveCamera();
     const source=AudioContext.prototype.createMediaElementSource;
     window.players=0;
     AudioContext.prototype.createMediaElementSource=function(el){
       window.clip=el;window.players++;
       const node=source.call(this,el),a=this.createAnalyser();
       node.connect(a);
       const x=new Float32Array(a.fftSize);
       window.peak=()=>{a.getFloatTimeDomainData(x);return Math.max(...x)};
       return node;
     };
     window.audio=soundscape();
     window.visit=(room,t=0,paused=false,mode='',index=5)=>{
       audio.tick(c,index,()=>0,false,null,paused?null:[],0,room,0,null,mode,false,t);
     };
     document.body.replaceChildren();
     const start=document.createElement('button');
     document.body.append(start);start.textContent='Play';
     start.onclick=()=>audio.toggle();
     visit('finale');
   });
   const play=async file=>{
     await p.waitForFunction(f=>window.clip&&!clip.paused&&!clip.seeking&&clip.currentSrc.endsWith(f+'.mp3')&&peak()>.0001,file);
   };
   await p.locator('button').click();
   assert.equal(await p.evaluate(()=>players),0,'Must opt in to music');
   await p.evaluate(()=>audio.toggleMusic());await play('sunbreak');
   const seek=async t=>{
     await p.evaluate(t=>visit('finale',t),t);
     await p.waitForFunction(t=>!clip.paused&&!clip.seeking&&Math.abs(clip.currentTime-t)<.43&&peak()>.0001,t);
   };
   await seek(14.7);
   await p.evaluate(()=>visit('finale',15,true));
   assert(await p.evaluate(()=>clip.paused));
   await seek(25.9);await p.evaluate(()=>audio.toggle());
   assert(await p.evaluate(()=>clip.paused));
   await p.evaluate(()=>audio.toggle());await seek(52);
   await p.evaluate(()=>{
     window.xr=new EventTarget();xr.visibilityState='visible';
     audio.session(xr);xr.visibilityState='hidden';xr.dispatchEvent(new Event('visibilitychange'));
   });
   assert(await p.evaluate(()=>clip.paused));
   await p.evaluate(()=>audio.session(null));await seek(63);
   await p.evaluate(()=>visit('finale',69.3));assert(await p.evaluate(()=>clip.paused));
   await seek(3.75);
   await p.evaluate(()=>visit('finale',0,false,'flight'));await play('sunbreak');
   await p.evaluate(()=>visit(''));await play('dino-5');
   await p.evaluate(()=>{clip.currentTime=41;visit('finale',9.6)});await play('sunbreak');
   await p.evaluate(()=>visit('submarine'));await play('deep-currents');
   await p.evaluate(()=>visit(''));await play('dino-5');
   assert(await p.evaluate(()=>clip.currentTime>=41));
   await p.evaluate(()=>visit('',0,false,'',4));
   await p.waitForFunction(()=>clip.paused);
   assert(await p.evaluate(()=>audio.musicEnabled&&players===1));
   assert.deepEqual(errors,[]);
   console.log('Passed one player, meadow opt-in, scene alignment, pause, master mute, XR visibility, Fin, replay, flight, submarine, park resume and quiet raptors.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
