// Browser integration covers the real input handlers, stage changes, ride
// clock and pause/resume. Omit expensive draws for deterministic timing here.
// The ordinary rendering smoke tests and rig probes cover the geometry.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const mount={
 meadow:['raspberry'],court:['sprinkles'],grove:['briar'],hollow:['sakurabloom','honeybee'],
 frost:['solstice'],grotto:['vesper','prism'],shore:['sprout','cloudberry','nereid'],
 sky:['lark'],lagoon:['ondine']
};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 const errors=[];
 try{
   const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844}});
   p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
   p.setDefaultTimeout(75000);
   await p.route('**/meadow.js*',async r=>{
     const response=await r.fetch();
     const body=(await response.text())
       .replace('r.setAnimationLoop(()=>{','window.tick=dt=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replaceAll('r.render(scene,eye)','void 0')
       .replace('});\nconst start=params.',`};
         window.check=()=>({tour:!!tour,place,busy,walk,ride,now:tour?.elapsed,
           views:tour?.stops.map(({site,at})=>[site.id,at]),duration:tour?.duration,
           chosen:tour?.stopAt().site.id,held:tour?.held,attraction:attraction?.id,
           friend:pair&&current().id,pose:pair&&current().pivot.position.toArray(),
           heading:eye.rotation.toArray().slice(0,3),camera:eye.position.toArray()});
         window.travel=visit;
         const start=params.`);
     await r.fulfill({response,body});
   });
   const click=id=>p.locator('#'+id).click();
   const step=(n=0)=>p.evaluate(n=>{
     while(n>.08){window.tick(.08);n-=.08}
     window.tick(n);return window.check();
   },n);
   const checkSize=async()=>{
     const outside=await p.evaluate(()=>[...document.querySelectorAll('main button,header button')].filter(b=>{
       const q=b.getBoundingClientRect();
       return q.width&&(q.top<0||q.left<0||q.right>innerWidth+.51||q.bottom>innerHeight+.51||b.scrollWidth>b.clientWidth+1);
     }).map(b=>b.id));
     assert.deepEqual(outside,[]);
   };
   let count=0,points=0;
   await p.goto(base+'?place=meadow',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.check?.().place==='meadow');
   for(const [key,ids]of Object.entries(mount)){
     if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue;
     for(const id of ids){
       if((await step()).friend!==id)await p.evaluate(([key,id])=>window.travel(key,id),[key,id]);
       const entry=await step(.32);assert.equal(entry.friend,id);
       await click('ride');
       const d=await step(.21);
       assert(d.ride&&d.tour&&!d.held);
       assert(d.views.length>=4&&d.duration>60,key+' route');
       assert(!await p.locator('#trail').isVisible());
       assert(await p.locator('#hold').isVisible());
       if(!count){
         for(const [width,height]of [[320,568],[360,720],[390,844],[568,320],[830,393],[1120,750]]){
           await p.setViewportSize({width,height});await step(0);await checkSize();
         }
         await p.setViewportSize({width:390,height:844});
       }
       const before=await step(12.6);
       await click('hold');const frozen=await step(2.1);
       assert.deepEqual(before.pose,frozen.pose);assert.equal(frozen.now,before.now);assert(frozen.held);
       await click('hold');const later=await step(.6);assert(later.now>frozen.now);
       await click('area-map');const mapped=await step(4);
       assert.equal(mapped.now,later.now);
       await p.keyboard.press('Escape');assert.equal((await step()).now,later.now);
       await click('hold');
       const seen=new Set();
       for(const _ of d.views){
         await click('next-view');
         const view=await step(.41);assert(view.held&&view.pose.every(Number.isFinite));
         assert([...view.heading,...view.camera].every(Number.isFinite));
         assert(!seen.has(view.chosen),'duplicate view '+id+' '+view.chosen);
         seen.add(view.chosen);points++;
       }
       const site=(await step()).chosen;await click('alight');
       const landed=await step(.1);
       assert(!landed.ride&&!landed.tour);
       assert.equal(new URL(await p.url()).searchParams.get('spot'),site);
       assert(!await p.locator('#outride').isVisible());
       await p.keyboard.press('m');
       await p.locator('#garden-links button').first().click();
       await step(.33);await click('ride');await step(.1);
       await p.evaluate(()=>{for(let i=0;i<10&&window.check().tour&&window.check().duration-window.check().now>5;i++){
         document.querySelector('#next-view').click();
         const s=window.check();if(s.now===s.views.at(-1)[1])break;
       }});
       const remaining=await step(0);
       const home=await step(remaining.duration-remaining.now+.64);
       assert(!home.tour&&!home.ride&&!home.walk,key+' return');
       count++;
     }
     console.log('Ride controls',key,ids.join(', '));
   }
   await p.emulateMedia({reducedMotion:'reduce'});
   await p.goto(base+'?place=court&trail=snow&spot=dragon',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.check?.().place==='court');
   assert.equal((await step(.1)).attraction,'dragon');
   assert.equal(new URL(p.url()).searchParams.get('trail'),'snow');
   await click('go-back');
   await step(.1);await click('activities');await click('ride');
   const still=await step(3);assert(still.held&&still.now===still.views[0][1]);
   await p.keyboard.press('ArrowRight');assert.equal((await step(1)).now,still.views[1][1]);
   await click('ride');assert(!(await step()).tour);
   assert(await p.locator('#moment').isVisible());
   assert.deepEqual(errors,[]);console.log({count,points,reduced:true});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
