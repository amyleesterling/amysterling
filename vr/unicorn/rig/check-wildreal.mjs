// Node 22.15+. Check loaded maps, seams, footrests, fox paths and
// animation/culling with the actual roost, not a geometry stub.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
const noop=()=>{},gradient=()=>({addColorStop:noop});
const canvas=new Proxy({createRadialGradient:gradient,createLinearGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement(){return {getContext:()=>canvas}}};
const T=await import('three');
const {sculptLoader}=await import('./sculpt-loader.mjs');
const {prepareFalls}=await import('../wildrose.js');
const {course,width,spans,timber,waterline}=await import('../wildrose-plan.js');
const loader=sculptLoader(),V=(...v)=>new T.Vector3(...v);
const maps=new Map();
const create=await prepareFalls(loader,{loadAsync:async url=>{
  const m=new T.Texture();
  if(url.startsWith('assets/wildreal/')){
    const data=readFileSync(new URL('../'+url,import.meta.url));
    assert.equal(data.toString('ascii',0,4),'RIFF',url);
    assert.equal(data.toString('ascii',8,12),'WEBP',url);
    maps.set(url,m);
  }
  return m;
}});
assert.equal(maps.size,15);
const rocks=await loader.loadAsync('../nursery/assets/rock_moss_set_01.glb');
const down=V(0,-1,0),ray=new T.Raycaster();
const q=new T.Vector3();
function top(mesh,p){
  ray.set(p,down);
  const hit=ray.intersectObject(mesh,true)[0];
  assert(hit,'missed '+mesh.name+' at '+p.toArray());
  return hit.point.y;
}
for(const low of [true,false]){
  const root=new T.Scene();
  const region=create(root,{tree:rocks,rocks,sky:new T.Texture(),grass:new T.Texture(),low});
  const find=name=>{const m=root.getObjectByName(name);assert(m,name);return m};
  const roost=find('Kingfisher roost'),den=find('Foxglove Hollow');
  const bark=find('Bent willow perches'),water=find('Wildrose river');
  const view=V(-11,5.086,8);
  region.tick(.31,view);root.updateMatrixWorld(true);
  const alive=new Set();
  root.traverse(o=>{
    if(!o.material)return;
    for(const v of Object.values(o.material))if(v?.isTexture)alive.add(v);
    for(const u of Object.values(o.material.uniforms||{}))if(u.value?.isTexture)alive.add(u.value);
  });
  for(const [name,asset] of maps){
    assert(alive.has(asset),name+' not covered by scene disposal');
    assert.equal(asset.wrapT,T.RepeatWrapping,name);
    const linear=/(ridges|grain|granite-normal|lay|current|veins)\.webp/.test(name);
    assert.equal(asset.colorSpace,linear?T.NoColorSpace:T.SRGBColorSpace,name);
  }
  let feet=0,deck=0;
  for(const [x,y,z] of [[-1.074,0,.046],[1.027,0,.044],[-.338,-.047,-.163]]){
    for(const side of [-.073,0,.073]){
      const target=roost.localToWorld(V(x+side,y,z));
      feet=Math.max(feet,Math.abs(top(bark,q.copy(target).add(V(0,.19,0)))-target.y));
    }
  }
  assert(feet<.011,'bird foot contact off '+feet);
  for(const [i,span] of spans.entries()){
    const near=find('Crossing '+(i+1)),far=find('Far crossing '+(i+1));
    for(const side of [-1.29,0,1.29])for(let j=0;j<17;j++){
      const at=timber(span,-.98+j*.1225,side);
      const floor=top(near,q.copy(at).add(V(0,.63,0)));
      deck=Math.max(deck,Math.abs(floor-at.y));
    }
    for(const d of [0,12,24.3,41]){
      region.tick(1.11,V(span.x,6,span.z+d));
      assert.notEqual(near.visible,far.visible,'missing or duplicate bridge '+i);
    }
  }
  assert(deck<.034,'bridge deck error '+deck);
  for(let j=0;j<51;j++){
    const z=-55+j*2.41;
    for(const side of [-.67,0,.67]){
      const x=course(z)+side*width(z);
      const d=Math.abs(top(water,q.set(x,14,z))-waterline(z));
      assert(d<.021,'water seam at '+[x,z,d]);
    }
  }
  region.perform('rapids',2);
  region.tick(4.5,view);
  const fish=find('Rainbow trout');
  assert(fish.count>=3&&fish.material.map,'salmon run');
  assert(!den.visible&&roost.visible);
  const ledge=find('Mossy steps'),obstructions=[];
  const m=new T.Matrix4(),u=V(),size=V(),turn=new T.Quaternion();
  for(let i=0;i<ledge.count;i++){
    ledge.getMatrixAt(i,m);m.decompose(u,turn,size);
    if(u.z>9&&u.z<25&&Math.abs(u.x+13)<6){
      obstructions.push([u.x,u.z,Math.max(size.x,size.z)]);
    }
  }
  assert(obstructions.length>20);
  let gap=Infinity;
  for(let j=0;j<49;j++){
    region.tick(4.5+j*.053,view);
    for(let i=0;i<fish.count;i++){
      fish.getMatrixAt(i,m);u.setFromMatrixPosition(m);
      for(const [x,z,w] of obstructions)gap=Math.min(gap,Math.hypot(x-u.x,z-u.z)-w);
    }
  }
  assert(gap>.31,'trout crosses a boulder at '+gap);

  region.tick(7.2,V(-44,4.26,25));
  assert(den.visible&&!roost.visible&&!fish.visible);
  const obstacles=['Old oak den','Amanita and bracket fungi','Briar roses on the den'].map(find);
  for(const x of [-1.343,1.116])for(const dx of [-.288,0,.288])for(const y of [.172,.413,.741]){
    const from=den.localToWorld(V(x+dx,y,.71));
    const to=den.localToWorld(V(x+dx,y,4.9));
    ray.set(from,to.sub(from).normalize());ray.far=4.18;
    assert.equal(ray.intersectObjects(obstacles).length,0,'kit path at '+[x,dx,y]);
  }
  ray.far=Infinity;
  region.perform('veil',8);
  region.tick(10.73,V(-13,7.713,-64));
  assert(find('Parting veil').material.uniforms.open.value>.99);
  assert.equal(find('Parting veil').material.uniforms.froth.value,water.material.uniforms.ripples.value);
  console.log((low?'Mobile':'Desktop')+' · '+maps.size+' maps covered. Peak perch and deck errors '+[feet,deck].map(v=>(v*1000).toFixed(1)).join(' / ')+' mm. Smallest trout centre to rock margin '+gap.toFixed(3)+' m.');
}
delete globalThis.document;
