// Play from the sign and using the toys in the 3D garden itself.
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
       window.gotoBed=(n)=>story.jumpTo(n);
       window.flower=(name)=>{
         const o=scene.getObjectByName(name);
         if(!o)throw Error(name);
         scene.updateMatrixWorld(true);eye.updateMatrixWorld();
         if(o.skeleton){o.skeleton.update();o.computeBoundingBox()}
         else o.geometry.computeBoundingBox();
         const p=o.localToWorld((o.boundingBox||o.geometry.boundingBox).getCenter(V())).project(eye);
         return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
       };
       const start=params.`);
    await route.fulfill({response,body});
  });
  const snap=async(name,dt=.1)=>{
    await p.evaluate(([t,draw])=>{for(;t>.05;t-=.05)frame(.05,false);frame(t,draw)},[dt,!!process.env.VALE_CAPTURE&&!!name]);
    if(process.env.VALE_CAPTURE&&name)await p.screenshot({path:process.env.VALE_CAPTURE+'-'+name+'.jpg',quality:93});
  };
  const body=async()=>p.locator('body[data-stage=garden]').waitFor({timeout:90000});
  const jump=async n=>{await p.evaluate(n=>window.gotoBed(n),n);await snap(null,.22)};
  const open=()=>p.locator('#garden-play').tap(),choice=i=>p.locator('#garden-game [data-choice="'+i+'"]').tap();
  const check=async re=>assert.match(await p.locator('#line').textContent(),re);
  const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await snap(null)};
  const touch=async name=>p.touchscreen.tap(...await p.evaluate(name=>window.flower(name),name));
  await p.goto(new URL('?place=garden&garden=roses',base).href);
  await body();await snap('roses');
  await touch('Bramble');await snap('awake',1.64);
  await check(/nose/);
  await p.keyboard.press('1');await snap('sip',1.72);await check(/water/);
  await snap(null,3.21);await choice(1);await snap('tickle',.77);await check(/Achoo/);
  await choice(2);await snap(null,1.01);await check(/spines/);
  await p.keyboard.press('Escape');
  await jump(4);await snap('chrysalises');await open();await choice(1);
  await snap('morpho',3.61);await check(/Blue morpho/);
  await choice(0);await snap('flight',2.6);await check(/First flight/);
  await snap(null,5);await resize(390,844);
  await choice(1);await snap('hello',2.51);await check(/markings/);
  await choice(2);await snap('jewels',.72);
  await choice(2);await snap('birdwing',3.51);await check(/Birdwing/);
  await p.keyboard.press('Escape');
  await jump(1);await open();await choice(0);await snap('peek',1.72);await check(/nose/);
  await p.keyboard.press('m');
  assert(await p.locator('#atlas:modal #garden-links [data-site=glass]').isVisible());
  await p.keyboard.press('Escape');
  assert(await p.locator('#garden-game').isVisible(),'map should resume the same game');
  await p.keyboard.press('m');await p.locator('#garden-links [data-site=glass]').click();
  await snap(null);
  assert(await p.locator('#garden-game').isHidden(),'new stop hides the old toy controls');
  assert.equal(await p.locator('#garden-play').textContent(),'Chrysalises');
  assert.deepEqual(errors,[]);
  console.log('Garden sign, 3D targets, games, portrait framing, revisit and map passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
