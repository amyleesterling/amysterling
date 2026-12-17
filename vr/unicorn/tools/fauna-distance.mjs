// Rebuild the optional far indices from the shipped GLBs with Node 24,
// @gltf-transform/core+extensions 4.5.1 and meshoptimizer 1.2.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier as simp} from 'meshoptimizer';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,simp.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS)
 .registerDependencies({'meshopt.decoder':MeshoptDecoder});
const pieces=[];
const coast=process.argv.includes('--shore');
const courier=process.argv.includes('--post');
const owl=process.argv.includes('--owl');
const names=owl?['moonowlet']:courier?['postbird']:coast?['miso','kelpie']:['brook','skipper','vixen','foxkit'];
for(const name of names){
  const doc=await io.read('assets/'+name+'.glb');
  const prim=doc.getRoot().listMeshes()[0].listPrimitives()[0];
  const raw=prim.getAttribute('POSITION'),p=new Float32Array(raw.getCount()*3);
  const n=prim.getAttribute('NORMAL'),zone=prim.getAttribute('_ZONE');
  const attrs=new Float32Array(raw.getCount()*7),buf=[];
  for(let i=0;i<raw.getCount();i++){
    p.set(raw.getElement(i,buf).slice(0,3),i*3);
    attrs.set(n.getElement(i,buf).slice(0,3),i*7);
    attrs.set(zone.getElement(i,buf).slice(0,4),i*7+3);
  }
  // Preserve the outlines of the scalloped feathers and the faces.
  const src=Uint32Array.from(prim.getIndices().getArray());
  const [far]=simp.simplifyWithAttributes(src,p,3,attrs,7,[.014,.014,.014,.035,.036,.054,.084],null,(owl?5296:13056)*3,.181,['Permissive','Prune']);
  assert(far.length<src.length*.52&&far.every(i=>i<raw.getCount()),name);
  const data=MeshoptEncoder.encodeIndexSequence(new Uint8Array(far.buffer,far.byteOffset,far.byteLength),far.length,4);
  const back=new Uint8Array(far.byteLength);
  MeshoptDecoder.decodeIndexSequence(back,far.length,4,data);
  assert.deepEqual(new Uint32Array(back.buffer),far);
  const meta=Buffer.alloc(12);
  meta.writeUInt32LE(raw.getCount());meta.writeUInt32LE(far.length,4);meta.writeUInt32LE(data.length,8);
  pieces.push(meta,data);
  console.log(name,far.length/3,'triangles');
}
const data=Buffer.concat(pieces);
writeFileSync(owl?'assets/owl-distance.bin':courier?'assets/post-distance.bin':coast?'assets/coast-distance.bin':'assets/roost-distance.bin',data);
console.log(data.length,createHash('sha256').update(data).digest('hex').slice(0,8));
