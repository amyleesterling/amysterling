// Run from vr/unicorn. Preserve joint names, rest poses and proportions.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {simplify,prune,weld} from '@gltf-transform/functions';
import {MeshoptSimplifier as simplifier} from 'meshoptimizer';
import sharp from 'sharp';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
await simplifier.ready;
mkdirSync('assets/far',{recursive:true});
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const id of ['sprout','cloudberry','honeybee','sakurabloom']){
 const doc=await io.read('assets/'+id+'.glb'),root=doc.getRoot();
 const material=root.listMaterials()[0],tex=material.getBaseColorTexture();
 material.setMetallicRoughnessTexture(null).setNormalTexture(null).setOcclusionTexture(null).setMetallicFactor(0).setRoughnessFactor(.66);
 tex.setImage(await sharp(tex.getImage()).resize(384,384).webp({quality:81}).toBuffer());
 for(const a of root.listAnimations())a.dispose();
 const count=()=>root.listMeshes()[0].listPrimitives()[0].getIndices().getCount()/3;
 const original=count();
 await doc.transform(weld(),simplify({simplifier,ratio:3800/original,error:.035}),prune({keepLeaves:true}));
 console.log(id,original,count());
 assert.equal(root.listSkins()[0].listJoints().length,28);
 assert(count()<4000);
 await io.write('assets/far/'+id+'.glb',doc);
}
