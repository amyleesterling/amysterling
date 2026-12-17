// Validate the production texture-loading path and plant LOD buffers,
// including stereo culling, switching viewpoints and releasing a world.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
const noop=()=>{},gradient=()=>({addColorStop:noop});
const canvas=new Proxy({createRadialGradient:gradient,createLinearGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement(){return {getContext:()=>canvas}}};
const T=await import('three');
const {prepareCourt}=await import('../court.js');
const {gardenHeight}=await import('../botanic-ground.js');
const V=(...p)=>new T.Vector3(...p);
const maps=new Map();
const create=await prepareCourt(null,{async loadAsync(url){
  const data=readFileSync(new URL('../'+url,import.meta.url));
  assert.equal(data.toString('ascii',0,4),'RIFF',url);
  assert.equal(data.toString('ascii',8,12),'WEBP',url);
  assert(!maps.has(url));const t=new T.Texture();maps.set(url,t);return t;
}});
assert.equal(maps.size,11);
for(const [url,t] of maps){
  const linear=/(current|veins)\.webp/.test(url);
  assert.equal(t.colorSpace,linear?T.NoColorSpace:T.SRGBColorSpace,url);
}
for(const low of [true,false]){
  const scene=new T.Scene(),props={sakura:new T.Texture(),palace:new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())};
  const region=create(scene,{props,sky:new T.Texture(),grass:new T.Texture(),low});
  const seen=new Set();
  scene.traverse(o=>{
    if(!o.material)return;
    for(const value of Object.values(o.material))if(value?.isTexture)seen.add(value);
    for(const u of Object.values(o.material.uniforms||{}))if(u.value?.isTexture)seen.add(u.value);
  });
  for(const [url,t] of maps)assert(seen.has(t),url+' is not released during travel');
  const earth=scene.getObjectByName('Garden paths');
  const yAt=gardenHeight(earth.geometry,earth.geometry.parameters.widthSegments);
  const q=new T.Matrix4(),eye=V(),ray=new T.Raycaster(),down=V(0,-1,0);
  const cam=new T.PerspectiveCamera(61,1.7,.051,170);
  const totals=new Map(),tested=new Set();
  let worst=0,active=0,far=0;
  const rooted=['Lacquer peonies','Petal litter','Water irises','Tea hedges','Stonecrop','Lane edges','Maidenhair ferns','Copper maples','River willows'];
  for(const [i,site] of region.sites.entries()){
    const [x,z]=site.entry;
    eye.set(x,region.floor(x,z)+1.57,z);
    ray.set(V(x,54,z),down);
    const hit=ray.intersectObject(earth,false)[0];
    assert(Math.abs(hit.point.y-yAt(x,z))<.00003,site.id);
    cam.position.copy(eye);cam.lookAt(site.aim[0],eye.y,site.aim[1]);cam.updateMatrixWorld();
    for(const camera of [null,cam,null]){
      region.tick(31*i+3.17,eye,camera,.5);
      let triangles=0;
      scene.traverseVisible(m=>{
        if(!m.isInstancedMesh||!rooted.includes(m.name))return;
        assert(m.count<=m.instanceMatrix.count,m.name);
        tested.add(m.name);
        totals.set(m.name,(totals.get(m.name)||0)+m.count);
        triangles+=m.geometry.index.count/3*m.count;
        for(let j=0;j<m.count;j++){
          m.getMatrixAt(j,q);assert(q.determinant()>0);
          const p=V().setFromMatrixPosition(q);
          const delta=Math.abs(yAt(p.x,p.z)-p.y);
          const edge=eye.distanceTo(p);
          if(!['River willows','Copper maples','Stonecrop'].includes(m.name))worst=Math.max(worst,delta);
          if(m.name==='Petal litter')assert(delta<.008);
          if(m.name==='Lane edges')assert(edge<24.01);
          far=Math.max(far,edge);
        }
      });
      active=Math.max(active,triangles);
    }
  }
  for(const q of rooted)assert(tested.has(q),q+' never visible');
  assert(worst<.043,worst);
  region.tick(300,V(1e4,1e4,1e4),null);
  scene.traverseVisible(m=>assert(!rooted.includes(m.name),m.name+' failed to cull'));
  console.log((low?'Mobile':'Desktop')+' · '+maps.size+' disposable maps, '+tested.size+' planting layers, maximum root offset '+(1000*worst).toFixed(1)+' mm, '+active+' peak sampled planting triangles');
}
