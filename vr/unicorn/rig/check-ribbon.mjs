// Run directly with Node 22.15+ from any working directory.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
// The shared ornament code imports the existing 2D shadow helper.
globalThis.document={createElement(name){
  assert.equal(name,'canvas');
  return {getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})};
}};
const T=await import('three');
const {ribbon,islesSites,islesFlight,islesFloor,islesClear}=await import('../ribbon.js');
const {V,bridges,isles,islandAt,deck,trees,pastures}=await import('../ribbon-layout.js?v=silk1');
const {sightings}=await import('../trails.js');
const {range}=await import('../ranges.js');
delete globalThis.document;
// GLTFLoader hands off a mesh inside its own scene. It still belongs in
// the sky when it arrives with a parent.
const source=new T.Scene(),world=new T.Group();
const palace=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
source.add(palace);
const drift=range(world,'sky',{palace},false);
drift(1);
assert(palace.parent===world&&palace.position.y>1,'floating palace missing');
assert.equal(islesSites.length,8);assert.equal(new Set(islesSites.map(q=>q.id)).size,8);
assert.equal(islesFloor(180,170),null);
assert.equal(islesClear(-53,17),false);
for(let angle=0;angle<Math.PI*2;angle+=.02){
  for(const r of [0,1,3,5.5]){
    const x=r*Math.cos(angle),z=-5+r*Math.sin(angle);
    assert.equal(islesFloor(x,z),-.012);
    assert(islesClear(x,z,.62));
  }
}
for(const [id,spots] of sightings.sky){
  for(const [x,z] of spots){
    const q=islandAt(x,z);
    assert(q&&islesClear(x,z,.91),id+' cannot graze at '+[x,z]);
    assert.equal(islesFloor(x,z),q.y,id+' pasture is not level');
  }
}
for(const [i,spot] of pastures.entries()){
  if(!spot)continue;
  assert.equal(islesFloor(spot[0],spot[1]),isles[i].y);
}
for(const [x,z] of trees)assert(islandAt(x,z,.47),'unsupported tree at '+[x,z]);
for(const q of bridges){
  for(const lateral of [0,-.66,.66]){
    let prev=deck(q,-.002,lateral);
    prev.y=islesFloor(prev.x,prev.z);
    for(let i=0;i<=501;i++){
      const p=deck(q,i*.002,lateral),ground=islesFloor(p.x,p.z);
      assert(ground!==null&&islesClear(p.x,p.z,.48),'missing strip on crossing '+[q.a,q.b,i]);
      if(i<=500)assert(Math.abs(p.y-ground)<.001,'ribbon and collision do not match');
      assert(Math.abs(ground-prev.y)<.141,'ledge across ribbon '+[q.a,q.b,i,ground,prev.y]);
      prev=p;prev.y=ground;
    }
  }
}
// One half-metre lattice and a midway check on each edge catch tiny
// breaks at transitions from island to silk and back.
const queue=[[0,-10]],seen=new Set(['0,-10']);
for(const [x,z] of queue){
  for(const [dx,dz] of [[1,0],[-1,0],[0,-1],[0,1]]){
    const tx=x+dx,tz=z+dz,key=[tx,tz].join(',');
    if(seen.has(key)||!islesClear(tx*.5,tz*.5,.43)||!islesClear(x*.5+dx*.25,z*.5+dz*.25,.43))continue;
    assert(Number.isFinite(islesFloor(tx*.5,tz*.5)));
    if(Math.abs(islesFloor(tx*.5,tz*.5)-islesFloor(x*.5,z*.5))>.59)continue;
    seen.add(key);queue.push([tx,tz]);
  }
}
for(const {id,entry:[x,z]} of islesSites){
  assert(islesClear(x,z,.86),id+' entry blocked');
  assert(seen.has([Math.round(2*x),Math.round(2*z)].join(',')),id+' disconnected');
}
console.log(Math.round(seen.size*.25)+' m² reachable on '+islesSites.length+' islands and '+bridges.length+' bridges.');

