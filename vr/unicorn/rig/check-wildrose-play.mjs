// Node 22.15+. Aim the camera and rays from the actual map entrances;
// sample the fawn's contact solve and the flying rigs independently.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
const noop=()=>{},gradient=()=>({addColorStop:noop});
const canvas=new Proxy({createRadialGradient:gradient,createLinearGradient:gradient},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {getContext:()=>canvas}}};
const T=await import('three');
const {sculptLoader}=await import('./sculpt-loader.mjs');
const {prepareFalls}=await import('../wildrose.js');
const {ground,routes}=await import('../wildrose-plan.js');
const {table}=await import('../wildrose-scales.js');
const {baskets,wreath}=await import('../wildrose-wreath.js');
const {rainwing}=await import('../wildrose-veil.js');
const {flightSchool}=await import('../wildrose-kingfishers.js');
const V=(...v)=>new T.Vector3(...v);
const terrain=()=>({scene:new T.Group().add(new T.Mesh(new T.SphereGeometry(1,15,8),
  new T.MeshStandardMaterial({map:new T.Texture()})))});
const create=await prepareFalls(sculptLoader(),{loadAsync:async()=>new T.Texture()});
const guide=id=>q=>q.id===id;
const target=(name,o)=>{assert(o,name+' not found');return o};
const matrix=new T.Matrix4();

