// Optional offline conversion. Inputs are unpacked original Meshy artifacts.
// Run from a directory with models/<id>/<id>.glb and an empty assets/ folder.
import {weld,simplify,prune} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions';
import sharp from 'sharp';

function forward(prim){
 // The portrait looks back across the shoulder. Align the legs to +Z, then
 // unwind the neck gradually so the head and crown can follow their bone.
 const p=prim.getAttribute('POSITION'),n=prim.getAttribute('NORMAL');
 const h=p.getMax([])[1]-p.getMin([])[1],low=p.getMin([])[1],s=u=>Math.max(0,Math.min(1,u));
 for(let i=0;i<p.getCount();i++){
   let [x,y,z]=p.getElement(i,[]);x=x/h+.248;z=z/h-.02;y=(y-low)/h;
   const u=s((y-.48)/.19)*s((-.969*x+.248*z+.22)/.16),a=1.32-1.23*u*u*(3-2*u);
   const rotate=([x,y,z])=>[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)];
   p.setElement(i,rotate([x,y,z]));n.setElement(i,rotate(n.getElement(i,[])));
 }
}
const ratios={fir:.106,sakura:.19,duckling:.19,gate:.36,palace:.36};
async function reduce(doc,id,prim){
 await doc.transform(weld());
 const uv=prim.getAttribute('TEXCOORD_0').getArray();
 const foliage=['sakura','fir','duckling'].includes(id);
 const simplifier=foliage?{...MeshoptSimplifier,
  simplify:(indices,points,stride,count,error)=>MeshoptSimplifier.simplifyWithAttributes(
    indices,points,stride,uv,2,[.08,.08],null,count,error,['Permissive','Prune'])
 }:MeshoptSimplifier;
 await doc.transform(simplify({simplifier,ratio:ratios[id],error:foliage?.036:.004}),prune());
}

await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
for(const id of ['sprinkles','mallow','pip','solstice',...Object.keys(ratios)]){
 const doc=await io.read('models/'+id+'/'+id+'.glb');
 const prim=doc.getRoot().listMeshes()[0].listPrimitives()[0];
 if(id==='sprinkles')forward(prim);
 if(ratios[id])await reduce(doc,id,prim);
 doc.createExtension(EXTTextureWebP).setRequired(true);
 const mat=doc.getRoot().listMaterials()[0],size=id==='duckling'?512:ratios[id]?1024:1536;
 for(const t of doc.getRoot().listTextures()){
   const n=t===mat.getBaseColorTexture()?size:size/2;
   t.setImage(await sharp(t.getImage()).resize(n,n).webp({quality:n>=1024?90:78}).toBuffer()).setMimeType('image/webp');
 }
 await io.write('assets/'+id+'.glb',doc);
}
