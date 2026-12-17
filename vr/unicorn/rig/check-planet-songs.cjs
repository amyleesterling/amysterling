// Render all nine tunes deterministically. Test Read aloud through the
// real panel as an answer gives way to the next question.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:747,height:462},hasTouch:true});
   const errors=[];
   p.setDefaultTimeout(90000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await p.route('**/melody',r=>r.fulfill({contentType:'text/html',body:'<title>Cradle test</title>'}));
   await p.goto(base+'melody');
   const songs=await p.evaluate(async()=>{
     const {cradleSong}=await import('./cradle-song.js');
     const checks=[];
     for(let kind=0;kind<3;kind++)for(let hat=0;hat<3;hat++){
       const ctx=new OfflineAudioContext(1,24000*6,24000);
       const start=()=>{const g=ctx.createGain();g.connect(ctx.destination);return g};
       cradleSong(ctx,start,{},kind,hat);
       const data=(await ctx.startRendering()).getChannelData(0);
       let peak=0,rms=0,sum=0,last=0;
       for(const [i,x] of data.entries()){
         peak=Math.max(peak,Math.abs(x));rms+=x*x;sum+=Math.abs(x);
         if(Math.abs(x)>.0003)last=i/24000;
       }
       checks.push([peak,Math.sqrt(rms/data.length),last,Math.round(sum*10)]);
     }
     return checks;
   });
   for(const [peak,rms,last] of songs)assert(peak>.1&&peak<.55&&rms>.01&&rms<.2&&last>4&&last<=5.29,JSON.stringify([peak,rms,last]));
   assert.equal(new Set(songs.map(s=>s[3])).size,9);
   console.log('Nine distinct lullabies. Loudest peak',Math.max(...songs.map(s=>s[0])));
   await p.addInitScript(()=>{
     Object.defineProperty(window,'devicePixelRatio',{value:.4});
     window.answers=[];
     const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
     AudioBufferSourceNode.prototype.start=function(...args){
       if(this.buffer?.duration>3.27&&this.buffer?.duration<3.39){
         window.answers.push(this.ctxStart={time:this.context.currentTime,ran:0});
         this.addEventListener('ended',()=>this.ctxStart.ran=this.context.currentTime-this.ctxStart.time);
       }
       return start.apply(this,args);
     };
     AudioBufferSourceNode.prototype.stop=function(...args){
       if(this.ctxStart)this.ctxStart.cut=true;
       return stop.apply(this,args);
     };
   });
   await p.goto(base+'?place=grotto&spot=orrery&packed');
   await p.locator('#local-play').waitFor();
   await p.locator('#voice').tap();
   await p.locator('#local-play').click();
   const tap=i=>p.locator('#local-game [data-choice="'+i+'"]').click();
   await tap(0);await tap(2);
   await p.evaluate(()=>{window.answers=[]});await tap(1);
   await p.waitForFunction(()=>window.answers.some(a=>a.ran));
   const result=await p.evaluate(()=>window.answers[0]);
   assert(result.ran>3.27&&!result.cut,JSON.stringify(result));
   await p.waitForFunction(()=>document.getElementById('local-hint').innerText.includes('golden sun'));
   await tap(1);await tap(2);
   await p.waitForFunction(()=>document.getElementById('local-hint').innerText.includes('fly'));
   console.log('Spoken reply finished before the prompt and flight can interrupt the song.');
   assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
