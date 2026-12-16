// Run with Node 22.15+ from any working directory, without network or npm.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';

registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
const noop=()=>{};
const ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(obj,key)=>obj[key]??noop});
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {getContext:()=>ctx}}};
const T=await import('three');
const {sites,height,floor,clear,routes,pillars,ice,V}=await import('../frost-plan.js?v=fjord1');
const {hill,landAt,gateZ}=await import('../ranges.js?v=falls11');
const {frost}=await import('../frost.js?v=fjord1');

// Preserve the entire opening walkable area, including the original
// suspended bridge and its no-teleport rails.
for(let x=-21;x<=21;x+=.25)for(let z=-26;z<=16;z+=.25){
  if(Math.hypot(x,z+5)>21)continue;
  assert.equal(height(x,z),hill(x,z));
  assert.equal(floor(x,z),landAt(x,z));
  assert.equal(clear(x,z),landAt(x,z)!==null);
}
assert(clear(0,gateZ));
assert.equal(floor(-44,-36),ice+.012);
assert.equal(floor(-67,17),null);
const queue=[[0,-5]],seen=new Set(['0,-5']);
for(const [x,z] of queue)for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
  const tx=x+dx,tz=z+dz,key=[tx,tz].join(',');
  if(seen.has(key)||!clear(tx,tz,.53)||!clear(x+.5*dx,z+.5*dz,.53))continue;
  if(Math.abs(floor(tx,tz)-floor(x,z))>.84)continue;
  assert(Number.isFinite(floor(tx,tz)));
  seen.add(key);queue.push([tx,tz]);
}
assert(seen.size>=20000);
for(const {id,entry} of sites){
  assert(seen.has(entry.join(',')),id+' is unreachable');
  assert(clear(...entry,1.38),id+' has a narrow entrance');
}
for(const [x,z] of pillars)assert(!clear(x,z));
for(let z=-69;z<-31;z+=.3)assert(clear(48,z,2));
let steps=0;
for(const route of routes)for(let j=1;j<route.length;j++){
  const [x,z]=route[j-1],[a,b]=route[j];
  for(let k=0;k<=40;k++){
    const u=x+k*(a-x)/40,v=z+k*(b-z)/40;
    assert(clear(u,v,.55),'blocked path at '+[u,v]);steps++;
  }
}
console.log(seen.size+' connected square metres, '+steps+' clear path samples and exact original bridge contact.');

// Render-geometry, animation, rig and touch checks in both quality settings.
function check(low){
  const root=new T.Scene(),fir={bark:new T.Texture(),relief:new T.Texture(),tuft:new T.Texture(),needles:new T.Texture(),distance:new T.Texture()};
  const region=frost(root,{grass:new T.Texture(),sky:new T.Texture(),props:{fir},low});
  const find=name=>{
    const q=root.getObjectByName(name);assert(q,name+' missing');return q;
  };
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!m.geometry)return;
    const g=m.geometry;
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),m.name+' invalid vertex');
    if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count),m.name+' invalid index');
  });
  const ray=new T.Raycaster(),down=V(0,-1,0),pose=new T.Matrix4();
  for(const [x,z] of [[1.48,-6.39],[-1.48,-3.61],...sites.map(q=>q.entry)]){
    ray.set(V(x,31,z),down);
    const hit=ray.intersectObject(find('Rime and powder'))[0]?.point;
    assert(Math.abs(hit.y-height(x,z))<.137,'ground mismatch at '+[x,z]);
  }
  let maxCalls=0,maxTriangles=0;
  const camera=new T.PerspectiveCamera(55,1.67,.035,400);
  for(const [i,{id,entry:[x,z],aim:[a,b]}] of sites.entries()){
    const t=31*i,p=V(x,floor(x,z)+1.671,z);
    camera.position.copy(p);camera.lookAt(a,p.y,b);camera.updateMatrixWorld();
    const advance=sec=>region.tick(t+sec,p,low?null:camera,i%2);
    const sound=region.perform(id,t);
    assert(sound.at.isVector3&&sound.hz>0&&sound.notes.length);
    advance(4.5);
    const select=(name,offset=V())=>{
      ray.set(p,find(name).localToWorld(offset).sub(p).normalize());
      return region.touch(ray,t+4.5);
    };
    if(id==='crossing')assert(find('Solstice snow stars').visible);
    if(id==='palace')assert(find('Winter crown').material.emissiveIntensity>1.34);
    if(id==='skate'){
      assert(find('Silver tracery').visible);
      const bird=find('Skating puffin 1'),before=bird.position.clone();
      assert(select(bird.name,V(0,.8,0))?.text.includes('puffin'));
      advance(4.61);assert(bird.position.distanceTo(before)>.027);
    }
    if(id==='seals'){
      assert(find('Harp seal pup 1').position.x<-56);
      assert(find('Seal splash').visible);
      assert(select('Mother seal',V(0,.811,.478))?.text.includes('seal'));
    }
    if(id==='birches'){
      assert(find('Treasures in the branches').count>31);
      assert(select('Reindeer head',V(0,-.034,.636))?.text.includes('reindeer'));
    }
    if(id==='fort'){
      assert(find('Burst of snow').visible);
      assert(select('Bell 3',V(0,-.73,0))?.text.includes('snowball'));
      advance(4.91);assert(find('Snowball').visible);
      advance(5.91);assert(find('Burst of snow').visible);
    }
    if(id==='lights'){
      assert(find('Playing the aurora').visible);
      const notes=new Set();
      for(let j=1;j<=7;j++)notes.add(select('Harp string '+j)?.hz);
      assert.equal(notes.size,7);assert(!notes.has(undefined));
    }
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
    advance(23);
    if(id==='crossing')assert(!find('Solstice snow stars').visible);
    if(id==='seals')assert(!find('Seal splash').visible);
    if(id==='lights')assert(!find('Playing the aurora').visible);
    if(id==='fort')assert(!find('Snowball').visible);
    if(id==='skate')assert(!find('Silver tracery').visible);
  }
  console.log((low?'Stereo':'Desktop')+' · '+maxCalls+' batches, '+Math.round(maxTriangles)+' triangles with both fir species before renderer culling.');
}
check(false);check(true);
delete globalThis.document;
