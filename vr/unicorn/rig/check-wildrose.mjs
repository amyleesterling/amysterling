// Run with Node 22.15+ from any working directory, without network or npm.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';

registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
const {sites,ground,floor,clear,routes,spans,timber,course}=await import('../wildrose-plan.js?v=falls1');
const queue=[[0,-5]],seen=new Set(['0,-5']);
for(const [x,z] of queue)for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
 const tx=x+dx,tz=z+dz,key=[tx,tz].join(',');
 if(seen.has(key)||!clear(tx,tz,.53)||!clear(x+.5*dx,z+.5*dz,.53))continue;
 if(Math.abs(floor(tx,tz)-floor(x,z))>.84)continue;
 assert(Number.isFinite(floor(tx,tz)));
 seen.add(key);queue.push([tx,tz]);
}
assert(seen.size>=12000);
for(const {id,entry} of sites){
  assert(seen.has(entry.join(',')),id+' is unreachable');
  assert(clear(...entry,1.13),id+' has a narrow entrance');
}
let steps=0;
for(const route of routes)for(let i=1;i<route.length;i++){
  const [x,z]=route[i-1],[a,b]=route[i];
  for(let t=0;t<=1;t+=.025){
    const u=x+t*(a-x),v=z+t*(b-z);
    assert(clear(u,v,.55),'obstructed route at '+[u,v]);steps++;
  }
}
for(const q of spans){
  for(const u of [-1,1]){
    const p=timber(q,u);
    assert(Math.abs(ground(p.x,p.z)-p.y)<.014,'step onto bridge');
  }
  for(let u=-1;u<=1;u+=.03){
    const p=timber(q,u);
    assert(clear(p.x,p.z,1.16));
    assert(Math.abs(floor(p.x,p.z)-p.y)<.015);
    const post=timber(q,u,q.half);
    assert(!clear(post.x,post.z,.31),'walked through railing');
  }
}
for(let a=0;a<2*Math.PI;a+=.07){
  const x=5.78*Math.cos(a),z=-5+5.78*Math.sin(a);
  assert(clear(x,z,.331),'crowded opening');
  assert.equal(floor(x,z),-.012);
}
assert(!clear(course(21),21,.35),'walked into the rapids');
console.log(seen.size+' connected square metres, '+steps+' clear path samples, '+spans.length+' bridges.');

// Stub only the painted blossom atlas. Geometry, animation and contact
// tests run against the same Three module and bridge generators as the game.
const T=await import('three');
const noop=()=>{};
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{
  get:(obj,key)=>obj[key]??noop
});
globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');return {getContext:()=>ctx};
}};
const {sculptLoader}=await import('./sculpt-loader.mjs');
const {prepareFalls}=await import('../wildrose.js');
const {trailRide}=await import('../gallop.js');
const {ways,views}=await import('../scenic-ways.js');
const V=(...p)=>new T.Vector3(...p);
const terrain=()=>({scene:new T.Group().add(new T.Mesh(new T.SphereGeometry(1,15,8),
  new T.MeshStandardMaterial({map:new T.Texture()})))});
