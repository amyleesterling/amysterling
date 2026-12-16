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
const {constellations}=await import('../constellations.js');
const {starChimes}=await import('../starcave-layout.js');
const V=(...p)=>new T.Vector3(...p);

for(const low of [false,true]){
  const root=new T.Scene(),sounded=[],sound={sing:(p,hz,notes)=>sounded.push(hz)};
  const region=constellations(root,{low,grass:new T.Texture(),gem:new T.Texture(),sound});
  const find=n=>{const a=root.getObjectByName(n);assert(a,n);return a};
  const eye=V();let ui,t=0;
  function step(dt=0){
    t+=dt;region.tick(t,eye,null);
    root.updateMatrixWorld(true);
    for(const q of Object.values(region.activities)){
      assert(q.choices.length===3&&q.choices.every(label=>label.length<=16));
      assert(q.prompt.length<=80,q.prompt);
    }
  }
  const go=id=>{
    const [x,z]=region.sites.find(q=>q.id===id).entry;
    assert(region.clear(x,z,1.27));eye.set(x,region.floor(x,z)+1.67,z);
    ui=region.activities[id];
    step(17);
  };
  function tap(name,offset=V()){
    const dir=find(name).localToWorld(offset).sub(eye).normalize();
    const event=region.touch(new T.Raycaster(eye.clone(),dir),t);
    assert(event?.text,name+' missed');
    return event;
  }
  function choose(i){
    const event=ui.choose(i,t);assert(event.text);return event;
  }
  go('falls');
  const dancer=find('Lumina');
  assert(dancer.isSkinnedMesh);
  assert.match(tap('Twirl lily').text,/Twirl/);
  assert.match(tap('Leap lily').text,/Leap/);
  assert.match(tap('Splash lily').text,/Splash/);
  assert.equal(ui.choices[0],'Encore');
  const noses=[];
  for(let i=0;i<2;i++){
    step(1.145);assert(Math.abs(dancer.rotation.y-3.14)<.2);
    step(2.11);assert(dancer.position.y>2.42);
    noses.push(dancer.getObjectByName('Broad smile').getWorldPosition(V()));
    step(2.4);assert(dancer.position.y<0);assert(find('Dancing droplets').visible);
    step(1.7);
    assert.match(tap('Lumina',V(0,.93,.141)).text,/tickle/);
    choose(i?2:0);
  }
  assert(noses[0].distanceTo(noses[1])<.91);
  assert.equal(ui.choices[0],'Twirl');

  go('grove');
  for(const [i,a,b,n] of [[0,'Sun','Star','Tiger moth'],[1,'Star','Moon','Luna moth'],[2,'Moon','Sun','Comet moth']]){
    tap(a+' cap');
    const e=tap(b+' cap');
    assert(e.text.includes(n),e.text);step(2.03);
    const m=find(n);assert(m.isSkinnedMesh&&m.visible);
    assert(m.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
    assert(m.geometry.attributes.position.array.every(Number.isFinite));
    assert.equal(ui.choices[0],i===2?'Wing dance':'Sun');
  }
  choose(1);step(2.017);
  assert(find('Tiger moth').position.distanceTo(eye)<2.91);
  assert.match(tap('Tiger moth').text,/closer/);
  choose(0);step(2.111);choose(2);step(1.32);
  assert(!find('Luna moth').visible);
  for(const [x,z] of [[31.56,-32.476],[32.861,-33.677],[34.234,-34.35]])assert(!region.clear(x,z,.39));
  for(let u=0;u<1;u+=.01)assert(region.clear(30+10*u,-26-12*u,.7));

  go('echo');
  const keys=['Star','Leaf','Heart'];
  for(const [j,tune] of [[0,1,2],[1,0,1,2],[2,1,0,2,1]].entries()){
    choose(j);
    assert.deepEqual(ui.choices,keys);
    assert.match(choose(1).text,/Listen/);
    const expected=tune.map(i=>starChimes[2*i+1].hz);
    sounded.length=0;
    for(let i=0;i<7*tune.length;i++)step(.164);
    assert.deepEqual(sounded,expected);
    assert.match(choose((tune[0]+1)%3).text,/Try/);
    for(const [k,i] of tune.entries()){
      const e=k%2===0?tap(keys[i]+' chime'):region.note(i*2+1,t);
      assert.equal(e.hz,expected[k]);
      assert(!e.text.includes('Try'),e.text);
      step(.19);
    }
    assert.equal(ui.choices[0],'Lullaby');assert(find('Crystal refrain').visible);
  }
  for(const [i,q] of starChimes.entries())assert.equal(region.note(i,t).hz,q.hz);
  sounded.length=0;region.perform('echo',t);step(5.1);
  assert.equal(sounded.length,12);
  go('shore');
  for(const n of ['Moonveil ballet','Glowcap nursery','Crystal echoes'])assert(!find(n).visible);
  console.log('Grotto',low?'mobile':'desktop','✓ three dances and encore, three moth species, three tunes and free keys');
}
