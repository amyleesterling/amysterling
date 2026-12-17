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
const {prepareHollow}=await import('../hollow.js');
const {gardenHeight}=await import('../botanic-ground.js');
const V=(...p)=>new T.Vector3(...p);
const maps=new Map();
const create=await prepareHollow(null,{async loadAsync(url){
  const data=readFileSync(new URL('../'+url,import.meta.url));
  assert.equal(data.toString('ascii',0,4),'RIFF',url);
  assert.equal(data.toString('ascii',8,12),'WEBP',url);
  assert(!maps.has(url));const t=new T.Texture();maps.set(url,t);return t;
}});
assert.equal(maps.size,13);
for(const [url,t] of maps){
  const linear=/(current|veins|ridges|lay)\.webp/.test(url);
  assert.equal(t.colorSpace,linear?T.NoColorSpace:T.SRGBColorSpace,url);
}
for(const low of [true,false]){
  // No legacy magnolia GLB is loaded here. Each of the three crown
  // levels must match its own trunk and petal instances at every split.
  const scene=new T.Scene(),rocks={scene:new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())};
  const region=create(scene,{rocks,sky:new T.Texture(),grass:new T.Texture(),low});
  const found=new Set(),pieces=['Magnolia wood','Magnolia grove','Magnolia petals'].map(()=>[]);
  const named=n=>scene.getObjectByName(n);
  scene.traverse(o=>{
    if(!o.material)return;
    const j=['Magnolia wood','Magnolia grove','Magnolia petals'].indexOf(o.name);
    if(j!==-1)pieces[j].push(o);
    for(const value of Object.values(o.material))if(value?.isTexture)found.add(value);
    for(const u of Object.values(o.material.uniforms||{}))if(u.value?.isTexture)found.add(u.value);
  });
  for(const [url,t] of maps)assert(found.has(t),url+' missing from scene disposal');
  const path=named('Honey-gold paths');
  const yAt=gardenHeight(path.geometry,path.geometry.parameters.widthSegments);
  const stem=named('Parachute seeds'),plume=named('Thistledown');
  assert.equal(stem.instanceMatrix,plume.instanceMatrix,'seed and plume must share transforms');
  assert.equal(plume.material.depthWrite,false);
  assert(plume.material.forceSinglePass&&plume.material.transparent);
  const water=named('Nectar ripples').geometry.attributes;
  for(let i=0;i<water.bed.count;i++){
    const p=V().fromBufferAttribute(water.position,i);
    assert(Math.abs(p.y-yAt(p.x,p.z)-water.bed.getX(i))<.00001,'pond depth mismatch');
  }
  const cam=new T.PerspectiveCamera(56,1.64,.03,160),m=new T.Matrix4(),u=new T.Matrix4();
  const rooted=['Poppy bed','Wild roses','Flower meadow','Heather drifts','Clover and grass',
    'Crested grass','Sorrel','Lady fern','Meadow rushes','Bramble banks'];
  const layers=new Set(),visible=new Set();
  let worst=0,peak=0;
  for(const [i,site] of region.sites.entries()){
    const [x,z]=site.entry;
    const eye=V(x,region.floor(x,z)+1.57,z);
    const t=31*i;
    cam.position.copy(eye);cam.lookAt(site.aim[0],eye.y,site.aim[1]);cam.updateMatrixWorld();
    region.perform(site.id,t);
    for(const camera of [null,cam,null]){
      region.tick(t+3.317,eye,camera,.47);
      if(!camera)for(let k=0;k<3;k++){
        const [trunk,foliage,blossom]=pieces.map(group=>group[k]);
        const n=trunk.count;
        assert.equal(foliage.count,n);assert.equal(blossom.count,n);
        if(n)visible.add(k);
        for(let j=0;j<n;j++){
          trunk.getMatrixAt(j,m);
          for(const part of [foliage,blossom]){
            part.getMatrixAt(j,u);assert(m.equals(u),'canopy offset at '+site.id);
          }
        }
      }
      let count=0;
      scene.traverseVisible(mesh=>{
        if(!mesh.isInstancedMesh||!rooted.includes(mesh.name))return;
        assert(mesh.count<=mesh.instanceMatrix.count);
        count+=mesh.geometry.index.count/3*mesh.count;
        layers.add(mesh.name);
        for(let j=0;j<mesh.count;j++){
          mesh.getMatrixAt(j,m);assert(m.determinant()>0);
          const p=V().setFromMatrixPosition(m);
          worst=Math.max(worst,Math.abs(yAt(p.x,p.z)-p.y));
        }
      });
      peak=Math.max(peak,count);
    }
    if(site.id==='seeds'){
      stem.getMatrixAt(0,m);region.tick(t+22,eye,null);stem.getMatrixAt(0,u);
      assert(!u.equals(m),'the seed must rejoin its head');
      const a=stem.instanceMatrix.version;
      region.tick(t+23,eye,null);
      assert.equal(a,stem.instanceMatrix.version,'settled seeds should not upload every frame');
    }
  }
  assert.equal(visible.size,3);assert(worst<.018);
  for(const name of rooted)assert(layers.has(name),name);
  region.tick(300,V(1e4,1e4,1e4),null);
  scene.traverseVisible(m=>assert(!rooted.includes(m.name),m.name+' failed to cull'));
  console.log(low?'Stereo':'Desktop',maps.size+' maps, three aligned crown levels, '+layers.size+
    ' planting layers, '+(worst*1e3).toFixed(1)+' mm deepest root, '+peak+' peak sampled planting triangles');
}
