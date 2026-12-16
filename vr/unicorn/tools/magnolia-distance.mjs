// Run from vr/unicorn with sharp and meshoptimizer 1.2.0 in tools/node_modules.
// Only the triangles change at distance. The close tree and the canopy
// share their actual wood, branches, leaves, normals and UV coordinates.
import {readFileSync,writeFileSync} from 'node:fs';
import {MeshoptSimplifier as simplify} from 'meshoptimizer';
import assert from 'node:assert/strict';
import sharp from 'sharp';
await simplify.ready;
const b=readFileSync('../nursery/assets/magnolia.glb');
const size=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+size));
function data(i){
 const a=j.accessors[i],view=j.bufferViews[a.bufferView];
 const F=a.componentType===5123?Uint16Array:Float32Array;
 return new F(b.buffer,b.byteOffset+size+28+(view.byteOffset||0)+(a.byteOffset||0),
   a.count*({SCALAR:1,VEC3:3,VEC2:2}[a.type]));
}
const {indices,attributes:{POSITION,NORMAL,TEXCOORD_0}}=j.meshes[0].primitives[0];
const p=data(POSITION),n=data(NORMAL),uv=data(TEXCOORD_0),source=Uint32Array.from(data(indices));
assert.equal(p.length,21720*3);
// Keep ivory petals as small islands of color, even against sky.
const atlas=j.images[j.textures[0].extensions.EXT_texture_webp.source];
const {byteOffset,byteLength}=j.bufferViews[atlas.bufferView],base=size+28+byteOffset;
const {data:rgb,info:{width,height}}=await sharp(b.subarray(base,base+byteLength)).removeAlpha().raw().toBuffer({resolveWithObject:true});
const attrs=new Float32Array(21720*8),anchor=new Uint8Array(21720);
for(let i=0;i<21720;i++){
 attrs.set(n.subarray(i*3,i*3+3),i*8);attrs.set(uv.subarray(i*2,i*2+2),i*8+3);
 const x=Math.round(uv[i*2]*(width-1)),y=Math.round(uv[i*2+1]*(height-1));
 const offset=(y*width+x)*3;
 for(let c=0;c<3;c++)attrs[i*8+c+5]=rgb[offset+c]/255;
 if(rgb[offset+2]>123&&i%5===1)anchor[i]=1;
}
const [result,error]=simplify.simplifyWithAttributes(source,p,3,attrs,8,[.014,.014,.014,.06,.06,.044,.044,.086],anchor,
  4974*3,.68,['Prune']);
console.log('Triangles',result.length/3,'· error',error.toFixed(4));
assert(result.length>3000&&result.length<=19000&&result.every(i=>i<p.length/3));
writeFileSync('assets/magnolia-distance.bin',Uint16Array.from(result));
