// Ray-cast through the actual sign, trigger and pinch listeners. No XR
// runtime is consulted. Supply a local tracked pose and skip GPU draws.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
   const p=await b.newPage({hasTouch:true,viewport:{width:780,height:440}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text())
       .replace('const xr=()=>r.xr.isPresenting;','const xr=()=>true;')
       .replace('r.setAnimationLoop(()=>{','observer.add(r.xr.getCamera());board.visible=true;void (()=>{')
       +`
       window.signState=()=>({mode:story?.phase||place,trail:trail?.id,page:bookPage?tab:'',busy,
         paused:storyPanel?.paused,reading:sound.reading,night:dark,friend:pair&&current().id,
         site:storyPanel?.site,landmark:attraction?.id,ready:!!board.material.map,done:encountered});
       window.pointSign=([x,y,pinch])=>{
         if(story)story.frame(.01);
         scene.updateMatrixWorld(true);
         const c=controllers[0].c;
         c.position.set(.17,-.22,-.13);
         const aim=board.localToWorld(V((x-.5)*.99,(.5-y)*.49,0));
         c.quaternion.setFromUnitVectors(V(0,0,-1),observer.worldToLocal(aim).sub(c.position).normalize());
         c.updateMatrix();c.updateMatrixWorld(true);
         aimControl(c);
         const uv=ray.intersectObject(board)[0]?.uv;
         if(!uv||Math.abs(uv.x-x)+Math.abs(1-uv.y-y)>.0001)throw Error('Ray missed sign control');
         if(pinch)hands[0].dispatchEvent({type:'pinchstart'});
         else c.dispatchEvent({type:'selectstart'});
       };
       `;
     await route.fulfill({response,body});
   });
   const here=async expected=>{
     await p.waitForFunction(state=>{
       const v=window.signState?.();
       return v?.ready&&!v.busy&&Object.entries(state).every(([k,x])=>v[k]===x);
     },expected,{timeout:15000}).catch(async e=>{
       throw Error('Expected '+JSON.stringify(expected)+' got '+JSON.stringify(await p.evaluate(()=>window.signState?.()))+' '+e.message);
     });
   };
   async function point(x,y,expect,pinch=false){
     await p.evaluate(arg=>window.pointSign(arg),[x,y,pinch]);
     await here(expect);
   }
   await p.goto(base);await here({mode:'welcome'});
   await point(.14,.85,{reading:true},true);
   await point(.5,.56,{mode:'entrance'});
   await point(.5,.56,{paused:true},true);
   await point(.5,.56,{paused:false});
   await point(.5,.86,{mode:'coach'});
   await point(.5,.58,{mode:'seated'});
   await point(.5,.58,{mode:'flight'},true);
   await point(.55,.56,{paused:true});
   await point(.5,.87,{mode:'arrived',paused:false});
   for(const mode of ['dock','doors','castle','garden'])await point(.55,.56,{mode});
   await point(.5,.87,{page:'Garden'},true);
   await point(.5,.27,{page:'',mode:'garden',site:2});
   await point(.12,.87,{page:'',mode:'garden',site:3});
   await point(.5,.87,{page:'Garden'});
   await point(.83,.095,{page:'',mode:'garden',site:0});
   await point(.54,.58,{page:'Guides'},true);
   await point(.76,.09,{reading:false,page:'Guides'});
   await point(.3,.89,{page:'Places'});
   await point(.54,.64,{mode:'lagoon',page:''});
   await point(.78,.85,{night:true},true);
   await point(.74,.12,{page:'Guides'});
   await point(.28,.89,{page:'Places'});
   await point(.79,.1,{page:'Map'});
   await point(.53,.29,{page:'',landmark:'hall'});
   await point(.21,.57,{landmark:'hall'},true);
   await point(.76,.57,{landmark:'crown'});
   await point(.48,.89,{page:''});
   await point(.74,.12,{page:'Guides'});
   await point(.43,.46,{mode:'court',trail:'snow',page:''});
   await point(.14,.9,{page:'Guides'});
   await point(.43,.46,{mode:'court',page:''});
   await point(.2,.32,{done:true},true);
   await point(.76,.34,{mode:'frost'});
   await point(.13,.7,{friend:'pip'});
   await point(.87,.7,{page:'',mode:'frost'});
   await point(.72,.12,{page:'Guides'});
   await point(.5,.9,{page:'Castle'});
   await point(.2,.65,{mode:'castle',page:''});
   await point(.83,.85,{page:'Guides'});
   await point(.9,.89,{mode:'castle',page:''},true);
   assert.deepEqual(errors,[]);
   console.log('Sign ray, controller and pinch event checks passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
