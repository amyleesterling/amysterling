// Run with Node 22.15+ from any working directory, without network or npm.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';

registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
// The existing field library paints a tiny shadow texture on import.
// Tests inspect live geometry and animation without starting a renderer.
globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');
  return {getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})};
}};
const T=await import('three');
const {reef,reefSites,reefFloor,reefClear,swimLane,circuitSeconds}=await import('../reef.js');
delete globalThis.document;
assert.equal(reefFloor(99,-5),null);
assert.equal(reefFloor(0,-5),-.05);
for(let i=0;i<360;i++){
  const a=i*Math.PI/180;
  for(const radius of [2,5,7]){
    const x=radius*Math.cos(a),z=radius*Math.sin(a)-5;
    assert.equal(reefFloor(x,z),-.05);
    assert(reefClear(x,z),'first meeting blocked at '+[x,z]);
  }
}
assert(!reefClear(3,-59));
assert(!reefClear(12+4.47,-40));
assert(reefClear(12,-31,2));
for(let x=20;x<=36;x+=.125){
  assert(!reefClear(x,33.08),'opening through a solid grotto wall');
  assert(reefClear(x,28,2),'grotto passage blocked');
}
assert.equal(new Set(reefSites.map(s=>s.id)).size,reefSites.length);
assert.equal(reefSites.length,6);

// Traverse the actual collision layer in metre steps, from the meeting
// place to every landmark. Sample the middle of each step as well.
const queue=[[0,-5]],reached=new Set(['0,-5']);
for(const [x,z] of queue){
  for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
    const tx=x+dx,tz=z+dz,key=[tx,tz].join(',');
    if(reached.has(key)||!reefClear(tx,tz,.54)||!reefClear(x+.5*dx,z+.5*dz,.54))continue;
    assert(Number.isFinite(reefFloor(tx,tz)));
    reached.add(key);queue.push([tx,tz]);
  }
}
for(const {id,entry} of reefSites){
  assert(reached.has(entry.join(',')),id+' disconnected');
  assert(reefClear(...entry,1.1),id+' has a blocked entrance');
}
assert(swimLane(-circuitSeconds).distanceTo(swimLane(0))<1e-6);
assert(swimLane(0).distanceTo(swimLane(circuitSeconds))<1e-6);
const dt=.05;
let prev=swimLane(0),heading=prev.clone().sub(swimLane(-dt));
for(let i=1;i<=circuitSeconds/dt;i++){
  const p=swimLane(i*dt),delta=p.clone().sub(prev);
  assert.equal(p.y,reefFloor(p.x,p.z));
  assert(reefClear(p.x,p.z,1.5),'blocked swim lane at '+[i*dt,p.x,p.z]);
  assert(Math.hypot(p.x,p.z+5)>10);
  assert(delta.length()/dt>2.65&&delta.length()/dt<2.98,'discontinuous motion');
  assert(heading.angleTo(delta)<.12,'abrupt turn at '+i*dt);
  prev=p;heading=delta;
}
console.log(reached.size+' traversable square metres. All site entries and '+circuitSeconds/dt+' swimming poses clear.');

function exercise(low){
  const root=new T.Group(),camera=new T.PerspectiveCamera(68,1.66,.035,190);
  const update=reef(root,{sand:new T.Texture(),low});
  const expected=['Pearl Lagoon · rippled sand','Nacre Hall','Pearl Crown','Coral Pass',
    'Moonbell Grotto','Manta Gardens','Eagle rays','Eelgrass','Filtered sunlight','Rising pearls'];
  for(const key of expected)assert(root.getObjectByName(key),key+' missing');
  const resources=new Set();
  root.traverse(m=>{
    const g=m.geometry;
    if(!g)return;
    resources.add(g);
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),m.name+' has invalid vertices');
    if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count),m.name+' invalid index');
  });
  let maxCalls=0,maxTriangles=0;
  const eye=new T.Vector3(),pose=new T.Matrix4();
  const samples=reefSites.map(s=>[s.entry,s.aim]);
  for(let i=0;i<circuitSeconds;i+=2){
    const p=swimLane(i),q=swimLane(i+.2);
    samples.push([[p.x,p.z],[q.x,q.z]]);
  }
  for(const [i,[[x,z],[tx,tz]]] of samples.entries()){
    eye.set(x,1.6+reefFloor(x,z),z);
    camera.position.copy(eye);
    camera.lookAt(tx,eye.y+.1,tz);camera.updateMatrixWorld();
    update(i*2,eye,low?null:camera);
    let calls=0,triangles=0;
    root.traverseVisible(m=>{
      if(!m.geometry)return;
      calls++;
      if(!m.isPoints)triangles+=m.geometry.index.count/3*(m.isInstancedMesh?m.count:1);
      if(!m.isInstancedMesh)return;
      assert(m.count<=m.instanceMatrix.count);
      for(let j=0;j<m.count;j++){
        m.getMatrixAt(j,pose);
        assert(pose.elements.every(Number.isFinite),m.name+' has invalid matrix');
        assert(pose.determinant()>1e-8,m.name+' has collapsed geometry');
      }
    });
    maxCalls=Math.max(maxCalls,calls);maxTriangles=Math.max(maxTriangles,triangles);
  }
  console.log((low?'Stereo':'Desktop')+' · '+resources.size+' geometries, '+maxCalls+' batches, '+maxTriangles+' triangles before renderer culling.');
}
exercise(false);exercise(true);
