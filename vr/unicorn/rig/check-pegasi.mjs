// Node 24. Exercise the same GLB skin and the same runtime controller
// as the coach on the ground, during the unfurl and in the air.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import fs from 'node:fs';
import {locomotion} from '../gait.js';
const here=path=>new URL(path,import.meta.url);
registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:here('../../cretaceous/assets/three.module.js').href};
  return next(name,context);
}});
const T=await import('three');
const {GLTFLoader}=await import('../../cretaceous/assets/GLTFLoader.js');
const {pegasus,flightFeathers}=await import('../pegasus.js');
const {wingPlan,rigWing}=await import('./pegasus-flight.js');
const v=()=>new T.Vector3();
// Check every leg key outside the game as well. The standalone GLBs
// must open with the same foot and hock poses as the in-game pair.
function checkClips({scene,animations}){
  assert.deepEqual(animations.map(c=>c.name),['Walk','Gallop','Flight','Unfurl']);
  const bones={};
  scene.traverse(b=>{if(b.isBone)bones[b.name]=b.clone(false)});
  const pose=locomotion(bones),turn=new T.Quaternion();
  const [, ,flight,unfurl]=animations;
  for(const clip of animations){
    const fly=clip===flight||clip===unfurl;
    const keys=clip.tracks.filter(t=>/^(Fore|Hind)[LR]_/.test(t.name));
    assert.equal(keys.length,20,'missing leg keys');
    const {times}=keys[0];
    for(let n=0;n<times.length;n++){
      const u=n/(times.length-1);
      const lift=clip===flight?1:u*u*(3-2*u);
      pose(fly?{air:lift,tuck:lift,time:2*Math.PI*u/3.65}:{cycle:u,walk:1,run:clip.name==='Gallop'?1:0});
      for(const key of keys){
        const bone=bones[key.name.split('.')[0]];
        turn.fromArray(key.values,n*4).normalize();
        assert(turn.angleTo(bone.quaternion)<.00002,clip.name+' mismatch at '+key.name+' '+n);
      }
    }
  }
  for(const name of ['Neck','Poll','Dock','Tail','Crest','Fringe']){
    assert(flight.tracks.some(t=>t.name===name+'.quaternion'),'missing '+name+' motion');
  }
  for(const track of flight.tracks){
    const from=unfurl.tracks.find(k=>k.name===track.name);
    const n=track.getValueSize();
    assert(from,'handoff missing '+track.name);
    for(let i=0;i<n;i++){
      assert(Math.abs(track.values[i]-from.values.at(i-n))<1e-5,'unfurl discontinuity');
      assert(Math.abs(track.values[i]-track.values.at(i-n))<1e-5,'flight loop discontinuity');
    }
  }
}

