// Run with Node 22.15+ from any working directory, without network or npm.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';

registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
const T=await import('three');
const {starSites,starFloor,starClear,starChimes,causewayX,cavernY}=await import('../starcave-layout.js');
// The existing shared field library paints a tiny soft shadow on import.
globalThis.document={createElement(name){
  assert.equal(name,'canvas');
  return {getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})};
}};
const {starcave}=await import('../starcave.js');
delete globalThis.document;
assert.equal(starFloor(104,-5),null);
for(let i=0;i<180;i++){
  const angle=2*Math.PI*i/180;
  for(const r of [0,3,6]){
    const x=r*Math.cos(angle),z=r*Math.sin(angle)-5;
    assert.equal(starFloor(x,z),-.012);
    assert(starClear(x,z),'grazing circle blocked');
  }
}
// One metre steps with a check at each half-way point.
const queue=[[0,-5]],seen=new Set(['0,-5']);
for(const [x,z] of queue){
  for(const [dx,dz] of [[1,0],[-1,0],[0,-1],[0,1]]){
    const tx=x+dx,tz=z+dz,key=[tx,tz].join(',');
    if(seen.has(key)||!starClear(tx,tz,.49)||!starClear(x+.5*dx,z+.5*dz,.49))continue;
    assert(Number.isFinite(starFloor(tx,tz)));
    seen.add(key);queue.push([tx,tz]);
  }
}
assert(seen.size>=12000,'less than 12,000 square metres of connected land');
assert.equal(starSites.length,6);
assert.equal(new Set(starSites.map(s=>s.id)).size,6);
for(const {id,entry} of starSites){
  assert(seen.has(entry.join(',')),id+' is unreachable');
  assert(starClear(...entry,1.27),id+' lacks a clear entrance');
}
assert(!starClear(0,-35),'lake lacks a shoreline barrier');
for(let z=16;z<=51;z+=.125){
  const x=causewayX(z);
  assert(starClear(x,z,1.08),'Starfall Bridge is obstructed');
  assert(Math.abs(cavernY(x,z)-cavernY(x,z+.125))<.096,'discontinuous grade');
}
assert.equal(starChimes.length,7);
for(const {x,y,z} of starChimes){
  assert.equal(starFloor(x,z),y);
  assert(!starClear(x,z));
  assert(starClear(.7*x-.3*34,.7*z-.3*31),'chime cannot be approached');
}
console.log(seen.size+' m² connected to the landing. All stops, chimes and bridge clear.');

function build(low){
  const root=new T.Group();
  const camera=new T.PerspectiveCamera(64,1.78,.043,196);
  const eye=new T.Vector3();
  const tick=starcave(root,{grass:new T.Texture(),gem:new T.Texture(),sky:low?undefined:new T.Texture(),low});
  const expected=['Mirror lakes','Singing quartz','Crystal reflections','Moonstone paths','Moonveil Falls',
    'Glowcap Grove','Orrery Point','Starfall Bridge and singing circle','Starflowers','Drifting starlight'];
  for(const name of expected)assert(root.getObjectByName(name),'missing '+name);
  const pulses=root.getObjectByName('Singing quartz').material.uniforms.chimes.value;
  root.traverse(node=>{
    const g=node.geometry;
    if(!g)return;
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),node.name+' has invalid vertices');
    if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count),node.name+' invalid index');
  });
  const m=new T.Matrix4();
  let maxCalls=0,maxTris=0;
  for(const [i,{entry:[x,z],aim:[a,b]}] of starSites.entries()){
    eye.set(x,starFloor(x,z)+1.63,z);camera.position.copy(eye);
    camera.lookAt(a,eye.y+1,b);camera.updateMatrixWorld();
    tick(i*3,eye,low?null:camera);
    let calls=0,triangles=0;
    root.traverseVisible(o=>{
      if(!o.geometry)return;
      calls++;
      if(!o.isPoints)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
      if(!o.isInstancedMesh)return;
      assert(o.count<=o.instanceMatrix.count);
      for(let j=0;j<o.count;j++){
        o.getMatrixAt(j,m);
        assert(m.elements.every(Number.isFinite),o.name+' invalid transform');
        assert(m.determinant()>1e-8,o.name+' collapsed transform');
      }
    });
    maxCalls=Math.max(maxCalls,calls);maxTris=Math.max(maxTris,triangles);
  }
  eye.set(-34,3,-31);
  for(let i=0;i<7;i++){
    const t=30+i*4;
    tick.chime(i,t);
    tick(t,eye,null);
    assert.equal(pulses[i],1);
    const shard=root.getObjectByName('Singing quartz');
    assert(shard.geometry.attributes.note.array.slice(0,shard.count).includes(i));
    tick(t+3,eye,null);
    assert(pulses[i]<.002);
  }
  console.log((low?'Stereo':'Desktop')+' · '+maxCalls+' batches, '+maxTris+' triangles before frustum culling.');
}
build(false);build(true);
