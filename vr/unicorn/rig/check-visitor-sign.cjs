// Use two simulated eye poses and the same trigger and joint events as the XR player.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';

(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
   const p=await b.newPage({hasTouch:true,viewport:{width:820,height:530}});
   p.setDefaultTimeout(125000);
   const errors=[];
   p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
   p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,500));console.warn(m.text().slice(0,218))}});
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text())
       .replace('const xr=()=>r.xr.isPresenting;','const xr=()=>true;')
       .replace('r.setAnimationLoop(()=>{','board.visible=true;window.simulate=dt=>{')
       .replace('const dt=Math.min(.12,clock.getDelta());','')
       .replaceAll('r.render(scene,eye);','')
       .replace('});\nconst start=params.','};\nconst start=params.')
       +`
       {
       const stereo=r.xr.getCamera();
       stereo.cameras.push(new T.PerspectiveCamera(),new T.PerspectiveCamera());
       for(const [i,c] of stereo.cameras.entries()){
         c.position.set(.11+(2*i-1)*.031,.091,-.08);c.rotation.y=.21;
         c.updateMatrix();c.matrixWorld.makeTranslation(802,120,55);
       }
       window.readyGame=()=>!!(board.material.map&&!busy&&(pair||story));
       const step=dt=>{
         for(;dt>.09;dt-=.09)window.simulate(.09);
         window.simulate(dt);
         scene.updateMatrixWorld(true);
       };
       const input=(x,y,side,pinch,point)=>{
         const {c,h}=controllers[side];
         c.visible=h.visible=true;
         c.position.set(side?.241:-.241,-.17,-.154);
         const aim=point||board.localToWorld(V((x-.5)*.99,(.5-y)*.49,0));
         c.quaternion.setFromUnitVectors(V(0,0,-1),observer.worldToLocal(aim).sub(c.position).normalize());
         c.updateMatrix();c.updateWorldMatrix(true,false);aimControl(c);
         const hit=ray.intersectObject(board,false)[0];
         if(point?hit:!hit||Math.abs(hit.uv.x-x)+Math.abs(1-hit.uv.y-y)>.0001)throw Error('Ray missed');
         if(pinch){
           h.joints['index-finger-tip']=new T.Object3D();h.joints['thumb-tip']=new T.Object3D();
           h.dispatchEvent({type:'pinchstart'});pinches();
           h.dispatchEvent({type:'pinchend'});pinches();
         }else{
           c.dispatchEvent({type:'selectstart'});
           c.dispatchEvent({type:'selectend'});
         }
         h.visible=c.visible=false;
         step(.01);
       };
       window.openVisit=key=>{
         step(.16);updateBoard();step(.03);
         if(visitorHere()?.key!==key)throw Error('Wrong visitor '+visitorHere()?.key+' at '+key);
         if(story)input(.75,.106,1,true);
         else if(attraction)input(.5,.114,0,false);
         else input(.5,.13,0,true);
         if(!visiting.active)throw Error('No invitation for '+key);
       };
       window.tryMoves=key=>{
         const model=()=>scene.getObjectByName('Rose’s book');
         step(.07);
         const origin=model().position.clone();
         // The turntable stays in place until the visitor chooses Recenter.
         for(const c of stereo.cameras)c.position.x+=.22;
         step(.1);if(model().position.distanceTo(origin)>.0001)throw Error('Book followed the eyes');
         const names=visitorHere().actions,active=()=>$('#visitor-panel').dataset.action;
         for(const [i,name] of names.entries()){
           input((i+.5)/names.length,.625,i%2,i%2===1);
           if(active()!==name)throw Error('Missed '+name+' in '+key);
           step(.3);
         }
         input(.625,.86,0,false);step(.2);
         if(model().position.distanceTo(origin)<.18)throw Error('No new anchor');
         input(0,0,0,true,model().getWorldPosition(V()));
         if(active()!==names[1])throw Error('No next move by hand');
         input(.125,.86,1,true);step(.2);
         if(visiting.active||model()||visitorHere()?.key!==key)throw Error('Back missed');
         return [key,names.length,location.search];
       };
       }`;
     await route.fulfill({response,body});
   });
   for(const [key,query] of [
     ['gingham','place=meadow&spot=fair'],['sonnet','place=meadow&spot=lawn'],
     ['pippa','place=garden&garden=maze'],['picocrab','place=shore&spot=sails'],
     ['miette','place=grove&spot=library']
   ]){
     await p.goto(base+'?modules&'+query,{waitUntil:'domcontentloaded'});
     await p.waitForFunction(()=>window.readyGame?.());
     await p.evaluate(k=>window.openVisit(k),key);
     await p.waitForFunction(()=>!!document.querySelector('#visitor-panel').dataset.action);
     const result=await p.evaluate(k=>window.tryMoves(k),key);
     console.log('XR input',result);
   }
   assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
