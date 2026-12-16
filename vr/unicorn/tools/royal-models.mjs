// Run from vr/unicorn after tools/royal-coats.cjs. See tools/royal-models.md.
// Convert the live constructs to standard self-contained GLB 2.0.
import {Document,NodeIO} from '@gltf-transform/core';
import {unweld,weld,tangents} from '@gltf-transform/functions';
import {generateTangents} from 'mikktspace';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import validator from 'gltf-validator';
import {smoothOrbits,plate} from './royal-eyes.mjs';
const cast={maribel:['Maribel',2.18,3],dawn:['Dawn',2.41,4],dusk:['Dusk',2.47,4],ondine:['Ondine',2.14,3],coach:['Pearl-Coach',1,4]};
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(cast);
for(const id of ids)assert(Object.hasOwn(cast,id),'Unknown model '+id);

const local=x=>pathToFileURL(path.resolve(x)).href;
const {T,loader,raspberry}=await import(local('rig/walk-probe.mjs'));
// The coach constructors also build canvas maps for the browser shaders.
// The GLBs use glTF materials, vertex colours and geometry in their place.
const canvasStub=new Proxy({},{get:()=>()=>canvasStub});
document.createElement=()=>({getContext:()=>canvasStub});
const {tack}=await import(local('carriage.js'));
const {carriage}=await import(local('opal-coach.js'));
const {pegasus}=await import(local('pegasus.js'));
const {ondine}=await import(local('ondine.js'));
const {refitGround}=await import(local('rig/refit-clips.mjs'));
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
sharp.concurrency(1);
const to=path.resolve(process.env.MODEL_DIR||'.preview/Royal-Models');
const baked=path.resolve(process.env.BAKE_DIR||'.preview/coats');
fs.mkdirSync(to,{recursive:true});

async function makeCoach(){
 const root=new T.Group();root.name='Pearl coach';
 const seal=(await loader.loadAsync('assets/coach/seal.glb')).scene.getObjectByProperty('isMesh',true);
 const animate=carriage(root,false,seal.geometry);
 const moving=[];
 animate(0,0,0,0);
 root.children[0].name='Suspension';
 let i=0;
 root.traverse(o=>{
   if(o.name==='Wild rose wheel'){
     o.name=['Front wheel L','Front wheel R','Rear wheel L','Rear wheel R'][i++];
   }
   if(!o.name&&!o.isMesh)o.name='Filigree';
   if(/^(Rear|Front|Retractable|Royal door|Suspension)/.test(o.name))moving.push(o);
 });
 return {root,moving,animate};
}

