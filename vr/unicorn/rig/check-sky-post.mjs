// Exercise the shipped hummingbird skin, both ways of posting a letter,
// the arrival jump, the three free-flight routes and the curved lawns.
// Run this file with Node 22.15+ from any directory.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three');
const {prepareSky}=await import('../skyways.js');
const {skyPost}=await import('../ribbon-post.js');
const {V,trees,isles,islesFloor,radius,bridges,deck}=await import('../ribbon-layout.js');
const {attachCap}=await import('../ribbon-strata.js');
const {sculptLoader}=await import('./sculpt-loader.mjs');
const {menagerie}=await import('../fur-light.js');
const {abs,max,min,hypot}=Math;
const decisions=['berry','petal','rose'];
const maps=new Map();
const load=T.FileLoader.prototype.loadAsync;
T.FileLoader.prototype.loadAsync=async file=>{
  const data=readFileSync(new URL('../'+file,import.meta.url));
  return data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
};
const visit=await prepareSky(sculptLoader(),{async loadAsync(file){
  const bytes=readFileSync(new URL('../'+file,import.meta.url));
  assert(bytes.length>80);
  const m=new T.Texture();maps.set(file,m);return m;
}});
T.FileLoader.prototype.loadAsync=load;
const diet=low=>low?'Mobile':'Desktop';
for(const low of [true,false]){
  const root=new T.Group();
  const rocks={scene:new T.Mesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({map:new T.Texture()}))};
  const cues=[];
  const sound={pico(key,pos){assert(pos.isVector3);cues.push(key)}};
  const region=visit(root,{rocks,low,sky:new T.Texture(),grass:new T.Texture(),sound});
  const find=n=>{const o=root.getObjectByName(n);assert(o,n);return o};
  const used=new Set(),lawns=[];
  root.traverse(o=>{
    if(o.name==='Flowering lawn')lawns.push(o);
    if(o.geometry)for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),o.name+' non-finite');
    if(o.material){
      for(const a of Object.values(o.material))if(a?.isTexture)used.add(a);
      for(const a of Object.values(o.material.uniforms||{}))if(a.value?.isTexture)used.add(a.value);
    }
  });
  for(const [key,map] of maps)assert(used.has(map),'map outside normal disposal pass '+key);
  for(const site of region.sites){
    assert(region.clear(...site.entry,.9),site.id+' blocked');
    if(site.id!=='lark')assert(region.perform(site.id,0).at.isVector3,site.id);
  }
  for(const q of bridges)for(let j=0;j<=40;j++){
    const p=deck(q,j/40);
    assert(region.clear(p.x,p.z,.5));
  }
  assert.deepEqual(Object.keys(region.activities).sort(),['carousel','kites','mill','springs']);
  const post=find('Sky Post'),bird=find('Pico'),paper=find('Pico’s postcard');
  assert(!region.clear(post.position.x,post.position.z));
  const game=region.activities.mill;
  const station=region.sites.find(s=>s.id==='mill');
  const ray=new T.Raycaster(),eye=V();
  let t=5;
  function update(dt){
    t+=dt;region.tick(t,eye,null);
    root.updateMatrixWorld(true);
    assert(game.prompt&&game.prompt.length<=80,game.prompt);
    assert(game.choices.length===3&&game.choices.every(c=>c.length>0&&c.length<=16));
  }
  function move(site){
    const [x,z]=site.entry;
    eye.set(x,region.floor(x,z)+1.53,z);
  }
  function tap(name,k){
    const hand=eye.clone().add(V(.241*k,-.263,.091));
    ray.set(hand,find(name).getWorldPosition(V()).sub(hand).normalize());
    const hit=region.touch(ray,t);
    assert(hit?.game&&hit.text&&hit.hz&&hit.notes?.length&&hit.at.isVector3,name+' missed');
    return hit;
  }
  function visible(obj,site=station){
    const [x,z]=site.aim;
    for(const aspect of [.432,.739,.825,1.777]){
      const cam=new T.PerspectiveCamera(aspect<.82?64:45,aspect,.035,400);
      cam.position.copy(eye);
      cam.zoom=aspect<.68&&site.portraitLens?site.portraitLens:site.lens??(aspect<.82?.77:.79);
      if(site===station)cam.zoom*=site.playZoom[aspect<.78?1:0]*(game.framing?.(t,aspect)?.zoom||1);
      cam.rotation.set(-site.pitch,-Math.atan2(x-eye.x,eye.z-z),0,'YXZ');
      cam.updateProjectionMatrix();cam.updateMatrixWorld();
      const p=obj.getWorldPosition(V()).project(cam);
      assert(abs(p.x)<.997&&abs(p.y)<.997&&p.z<1,obj.name+' '+site.id+' '+aspect+' '+p.toArray());
    }
  }
  move(station);update(.2);
  assert(bird.geometry.userData.distances,'missing or corrupt distance set');
  const {near,count}=bird.geometry.userData.distances;
  assert(count<near/3&&bird.geometry.drawRange.count===near);
  eye.add(V(15,0,0));update(.1);
  assert.equal(bird.geometry.drawRange.count,count);
  move(station);update(.1);assert.equal(bird.geometry.drawRange.count,near);
  let worst=0;
  for(const q of isles){
    const geo=lawns[q.i].geometry;
    const yAt=attachCap(q,geo,low?72:112,low?18:33);
    for(let i=0;i<19;i++){
      const a=i*2.4,f=.932*radius(q,a)*Math.sqrt((i+.1)/19);
      const x=q.x+f*Math.cos(a),z=q.z+f*Math.sin(a);
      ray.set(V(x,30,z),V(0,-1,0));
      const hit=ray.intersectObject(lawns[q.i],false);
      worst=max(worst,abs(hit[0].point.y-yAt(x,z)));
    }
  }
  assert(worst<.0001,'floating flowers '+worst);
  for(let i=0;i<3;i++)visible(find('Postage die '+i));
  visible(bird);visible(paper);tap('Pico',1);
  for(let i=0;i<27;i++){
    const picture=i%3,seal=Math.floor(i/3)%3,destination=Math.floor(i/9);
    for(const v of [picture,seal,destination]){
      const response=i%3?game.choose(v,t):tap('Postage die '+v,i%2?1:-1);
      assert.equal(response.text,game.prompt);update(.576);
    }
    assert(find('Wax seal').visible&&find('Island postmark').visible);
    game.choose(1,t);update(.032);assert(find('Gold confetti').visible);
    game.choose(2,t);update(.028);assert(find('Heart confetti').visible);
    update(.21);
    assert.deepEqual(cues.slice(-4),['sheet','wax','stamp','flight']);
    const id=decisions[destination],site=region.sites.find(s=>s.id===id);
    assert.equal(game.choose(0,t).goTo,id);move(site);update(2.68);
    assert.equal(cues.at(-1),'voice');
    assert.equal(game.choices[0],'See my card');
    assert.equal(game.choose(0,t).goTo,id);assert(paper.visible);
    visible(paper,site);visible(bird,site);
    const at=paper.position.clone();
    update(1.81);assert(at.distanceTo(paper.position)<.104);
    move(station);game.choose(1,t);update(.967);
    assert(bird.position.distanceTo(post.position)<4.2);
    game.choose(2,t);update(.35);
    assert.equal(game.choices[0],'Rainbow');
  }
  console.log(diet(low)+' ✓ 27 combinations, hands, card delivery, recall. Largest visible root height error '+worst.toFixed(7)+' m');
}

