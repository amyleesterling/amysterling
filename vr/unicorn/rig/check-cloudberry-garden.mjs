// Exercise the actual loaded meadow, placement and both controller rays
// through a whole berry harvest. No WebGL or network required.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
const canvas=new Proxy({},{get:()=>()=>canvas});
globalThis.Path2D=class{constructor(){return canvas}};
globalThis.document={createElement:()=>({getContext:()=>canvas})};
const T=await import('three');
const {prepareMeadow}=await import('../cloudberry.js');
const {gardenHeight}=await import('../botanic-ground.js');
const {basket,prairie,pond}=await import('../cloudberry-plan.js');
const V=(...v)=>new T.Vector3(...v),maps=new Map();
const create=await prepareMeadow(null,{async loadAsync(url){
  const data=readFileSync(new URL('../'+url,import.meta.url));
  if(url.endsWith('.webp'))assert.equal(data.toString('ascii',8,12),'WEBP',url);
  else assert.equal(data[0],255,url);
  assert(!maps.has(url));
  const map=new T.Texture();maps.set(url,map);return map;
}});
assert.equal(maps.size,12);
for(const [url,map] of maps){
  const linear=/(ridges|veins|current)\.webp/.test(url);
  assert.equal(map.colorSpace,linear?T.NoColorSpace:T.SRGBColorSpace);
}
for(const low of [true,false]){
  const scene=new T.Scene(),distant=new T.Mesh(new T.PlaneGeometry(680,680),new T.ShaderMaterial({defines:{LAKE:1}}));
  distant.position.y=-.13;scene.add(distant);
  const game=create(scene,{grass:new T.Texture(),sky:new T.Texture(),low});
  const near=n=>scene.getObjectByName(n);
  const seen=new Set();
  scene.traverse(o=>{
    if(!o.material)return;
    for(const map of Object.values(o.material))if(map?.isTexture)seen.add(map);
    for(const u of Object.values(o.material.uniforms||{}))if(u.value?.isTexture)seen.add(u.value);
  });
  for(const [url,tex] of maps)assert(seen.has(tex),'unreleased map '+url);
  const terrain=near('Living hillside').geometry;
  const yAt=gardenHeight(terrain,terrain.parameters.widthSegments);
  const water=near('Kingfisher blue shallows').geometry.attributes;
  for(let j=0;j<water.position.count;j++){
    const p=V().fromBufferAttribute(water.position,j);
    assert(Math.abs(p.y+.13)<.00001);
    assert(Math.abs(p.y-yAt(p.x,p.z)-water.waterDepth.getX(j))<.00001);
    assert(p.y-distant.position.y>.15,'background water coplanar with pond');
    if(pond(p.x,p.z)>1.107)assert(water.waterDepth.getX(j)<0,'exposed pond seam');
  }
  let rim=0;
  for(let i=0;i<1000;i++){
    const a=i*Math.PI/500;
    const x=2+19.6*1.0451*Math.cos(a),z=58+13.8*1.0451*Math.sin(a);
    rim=Math.max(rim,Math.abs(yAt(x,z)-game.floor(x,z)));
  }
  assert(rim<.068,'bank error '+rim);
  let error=0;
  for(const [x,z] of prairie.ridePoints)error=Math.max(error,Math.abs(yAt(x,z)-game.floor(x,z)));
  assert(error<.06,'route error '+error);
  for(const {entry:[x,z]} of game.sites){
    const eye=V(x,game.floor(x,z)+1.57,z);
    game.tick(.1,eye,null,0);
    const totals={};
    scene.traverseVisible(m=>{
      if(!m.isInstancedMesh)return;
      assert(m.count<=m.instanceMatrix.count);
      totals[m.name]=(totals[m.name]||0)+m.count;
    });
    assert.equal(totals['Orchard wood'],totals['Pear leaves']);
  }
  const play=game.activities.berries,eye=V(-41,3.65,-24);
  const berries=near('Ripe cloudberries'),m=new T.Matrix4();
  const berry=i=>{berries.getMatrixAt(i,m);return V().setFromMatrixPosition(m)};
  const picked=p=>Math.hypot(p.x-basket[0],p.z-basket[1])<.67;
  const countPicked=()=>Array.from({length:berries.count},(_,i)=>picked(berry(i))).filter(Boolean).length;
  let t=1;
  const tick=dt=>{
    t+=dt;game.tick(t,eye,null,.041);scene.updateMatrixWorld(true);
    assert(play.prompt.length<=80);assert(play.choices.every(line=>line.length<=16));
    assert(berries.instanceMatrix.array.every(Number.isFinite));
  };
  tick(.1);
  const original=berries.instanceMatrix.array.slice();
  const hand=side=>eye.clone().add(V(.319*side,-.179,.17));
  function point(side,p){
    const from=hand(side);
    return game.touch(new T.Raycaster(from,p.clone().sub(from).normalize()),t);
  }
  for(const side of [-1,1]){
    assert.equal(countPicked(),0);play.focus(true,t);
    for(let i=0;i<3;i++){
      const hit=point(side,berry(i));assert(hit?.game&&hit.hz>0);
      tick(1.9);assert.equal(countPicked(),i+1);
    }
    assert(play.choose(side<0?0:1,t).game);
    tick(3);assert.equal(countPicked(),10);
    const event=play.choose(2,t);assert(event.game&&event.notes.length>=3);
    tick(3);assert.equal(countPicked(),14);
    const upload=berries.instanceMatrix.version;
    tick(18.7);assert.equal(countPicked(),14);assert.equal(berries.instanceMatrix.version,upload);
    for(let color=0;color<3;color++){
      if(color)play.choose(0,t);
      tick(.2);
      const flower=near('Choose flowers '+color);
      assert(flower.visible);
      assert(point(side,flower.getWorldPosition(V()))?.game);
      tick(1.3);assert(near('Basket garland '+color).visible);
      for(let j=0;j<3;j++){
        if(j)play.choose(1,t);
        tick(.26);
        const bow=near('Choose ribbon '+j);
        assert(bow.visible);
        assert(point(side,bow.getWorldPosition(V()))?.game);
        tick(.79);
        assert(near('Silk ribbon '+j).visible);
        assert.equal(play.choices[2],'Pick again');
      }
    }
    play.choose(2,t);tick(.91);
    assert.equal(countPicked(),0);assert.deepEqual(berries.instanceMatrix.array,original);
    play.focus(false,t);
  }
  // Previous one-button gathering, the untouched basket and respawn.
  assert(game.perform('berries',t).hz===392);
  tick(5.81);assert.equal(countPicked(),14);
  tick(11);assert.deepEqual(berries.instanceMatrix.array,original);
  console.log(low?'Stereo':'Desktop',maps.size+' disposable maps, '+Math.round(rim*1e3)+' mm bank, '+Math.round(error*1e3)+
    ' mm maximum trail height error, 18 flower/ribbon combinations and one-button harvest passed.');
}
