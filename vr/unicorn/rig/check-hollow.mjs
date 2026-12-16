// Run with Node 22.15+ from any working directory, without network or npm.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';

registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
const {sites,ground,floor,clear,paths}=await import('../hollow-plan.js?v=nectar1');
const queue=[[0,-5]],seen=new Set(['0,-5']);
for(const [x,z] of queue)for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
 const tx=x+dx,tz=z+dz,key=[tx,tz].join(',');
 if(seen.has(key)||!clear(tx,tz,.53)||!clear(x+.5*dx,z+.5*dz,.53))continue;
 if(Math.abs(ground(tx,tz)-ground(x,z))>.84)continue;
 assert(Number.isFinite(floor(tx,tz)));
 seen.add(key);queue.push([tx,tz]);
}
assert(seen.size>=12000);
for(const {id,entry} of sites){
  assert(clear(...entry,1.18),'obstructed entry '+id);
  assert(seen.has(entry.toString()),'unreachable '+id);
}
let steps=0;
for(const route of paths){
  for(let j=1;j<route.length;j++){
    const [x,z]=route[j-1],[a,b]=route[j];
    for(let t=0;t<=1;t+=.025){
      assert(clear(x+t*(a-x),z+t*(b-z),.55),'blocked trail by '+[x,z]);steps++;
    }
  }
}
for(let z=-49;z<-26;z+=.15)assert(clear(28,z,1.61),'narrow door');
assert(!clear(36,-38,.21),'walked through hive wall');
assert(!clear(8,39,.34),'walked into deep water');
for(let a=0;a<2*Math.PI;a+=.1){
  const x=5.93*Math.cos(a),z=-5+5.93*Math.sin(a);
  assert(clear(x,z,.68));assert.equal(floor(x,z),-.012);
}
console.log(seen.size+' connected square metres, '+steps+' clear trail samples, '+sites.length+' sites.');
// Posy's painted irises use a canvas in the browser.
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three');
const {hollow}=await import('../hollow.js');
const V=(...args)=>new T.Vector3(...args);
function check(low){
  const root=new T.Scene(),rocks={scene:new T.Group()};
  rocks.scene.add(new T.Mesh(new T.SphereGeometry(1,21,13),new T.MeshStandardMaterial({map:new T.Texture()})));
  const region=hollow(root,{tree:rocks,rocks,low,grass:new T.Texture(),sky:new T.Texture()});
  const byName=name=>root.getObjectByName(name);
  for(const name of ['Hinged wings -1','Hinged wings 1','Honeybee workers','Bluebell choir','Teapot',
    'Lantern comb','Nectar ripples','Nectar lily 1','Solar disk 1','Parachute seeds']){
    assert(byName(name),name+' missing');
  }
  root.traverse(o=>{
    if(!o.geometry)return;
    const g=o.geometry;
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name+' has invalid vertices');
    if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count),o.name+' has invalid indices');
  });
  root.updateMatrixWorld(true);
  const ray=new T.Raycaster(),down=V(0,-1,0),turf=byName('Honey-gold paths');
  for(const [x,z] of [...sites.map(q=>q.entry),[-1.48,-3.61],[1.48,-6.39],[28,-38]]){
    ray.set(V(x,31,z),down);
    const hit=ray.intersectObject(turf,false)[0];
    assert(hit&&Math.abs(hit.point.y-floor(x,z))<.083,'floor mismatch at '+[x,z]);
  }
  const camera=new T.PerspectiveCamera(55,1.74,.035,400),pose=new T.Matrix4();
  let maxCalls=0,maxTriangles=0;
  for(const [i,{id,entry:[x,z],aim:[a,b]}] of sites.entries()){
    const t=i*31,p=V(x,floor(x,z)+1.61,z);
    camera.position.copy(p);camera.lookAt(a,p.y+.13,b);camera.updateMatrixWorld();
    const sound=region.perform(id,t);
    assert(sound?.at.isVector3&&sound.hz>0&&sound.notes.length>0);
    region.tick(t+4,p,low?null:camera,i%2);
    if(id==='meadow'){
      const wings=byName('Hinged wings -1'),body=byName('Honeybee workers');
      assert(wings.visible&&wings.count>=6&&wings.count===body.count);
      const wing=new T.Matrix4(),before=new T.Matrix4();
      const local=()=>{wings.getMatrixAt(0,wing);body.getMatrixAt(0,pose);return pose.invert().multiply(wing)};
      before.copy(local());
      region.tick(t+4.08,p,null);
      assert(!before.equals(local()),'wings did not flap');
      body.getMatrixAt(0,pose);
      ray.set(p,V().setFromMatrixPosition(pose).sub(p).normalize());
      assert(region.touch(ray,t+4.09)?.text.includes('bee'));
    }
    if(id==='bells'){
      const bell=byName('Bluebell 4');
      ray.set(p,V(0,-1,0).applyQuaternion(bell.quaternion).add(bell.position).sub(p).normalize());
      assert.equal(region.touch(ray,t+4.1)?.hz,494);
    }
    if(id==='pond')assert(byName('Nectar lily 1').morphTargetInfluences[0]>.78);
    if(id==='picnic')assert(byName('Pouring tea').visible);
    if(id==='sunflowers')assert(byName('Little summer sun').visible);
    let calls=0,triangles=0;
    root.traverseVisible(m=>{
      if(!m.geometry)return;
      calls++;
      if(!m.isPoints)triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);
      if(!m.isInstancedMesh)return;
      assert(m.count<=m.instanceMatrix.count);
      for(let j=0;j<m.count;j++){
        m.getMatrixAt(j,pose);
        assert(pose.elements.every(Number.isFinite),m.name+' invalid instance');
        assert(pose.determinant()>0,m.name+' collapsed instance');
      }
    });
    maxCalls=Math.max(maxCalls,calls);maxTriangles=Math.max(maxTriangles,triangles);
    region.tick(t+23,p,low?null:camera);
    if(id==='pond')assert(byName('Nectar lily 1').morphTargetInfluences[0]<.4);
    if(id==='picnic')assert(!byName('Pouring tea').visible);
    if(id==='sunflowers')assert(!byName('Little summer sun').visible);
  }
  console.log((low?'Stereo':'Desktop')+' · '+maxCalls+' batches, '+Math.round(maxTriangles)+' triangles before renderer culling.');
}
check(false);check(true);
