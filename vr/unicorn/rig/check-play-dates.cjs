// Test against real character rigs and controls. Only the frame scheduler
// changes, to let songbirds land and hungry friends come up for air.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const visits={
 lagoon:[
  ['pass','Seahorse nursery',[[0,.38],[0,6.33],[1,.28],[1,6.34],[2,.35],[2,5.92],[1,3.07]],'cuddle'],
  ['crown','Pearl maker',[[1,.73],[2,.9],[2,.83],[1,.88],[0,.52],[1,.4],[0,.53],[2,.64],[0,2.25]],'necklace'],
  ['grotto','Jellyfish trio',[[2,.25],[0,.23],[1,.25],[1,.26],[0,.29],[1,.36],[2,.28],[0,.37],[1,1.78]],'deeper']
 ],
 meadow:[
  ['village','Bake a tart',[[1,.77],[1,.87],[1,.77],[0,.41],[1,.44],[0,.39],[1,.42],[2,2.82],[1,.4],[0,1.082]],'Crumpet takes'],
  ['swans','Lily picnic',[[2,4.45],[1,4.47],[2,4.5],[0,4.44],[1,3.54],[1,.691]],'wave'],
  ['sheep','Knit a scarf',[[2,.38],[1,.44],[0,.32],[2,.57],[2,.43],[1,.52],[0,.49],[0,3.13]],'cozy']
 ],
 sky:[
  ['springs','Puff’s bath',[[0,1.05],[1,2.62],[2,1.88],[2,.57]],'crown'],
  ['carousel','Balloon maker',[[2,.62],[0,.74],[1,.84],[0,1.36]],'Up and away'],
  ['kites','Fly a koi',[[0,4.96],[2,4.93],[1,5.07],[0,.58]],'little kite dances']
 ],
 grotto:[
  ['falls','Moon ballet',[[2,.12],[1,.18],[0,9.5],[1,.44]],'bow'],
  ['grove','Silk moths',[[0,.1],[1,2.25],[1,.1],[2,2.25],[2,.1],[0,2.12],[1,1.95]],''],
  ['echo','Crystal echoes',[[0,4],[0,.37],[1,.21],[2,.58]],'perfect echo']
 ],
 frost:[
  ['birches','Find Pipkin',[[1,4],[0,4],[2,4],[1,.91]],'Pipkin jumps'],
  ['fort','Snow choir',[[0,.09],[1,.14],[2,8.55],[1,1.51]],'harmony'],
  ['seals','Seal supper',[[1,2.02],[0,2.05],[2,2.03],[1,.5]],'bounces']
 ]
};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await b.newPage({viewport:{width:998,height:637},hasTouch:true});
  p.setDefaultTimeout(180000);
  const errors=[];
  p.on('pageerror',e=>{console.warn(e.message);errors.push(e.message)});
  p.on('console',m=>{if(m.type()==='error'){console.warn(m.text().slice(0,174));errors.push(m.text().slice(0,260))}});
  await p.route('**/meadow.js*',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('r.setAnimationLoop(()=>{','window.frame=(dt,draw=true)=>{')
     .replace('const dt=Math.min(.12,clock.getDelta());','')
     .replaceAll('r.render(scene,eye)','if(draw)r.render(scene,eye)')
     .replace('});\nconst start=params.',`};
       window.ready=()=>!busy&&region&&!!attraction;
       window.date=()=>({place,spot:attraction?.id,game:games.title,open:games.active});
       const start=params.`);
    await route.fulfill({response,body});
  });
  const capture=process.env.VALE_CAPTURE;
  const snap=async(name,dt=.1)=>{
    await p.evaluate(([t,draw])=>{for(;t>.09;t-=.09)frame(.09,false);frame(t,draw)},[dt,!!capture&&!!name]);
    if(name&&capture)await p.screenshot({path:capture+'-'+name+'.jpg',quality:93});
  };
  const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await snap(null)};
  const inside=async()=>{
    const off=await p.evaluate(()=>[...document.querySelectorAll('#sight button, #local-hint')].filter(b=>{
      const {width,left,right,top,bottom}=b.getBoundingClientRect();
      return width&&(top<-.5||left<-.5||right>innerWidth+.5||bottom>innerHeight+.5||b.scrollWidth>b.clientWidth+2);
    }).map(b=>b.id||b.innerText));
    assert.deepEqual(off,[]);
  };
  const click=s=>p.locator(s).click();
  for(const place of (process.env.VALE_PLACES||Object.keys(visits).join(' ')).split(' ')){
   const cases=visits[place];
   await p.goto(new URL('?place='+place+'&spot='+cases[0][0],base).href);
   await p.waitForFunction(()=>window.ready?.());
   for(const [ix,[spot,title,actions,end]] of cases.entries()){
    if(ix){
      await click('#local-chart');
      const link='#garden-links [data-landmark='+spot+']';
      assert.equal(await p.locator(link).getAttribute('data-play'),title);
      await click(link);
    }
    await snap(ix?null:place+'-invite');
    assert.equal(await p.locator('#local-play').textContent(),title);
    await inside();await click('#local-play');
    assert.equal((await p.evaluate(()=>window.date())).open,true);
    await snap(spot);await inside();
    for(const [i,[choice,delay]] of actions.entries()){
      const button=p.locator('#local-game [data-choice="'+choice+'"]');
      const byTouch=i%3===2;
      const send=async()=>{
        if(i%3===0)await p.keyboard.press(String(choice+1));
        else if(byTouch)await button.tap();else await button.click();
        await snap(null,.01);
      };
      await send();
      for(let k=0;k<10&&/is diving/.test(await p.locator('#local-hint').innerText());k++){
        await snap(null,.45);await send();
      }
      await snap(null,delay);
    }
    const last=await p.locator('#local-hint').innerText();
    if(end)assert(last.includes(end),place+' '+spot+' ended with '+last);
    await snap(spot+'-play');await inside();
    await resize(390,844);await inside();await snap(spot+'-phone');
    for(const v of [[320,571],[536,362],[640,360],[820,389]]){await resize(...v);await inside()}
    await resize(998,637);
    await click('#sight-bow');assert(await p.locator('#local-game').isHidden());
    await click('#sight-bow');assert(await p.locator('#local-game').isVisible());
    await p.keyboard.press('Escape');assert(await p.locator('#local-play').isVisible());
    assert.equal((await p.evaluate(()=>window.date())).spot,spot);
    console.log(place,spot,title,'passed');
   }
   await click('#go-back');assert(await p.locator('#sight').isHidden());
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
