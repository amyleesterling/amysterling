// Render transparent inventory portraits directly from the game meshes.
// Run from vr/unicorn with Playwright and the local development server.
const {chromium}=require('playwright');
const {writeFileSync}=require('node:fs');
const base=process.env.VALE_URL||'http://localhost:8000/vr/unicorn/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
   const p=await browser.newPage();
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await p.route('**/tray-test.html',r=>r.fulfill({contentType:'text/html',body:
     '<!doctype html><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"../cretaceous/assets/three.module.js"}}</script>'}));
   await p.goto(new URL('tray-test.html',base).href);
   const url=await p.evaluate(async()=>{
     const T=await import('three');
     const {mould,names}=await import('./shell-sculpt.js');
     const {lustre}=await import('./goldsmith.js');
     const r=new T.WebGLRenderer({alpha:true,antialias:true});
     const w=224,h=w;
     r.setSize(w,h);
     r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.019;
     const scene=new T.Scene(),cam=new T.OrthographicCamera(-1.123,1.123,1.123,-1.123,.1,22);
     const key=new T.DirectionalLight(0xfff1ce,2.116);key.position.set(-4,7,4);
     const soft=new T.HemisphereLight(0xfffafc,0x8786f9,1.67);
     const rim=new T.DirectionalLight(0xffd8fd,1.513);rim.position.set(2,3,-2);
     scene.add(key,soft,rim);
     cam.position.set(.26,.42,6);cam.lookAt(0,0,.1);
     const canvas=document.createElement('canvas');
     canvas.width=w*6;canvas.height=h*4;
     const ctx=canvas.getContext('2d'),mat=lustre();
     for(let i=0;i<names.length;i++){
       const mesh=new T.Mesh(mould(i),mat);
       scene.add(mesh);
       r.render(scene,cam);
       ctx.drawImage(r.domElement,w*(i%6),h*Math.floor(i/6));
       scene.remove(mesh);mesh.geometry.dispose();
     }
     r.dispose();
     return canvas.toDataURL('image/webp',.962);
   });
   if(errors.length)throw Error(errors.join('\n').slice(0,512));
   const img=Buffer.from(url.split(',')[1],'base64');
   writeFileSync('assets/charms/sand-treasures.webp',img);
   console.log(img.length,'bytes of in-game treasure portraits');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
