// Check both eye lists in the garden and all nine lands. Supply local XR poses
// and stop before GPU submission. No hardware refresh rate is inferred.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage({hasTouch:true,viewport:{width:812,height:418}});
   p.setDefaultTimeout(320000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await p.route('**/meadow.js*',async route=>{
     const response=await route.fetch();
     const body=(await response.text())
       .replace('const xr=()=>r.xr.isPresenting;','const xr=()=>true;')
       .replace('r.setAnimationLoop(()=>{','void (()=>{')+`
       const testRig=r.xr.getCamera();
       testRig.cameras.push(new T.PerspectiveCamera(),new T.PerspectiveCamera());
       window.inGarden=()=>story?.phase==='garden';
       window.survey=()=>({story,sites,observer,immersive,detailCamera,testRig,T,world,visit,places,place,region,jumpToLandmark,sample:(position,view)=>detail(t,position,view)});`;
     await route.fulfill({response,body});
   });
   await p.goto(base+'?place=garden');
   await p.waitForFunction(()=>window.inGarden?.());
   const result=await p.evaluate(async()=>{
     const {observer,immersive,detailCamera,testRig,T,visit,places}=survey();
     let world;
     const {waterY}=await import('./starcave-layout.js');
     const eyes=testRig.cameras;
     const pv=new T.Matrix4(),frusta=eyes.map(()=>new T.Frustum());
     const v=new T.Vector3(),mat=new T.Matrix4(),pose=new T.Quaternion(),rot=new T.Euler();
     let leftOnly=0,rightOnly=0,both=0,missing=0,poses=0;
     const failed={},counts=[];
     function scan(pre,required){
       let triangles=0;
       world.updateMatrixWorld(true);
       world.traverseVisible(m=>{
         if(!m.isInstancedMesh||!m.count)return;
         const g=m.geometry;
         if(!g.boundingSphere)g.computeBoundingSphere();
         triangles+=m.count*Math.min(g.drawRange.count,g.index?.count||g.attributes.position.count)/3;
         if(!pre&&!required.has(m))return;
         const live=required.get(m)||new Set();
         for(let k=0;k<m.count;k++){
           m.getMatrixAt(k,mat);
           if(pre){
             v.copy(g.boundingSphere.center).applyMatrix4(mat).applyMatrix4(m.matrixWorld);
             // The vertex shader projects the very same crystal below
             // water level in a second pass. Test its reflected position.
             if(m.material.defines?.MIRROR){
               const t=m.material.uniforms.clock.value;
               v.y=2*waterY-v.y;
               v.x+=.043*Math.sin(v.y*19+v.x+t*1.3)+.018*Math.sin(v.y*36-t*.86);
             }
             const a=frusta[0].containsPoint(v),b=frusta[1].containsPoint(v);
             if(!a&&!b)continue;
             if(a&&b)both++;else if(a)leftOnly++;else rightOnly++;
           }
           const e=mat.elements,id=[e[12],e[13],e[14],e[0]].join(',');
           if(pre)live.add(id);else live.delete(id);
         }
         if(pre&&live.size)required.set(m,live);
       });
       return triangles;
     }
     for(const key of ['garden',...Object.keys(places)]){
       const garden=key==='garden',steps=garden?12:6;
       if(!garden)await visit(key);
       const entry=survey();
       if(!garden&&(entry.place!==key||!entry.region))throw Error('Visit failed '+key);
       world=entry.world;
       const sites=garden?entry.sites:entry.region.sites;
       for(const [index,site] of sites.entries()){
         if(garden)await entry.story.go(key,index);
         else entry.jumpToLandmark(site);
         let total=0,filtered=0;
         for(let i=0;i<steps;i++){
           pose.setFromEuler(rot.set(.24*Math.sin(i*1.72),2*i*Math.PI/steps,.12*Math.sin(i*.65),'YXZ'));
           for(const [j,c] of eyes.entries()){
             const sign=j*2-1;
             c.position.set(sign*.033,0,0).applyQuaternion(pose);
             c.quaternion.copy(pose);c.rotateY(-sign*.084);c.updateMatrix();
             c.projectionMatrix.makePerspective(-.038+sign*.002,.038+sign*.002,.042,-.044,.037,620);
             c.matrixWorld.makeTranslation(183,55,812);
           }
           if(garden)entry.story.frame(.018);
           const head=immersive(),where=head.getWorldPosition(new T.Vector3());
           for(const [j,c] of eyes.entries()){
             pv.multiplyMatrices(observer.matrixWorld,c.matrix).invert();
             frusta[j].setFromProjectionMatrix(pv.premultiply(c.projectionMatrix));
           }
           const required=new Map();
           const draw=view=>garden?entry.story.frameDetails(view):entry.sample(where,view);
           draw(null);
           total+=scan(true,required);
           const view=detailCamera();
           if(!view?.userData.stereoBounds)throw Error('Stereo visibility missing');
           draw(view);
           filtered+=scan(false,required);
           for(const [m,keys] of required)if(keys.size){
             missing+=keys.size;
             const label=key+' '+site.id+' '+m.name+' '+m.geometry.attributes.position.count;
             failed[label]=(failed[label]||0)+keys.size;
           }
           poses++;
         }
         counts.push([key+' '+site.id,Math.round(total/steps),Math.round(filtered/steps)]);
       }
     }
     return {poses,counts,leftOnly,rightOnly,both,missing,failed};
   });
   const {poses,leftOnly,rightOnly,both,missing,failed}=result;
   const totals=result.counts.reduce(([x,y],[,a,b])=>[x+a,y+b],[0,0]);
   console.log({poses,leftOnly,rightOnly,both,missing,failed,totals});
   // 11 garden stops in 12 headings, 64 realm stops in six headings.
   assert.equal(poses,11*12+64*6);
   assert.deepEqual(errors,[]);
   assert.equal(result.missing,0);
   assert(result.leftOnly>100&&result.rightOnly>100);
   assert(result.counts.every(([,all,some])=>some<=all));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
