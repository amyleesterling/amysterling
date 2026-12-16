// Serve the site root. This isolated Playwright context does not write
// friendships to the user's browser. Optional VALE_URL and CHROMIUM.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await browser.newPage();
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await page.route('**/rig-check',route=>route.fulfill({contentType:'text/html',
     body:'<script type="importmap">{"imports":{"three":"../cretaceous/assets/three.module.js"}}</script>'}));
   await page.goto(new URL('rig-check',base).href);
   const results=await page.evaluate(async()=>{
     const T=await import('three');
     const {GLTFLoader}=await import('../cretaceous/assets/GLTFLoader.js');
     const {herd}=await import('./herd.js');
     const {ondine}=await import('./ondine.js');
     const {raspberry}=await import('./raspberry.js');
     const {places}=await import('./atlas.js');
     const {loadRange}=await import('./ranges.js');
     const {visitors}=await import('./visitors.js');
     const {prairie}=await import('./cloudberry-plan.js');
     const {floor:court}=await import('./court-plan.js');
     const {floor:fjord}=await import('./frost-plan.js');
     const {islesFloor}=await import('./ribbon-layout.js');
     const {coastFloor}=await import('./coast-plan.js');
     const {sightings,lawn}=await import('./trails.js');
     const loader=new GLTFLoader(),sound={sing(){},quack(){}};
     const eye=new T.Vector3(0,1.5,2),p=new T.Vector3();
     const renderer=new T.WebGLRenderer(),camera=new T.PerspectiveCamera(57,1,.01,40);
     camera.position.copy(eye);camera.lookAt(0,1,-5);
     renderer.setSize(220,220);
     const report={};
     function check(value,reason){if(!value)throw Error(reason)}
     // Compare each projected head surface along the approach axis.
     // This finds a touch even for the pair that meet at the forelock.
     function separation([a,b]){
       const c=Math.cos(a.yaw),s=Math.sin(a.yaw),depth=new Map();
       let closest=Infinity;
       for(const f of [a,b]){
         const m=f.pony.meshes[0],pos=m.geometry.attributes.position;
         for(let i=0;i<pos.count;i++){
           if(pos.getY(i)<.51||pos.getZ(i)<.15)continue;
           m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld);
           const cell=1024*Math.round((p.x*c-p.z*s)*62)+Math.round(p.y*62);
           const z=p.x*s+p.z*c;
           if(f===a)depth.set(cell,Math.max(z,depth.get(cell)??-Infinity));
           else if(depth.has(cell))closest=Math.min(closest,z-depth.get(cell));
         }
       }
       return closest;
     }
     for(const [key,{residents:ids}] of Object.entries(places)){
       const scene=new T.Scene(),models=await Promise.all(ids.map(id=>id==='ondine'?ondine(loader):raspberry(loader,
          id==='coco'?'cococurl':id==='raspberry'?'sunberry':id)));
       const props=key==='court'?await loadRange(loader,key):null;
       const group=herd(scene,models,ids,sound,true,props);
       const tick=(from,through)=>{
         for(let f=from;f<=through;f++)group.tick(f/60,f?1/60:0,eye,0);
         scene.updateMatrixWorld(true);
       };
       tick(0,0);
       if(ids.length>1){
         group.action('meet',0,0);
         let from=1;
         const gaps=[];
         for(const frame of [212,240,268]){
           tick(from,frame);from=frame+1;
           const gap=separation(group.friends.slice(0,2));
           check(Math.abs(gap)<.04,key+' nuzzle gap '+gap+' at frame '+frame);
           gaps.push(Math.round(gap*1000));
         }
         renderer.render(scene,camera);
         report[key]=gaps.join(', ')+' mm';
       }else tick(1,268);
       tick(269,480);
       ids.forEach((_,i)=>group.action('eat',i,8));
       tick(481,600);
       for(const {pony,snack,id} of group.friends){
         pony.mouth.getWorldPosition(p);
         check(snack.visible&&p.distanceTo(snack.position)<.11,id+' food contact');
       }
       renderer.render(scene,camera);
       group.action('jump',0,10);tick(601,680);
       check(group.friends[0].pivot.position.y>1,key+' leap');
       renderer.render(scene,camera);
       tick(681,790);
       if(key!=='lagoon')check(group.friends[0].pivot.position.y===0,key+' landing');
       scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();o.skeleton?.dispose()});
     }
     const wait=()=>new Promise(resolve=>setTimeout(resolve,20));
     let swaps=0;
     for(const key of Object.keys(sightings)){
       const h=key==='meadow'?prairie.floor:key==='frost'?fjord:key==='court'?court:key==='sky'?islesFloor:key==='shore'?coastFloor:lawn;
       const list=visitors(new T.Group(),key,loader,sound,h,g=>g.removeFromParent(),()=>true);
       for(let k=0;k<500&&list.length<2;k++)await wait();
       check(list.length===2,key+' guests');
       for(const g of list){
         const {f}=g,small=f.pony;
         const at=distance=>p.copy(f.pivot.position).add(new T.Vector3(0,1,distance));
         for(let k=0;k<600;k++)g.update(k/60,1/60,at(11),0);
         for(let k=0;k<500&&f.pony===small;k++){
           g.update(10,0,at(2),0);
           await wait();
         }
         const large=f.pony;
         check(large!==small&&!small.root.visible,key+' near '+f.id);
         g.act('pet',10);g.update(11,1/60,at(2),0);
         check(Number.isFinite(large.mouth.getWorldPosition(p).y),key+' finite pose');
         g.update(12,1/60,at(9),0);
         check(f.pony===small&&!large.root.visible,key+' far '+f.id);
         g.update(13,1/60,at(13),0);
         check(!large.root.parent,key+' release '+f.id);swaps++;
       }
     }
     return {gap:report,swaps};
   });
   assert.deepEqual(errors,[]);
   console.log(results);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
