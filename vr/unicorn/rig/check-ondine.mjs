// Node 24. Exercise the actual skinned vertices in the game, including
// both UV copies of the cut, the forearms and the distal fin joints.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

const here=name=>new URL(name,import.meta.url);
registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:here('../../cretaceous/assets/three.module.js').href};
  return next(name,context);
}});
const T=await import('three');
const {GLTFLoader}=await import('../../cretaceous/assets/GLTFLoader.js');
const {ondine}=await import('../ondine.js');
let clips;
const horse=await ondine({async loadAsync(uri){
  const data=fs.readFileSync(process.argv[2]||here('../'+uri.split('?')[0]));
  const size=data.readUInt32LE(12),json=JSON.parse(data.subarray(20,20+size));
  // Skip texture decoding only for this in-memory copy.
  for(const m of json.materials){
    delete m.normalTexture;delete m.pbrMetallicRoughness.baseColorTexture;
    delete m.pbrMetallicRoughness.metallicRoughnessTexture;
  }
  delete json.images;delete json.textures;
  data.fill(32,20,20+size);data.write(JSON.stringify(json),20);
  const model=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  clips=model.animations;
  return model;
}});
assert.deepEqual(clips.map(a=>a.name),['Swim','Dive']);
for(const clip of clips)for(const {values,times} of clip.tracks){
  const width=values.length/times.length;
  for(let i=0;i<width;i++)assert(Math.abs(values[i]-values[values.length-width+i])<1e-5,'clip discontinuity');
}
const [body,tail]=horse.meshes;
const bones=body.skeleton.bones,names=bones.map(b=>b.name);
assert.equal(names.filter(n=>n.endsWith('_Hoof')).length,2);
assert(!names.some(n=>n.startsWith('Hind')));
assert.equal(names.filter(n=>n.startsWith('Swim')).length,12);
assert.equal(names.filter(n=>n.startsWith('Fluke')).length,8);
const used=new Set(),p=new T.Vector3(),q=p.clone();
for(const m of horse.meshes){
  const {position,skinWeight:w,skinIndex:j}=m.geometry.attributes;
  for(let i=0;i<position.count;i++){
    assert(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-5);
    for(let k=0;k<4;k++)if(w.getComponent(i,k)>0)used.add(names[j.getComponent(i,k)]);
  }
}
for(const name of names.slice(1))if(name!=='Crest')assert(used.has(name),'unused joint '+name);
function seam(m){
  const pos=m.geometry.attributes.position;
  return Array.from({length:pos.count},(_,i)=>i).filter(i=>Math.abs(pos.getZ(i)+.052)<1e-6);
}
const front=seam(body),rear=seam(tail);
const join=rear.map(i=>{
  p.fromBufferAttribute(tail.geometry.attributes.position,i);
  const j=front.find(k=>q.fromBufferAttribute(body.geometry.attributes.position,k).distanceTo(p)<1e-6);
  assert.notEqual(j,undefined,'missing cut vertex');
  return [i,j];
});
assert(join.length>60);
const limits=new T.Box3();
let gap=0,lowest=Infinity;
for(let i=0;i<660;i++){
  const t=i/10,run=i>=300?1:0,leap=i>=600;
  horse.update(t,{turn:.4*Math.cos(t*2),run,tuck:leap?.75:0});
  horse.root.updateMatrixWorld(true);
  for(const [a,b] of join){
    tail.getVertexPosition(a,p);body.getVertexPosition(b,q);
    gap=Math.max(gap,p.distanceTo(q)*horse.height);
  }
  const fins=horse.meshes[2];
  for(let j=0;j<fins.geometry.attributes.position.count;j+=13){
    fins.getVertexPosition(j,p);
    if(!leap)lowest=Math.min(lowest,p.y*horse.height+.38+.19*Math.sin(t*1.8));
  }
  limits.expandByPoint(bones[names.indexOf('FlukeHigh3')].getWorldPosition(p));
  assert(Number.isFinite(horse.mouth.getWorldPosition(q).y));
}
assert(lowest>0,'fin touches the sand');
assert(gap<.00001,'visible opening at the waist');
assert(limits.getSize(p).x>.35&&p.y>.35,'no swimming stroke');
const poses=[[0,{}],[.6,{turn:.4}],[1.2,{graze:1}],[1.8,{tuck:1}],[2.4,{pet:1}],[3,{turn:-.42,bow:1}]];
for(const m of horse.meshes){
  const pos=m.geometry.attributes.position,indices=m.geometry.index.array;
  const rest=Array.from({length:pos.count},(_,i)=>new T.Vector3().fromBufferAttribute(pos,i));
  const posed=rest.map(()=>new T.Vector3());
  let stretch=1;
  for(const [t,state] of poses){
    horse.update(t,state);horse.root.updateMatrixWorld(true);
    for(let i=0;i<posed.length;i++)m.getVertexPosition(i,posed[i]);
    for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
      const a=indices[i+j],b=indices[i+(j+1)%3],d=rest[a].distanceTo(rest[b]);
      if(d>=.003)stretch=Math.max(stretch,posed[a].distanceTo(posed[b])/d);
    }
  }
  assert(stretch<(m===body?2.5:1.6),m.material.name+' local stretch '+stretch);
  console.log(m.material.name,'maximum sampled edge stretch',stretch.toFixed(2));
}
console.log('Ondine passed',bones.length,'bones,',join.length,'seam vertices,',gap.toFixed(8),'m maximum opening');
console.log('Fluke sweep (metres)',limits.getSize(p).toArray().map(x=>+x.toFixed(2)),'minimum fin height',lowest.toFixed(3));
