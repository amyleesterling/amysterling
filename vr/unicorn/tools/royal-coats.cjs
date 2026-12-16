// Bake the live coat and open eyes into the model's own UV atlas.
// Extend the new irises into the texture gutters on both redesigned faces.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),sharp=require('sharp');

// Use the same two iris functions as the blinking game shader. The eye
// tiles can then have their own continuous UVs in a standard glTF viewer.
async function paintEyes(browser,base,output){
  const lids=fs.readFileSync('rig/lids.js','utf8');
  const body=lids.slice(lids.indexOf('float x=(q.x-.03)'),lids.indexOf('diffuseColor.rgb=mix(dye,color,face)'));
  assert(body.includes('vec3 color')&&body.length>100,'Cannot find Maribel’s iris in rig/lids.js');
  const fragment=
    'varying vec2 screen;uniform vec3 uLid;uniform float uClose;\n'+
    'void main(){bool first=screen.x<.5;vec3 q=vec3((vec2(fract(screen.x*2.),screen.y)-.5)*2.56,0.);\n'+body+
    'gl_FragColor=vec4(color,1.);\n#include <colorspace_fragment>\n}';
  const page=await browser.newPage();
  const errors=[];
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-376))});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/vr/unicorn/eyepaint.html',r=>r.fulfill({contentType:'text/html',body:'<html></html>'}));
  await page.goto(base+'eyepaint.html');
  const data=await page.evaluate(async fragmentShader=>{
    const T=await import('../cretaceous/assets/three.module.js');
    const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,6);
    const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(1024,512);
    const m=new T.ShaderMaterial({uniforms:{uLid:{value:new T.Color(0xffdeeb)},uClose:{value:0}},
     vertexShader:'varying vec2 screen;void main(){screen=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader});
    scene.add(new T.Mesh(new T.PlaneGeometry(2,2),m));cam.position.z=2;r.render(scene,cam);
    return r.domElement.toDataURL('image/png').slice(22);
  },fragment);
  const png=Buffer.from(data,'base64');if(png.length<10000)throw Error('No eye atlas');
  assert(!errors.length,errors.join('\n'));
  fs.writeFileSync(path.join(output,'eyes.png'),png);
  console.log('Maribel irises',png.length,'bytes');
  await page.close();
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
 const all=['maribel','dawn','dusk','ondine'];
 const ids=process.argv.length>2?process.argv.slice(2):all;
 for(const id of ids)assert(all.includes(id),'Unknown coat '+id);
 const base=process.env.VALE_URL||'http://127.0.0.1:8000/vr/unicorn/';
 const output=path.resolve(process.env.BAKE_DIR||'.preview/coats');
 fs.mkdirSync(output,{recursive:true});
 if(ids.includes('maribel'))await paintEyes(browser,base,output);
 for(const id of ids){
   const p=await browser.newPage({viewport:{width:450,height:322}}),errors=[];
   p.setDefaultTimeout(440000);
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-470))});
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/vr/unicorn/studio.html',r=>r.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"../cretaceous/assets/three.module.js"}}</script>'}));
   await p.goto(base+'studio.html');
   const data=await p.evaluate(async id=>{
     const T=await import('three'),{GLTFLoader}=await import('../cretaceous/assets/GLTFLoader.js');
     const loader=new GLTFLoader();
     const actor=id==='ondine' ? await (await import('./ondine.js')).ondine(loader) :
        id==='maribel' ? await (await import('./raspberry.js')).raspberry(loader,id) :
        await (await import('./pegasus.js')).pegasus(loader,id);
     const body=actor.meshes[0],mat=body.material,paint=mat.onBeforeCompile;
     actor.root.traverse(m=>{if(m.isMesh)m.visible=m===body});
     const side=id==='maribel'||id==='ondine'?4096:3072;
     const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
     renderer.setClearColor(0,0);renderer.setSize(side,side);
     const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,15);
     cam.position.z=4;
     scene.add(actor.root);
     mat.toneMapped=false;
     mat.depthTest=mat.depthWrite=false;mat.side=T.DoubleSide;
     body.frustumCulled=false;
     mat.onBeforeCompile=shader=>{
       paint(shader);
       shader.uniforms.uClose.value=0;
       shader.vertexShader=shader.vertexShader.replace(/}\s*$/, 'gl_Position=vec4(2.*uv.x-1.,1.-2.*uv.y,0.,1.);\n}');
       shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','gl_FragColor=vec4(diffuseColor.rgb,1.);');
     };
     // The bake captures the diffuse colour after the eye and join shaders.
     renderer.render(scene,cam);
     const dest=document.createElement('canvas');dest.width=dest.height=side;
     const ctx=dest.getContext('2d');
     if(id==='maribel'||id==='ondine'){
       ctx.drawImage(renderer.domElement,0,0);
       // Resolve the uncovered samples across a seam from the painted
       // surface instead of letting the original sculpt's eye show through.
       const img=ctx.getImageData(0,0,side,side);
       const pix=new Uint32Array(img.data.buffer);
       const queue=new Uint32Array(pix.length);
       let head=0,tail=0;
       for(let k=0;k<pix.length;k++)if(pix[k]>>>24)pix[k]|=0xff000000;
       for(let k=side+1;k<pix.length-side-1;k++){
         if(pix[k]&&(!pix[k-1]||!pix[k+1]||!pix[k-side]||!pix[k+side]))queue[tail++]=k;
       }
       let steps=12;
       while(head<tail&&steps-->0){
         const end=tail;
         while(head<end){
           const k=queue[head++],color=pix[k];
           if(!pix[k-1]&&k%side){pix[k-1]=color;queue[tail++]=k-1}
           if(!pix[k+1]&&(k+1)%side){pix[k+1]=color;queue[tail++]=k+1}
           if(k>=side&&!pix[k-side]){pix[k-side]=color;queue[tail++]=k-side}
           if(k+side<pix.length&&!pix[k+side]){pix[k+side]=color;queue[tail++]=k+side}
         }
       }
       ctx.putImageData(img,0,0);
       ctx.globalCompositeOperation='destination-over';
       ctx.drawImage(mat.map.image,0,0,side,side);
     }else{
       ctx.drawImage(mat.map.image,0,0,side,side);
       ctx.drawImage(renderer.domElement,0,0);
     }
     const final=dest.toDataURL('image/png').slice(22);
     renderer.dispose();
     return {final,side,material:mat.name,source:mat.map.image.width};
   },id);
   assert(!errors.length,errors.join('\n'));
   const bytes=Buffer.from(data.final,'base64');
   assert(bytes.length>30000);
   const file=path.join(output,id+'.png');
   await sharp(bytes).removeAlpha().png({compressionLevel:2}).toFile(file);
   console.log(id,data.material,data.source,'->',data.side,fs.statSync(file).size);
   await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
