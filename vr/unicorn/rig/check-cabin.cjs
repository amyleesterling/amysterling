// Run with a local server, as in check-coach.cjs. Check actual shader output,
// with and without multisampling. MSAA alone won't catch a flickering glint.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.route('**/cabin-check',r=>r.fulfill({contentType:'text/html',
      body:'<script type="importmap">{"imports":{"three":"../cretaceous/assets/three.module.js"}}</script>'}));
    await page.goto(new URL('cabin-check',base).href);
    const report=await page.evaluate(async()=>{
      const T=await import('three');
      const {horizon,colors,elevation}=await import('./horizon.js');
      const loader=new T.TextureLoader(),[day,reverse,sky,back,nimbus]=await Promise.all(
        ['highvale','kingdom','sky','sky-back','nimbus'].map(k=>colors(loader,k)));
      const scene=new T.Scene(),tick=horizon(scene,{day,reverse,sky,back,nimbus},true);
      const water=scene.children.find(m=>m.material?.defines?.RIVER);
      const dome=scene.children.find(m=>m.material?.uniforms?.daylight&&!m.material?.defines?.RIVER);
      // Isolate the two participating draws from cloud and trail motion.
      const surface=new T.Scene();surface.add(dome,water);
      const width=320,height=144;
      let r;
      const cam=new T.PerspectiveCamera(27,width/height,.01,500);
      const eye=new T.Vector3();
      function frame(distance,yaw,{tickTime=0,side=0,forward=0,pan=0,hide=false}={}){
        eye.set(0,2.152+elevation(distance),.167-distance-forward);
        tick(2.67+tickTime,eye,distance);
        cam.rotation.set(-.13+pan,yaw,0,'YXZ');
        cam.position.copy(eye);cam.translateX(side);
        if(hide)water.visible=false;
        r.render(surface,cam);
        const pixels=new Uint8Array(width*height*4);
        const gl=r.getContext();
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        return pixels;
      }
      function difference(a,b,y0=74,y1=109){
        let sum=0,n=0,max=0;
        for(let i=y0*width*4;i<y1*width*4;i+=4){
          const delta=Math.abs(a[i]-b[i]);
          sum+=delta*delta;n++;max=Math.max(max,delta);
        }
        return {rms:+Math.sqrt(sum/n).toFixed(3),max};
      }
      const results=[];
      for(const antialias of [false,true]){
        r=new T.WebGLRenderer({antialias});r.setSize(width,height);
        const gl=r.getContext(),samples=gl.getParameter(gl.SAMPLES);
        for(const [distance,yaw] of [[0,1.4],[0,-1.33],[8,1.53],[17,-1.64]]){
          const anchor=frame(distance,yaw),other=options=>frame(distance,yaw,options);
          const report={samples,distance,yaw,
            still:difference(anchor,other({tickTime:1/72,side:.003})),
            pan:difference(anchor,other({pan:.00052,tickTime:1/72})),
            stereo:difference(other({side:-.032}),other({side:.032})),
            drift:difference(anchor,other({forward:.075,tickTime:1/72})),
            seam:difference(anchor,other({hide:true}),104,110),
            live:difference(anchor,other({tickTime:.9}),24,70)};
          results.push(report);
        }
        r.dispose();
      }
      return results;
    });
    const carpets=await page.evaluate(async()=>{
      const T=await import('three'),{coachRug}=await import('./coach-rug.js');
      return [false,true].map(low=>{
        const mesh=coachRug(new T.Group(),low),g=mesh.geometry,{map}=mesh.material;
        g.computeBoundingBox();const {min,max}=g.boundingBox,center=g.boundingBox.getCenter(new T.Vector3());
        // No gaps, flipped panels or doubled faces over the walking surface.
        const ray=new T.Raycaster();ray.ray.direction.set(0,-1,0);
        let misses=0;
        for(let i=-7;i<=7;i++)for(let j=-9;j<=9;j++){
          ray.ray.origin.set(.0037+i*.1,1,center.z+j*.099-.0013);
          const hits=ray.intersectObject(mesh,false);
          if(hits.length!==1||hits[0].point.y<.733)misses++;
        }
        const c=map.image.getContext('2d'),{width,height}=map.image,colors=new Set();
        const data=c.getImageData(0,0,width,height).data;
        for(let i=0;i<data.length;i+=412)colors.add((data[i]>>5)*64+(data[i+1]>>5)*8+(data[i+2]>>5));
        return {low,width,height,misses,colors:colors.size,triangles:g.index.count/3,
          mipmaps:map.generateMipmaps,edge:max.x,bottom:min.y};
      });
    });
    console.table(report.map(({samples,distance,yaw,...rest})=>({samples,distance,yaw,
      ...Object.fromEntries(Object.entries(rest).map(([key,obj])=>[key,obj.rms]))})));
    console.table(carpets);
    for(const rug of carpets){
      assert.equal(rug.misses,0);
      assert.ok(rug.triangles<4000&&rug.width>=960&&rug.colors>45&&rug.mipmaps);
      assert.ok(rug.edge<.83&&rug.bottom<=.71);
    }
    assert.deepEqual(errors,[]);
    for(const check of report){
      assert.ok(check.seam.rms<1.5,'lake edge must meet painted shore');
      assert.ok(check.still.rms<.9,'unsteady reflection');
      assert.ok(check.pan.rms<8,'subpixel shimmer');
      assert.ok(check.stereo.rms<4,'inconsistent left/right eyes');
      assert.ok(check.drift.rms<5,'rapid flicker during launch');
      assert.ok(check.live.rms>1,'water must remain animated');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
