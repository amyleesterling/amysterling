// Run with Node 22.15+ from any working directory, without network or npm.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';

registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
const noop=()=>{};
const ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})},{get:(obj,key)=>obj[key]??noop});
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {getContext:()=>ctx}}};
const T=await import('three');
const {sites,height,floor,clear,routes,bridges,courtRide,pagoda,climb,V,deck}=await import('../court-plan.js?v=tea1');
const {hill,landAt,gateZ}=await import('../ranges.js?v=fjord12');
const {court}=await import('../court.js?v=tea1');


// Preserve the entire opening walkable area, including the original
// suspended bridge and its no-teleport rails.
for(let x=-21;x<=21;x+=.25)for(let z=-26;z<=16;z+=.25){
  if(Math.hypot(x,z+5)>21)continue;
  assert.equal(height(x,z),hill(x,z));
  assert.equal(floor(x,z),landAt(x,z));
  assert.equal(clear(x,z),landAt(x,z)!==null);
}
assert(clear(0,gateZ));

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
  assert(clear(...entry,1.38),id+' is crowded');
}
assert(seen.has('48,-53'),'cannot reach the upper terrace');
let steps=0;
for(const route of routes)for(let j=1;j<route.length;j++){
  const [x,z]=route[j-1],[a,b]=route[j];
  for(let k=0;k<=40;k++){
    const u=x+k*(a-x)/40,v=z+k*(b-z)/40;
    assert(clear(u,v,.55),'blocked at '+[u,v]);steps++;
  }
}
const trip=new T.CatmullRomCurve3(courtRide.map(([x,z])=>V(x,0,z)));
trip.arcLengthDivisions=1000;
for(let i=0;i<=4000;i++){
  const p=trip.getPoint(i/4000);
  assert(clear(p.x,p.z,.731),'mounted rider blocked at '+[p.x,p.z]);
  if(!i)continue;
  const prev=trip.getPoint((i-1)/4000);
  assert(Math.abs(floor(prev.x,prev.z)-floor(p.x,p.z))<.69*p.distanceTo(prev),'abrupt slope');
}
for(let i=0;i<=1000;i++){
  const p=climb(i/500),y=floor(p.x,p.z);
  assert(clear(p.x,p.z,.61));
  assert(Math.abs(y-p.y)<.033);
}
console.log(seen.size+' connected square metres, '+steps+' clear trail samples and a '+trip.getLength().toFixed(1)+' m ride.');

