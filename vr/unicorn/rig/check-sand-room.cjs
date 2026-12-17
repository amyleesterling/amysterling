// Browser playback with a deterministic clock. Exercise touch, keyboard,
// pauses, a real reload and the in-game materials at phone and desktop size.
const {chromium}=require('playwright');
const {writeFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const save=process.env.VALE_CAPTURE;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:1220,height:768},hasTouch:true});
    p.setDefaultTimeout(90000);
    const errors=[];
    p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await p.route('**/meadow.js*',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('r.setAnimationLoop(()=>{','window.frame=(dt,draw=false)=>{')
        .replace('const dt=Math.min(.12,clock.getDelta());','')
        .replaceAll('r.render(scene,eye)','if(draw)r.render(scene,eye)')
        .replace('});\nconst start=params.',`};
        window.state=()=>!busy&&attraction?.id==='sails'&&(region?.activities.sails.readout||true);
        window.target=pt=>{
          scene.updateMatrixWorld(true);
          const v=scene.getObjectByName('sails play area').localToWorld(V(...pt)).project(eye);
          const x=innerWidth*(1+v.x)/2,y=innerHeight*(1-v.y)/2;
          return [x,y,document.elementFromPoint(x,y)?.tagName];
        };
        window.readSign=()=>{
          sign(board,games.sign());
          return board.material.map.image.toDataURL();
        };
        const start=params.`);
      await route.fulfill({response,body});
    });
    const step=async (seconds=.12,screen=false)=>p.evaluate(([s,render])=>{
      while(s>.06){window.frame(.06);s-=.06}
      window.frame(s,render);return window.state();
    },[seconds,screen]);
    const shot=async name=>{
      if(!save)return;
      await step(.05,true);
      await p.screenshot({path:save+'-'+name+'.jpg',quality:93});
      const card=await p.evaluate(()=>readSign());
      writeFileSync(save+'-'+name+'.png',Buffer.from(card.split(',')[1],'base64'));
    };
    const load=async()=>{
      await p.goto(new URL('?place=shore&spot=sails',base).href);
      await p.waitForFunction(()=>window.state?.());
      await step(.27,true);
      await p.locator('#local-play').tap();
    };
    const check=async (w,h)=>{
      await p.setViewportSize({width:w,height:h});
      await p.evaluate(()=>window.dispatchEvent(new Event('resize')));
      await step(.24);
      const bad=await p.evaluate(()=>[...document.querySelectorAll('#sight button,#play-stat,#local-hint,#play-tally')].filter(el=>{
        const {width,left,right,top,bottom}=el.getBoundingClientRect();
        return width&&(left<-.5||right>innerWidth+.5||top<-.5||bottom>innerHeight+.5||el.scrollWidth>el.clientWidth+2);
      }).map(el=>[el.id,el.innerText,el.getBoundingClientRect().width,el.scrollWidth]));
      assert.deepEqual(bad,[],w+'×'+h+' clipped controls '+JSON.stringify(bad));
    };
    const select=async i=>{await p.locator('#local-game [data-choice="'+i+'"]').tap();return step(.045)};
    const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vale.sand-palace.1')));
    const press=async (id,dt=.093)=>{
      await p.locator('#play-tray [data-treasure="'+id+'"]').tap();
      return step(dt);
    };
    const tab=async (direction=1)=>{
      const arrows=p.locator('#play-tray button.turn:visible');
      await arrows.nth(direction>0?1:0).tap();
      return step();
    };
    const tap=async pt=>{
      const [x,y,hit]=await p.evaluate(a=>target(a),pt);
      assert.equal(hit,'CANVAS','UI over '+pt+' at '+[x,y,hit]);
      await p.touchscreen.tap(x,y);
      return step(.124);
    };
    const info=async()=>p.locator('#local-hint').innerText();
    const sizes=[[320,570],[375,712],[511,331],[568,360],[690,376],[844,390],[880,630],[1220,768]];
    await load();
    assert.equal(await read(),null);
    for(const [i,n] of [0,1,1].entries()){
      await select(n);await step(1.03);
      assert.equal((await read()).stage,i+1);
    }
    await shot('tray');
    for(const [w,h] of sizes)await check(w,h);
    await step(1.71);
    assert.equal((await read()).pieces.length,6);
    const state=await tab(-1);
    assert.equal(state.tray.items.length,7);assert(state.tray.items.every(t=>t.locked));
    await press(20);assert.match(await info(),/Singing Stones/);
    assert.equal((await tap([1.013,1.704,.23])).tray.stamp,-1);
    assert.equal((await read()).pieces.length,6);
    await shot('locked');
    await p.keyboard.press('BracketRight');
    assert.equal((await step()).tray.stamp,0);
    assert.equal((await tab()).tray.stamp,5);
    await press(6);
    await tap([1.013,1.704,.23]);
    assert.equal((await read()).pieces[6]?.id,6,await info());
    assert((await tap((await read()).pieces[6].p)).editing);
    const initial=(await read()).pieces[6];
    await select(0);await select(2);
    assert.equal((await read()).pieces[6].size,initial.size+1);
    assert.equal((await read()).pieces[6].spin,1);
    await shot('turn');
    for(const [w,h] of sizes)await check(w,h);
    await step(1.74);
    await tap([-1.013,1.761,.133]);
    const after=(await read()).pieces[6];
    assert(after.p[0]<-.71);
    await tap(after.p);
    await select(3);
    assert.equal((await read()).pieces.length,6);
    await select(1);
    assert.deepEqual((await read()).pieces[6],after);
    await tab();await press(13);await tap([1.013,1.674,.212]);
    assert.equal((await read()).pieces[7]?.id,13,await info());
    await p.evaluate(()=>localStorage.setItem('vale.echoes.1',JSON.stringify({
      bank:21,run:{id:1,cleared:7,points:7080,gems:21,perfect:7},top:[]
    })));
    const before=await read();
    await load();await step(1.5);
    assert.deepEqual(await read(),before);
    const reward=await tab();assert(reward.tray.items.every(t=>!t.locked));
    await press(20);
    await tap([0,2.322,.006]);
    assert.equal((await read()).pieces[8]?.id,20,await info());
    for(const [w,h] of sizes)await check(w,h);
    await step(.98);await shot('gems');
    await check(390,844);await step(1.62);await shot('phone');
    await check(1220,768);await step(1.6);
    await tap([0,.912,.587]);
    assert.equal((await read()).stage,4);
    await step(3.38);await shot('queenie');
    await select(1);await step(.474);await shot('splash');
    const complete=await read();
    await load();await step(2);
    assert.deepEqual(await read(),complete);
    await select(2);await step(1);
    assert.equal((await read()).pieces.length,9);
    await select(2);await select(0);
    assert.equal((await read()).pieces.length,9);
    await select(2);await select(1);
    assert.equal((await read()).pieces.length,0);
    assert.equal((await read()).stage,0);
    await p.locator('#game-next').tap();await step(.45);
    assert.match(p.url(),/spot=oasis/);
    assert.deepEqual(errors,[]);
    console.log('24 viewport checks, touch placements, move, spin, enlarge, delete, undo, gem trophies, two reloads, Queenie and onward travel passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