const loader={
  async loadAsync(uri){
    const buf=fs.readFileSync(here('../'+uri.split('?')[0]));
    const size=buf.readUInt32LE(12),j=JSON.parse(buf.subarray(20,20+size));
    for(const m of j.materials){
      delete m.normalTexture;
      delete m.pbrMetallicRoughness.baseColorTexture;
      delete m.pbrMetallicRoughness.metallicRoughnessTexture;
    }
    delete j.images;delete j.textures;
    buf.fill(32,20,20+size);buf.write(JSON.stringify(j),20);
    const gltf=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
    for(const mesh of gltf.scene.children){
      if(!mesh.isSkinnedMesh)continue;
      mesh.material.map={};mesh.material.normalMap={};
    }
    checkClips(gltf);
    return gltf;
  }
};
for(const id of ['dawn','dusk']){
  const horse=await pegasus(loader,id);
  const {root,meshes:[body,wing,curls]}=horse;
  assert.equal(wing.name,'FlightPlumage');
  assert.equal(curls.name,'Tresses');
  const live=flightFeathers(root);
  const flap=rigWing(wingPlan(),(side,key)=>root.getObjectByName('Wing'+side+'_'+key));
  const names=b=>b.skeleton.bones.map(b=>b.name);
  assert.equal(names(body).filter(s=>s.endsWith('_Hoof')).length,4);
  const arm=names(body).findIndex(s=>s.startsWith('WingL'));
  const seam=new Set(),feet=[];
  for(const mesh of horse.meshes){
    const {position,skinWeight:w,skinIndex:j}=mesh.geometry.attributes;
    const used=new Set();
    for(let i=0;i<position.count;i++){
      assert(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-5,'weight sum');
      for(let k=0;k<4;k++)if(w.getComponent(i,k)>0)used.add(j.getComponent(i,k));
      if(mesh===body){
        if(position.getY(i)<.021)feet.push(i);
        if(j.getW(i)>=arm&&w.getW(i)>.07)seam.add(i);
      }
    }
    if(mesh===wing){
      for(let i=2;i<mesh.skeleton.bones.length;i++)assert(used.has(i),'unused wing bone '+names(wing)[i]);
      assert.equal(names(wing).filter(n=>n.includes('Primary')&&n.endsWith('_Tip')).length,22);
    }
  }
  assert(seam.size>45,'insufficient blended shoulder vertices');
  const lines=[],pos=body.geometry.attributes.position,ix=body.geometry.index.array;
  const p=v(),q=v();
  for(let i=0;i<ix.length;i++){
    const a=ix[i],b=ix[i%3===2?i-2:i+1];
    if(!seam.has(a)||!seam.has(b))continue;
    const length=p.fromBufferAttribute(pos,a).distanceTo(q.fromBufferAttribute(pos,b));
    if(length>.004)lines.push([a,b,length]);
  }
  let maxReach=0,minClearance=10,folded=0,maxDistortion=1,minimumRatio=1,lowest=2;
  const limbs=[...wing.skeleton.bones].filter(b=>/_(Elbow|Carpus|Finger)$/.test(b.name));
  let margin=Infinity;
  for(const skin of [wing,body,curls])assert(skin.frustumCulled&&skin.boundingSphere);
  const drifts=[];
  const traces=[];
  for(let frame=0;frame<160;frame++){
    const t=frame*.118;
    const spread=frame<40?0:frame<80?(frame-40)/40:1;
    const air=spread,walk=(1-spread)*(frame<10?0:1);
    horse.update(t,{cycle:frame/28,walk,tuck:air,air,run:frame<34?0:1});
    if(frame<80)live(t,spread);
    else flap((frame-80)*Math.PI/40,spread);
    root.updateMatrixWorld(true);
    const bounds=new T.Box3();
    for(let i=0;i<wing.geometry.attributes.position.count;i++){
      wing.getVertexPosition(i,p);bounds.expandByPoint(p);
      margin=Math.min(margin,wing.boundingSphere.radius-p.distanceTo(wing.boundingSphere.center));
    }
    for(const skin of [body,curls]){
      const {center,radius}=skin.boundingSphere;
      for(let i=0;i<skin.geometry.attributes.position.count;i+=frame%4?19:1){
        margin=Math.min(margin,radius-skin.getVertexPosition(i,p).distanceTo(center));
      }
    }
    const half=horse.height*Math.max(-bounds.min.x,bounds.max.x);
    // The carriage moves into wide lanes before spreading. Use the
    // more restrictive of the ascent and landing offsets, including
    // the yaw that tracks the tangent to the curved path.
    const ss=T.MathUtils.smoothstep;
    const k=.5-Math.sin(Math.asin(1-2*spread)/3);
    const lanes=d=>ss(d,.9,12.1)*(1-ss(d,204,218));
    const allowance=[4.4+10.05*k,210-16*k].map(d=>{
      const yaw=Math.atan2(2.1*(lanes(d+.1)-lanes(d-.1)),.2);
      return 1.04+2.1*lanes(d)-Math.abs(Math.sin(yaw))*horse.height*Math.max(-bounds.min.z,bounds.max.z);
    });
    const clear=(spread?Math.min(...allowance):1.04)-half;
    if(!spread)folded=Math.max(folded,half);
    if(spread===1)maxReach=Math.max(maxReach,half);
    minClearance=Math.min(clear,minClearance);
    if(frame%5===0||frame===79)traces.push([frame,spread,half,clear,bounds.min.y,bounds.max.y,bounds.min.z]);
    for(const b of limbs){
      b.getWorldPosition(p);b.parent.getWorldPosition(q);
      drifts.push(Math.abs(p.distanceTo(q)-horse.height*b.position.length()));
    }
    for(const [a,b,d] of lines){
      body.getVertexPosition(a,p);body.getVertexPosition(b,q);
      maxDistortion=Math.max(maxDistortion,p.distanceTo(q)/d);
      minimumRatio=Math.min(minimumRatio,p.distanceTo(q)/d);
    }
    for(const i of feet)lowest=Math.min(lowest,body.getVertexPosition(i,p).y*horse.height);
  }
  console.log(id,'minimum frustum margin in metres',margin*horse.height);
  assert(margin>.03,'skin escaped its visibility bound');
  console.log(id,{maxReach,minClearance,folded,maxDistortion,minimumRatio,lowest,seam:seam.size});
  if(process.argv[2])console.table(traces.map(t=>t.map(n=>n.toFixed(3))));
  assert(Math.max(...drifts)<1e-6,'joint drift');
  assert(maxReach>2.65&&maxReach<2.81,'peak wingspan');
  assert(minClearance>.28,'wing crosses its lane');
  assert(folded<.69,'fold against the barrel');
  assert(maxDistortion<1.24&&minimumRatio>.68,'shoulder distortion');
  assert(lowest>-.003&&lowest<.003,'hoof contact');
}
