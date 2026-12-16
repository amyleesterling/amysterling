// Import the actual assets on a same-origin page. No render or test entry
// point in the shipped game. Serve the repository and run with Playwright.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await page.route('**/coach-check',route=>route.fulfill({contentType:'text/html',
     body:'<script type="importmap">{"imports":{"three":"../cretaceous/assets/three.module.js"}}</script>'}));
   await page.goto(new URL('coach-check',base).href);
   const results=await page.evaluate(async()=>{
     const T=await import('three');
     const {GLTFLoader}=await import('../cretaceous/assets/GLTFLoader.js');
     const {procession}=await import('./carriage.js');
     const {pegasus}=await import('./pegasus.js');
     const {sections,coachAt,guideAt,framing,travel,dockOrigin}=await import('./processional.js');
     const {palaceFloor,arches,gardenPortal}=await import('./palace.js');
     const {tours}=await import('./tours.js'),{places}=await import('./atlas.js');
     const check=(ok,reason)=>{if(!ok)throw new Error(reason)};
     const loader=new GLTFLoader(),v=new T.Vector3();
     const report={};
     const crew=await Promise.all(['dawn','dusk'].map(id=>pegasus(loader,id)));
     const scene=new T.Scene(),{coach,team,pose}=procession(scene,crew,true);
     const sets=team.map(({pony})=>{
       const wing=pony.root.getObjectByName('FlightPlumage');
       check(wing?.isSkinnedMesh,'no wing skin');
       const bones=wing.skeleton.bones.map(b=>b.name);
       const {position,skinIndex,skinWeight}=wing.geometry.attributes;
       const ids=[];
       for(const side of ['L','R']){
         for(const name of ['Shoulder','Elbow','Carpus','Finger'])check(bones.includes('Wing'+side+'_'+name),'incomplete wing chain');
         for(let j=0;j<=10;j++){
           const bone=bones.indexOf('Wing'+side+'_Primary'+j+'_Tip'),points=[];
           for(let n=0;n<position.count;n++){
             if(skinWeight.getX(n)===0&&skinIndex.getY(n)===bone)points.push(n);
           }
           check(points.length>0,'no skinned primary '+j);
           for(let k=0;k<9;k++)ids.push(points[Math.round((points.length-1)*k/8)]);
         }
       }
       return {wing,ids};
     });
     // Vary flap phase independently of travel. Stopping to look around in
     // the coach changes the absolute time at which the flight begins.
     let closest=Infinity,open=Infinity,poses=0;
     for(const approach of [true,false])for(let j=0;j<=32;j++){
       const distance=approach?17*j/32:193+26*j/32;
       let lo=0,hi=sections.flight.duration;
       for(let i=0;i<20;i++){
         const mid=(lo+hi)/2;
         if(coachAt('flight',mid).d<distance)lo=mid;else hi=mid;
       }
       const cart=coachAt('flight',hi);
       for(let k=0;k<24;k++){
         pose(3+(k+j/33)*Math.PI*2/4.28/24,cart);scene.updateMatrixWorld(true);
         let gap=0;
         for(const [i,{wing,ids}] of sets.entries()){
           let half=Infinity;
           for(const n of ids){
             wing.getVertexPosition(n,v).applyMatrix4(wing.matrixWorld);
             half=Math.min(half,v.x*team[i].side);
             check(v.y>=cart.y-.014,'wing tip below the road');
           }
           gap+=half;
         }
         closest=Math.min(closest,gap);
         if(cart.spread===1)open=Math.min(open,gap);
         poses++;
       }
     }
     check(closest>.16&&open>.56,'inner primaries overlap or are too close');
     report.poses=poses;report.gapsMetres=[closest,open].map(x=>+x.toFixed(3));
     const hinge=coach.getObjectByName('Royal door hinge');
     const stair=coach.getObjectByName('Retractable steps');
     const wheels=coach.children.filter(w=>w.name==='Wild rose wheel');
     check(wheels.length===4&&hinge&&stair,'incomplete coach');
     for(const phase of ['board','step','flight']){
       const duration=sections[phase].duration;
       for(let i=0;i<=60;i++){
         const t=duration*i/60,cart=coachAt(phase,t);
         pose(t,cart);scene.updateMatrixWorld(true);
         for(const wheel of wheels)check(Math.abs(wheel.scale.y*wheel.rotation.x+cart.distance)<1e-6,'wheel sliding');
         if(phase==='flight'){
           check(cart.ajar===0,'door opened in flight');
           if(cart.air>.01)check(stair.position.x<-.27&&stair.rotation.z>.48,'step extended in flight');
         }else{
           const {pos}=framing(phase,t,1.51,cart,false);
           const local=coach.worldToLocal(pos.clone());
           if(Math.abs(local.x-1.1)<.38){
             check(Math.abs(local.z)<.476&&cart.ajar>.72,'crossed a door jamb');
           }
           const q=hinge.worldToLocal(pos.clone());
           check(Math.abs(q.x)>.18||q.z>.19||q.z< -1.249||q.y>1.82,'passed through the moving door');
         }
       }
     }
     // Compare adjacent steps as well as the boundary between every
     // moving scene and the camera waiting at its destination.
     let fastest=0;
     const frame=(phase,t,ratio)=>framing(phase,t,ratio,coachAt(phase,t),false);
     for(const ratio of [.45,.69,1,1.52,2.37]){
       for(const [phase,{duration,next}] of Object.entries(sections)){
         if(!duration)continue;
         const n=Math.ceil(duration*60),dt=duration/n;
         let direction,last,previous=-1;
         for(let i=0;i<=n;i++){
           const t=i*dt,cart=coachAt(phase,t),{pos,aim}=framing(phase,t,ratio,cart,false);
           const d=aim.sub(pos).normalize();
           if(last){
             fastest=Math.max(fastest,d.angleTo(direction)*180/Math.PI/dt);
             check(last.distanceTo(pos)/dt<11,phase+' camera jumps');
           }
           if(['walk','enter','stroll'].includes(phase)){
             check(palaceFloor(pos.x,pos.z-dockOrigin.z,phase==='walk'?0:1)!==null,phase+' camera leaves the path');
           }
           check(cart.distance>=previous&&Number.isFinite(cart.y),phase+' carriage discontinuity');
           direction=d;last=pos;previous=cart.distance;
         }
         const atRest=frame(next,0,ratio);
         check(last.distanceTo(atRest.pos)<.001&&direction.angleTo(atRest.aim.sub(atRest.pos))<.005,phase+' end view');
         if(phase!=='flight'){
           const a=guideAt(phase,duration),b=guideAt(next,0);
           check(a.p.distanceTo(b.p)<.001&&Math.cos(a.heading-b.heading)>.999,'guide teleported at '+next);
         }
       }
     }
     report.maxDegreesPerSecond=+fastest.toFixed(1);
     check(fastest<78,'sharp camera turn');
     check(travel(-1,4,1,1)===0&&travel(4,4,1,1)===1,'travel endpoints');
     check(palaceFloor(0,-18,0)===null&&palaceFloor(0,-18,1)===0,'closed doors');
     check(palaceFloor(0,-51,1)===null,'fountain landing');
     const visited=new Set();
     for(const [i,{stops}] of tours.entries()){
       const [x,z]=arches[i];
       check(gardenPortal(x,z)===i&&palaceFloor(x,z,1)===0,'unreachable arch');
       for(const {place,friend} of stops){
         check(places[place].residents.includes(friend),'guide at wrong stop');
         check(!visited.has(place),'duplicate stop');visited.add(place);
       }
     }
     check(visited.size===Object.keys(places).length,'tour does not cover every habitat');
     return report;
   });
   assert.deepEqual(errors,[]);console.log('Royal carriage checks passed',results);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
