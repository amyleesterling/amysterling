// Run with the same tools as ../rig/distance.mjs, from vr/unicorn.
// The harnessed pair play the live gait in procession. Only their carriage
// copies omit the embedded clips. The resident models remain full size.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {simplify,prune,weld} from '@gltf-transform/functions';
import {MeshoptSimplifier as simplifier} from 'meshoptimizer';
import sharp from 'sharp';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';

await simplifier.ready;
mkdirSync('assets/coach',{recursive:true});
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const [id,target,pixels] of [['lark',18900,1024],['prism',18900,1024],['gate',7200,768],['palace',5280,512],['sakura',5180,768]]){
  const doc=await io.read('assets/'+id+'.glb'),root=doc.getRoot();
  const actor=['prism','lark'].includes(id);
  const material=root.listMaterials()[0],coat=material.getBaseColorTexture();
  for(const tex of root.listTextures()){
    const size=tex===coat?pixels:pixels>>1;
    tex.setImage(await sharp(tex.getImage()).resize(size,size).webp({quality:tex===coat?87:74}).toBuffer());
  }
  if(!actor)material.setNormalTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null)
    .setMetallicFactor(.04).setRoughnessFactor(.61);
  for(const a of root.listAnimations())a.dispose();
  const primitive=root.listMeshes()[0].listPrimitives()[0];
  const before=primitive.getIndices().getCount()/3;
  await doc.transform(weld());
  // Prism and the foliage have many disconnected UV islands. Consider
  // seam vertices, but charge for UV and normal error and keep the soles.
  const method={...simplifier,simplify(indices,position,stride,n,error){
    const normal=primitive.getAttribute('NORMAL').getArray();
    const uv=primitive.getAttribute('TEXCOORD_0').getArray();
    const a=new Float32Array(position.length*5/3),lock=new Uint8Array(position.length/3);
    for(let i=0;i<lock.length;i++){
      a.set(normal.subarray(i*3,i*3+3),5*i);
      a.set(uv.subarray(i*2,i*2+2),5*i+3);
      if(actor&&position[3*i+1]<.021)lock[i]=1;
    }
    return simplifier.simplifyWithAttributes(indices,position,stride,a,5,
      [.019,.019,.019,.091,.091],lock,n,error,['Permissive','RegularizeLight']);
  }};
  await doc.transform(simplify({simplifier:method,ratio:target/before,error:actor?.009:.02}),prune({keepLeaves:true}));
  const count=primitive.getIndices().getCount()/3;
  console.log(id,before,count);
  if(actor){
    assert.equal(root.listSkins()[0].listJoints().length,28);
    assert.equal(primitive.getAttribute('WEIGHTS_0').getCount(),primitive.getAttribute('POSITION').getCount());
    const w=primitive.getAttribute('WEIGHTS_0').getArray();
    for(let j=0;j<w.length;j+=4)assert.equal(w[j]+w[j+1]+w[j+2]+w[j+3],255);
  }
  assert(count<before);
  await io.write('assets/coach/'+id+'.glb',doc);
}
