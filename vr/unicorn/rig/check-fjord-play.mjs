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
const {frost}=await import('../frost.js');
const V=(...p)=>new T.Vector3(...p);

for(const low of [true,false]){
  const scene=new T.Scene(),fir=new T.Mesh(new T.SphereGeometry(.5,11,8),new T.MeshStandardMaterial());
  const region=frost(scene,{grass:new T.Texture(),sky:new T.Texture(),props:{fir},low});
  const find=name=>{const m=scene.getObjectByName(name);assert(m,name+' missing');return m};
  const vision=V(),ray=new T.Raycaster();
  let t=0,ui;
  function step(sec=0){
    t+=sec;
    region.tick(t,vision,null);
    scene.updateMatrixWorld(true);
    for(const part of Object.values(region.activities)){
      assert(part.title&&part.prompt&&part.prompt.length<=80);
      assert(part.choices.length===3&&part.choices.every(q=>q.length>0&&q.length<=16));
    }
  }
  function go(id){
    const [x,z]=region.sites.find(q=>q.id===id).entry;
    vision.set(x,region.floor(x,z)+1.671,z);
    ui=region.activities[id];assert(ui,id);
    step(19);
  }
  function tap(name,offset=V()){
    const p=find(name).localToWorld(offset);
    ray.set(vision,p.sub(vision).normalize());
    const hit=region.touch(ray,t);
    assert(hit?.text&&hit.at?.isVector3&&hit.hz&&hit.notes?.length,name+' missed');
    return hit.text;
  }
  const kit=find('Pipkin the fox kit');
  go('birches');
  assert.match(tap('Rose heart'),/Just snow/);
  for(const [j,label] of ['Golden star','Rose heart','Spring leaf'].entries()){
    assert.match(tap(label),/found Pipkin/);
    step(.62);assert(kit.position.y>0);
    if(j!==2)assert.match(ui.choose(j,t).text,/Wait/);
    step(3);
  }
  assert.equal(ui.choices[1],'Catch a star');
  ui.choose(1,t);step(1);assert(kit.position.y>.38&&find('Catch a star').visible);
  ui.choose(2,t);step(.71);assert(kit.position.y<-.5);
  assert.match(tap('Rose heart'),/found Pipkin/);

  go('seals');
  assert.match(tap('Mussel'),/same shape/);step(2);
  const bodies=['Mother seal','Harp seal pup 1','Harp seal pup 2'];
  for(let round=0;round<3;round++){
    const fed=new Set();
    for(let i=0;i<3;i++){
      const tray=find('Tidepool kitchen'),wish=find('A hungry thought').parent;
      assert(wish.visible);
      const food=wish.children.find(q=>q.visible&&ui.choices.includes(q.name));
      assert(food);
      const snack=tray.getObjectByName(food.name);
      assert.notEqual(food,snack);
      assert.match(tap(food.name),/loved|happy seals/);
      step(1.123);
      const mouths=bodies.map(n=>find(n).getObjectByName('Whiskers').localToWorld(V(0,-.131,.436)));
      const index=mouths.findIndex(m=>m.distanceTo(snack.getWorldPosition(V()))<.002);
      assert(index>=0,'missed the moving mouth');fed.add(index);
      step(.972);
    }
    assert.equal(fed.size,3);
    ui.choose(0,t);step(.61);assert(find('Bubbles for the seals').visible);
    ui.choose(1,t);step(.43);assert(find('Rainbow beach ball').visible);
    ui.choose(2,t);step(.51);
  }

  go('fort');
  const choir=['Robin','Goldfinch','Blue jay'];
  const home=choir.map(n=>find(n).position.clone());
  assert.match(tap('Robin',V(0,.97,.077)),/snowball/);
  ui.choose(1,t);ui.choose(2,t);
  for(let i=0;i<3;i++){
    step(1.401);
    assert(find('Burst of snow').visible);
    assert(find('Bell '+(i+1)).rotation.z>.12);
    step(.33);
  }
  step(3.13);
  for(const name of choir)assert(Math.abs(find(name).position.z)<.5);
  assert.match(ui.choose(1,t).text,/harmony/);
  ui.choose(2,t);step(4);
  for(const [i,n] of choir.entries())assert(find(n).position.distanceTo(home[i])<.01);
  for(const n of [...choir,kit.name,'Silver the snow fox']){
    const m=find(n);assert(m.isSkinnedMesh);
    const {skinWeight:w}=m.geometry.attributes;
    for(let i=0;i<w.count;i++)assert(Math.abs(w.getX(i)+w.getY(i)-1)<1e-6);
    assert(m.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
  }
  vision.set(0,1.67,-5);step(11);
  for(const n of ['Foxglove drifts','Tidepool kitchen','Snowball Keep']){let active=false;find(n).traverseAncestors(g=>{active||=!g.visible});assert(active||!find(n).visible,n);}
  console.log('Fjord play',low?'mobile':'desktop','✓ 3 fox finds, 9 meals, 3 snowballs, choir and replay');
}
