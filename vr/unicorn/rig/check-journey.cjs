// A local-space camera lets us check origin changes, gaze and ray targets
// independently of a headset. This cannot measure tracking or comfort.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--autoplay-policy=no-user-gesture-required']});
 try{
   const p=await browser.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await p.route('**/journey-check',route=>route.fulfill({contentType:'text/html',
     body:'<script type="importmap">{"imports":{"three":"../cretaceous/assets/three.module.js"}}</script>'}));
   await p.goto(new URL('journey-check',base).href);
   const result=await p.evaluate(async()=>{
     const T=await import('three'),{GLTFLoader}=await import('../cretaceous/assets/GLTFLoader.js');
     const {journey}=await import('./journey.js');
     const {dockOrigin,seatedEye,coachAt}=await import('./processional.js');
     const {sites,nextSite,wayposts}=await import('./estate-plan.js');
     const {arches}=await import('./palace.js');
     const {chimes}=await import('./chimes.js'),{narrator}=await import('./narrator.js');
     const {lines,recording}=await import('./dialogue.js');
     const V=(...args)=>new T.Vector3(...args),test=(pass,why)=>{if(!pass)throw Error(why)};
     const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
     const ctx=new AudioContext();
     await ctx.resume();
     for(const [id,text] of Object.entries(lines)){
       test(recording(text)===id,'caption mismatch '+id);
       const url='assets/voice/'+id+'.mp3';
       const buffer=await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
       const data=buffer.getChannelData(0);
       let power=0;
       for(let i=0;i<data.length;i+=8)power+=data[i]**2;
       // The two spoken “one hundred”s take 5.35s in the score explainer.
       // Keep the original pace check for the other prompts and catch a
       // truncated ending on this longer clip as well.
       const [min,max]=id==='echoes-score'?[5.1,5.6]:[1,5];
       test(buffer.duration<max&&buffer.duration>min&&power*8/data.length>.001,'unexpected audio '+url);
     }
     const voice=narrator(ctx,ctx.destination);
     await voice.say(lines.welcome);
     let peak=0;
     for(let i=0;i<44&&peak<.2;i++){
       await delay(30);peak=Math.max(peak,voice.jaw());
     }
     test(peak>=.2&&peak<=1,'no speech reached the mouth');
     await Promise.all([voice.say(lines.coach),voice.say(lines.castle),voice.say('')]);
     await delay(70);test(voice.jaw()===0,'old line audible after skipping');
     await ctx.close();
     const sound=chimes();
     sound.unlock();sound.caption(lines.welcome);sound.read();
     await delay(320);sound.toggle();
     test(!sound.enabled&&sound.jaw()===0,'mute');
     sound.toggle();sound.read();
     const scene=new T.Scene(),observer=new T.Group(),head=new T.PerspectiveCamera(80,1,.04,400);
     const eye=new T.PerspectiveCamera(62,1.55,.04,400),keys=new Set();
     head.rotation.set(-.18,.47,.03,'YXZ');const desired=head.quaternion.clone();
     head.position.set(.03,.07,-.055);
     scene.add(observer);observer.add(head);
     let active=true,page,progress,chosen=false,arch=-1,maps=0;
     const story=await journey(scene,{
       loader:new GLTFLoader(),textures:new T.TextureLoader(),eye,observer,keys,
       xr:()=>active?head:null,sound,low:true,reduced:false,preview:false,
       dispose:g=>g.removeFromParent(),present:p=>{page=p},guide:i=>{arch=i},
       progress:x=>{progress=x},choose:()=>{chosen=true},showMap:()=>{maps++},prizes:[true,true,true]
     });
     function frame(dt=0){story.frame(dt);scene.updateMatrixWorld(true)}
     async function action(key,phase){
       story.command(key);
       for(let i=0;i<600&&story.phase!==phase;i++)await delay(25);
       test(story.phase===phase,'expected '+phase+' got '+story.phase);
       frame();
       test(head.quaternion.angleTo(desired)<1e-5,'head rotation changed');
     }
     function cast(x,y,z,a,b,c){
       const from=V(x,y,z).add(dockOrigin),to=V(a,b,c).add(dockOrigin);
       return new T.Raycaster(from,to.sub(from).normalize());
     }
     await story.launch('welcome');frame();
     test(page.text===lines.welcome,'missing invitation');
     await action('primary','entrance');
     const watching=observer.position.clone();frame(3);
     test(observer.position.equals(watching),'forced pan during entrance');
     await action('skip','coach');await action('primary','board');
     frame(3.4);test(observer.position.distanceTo(watching)>3&&observer.position.x>2,'did not walk to the steps');
     const along=observer.position.clone();await action('pause','board');
     frame(.4);test(observer.position.equals(along),'climb did not pause');
     await action('pause','board');frame(5);
     test(observer.position.y>1.75&&observer.position.x<1.8&&observer.rotation.y===2.34,'missed the staircase');
     frame(2.5);test(story.phase==='seated','did not sit');
     test(observer.position.equals(seatedEye)&&observer.rotation.y===0,'wrong seat');
     await action('primary','flight');
     for(let i=0;i<192;i++)frame(.1);
     const cart=coachAt('flight',19.2),expected=seatedEye.clone().add(V(0,cart.y,cart.z));
     test(observer.position.distanceTo(expected)<.001,'lost the carriage');
     await action('pause','flight');const before=progress;frame(3.3);
     test(page.paused&&progress===before&&observer.position.distanceTo(expected)<.001,'pause');
     await action('pause','flight');await action('skip','arrived');
     test(observer.position.distanceTo(seatedEye.clone().add(dockOrigin))<.001,'wrong dock');
     await action('primary','dock');
     test(!story.ground(cast(3,1.5,1,12,0,-2).ray),'landing past the railing');
     story.select(cast(3,1.5,1,3,0,-7.42));frame();
     test(page.free&&Math.abs(head.getWorldPosition(V()).z-dockOrigin.z+7.42)<.001,'teleport');
     await action('primary','doors');
     test(!story.ground(cast(0,1.5,-10,0,0,-23).ray),'jumped a closed door');
     story.select(cast(-1.2,2,-12,-1.2,2,-18));frame();
     test(story.phase==='castle','door did not open');
     await action('primary','garden');await action('primary','garden');
     test(chosen,'trail menu');
     story.select(cast(0,1.7,-44,0,1.7,-51));frame(.1);
     test(page.text===lines.wish&&arch===-1,'fountain selected a hidden portal');
     for(const [i,[x,z,yaw]] of arches.entries()){
       for(const y of [1.7,3.55]){
         arch=-1;
         story.select(cast(x+3*Math.sin(yaw),y,z+3*Math.cos(yaw),x,y,z));
         test(arch===i,'arch or label did not select trail '+i);
       }
     }
     let plaques=0;
     for(const [index,[x,z,,front,back]] of wayposts.entries()){
       const face=scene.getObjectByName('Garden waypost '+(index+1));
       test(face,'missing waypost '+index);
       for(const [i,id] of [...front,...back].entries()){
         // The real XR selection path, looking straight at either side.
         face.parent.visible=true;
         const side=i<3?1:-1;
         const from=face.localToWorld(V(0,2.17-.461*(i%3),side*3));
         const dir=V(0,0,-side).transformDirection(face.matrixWorld);
         const ray=new T.Raycaster(from,dir);
         const hit=story.signTarget(ray);
         test(hit?.stop===id&&Math.abs(hit.distance-2.931)<.001,'sign ray '+[x,z,i]);
         story.select(ray);frame();
         test(page.site===id&&story.phase==='garden','wrong turn from sign '+[x,z,i]);
         test(head.quaternion.angleTo(desired)<1e-5,'waypost turned head');
         plaques++;
       }
     }
     for(const [index,site] of sites.entries()){
       test(story.jumpTo(index),'cannot reach '+site.title);
       frame();
       test(page.site===index&&story.phase==='garden',site.title+' has wrong actions');
       if(!index)continue;
       const [x,z]=site.entry,at=head.getWorldPosition(V()).sub(dockOrigin);
       test(Math.hypot(at.x-x,at.z-z)<.01,site.title+' missed landing');
       test(head.quaternion.angleTo(desired)<1e-5,'turned the headset');
       test(page.primary===site.action,site.title+' primary action');
       test(page.text===lines['visit-'+site.id],site.title+' greeting');
       await action('primary','garden');
       frame(.73);
       frame(2.1);
       if(site.id==='clouds'){
         test(page.text===lines['visit-clouds'],'rainbow reply cut short');
         frame(1.2);
         test(page.text===lines.entrance&&page.pause,'missed the flight cue');
         frame(5);
         test(page.text===''&&page.pause,'interrupted flight music');
         frame(31);
         test(!page.pause&&head.quaternion.angleTo(desired)<1e-5,'flight changed headset');
       }
       test(page.text===lines['answer-'+site.id],site.title+' reply');
       await action('primary','garden');frame(.18);
       test(page.text===lines['answer-'+site.id],site.title+' repeated the introduction');
       await action('extra','garden');frame();
       test(page.site===nextSite(index),'next stop after '+site.title);
     }
     test(story.ground(cast(-86,1.6,-226,-86,0,-234.2).ray),'missed maze entry');
     test(!story.ground(cast(-86,1.6,-226,-86,0,-238.5).ray),'jumped a maze wall');
     test(!story.ground(cast(-89,1.6,-142,-92,0,-149).ray),'walked into the koi pond');
     const deck=story.ground(cast(-87,1.6,-143,-87,.082,-156).ray);
     test(deck&&Math.abs(deck.y-dockOrigin.y-.082)<.001,'missed the footbridge');
     test(story.jumpTo(4),'butterfly house');
     active=false;observer.position.set(0,0,0);observer.rotation.y=0;story.onXR();frame();
     test(page.site===4&&page.free,'lost the butterfly house after VR');
     await story.go('castle');frame();
     keys.add('w');
     for(let i=0;i<121;i++)frame(.05);
     test(story.phase==='garden'&&page.free,'failed to walk from hall to garden');
     const {calls,wingspan}=await import('./butterfly-route.js');
     keys.clear();
     await story.go('garden');frame();
     const fountain=eye.position.clone();
     await action('tour','garden');frame(6.3);
     test(page.tour&&eye.position.y>fountain.y+9&&!story.interactive,'takeoff from fountain');
     const still=eye.position.clone();
     await action('pause','garden');frame(3.4);
     test(page.paused&&eye.position.equals(still),'butterfly pause');
     await action('pause','garden');
     for(const stop of calls.slice(1)){
       await action('extra','garden');
       test(page.tour&&page.site===stop.site&&page.text===lines[stop.line],stop.title+' view');
     }
     frame(wingspan-calls.at(-1).arrive+.04);
     test(!page.tour&&eye.position.distanceTo(fountain)<.005,'return from butterfly tour');
     for(const stop of calls.slice(1,-1)){
       await story.go('garden');story.command('tour');frame(stop.arrive);
       await action('primary','garden');
       const pos=eye.position.clone().sub(dockOrigin),[x,z]=sites[stop.site].entry;
       test(!page.tour&&page.site===stop.site&&Math.hypot(pos.x-x,pos.z-z)<.005,'could not land at '+stop.title);
     }
     await story.go('garden',-2);frame(42.2);
     active=true;story.onXR();frame();
     test(!page.tour&&page.site===6&&head.quaternion.angleTo(desired)<1e-5,'XR should land in the maze');
     // On a headset walking legs are individual invitations. A tap moves
     // to the next stop, with a stationary view throughout the lullaby.
     await story.go('garden',{walk:'start'});frame();
     test(page.stroll&&page.site===0&&page.primary==='First stop','XR walk did not wait at the fountain');
     const expectedStops=[2,5,10,8,9,7,6,3,4,1,0];
     for(const [i,id]of expectedStops.entries()){
       await action(i?'extra':'primary','garden');
       test(page.stroll&&page.site===id&&!page.pause,'bad XR stop '+i);
       if(!id)continue;
       const here=observer.position.clone();
       await action('primary','garden');
       frame(3.4);
       if(sites[id].id==='clouds')frame(36.4);
       test(page.text===lines['answer-'+sites[id].id],'no answer at '+sites[id].title);
       test(here.distanceTo(observer.position)<1e-6,'headset drift at '+sites[id].title);
     }
     await action('primary','garden');frame(.9);
     const perch=observer.position.clone().sub(dockOrigin);
     test(page.site===10&&page.pause&&page.text===lines['walk-hush'],'XR bedtime');
     test(Math.abs(perch.x-103.15)<.1&&perch.z< -168,'bad view of chicks '+perch.toArray());
     frame(12);
     test(perch.distanceTo(observer.position.clone().sub(dockOrigin))<.00001,'cinematic on headset');
     frame(13.17);
     test(page.primary==='Play again'&&!page.pause&&page.text===lines['walk-sleep'],'no ending at 26 s');
     await action('extra','garden');
     test(!page.stroll&&page.site===0,'leave bedtime');
     active=false;observer.position.set(0,0,0);story.onXR();frame();

     // Check both walking to the end of a leg and skipping past it.
     await action('stroll','garden');frame(2);
     test(page.stroll&&page.pause&&page.primary==='Skip to stop','missing moving walk controls');
     const first=eye.position.clone();
     frame(7);
     test(first.distanceTo(eye.position)>2,'Rose did not set off');
     await action('pause','garden');
     const stopped=progress,held=eye.position.clone();
     frame(7);
     test(progress===stopped&&eye.position.distanceTo(held)<.00001&&page.paused,'walk moved under pause');
     await action('skip','garden');
     test(maps===1,'no map on walk');
     await action('pause','garden');
     frame(120);
     test(page.site===2&&page.extra==='Walk on','first walking stop');
     for(const id of expectedStops.slice(1)){
       await action('extra','garden');frame(1.37);
       test(page.site<0&&page.stroll&&page.pause,'missing leg to '+sites[id].id);
       await action('primary','garden');
       test(page.site===id&&!page.pause,'skip leg to '+sites[id].id);
     }
     await action('primary','garden');frame(9.5);
     const portrait=eye.position.clone();
     test(page.site===10&&portrait.y-dockOrigin.y<.2,'close-up missing');
     await action('pause','garden');frame(5);
     test(eye.position.distanceTo(portrait)<.00001&&page.paused,'lullaby moved under pause');
     await action('pause','garden');frame(16.51);
     test(page.primary==='Play again'&&!page.pause,'lullaby did not finish');
     await action('primary','garden');frame(.7);
     test(page.pause&&progress<.03,'lullaby did not replay');
     await story.go('garden',{walk:'stars'});frame();
     test(page.site===8&&page.stroll,'join a moving walk');
     await action('skip','garden');
     test(!page.stroll&&page.site===8,'end walk at landmark');
     await story.go('garden',{walk:'bedtime'});frame();
     test(page.site===10&&!page.pause&&page.primary==='Play lullaby','bedtime link');
     await story.go('garden',{walk:'start'});frame(18.1);
     active=true;story.onXR();frame();
     test(page.stroll&&!page.pause&&page.site===2,'switch to XR while walking');
     story.stop();
     return {walkStops:expectedStops.length,plaques,recordings:Object.keys(lines).length,sites:sites.length,arches:arches.length,flightSeconds:19.2};
   });
   assert.deepEqual(errors,[]);console.log('Audio, simulated head, walking and ray checks passed',result);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