const construction=await prepareFalls(sculptLoader(),{loadAsync:async()=>new T.Texture()});
function check(low){
  const root=new T.Scene();
  const region=construction(root,{tree:terrain(),rocks:terrain(),sky:new T.Texture(),grass:new T.Texture(),low});
  const find=name=>root.getObjectByName(name);
  for(const name of ['Wildrose river','The rose arbor','Fox kit 2','Willow waterwheel','Parting veil','Sunbow','Rainbow trout','Pink flowers']){
    assert(find(name),name+' missing');
  }
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!m.geometry)return;
    const g=m.geometry;
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),m.name+' invalid vertex');
    if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count),m.name+' invalid index');
  });
  const ray=new T.Raycaster(),down=V(0,-1,0);
  function error(target,x,z){
    ray.set(V(x,31,z),down);
    return Math.abs(ray.intersectObject(target,true)[0]?.point.y-floor(x,z));
  }
  for(const [x,z] of [[2.68,-7.09],[-1.48,-3.61],...sites.filter(q=>q.id!=='rapids').map(q=>q.entry)]){
    assert(error(find('Woodland trails'),x,z)<.106,'floor mismatch at '+[x,z]);
  }
  // Check against the actual transformed extents of the cliff pieces.
  // Decorative stones must leave room for a mounted unicorn and camera.
  const pos=V(),size=V(),rotation=new T.Quaternion(),box=new T.Box3(),stone=new T.Matrix4(),supports=[];
  region.tick(.2,V(-13,8,-64),null,0);
  for(const id of ['Spring cliffs','Grotto vault','Mossy steps']){
    const obj=find(id);
    for(let j=0;j<obj.count;j++){
      obj.getMatrixAt(j,stone);stone.decompose(pos,rotation,size);
      box.min.set(-1,-1,-1);box.max.set(1,1,1);box.applyMatrix4(stone);
      supports.push(box.clone());
      for(let x=-27;x<=-3;x+=.5){
        const y=floor(x,-64);
        if(box.max.y<y+.3||box.min.y>y+3.7)continue;
        assert(x<box.min.x-.88||x>box.max.x+.88||box.max.z< -65||box.min.z> -63,
          id+' crowds the passage at '+[x,-64]+' from '+pos.toArray());
      }
    }
  }
  const f={pivot:new T.Group(),id:'briar',yaw:.89,pony:{height:2.42,update(){}}};
  f.pivot.position.set(-1.48,0,-3.61);
  const mounted=trailRide(f,0,{...region,height:ground,ridePoints:ways.grove,rideViews:views.grove});
  const eye=new T.PerspectiveCamera(),aim=V(),test=V();
  for(let t=48;t<61;t+=.075){
    mounted(t);
    aim.copy(f.pivot.position);aim.y+=.64*f.pony.height;
    mounted.follow(eye,f.yaw+.08,.13,low?6.81:5.65,aim);
    for(let k=0;k<=16;k++){
      test.lerpVectors(eye.position,aim,k/16);
      for(const piece of supports){
        if(piece.distanceToPoint(test)<.297)throw Error('blocked riding view at '+t+' from '+test.toArray()+' with '+piece.getCenter(pos).toArray());
      }
    }
  }
  let gap=0;
  for(const [i,q] of spans.entries()){
    for(let u=-.976;u<.976;u+=.047){
      const p=timber(q,u,.14);
      const d=error(find('Crossing '+(i+1)),p.x,p.z);
      assert(Number.isFinite(d),'gap in bridge '+i);gap=Math.max(gap,d);
    }
  }
  assert(gap<.061,'deck out of alignment by '+gap);
  const camera=new T.PerspectiveCamera(55,1.74,.035,400),pose=new T.Matrix4();
  let maxCalls=0,maxTriangles=0;
  for(const [i,{id,entry:[x,z],aim:[a,b]}] of sites.entries()){
    const t=i*31,p=V(x,floor(x,z)+1.61,z);
    camera.position.copy(p);camera.lookAt(a,p.y+.14,b);camera.updateMatrixWorld();
    const sound=region.perform(id,t);
    assert(sound?.at.isVector3&&sound.hz>0&&sound.notes.length>0);
    region.tick(t+4.5,p,low?null:camera,i%2);
    if(id==='glade'){
      assert(find('Thistledown’s hiding place').scale.y<.4);
      assert(find('Petals for Thistledown').visible);
    }
    if(id==='rapids')assert(find('Rainbow trout').count>=3);
    if(id==='veil')assert(find('Parting veil').material.uniforms.open.value>.99);
    if(id==='mill'){
      const wheel=find('Willow waterwheel'),angle=wheel.rotation.z;
      region.tick(t+4.59,p,low?null:camera);
      assert(Math.abs(wheel.rotation.z-angle)>.061);
    }
    if(id==='den'){
      const kit=find('Fox kit 1');
      assert(kit.position.z>2.31);
      ray.set(p,kit.getWorldPosition(V()).add(V(0,.54,0)).sub(p).normalize());
      assert(region.touch(ray,t+4.66)?.text.includes('fox'));
    }
    if(id==='arbor')assert(find('Whirl of roses').visible);
    if(id==='rainbow')assert(find('Sunbow').visible);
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
    if(id==='glade')assert.equal(find('Thistledown’s hiding place').scale.y,1);
    if(id==='den')assert(find('Fox kit 1').position.z<1);
    if(id==='arbor')assert(!find('Whirl of roses').visible);
    if(id==='rainbow')assert(!find('Sunbow').visible);
  }
  console.log((low?'Stereo':'Desktop')+' · '+maxCalls+' batches, '+Math.round(maxTriangles)+' triangles before renderer culling, '+gap.toFixed(3)+'m largest deck error.');
}
check(false);check(true);
delete globalThis.document;
