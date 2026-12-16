import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';
import sharp from 'sharp';
import {mkdirSync} from 'node:fs';
mkdirSync('unposed',{recursive:true});
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const id of process.argv.slice(2)) {
 const doc=await io.read('models/'+id+'/'+id+'.glb');
 doc.createExtension(EXTTextureWebP).setRequired(true);
 const mat=doc.getRoot().listMaterials()[0];
 for (const t of doc.getRoot().listTextures()){
  const base=t===mat.getBaseColorTexture(),hero=id==='maribel';
  const n=hero?(base?2048:1536):(base?1536:768);
  t.setImage(await sharp(t.getImage()).resize(n,n).webp({quality:hero?(base?95:87):(base?90:78)}).toBuffer()).setMimeType('image/webp');
 }
 await io.write('unposed/'+id+'.glb',doc);
}