function modelWriter(doc){
 const data=doc.getRoot().listBuffers()[0]||doc.createBuffer('Geometry');
 const access=(array,shape='VEC3',normalized=false)=>doc.createAccessor().setBuffer(data).setType(shape).setArray(array).setNormalized(normalized);
 const nodes=new Map(),reuse=new Map(),materials=new Map();
 function surface(m){
   const k=m.userData.finish||'Garden';
   const key=k+'_'+m.uuid;
   if(materials.has(key))return materials.get(key);
   const finish=doc.createMaterial(k).setBaseColorFactor([...m.color.toArray(),m.opacity??1])
     .setMetallicFactor(m.metalness??0).setRoughnessFactor(m.roughness??.682).setDoubleSided(m.side===T.DoubleSide);
   if(m.emissive)finish.setEmissiveFactor(m.emissive.clone().multiplyScalar(m.emissiveIntensity??1).toArray().map(x=>Math.min(1,Math.max(0,x))));
   if(m.transparent)finish.setAlphaMode('BLEND');
   materials.set(key,finish);
   return finish;
 }
 function geometry(obj){
   const g=obj.geometry,mat=obj.material;
   const cacheKey=obj.isInstancedMesh?obj.uuid:g.uuid+'/'+mat.uuid;
   if(reuse.has(cacheKey))return reuse.get(cacheKey);
   const num=obj.isInstancedMesh?obj.count:1;
   const {position:p,normal:n,color:c}=g.attributes;
   const count=p.count*num;
   const pos=new Float32Array(count*3),norm=new Float32Array(count*3),col=new Uint8Array(count*3);
   const ix=[],vec=new T.Vector3(),axis=new T.Vector3(),rgb=new T.Color();
   const matrix=new T.Matrix4(),normal=new T.Matrix3(),tint=new T.Color();
   for(let k=0;k<num;k++){
     if(obj.isInstancedMesh){
       obj.getMatrixAt(k,matrix);normal.getNormalMatrix(matrix);
       if(obj.instanceColor)obj.getColorAt(k,tint);
     }
     const base=k*p.count;
     for(let i=0;i<p.count;i++){
       const j=(i+base)*3;
       vec.fromBufferAttribute(p,i).applyMatrix4(matrix).toArray(pos,j);
       axis.fromBufferAttribute(n,i).applyNormalMatrix(normal);
       if(axis.lengthSq()<.75)axis.set(0,1,0);
       axis.toArray(norm,j);
       if(c)rgb.fromBufferAttribute(c,i).multiply(tint);else rgb.copy(tint);
       col[j]=Math.round(255*T.MathUtils.clamp(rgb.r,0,1));
       col[j+1]=Math.round(255*T.MathUtils.clamp(rgb.g,0,1));
       col[j+2]=Math.round(255*T.MathUtils.clamp(rgb.b,0,1));
     }
     if(g.index)for(const i of g.index.array)ix.push(base+i);
     else for(let i=0;i<p.count;i++)ix.push(base+i);
   }
   const primitive=doc.createPrimitive().setAttribute('POSITION',access(pos)).setAttribute('NORMAL',access(norm))
     .setAttribute('COLOR_0',access(col,'VEC3',true)).setMaterial(surface(mat));
   primitive.setIndices(access(count<65535?new Uint16Array(ix):new Uint32Array(ix),'SCALAR'));
   const mesh=doc.createMesh((obj.parent.name||'Court')+' / '+(mat.userData.finish||'Flowers')).addPrimitive(primitive);
   reuse.set(cacheKey,mesh);
   return mesh;
 }
 function addTree(item,parent){
   const node=doc.createNode(item.name||item.material?.userData?.finish||(item.isInstancedMesh?'Garlands':'Fittings'));
   parent.addChild(node);nodes.set(item,node);
   node.setTranslation(item.position.toArray()).setRotation(item.quaternion.toArray()).setScale(item.scale.toArray());
   if(item.isMesh)node.setMesh(geometry(item));
   for(const child of item.children)addTree(child,node);
   return node;
 }
 function clip(name,duration,rate,items,action){
   const anim=doc.createAnimation(name);
   const n=Math.ceil(rate*duration);
   const time=Float32Array.from({length:n+1},(_,i)=>duration*i/n);
   const input=access(time,'SCALAR');
   const outputs=items.map(([item,prop])=>({item,prop,frames:[],value:item[{rotation:'quaternion',translation:'position',scale:'scale'}[prop]]}));
   for(let i=0;i<=n;i++){
     action(time[i]);
     for(const {value,frames,prop} of outputs){
       const next=value.toArray();
       if(prop==='rotation'&&frames.length&&next.reduce((a,x,k)=>a+x*frames[frames.length-4+k],0)<0)
         for(let j=0;j<4;j++)next[j]*=-1;
       frames.push(...next);
     }
   }
   for(const {prop,item,frames} of outputs){
     assert(nodes.has(item));
     assert(frames.every(Number.isFinite));
     const output=access(new Float32Array(frames),prop==='rotation'?'VEC4':'VEC3');
     const s=doc.createAnimationSampler().setInterpolation('LINEAR').setInput(input).setOutput(output);
     anim.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(nodes.get(item)).setTargetPath(prop).setSampler(s));
   }
   return anim;
 }
 return {access,addTree,clip,nodes};
}

async function coach(){
 const {root,moving,animate}=await makeCoach();
 const {coachAt,sections}=await import(local('processional.js'));
 const doc=new Document(),writer=modelWriter(doc);
 const scene=doc.createScene('Cloudberry Vale').setName('Pearl coach');doc.getRoot().setDefaultScene(scene);
 const steps=moving.find(o=>o.name==='Retractable steps');
 const tracks=moving.flatMap(o=>{
   if(o.name==='Suspension')return [[o,'translation']];
   if(o===steps)return [[o,'rotation'],[o,'translation'],[o,'scale']];
   return [[o,'rotation']];
 });
 function pose(phase,t){
   const {distance,air,open,ajar}=coachAt(phase,t);
   animate(t,distance,air,open,ajar);
   steps.scale.setScalar(steps.visible?1:.0001);
 }
 pose('coach',0);
 writer.addTree(root,scene);
 for(const [phase,title] of [['entrance','Arrival'],['board','Board'],['flight','Flight'],['step','Alight']]){
   writer.clip(title,sections[phase].duration,30,tracks,t=>pose(phase,t));
 }
 return doc;
}


