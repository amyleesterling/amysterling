// Ray-cast through the actual sign, trigger and pinch listeners. No XR
// runtime is consulted. Supply a local tracked pose and skip GPU draws.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
   const p=await b.newPage({hasTouch:true,viewport:{width:780,height:440}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text())
       .replace('const xr=()=>r.xr.isPresenting;','const xr=()=>true;')
       .replace('r.setAnimationLoop(()=>{','board.visible=true;void (()=>{')
       +`
       // Match the unparented ArrayCamera used by the renderer. Its left
       // and right poses are local to the tracking space before render.
       const testStereo=r.xr.getCamera();
       testStereo.cameras.push(new T.PerspectiveCamera(),new T.PerspectiveCamera());
       for(const [i,c] of testStereo.cameras.entries()){
         c.position.set(.23+(2*i-1)*.032,.109,-.26);c.rotation.y=.23;
         c.updateMatrix();c.matrixWorld.makeTranslation(802,120,55);
       }
       window.checkHead=()=>{
         if(story)story.frame(.01);
         const pos=immersive().getWorldPosition(V());
         const expected=observer.localToWorld(V(.23,.109,-.26));
         if(pos.distanceTo(expected)>1e-6)throw Error('head lost the observer');
         if(testStereo.parent)throw Error('test camera must be unparented');
         if(story?.phase==='garden'){
           const estate=world.getObjectByName('Royal estate'),family=world.getObjectByName('Peacock Glade');
           if(!estate.visible)throw Error('garden is hidden');
           const local=estate.worldToLocal(pos);
           const where=story.location.where;
           if(where>0){
             const [x,z]=sites[where].entry;
             if(Math.hypot(local.x-x,local.z-z)>.005)throw Error('head missed '+sites[where].title);
             const aim=V(0,0,-1).applyQuaternion(observer.quaternion);
             // On the bridge, face the feeding circle on the right.
             const toward=where===3?V(-81.58-x,0,-153.5-z).normalize():V(0,0,-1);
             if(aim.dot(toward)<.997)throw Error('wrong garden bearing');
           }
           if(where===10&&!family.visible)throw Error('peacock family is hidden');
         }else if(!story&&attraction){
           const [x,z]=attraction.entry,[tx,tz]=attraction.aim;
           const aim=V(0,0,-1).applyQuaternion(observer.quaternion);
           if(aim.dot(V(tx-x,0,tz-z).normalize())<.999)throw Error('looking away from '+attraction.title);
           if(Math.hypot(pos.x-x,pos.z-z)>.005)throw Error('head missed '+attraction.title);
         }
       };
       window.signState=()=>({mode:story?.phase||place,trail:trail?.id,page:bookPage?tab:'',busy,
         score:sound.musicOn,paused:storyPanel?.paused,reading:sound.reading,night:dark,friend:pair&&current().id,
         gardenPlay:gardenGames.active,playing:games.active,game:games.title,playHint:$('#local-hint').textContent,music:concert.active,site:storyPanel?.site,landmark:attraction?.id,ready:!!board.material.map,done:encountered,
         ballet:recital?recital.held?'held':'playing':'off'});
       window.dragSign=()=>{
         const {c,h}=controllers[0],tab=easel.tab;
         const old=board.position.clone();
         c.visible=h.visible=true;c.position.set(.12,-.24,-.19);
         h.joints['thumb-tip']=new T.Object3D();
         h.joints['index-finger-tip']=new T.Object3D();
         const aim=target=>{
           const dir=observer.worldToLocal(target).sub(c.position).normalize();
           c.quaternion.setFromUnitVectors(V(0,0,-1),dir);
           c.updateMatrix();c.updateWorldMatrix(true,false);
           aimControl(c);
         };
         const event=type=>{(type.startsWith('pinch')?h:c).dispatchEvent({type});pinches()};
         const center=()=>board.localToWorld(V());
         const moveHead=()=>tab.localToWorld(V(-.138,0,0));
         const fold=()=>{aim(tab.localToWorld(V(.21,0,0)));event('selectstart');event('selectend')};
         for(const [down,up,side] of [['selectstart','selectend',1],['pinchstart','pinchend',-1],['squeezestart','squeezeend',1]]){
           const grip=down==='squeezestart',at=grip?center:moveHead;
           aim(at());event(down);
           if(easel.grab?.c!==c)throw Error('grab '+down);
           const length=board.position.length();
           aim(observer.localToWorld(V(side*1.25,-.36,-1.18)));
           gestures(.016);
           if(side*board.position.x<.7||Math.abs(board.position.length()-length)>.001)throw Error('bad radius or side');
           aimControl(c);
           if(ray.ray.distanceToPoint(at())>.002)throw Error('drag ray slipped');
           event(up);if(grip)event('squeeze');
           if(easel.grab)throw Error('release '+up);
           const settled=board.position.clone();
           updateBoard();gestures(.016);
           if(board.position.distanceTo(settled)>.001)throw Error('sign jumped on refresh');
         }
         fold();updateBoard();aim(center());
         if(!easel.folded||easel.hit(ray)||board.material.visible)throw Error('hidden sign blocks the view');
         fold();if(easel.folded||!board.material.visible)throw Error('Show failed');
         aim(moveHead());event('pinchstart');h.joints['thumb-tip'].visible=false;
         gestures(.016);if(easel.grab)throw Error('ghost pinch');
         aim(moveHead());event('selectstart');event('disconnected');
         if(easel.grab)throw Error('ghost controller');
         // A fist often makes the aim ray vanish and can look like a
         // pinch to the runtime. Neither event may activate the button.
         easel.reset();
         const j=h.joints;
         for(const name of ['wrist',...['middle-finger','ring-finger','pinky-finger'].flatMap(f=>[f+'-tip',f+'-phalanx-proximal'])]){
           j[name]=new T.Object3D();
         }
         function palm(x,closed){
           for(const [name,joint] of Object.entries(j)){
             const dz=name==='wrist'?0:name.endsWith('proximal')?.083:closed?.048:.164;
             joint.position.set(x,-.17,-.383-dz);joint.visible=true;
           }
         }
         fold();palm(-.19,false);
         for(let i=0;i<8;i++){
           aim(moveHead());gestures(.08);
         }
         if(easel.folded)throw Error('open palm did not reveal the controls');
         aim(board.localToWorld(V(0,-.037,0)));gestures(.02);
         const before=board.position.x;
         palm(-.19,true);h.dispatchEvent({type:'pinchstart'});gestures(.02);
         if(easel.grab?.mode!=='fist')throw Error('missing fist');
         c.visible=false;palm(.2,true);gestures(.02);
         if(board.position.x<before+.5)throw Error('lost the fist with the ray');
         palm(.2,false);gestures(.02);
         if(easel.grab||story.phase!=='welcome')throw Error('fist activated a button');
         c.visible=true;palm(.2,false);aim(center());gestures(.02);
         palm(.2,true);gestures(.02);h.visible=false;
         gestures(.086);gestures(.086);
         if(easel.grab)throw Error('ghost fist');
         // A hand can open the folded tab by reaching toward it, even
         // before the XR runtime is confident enough to expose a ray.
         h.visible=true;easel.reset();fold();c.visible=false;
         const head=immersive().position.clone(),over=observer.worldToLocal(moveHead()).lerp(head,.65);
         function overTab(closed,dx=0){
           palm(0,closed);
           const off=over.clone().sub(j.wrist.position.clone().lerp(j['middle-finger-phalanx-proximal'].position,.48));
           for(const part of Object.values(j)){part.position.add(off);part.position.x+=dx}
           gestures(.08);
         }
         for(let i=0;i<8;i++)overTab(false);
         if(easel.folded)throw Error('Open palm lost without a ray');
         const u=board.position.x;
         overTab(true);overTab(true,.34);
         if(!easel.grab||board.position.x<u+.31)throw Error('No-ray drag failed');
         overTab(false,.34);
         if(easel.grab)throw Error('Open palm did not let go');
         // Touching thumb to index just before the last three fingers
         // curl should neither hide the sign nor activate the story.
         c.visible=true;easel.reset();
         palm(-.12,false);aim(tab.localToWorld(V(.21,0,0)));gestures(.014);
         h.dispatchEvent({type:'pinchstart'});gestures(.014);gestures(.017);
         if(easel.folded)throw Error('Premature select on thumb contact');
         palm(-.12,true);gestures(.024);
         if(easel.grab?.mode!=='fist'||easel.folded)throw Error('Thumb-first fist');
         h.dispatchEvent({type:'pinchend'});palm(.11,false);gestures(.02);
         if(easel.grab||easel.folded)throw Error('Fist release');
         aim(tab.localToWorld(V(.21,0,0)));gestures(.02);
         h.dispatchEvent({type:'pinchstart'});gestures(.011);
         h.dispatchEvent({type:'pinchend'});gestures(.011);
         if(!easel.folded)throw Error('Short pinch lost');
         easel.reset();
         if(old.distanceTo(board.position)>.001)throw Error('recenter failed');
       };
       window.signImage=()=>{
         const camera=new T.PerspectiveCamera(20.5,780/440,.02,12);
         const layer=new T.Scene(),copy=board.clone();
         copy.position.set(0,-.044,-1.99);copy.rotation.set(0,0,0);copy.scale.setScalar(1);
         layer.background=new T.Color('#a5bcee');layer.add(copy);
         r.render(layer,camera);
         return r.domElement.toDataURL();
       };
       window.woods=()=>jumpToLandmark(region.sites.find(s=>s.id==='birches'));
       window.band=()=>{story.jumpTo(7);story.frame(.01)};
       window.playDuo=()=>{
         const group=scene.getObjectByName('The travelling orchestra');
         if(!group?.visible)throw Error('missing instruments');
         const calls=[],strike=sound.instrument;
         sound.instrument=(kind,n)=>{calls.push(kind+' '+n);strike(kind,n)};
         const keys=group.children.find(o=>o.visible);
         const aim=(i,key)=>{
           const {c,h}=controllers[i];
           c.visible=h.visible=true;
           if(!h.joints['thumb-tip'])h.joints['thumb-tip']=new T.Object3D();
           if(!h.joints['index-finger-tip'])h.joints['index-finger-tip']=new T.Object3D();
           c.position.set(i?.18:-.18,-.16,-.22);
           const target=keys.children.find(o=>o.userData.note===key).getWorldPosition(V());
           c.quaternion.setFromUnitVectors(V(0,0,-1),observer.worldToLocal(target).sub(c.position).normalize());
           c.updateMatrix();c.updateWorldMatrix(true,false);
         };
         aim(0,2);aim(1,7);
         controllers[0].c.dispatchEvent({type:'selectstart'});
         controllers[1].h.dispatchEvent({type:'pinchstart'});
         gestures(.016);aim(1,5);gestures(.016);
         controllers[0].c.dispatchEvent({type:'selectend'});
         controllers[1].h.dispatchEvent({type:'pinchend'});
         aim(0,1);aim(1,0);gestures(.016);
         sound.instrument=strike;
         if(calls.join(',')!=='harp 2,harp 7,harp 6,harp 5')throw Error('Two hand phrase '+calls);
       };
       window.lookout=()=>{story.jumpTo(9);story.frame(.01)};
       window.makeArc=()=>{
         if(!prism.active||prism.count)throw Error('no new canvas');
         const {c,h}=controllers[0];
         const aim=(x,y)=>{
           c.position.set(0,-.09,0);
           c.quaternion.setFromUnitVectors(V(0,0,-1),V(x,y,-1).normalize());
           c.updateMatrix();c.updateWorldMatrix(true,false);
         };
         aim(-.19,.115);c.dispatchEvent({type:'selectstart'});
         for(let i=0;i<=39;i++){
           aim(-.19+.6*i/39,.115+.236*Math.sin(i/39*Math.PI));
           gestures(.016);
         }
         c.dispatchEvent({type:'selectend'});
         if(prism.count!==1||prism.held)throw Error('controller brush');
         for(const x of [-.2,.6]){
           aim(x,.05);h.dispatchEvent({type:'pinchstart'});
           gestures(.016);h.dispatchEvent({type:'pinchend'});
         }
         if(prism.count!==2||prism.held)throw Error('hand arch');
       };
       window.pointSign=([x,y,pinch])=>{
         if(story)story.frame(.01);
         scene.updateMatrixWorld(true);
         const c=controllers[0].c;
         c.position.set(.17,-.22,-.13);
         const aim=board.localToWorld(V((x-.5)*.99,(.5-y)*.49,0));
         c.quaternion.setFromUnitVectors(V(0,0,-1),observer.worldToLocal(aim).sub(c.position).normalize());
         c.updateMatrix();c.updateMatrixWorld(true);
         aimControl(c);
         const uv=ray.intersectObject(board,false)[0]?.uv;
         if(!uv||Math.abs(uv.x-x)+Math.abs(1-uv.y-y)>.0001)throw Error('Ray missed sign control');
         if(pinch){
           const hand=hands[0],before=c.quaternion.clone();
           const finger=new T.Object3D(),thumb=new T.Object3D();
           hand.joints['index-finger-tip']=finger;hand.joints['thumb-tip']=thumb;
           hand.visible=c.visible=true;
           // Tracking loss must discard stale joints even if the ray hits the sign.
           finger.visible=false;hand.dispatchEvent({type:'pinchstart'});pinches();
           finger.visible=true;hand.visible=false;hand.dispatchEvent({type:'pinchstart'});pinches();
           hand.visible=true;
           c.quaternion.identity();c.updateMatrix();
           hand.dispatchEvent({type:'pinchstart'});
           c.quaternion.copy(before);c.updateMatrix();pinches();pinches();
         }else c.dispatchEvent({type:'selectstart'});
       };
       `;
     await route.fulfill({response,body});
   });
   const here=async expected=>{
     await p.waitForFunction(state=>{
       const v=window.signState?.();
       return v?.ready&&!v.busy&&Object.entries(state).every(([k,x])=>v[k]===x);
     },expected,{timeout:15000}).catch(async e=>{
       throw Error('Expected '+JSON.stringify(expected)+' got '+JSON.stringify(await p.evaluate(()=>window.signState?.()))+' '+e.message);
     });
   };
   async function point(x,y,expect,pinch=false){
     await p.evaluate(arg=>window.pointSign(arg),[x,y,pinch]);
     await here(expect);
     await p.evaluate(()=>window.checkHead());
   }
   await p.goto(base);await here({mode:'welcome'});
   await p.evaluate(()=>window.dragSign());
   const picture=await p.evaluate(()=>window.signImage());
   if(process.env.VALE_SIGN)require('fs').writeFileSync(process.env.VALE_SIGN,Buffer.from(picture.split(',')[1],'base64'));
   await point(.14,.85,{reading:true},true);
   await point(.5,.56,{mode:'entrance'});
   await point(.5,.56,{paused:true},true);
   await point(.5,.56,{paused:false});
   await point(.5,.86,{mode:'coach'});
   await point(.5,.58,{mode:'board'});
   await point(.5,.86,{mode:'seated'});
   await point(.5,.58,{mode:'flight'},true);
   await point(.55,.56,{paused:true});
   await point(.5,.87,{mode:'arrived',paused:false});
   for(const mode of ['dock','doors','castle','garden'])await point(.55,.56,{mode});
   await p.evaluate(()=>window.band());
   await point(.50,.566,{site:7,gardenPlay:true});
   await point(.49,.61,{site:7,gardenPlay:true},true);
   await point(.22,.86,{site:7,gardenPlay:false});
   await point(.86,.566,{site:7,music:true});
   await p.evaluate(()=>window.playDuo());
   await point(.833,.1,{site:7,music:false},true);
   await p.evaluate(()=>window.lookout());
   await point(.5,.57,{site:9});
   await point(.69,.536,{site:9},true);
   await p.evaluate(()=>window.makeArc());
   await point(.25,.883,{site:9});
   await point(.5,.87,{page:'Garden'},true);
   await point(.5,.27,{page:'',mode:'garden',site:2});
   await point(.12,.87,{page:'',mode:'garden',site:3});
   await point(.5,.87,{page:'Garden'});
   await point(.84,.464,{page:'',mode:'garden',site:10});
   await point(.12,.87,{page:'',mode:'garden',site:6});
   await point(.5,.87,{page:'Garden'});
   await point(.83,.095,{page:'',mode:'garden',site:0});
   await point(.54,.58,{page:'Guides'},true);
   await point(.49,.09,{score:false,page:'Guides'});
   await point(.49,.09,{score:true,page:'Guides'});
   await point(.76,.09,{reading:false,page:'Guides'});
   await point(.3,.89,{page:'Places'});
   await point(.54,.64,{mode:'lagoon',page:''});
   await point(.78,.85,{night:true},true);
   await point(.74,.12,{page:'Guides'});
   await point(.28,.89,{page:'Places'});
   await point(.79,.1,{page:'Map'});
   await point(.53,.29,{page:'',landmark:'hall'});
   await point(.48,.57,{landmark:'hall',ballet:'off'});
   await point(.16,.57,{landmark:'hall',ballet:'playing'},true);
   await point(.49,.57,{landmark:'hall',ballet:'playing'});
   await point(.16,.57,{landmark:'hall',ballet:'held'});
   await point(.15,.85,{page:'Map',ballet:'held'},true);
   await point(.53,.29,{page:'',landmark:'hall'});
   await point(.76,.57,{landmark:'crown',ballet:'off'});
   await point(.16,.61,{game:'Pearl maker',playing:true},true);
   await point(.52,.61,{playHint:'Choose the colors for the pearls.'});
   await point(.81,.61,{playHint:'Pick a pendant to hang from the center.'},true);
   await point(.81,.61,{playHint:'Your bow has matching pearls! Look for your bracelet in VR.'});
   assert.equal(await p.locator('#sight-bow canvas, #story-bow canvas').count(),2);
   if(process.env.VALE_CAPTURE){
     const png=await p.evaluate(()=>window.signImage());
     require('node:fs').writeFileSync(process.env.VALE_CAPTURE+'-gems.png',Buffer.from(png.split(',')[1],'base64'));
   }
   await point(.52,.61,{playHint:'Tap a bead to recolor it, or change the one with a gold ring.'},true);
   await point(.16,.61,{playHint:'A new color for pearl 1. Which one is next?'});
   await point(.83,.61,{playHint:'Your pattern is ready. Take a closer look!'},true);
   await point(.21,.85,{playing:false});
   await point(.48,.89,{page:''});
   await point(.74,.12,{page:'Guides'});
   await point(.43,.46,{mode:'court',trail:'snow',page:''});
   await point(.14,.9,{page:'Guides'});
   await point(.43,.46,{mode:'court',page:''});
   await point(.2,.32,{done:true},true);
   await point(.76,.34,{mode:'frost'});
   await point(.13,.7,{friend:'pip'});
   await point(.87,.7,{page:'',mode:'frost'});
   await p.evaluate(()=>window.woods());
   await point(.16,.61,{game:'Find Pipkin',playing:true},true);
   await point(.5,.61,{playing:true,playHint:'You found Pipkin! 1 of 3. Watch where those ears pop up next.'});
   await point(.23,.86,{playing:false},true);
   await point(.5,.86,{page:'',mode:'frost',playing:false});
   await point(.72,.12,{page:'Guides'});
   await point(.5,.9,{page:'Castle'});
   await point(.2,.65,{mode:'castle',page:''});
   await point(.83,.85,{page:'Guides'});
   await point(.9,.89,{mode:'castle',page:''},true);
   assert.deepEqual(errors,[]);
   console.log('Stereo head position, sign rays, controllers and pinch events passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
