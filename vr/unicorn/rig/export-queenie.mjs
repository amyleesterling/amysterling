// Rebuild the portable, editable Queenie from her actual game sculpt.
// Node 22.15+ from any directory, no npm, browser or network connection.
//   node rig/export-queenie.mjs [path/to/queenie.glb]
import {registerHooks} from 'node:module';
import {deflateSync,crc32} from 'node:zlib';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
registerHooks({resolve(name,c,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,c);
}});
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three');
const {keeper}=await import('../sand-keeper.js');
const {sapphire}=await import('../queen-enamel.js');
const {mesh,stage,pose}=keeper(new T.Group(),{},false);
const g=mesh.geometry,attr=g.attributes,bones=mesh.skeleton.bones;
const {round,min,max,hypot,sin,cos,PI}=Math;
const u32=(val,be=false)=>{
  const b=Buffer.alloc(4);be?b.writeUInt32BE(val):b.writeUInt32LE(val);return b;
};
function png({data,width,height}){
  const chunk=(name,data)=>{
    const b=Buffer.concat([Buffer.from(name),data]);
    return Buffer.concat([u32(data.length,true),b,u32(crc32(b),true)]);
  };
  const hdr=Buffer.concat([u32(width,true),u32(height,true),Buffer.from([8,6,0,0,0])]);
  const rows=Buffer.alloc(height*(1+4*width));
  for(let j=0;j<height;j++)rows.set(data.subarray(4*width*j,4*width*(j+1)),j*(4*width+1)+1);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',hdr),
    chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]);
}
// A seamless microscopic pebble finish substitutes for the engine's
// view-dependent shader in editors that implement the glTF PBR model.
function pores(){
  const w=256,n=w*w,h=new Float32Array(n),data=new Uint8Array(4*n);
  const at=(x,y)=>((y+w)%w)*w+(x+w)%w;
  let seed=26025;
  function rnd(){return ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296}
  for(let i=0;i<3347;i++){
    const x=w*rnd(),y=w*rnd(),r=1.03+1.74*rnd(),height=.133+.311*rnd();
    for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){
      const a=round(x)+u,b=round(y)+v;
      const f=max(0,1-((x-a)**2+(y-b)**2)/(r*r));
      h[at(a,b)]+=height*f*f;
    }
  }
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
    const u=h[at(x-1,y)]-h[at(x+1,y)],v=h[at(x,y-1)]-h[at(x,y+1)];
    const d=127.5/hypot(u,v,1);
    data.set([round(127.5+u*d),round(127.5+v*d),round(127.5+d),255],at(x,y)*4);
  }
  return {data,width:w,height:w};
}
const doc={
  asset:{version:'2.0',generator:'Cloudberry Vale • Queenie, the queen of Silk Sail Bay'},
  scene:0,scenes:[{name:'Queenie',nodes:[0,1]}],
  nodes:[{name:'Silk Sail Bay',children:[2]},{name:'Queenie',skin:0,mesh:0}],
  meshes:[{name:'Coral and moon pearls',weights:[0,0],extras:{targetNames:['Blink','Lid arc']},primitives:[]}],
  skins:[],animations:[],accessors:[],bufferViews:[],buffers:[{byteLength:0}],
  extensionsUsed:['KHR_materials_clearcoat','KHR_materials_iridescence'],
  samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497},
    {magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}],
  images:[],textures:[],materials:[]
};
const binary=[];
function append(list,o){list.push(o);return list.length-1}
function block(data,target){
  const length=doc.buffers[0].byteLength;
  const buf=Buffer.from(data.buffer,data.byteOffset,data.byteLength);
  const pad=Buffer.alloc((4-buf.length%4)%4);
  binary.push(buf,pad);
  doc.buffers[0].byteLength+=buf.length+pad.length;
  return append(doc.bufferViews,{buffer:0,byteOffset:length,byteLength:buf.length,target});
}
function data(a,size,options={}){
  const componentType=a instanceof Uint16Array?5123:a instanceof Uint8Array?5121:5126;
  const record={componentType,count:a.length/size,type:({1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'})[size]};
  if(options.normalized)record.normalized=true;
  if(options.range){
    record.min=Array(size).fill(Infinity);record.max=Array(size).fill(-Infinity);
    for(let i=0;i<a.length;i++){
      record.min[i%size]=min(record.min[i%size],a[i]);
      record.max[i%size]=max(record.max[i%size],a[i]);
    }
  }
  if(options.morph){
    const ids=[],delta=[];
    for(let i=0;i<a.length;i+=3)if(a[i]||a[i+1]||a[i+2]){
      ids.push(i/3);delta.push(a[i],a[i+1],a[i+2]);
    }
    if(ids.length)record.sparse={count:ids.length,indices:{componentType:5123,
      bufferView:block(Uint16Array.from(ids))},values:{bufferView:block(Float32Array.from(delta))}};
  }else record.bufferView=block(a,options.target);
  return append(doc.accessors,record);
}
for(const [i,[image,name]] of [[pores(),'Glazed coral'],[sapphire(384).image,'Sapphire iris']].entries()){
  const view=block(png(image));
  doc.images.push({name,bufferView:view,mimeType:'image/png'});
  doc.textures.push({sampler:i,source:i});
}
const materials=[
  ['Vermilion glaze',.268,.053,.42],['Cultured pearls',.205,.104,.73],
  ['Chased gold',.217,.546,.354],['Turquoise',.123,.314,.83],
  ['Sapphire eyes',.22,.0,.19],['Smile',.754,0,.0],['Tongue',.434,0,.159]
];
for(const [i,[name,roughnessFactor,metallicFactor,clearcoatFactor]] of materials.entries()){
  const props={metallicFactor,roughnessFactor};
  const mat={name,pbrMetallicRoughness:props,doubleSided:true,extensions:{
    KHR_materials_clearcoat:{clearcoatFactor,clearcoatRoughnessFactor:.187}
  }};
  if(i===0)mat.normalTexture={index:0,scale:.36};
  if(i===1)mat.extensions.KHR_materials_iridescence={iridescenceFactor:.342,iridescenceIor:1.34,
    iridescenceThicknessMaximum:351};
  if(i===2)mat.emissiveFactor=[.096,.036,.007];
  if(i===1)mat.emissiveFactor=[.046,.031,.026];
  if(i===4){
    props.baseColorTexture={index:1};
    mat.emissiveTexture={index:1};mat.emissiveFactor=[.27,.27,.29];
  }
  doc.materials.push(mat);
  // Each PBR primitive uses only its own vertices. Editors may split the
  // materials into separate meshes without duplicating the entire crab.
  const lookup=new Map(),original=[],indices=[];
  for(let k=0;k<g.index.count;k++){
    const id=g.index.getX(k);
    if(attr.finish.getX(id)!==i)continue;
    if(!lookup.has(id))lookup.set(id,append(original,id));
    indices.push(lookup.get(id));
  }
  function remap(src,Type=Float32Array,adapt=x=>x){
    const count=src.itemSize,out=new Type(original.length*count);
    original.forEach((id,row)=>{
      for(let j=0;j<count;j++)out[count*row+j]=adapt(src.array[count*id+j],id,j);
    });
    return out;
  }
  const map=(src,Type,adapt,options)=>data(remap(src,Type,adapt),src.itemSize,{target:34962,...options});
  // RGBA keeps each vertex four-byte aligned. The two integer skin
  // weights sum exactly to 65535 even at a half-way rounding boundary.
  const colors=new Uint8Array(4*original.length),weights=new Uint16Array(4*original.length);
  original.forEach((id,row)=>{
    for(let j=0;j<3;j++)colors[4*row+j]=round(255*min(attr.color.array[3*id+j],1));
    colors[4*row+3]=255;
    const w=round(65535*attr.skinWeight.getX(id));
    weights[4*row]=w;weights[4*row+1]=65535-w;
  });
  const attributes={
    POSITION:map(attr.position,Float32Array,undefined,{range:true}),
    NORMAL:map(attr.normal),
    COLOR_0:data(colors,4,{normalized:true,target:34962}),
    JOINTS_0:map(attr.skinIndex,Uint8Array,(b,id,j)=>weights[lookup.get(id)*4+j]?b:0),
    WEIGHTS_0:data(weights,4,{normalized:true,target:34962})
  };
  if(i===0||i===4)attributes.TEXCOORD_0=map(attr.uv);
  if(i===0){
    // Explicit tangent frames keep the pores aligned in standalone
    // editors, including poles where a UV derivative may be zero.
    g.computeTangents();
    const a=g.attributes.tangent,v=new T.Vector3(),normal=new T.Vector3();
    for(const id of original){
      v.fromBufferAttribute(a,id);
      if(v.lengthSq()>.99&&Number.isFinite(v.lengthSq()))continue;
      normal.fromBufferAttribute(attr.normal,id);
      v.set(Math.abs(normal.x)<.8?1:0,Math.abs(normal.x)<.8?0:1,0).cross(normal).normalize();
      a.setXYZW(id,v.x,v.y,v.z,1);
    }
    attributes.TANGENT=map(a);
  }
  const targets=g.morphAttributes.position.map((p,k)=>({
    POSITION:data(remap(p),3,{range:true,morph:true}),
    NORMAL:data(remap(g.morphAttributes.normal[k]),3,{morph:true})
  }));
  doc.meshes[0].primitives.push({attributes,targets,material:i,
    indices:data(Uint16Array.from(indices),1,{target:34963})});
}
const bind=new Float32Array(16*bones.length);
for(const [i,b] of bones.entries()){
  const node={name:b.name,translation:b.position.toArray()};
  if(b.children.length)node.children=b.children.map(c=>2+c.idInSkin);
  doc.nodes.push(node);
  mesh.skeleton.boneInverses[i].toArray(bind,i*16);
}
doc.skins.push({name:'Queenie',skeleton:2,joints:bones.map((_,i)=>2+i),inverseBindMatrices:data(bind,16)});

function clip(name,duration,placement){
  const n=round(duration*40),keys=Float32Array.from({length:n+1},(_,i)=>i*duration/n);
  const time=data(keys,1,{range:true});
  const tracks=new Map(),samplers=[],channels=[];
  function sample(node,path,packed){
    const key=node+' '+path;
    if(!tracks.has(key))tracks.set(key,{node,path,width:packed.length,rows:[]});
    tracks.get(key).rows.push(packed);
  }
  for(let i=0;i<=n;i++){
    const t=keys[i],wave=name==='Royal wave'?t-.264:10,splash=name==='Sea splash'?t-.259:10;
    const look=.33*sin(2*PI*t/duration)*sin(PI*t/duration);
    pose(1.791+t,placement?.876+t:8,wave,splash,look,false);
    sample(0,'translation',[stage.position.x,0,stage.position.z-1.146]);
    sample(0,'rotation',stage.quaternion.toArray());
    sample(1,'weights',mesh.morphTargetInfluences.slice());
    for(const [j,b] of bones.entries()){
      sample(j+2,'rotation',b.quaternion.toArray());
      sample(j+2,'translation',b.position.toArray());
      sample(j+2,'scale',b.scale.toArray());
    }
  }
  const a=new T.Quaternion(),b=new T.Quaternion();
  for(const {node,path,width,rows} of tracks.values()){
    if(!rows.some(r=>r.some((v,j)=>Math.abs(v-rows[0][j])>1e-6)))continue;
    const points=new Float32Array((n+1)*width);
    rows.forEach((row,i)=>{
      const mix=placement?0:T.MathUtils.smoothstep(keys[i],duration-.547,duration-.001);
      if(path==='rotation'){
        a.fromArray(row).slerp(b.fromArray(rows[0]),mix).normalize().toArray(points,i*4);
      }else{
        row.forEach((v,j)=>points[i*width+j]=v+mix*(rows[0][j]-v));
      }
    });
    const output=data(points,path==='weights'?1:width);
    const sampler=append(samplers,{input:time,output,interpolation:'LINEAR'});
    channels.push({sampler,target:{node,path}});
  }
  doc.animations.push({name,samplers,channels});
}
clip('Pearl tide',4.17,false);
clip('Royal wave',3.28,false);
clip('Sea splash',3.16,false);
clip('Scuttle forward',1.844,true);

const json=Buffer.from(JSON.stringify(doc)),pad=Buffer.alloc((4-json.length%4)%4,32);
const bin=Buffer.concat(binary),length=28+json.length+pad.length+bin.length;
const file=Buffer.concat([Buffer.from('glTF'),u32(2),u32(length),u32(json.length+pad.length),
  Buffer.from('JSON'),json,pad,u32(bin.length),u32(0x004e4942),bin]);
export const queenGLB=file;
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  writeFileSync(process.argv[2]||'Queenie.glb',file);
  console.log(file.length,'bytes,',bones.length,'joints,',g.index.count/3,'triangles,',doc.animations.length,'clips');
}