for(const low of [true,false]){
  const scene=new T.Scene(),eye=V();
  const r=create(scene,{tree:terrain(),rocks:terrain(),sky:new T.Texture(),grass:new T.Texture(),low});
  assert.deepEqual(Object.keys(r.activities).sort(),['arbor','mill','rapids','veil']);
  const find=name=>target(name,scene.getObjectByName(name));
  let game,site,t=1;
  const line=text=>assert(typeof text==='string'&&text.length&&text.length<=80,text);
  function step(dt=0){
    t+=dt;r.tick(t,eye,null);
    scene.updateMatrixWorld(true);
    if(game){
      line(game.prompt);
      assert(game.choices.length>0&&game.choices.length<=3);
      for(const word of game.choices)assert(word&&word.length<=16,word);
    }
    scene.traverseVisible(o=>{
      if(o.isInstancedMesh)for(let j=0;j<o.count;j++){
        o.getMatrixAt(j,matrix);assert(matrix.determinant()>0,o.name+' collapsed');
      }
    });
  }
  function jump(id){
    game?.focus?.(false,t);
    site=r.sites.find(guide(id));game=r.activities[id];
    const [x,z]=site.entry;
    assert(r.clear(x,z,.541),id+' entrance obstructed');
    eye.set(x,r.floor(x,z)+1.53,z);
    step(9.61);
    if(game)line(game.title);
    assert(r.perform(id,t).hz,id+' original action missing');
  }
  function visible(name,p=V()){
    const q=typeof name==='string'?find(name):name;
    const at=q.localToWorld(p.clone());
    const [x,z]=site.aim;
    for(const aspect of [.405,.463,.689,.824,1.778]){
      const cam=new T.PerspectiveCamera(aspect<.82?64:45,aspect,.035,400);
      cam.zoom=aspect<.68?site.portraitLens:site.lens;
      cam.position.copy(eye);
      cam.rotation.set(-site.pitch,-Math.atan2(x-eye.x,eye.z-z),0,'YXZ');
      cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
      const ndc=at.clone().project(cam);
      assert(Math.max(Math.abs(ndc.x),Math.abs(ndc.y))<.918&&ndc.z<1,
        q.name+' outside view at aspect '+aspect+' on '+site.id);
    }
    return at;
  }
  function tap(name,p=V()){
    const dir=visible(name,p).sub(eye).normalize();
    const event=r.touch(new T.Raycaster(eye.clone(),dir),t);
    assert(event?.game,'Missed '+name);
    line(event.text);
    return event;
  }
  function press(i){
    const action=game.choose(i,t);
    line(action?.text);
    if(action.hz)assert(action.at.isVector3&&action.notes.length);
    return action;
  }
  for(const p of [...baskets,table])assert(!r.clear(p.x,p.z));
  for(const route of routes)for(let j=1;j<route.length;j++){
    const [x,z]=route[j-1],[a,b]=route[j];
    for(let k=0;k<=30;k++){
      const u=x+(a-x)*k/30,v=z+(b-z)*k/30;
      assert(r.clear(u,v,.55),'Obstructed trail at '+[u,v]);
    }
  }
  for(const n of ['Dapple','Tansy','Nib','Rill','Brook','Skipper','Vixen','Fox kit 1','Fox kit 2']){
    const m=find(n);
    assert(m.isSkinnedMesh&&m.skeleton.bones.length>11,n);
    const {skinIndex:bone,skinWeight:w}=m.geometry.attributes;
    for(let j=0;j<w.count;j++){
      assert(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j)-1)<1e-5,n);
      assert(Math.max(bone.getX(j),bone.getY(j))<m.skeleton.bones.length,n);
    }
  }

  jump('mill');
  assert.match(tap(find('Tansy').skeleton.getBoneByName('Head')).text,/Tansy/);
  visible(find('Nib').skeleton.getBoneByName('Head'));
  const lever=find('Working scale'),a=lever.rotation.z;
  tap('Cup 3');step(.854);assert(find('Puffs of flour').visible);step(.954);
  assert(lever.rotation.z<a);
  assert.match(tap('Cup 3').text,/Too much/);
  step(1.229);assert(lever.rotation.z<0);
  step(1.03);tap('Cup 1');step(1.529);
  assert(Math.abs(lever.rotation.z)<.01,'Pan not level');
  assert(find('Honey roll 0').visible);step(1.361);
  for(const i of [2,2,2,2,0]){press(i);step(2.878)}
  assert.equal(game.choices[0],'Share rolls');
  const loaf=find('Honey roll 0');
  tap(loaf);step(1.812);
  assert(loaf.position.x< -1.27,'Roll did not reach Tansy');
  step(3.284);press(1);step(6.657);press(2);step();assert(!loaf.visible);

  jump('arbor');
  const flowers=['Wild rose','Daisy','Cornflower','Daisy','Wild rose'];
  tap('Wild rose basket');step(1.439);
  tap('Daisy basket');tap('Cornflower basket');
  press(1);press(0);step(11.179);
  const head=find('Dapple').skeleton.getBoneByName('Head');
  tap(head);
  assert(find('Dapple’s crown').visible);
  for(const [j,name] of flowers.entries()){
    const q=find(name+' '+j);
    assert(q.visible&&q.getWorldPosition(V()).distanceTo(head.getWorldPosition(V()))<.48,name);
  }
  press(0);step(.751);
  assert(find('Whirl of roses').visible);
  step(1.3);press(1);step(4.653);
  assert(find('Dapple’s butterfly').visible);
  step(4.001);press(2);step();assert(!find('Dapple’s crown').visible);

  jump('veil');
  game.focus(true,t);step(1.13);
  for(const drop of ['Heart','Leaf','Star'])visible(drop+' drop');
  tap('Leaf drop');step(.377);step(1.87);
  visible(find('Rill').skeleton.getBoneByName('Head'));
  assert.equal(game.choices[0],'Heart');
  assert.match(press(0).text,/splash/);step(.817);
  for(const i of [1,2,0]){
    tap(game.choices[i]+' drop');step(.941);
    assert(find('Sunlit hoop').visible);step(1.854);step(.782);
  }
  assert.equal(game.choices[0],'Loop the loop');
  press(0);step(4.247);press(1);step(3.49);press(2);step(.69);
  assert.equal(game.choices[0],'Rose');assert(!find('Rill').visible);
  game.focus(false,t);step(2.4);

  jump('rapids');
  const mum=find('Brook').skeleton.getBoneByName('Head');
  const baby=find('Skipper').skeleton.getBoneByName('Head');
  tap(mum);step(2.89);tap(baby);step(3.174);press(2);step(3.287);
  assert.deepEqual(game.choices,['Fly to Mum']);
  tap(baby);step(3.731);
  assert.equal(game.choices[0],'River swoop');
  press(1);step(1.877);
  const tip=mum.getObjectByName('Tip').getWorldPosition(V());
  const touch=tip.distanceTo(baby.getObjectByName('Tip').getWorldPosition(V()));
  console.log('Brook and Skipper · '+(touch*1000).toFixed(2)+' mm between bill tips');
  assert(touch<.004,'Bills do not touch');
  step(2.358);press(0);step(3.76);
  assert(find('Rainbow trout').count>=3);
  assert(baby.getWorldPosition(V()).z>15);
  step(4.41);press(2);step(3.61);
  assert.equal(game.choices[0],'Stretch');
  jump('rainbow');assert(!game);step(1.71);assert(find('Sunbow').visible);
  for(const n of ['Kingfisher roost','Rill’s spring','The mill mice','Fawn’s flower garden'])assert(!find(n).visible);
  console.log((low?'Mobile':'Desktop')+' · all four activities, object taps, controls and restarts passed.');
}