// Independently run each complete outbound and inbound flight with
// the actual joints. Rotate the sampled vertex phase on successive steps.
const full=new T.Group(),source=await menagerie(sculptLoader(),'postbird');
const air=skyPost(full,{low:false,...source});
const bird=full.getObjectByName('Pico'),card=full.getObjectByName('Pico’s postcard');
const shaft=full.getObjectByName('Pico’s carrier ribbon'),desk=full.getObjectByName('Sky Post');
const pos=bird.geometry.attributes.position,eye=V(-38,9.87,-28);
const m=new T.Matrix4(),n=new T.Matrix4(),v=V(),u=V(),old=V(),before=new T.Quaternion();
let gap=100,wood=100,maxRate=0,speed=0,minFloor=200,canopy=200,knots=0;
for(let i=0;i<3;i++){
  const t=47*i+4;
  air.gamePlay.choose(i,t-1.7);air.gamePlay.choose(i,t-.8);air.gamePlay.choose(i,t);
  for(let k=0;k<=30*30;k++){
    air.tick(t+k/30,eye);full.updateMatrixWorld(true);
    const p=bird.position,ground=islesFloor(p.x,p.z);
    if(ground!==null)minFloor=min(minFloor,p.y-ground);
    if(k){
      speed=max(speed,30*p.distanceTo(old));maxRate=max(maxRate,30*before.angleTo(bird.quaternion));
    }
    eye.copy(p);old.copy(p);before.copy(bird.quaternion);
    for(const [x,z,h] of trees)if(islesFloor(x,z)+1.24*h>p.y-.61)
      canopy=min(canopy,hypot(x-p.x,z-p.z)-.527*h);
    if(shaft.visible){
      const top=shaft.localToWorld(V(0,.5,0));
      const tip=bird.skeleton.getBoneByName('Beak').getWorldPosition(V());
      assert(top.distanceTo(tip)<.00001,'carrier lost the beak');knots++;
    }
    const stride=k<64?13:97;
    m.copy(card.matrixWorld).invert().multiply(bird.matrixWorld);
    n.copy(desk.matrixWorld).invert().multiply(bird.matrixWorld);
    for(let j=k%stride;j<pos.count;j+=stride){
      v.fromBufferAttribute(pos,j);bird.applyBoneTransform(j,v);
      u.copy(v).applyMatrix4(m);
      gap=min(gap,max(abs(u.x)-.856,abs(u.y)-.52,abs(u.z)-.016)*card.scale.x);
      u.copy(v).applyMatrix4(n);
      wood=min(wood,max(abs(u.x)-.961,abs(u.z+.161)-.102,abs(u.y-1.996)-.607));
    }
  }
  assert.equal(air.gamePlay.choose(0,t+32).goTo,decisions[i]);
  air.gamePlay.choose(2,t+34);
}
assert(knots>360&&minFloor>1.75&&maxRate<4&&speed<21&&canopy>1.3);
assert(gap>.012&&wood>.025,JSON.stringify({gap,wood}));
console.log('Three full round trips. Minimums against paper '+gap.toFixed(3)+' m, desk frame '+wood.toFixed(3)+
  ' m, lawn '+minFloor.toFixed(3)+' m, trees '+canopy.toFixed(3)+' m. Peak '+speed.toFixed(2)+' m/s, '+maxRate.toFixed(2)+' rad/s.');
