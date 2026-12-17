// Replay the same games as phone and desktop through the actual XR sign
// geometry and the listeners used by both controllers and tracked hands.
// Supply two local eye positions. No physical device or live XR session.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
const visits=require('./play-route.cjs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
   const {rounds}=await import('../echo-score.js');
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
       window.readyGame=()=>region&&attraction&&board.material.map&&!busy;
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
       window.playSign=(args)=>{
         const [stop,title,actions,pass,concert]=args;
         if(attraction.id!==stop)jumpToLandmark(region.sites.find(s=>s.id===stop));
         step(.12);
         if(games.active||games.title!==title)throw Error(stop+' has '+games.title);
         const line=()=>$('#local-hint').textContent;
         input(.16,.609,pass%2,pass%4>1);
         if(!games.active)throw Error('could not begin '+title);
         const notes=[line()];
         step(.097);
         for(const [j,[id,dt]] of actions.entries()){
           if(place==='shore'&&stop==='sails'&&j===3){
             const game=region.activities.sails;
             const area=scene.getObjectByName('sails play area');
             input(6.5/7,.391,1,true);
             if(game.readout.tray.stamp!==5)throw Error('Next tray missed');
             input(2.5/7,.391,0,false);
             if(game.readout.tray.stamp!==6)throw Error('Clownfish missed');
             input(0,0,0,true,area.localToWorld(V(1.015,1.719,.299)));
             const slot=JSON.parse(localStorage.getItem('vale.sand-palace.1')).pieces[6];
             if(slot?.id!==6)throw Error('Placement missed '+line());
             input(0,0,1,false,area.localToWorld(V(...slot.p)));
             if(!game.readout.editing)throw Error('Editing missed '+line());
             input(5/6,.505,0,false);
             if(!game.readout.line.includes('15°'))throw Error('Spin missed');
             input(.75,.691,0,true);
             if(game.readout.editing)throw Error('Done missed');
           }
           const list=region.activities[stop].choices;
           const origin=(id+.5)/list.length;
           const press=()=>input(origin,.609,(j+pass)%2,(j+pass)%4>1);
           press();
           for(let k=0;k<10&&/is diving/.test(line());k++){step(.45);press()}
           notes.push(line());step(dt);
         }
         const last=line();
         if(!games.active)throw Error(title+' closed early');
         if(place==='grotto'&&stop==='echo'){
           for(const [i,[name,keys,tune]] of concert.entries()){
             if(i===0)continue;
             input(.161,.609,0,true);
             step(8.9);
             if(!line().startsWith('Your turn'))throw Error(name+' missed its cue');
             const cols=keys.length<=4?keys.length:Math.ceil(keys.length/2);
             for(const [k,pitch] of tune.entries()){
               const slot=keys.indexOf(pitch),second=slot>=cols;
               const colCount=second?keys.length-cols:cols;
               const x=((slot%cols)+.5)/colCount,y=keys.length<=4?.609:second?.687:.503;
               input(x,y,k%2,(i+k)%4<2);
               step(.244);
             }
             if(!line().includes('perfect echo'))throw Error(name+' '+line());
           }
           input(.5,.609,1,true);
           const best=region.activities.echo.readout.rows;
           if(best[0][0]!=='1.   7080 pts'||best[0][2]!=='21 gems')throw Error(JSON.stringify(best));
         }
         // Play a second round using the joint stream through gestures().
         // A held menu and one lost hand must never teach a new pose.
         if(place==='lagoon'&&stop==='mantas'){
           input(.83,.609,1,false);
           const activity=region.activities.mantas;
           const lift=(slot,x,y,fist=false)=>{
             const {c,h}=controllers[slot];c.visible=false;h.visible=true;
             for(const part of ['wrist',...['index-finger','middle-finger','ring-finger','pinky-finger'].flatMap(f=>[f+'-tip',f+'-phalanx-proximal'])]){
               const joint=h.joints[part]??=new T.Object3D();
               joint.visible=true;
               joint.position.set(x,y,-.33-(part==='wrist'?0:part.endsWith('proximal')?.083:fist?.045:.164));
             }
           };
           lift(0,.43,-.4);lift(1,-.28,.01);
           const {c,h}=controllers[1];
           c.visible=true;c.position.set(-.23,.01,-.43);
           const signPoint=board.localToWorld(V(0,-.04,0));
           c.quaternion.setFromUnitVectors(V(0,0,-1),observer.worldToLocal(signPoint).sub(c.position).normalize());
           c.updateMatrix();c.updateWorldMatrix(true,false);
           step(.11);
           lift(1,-.28,.01,true);step(.43);
           if(easel.grab?.mode!=='fist')throw Error('Missing grip during lesson');
           lift(1,-.36,.02,true);step(.3);lift(1,-.28,.01);step(.04);
           if(easel.grab)throw Error('Sign stuck after release');
           h.joints.wrist.visible=false;step(.7);
           if(activity.prompt.includes('Try'))throw Error('Unwanted lesson during drag');
           lift(1,-.28,.01);step(.7);
           if(!activity.prompt.includes('together'))throw Error('Open left hand missed: '+activity.prompt);
           lift(0,.43,.01);step(.7);
           if(!activity.prompt.includes('right'))throw Error('Both hands missed: '+activity.prompt);
           lift(1,-.28,-.42);step(.7);
           if(activity.choices[0]!=='Twirl')throw Error('Open right hand missed');
           for(const q of controllers)q.h.visible=false;
           easel.reset();step(.2);
         }
         if(place==='shore'&&stop==='sails'){
           input(.84,.858,1-pass%2,true);
           if(attraction?.id!=='oasis')throw Error('Next stop should lead to the rainbow');
         }else input(.23,.858,1-pass%2,true);
         if(games.active)throw Error(title+' did not close');
         return {last,notes};
       };
       }
       `;
     await route.fulfill({response,body});
   });
   const selected=(process.env.VALE_PLACES||Object.keys(visits).join(' ')).split(' ');
   let tests=0,presses=0;
   for(const place of selected){
     const cases=visits[place];
     await p.goto(new URL('?place='+place+'&spot='+cases[0][0],base).href);
     await p.waitForFunction(()=>window.readyGame?.()||document.getElementById('reload')?.offsetWidth>0);
     assert.deepEqual(errors,[]);
     for(const [spot,title,actions,end] of cases){
       const result=await p.evaluate(input=>window.playSign(input),[spot,title,actions,tests%4,rounds]);
       if(end)assert(result.last.includes(end),place+' '+spot+': '+JSON.stringify(result));
       tests++;presses+=2+actions.length;
       if(spot==='sails')presses+=6;
       if(spot==='echo')presses+=1+rounds.slice(1).reduce((n,row)=>n+1+row[2].length,0);
       console.log(place,spot,title,'passed');
     }
   }
   assert.deepEqual(errors,[]);
   console.log(tests,'activities and',presses,'sign actions passed on simulated hands and controllers');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
