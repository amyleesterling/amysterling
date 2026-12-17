// Run against a range-capable local server after packing. Check the actual
// stereo media channel in the same game that plays the spatial effects.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';

(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await b.newPage({viewport:{width:637,height:435},hasTouch:true});
   const errors=[];
   p.setDefaultTimeout(91000);
   p.on('pageerror',e=>{console.warn(e.message);errors.push(e.message)});
   p.on('console',m=>{if(m.type()==='error'){console.warn(m.text().slice(0,220));errors.push(m.text())}});
   await p.addInitScript(()=>{
     Object.defineProperty(window,'devicePixelRatio',{value:.46});
     const original=AudioContext.prototype.createMediaElementSource;
     AudioContext.prototype.createMediaElementSource=function(audio){
       const source=original.call(this,audio),connect=source.connect.bind(source);
       source.connect=node=>{
         window.readLevel=()=>[node.gain.value,audio.currentTime,audio.currentSrc,audio.paused];
         return connect(node);
       };
       return source;
     };
     const ramp=AudioParam.prototype.exponentialRampToValueAtTime;
     window.wakes=0;
     AudioParam.prototype.exponentialRampToValueAtTime=function(n,t){
       if(n>320&&n<1700)wakes++;
       return ramp.call(this,n,t);
     };
   });
   const begin=async (spot,place='lagoon')=>{
     await p.goto(base+'?packed&place='+place+'&spot='+spot);
     await p.locator('#local-play').tap();
     await p.waitForFunction(()=>window.readLevel?.()[1]>.55);
   };
   const play=i=>p.locator('#local-game [data-choice="'+i+'"]').tap();
   await begin('mantas');
   await p.waitForFunction(()=>readLevel()[0]>.55);
   const before=await p.evaluate(()=>readLevel());
   await p.evaluate(()=>{window.wakes=0});
   for(const i of [0,1,2]){
     await play(i);
     await p.waitForFunction(()=>wakes>0);
     await p.evaluate(()=>{window.wakes=0});
   }
   await p.waitForFunction(()=>document.querySelector('#local-game').textContent.includes('Twirl'));
   const after=await p.evaluate(()=>readLevel());
   assert.equal(before[2],after[2]);assert(after[0]>.55&&after[1]>before[1]&&!after[3]);
   console.log('The lagoon song keeps playing through three bubble wakes at gain',after[0]);
   await begin('grotto');
   await p.waitForFunction(()=>readLevel()[0]<.086);
   const reduced=await p.evaluate(()=>readLevel());
   await play(0);await play(1);
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>readLevel()[0]>.55);
   const resumed=await p.evaluate(()=>readLevel());
   assert.equal(resumed[2],reduced[2]);assert(resumed[1]>reduced[1]);assert(!resumed[3]);
   console.log('Jellyfish trio gain',reduced[0],'returns to',resumed[0]);
   await begin('dolphins','shore');
   await p.waitForFunction(()=>readLevel()[0]>.55);
   const sea=await p.evaluate(()=>{window.wakes=0;return readLevel()});
   for(const i of [0,1,2])await play(i);
   await p.waitForFunction(()=>wakes>=12);
   await p.waitForFunction(()=>document.querySelector('#local-game').textContent.includes('Encore'));
   const done=await p.evaluate(()=>readLevel());
   assert.equal(sea[2],done[2]);assert(done[0]>.55&&done[1]>sea[1]&&!done[3]);
   console.log('The dolphin dance completed with distinct calls and a continuous music channel.');
   assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
