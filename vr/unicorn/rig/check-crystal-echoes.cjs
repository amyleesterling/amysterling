// Browser playback with a deterministic clock. Exercise touch, keyboard,
// pauses, a real reload and the in-game materials at phone and desktop size.
const {chromium}=require('playwright');
const {writeFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const save=process.env.VALE_CAPTURE;
(async()=>{
  const {rounds}=await import('../echo-score.js');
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
        window.state=()=>!busy&&attraction?.id==='echo'&&region?.activities.echo.readout;
        window.gems=()=>{
          const out=[];
          scene.traverseVisible(obj=>{
            if(!obj.name.endsWith(' chime'))return;
            const a=obj.getWorldPosition(V()).project(eye);
            const b=obj.localToWorld(V(1,0,0)).project(eye);
            out.push([obj.name,a.x,a.y,b.x-a.x]);
          });
          return out;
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
      await p.goto(new URL('?place=grotto&spot=echo',base).href);
      await p.waitForFunction(()=>window.state?.());
      await step(.27,true);
      await p.locator('#local-play').tap();
    };
    const check=async (w,h,panels=false)=>{
      await p.setViewportSize({width:w,height:h});
      await p.evaluate(()=>window.dispatchEvent(new Event('resize')));
      await step(.24);
      const bad=await p.evaluate(()=>[...document.querySelectorAll('#sight button,#play-stat,#local-hint,#play-tally')].filter(el=>{
        const {width,left,right,top,bottom}=el.getBoundingClientRect();
        return width&&(left<-.5||right>innerWidth+.5||top<-.5||bottom>innerHeight+.5||el.scrollWidth>el.clientWidth+2);
      }).map(el=>[el.id,el.innerText,el.getBoundingClientRect().width,el.scrollWidth]));
      assert.deepEqual(bad,[],w+'×'+h+' clipped controls '+JSON.stringify(bad));
      if(panels){
        const gems=await p.evaluate(()=>window.gems());
        assert.equal(gems.length,7);
        for(const [name,x,y,r] of gems)assert(Math.abs(x)+Math.abs(r)<1&&Math.abs(y)<.84,name+' cropped at '+[w,h,x,y,r]);
      }
    };
    const select=async i=>{await p.locator('#local-game [data-choice="'+i+'"]').tap();return step(.045)};
    const trials=[[320,571],[375,712],[511,331],[568,360],[690,376],[844,390],[880,630],[1024,768]];
    await load();
    await shot('welcome');
    for(const [level,[name,keys,notes]] of rounds.entries()){
      const start=await select(0);
      assert.equal(start.locked,true);
      assert.deepEqual(start.gems,keys);
      if(level===0){
        const demo=await step(.56);
        assert.equal(demo.cue,0);
        await p.keyboard.press('m');
        assert(await p.locator('#atlas').isVisible());
        assert.deepEqual(await step(4),demo,'opening map must pause the tune');
        await p.keyboard.press('Escape');
      }
      if(level===6){await step(.59);await shot('listen')}
      const ready=await step(9);
      assert(!ready.locked);
      if([0,1,3,6].includes(level)){
        for(const [w,h] of trials)await check(w,h,level===6);
        if(level===6){
          await check(390,844,true);await shot('phone');
          await check(1370,828,true);await shot('seven');
        }
      }
      for(const [j,n] of notes.entries()){
        const i=keys.indexOf(n);
        if(j%2===0)await select(i);
        else{await p.keyboard.press(String(i+1));await step(.05)}
      }
      const result=await p.evaluate(()=>state());
      assert(result.line.endsWith(' '+3*(level+1)+' gems'),result.line);
      assert.match(await p.locator('#local-hint').innerText(),/perfect echo/);
      console.log(name,result.line);
      if(level===1)await load();
      if(level===6)await shot('finish');
    }
    const best=await select(1);
    assert.deepEqual(best.rows,[['1.   7080 pts','7/7 songs','21 gems']]);
    await shot('rank');
    await load();
    await select(1);await select(1);await select(1);
    assert.match(await p.locator('#local-hint').innerText(),/Sand Palace/);
    await select(0);await step(4);
    await select(1);
    assert.match(await p.locator('#local-hint').innerText(),/Try Star/);
    await p.keyboard.press('h');
    await step(4);
    await select(0);await select(1);await select(2);
    assert((await step()).line.includes('22 gems'));
    assert.equal((await select(1)).rows.length,2);
    const fresh=await select(2);
    assert(fresh.line==='Round 1/7  ·  0 pts  ·  22 gems',fresh.line);
    await p.locator('#game-next').tap();
    assert.equal(await p.locator('#local-title').textContent(),'Moonveil Falls');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
