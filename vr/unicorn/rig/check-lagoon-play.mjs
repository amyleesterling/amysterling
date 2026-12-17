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
const {lagoon}=await import('../lagoon.js');
const {swimLane,circuitSeconds}=await import('../reef-layout.js');
const {rayGarden}=await import('../lagoon-rays.js');
const {bench}=await import('../lagoon-atelier.js');
const {nurseryAt}=await import('../lagoon-nursery.js');
const {musicAt}=await import('../lagoon-concert.js');
const V=(...p)=>new T.Vector3(...p);
// A cue changes only the angular speed of the three rays. At 24 Hz
// there must be no stationary turn, collision or path jump on re-entry.
const garden=rayGarden();
const dirs=[null,null,null];
let maxTurn=0;
for(let j=0;j<77*24;j++){
  const t=j/24;
  if(j%191===0||j%544===0)garden.call(t);
  const points=[];
  for(const [i,ray] of garden.rays.entries()){
    const p=ray.sample(t,V()),step=ray.sample(t+.092,V()).sub(p);
    assert(step.length()>.06&&step.length()<.57,'Ray sped up or stalled');
    if(dirs[i])maxTurn=Math.max(maxTurn,dirs[i].angleTo(step)*24*180/Math.PI);
    dirs[i]=step;
    for(const a of points)assert(a.distanceTo(p)>6.6,'Rays too close to one another');
    points.push(p);
    assert(p.distanceTo(V(-26,1.22,8))>4.61,'Ray too close to a visitor');
  }
}
assert(maxTurn<58,'Abrupt ray turn '+maxTurn);
console.log('Ray sweep',maxTurn.toFixed(1),'degrees per second at most');
for(const low of [true,false]){
  const root=new T.Scene(),music=[],eye=V();
  const region=lagoon(root,{low,grass:new T.Texture(),sound:{sing(p,hz,notes){music.push([hz,notes])}}});
  const find=name=>{const o=root.getObjectByName(name);assert(o,'Missing '+name);return o};
  let site,ui,t=0;
  function step(dt=0){
    t+=dt;
    region.tick(t,eye,null);root.updateMatrixWorld(true);
    if(!ui)return;
    assert.equal(ui.choices.length,3);
    assert(ui.choices.every(k=>k.length>0&&k.length<=16),ui.choices);
    assert(ui.prompt.length>0&&ui.prompt.length<=80,ui.prompt);
  }
  function jump(id){
    site=region.sites.find(q=>q.id===id);
    ui=region.activities[id];
    const [x,z]=site.entry;
    assert(region.clear(x,z,.71));
    eye.set(x,region.floor(x,z)+1.53,z);
    step(7.253);
    if(id!=='cove')assert(region.perform(id,t).hz);
  }
  function visible(name,point=V()){
    const obj=find(name),[x,z]=site.aim;
    const at=obj.localToWorld(point);
    for(const aspect of [.405,.462,1.777]){
      const camera=new T.PerspectiveCamera(aspect<.8?64:45,aspect,.035,400);
      camera.zoom=aspect<.8?site.portraitLens:site.lens;
      camera.position.copy(eye);
      camera.rotation.set(-site.pitch,-Math.atan2(x-eye.x,eye.z-z),0,'YXZ');
      camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
      const ndc=at.clone().project(camera);
      assert(Math.max(Math.abs(ndc.x),Math.abs(ndc.y))<.994&&ndc.z<1,
        name+' out of frame '+ndc.toArray());
    }
  }
  function tap(name,point=V()){
    const dir=find(name).localToWorld(point).sub(eye).normalize();
    const event=region.touch(new T.Raycaster(eye.clone(),dir),t);
    assert(event?.game&&event.text,'Missed '+name);
    return event;
  }
  function button(i){
    const event=ui.choose(i,t);
    assert(event?.text&&event.text.length<=80,event?.text);
    return event;
  }
  for(const p of [bench,musicAt,nurseryAt])assert(!region.clear(p.x,p.z,.41));
  for(let j=0;j<500;j++){
    const p=swimLane(j*circuitSeconds/500);
    assert(region.clear(p.x,p.z,1.486),'Blocked swim lane at '+p.toArray());
  }
  jump('crown');
  const necklace=find('The pearl necklace');
  for(let i=0;i<3;i++){
    visible('Pattern '+i);
    assert.match(tap('Pattern '+i).text,/colors/);step(1.393);
    assert.equal(necklace.count,[28,34,26][i]);
    assert.match(tap('Dye '+i).text,/pendant/);step(1.371);
    const name=['Scallop','Spiral shell','Sea star'][i];
    assert.match(tap(name+' sample').text,/pearls/);step(1.318);
    assert(find(name).visible);
    button(0);step(2.12);visible(name);
    const matrix=new T.Matrix4(),prev=new T.Color(),next=new T.Color();
    const bead=i+5;
    necklace.getMatrixAt(bead,matrix);
    necklace.getColorAt(bead,prev);
    const point=V().setFromMatrixPosition(matrix);
    assert.match(tap(necklace.name,point).text,new RegExp('pearl '+(bead+1)+'\\.'));
    step(.1);
    necklace.getColorAt(bead,next);assert(!next.equals(prev));
    assert(find('Selected pearl').visible);
    button(1);button(0);button(2);step(1.74);
    assert(!find('Selected pearl').visible);
    button(2);step(.8);
    assert.equal(ui.choices[0],'Dewdrops');
  }

  jump('pass');
  const parent=find('Sol');
  assert.match(tap('Sol').text,/babies/);
  for(const [i,name] of ['Peach','Mint','Lilac'].entries()){
    const child=find(name);
    assert(child.isSkinnedMesh&&child.skeleton.bones.length>=13);
    visible(name);
    const home=child.position.clone();
    assert(tap(name).text.includes(name));
    step(2.17);assert(child.position.distanceTo(home)>.98);
    visible(name);button(i);step(.83);
    if(i===1)assert(find('Pink shrimp').parent.children.some(m=>m.name==='Pink shrimp'&&m.visible));
    step(1.46);
    const joint=(o,id)=>o.skeleton.getBoneByName(id);
    if(i===0){
      const a=joint(parent,'Coronet').localToWorld(V(0,-.134,.978));
      const b=joint(child,'Coronet').localToWorld(V(0,-.134,.822));
      assert(a.distanceTo(b)<.012,'Missed kiss '+a.distanceTo(b));
    }
    if(i===2)assert(joint(child,'Eye 1').scale.y<.13);
    assert(find(name+' heart').visible);
    step(4.47);assert(child.position.distanceTo(home)<.071);
  }
  assert.equal(ui.choices[0],'Parade');
  button(0);step(3.187);
  for(const name of ['Sol','Peach','Mint','Lilac']){
    visible(name);
    const o=find(name);
    assert(o.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
    for(let j=0;j<o.geometry.attributes.position.count;j+=19){
      const v=o.getVertexPosition(j,V()).applyMatrix4(o.matrixWorld);
      assert(v.toArray().every(Number.isFinite));
    }
  }
  step(6.79);button(1);step(4.121);
  assert(find('Mint').skeleton.getBoneByName('Eye 1').scale.y<.13);
  step(5.945);button(2);step(.216);
  assert.equal(ui.choices[0],'Peach');
  assert(!find('Lilac heart').visible);

  jump('grotto');
  const frequencies=[],keys=['Blue','Rose','Honey'];
  for(const k of keys){visible(k+' jellyfish');visible(k+' string')}
  for(const [j,i] of [2,1,0,0,2,1,0,1].entries()){
    const note=j%3===0?button(i):tap(keys[i]+(j%3===1?' jellyfish':' string'));
    assert.equal(note.hz,[392,493.8833,587.3295][i]);
    frequencies.push(note.hz);step(.283);
  }
  assert.equal(ui.choices[0],'Play my tune');
  music.length=0;button(0);
  for(let j=0;j<41;j++)step(.11);
  assert.deepEqual(music.map(q=>q[0]),frequencies);
  music.length=0;button(1);
  for(let j=0;j<37;j++)step(.113);
  assert.deepEqual(music.map(q=>q[0]),frequencies.flatMap(f=>[f,f*.5]));
  button(2);step(.2);assert.equal(ui.choices[0],'Blue');

  jump('mantas');
  assert.equal(ui.title,'Manta mirror');
  visible('Pip',V(0,.4,.04));
  const crabPoint=find('Pip').localToWorld(V(0,.44,.04)).sub(eye).normalize();
  const greeting=region.touch(new T.Raycaster(eye.clone(),crabPoint),t);
  assert(greeting?.text.includes('Pip')&&!greeting.game,'Hermit discovery');
  step(.773);
  assert(Math.abs(find('Pip').skeleton.getBoneByName('Wave -1').rotation.z)>.117);
  for(const n of ['Eagle rays','Christmas tree worms','Giant clams','Feather stars','Scallops']){
    const m=find(n);
    assert(m.isInstancedMesh&&m.count<=m.instanceMatrix.count,n);
    assert(m.count>0||root.getObjectByName(n+' · distance')?.count>0,n+' culling');
    for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite),n);
  }
  jump('hall');
  assert(!ui&&region.ballet&&region.sightline);
  jump('cove');
  for(const n of ['Seahorse nursery','Pearl atelier','Moonbell trio']){
    assert(!find(n).visible);
    find(n).traverse(m=>{
      if(m.geometry){
        for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite),m.name);
      }
    });
  }
  console.log('Pearl Lagoon',low?'mobile':'desktop','✓ three necklaces, bead edits, three baby seahorses, eight notes and harmonies, hermit, clear swim loop');
}
