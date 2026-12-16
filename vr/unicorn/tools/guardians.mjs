// Carve Dawn and Dusk in flight from their real three-part rigs.
// Run from vr/unicorn under Node 24, with meshoptimizer and @gltf-transform/core.
import {Document,NodeIO} from '@gltf-transform/core';
import {MeshoptSimplifier as opt} from 'meshoptimizer';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const src=target=>pathToFileURL(resolve(target)).href;
registerHooks({resolve(name,c,next){
  if(name==='three')return {shortCircuit:true,url:src('../cretaceous/assets/three.module.js')};
  return next(name,c);
}});
const T=await import('three');
const {GLTFLoader}=await import(src('../cretaceous/assets/GLTFLoader.js'));
const {pegasus,flightFeathers}=await import(src('pegasus.js'));
const v=()=>new T.Vector3();
const loader={async loadAsync(uri){
  const buf=readFileSync(uri.split('?')[0]),n=buf.readUInt32LE(12);
  const json=JSON.parse(buf.subarray(20,20+n));
  delete json.materials;delete json.images;delete json.textures;
  for(const mesh of json.meshes)for(const prim of mesh.primitives)delete prim.material;
  buf.fill(32,20,20+n);buf.write(JSON.stringify(json),20);
  const model=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
  model.scene.traverse(m=>{if(m.isSkinnedMesh){m.material.map={};m.material.normalMap={}}});
  return model;
}};

function pose(horse,wing,phase=1.93,spread=1,tilt=-.24,tuck=.93){
  horse.update(3.4,{cycle:.33,tuck,air:1,run:1});
  wing(0,spread,{phase,glide:0});
  const turn=(name,angle)=>horse.root.getObjectByName(name).rotation.x+=angle;
  turn('ForeL_Elbow',-.62);turn('ForeL_Carpus',.58);
  turn('ForeR_Elbow',-.16);turn('ForeR_Carpus',.39);
  turn('HindR_Hip',.205);turn('HindL_Hip',-.06);
  turn('HindR_Hock',.09);
  turn('Neck',.077);turn('Poll',.129);
  horse.root.rotation.x=tilt;
  horse.root.updateMatrixWorld(true);
  return horse.meshes.map(mesh=>{
    const p=v(),out=new T.BufferAttribute(new Float32Array(3*mesh.geometry.attributes.position.count),3);
    for(let i=0;i<out.count;i++){
      mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
      out.setXYZ(i,p.x,p.y,p.z);
    }
    return {name:mesh.name,position:out,indices:mesh.geometry.index.array};
  });
}

function cast(pieces,angle=0,bank=0){
  const matrix=new T.Matrix4().makeRotationY(angle+Math.PI*.5);
  matrix.multiply(new T.Matrix4().makeRotationZ(bank));
  const box=new T.Box3(),p=v();
  const result=pieces.map(({position,...piece})=>{
    const shape=position.clone().applyMatrix4(matrix);
    for(let i=0;i<position.count;i++)box.expandByPoint(p.fromBufferAttribute(shape,i));
    return {...piece,position:shape};
  });
  const size=box.getSize(v()),center=box.getCenter(v());
  const scale=1/Math.max(size.x,size.y);
  for(const {position} of result){
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).sub(center).multiplyScalar(scale);
      position.setXYZ(i,p.x,p.y,p.z);
    }
  }
  return result;
}

const brick=new Document(),buffer=brick.createBuffer(),root=brick.createScene();
const attribute=(name,type,data)=>brick.createAccessor(name,buffer).setType(type).setArray(data);
await opt.ready;
const point=v(),color=new T.Color();
const xp=[],rgb=[],faces=[];
for(const id of ['dawn','dusk']){
  const horse=await pegasus(loader,id),wing=flightFeathers(horse.root);
  const model=pose(horse,wing,1.93,.985,-.346);
  const pieces=cast(model,.058,.061);
  const side=id==='dawn'?-1:1;
  const palette=side<0?[0xffdd91,0xffbe5f,0xb85e29]:[0xc8deff,0xffde8e,0x9172c4];
  const scale=side<0?.873:.911;
  for(const [kind,{position,indices}] of pieces.entries()){
    const budget=[3290,2380,1050][kind];
    const [idx]=opt.simplify(new Uint32Array(indices),position.array,3,3*budget,.037,['Permissive','RegularizeLight']);
    const [remap,count]=opt.compactMesh(idx);
    const start=xp.length/3;
    for(let j=0;j<remap.length;j++){
      const i=remap[j];
      if(i>=count)continue;
      point.fromBufferAttribute(position,j);
      const {x,y,z}=point,k=start+i;
      xp[3*k]=side*(2.986-scale*(2.72*x+.118));
      xp[3*k+1]=9.267+scale*(2.53*y+(side<0?.177:.106));
      xp[3*k+2]=.161+.071*(1-2.44*(x*x+y*y))+.255*z;
      color.set(palette[kind]).multiplyScalar(Math.min(1,.83+.321*z+.099*y));
      rgb[3*k]=Math.round(color.r*255);rgb[3*k+1]=Math.round(color.g*255);rgb[3*k+2]=Math.round(color.b*255);
    }
    for(let i=0;i<idx.length;i+=3){
      faces.push(start+idx[i],start+idx[i+(side<0?1:2)],start+idx[i+(side<0?2:1)]);
    }
  }
}
if(xp.length/3>=65535||!xp.every(Number.isFinite)||rgb.some(c=>c<0||c>255))throw Error('Invalid joint relief');
const shape=brick.createPrimitive().setAttribute('POSITION',attribute('carving','VEC3',new Float32Array(xp)))
  .setAttribute('COLOR_0',attribute('leaf','VEC3',new Uint8Array(rgb)).setNormalized(true))
  .setIndices(attribute('triangles','SCALAR',new Uint16Array(faces)));
root.addChild(brick.createNode('Dawn and Dusk').setMesh(brick.createMesh('Guardians').addPrimitive(shape)));
await new NodeIO().write(process.argv[2]||'assets/coach/guardians.glb',brick);
console.log(xp.length/3,'vertices',faces.length/3,'faces');
