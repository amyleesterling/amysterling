// Project the actual strings to pixels, then sweep across them in one frame.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await b.newPage({viewport:{width:1064,height:670},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>{console.warn(e.message);errors.push(e.message)});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))});
  await p.route('**/meadow.js*',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('r.setAnimationLoop(()=>{','window.frame=(dt,draw=true)=>{')
     .replace('const dt=Math.min(.12,clock.getDelta());','')
     .replaceAll('r.render(scene,eye)','if(draw)r.render(scene,eye)')
     .replace('});\nconst start=params.',`};
       const play=sound.instrument;
       window.hits=[];sound.instrument=(k,n,v)=>{if(k)window.hits.push([k,n]);play(k,n,v)};
       window.aimKey=n=>{
         const g=scene.getObjectByName('The travelling orchestra');
         const key=g.children.find(m=>m.visible).children.find(c=>c.userData.note===n);
         eye.updateWorldMatrix(true,false);
         const p=key.getWorldPosition(V()).project(eye);
         return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
       };
       window.locate=()=>{
         const rabbit=scene.getObjectByName('Dulcie');
         if(!rabbit)throw Error('No bunny');
         scene.updateMatrixWorld(true);rabbit.skeleton.update();eye.updateMatrixWorld();
         const p=rabbit.localToWorld(V(0,.85,.113)).project(eye);
         return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
       };
       window.wood=()=>story.jumpTo(5);
       const start=params.`);
    await route.fulfill({response,body});
  });
  const snap=async(name,dt=.1)=>{
    await p.evaluate(([t,draw])=>{for(;t>.05;t-=.05)frame(.05,false);frame(t,draw)},[dt,!!process.env.VALE_CAPTURE&&!!name]);
    if(process.env.VALE_CAPTURE&&name)await p.screenshot({path:process.env.VALE_CAPTURE+'-'+name+'.jpg',quality:93});
  };
  const body=async()=>p.locator('body[data-stage=garden]').waitFor({timeout:90000});
  const key=n=>p.evaluate(n=>window.aimKey(n),n);
  const click=action=>p.locator('[data-band='+action+']').click();
  const open=()=>p.locator('#story-jam').click();
  const hits=()=>p.evaluate(()=>window.hits.splice(0));
  const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await snap(null)};
  await p.goto(new URL('?place=garden&garden=music',base).href);
  await body();await snap('start');
  await p.mouse.click(...await p.evaluate(()=>window.locate()));await snap('ring');
  assert.match(await p.locator('#line').textContent(),/One little chime/);
  await p.keyboard.press('1');await snap(null,.34);
  await p.locator('#garden-game [data-choice="0"]').tap();await snap('conduct',.83);
  assert.match(await p.locator('#line').textContent(),/conducting/);
  await p.keyboard.press('Escape');await resize(390,844);await snap('bunny');
  await p.locator('#garden-play').tap();await p.locator('#garden-game [data-choice="1"]').tap();
  await snap('jump',.534);
  await p.locator('#garden-back').tap();await resize(1064,670);
  await open();await snap('harp');
  await click('record');
  await p.mouse.move(...await key(0));await p.mouse.down();
  await p.mouse.move(...await key(7));await p.mouse.up();
  await click('record');
  const tune=Array.from({length:8},(_,i)=>i);
  assert.deepEqual(await hits(),tune.map(i=>['harp',i]));
  await click('bells');await click('again');await snap('bells',.27);
  assert.deepEqual(await hits(),tune.map(i=>['bells',i]));
  await snap(null,.89);
  await click('drums');
  await resize(390,844);
  await p.touchscreen.tap(...await key(4));await snap('portrait');
  assert.deepEqual(await hits(),[['drums',4]]);
  await click('echo');await snap(null,2.5);
  assert.deepEqual(await hits(),[0,2,4].map(i=>['drums',i]));
  await p.keyboard.press('1');await p.keyboard.press('3');await p.keyboard.press('5');
  assert.match(await p.locator('#band output').innerText(),/You got it/);
  await resize(744,376);await snap('landscape');
  await p.keyboard.press('Escape');assert(await p.locator('#band').isHidden());
  await resize(1024,620);
  await p.evaluate(()=>window.wood());await snap('wood');
  await open();await snap('again');
  assert.equal(await p.locator('#band [aria-pressed=true]').textContent(),'Bells');
  await p.keyboard.press('m');assert(await p.locator('#band').isHidden());
  assert(await p.locator('#garden-links [data-site=bells]').isVisible());
  await p.keyboard.press('Escape');
  await p.reload();await body();await snap(null);await open();
  await click('again');await snap(null,1.27);
  assert.deepEqual(await hits(),tune.map(i=>['bells',i]));
  assert.deepEqual(errors,[]);
  console.log('Verified eight keys, fast sweeps, portrait touch, drum echo, recorded tune and reload.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
