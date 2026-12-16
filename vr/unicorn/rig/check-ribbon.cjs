// Layout-only pass through the actual page, with no models or graphics
// required. Exercise pointer capture and keyboard folding while resizing.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
   const p=await b.newPage({hasTouch:true,viewport:{width:1000,height:631}});
   await p.route(base,async route=>{
     const response=await route.fetch();
     await route.fulfill({response,body:(await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')});
   });
   await p.goto(base);
   await p.evaluate(async()=>{
     const {storyRibbon}=await import('./story-ribbon.js');
     const $=id=>document.getElementById(id);
     const card=$('storybook'),bow=$('story-bow');
     document.body.dataset.mode='journey';
     card.hidden=false;card.parentNode.hidden=false;
     card.parentNode.querySelector('p').hidden=true;
     storyRibbon(card,bow);
     window.state=async(mode)=>{
       const [stage,text,primary,other,skip,pause]=mode;
       document.body.dataset.stage=stage;
       $('line').textContent=text;
       $('speaker').hidden=!text||!!pause;
       $('progress').hidden=!pause;
       for(const [id,word] of Object.entries({extra:other,skip,pause,forward:primary})){
         const el=$(id);el.hidden=!word;
         (el.querySelector('span')||el).textContent=word||'';
       }
       await document.fonts.ready;
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
       const box=card.getBoundingClientRect();
       const issues=[];
       for(const el of [card,...card.querySelectorAll('button, #line')]){
         const q=el.getBoundingClientRect();
         if(!q.width)continue;
         if(q.top<-.01||q.bottom>innerHeight+.1||q.left<-.1||q.right>innerWidth+.1)issues.push([el.id,'clipped',q.toJSON()]);
       }
       const r=bow.getBoundingClientRect();
       if(!card.classList.contains('tucked')&&text){
         const range=document.createRange();range.selectNodeContents($('line'));
         for(const line of range.getClientRects()){
           if(r.bottom-6>line.top&&r.left+8<line.right)issues.push(['bow',line.toJSON(),r.toJSON()]);
         }
       }
       return {issues,width:box.width,height:box.height};
     };
   });
   const array=[
     ['welcome','I’m Princess Maribel. Will you come to my kingdom?','Call the carriage','','Go to castle'],
     ['coach','The step is down. Your seat is under the crown.','Climb aboard','Pet Maribel','Go to castle'],
     ['board','','','','Skip ahead','Pause'],
     ['seated','Through the rainbow and up to the castle!','Take off','','Go to castle'],
     ['flight','Up we go, over the lake!','','Outside view','Skip flight','Pause'],
     ['garden','Each arch leads to new friends. Which way shall we go?','Choose a trail','Make a wish','Garden map'],
     ['garden','Let’s wait until the little ones tuck their heads under their wings.','Play lullaby','To the fountain','Garden map'],
     ['garden','','Call the butterflies','Next stop','Garden map']
   ];
   for(const [width,height] of [[320,600],[345,697],[390,844],[650,345],[740,375],[840,547],[882,570],[1000,610],[1024,780],[1300,860],[1920,1080]]){
     await p.setViewportSize({width,height});
     for(const mode of array){
       const result=await p.evaluate(mode=>window.state(mode),mode);
       assert.deepEqual(result.issues,[],width+' '+mode[0]+' '+JSON.stringify(result.issues));
     }
   }
   const bow=p.locator('#story-bow'),b0=await bow.boundingBox();
   await p.mouse.move(b0.x+b0.width/2,b0.y+b0.height/2);
   await p.mouse.down();await p.mouse.move(180,128,{steps:8});await p.mouse.up();
   assert((await bow.boundingBox()).y<188);
   await bow.tap();assert.equal(await p.locator('#forward').isVisible(),false);
   await bow.tap();assert(await p.locator('#forward').isVisible());
   for(const mode of array){
     await p.setViewportSize({width:390,height:810});
     const state=await p.evaluate(mode=>window.state(mode),mode);
     assert.deepEqual(state.issues,[],'dragged '+JSON.stringify(state.issues));
   }
   await bow.press('Home');assert((await bow.boundingBox()).y>443);
   await bow.press('Enter');assert.equal(await bow.getAttribute('aria-expanded'),'false');
   await bow.press('Space');assert.equal(await bow.getAttribute('aria-expanded'),'true');
   console.log('The bow works by touch, pointer and keys. Checked '+array.length*11+' caption/viewport pairs.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
