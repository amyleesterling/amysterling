// Exercise the actual skins, including the rolled train and stance feet.
// Run with Node 24. No DOM, renderer or external texture loader required.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

registerHooks({resolve(specifier,context,next){
  if(specifier==='three'){
    return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  }
  return next(specifier,context);
}});
const T=await import('three');
const {peafowl}=await import('../garden-peafowl.js');
const {sites,atSite,gardenSurface,walkGarden}=await import('../estate-plan.js');
const V=(...args)=>new T.Vector3(...args);
const {max,min,hypot,abs}=Math;
const site=sites.findIndex(s=>s.id==='peacock');
assert(site>=0);
const {x,z,entry}=sites[site],eye=V(entry[0],1.55,entry[1]);
assert.equal(atSite(...entry),site);
assert.notEqual(walkGarden(...entry),null);

for(const low of [true,false]){
  const family=peafowl(new T.Group(),low,site);
  const {targets,root,update}=family;
  const male=targets.find(m=>m.name==='Peacock'),hen=targets.find(m=>m.name==='Peahen');
  const train=targets.find(m=>m.name==='Ocellated train');
  const chicks=targets.filter(m=>m.name.startsWith('Peachick'));
  assert.equal(chicks.length,2);
  assert.equal(targets.length,5);
  assert(root.position.distanceTo(V(x,gardenSurface(x,z),z))<1e-5);
  let draws=0,triangles=0;
  root.traverse(part=>{
    if(!part.isMesh)return;
    draws++;triangles+=part.geometry.index.count/3;
    if(!part.isSkinnedMesh)return;
    assert.equal(part.userData.estate,site);
    assert(targets.includes(part));
    const {position,skinWeight,skinIndex}=part.geometry.attributes;
    assert(position.array.every(Number.isFinite));
    for(let j=0;j<position.count;j++){
      let sum=0;
      for(let k=0;k<4;k++){
        sum+=skinWeight.getComponent(j,k);
        assert(skinIndex.getComponent(j,k)<part.skeleton.bones.length);
      }
      assert(abs(sum-1)<1e-6);
    }
  });
  assert(draws<=6&&triangles<=(low?20000:55000));
  const plumes=train.skeleton.bones.filter(b=>b.name.startsWith('Quill_'));
  assert(plumes.length>=90&&plumes.every(b=>b.children[0].name.startsWith('Tip_')));
  const features=[];
  for(const b of [male,hen,...chicks]){
    const {position,skinIndex}=b.geometry.attributes;
    const toes=[],bill=[];
    for(let i=0;i<position.count;i++){
      const name=b.skeleton.bones[skinIndex.getX(i)].name;
      if(name.startsWith('Foot_')&&position.getY(i)<.01)toes.push(i);
      if(name==='Lower_bill')bill.push(i);
    }
    assert(toes.length&&bill.length);
    features.push({b,toes,bill});
  }
  const tips=[],uv=train.geometry.attributes.uv;
  for(let j=0;j<uv.count;j++)if(uv.getY(j)>.995)tips.push(j);
  const at=V(),dir=V(),ray=new T.Raycaster();
  const feet=hen.skeleton.bones.filter(b=>b.name.startsWith('Foot_'));
  const down=[false,false],previous=[V(),V()];
  let peak=0,closed=0,bottom=10,beak=10,stride=0,slip=0,visits=0,hop=0,extent=0;
  const fps=30;
  for(let j=0;j<=fps*22;j++){
    const age=j/fps;
    update(age,eye,age<12?{site,age}:null);
    assert(root.visible);
    root.updateMatrixWorld(true);
    const sample=(m,i)=>m.getVertexPosition(i,at).applyMatrix4(m.matrixWorld).sub(root.position);
    if(j%3===0){
      let left=10,right=-10,top=0;
      for(const i of tips){
        sample(train,i);
        left=min(at.x,left);right=max(at.x,right);top=max(top,at.y);
        bottom=min(bottom,at.y);
      }
      if(age<.2||age===12)closed=max(closed,right-left);
      if(age>3&&age<8)assert(top>2.8&&right-left>4);
      peak=max(peak,right-left);
      for(const {b,toes,bill}of features){
        for(const i of toes){
          sample(b,i);
          assert(at.y>=-.001,'feet below the turf');
          extent=max(extent,hypot(at.x,at.z));
        }
        for(const i of bill){
          sample(b,i);
          extent=max(extent,hypot(at.x,at.z));
          if(b===hen)beak=min(beak,at.y);
        }
      }
      hop=max(hop,chicks[0].parent.position.y);
    }
    for(const [k,foot]of feet.entries()){
      const p=foot.getWorldPosition(at).sub(root.position);
      const off=p.y-.024*hen.parent.scale.x;
      const planted=abs(off)<1e-5;
      stride=max(stride,off);
      if(planted&&down[k]){
        slip=max(slip,p.distanceTo(previous[k]));visits++;
      }
      previous[k].copy(p);down[k]=planted;
    }
    if(j===fps*4){
      for(const part of [male,hen,...chicks]){
        const point=part.getObjectByName('Skull').getWorldPosition(at);
        ray.set(eye,dir.copy(point).sub(eye).normalize());
        assert(ray.intersectObject(part,false).length,part.name+' cannot be tapped');
      }
    }
  }
  assert(peak>4.1&&closed<1&&bottom>-.003);
  assert(hop>.07&&beak>.001&&beak<.12);
  assert(visits>560&&stride>.064&&slip<.00023);
  assert(extent<3.55);
  update(24,V(x+55.01,1.5,z),null);
  assert(!root.visible);
  update(25,eye,{site,age:.25});
  assert(root.visible);
  console.log(low?'Mobile':'Desktop',draws+' draws',triangles+' triangles',
    plumes.length+' coverts',peak.toFixed(2)+'m spread',visits+' hen stance samples',
    (slip*1000).toFixed(2)+'mm peak slip',extent.toFixed(2)+'m reach');
}
