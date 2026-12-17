// Export the very same geometry used at Singing Stones, with each string
// available as an independent shape key and a short playable arpeggio.
// node rig/export-harp.mjs [/path/to/Harp.glb]    Node 22.15+, offline.
import {writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,ctx,next){
  if(id==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(id,ctx);
}});
// The shared field library allocates a soft particle texture on import.
// No particles or generated images are needed for the sculpture.
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three');
const {echoHarp}=await import('../echo-harp.js');
const {cuts}=await import('../goldsmith.js');
const {body}=echoHarp(new T.Group());
const [harp,wires]=body.children;
const path=process.argv[2]||'Echo-harp.glb';

const json={
  asset:{version:'2.0',generator:'Cloudberry Vale · Singing Stones'},
  scene:0,scenes:[{name:'Crystal Echoes',nodes:[0]}],
  nodes:[{name:'Echo harp',children:[1,2]},{name:harp.name,mesh:0},{name:wires.name,mesh:1}],
  materials:[['Polished gold',.85,.21],['Mother of pearl and enamel',.133,.242],
             ['Cut crystal',.219,.127],['Silk and wire',.148,.27]].map(([name,metallicFactor,roughnessFactor])=>({
    name,doubleSided:true,pbrMetallicRoughness:{metallicFactor,roughnessFactor}
  })),
  meshes:[],animations:[],bufferViews:[],accessors:[],buffers:[{byteLength:0}]
};
const chunks=[];
function accessor(values,width=1,target){
  const index=json.bufferViews.length;
  const blob=Buffer.from(values.buffer,values.byteOffset,values.byteLength);
  const buffer=json.buffers[0];
  json.bufferViews.push({buffer:0,byteOffset:buffer.byteLength,byteLength:blob.length,target});
  chunks.push(blob,Buffer.alloc((4-blob.length%4)%4));buffer.byteLength+=blob.length+chunks.at(-1).length;
  const min=[],max=[];
  for(let i=0;i<width;i++){
    let a=Infinity,b=-Infinity;
    for(let j=i;j<values.length;j+=width){a=Math.min(a,values[j]);b=Math.max(b,values[j])}
    min.push(a);max.push(b);
  }
  const componentType=values instanceof Float32Array?5126:values instanceof Uint32Array?5125:5123;
  return json.accessors.push({bufferView:index,componentType,count:values.length/width,
    type:['','SCALAR','VEC2','VEC3'][width],min,max})-1;
}
for(const m of [harp,wires]){
  const {index,attributes:{position,normal,color,growth,uv}}=m.geometry;
  const attributes={POSITION:accessor(position.array,3,34962),NORMAL:accessor(normal.array,3,34962),
    COLOR_0:accessor(color.array.map(v=>Math.min(1,v)),3,34962),TEXCOORD_0:accessor(uv.array,2,34962)};
  const surfaces=[[],[],[],[]];
  for(let j=0;j<index.count;j+=3){
    const a=index.getX(j);
    const material=m===wires?3:Math.round(growth.getX(a));
    surfaces[material].push(a,index.getX(j+1),index.getX(j+2));
  }
  const primitives=[];
  for(const [material,ids] of surfaces.entries())if(ids.length){
    primitives.push({attributes,material,indices:accessor(new Uint32Array(ids),1,34963)});
  }
  const mesh={name:m.name,primitives};
  if(m===wires){
    mesh.weights=Array(7).fill(0);mesh.extras={targetNames:cuts.map(([label])=>label)};
    primitives[0].targets=cuts.map((_,i)=>{
      const offset=new Float32Array(position.count*3);
      for(let j=0;j<position.count;j++)if(growth.getX(j)===i)offset[j*3]=.038*Math.sin(uv.getY(j)*Math.PI);
      return {POSITION:accessor(offset,3,34962)};
    });
  }
  json.meshes.push(mesh);
}
const time=[],weights=[];
for(let j=0;j<=220;j++){
  const t=j/60;
  time.push(t);
  for(let i=0;i<7;i++){
    const age=t-.18-.392*i;
    weights.push(age<0||age>1?0:Math.exp(-3.7*age)*Math.sin(65*age));
  }
}
json.animations.push({name:'Seven plucks',
  samplers:[{input:accessor(Float32Array.from(time)),output:accessor(Float32Array.from(weights)),interpolation:'LINEAR'}],
  channels:[{sampler:0,target:{node:2,path:'weights'}}]});
const raw=Buffer.from(JSON.stringify(json)),info=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4,32)]);
const head=values=>Buffer.from(Uint32Array.from(values).buffer);
const size=json.buffers[0].byteLength;
const file=Buffer.concat([head([0x46546c67,2,28+info.length+size,info.length,0x4e4f534a]),info,head([size,0x004e4942]),...chunks]);
writeFileSync(path,file);
console.log('Wrote',path,file.length,'bytes');