function build(low){
  const root=new T.Scene();
  const palace=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
  const props={sakura:new T.Texture(),palace};
  const region=court(root,{grass:new T.Texture(),sky:new T.Texture(),props,low});
  assert.equal(palace.parent.name,'Cloud Palace');
  const find=name=>{
    const q=root.getObjectByName(name);assert(q,name+' is missing');return q;
  };
  root.updateMatrixWorld(true);
  return {root,region,find};
}
function contact(find,low){
  const ray=new T.Raycaster(),up=V(0,1,0),down=V(0,-1,0);
  for(const [x,z] of [[1.48,-6.39],[-1.48,-3.61],...sites.map(q=>q.entry)]){
    ray.set(V(x,31,z),down);
    const hit=ray.intersectObject(find('Garden paths'))[0]?.point;
    assert(Math.abs(hit.y-height(x,z))<.144,'ground mismatch at '+[x,z]+' '+hit.y+' vs '+height(x,z));
  }
  for(const span of bridges){
    const obj=find('Stone bridge '+span.x+' '+span.z);
    for(let k=0;k<=30;k++){
      const u=2*k/30-1,x=span.x+span.l*u,z=span.z;
      const y=deck(span,u);
      assert(clear(x,z,.947));
      assert(!clear(x,z+span.w-.11));
      assert(Math.abs(floor(x,z)-y)<.041);
      if(!k||k===30)continue;
      ray.set(V(x,y+.31,z),down);
      const hit=ray.intersectObject(obj)[0]?.point;
      assert(hit&&Math.abs(hit.y-y)<.027,'stepping through the bridge');
    }
  }
  if(low)return;
  const walk=find('Spiral gallery'),roofs=find('Three jade roofs');
  let gap=0;
  for(let j=0;j<=72;j++)for(const off of [-.693,0,.693]){
    const p=climb(j/36,off);
    ray.set(p.clone().add(V(0,.35,0)),down);
    const deck=ray.intersectObject(walk)[0]?.point;
    assert(deck,'no floor below a storey');
    gap=Math.max(gap,Math.abs(deck.y-p.y));
    ray.set(p.clone().add(V(0,.17,0)),up);
    const hit=ray.intersectObjects([roofs,walk])[0]?.point;
    assert(!hit||hit.y-p.y>2.11,'head obstructed on the way up');
    assert(clear(p.x,p.z,.43));
  }
  assert(gap<.047);
  console.log('4 stone bridges, '+gap.toFixed(3)+'m maximum height difference on the ascent, at least 2.11m overhead.');
}
function skin(find,region){
  const m=find('Jade dragon scales');
  const {skinWeight:w,skinIndex:j}=m.geometry.attributes;
  const spine=m.skeleton.bones;
  assert(m.isSkinnedMesh&&spine.length===41);
  for(let i=0;i<w.count;i++){
    assert(Math.abs(w.getX(i)+w.getY(i)-1)<.00001);
    assert(j.getX(i)>=0&&j.getY(i)<spine.length);
  }
  const eye=V(-34,2.31,-39),v=V();region.perform('dragon',0);
  let peak=0;
  for(let k=0;k<=216;k++){
    region.tick(k/9,eye,null,0);
    m.updateWorldMatrix(true,true);
    for(let i=1;i<spine.length;i++){
      peak=Math.max(peak,Math.abs(spine[i-1].position.distanceTo(spine[i].position)-.763));
    }
    for(let i=0;i<w.count;i+=167){
      m.getVertexPosition(i,v);
      assert(v.toArray().every(Number.isFinite));
    }
  }
  assert(peak<.003,'dragon spine stretches by '+peak);
  console.log('41 dragon joints, maximum spacing error '+(peak*1000).toFixed(2)+'mm.');
}
function verify(low){
  const {root,region,find}=build(low);
  root.traverse(m=>{
    if(!m.geometry)return;
    const g=m.geometry;
    for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),m.name+' invalid vertex');
    if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count),m.name+' invalid index');
  });
  contact(find,low);
  const ray=new T.Raycaster(),pose=new T.Matrix4(),camera=new T.PerspectiveCamera(55,1.67,.035,400);
  let maxCalls=0,maxTriangles=0;
  for(const [i,{id,entry:[x,z],aim:[a,b]}] of sites.entries()){
    const t=31*i,p=V(x,floor(x,z)+1.671,z);
    camera.position.copy(p);camera.lookAt(a,p.y,b);camera.updateMatrixWorld();
    const advance=sec=>region.tick(t+sec,p,low?null:camera,i%2);
    const sound=region.perform(id,t);assert(sound.at.isVector3&&sound.hz>0&&sound.notes.length);
    advance(2.71);
    const select=(name,offset=V(),origin=p)=>{
      ray.set(origin,find(name).localToWorld(offset).sub(origin).normalize());
      return region.touch(ray,t+2.71);
    };
    if(id==='blossom')assert(find('Petal waltz').visible);
    if(id==='pagoda'){
      assert(find('Echo of the bell').visible);
      const origin=climb(2).add(V(0,1.7,-.37));
      assert(select('Temple bell',V(0,-2.36,0),origin)?.text.includes('bell'));
    }
    if(id==='dragon')assert(select('River dragon',V(0,0,1.29))?.text.includes('dragon'));
    if(id==='moon')assert(find('Floating wishes').visible);
    if(id==='cranes')assert(select('Red crowned crane')?.text.includes('crane'));
    if(id==='tea'){
      assert(find('Pouring tea').visible);
      assert(select('Tea bowl 2')?.text.includes('tea'));
      advance(5.417);
      assert(find('Pouring tea').visible);
    }
    if(id==='fans'){
      assert(find('Dancing petals').visible);
      assert(select('Blossom fan 2',V(0,3.23,0))?.text.includes('blossoms'));
    }
    let calls=0,triangles=0;
    root.traverseVisible(m=>{
      if(!m.geometry)return;
      calls++;
      triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);
      if(!m.isInstancedMesh)return;
      assert(m.count<=m.instanceMatrix.count);
      for(let j=0;j<m.count;j++){
        m.getMatrixAt(j,pose);
        assert(pose.elements.every(Number.isFinite),m.name+' invalid instance');
        assert(pose.determinant()>0,m.name+' collapsed instance');
      }
    });
    maxCalls=Math.max(maxCalls,calls);maxTriangles=Math.max(maxTriangles,triangles);
    advance(24);
    if(id==='blossom')assert(!find('Petal waltz').visible);
    if(id==='pagoda')assert(!find('Echo of the bell').visible);
    if(id==='tea')assert(!find('Pouring tea').visible);
    if(id==='fans')assert(!find('Dancing petals').visible);
  }
  console.log((low?'Stereo':'Desktop')+' · '+maxCalls+' batches, '+Math.round(maxTriangles)+' triangles before renderer culling.');
  if(low)skin(find,region);
}
verify(false);verify(true);
delete globalThis.document;
