// Exercise the shipped HTML and render loop in a clean browser profile.
// Use with node smoke.cjs and node rig/check-coach.cjs. This checks the
// controls and shortcuts, the rig test samples the uninterrupted motion.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const trails=[
  ['petals','Rose',['meadow','shore','hollow']],
  ['snow','Snowflake',['court','frost','grove']],
  ['stars','Star',['grotto','lagoon','sky']]
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'no-preference'});
   const errors=[];
   page.setDefaultTimeout(100000);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   const $=s=>page.locator(s),click=s=>$(s).click();
   const stage=k=>page.waitForFunction(k=>document.body.dataset.stage===k,k);
   const forward=async k=>{await click('#forward');await stage(k)};
   const skip=async k=>{await click('#skip');await stage(k)};
   const text=s=>$(s).innerText();
   async function fits(){
     const outside=await page.evaluate(()=>[...document.querySelectorAll('header a,header button,main button')]
       .filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.left<0||r.right>innerWidth+.1||r.top<0||r.bottom>innerHeight+.1)})
       .map(b=>b.id||b.innerText));
     assert.deepEqual(outside,[]);
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   await page.goto(base);await stage('welcome');await fits();
   assert.match(await text('#line'),/Princess Sprinkles/);
   await click('#audio');assert.equal(await $('#audio').getAttribute('aria-pressed'),'false');
   await click('#audio');assert.equal(await $('#audio').getAttribute('aria-pressed'),'true');
   await forward('entrance');await skip('coach');await fits();await click('#extra');
   await forward('board');await skip('seated');await forward('flight');
   await click('#pause');
   assert.equal(await text('#pause'),'Resume');
   const bar=()=>$('#progress div').getAttribute('style');
   const held=await bar();await click('#extra');await fits();
   assert.equal(await bar(),held);
   assert.equal(await text('#extra'),'Inside view');
   await click('#extra');await click('#pause');await skip('arrived');
   await forward('step');await skip('dock');
   await page.keyboard.down('w');await $('#return').waitFor();await page.keyboard.up('w');
   await click('#return');assert(!await $('#return').isVisible());
   await forward('walk');await skip('doors');
   await forward('enter');await skip('castle');
   await click('#extra');assert.match(await text('#line'),/bells answer/);
   await forward('stroll');await skip('garden');await click('#extra');
   assert.match(await text('#line'),/wish is on its way/);
   console.log('Invitation, flight, landing and palace passed');
   for(const [i,[id,gift,stops]] of trails.entries()){
     await click('#forward');await $('#atlas[open]').waitFor();
     await click('#paths button:nth-child('+(i+1)+')');
     for(const [n,place] of stops.entries()){
       await page.waitForURL(url=>url.searchParams.get('place')===place&&url.searchParams.get('trail')===id);
       await $('#trail:visible').waitFor();await fits();
       assert.match(await text('#count'),new RegExp((n+1)+' of 3','i'));
       if(place==='grove'){
         assert.equal(await text('#moment'),'Find Thistledown');
         await click('#activities');await click('#switch');
         assert.equal(await text('#moment'),'Family nuzzle');
       }
       await click('#moment');
       assert.equal(await text('#moment'),'Again');
       if(n===2)assert((await text('#hint')).toLowerCase().includes(gift.toLowerCase()));
       await click('#continue');
     }
     await stage('garden');console.log('Completed',id);
   }
   await page.reload();await stage('garden');await click('#map');
   for(const [i,[,gift]] of trails.entries()){
     assert((await text('#paths button:nth-child('+(i+1)+')')).includes(gift));
   }
   await click('[data-station="welcome"]');await stage('welcome');await skip('dock');
   await page.goto(base+'?friend=prism');await $('nav:visible').waitFor();
   assert.match(await text('#eat'),/peach/);assert(!await $('#trail').isVisible());
   await page.goto(base+'?trail=snow');await $('#trail:visible').waitFor();
   await click('#activities');await click('#leave');assert(!await $('#trail').isVisible());
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.goto(base+'?place=coach');await stage('coach');await forward('seated');
   assert.equal(await text('#extra'),'Play flight');
   await forward('arrived');await forward('dock');await forward('doors');await forward('castle');await forward('garden');
   assert.deepEqual(errors,[]);
   console.log('Saved gifts, direct links and reduced motion passed');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
