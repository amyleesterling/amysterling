// Run as a browser module from the nursery. Both production mesh budgets
// must have intact UVs, articulated tissue and independently callable clones.
import {load} from './families.js?v=coast2';
// Capture and playback tools may load a different revision URL.
import {voiceJaw} from './vocal-jaws.js?v=coast2';
import {duplicate} from './wildlife.js?v=coast2';
import {Vector3} from 'three';

const mouths='crest chick patago argentino dread anky maia maiakid pachy pachykid theri therikid dilo dilokid micro microkid sino sinokid ankykid honey pepper cinnamon para parakid spino spinokid pip fern sorrel stego stegokid frill calf brachio brachiokid psitta psittakid runner stripe'.split(' ');
let count=0;
for(const folder of ['rigs','mobile'])for(const name of mouths){
 const src=await load('assets/'+folder+'/'+name),copy=duplicate(src).scene;
 const skull=src.scene.getObjectByName('Skull');
 const mouth=src.scene.getObjectByName(name+' throat'),other=copy.getObjectByName(name+' throat');
 const check=(ok,why)=>{if(!ok)throw Error(folder+'/'+name+' '+why)};
 check(mouth&&other&&!mouth.visible&&!other.visible,'mouth open at rest');
 const {map,normalMap}=mouth.material;
 check(map?.image?.width>=512&&normalMap?.image?.width===map.image.width,'missing detail maps');
 for(const m of [mouth,src.scene.getObjectByProperty('isSkinnedMesh',true)]){
   for(const a of Object.values(m.geometry.attributes)){
     check(a.count===m.geometry.attributes.position.count&&a.array.every(Number.isFinite),'invalid attribute');
   }
   check(m.geometry.index.array.every(i=>i<m.geometry.attributes.position.count),'invalid face');
 }
 const {uv,position}=mouth.geometry.attributes;
 const bite=src.scene.getObjectByName(name+' interlocking bite');
 if(name.startsWith('spino')){
   check(bite&&bite.visible&&bite.skeleton===mouth.skeleton,'bite detached from head');
   const hinge=mouth.skeleton.bones.findIndex(b=>b.name==='Mandible');
   const {skinWeight:w,skinIndex:b}=bite.geometry.attributes;
   const rows=new Set();
   for(let i=0;i<w.count;i++){
     check(b.getY(i)===hinge&&[0,1].includes(w.getY(i)),'enamel stretched between jaws');
     rows.add(w.getY(i));
   }
   check(rows.size===2,'missing tooth row');
 }
 const seen=new Set();
 for(let i=0;i<uv.count;i++)seen.add(Math.floor(2*uv.getX(i))+2*Math.floor(2*uv.getY(i)));
 check([0,1,2].every(i=>seen.has(i)),'unmapped mouth');
 let last=0;
 for(const [t,level] of [0,.56,1,0].entries()){
   voiceJaw(skull,level);src.scene.updateMatrixWorld(true);
   check(mouth.visible===!!level&&!other.visible,'clone crosstalk');
   let displacement=0;
   const v=new Vector3(),rest=new Vector3();
   for(let i=0;i<position.count;i+=5){
     rest.fromBufferAttribute(position,i);mouth.getVertexPosition(i,v);
     displacement=Math.max(displacement,v.distanceTo(rest));
   }
   check(level?displacement>last+.0001:displacement<.0001,'invalid motion on step '+t);
   last=displacement;
 }
 voiceJaw(copy.getObjectByName('Skull'),1);
 check(other.visible&&!mouth.visible,'silent original');
 const used=new Set();
 for(const graph of [copy,src.scene])graph.traverse(m=>{
   if(!m.material)return;
   used.add(m.geometry);used.add(m.material);
   if(m.skeleton)used.add(m.skeleton);
   for(const x of Object.values(m.material))if(x?.isTexture)used.add(x);
 });
 used.forEach(v=>v.dispose());
 count++;
}
console.log(count+' textured jaw rigs and their clones passed');
