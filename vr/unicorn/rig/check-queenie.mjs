// Node 22.15+. Checks the two playable meshes, gate and foot mechanics,
// the gesture sequence, the GLB hierarchy and each portable motion clip.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({resolve(name,c,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,c);
}});
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three');
const {keeper}=await import('../sand-keeper.js');
const {sandPalace}=await import('../sand-palace.js');
const {pierY,arc}=await import('../sand-moulds.js');
const {polishes}=await import('../coast-jewels.js');
const {U}=await import('../queen-form.js');
const {sin,cos,min,max,sqrt,abs,hypot,PI}=Math;
const {smoothstep:s,clamp}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p);
for(const low of [true,false]){
  const root=new T.Group(),{mesh,stage,pose}=keeper(root,{},low);
  assert.equal(stage.visible,false);
  assert.equal(stage.name,'Queen of Silk Sail Bay');
  assert(mesh.isSkinnedMesh);
  const g=mesh.geometry,{bones,boneInverses}=mesh.skeleton;
  const {skinWeight:w,skinIndex:j,position:p,normal,finish}=g.attributes;
  assert.equal(bones.length,27);
  assert.equal(g.morphAttributes.position.length,2);
  assert.equal(g.morphAttributes.normal.length,2);
  assert(g.index.count/3<(low?46500:89000));
  const tmp=V(),q=V();
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  assert(g.index.array.every(i=>i<p.count));
  const toes=new Map(),check=[];
  for(let i=0;i<p.count;i++){
    assert(abs(1-w.getX(i)-w.getY(i))<1e-5&&j.getX(i)<bones.length);
    assert(abs(tmp.fromBufferAttribute(normal,i).length()-1)<1e-3);
    const id=j.getX(i);
    if(bones[id].name.includes('knee')&&(toes.get(id)===undefined||p.getY(i)<p.getY(toes.get(id))))toes.set(id,i);
    const hand=/wrist|pincer/.test(bones[id].name);
    if(hand||abs(p.getX(i))>.218||p.getY(i)<.031||p.getZ(i)<-.16)check.push({i,id,hand});
  }
  assert.equal(toes.size,8);
  const transform=bones.map(()=>new T.Matrix4()),inv=new T.Matrix4();
  let wall=1,chair=1,cable=1,toe=0,arch=1,shell=1,blink=0,planted=0;
  const footprints=new Map();
  function measure(t,enter,wave,splash,look){
    pose(t,enter,wave,splash,look);root.updateMatrixWorld(true);
    assert(stage.visible);
    blink=max(blink,mesh.morphTargetInfluences[0]);
    for(const [i,b] of bones.entries()){
      transform[i].multiplyMatrices(b.matrixWorld,boneInverses[i]);
      assert(transform[i].elements.every(Number.isFinite));
    }
    inv.copy(transform[0]).invert();
    const angle=-PI*.5+(PI*.5+.033)*s(enter,0,1.12);
    const dx=.412-.444,dy=-sin(angle)*.403-.491,dz=.55+cos(angle)*.403-.554;
    const gap=dx*dx+dy*dy+dz*dz;
    const standing=enter>2.29&&(splash<0||splash>.953);
    for(const {i,id,hand} of check){
      tmp.fromBufferAttribute(p,i).applyMatrix4(transform[id]);
      const x=abs(tmp.x),y=tmp.y-pierY,z=tmp.z;
      if(z<.54){
        wall=min(wall,.453-x);
        arch=min(arch,arc(x/.453)-y);
        chair=min(chair,z+.113);
      }
      if(x>.27&&z<1.07){
        const a=x-.444,b=y-.491,c=z-.554;
        const f=clamp((a*dx+b*dy+c*dz)/gap,0,1);
        cable=min(cable,sqrt((a-dx*f)**2+(b-dy*f)**2+(c-dz*f)**2)-.009);
      }
      if(hand){
        // Bound the rolled lip as well as the dome when the nearer
        // claw waves, including a splash during an unfinished wave.
        q.copy(tmp).applyMatrix4(inv).multiplyScalar(1/U);
        const d=hypot(q.x/435,(q.y-478)/322,q.z/360)-1;
        shell=min(shell,d-(abs(q.y-512)<77?.125:0));
      }
      if(standing&&p.getY(i)<.031){
        const surface=.031/Math.cos(.033)-Math.tan(.033)*(z-.55);
        assert(y-surface>-.0012,'Toe below the board');
        if(toes.get(id)===i){
          assert(z>.55&&z<.54+arc(x/.453));
          assert(abs(z-.981)>.031&&hypot(x,z-1.116)>.112);
          toe=max(toe,abs(y-surface));
          if(!footprints.has(id))footprints.set(id,tmp.clone());
          planted=max(planted,tmp.distanceTo(footprints.get(id)));
        }
      }
    }
  }
  // Different absolute start times exercise the skitter, gaze extremes,
  // descending bridge, closed eyelids and independently timed actions.
  for(const gaze of [-1.3,0,1.3])for(let i=0;i<=66;i++){
    const t=.811+i/23;
    measure(t+9.71+gaze,t,t-2.06,9,gaze);
  }
  for(let i=0;i<72;i++){
    const t=i/29;
    measure(t+4,8,t,t-.31,1.3*cos(t*5));
  }
  assert(wall>.058&&arch>.136&&cable>.029&&chair>.009,JSON.stringify({wall,arch,cable,chair}));
  assert(shell>.018&&blink>.93&&toe<.0011&&planted<.0016,JSON.stringify({shell,blink,toe,planted}));
  pose(9,-1,9,9,0);assert(!stage.visible);
  console.log({low,triangles:g.index.count/3,wall,cable,chair,arch,shell,toe,planted,blink});
}

