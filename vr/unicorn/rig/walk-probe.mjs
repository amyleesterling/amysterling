// Shared GLB fixture for the trail and garden checks. Keep the original
// skeleton, inverse bind matrices and all vertices. Omit browser textures.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';

const url=name=>new URL(name,import.meta.url);
registerHooks({resolve(specifier,context,next){
 if(specifier==='three')return {url:url('../../cretaceous/assets/three.module.js').href,shortCircuit:true};
 return next(specifier,context);
}});
const T=await import('three');
const {GLTFLoader}=await import('../../cretaceous/assets/GLTFLoader.js');
const {raspberry}=await import('../raspberry.js');
const parser=new GLTFLoader();
const loader={loadAsync(uri){
 // Leave all skin, vertex, node and clip data intact. Skip WebP decoding
 // in this in-memory copy because Node has no browser ImageBitmap.
 const data=fs.readFileSync(url('../'+uri.split('?')[0]));
 const size=data.readUInt32LE(12),json=JSON.parse(data.subarray(20,20+size));
 for(const mesh of json.meshes)for(const prim of mesh.primitives)delete prim.material;
 delete json.images;delete json.textures;delete json.materials;
 data.fill(32,20,20+size);data.write(JSON.stringify(json),20);
 return parser.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
}};

globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
export {T,raspberry,loader};

export function soleTips(mesh,id){
 const {position,skinWeight,skinIndex}=mesh.geometry.attributes;
 const feet=mesh.skeleton.bones.filter(b=>b.name.endsWith('_Hoof'));
 assert.equal(feet.length,4,id+' hoof count');
 const pads=feet.map(()=>[]);
 for(let i=0;i<position.count;i++){
   let sum=0;
   for(let k=0;k<4;k++)sum+=skinWeight.getComponent(i,k);
   assert(Math.abs(sum-1)<1e-5,id+' live weights');
   if(position.getY(i)>.023)continue;
   const leg=feet.indexOf(mesh.skeleton.bones[skinIndex.getX(i)]);
   if(leg!==-1)pads[leg].push(i);
 }
 const low=pads.map(indices=>{
   assert(indices.length>0,id+' missing sole');
   return indices.reduce((a,b)=>position.getY(a)<position.getY(b)?a:b);
 });
 return low;
}
