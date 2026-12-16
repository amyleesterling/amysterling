// Node 24. Pose Ondine's shipped skin with the live rig and play both
// offline clips. Inspect all UV splits, both forelimbs and both flukes.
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
const [body]=horse.meshes;
const bones=body.skeleton.bones,names=bones.map(b=>b.name);
assert.equal(names.length,57);
assert.equal(names.filter(n=>n.endsWith('_Hoof')).length,2);
assert(!names.some(n=>n.startsWith('Hind')));
assert.equal(names.filter(n=>n.startsWith('Swim')).length,14);
for(const lobe of ['High','Low'])assert.equal(names.filter(n=>n.startsWith('Fluke'+lobe)).length,6);
const used=new Set(),point=new T.Vector3(),other=point.clone();
const {position,skinWeight:w,skinIndex:j,_zone:zone}=body.geometry.attributes;
const indices=body.geometry.index.array;
assert(zone.count===position.count&&zone.normalized);
assert(w.normalized&&w.array instanceof Uint16Array);
const all=Array.from({length:position.count},(_,i)=>new T.Vector3().fromBufferAttribute(position,i));
const transformed=all.map(()=>new T.Vector3());
const copies=new Map(),tips=[];
let duplicates=0;
for(let i=0;i<position.count;i++){
  const key=all[i].toArray().join(',');
  const first=copies.get(key);
  if(first===undefined)copies.set(key,i);
  else duplicates++;
  let total=0;
  for(let k=0;k<4;k++){
    const weight=w.getComponent(i,k),bone=j.getComponent(i,k);
    total+=weight;
    if(weight>0)used.add(names[bone]);
    // Equality of every weight and joint implies identical positions at
    // a split vertex under *any* combination of the joint transforms.
    if(first!==undefined){
      assert.equal(weight,w.getComponent(first,k),'weight mismatch at UV split');
      assert.equal(bone,j.getComponent(first,k),'joint mismatch at UV split');
    }
  }
  assert(Math.abs(total-1)<1e-6);
  if(first===undefined&&(all[i].y<.246||all[i].z< -1.14||all[i].z>.99||i%61===0))tips.push(i);
}
assert(duplicates>12000);
for(const name of names.slice(1))assert(used.has(name),'unused joint '+name);
const edges=[];
for(let i=0;i<indices.length;i+=3)for(let k=0;k<3;k++){
  const a=indices[i+k],b=indices[i+(k+1)%3];
  const d=all[a].distanceTo(all[b]);
  if(d>=.0017&&a<b)edges.push([a,b,d]);
}
let high=1,low=1,radius=0,count=0;
function checkShape(){
  for(let i=0;i<position.count;i++){
    const v=body.getVertexPosition(i,transformed[i]);
    radius=Math.max(radius,v.distanceTo(body.boundingSphere.center));
  }
  for(const [a,b,d] of edges){
    const ratio=transformed[a].distanceTo(transformed[b])/d;
    low=Math.min(low,ratio);
    high=Math.max(high,ratio);
  }
  count+=edges.length;
}
const limits=new T.Box3();
const lower=bones[names.indexOf('FlukeLow5')],upper=bones[names.indexOf('FlukeHigh5')];
let lowest=Infinity,clipLow=Infinity;
for(let i=0;i<660;i++){
  const t=i/10,phase=i>=600?(i-600)/59:0;
  const lift=4*phase*(1-phase),tuck=Math.sin(Math.PI*phase);
  const height=lift*horse.height*.69+.38+.19*Math.sin(t*1.8);
  horse.update(t,{turn:.46*Math.cos(t*2),run:i>=300?1:0,tuck,rest:t%10});
  horse.root.rotation.x=-.31*Math.sin(2*Math.PI*phase);
  horse.root.updateMatrixWorld(true);
  for(const k of tips){
    body.getVertexPosition(k,point).applyMatrix4(body.matrixWorld);
    lowest=Math.min(lowest,point.y+height);
  }
  limits.expandByPoint(upper.getWorldPosition(point));
  assert(lower.getWorldPosition(other).distanceTo(point)>.35,'lobes collided');
  assert(Number.isFinite(horse.mouth.getWorldPosition(point).y));
}
horse.root.rotation.x=0;
const poses=[{},{run:1},{turn:.46},{turn:-.46},{tuck:1},{graze:1},{bow:1},{pet:1},{reach:1},{lift:1}];
for(const state of poses)for(const t of [.48,1.19,2.37]){
  horse.update(t,state);
  horse.root.updateMatrixWorld(true);
  checkShape();
}
const mixer=new T.AnimationMixer(horse.root);
for(const clip of clips){
  const action=mixer.clipAction(clip);
  action.play();
  for(let k=0;k<128;k++){
    mixer.setTime(clip.duration*k/128);
    horse.root.updateMatrixWorld(true);
    for(const i of tips){
      body.getVertexPosition(i,point);
      clipLow=Math.min(clipLow,point.y*horse.height);
    }
    if(k%32===0)checkShape();
  }
  action.stop();
}
console.log(names.length,'joints,',duplicates,'coincident vertices,',count,'edge samples',low.toFixed(3),high.toFixed(3));
console.log('Sphere radius',radius.toFixed(3),'fluke sweep',limits.getSize(point).toArray().map(v=>+v.toFixed(2)));
console.log('Minimum clearance in metres (game, clips)',lowest.toFixed(3),clipLow.toFixed(3));
assert(lowest>0&&clipLow>0,'fin grazes the floor');
assert(limits.getSize(point).x>.35&&point.y>.30,'missing swim stroke');
assert(radius<=body.boundingSphere.radius,'tail outside bounding sphere');
assert(high<1.6&&low>.48,'fold or stretch at a joint');