const length=islesFlight.getLength();
assert(islesFlight.getPointAt(0).distanceTo(islesFlight.getPointAt(1))<1e-6);
assert(islesFlight.getTangentAt(0).angleTo(islesFlight.getTangentAt(1))<.05);
let turn=0,gap=Infinity;
const step=.0005;
for(let i=0;i<2000;i++){
  const t=i*step,p=islesFlight.getPointAt(t),next=islesFlight.getPointAt(t+step);
  turn=Math.max(turn,islesFlight.getTangentAt(t).angleTo(islesFlight.getTangentAt(t+step)));
  assert(Math.abs(p.distanceTo(next)/(length*step)-1)<.034,'flight speed jump');
  for(const [x,z,h] of trees){
    const r=h*.51+.84;
    assert(Math.hypot(x-p.x,z-p.z)>r||p.y>islesFloor(x,z)+h*1.43,'flight hits a tree');
  }
  if(t<.035||t>.972)continue;
  const y=islesFloor(p.x,p.z);
  if(y!==null)gap=Math.min(gap,p.y-y);
}
assert(gap>5.5);assert(turn<.052);
console.log('Flight '+length.toFixed(2)+'m, at least '+gap.toFixed(2)+'m above the floor outside takeoff and landing.');

function check(low){
  const root=new T.Group(),rocks={scene:new T.Group()};
  const rock=new T.Mesh(new T.SphereGeometry(1,21,13),new T.MeshStandardMaterial({map:new T.Texture()}));
  rocks.scene.add(rock);
  const tick=ribbon(root,{rocks,low,grass:new T.Texture(),sky:new T.Texture(),gem:new T.Texture()});
  for(const name of ['Silk flower rotor','Sunlit cumulus','Dancing droplets','Island daisies','Rose Pavilion','Kite Festival','Carousel Court'])
    assert(root.getObjectByName(name),name+' missing');
  root.traverse(o=>{
    if(!o.geometry)return;
    const g=o.geometry;
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name+' has invalid vertices');
    if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count),o.name+' has invalid indices');
  });
  root.updateMatrixWorld(true);
  const turf=[];root.traverse(o=>{if(o.name==='Flowering lawn'||o.name.startsWith('Satin crossing '))turf.push(o)});
  const ray=new T.Raycaster(),down=V(0,-1,0);
  function measure(x,z){
    ray.set(V(x,53,z),down);
    const hit=ray.intersectObjects(turf,false)[0];
    assert(hit,'missing turf at '+[x,z]);
    return Math.abs(hit.point.y-islesFloor(x,z));
  }
  let worst=0;
  for(const q of bridges)for(let u=0;u<=1;u+=.05){
    const p=deck(q,u);
    worst=Math.max(worst,measure(p.x,p.z));
  }
  for(const q of islesSites)worst=Math.max(worst,measure(...q.entry));
  for(const [id,spots] of sightings.sky){
    for(const [x,z] of spots)assert(measure(x,z)<.061,id+' feet do not meet the grass');
  }
  assert(worst<.075,'walkway does not follow terrain');
  console.log('Largest centreline height error',worst);
  const camera=new T.PerspectiveCamera(55,1.74,.035,400),pose=new T.Matrix4();
  let maxCalls=0,maxTriangles=0;
  for(const [i,{id,entry:[x,z],aim:[a,b]}] of islesSites.entries()){
    const t=i*31,p=V(x,islesFloor(x,z)+1.61,z);
    camera.position.copy(p);camera.lookAt(a,p.y+.13,b);camera.updateMatrixWorld();
    tick.play(id,t);tick(t+6,p,low?null:camera,i%2);
    const petals=root.getObjectByName('Petal dances');assert(petals.visible&&petals.count>0);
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
    tick(t+24.1,p,low?null:camera);
    assert(!petals.visible,'lingering particles at '+id);
  }
  console.log((low?'Stereo':'Desktop')+' · '+maxCalls+' batches, '+Math.round(maxTriangles)+' triangles before renderer culling.');
}
check(false);check(true);
