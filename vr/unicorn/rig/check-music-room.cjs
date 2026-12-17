// Test the optional Music room. A tiny PCM fixture exercises playback
// offline. VALE_WAV_FIXTURES optionally points to the original WAV exports
// for a full match check. The game only receives test copies with aliases.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'vale-room-'));
const src=process.env.VALE_WAV_FIXTURES;
const target=name=>path.join(folder,name);
const titles={
  gentle:'Gentle Unicorn',reef:'Aquatic Wonder',ice:'aurora night unicorn v1',
  meadow:'Unicorn Meadow/',weightless:'Weightless Drift SPACE',winter:'Aurora over Winter',
  celestial:'Celestial Stillness',realm:'Welcome to the Realm',descent:'Aquatic Wonder (1)'
};
function sine(index){
  const rate=16000,length=rate*(5+index),bytes=length*2;
  const b=Buffer.alloc(44+bytes);
  b.write('RIFF');b.writeUInt32LE(bytes+36,4);b.write('WAVEfmt ',8);
  b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
  b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);
  b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(bytes,40);
  for(let j=0;j<length;j++)b.writeInt16LE(Math.round(4100*Math.sin((440+66*index)*Math.PI*j/rate)),44+j*2);
  return b;
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   fs.mkdirSync(target('Unicorn Meadow'));
   for(const [i,[name,title]] of Object.entries(titles).entries()){
     const to=target(title+'.wav');
     if(src)fs.copyFileSync(path.join(src,'vale-'+name+'.wav'),to);
     else fs.writeFileSync(to,sine(i));
   }
   fs.writeFileSync(target('leave-me-out.wav'),'unrelated');
   const p=await browser.newPage({viewport:{width:1180,height:833},hasTouch:true});
   p.setDefaultTimeout(80000);
   const errors=[],urls=[];
   const origin=new URL(base).origin;
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,140));errors.push(m.text().slice(0,140))}});
   p.on('request',r=>{
     const url=r.url();urls.push(url);
     if(r.method()!=='GET'||r.postData()||url.startsWith('http')&&new URL(url).origin!==origin||/\.wav|leave-me-out|soph%20and|vale-room-/i.test(url))errors.push('Unexpected transfer '+url);
   });
   await p.addInitScript(()=>{
     Object.defineProperty(window,'devicePixelRatio',{value:.385});
     window.tracks=[];window.kept=new Set();
     document.addEventListener('change',e=>{
       if(e.target.id==='music-folder')window.testFileList=Array.from(e.target.files);
     },true);
     const create=URL.createObjectURL.bind(URL),remove=URL.revokeObjectURL.bind(URL);
     URL.createObjectURL=f=>{const val=create(f);if(f instanceof File)kept.add(val);return val};
     URL.revokeObjectURL=url=>{kept.delete(url);remove(url)};
     const source=AudioContext.prototype.createMediaElementSource;
     AudioContext.prototype.createMediaElementSource=function(audio){tracks.push(audio);return source.call(this,audio)};
   });
   const capture=async tag=>{
     if(process.env.VALE_CAPTURE)await p.screenshot({path:path.join(process.env.VALE_CAPTURE,'music-room-'+tag+'.jpg'),quality:92});
   };
   const room=p.locator('#music-room'),open=p.locator('#open-music-room');
   const input=async sel=>{
     await p.setInputFiles(sel,folder);
     await p.locator('#music-copy').waitFor();
     assert.equal(await p.locator('.music-track').count(),9);
   };
   const fit=()=>p.evaluate(()=>Array.from(document.querySelectorAll('#music-room,.score,.music-track')).every(q=>q.scrollWidth<=q.clientWidth+1));
   const playing=async seconds=>{
     await p.waitForFunction(t=>tracks.length===1&&tracks[0].src.startsWith('blob:')&&!tracks[0].paused&&
       tracks[0].currentTime>.21&&Math.abs(tracks[0].duration-t)<.075,seconds);
   };
   const cue=async role=>{
     const q=p.locator('[aria-label^="Play '+role+'"]');
     assert.equal(await q.count(),1);
     await q.click();await room.waitFor({state:'hidden'});
   };
   await p.goto(base+'?packed&place=lagoon&soundcheck=1');
   await room.waitFor();await p.locator('#crossing').waitFor({state:'hidden'});
   await p.evaluate(()=>document.fonts.ready);
   await capture('start');
   await p.setViewportSize({width:375,height:752});await capture('small');
   await p.setInputFiles('#music-wavs',target('leave-me-out.wav'));
   assert.equal(await p.locator('#songs').textContent(),'');
   await input('#music-folder');
   const report=p.locator('#matches');
   const got=await report.inputValue();
   assert(!got.includes(folder)&&!got.includes('leave-me-out')&&!got.includes('.wav'));
   assert.equal(got.trim().split('\n').length,9);
   if(src){
     assert.equal((got.match(/same audio/g)||[]).length,8);
     assert(got.includes('Aquatic Wonder → Deep Currents'));
   }
   assert(await fit());await capture('small-list');
   await p.setViewportSize({width:1180,height:833});await capture('list');
   // Use the native folder path as well. Keep access to unrelated files
   // observable, without depending on an actual Windows picker.
   await p.evaluate(()=>{
     const files=window.testFileList;
     window.scanCount=0;
     window.showDirectoryPicker=async opts=>{
       if(opts.mode!=='read')throw Error('Permission was not read-only');
       const root={name:'test',kind:'directory',async *values(){
         for(const f of files)if(f.name!=='.wav')yield entry(f);
         yield {name:'Unicorn Meadow',kind:'directory',async *values(){yield entry(files.find(f=>f.name==='.wav'))}};
       }};
       function entry(f){
         return {kind:'file',name:f.name,getFile:async()=>{
           if(f.name==='leave-me-out.wav')throw Error('Read unrelated WAV');
           window.scanCount++;return f;
         }};
       }
       return root;
     };
   });
   await p.locator('#pick-folder').click();
   await p.waitForFunction(()=>scanCount===9&&document.getElementById('songs').children.length===9&&
     !document.getElementById('receipt').hidden);
   assert.equal(await report.inputValue(),got);
   await p.locator('.choice input').nth(1).check();
   const swapped=await report.inputValue();
   if(src)assert(swapped.includes('Weightless Descent (177.76 s, different take)'));
   else assert(swapped.includes('Aquatic Wonder → Unidentified WAV (13.00 s'));
   await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.copied=t}}}));
   await p.locator('#music-copy').click();
   assert.equal(await p.evaluate(()=>window.copied),swapped);
   await cue('Aquatic Wonder (1).wav');
   await playing(src?177.76:13);
   const firstURL=await p.evaluate(()=>tracks[0].src);
   assert.equal(await p.evaluate(()=>kept.size),8);
   await capture('lagoon');
   await p.evaluate(()=>{tracks[0].currentTime=tracks[0].duration-.39});
   await playing(src?192.52:9);
   assert.notEqual(await p.evaluate(()=>tracks[0].src),firstURL);
   await open.click();await p.waitForFunction(()=>tracks[0].paused);
   await cue('aurora night unicorn v1.wav');await playing(src?153.12:7);
   assert.equal(new URL(p.url()).searchParams.get('place'),'frost');
   assert.equal(await p.evaluate(()=>kept.size),8);
   await open.click();await p.locator('#music-revert').click();
   assert.equal(await p.evaluate(()=>kept.size),0);
   assert.equal(await report.inputValue(),'');
   assert.equal(await p.locator('.music-track').count(),0);
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>tracks[0].src.endsWith('/glassy-haze.mp3')&&!tracks[0].paused);
   await open.click();
   await p.setInputFiles('#music-wavs',{name:'Gentle Unicorn.wav',mimeType:'audio/wav',buffer:Buffer.from('bad')});
   await p.locator('.music-track .review').waitFor();
   assert(await p.locator('#music-copy').isHidden());
   assert.deepEqual(errors,[]);
   assert(urls.some(u=>u.includes('cloudberry.min.js')));
   console.log('Eight roles, alternate take, mobile layout, real playback, lagoon rotation, fjord, game restore and no transfers passed.');
 }finally{
   await browser.close();fs.rmSync(folder,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1});