async function horse(id){
 const wing=id==='dawn'||id==='dusk';
 const raw=fs.readFileSync('assets/'+(wing?'coach/':'')+(id==='ondine'?'ondine-ballet':id)+'.glb');
 const glb=raw.subarray(20+raw.readUInt32LE(12)+8);
 const meta=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)));
 const actor=wing?await pegasus(loader,id):id==='ondine'?await ondine(loader):await raspberry(loader,id);
 if(id==='maribel')refitGround({j:meta,raw:glb},actor.meshes[0].skeleton.bones);
 const doc=await io.readBinary(raw);
 const root=doc.getRoot(),writer=modelWriter(doc);
 const body=root.listMeshes()[0],mesh=body.listPrimitives()[0];
 const tex=mesh.getMaterial().getBaseColorTexture();

 const nodeByName=name=>root.listNodes().find(o=>o.getName()===name);
 if(wing){
   const {collar}=tack(actor,id==='dusk',false);
   collar.name='Harness';
   const relations=[['Poll','Coronet'],['Dock','Tail bow'],['Spine','Harness']];
   for(const [joint,name] of relations){
     const mount=actor.root.getObjectByName(name);
     assert.equal(mount.parent.name,joint);
     if(name==='Harness'){
       mount.children[1].name='Trace L';
       mount.children[2].name='Trace R';
     }
     writer.addTree(mount,nodeByName(joint));
   }
 }
 if(id==='maribel'){
   const g=actor.meshes[0].geometry;
   const live=g.attributes;
   for(const [key,semantic] of [['position','POSITION'],['skinIndex','JOINTS_0'],['skinWeight','WEIGHTS_0']]){
     const attribute=mesh.getAttribute(semantic);
     assert.equal(attribute.getCount(),live[key].count);
     const source=live[key];
     const packed=source.isInterleavedBufferAttribute?source.clone():source;
     attribute.setArray(packed.array).setNormalized(source.normalized);
     assert.equal(attribute.getCount(),source.count);
   }
   const jaw=doc.createPrimitiveTarget('Smile').setAttribute('POSITION',writer.access(g.morphAttributes.position[0].array));
   mesh.addTarget(jaw);
   body.setName('Golden Blossom Maribel').setWeights([0]).setExtras({targetNames:['Smile']});
   const bones=actor.meshes[0].skeleton.bones;
   const tracks=[];
   for(const item of bones){
     const key=item.name;
     writer.nodes.set(item,nodeByName(key));
     if(key==='Root')continue;
     if(key==='Spine')tracks.push([item,'translation']);
     else if(key==='Ribcage')tracks.push([item,'scale']);
     else tracks.push([item,'rotation']);
   }
   const spoken=[];
   const welcome=writer.clip('Welcome',4,30,tracks,t=>{
     // Match the in-game bob of the muzzle and add the spoken smile.
     const wave=Math.sin(Math.PI*t/4)**2;
     actor.update(t,{rest:t,pause:1,bow:Math.sin(Math.PI*T.MathUtils.smoothstep(t,.48,2.68))**2,turn:.16*wave,pet:.23*wave});
     spoken.push(wave*(.36+.32*Math.sin(13*t)+.16*Math.cos(27*t))**2);
   });
   const target=nodeByName('maribel');
   const channel=doc.createAnimationSampler().setInput(welcome.listSamplers()[0].getInput())
      .setOutput(writer.access(new Float32Array(spoken),'SCALAR'));
   welcome.addSampler(channel).addChannel(doc.createAnimationChannel().setTargetNode(target).setTargetPath('weights').setSampler(channel));
 }
 if(id==='ondine'){
   const {stagePose}=await import(local('pearl-ballet.js'));
   const {duration}=await import(local('rig/pearl-steps.js'));
   const tracks=[];
   const pelvis=actor.root.getObjectByName('Root');
   for(const item of actor.meshes[0].skeleton.bones){
     const node=nodeByName(item.name);
     assert(node,item.name+' is missing from GLB');
     writer.nodes.set(item,node);
     tracks.push([item,'rotation']);
     if(item===pelvis||item.name==='Spine')tracks.push([item,'translation']);
     if(item.name==='Ribcage')tracks.push([item,'scale']);
   }
   writer.clip('Pearl Ballet',duration,24,tracks,t=>{
     const {motion,pitch,yaw,bank,x,y,z}=stagePose(t);
     actor.dance(t,motion);
     pelvis.position.set(x-12,y,z+23.6).divideScalar(actor.height);
     pelvis.rotation.set(pitch,yaw,bank,'YXZ');
   });
 }
 const mask=wing?null:smoothOrbits(id,mesh);
 for(const t of root.listTextures()){
   const base=t===tex;
   const data=base?fs.readFileSync(path.join(baked,id+'.png')):t.getImage();
   const pixels=base||!mask?sharp(data):await mask(t,data);
   if(id==='maribel'){
     // Reserve the last ninth of the atlas for both uninterrupted irises.
     const side=(await pixels.metadata()).width;
     const normal=t===mesh.getMaterial().getNormalTexture();
     pixels.extend({bottom:side/8,background:normal?'#8080ff':base?'#fff0f1':'#ffa100'});
     if(base){
       assert.equal(side,4096);
       pixels.composite([{input:path.join(baked,'eyes.png'),left:0,top:side}]);
     }
   }
   if(base)t.setImage(await pixels.jpeg({quality:98,chromaSubsampling:'4:4:4'}).toBuffer()).setMimeType('image/jpeg');
   else t.setImage(await pixels.png({compressionLevel:4}).toBuffer()).setMimeType('image/png');
   t.setURI('');
 }
 for(const ext of root.listExtensionsUsed())if(ext.extensionName==='EXT_texture_webp')ext.dispose();
 if(id==='ondine'){
   const zone=mesh.getAttribute('_ZONE');
   mesh.setAttribute('_ZONE',null);
   if(zone.listParents().length===1)zone.dispose();
 }
 // Clear stale indices in unused channels, then compute MikkTSpace
 // tangents before welding vertices shared by matching UV islands.
 for(const m of root.listMeshes())for(const p of m.listPrimitives()){
   const j=p.getAttribute('JOINTS_0')?.getArray();
   if(!j)continue;
   const w=p.getAttribute('WEIGHTS_0').getArray();
   for(let i=0;i<j.length;i++)if(!w[i])j[i]=0;
 }
 await doc.transform(unweld());
 if(id==='maribel')plate(mesh);
 await doc.transform(tangents({generateTangents}),weld());
 cleanTangents(doc);
 return doc;
}

