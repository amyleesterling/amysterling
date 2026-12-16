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
const {skyways}=await import('../skyways.js');
const {dock}=await import('../ribbon-balloon.js');
const {shell}=await import('../ribbon-spa.js');
const V=(...a)=>new T.Vector3(...a);

for(const low of [true,false]){
  const root=new T.Scene(),rocks={scene:new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({map:new T.Texture()}))};
  const region=skyways(root,{low,rocks,grass:new T.Texture(),sky:new T.Texture(),gem:new T.Texture(),sound:{sing(){}}});
  const eye=V();
  const find=n=>{const m=root.getObjectByName(n);assert(m,n+' missing');return m};
  let t=2,ui,site;
  function tick(dt=0){
    region.tick(t+=dt,eye,null);
    root.updateMatrixWorld(true);
    for(const a of Object.values(region.activities)){
      assert.equal(a.choices.length,3);
      assert(a.choices.every(k=>k.length&&k.length<=16));
      assert(a.prompt.length<=80,a.prompt);
    }
  }
  function move(id){
    site=region.sites.find(q=>q.id===id);
    const [x,z]=site.entry;
    assert(region.clear(x,z,1));
    eye.set(x,region.floor(x,z)+1.53,z);
    ui=region.activities[id];tick(17.31);
  }
  function tap(n,p=V()){
    const target=find(n).localToWorld(p);
    const hit=region.touch(new T.Raycaster(eye.clone(),target.sub(eye).normalize()),t);
    assert(hit?.game&&hit.text,n+' missed');
    return hit.text;
  }
  function visible(n,p=V()){
    const at=find(n).localToWorld(p),[x,z]=site.aim;
    for(const aspect of [.462,1.777]){
      const eyeCam=new T.PerspectiveCamera(aspect<.8?64:45,aspect,.035,400);
      eyeCam.zoom=aspect<.8?site.portraitLens:site.lens;
      eyeCam.position.copy(eye);
      eyeCam.rotation.set(-site.pitch,-Math.atan2(x-eye.x,eye.z-z),0,'YXZ');
      eyeCam.updateProjectionMatrix();eyeCam.updateMatrixWorld(true);
      const q=at.clone().project(eyeCam);
      assert(Math.abs(q.x)<.993&&Math.abs(q.y)<.993&&q.z<1,n+' out of frame '+q.toArray());
    }
  }
  move('springs');
  assert(!region.clear(shell.x,shell.z,.48));
  for(const n of ['Rose soap','Rain tap','Drying fan','Cloud shower'])visible(n);
  assert.match(tap('Rain tap'),/soap/);
  assert.match(tap('Rose soap'),/Bubbles/);
  tick(.94);assert(find('Piles of suds').visible&&find('Rainbow bubbles').visible);
  assert.match(tap('Cloud shower',V(0,3.216,-.221)),/ears/);
  tick(1.02);assert(find('Shower rain').visible);
  tick(1.46);
  assert.match(tap('Drying fan'),/fluffy/);
  tick(1.733);assert(!find('Piles of suds').visible);
  for(const [i,n] of ['Coronet','Wild rose','Sky bow'].entries()){
    ui.choose(i===0?2:0,t);tick(.54);assert(find(n).visible,n);
  }
  ui.choose(2,t);tick(.03);assert.equal(ui.choices[0],'Rose soap');

  move('carousel');
  assert(!region.clear(dock.x,dock.z,1));
  for(let i=0;i<3;i++)visible('Silk sample '+i,V(0,2.7,0));
  const envelope=find('Custom silk'),round=envelope.geometry;
  assert.match(tap('Silk sample 2',V(0,2.716,0)),/silk/);tick(.62);
  assert.notEqual(round,envelope.geometry);
  assert.match(tap('Silk sample 0',V(0,2.71,0)),/passenger/);tick(.83);
  assert.match(tap('Passenger 1'),/cub/);tick(.67);
  assert(find('Cub').visible);assert.match(tap('Custom silk',V(0,2.68,0)),/away/);
  const p=V();
  for(let j=0;j<43;j++){
    tick(.301);
    visible('Custom silk',V(0,4,0));visible('Cub');
    const pos=envelope.geometry.attributes.position;
    for(let k=0;k<pos.count;k+=17){
      p.fromBufferAttribute(pos,k).applyMatrix4(envelope.matrixWorld);
      assert(Math.hypot(p.x,p.z-49)>5.43,'touched the carousel');
    }
  }
  ui.choose(2,t);tick(.33);assert.equal(ui.choices[0],'Round');

  move('kites');
  const ids=['Left','Right','High'],hoops=ids.map(n=>find(n+' wind hoop'));
  for(const n of ids)visible(n+' wind hoop');
  const fish=find('Koi kite'),vertices=fish.geometry.attributes.position,q=V();
  assert(fish.isSkinnedMesh);
  let maxTurn=0,clearance=99;
  const old=new T.Quaternion();
  // Exercise the rig through the vertical tangent of each loop. Check
  // the skin in the moving fish's frame against each brass ring.
  for(let i=0;i<3;i++){
    const n=ids[i];
    assert(find(n+' sun').visible,n);
    assert.match(tap(n+' wind hoop'),/pass|hoops/);
    old.copy(fish.quaternion);
    let closest=Infinity;
    for(let j=0;j<=148;j++){
      tick(1/30);
      closest=Math.min(closest,fish.position.distanceTo(hoops[i].position));
      maxTurn=Math.max(maxTurn,fish.quaternion.angleTo(old)*30);old.copy(fish.quaternion);
      if(j%5===0)visible(fish.name);
      for(let k=0;k<vertices.count;k+=13){
        p.fromBufferAttribute(vertices,k);
        fish.applyBoneTransform(k,p).applyMatrix4(fish.matrix);
        for(const h of hoops){
          q.copy(p).sub(h.position);
          const gap=Math.hypot(Math.hypot(q.x,q.y)-1.267,q.z)-.119;
          clearance=Math.min(clearance,gap);
        }
      }
    }
    assert(closest<.147,n+' gate not crossed');
  }
  assert(maxTurn<8.9&&clearance>.075,[maxTurn,clearance].join(','));
  assert.equal(ui.choices[2],'Next course');ui.choose(2,t);tick(.1);
  assert(find('High sun').visible);
  for(const id of ['springs','carousel','kites']){
    const original=region.perform(id,t);
    assert(original?.hz&&original.at.isVector3&&original.notes.length);
  }
  move('lark');
  for(const n of ['Cloudberry Baths','Wind regatta','Balloon atelier'])assert(!find(n).visible,n);
  console.log(low?'Mobile':'Desktop','✓ bath, outfits, balloon flight, all 3 hoops with '+clearance.toFixed(3)+' m minimum sampled gap.');
}
