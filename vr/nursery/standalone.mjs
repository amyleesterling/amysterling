// Offline, deterministic mobile GLBs. Run from this folder with Node,
// @gltf-transform/core, meshoptimizer and sharp installed. No Draco,
// simplifier, extra texture decoding or hand-retargeting in the headset.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptSimplifier as simplify} from 'meshoptimizer';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import sharp from 'sharp';
// The densest feather meshes use a fresh atlas after simplification.
// Preserving every existing chart would more than triple their vertex count.
const repack=new Set('sinokid theri therikid pepper cinnamon chick honey fern pip microkid'.split(' '));
const assets=process.argv[2]||'assets';
const {irises}=await import(pathToFileURL(join(assets,'..','irises.js')));
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
await simplify.ready;
await mkdir(join(assets,'mobile'),{recursive:true});
const budgets={argentino:13300,patago:13500,dread:10500,amber:25700,cobalt:25600,pepper:12300,cinnamon:12300,honey:8450,
 dead_tree_trunk:2470,rock_moss_set_01:440,
 buttress:3200,magnolia:4600,cycad:5300,field_fern:510,
 maia:13600,maiakid:3490,therikid:8500,theri:14600,micro:11000,microkid:8200,
 pachy:12900,pachykid:8400,runner:14500,stripe:9200,crest:14600,chick:8900,
 sinokid:6200,sorrel:13400,fern:8400,pip:8300,psitta:12900,
 para:14700,parakid:8200,spino:15800,spinokid:9100,deino:14700,deinokid:8200,
 stego:14700,stegokid:8300,brachio:15900,brachiokid:8100,anky:15100,ankykid:8400,
 frill:17100,calf:8800,sino:8600,psittakid:6400,dilo:14400,dilokid:7800};