// At an isolated, collapsed UV the derivative is zero. Construct an
// orthonormal frame from the surface normal when there is no UV signal.
function cleanTangents(doc){
 for(const mesh of doc.getRoot().listMeshes())for(const p of mesh.listPrimitives()){
   const tangent=p.getAttribute('TANGENT');
   if(!tangent)continue;
   if(!p.getMaterial()?.getNormalTexture()){
     p.setAttribute('TANGENT',null);
     if(tangent.listParents().length===1)tangent.dispose();
     continue;
   }
   const t=tangent.getArray(),n=p.getAttribute('NORMAL').getArray();
   const N=new T.Vector3(),X=new T.Vector3();
   for(let i=0;i<tangent.getCount();i++){
     X.fromArray(t,i*4);
     if(Math.abs(X.lengthSq()-1)<.00001)continue;
     N.fromArray(n,i*3);
     if(X.lengthSq()<.1)X.set(+(Math.abs(N.x)<.8),+(Math.abs(N.x)>=.8),0).cross(N);
     X.normalize().toArray(t,i*4);
   }
 }
}
// Read and validate the portable copy before replacing a previous export.
for(const id of ids){
 const doc=id==='coach'?await coach():await horse(id);
 const [name,sceneScale,nClips]=cast[id];
 doc.getRoot().setExtras({project:'Cloudberry Vale',source:'https://amysterling.org/vr/unicorn/',sceneScale});
 const bin=await io.writeBinary(doc);
 const read=(await io.readBinary(bin)).getRoot();
 assert(!read.listExtensionsRequired().length);
 assert.equal(read.listAnimations().length,nClips);
 const report=await validator.validateBytes(bin,{maxIssues:40});
 const issues=report.issues;
 if(issues.numErrors||issues.numWarnings){
   console.error(issues.messages.filter(m=>m.severity<2));
   throw Error('Invalid GLB for '+name);
 }
 const out=path.join(to,name+'.glb');
 fs.writeFileSync(out+'.part',bin);
 fs.renameSync(out+'.part',out);
 console.log(name,bin.byteLength,read.listMeshes().length,'meshes',read.listAnimations().map(a=>a.getName()).join(', '));
 if(id==='ondine')fs.copyFileSync('assets/pearl-ballet.mp3',path.join(to,'The-Pearl-Ballet.mp3'));
}
