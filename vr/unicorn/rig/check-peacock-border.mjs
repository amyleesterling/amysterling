// Check both budgets, wind bounds and clear sightlines from the new
// promenade stop, against the actual dancing and foraging skeletons.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(key,context,next){
  if(key==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(key,context);
}});
const T=await import('three');
const {sites,gardenSurface,pathDistance}=await import('../estate-plan.js');
const {peafowl}=await import('../garden-peafowl.js');
const {peacockBorder}=await import('../peacock-border.js');

const site=sites.findIndex(s=>s.id==='peacock'),{x,z,entry}=sites[site];
const eye=new T.Vector3(entry[0],1.55,entry[1]);
const at=new T.Vector3(),ray=new T.Raycaster();
for(const low of [true,false]){
  const garden=new T.Group();
  const tick=peacockBorder(garden,low),birds=peafowl(new T.Group(),low,site);
  tick(0,eye,null);garden.updateMatrixWorld(true);
  const parts=[];
  let triangles=0,draws=0,room=Infinity,path=Infinity;
  garden.traverseVisible(m=>{
    if(!m.isMesh)return;
    draws++;triangles+=m.geometry.index.count/3;
    const {position,normal,uv,flex}=m.geometry.attributes;
    assert(m.geometry.index.array.every(i=>i<position.count));
    assert(uv.array.every(Number.isFinite));
    if(m.material.transparent){
      for(let j=0;j<position.count;j++){
        at.fromBufferAttribute(position,j);
        const y=gardenSurface(at.x,at.z);
        assert(at.y>y&&at.y<y+.011,'contact shade misses the ground');
      }
      return;
    }
    parts.push(m);
    assert(uv.array.every(v=>v>=0&&v<=1));
    assert(normal.array.every(Number.isFinite)&&flex.array.every(Number.isFinite));
    for(let j=0;j<position.count;j++){
      at.fromBufferAttribute(position,j);
      // Upper bound for both sine waves acting together.
      const gust=flex.getX(j)*.063;
      room=Math.min(room,Math.hypot(at.x-x,at.z-z)-gust);
      path=Math.min(path,pathDistance(at.x,at.z)-gust);
    }
  });
  assert(room>=3.65&&path>3.35);
  assert(draws<7&&triangles<(low?20000:50000));

  // Treat every plant as solid even across the transparent foliage.
  for(let i=0;i<=48;i++){
    const age=i*.25;
    birds.update(age,eye,{site,age});birds.root.updateMatrixWorld(true);
    for(const m of birds.targets){
      const skull=m.getObjectByName('Skull');
      if(!skull)continue;
      skull.getWorldPosition(at);ray.far=at.distanceTo(eye);
      ray.set(eye,at.sub(eye).normalize());
      assert.equal(ray.intersectObjects(parts,false).length,0,m.name+' obscured at '+age);
    }
  }
  const visible=()=>{
    let count=0;garden.traverseVisible(m=>{if(m.isMesh)count++});return count;
  };
  tick(13,at.set(x,1,z+32),null);assert(visible()<draws&&visible()>0);
  tick(14,at.set(x,1,z-70),null);assert.equal(visible(),0);
  tick(15,eye,null);assert.equal(visible(),draws);
  console.log(low?'Mobile':'Desktop',draws+' draws',triangles+' triangles',
    room.toFixed(2)+'m family radius',path.toFixed(2)+'m from the nearest path');
}