for(const [name,budget] of Object.entries(budgets)){
 if(process.argv.length>3&&!process.argv.slice(3).includes(name))continue;
 const rig=!!irises[name],adult=name==='amber'||name==='cobalt';
 const bill=name==='deino'||name==='deinokid';
 const path=name==='field_fern'?join(assets,'../../cretaceous/assets/fern.glb'):join(assets,rig?'rigs':'',name+'.glb');
 const doc=await io.read(path);
 const root=doc.getRoot(),bones=root.listSkins()[0]?.listJoints().map(n=>n.getName());
 const color=root.listMaterials().map(m=>m.getBaseColorTexture());
 for(const tex of root.listTextures()){
   const limit=color.includes(tex)?(adult?1024:rig?768:512):512;
   const image=sharp(tex.getImage()).resize(limit,limit,{fit:'inside',withoutEnlargement:true});
   const data=await (tex.getMimeType()==='image/png'?image.png():tex.getMimeType()==='image/webp'?image.webp({quality:88}):image.jpeg({quality:90,mozjpeg:true})).toBuffer();
   tex.setImage(new Uint8Array(data));
 }
 let initial=0,total=0;
 // Both sides of Sorrel's new material seam must keep the exact same
 // points. A pair of independent simplifications can leave pinholes.
 const border=new Set(),keyAt=(p,i)=>p[i]+','+p[i+1]+','+p[i+2];
 if(name==='sorrel'){
   const seen=new Map();
   for(const prim of root.listMeshes()[0].listPrimitives()){
     const p=prim.getAttribute('POSITION').getArray();
     for(let j=0;j<p.length;j+=3){
       const key=keyAt(p,j);
       if(seen.has(key)&&seen.get(key)!==prim)border.add(key);
       seen.set(key,prim);
     }
   }
 }
 for(const mesh of root.listMeshes())for(const prim of mesh.listPrimitives()){
   const get=k=>prim.getAttribute(k)?.getArray();
   const p=get('POSITION'),n=get('NORMAL'),uv=get('TEXCOORD_0');
   const joints=get('JOINTS_0'),w=get('WEIGHTS_0'),lip=get('_LIP');
   const indices=Uint32Array.from(prim.getIndices().getArray()),count=p.length/3;
   const locks=new Uint8Array(count);
   // Surface normals, UVs and the actual influence of every moving joint.
   // Never interpolate joint indices or merge the two edges of a lip.
   // meshoptimizer accepts 32 attributes. For the long-necked
   // adult, adjacent vertebrae share a cost channel only. All
   // original joint IDs and weights survive on every chosen vertex.
   const tags=(bones??[]).map(n=>name==='sorrel'?
     n.replace(/(InnerToe|CentreToe|OuterToe)$/,'Toes').replace(/SickleTip$/,'Sickle')
       .replace(/Primary[ABC]$/,'Fan').replace(/Secondary[ABC]$/,'Forearm'):
     bones.length>27&&/^Cervical/.test(n)?'cervical':n);
   const jointIndex=tags.map(n=>[...new Set(tags)].indexOf(n));
   const features=5+new Set(tags).size;
   const a=new Float32Array(features*count);
   const weights=[.006,.006,.006,.135,.135,...Array(features-5).fill(.022)];
   const jaw=bones?.indexOf('Jaw'),edges=new Map();
   for(let i=0;i<count;i++){
     const off=i*features;
     for(let k=0;k<3;k++)a[off+k]=n[i*3+k];
     a[off+3]=uv[2*i];a[off+4]=uv[2*i+1];
     if(!bones)continue;
     for(let k=4*i;k<4*i+4;k++)if(w[k])a[off+5+jointIndex[joints[k]]]+=w[k];
     const [x,y,z]=p.subarray(i*3,i*3+3);
     const eyes=irises[name];
     if([0,5].some(k=>Math.hypot(x-eyes[k],y-eyes[k+1],z-eyes[k+2])<.041))locks[i]=1;
     if(y<.004||lip?.[i]>.05)locks[i]=1;
     if(name==='sorrel'&&border.has(keyAt(p,i*3)))locks[i]=1;
     // The surface of the bill is cut along the same measured lip
     // crease in both LODs. Keep its original vertices and UV islands.
     if(bill&&z>.66&&y>.725)locks[i]=1;
     if(adult){
       const key=x+','+y+','+z,prev=edges.get(key);
       if(prev!==undefined&&Math.abs(a[prev*features+5+jaw]-a[off+5+jaw])>.00001){
         locks[i]=locks[prev]=1;
       }else edges.set(key,i);
     }
   }
   // Collapsing through UV seams paints stripes across the feathers
   // of the two Deinocheirus models, especially on the face.
   const target=name==='sorrel'?(mesh.getName()==='Wing_feathers'?8600:prim===mesh.listPrimitives()[0]?budget:4200):budget;
   const [next]=simplify.simplifyWithAttributes(indices,p,3,a,features,weights,locks,
     Math.min(indices.length,target*3),bill?.008:rig?.032:.065,
     rig&&!repack.has(name)?['RegularizeLight']:['Permissive','RegularizeLight']);
   const deltas=prim.listTargets().flatMap(t=>t.listAttributes());
   if(deltas.some(a=>a.getCount()!==count))throw Error('Invalid shape key for '+name);
   const [remap,size]=simplify.compactMesh(next);
   if(!size)throw Error('Empty mesh '+name);
   initial+=indices.length/3;total+=next.length/3;
   for(const attr of new Set([...prim.listAttributes(),...deltas])){
     const array=attr.getArray(),width=attr.getElementSize();
     const out=new array.constructor(size*width);
     // compactMesh omits dropped trailing vertices. Reading past its
     // remap would write the last source vertex into output vertex zero.
     for(let i=0;i<remap.length;i++)if(remap[i]!==0xffffffff){
       out.set(array.subarray(i*width,(i+1)*width),remap[i]*width);
     }
     attr.setArray(out);
   }
   // Cutting the original jaw interpolates normals. Renormalize the
   // result and clear unused influences on the exported mobile rig.
   const normals=get('NORMAL'),ids=get('JOINTS_0'),powers=get('WEIGHTS_0');
   for(let index=0;index<normals.length;index+=3){
     const len=Math.hypot(normals[index],normals[index+1],normals[index+2]);
     if(len)for(let j=0;j<3;j++)normals[index+j]/=len;
     else normals[index+1]=1;
   }
   if(ids)for(let index=0;index<ids.length;index++)if(!powers[index])ids[index]=0;
   prim.getIndices().setArray(size<65535?Uint16Array.from(next):next);
 }
 console.log(name,initial,'→',total);
 await io.write(join(assets,'mobile',name+'.glb'),doc);
}
const names=[...repack].filter(n=>process.argv.length<=3||process.argv.slice(3).includes(n));
if(names.length){
 const {execFileSync}=await import('node:child_process');
 execFileSync('python3',[join(assets,'..','mobile_uv.py'),assets,join(assets,'mobile'),...names],{stdio:'inherit'});
}
if(process.argv.length<=3)for(const id of ['coast_Diffuse','coast_nor_gl']){
 await sharp(join(assets,id+'.webp')).resize(1024).webp({quality:90}).toFile(join(assets,'mobile',id+'.webp'));
}
