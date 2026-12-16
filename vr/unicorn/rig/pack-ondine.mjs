// Prepare the approved full-resolution Ondine GLB. Keep the original
// 2K coat and all geometry. Run before ballet.py. See rig/README.md.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';
import sharp from 'sharp';

const [source,destination]=process.argv.slice(2);
if(!source||!destination||source===destination)throw Error('Expected two different GLB filenames');
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc=await io.read(source);
doc.createExtension(EXTTextureWebP).setRequired(true);
const root=doc.getRoot();
const mat=root.listMaterials()[0];
for(const t of root.listTextures()){
  const base=t===mat.getBaseColorTexture(),n=base?2048:1536;
  const image=await sharp(t.getImage()).resize(n,n).webp({quality:base?97:88}).toBuffer();
  t.setImage(image).setMimeType('image/webp');
}
await io.write(destination,doc);
