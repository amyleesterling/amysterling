// Exercise the links and touch targets in the actual scene on a local
// server. Use a manual animation clock so all the moving targets can
// be checked on a slow software renderer.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({viewport:{width:1100,height:724},hasTouch:true});
   const faults=[];
   p.on('pageerror',e=>{faults.push(e.message);console.log(e.message)});
   p.on('response',r=>{if(r.status()>=400)faults.push(r.url())});
   p.setDefaultTimeout(64000);
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text())
       .replace('r.setAnimationLoop(()=>{','window.frame=dt=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replaceAll('r.render(scene,eye)','scene.updateMatrixWorld(true)')
       .replace('});\nconst start=params.',`};
         const strikes=[];
         const tapNote=sound.instrument,playBell=sound.bell;
         sound.instrument=(kind,i,...rest)=>{if(kind==='harp')strikes.push(i);tapNote(kind,i,...rest)};
         sound.bell=(p,echo,f)=>{strikes.push(echo?'echo':'tower');playBell(p,echo,f)};
         window.check=()=>({place,busy,castle:!!region?.castle,site:attraction?.id,count:region?.sites.length,
           hint:$('#local-hint').textContent,feet:spot.toArray(),strikes});
         window.projectTarget=target=>{
           let pt=Array.isArray(target)?V(...target):world.getObjectByName(target).getWorldPosition(V());
           pt=pt.project(eye);return [innerWidth*(pt.x+1)*.5,innerHeight*(1-pt.y)*.5];
         };
         window.panToHill=()=>{
           const site=region.sites.find(s=>s.id==='rapids');
           const [x,z]=site.entry,[a,b]=site.aim;
           const bearing=Math.atan2(a-x,b-z)-66*Math.PI/180;
           eye.lookAt(x+10*Math.sin(bearing),eye.position.y+10*Math.tan(.245),z+10*Math.cos(bearing));
           eye.updateMatrixWorld(true);
         };
         window.walkTo=(x,z)=>{
           const y=surface(x,z);
           if(y===null)throw Error('Unwalkable position '+[x,z]);
           go(V(x,y,z));
         };
       const start=params.`);
     await route.fulfill({response,body});
   });
   const navigate=key=>p.goto(base+'?place='+key+'&modules',{waitUntil:'domcontentloaded'});
   const waitFor=async(key,castle=false)=>{
     await p.waitForFunction(([key,flag])=>{
       const r=window.check?.();
       return r&&!r.busy&&r.place===key&&r.castle===flag;
     },[key,castle],{timeout:29000}).catch(async e=>{
       throw Error(JSON.stringify(await p.evaluate(()=>window.check?.()))+' '+faults.join(' ')+' '+e.message);
     });
   };
   const step=(age=.069)=>p.evaluate(age=>{
     for(;age>.064;age-=.064)frame(.064);
     frame(age);return check();
   },age);
   const point=async pos=>{
     const [x,y]=await p.evaluate(arg=>projectTarget(arg),pos);
     assert(x>0&&x<1100&&y>0&&y<724,'Offscreen '+pos+' at '+[x,y]);
     await p.touchscreen.tap(x,y);
   };
   const click=selector=>p.locator(selector).click({timeout:9400});
   const map=async()=>{
     await click(await p.locator('#local-chart').isVisible()?'#local-chart':'#area-map');
     await p.locator('#garden-links button').first().waitFor();
   };
   const visit=async id=>{await map();await click('#garden-links [data-landmark="'+id+'"]')};
   const site=async id=>{
     const info=await step(.12);
     assert.equal(info.site,id,JSON.stringify(info));return info;
   };
   await navigate('grove&spot=rapids');await waitFor('grove');await step();
   await p.evaluate(()=>panToHill());
   await p.touchscreen.tap(550,362);
   await waitFor('grove',true);
   await site('castle');console.log('The painted castle opens from Kingfisher Rapids.');
   await click('#magic');await site('rosewalk');await click('#magic');await site('ballad');
   const wishes=['blue feather','golden blossom','rose'];
   for(let i=0;i<3;i++){
     await point([(i-1)*5.16,8.33,-43.29]);const state=await step(2.86);
     assert(state.hint.includes(wishes[i]),JSON.stringify(state));
   }
   await click('#wander');await site('library');
   for(const text of ['little bell','flew straight','great bell','tiny ting']){
     await point([-22.46,4.72,-29.78]);const after=await step(1.18);
     assert(after.hint.includes(text),after.hint);
   }
   await point([-22.46,4.72,-28.23]);assert((await step(1.32)).hint.includes('great bell'));
   await click('#wander');await site('watermusic');
   const stones=['Ruby','Amber','Citrine','Emerald','Topaz','Sapphire','Amethyst'];
   for(const [i,name] of stones.entries()){
     await point(name);const state=await step(.233);
     assert.equal(state.strikes.at(-1),i,name+' → '+JSON.stringify(state));
   }
   await click('#magic');
   assert.deepEqual((await step(4.75)).strikes.slice(-5),[0,2,4,2,0]);
   for(const key of [1,3,5,3,1]){await p.keyboard.press(String(key));await step(.186)}
   assert((await step()).hint.includes('new song'));
   await click('#wander');await site('summit');
   await point([0,16.55,-54.16]);assert.deepEqual((await step(3.5)).strikes.slice(-5),['tower','tower','tower','echo','echo']);
   await click('#wander');await site('fallsview');await click('#magic');assert((await step(1.34)).hint.includes('rainbow'));
   for(const [x,z,id] of [[-22,-31,'library'],[19.5,-29,'watermusic'],[0,-35,'ballad'],[0,-58,'summit'],[0,38,'castle']]){
     await p.evaluate(([x,z])=>walkTo(x,z),[x,z]);await site(id);
   }
   await visit('valley');await waitFor('grove');await site('rapids');
   for(const key of ['court','hollow','grove']){
     await navigate(key);
     await waitFor(key);await step();await visit('castle');await waitFor('grove',true);
     await site('castle');await map();
     assert.equal(await p.locator('#garden-links button').count(),9);
     await click('#garden-links [data-landmark=valley]');await waitFor(key);await step();
     console.log(key,'castle link and return passed');
   }
   assert.deepEqual(faults,[]);
   console.log('Three wishes, eight page sides, seven streams, bell, rainbow, walking, map and skyline passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
