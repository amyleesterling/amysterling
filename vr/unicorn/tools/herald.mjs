// Make the coach door cameo from Lark's real skin, frozen at the leap.
// Run from vr/unicorn with Node 24, @gltf-transform/core and meshoptimizer.
import {Document,NodeIO} from '@gltf-transform/core';
import {MeshoptSimplifier as opt} from 'meshoptimizer';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const from=target=>pathToFileURL(resolve(target)).href;
registerHooks({resolve(specifier,context,next){
  if(specifier==='three')return {shortCircuit:true,url:from('../cretaceous/assets/three.module.js')};
  return next(specifier,context);
}});
const T=await import('three'),{GLTFLoader}=await import(from('../cretaceous/assets/GLTFLoader.js'));
const {raspberry}=await import(from('raspberry.js'));
const loader={async loadAsync(uri){
  const buf=readFileSync(uri.split('?')[0]),n=buf.readUInt32LE(12);
  const json=JSON.parse(buf.subarray(20,20+n));
  delete json.materials;delete json.images;delete json.textures;
  for(const mesh of json.meshes)for(const primitive of mesh.primitives)delete primitive.material;
  buf.fill(32,20,20+n);buf.write(JSON.stringify(json),20);
  return new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
}};
await opt.ready;
const pony=await raspberry(loader,'lark'),mesh=pony.meshes[0];
pony.update(1.24,{tuck:.91,air:.89,walk:.61,run:.85,cycle:.224});
pony.head.rotation.x+=.134;
pony.root.getObjectByName('Neck').rotation.x+=.087;
pony.root.getObjectByName('Dock').rotation.x-=.391;
pony.root.rotation.x=-.261;
pony.root.updateMatrixWorld(true);
const g=new T.BufferGeometry();
const pos=mesh.geometry.attributes.position.clone(),p=new T.Vector3();
for(let i=0;i<pos.count;i++){
  mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
  pos.setXYZ(i,p.x,p.y,p.z);
}
g.setAttribute('position',pos);g.center().computeBoundingBox();
const size=g.boundingBox.getSize(p);
const [index]=opt.simplify(new Uint32Array(mesh.geometry.index.array),
    pos.array,3,10800,.016,['Permissive','RegularizeLight']);
const [map,count]=opt.compactMesh(index);
const packed=new Float32Array(count*3);
for(let i=0;i<map.length;i++){
  const j=map[i];
  if(j>=count)continue;
  // +X faces outwards. The relief has a raised central high point.
  const u=pos.getZ(i)/size.z,v=pos.getY(i)/size.y;
  packed[j*3]=pos.getX(i)/size.x*.084+.013*(1-4*v*v);
  packed[j*3+1]=v*.472;packed[j*3+2]=u*.513;
}
const doc=new Document(),buffer=doc.createBuffer();
const attribute=(name,type,data)=>doc.createAccessor(name,buffer).setType(type).setArray(data);
const shape=doc.createPrimitive().setAttribute('POSITION',attribute('relief','VEC3',packed))
  .setIndices(attribute('triangles','SCALAR',new Uint16Array(index)));
const cameo=doc.createMesh('Lark').addPrimitive(shape);
doc.createScene().addChild(doc.createNode('Gold seal').setMesh(cameo));
await new NodeIO().write('assets/coach/seal.glb',doc);
console.log('Door carving',count,'vertices and',index.length/3,'triangles');