// Check all four hoof plants through an approach, five individual
// flower pickups and a leap. Use the hoof sole rather than a shin joint.
{
  const scene=new T.Scene(),eye=V(37,6.55,-25);
  const {tick,gamePlay}=wreath(scene,{low:true},{},noop);
  const mesh=scene.getObjectByName('Dapple'),head=mesh.skeleton.getBoneByName('Head');
  const feet=mesh.skeleton.bones.filter(b=>b.name.includes(' hoof '));
  assert.equal(feet.length,4);
  const last=new Map(),flowers=[0,1,2,0,1],closest=flowers.map(()=>Infinity);
  let planted=0,escape=0;
  for(let j=0;j<16*30;j++){
    const t=j/30;
    if(j===0)for(const i of flowers)gamePlay.choose(i,t);
    if(j===13*30)gamePlay.choose(0,t);
    tick(t,eye);
    const nose=head.localToWorld(V(0,-.125,.407));
    for(const [n,i] of flowers.entries()){
      if(Math.abs(t-(2.492+n*1.861+.849))<.146)
        closest[n]=Math.min(closest[n],nose.distanceTo(baskets[i]));
    }
    for(const foot of feet){
      const p=foot.localToWorld(V(0,-.119,.038));
      const h=p.y-ground(p.x,p.z),prev=last.get(foot);
      assert(h>-.009&&h<.71,'Unexpected hoof height '+h);
      if(prev&&h<.001&&prev.h<.001){
        escape=Math.max(escape,Math.hypot(p.x-prev.p.x,p.z-prev.p.z));
        planted++;
      }
      last.set(foot,{p,h});
    }
  }
  assert(closest.every(d=>d<.082),closest);
  assert(planted>1060&&escape<.004,'Slipped a planted hoof by '+escape);
  console.log('Dapple · '+planted+' adjacent plant samples, max slip '+(escape*1000).toFixed(2)+' mm');
}

// The actual wing membranes and tail pass the hoop at different times.
// Test the skin through the changing hoop radius and all three lanes.
{
  const scene=new T.Scene(),eye=V(-13,7.71,-64);
  const {tick,gamePlay}=rainwing(scene,{low:true},{pulses:[null,{value:0}]},noop);
  const mesh=scene.getObjectByName('Rill'),gate=scene.getObjectByName('Sunlit hoop');
  gamePlay.focus(true,.51);
  gamePlay.choose(1,1);
  const local=V(),p=V(),inverse=new T.Matrix4(),v=mesh.geometry.attributes.position;
  let nearest=99,clearance=99;
  for(let i=0;i<5;i++){
    const start=4.153+i*4.327;
    gamePlay.choose([1,2,0,1,0][i],start);
    let passed=false;
    for(let frame=0;frame<=52;frame++){
      tick(start+frame/14,eye);
      scene.updateMatrixWorld(true);
      if(gate.visible)inverse.copy(gate.matrixWorld).invert();
      for(let k=frame%5;k<v.count;k+=5){
        mesh.getVertexPosition(k,p);p.applyMatrix4(mesh.matrixWorld);
        nearest=Math.min(nearest,p.distanceTo(eye));
        if(!gate.visible||gate.scale.x<.07)continue;
        local.copy(p).applyMatrix4(inverse);
        const radius=Math.hypot(local.x,local.y);
        const d=gate.scale.x*(Math.hypot(radius-.956,local.z)-.074);
        clearance=Math.min(clearance,d);
        if(radius<.9&&Math.abs(local.z)<.044)passed=true;
      }
    }
    if(i<3)assert(passed,'Missed hoop '+i);
  }
  assert(nearest>1.66&&clearance>.088,'Wing crossed the hoop at '+clearance);
  console.log('Rill · '+clearance.toFixed(3)+' m minimum sampled hoop clearance');
}

// All three flights use explicit landing points. Look for branch or
// camera crossings and check the planted bill-to-bill greeting separately.
{
  const scene=new T.Scene(),eye=V(-11,5.085,8);
  const {tick,gamePlay:g}=flightSchool(scene,{low:true,fauna:await (await import('../fur-light.js')).menagerie(sculptLoader(),'brook','skipper')},{},noop);
  const birds=['Brook','Skipper'].map(name=>scene.getObjectByName(name));
  const a=V(),b=V(),p=V();
  let nearest=99,separation=99,closest=99,t=1;
  for(const [i,duration] of [[0,3],[1,3],[2,3],[0,3.7],[1,4],[0,7.66],[2,3.7]]){
    g.choose(i,t);
    for(let j=0;j<=24;j++){
      tick(t+j*duration/24,eye);
      scene.updateMatrixWorld(true);
      separation=Math.min(separation,birds[0].position.distanceTo(birds[1].position));
      for(const [n,animal] of birds.entries()){
        const other=birds[1-n].skeleton.getBoneByName('Head').getWorldPosition(b);
        for(let k=j%11;k<animal.geometry.attributes.position.count;k+=11){
          animal.getVertexPosition(k,p);p.applyMatrix4(animal.matrixWorld);
          nearest=Math.min(nearest,p.distanceTo(eye));
          closest=Math.min(closest,p.distanceTo(other));
          assert(p.z>9.946||p.y>4.53,'Bird crosses the railing');
        }
      }
    }
    t+=duration;
  }
  assert(nearest>1.57&&separation>.762&&closest>.207,'Kingfishers flew too close');
  console.log('Brood · closest visitor approach '+nearest.toFixed(2)+' m');
}
delete globalThis.document;