// Exercise both real gesture targets through the palace, including a
// second tap during her greeting, the splash and the start-over action.
const props=polishes();
const game=sandPalace(new T.Group(),{low:true,sand:new T.Texture(),normal:new T.Texture()},props);
const stage=game.root.getObjectByName('Queen of Silk Sail Bay');
const eye=game.root.localToWorld(V(0,1.51,4.8));
function choose(i,t){
  const action=game.gamePlay.choose(i,t);
  assert(action?.game&&action.text&&action.notes.length);
  game.tick(t+.08,eye);
}
choose(0,1);choose(1,3);choose(2,5);choose(0,7);
assert(!stage.visible);
game.tick(10.4,eye);
assert(stage.visible&&stage.getObjectByName('Queenie').isSkinnedMesh);
const target=stage.localToWorld(V(0,.284,0));
const pointer=new T.Raycaster(eye,target.sub(eye).normalize());
const wave=game.touch(pointer,10.4),spray=game.touch(pointer,10.91);
assert(wave?.game&&spray?.game&&wave.text!==spray.text);
game.tick(11.35,eye);
assert(game.root.getObjectByName('Tide bubbles').visible);
choose(2,13);assert(!stage.visible);

// Use the actual Three GLB loader. Node only needs to check the PNG
// dimensions rather than decode pixels into a graphics texture.
globalThis.self=globalThis;
globalThis.createImageBitmap=async blob=>{
  const buf=Buffer.from(await blob.arrayBuffer());
  assert.equal(buf.toString('ascii',1,4),'PNG');
  return {width:buf.readUInt32BE(16),height:buf.readUInt32BE(20),close(){}};
};
const {GLTFLoader}=await import('../../cretaceous/assets/GLTFLoader.js');
// Optionally pass a GLB path to verify an exported file against a fresh build.
const {queenGLB:bytes}=await import('./export-queenie.mjs');
if(process.argv[2])assert(bytes.equals(readFileSync(process.argv[2])),'The supplied GLB differs from this sculpt');
const model=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const mixer=new T.AnimationMixer(model.scene),skins=[];
model.scene.traverse(m=>{if(m.isSkinnedMesh)skins.push(m)});
assert.equal(skins.length,7);
assert.equal(skins[4].material.map.image.width,384);
assert.equal(model.animations.length,4);
for(const clip of model.animations){
  assert(clip.duration>1.54&&clip.tracks.length>=27);
  mixer.stopAllAction();mixer.clipAction(clip).play();
  for(let i=0;i<23;i++){
    mixer.setTime(i/23*clip.duration);model.scene.updateMatrixWorld(true);
    for(const m of skins){
      assert(m.skeleton.bones.length===27&&m.morphTargetInfluences.every(Number.isFinite));
      const a=m.getVertexPosition(i,V());
      assert(a.toArray().every(Number.isFinite));
    }
  }
}
console.log(bytes.length,'bytes,',model.animations.map(c=>c.name).join(', '));
