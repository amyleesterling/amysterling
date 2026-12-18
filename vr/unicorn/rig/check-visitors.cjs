// Check the actual journey, the site invitations, the loading path and the
// skinned meshes. Advance the game clock explicitly for deterministic poses.
// With VALE_CAPTURE set, also render the visitors in their 3D surroundings.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const save=process.env.VALE_CAPTURE;
async function checkVisitor(browser,row){
 const key=row.key,issues=[];
 const p=await browser.newPage({deviceScaleFactor:.67,viewport:{width:1046,height:763}});
 p.setDefaultTimeout(65000);
 p.on('pageerror',e=>{issues.push(e.message);console.log('script',e.message,e.stack?.slice(0,120))});
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Character book'))issues.push(m.text().slice(0,174))});
 p.on('response',r=>{if(r.status()>=400)issues.push(r.url())});
 await p.route('**/meadow.js*',async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace('r.setAnimationLoop(()=>{','window.frame=(dt,draw=false)=>{')
   .replace('const dt=Math.min(.12,clock.getDelta());','')
   .replaceAll('r.render(scene,eye)','if(draw)r.render(scene,eye)')
   .replace('});\nconst start=params.',`};
     window.ready=()=>!busy&&!!(pair||story||travelText);
     window.venue=()=>[travelText,storyPanel?.phase,storyPanel?.site,storyPanel?.pause,storyPanel?.stroll,storyPanel?.tour,place,arrival?.id,attraction?.id,currentId(),visitorHere()?.key,location.search];
     function currentId(){return pair?.friends[selected]?.id}
     window.bodyStatus=()=>{
       const root=scene.getObjectByName('Rose’s book'),point=new T.Vector3();
       if(!root)return null;
       root.updateMatrixWorld(true);eye.updateMatrixWorld(true);
       const set=new Set();let bounds=[0,0,0],n=0;
       root.traverseVisible(o=>{
         if(!o.isSkinnedMesh)return;
         const sk=o.skeleton;sk.update();
         sk.bones.forEach(b=>set.add(b));
         for(let i=0;i<o.geometry.attributes.position.count;i+=19){
           o.getVertexPosition(i,point).applyMatrix4(o.matrixWorld).project(eye);
           bounds[0]=Math.max(Math.abs(point.x),bounds[0]);
           bounds[1]=Math.max(point.y,bounds[1]);bounds[2]=Math.max(-point.y,bounds[2]);
         }
         n++;
       });
       const panelTop=document.getElementById('visitor-panel').getBoundingClientRect().top;
       bounds[2]+=2*(1-panelTop/innerHeight);
       return {meshes:n,bones:set.size,bounds};
     };
     const start=params.`);
  await route.fulfill({response,body});
 });
 try{
  const path=new URL(row.url).searchParams;path.set('guest',key);path.set('modules','');
  await p.goto(base+'?'+path.toString(),{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.ready?.()||document.querySelector('#graphics').open);
  const status=await p.evaluate(()=>{
    for(let i=0;i<5;i++)frame(.035);
    return venue();
  });
  assert.equal(await p.getAttribute('body','data-visitor'),key,JSON.stringify(status));
  await p.waitForFunction(()=>document.querySelector('#visitor-panel').dataset.action||document.querySelector('#visitor-actions button')?.textContent==='Try again');
  assert.equal(await p.getAttribute('#visitor-panel','data-action'),row.actions[1],JSON.stringify(issues));
  assert.equal(await p.locator('#visitor-actions button').count(),row.actions.length);
  if(save){
    await p.evaluate(async()=>{await document.fonts.ready;for(let j=0;j<11;j++)frame(.06);frame(.03,true)});
    await p.screenshot({path:save+'-'+key+'.jpg',quality:91});
  }
  const poses=await p.evaluate(()=>{
    const clips=[...document.querySelectorAll('#visitor-actions button')],max=[0,0,0],frames={};
    let bones=0,meshes=0;
    const initial=document.getElementById('visitor-panel');
    for(const b of clips){
      b.click();
      for(let j=0;j<8;j++){
        frame(.095);frame(.095);frame(.095);
        const r=bodyStatus();bones=r.bones;meshes=r.meshes;
        for(let i=0;i<3;i++)max[i]=Math.max(max[i],r.bounds[i]);
      }
      frames[initial.dataset.action]=b.getAttribute('aria-pressed');
    }
    return {frames,bones,meshes,max:max.map(q=>+q.toFixed(3))};
  });
  assert.ok(poses.meshes>0);assert.equal(poses.bones,row.bones);
  assert.deepEqual(Object.keys(poses.frames),row.actions);
  assert(Object.values(poses.frames).every(v=>v==='true'));
  assert(poses.max.every(q=>q>0&&q<1));
  await p.click('#visitor-turn');await p.evaluate(()=>{for(let i=0;i<13;i++)frame(.08)});
  await p.keyboard.press('Escape');assert(await p.isHidden('#visitor-panel'));
  assert(!p.url().includes('guest='));
  assert.equal(await p.evaluate(()=>bodyStatus()),null);
  assert(await p.isVisible('#meet-visitor'));
  await p.click('#meet-visitor');
  await p.waitForFunction(()=>document.querySelector('#visitor-panel').dataset.action);
  await p.click('#visitor-map');
  assert(await p.isHidden('#visitor-panel'));assert(await p.isVisible('#atlas'));
  assert.deepEqual(issues,[]);
  console.log('PASS',key,poses.bones,poses.max.join('/'),new URL(p.url()).search);
 }catch(e){
  console.error('FAIL',key,e.message.slice(0,350),issues.join(' ').slice(0,350));
  process.exitCode=1;
 }finally{await p.close()}
}
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
   const p=await browser.newPage();
   const src=await p.request.get(base+'poses/cast.js');
   const cast=JSON.parse((await src.text()).split('const cast=')[1].trim().slice(0,-1));
   await p.close();
   assert.equal(cast.length,32);
   const args=process.argv.slice(2);
   const rows=args.length?args.map(k=>cast.find(s=>s.key===k)):cast.filter(s=>s.key!=='moonowlet');
   for(const row of rows)await checkVisitor(browser,row);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
