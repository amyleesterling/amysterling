// Run with Node 22.15+. Uses the shipped maps, the actual crescent,
// the mounted camera and both hands. No browser or network required.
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
const {sculptLoader}=await import('./sculpt-loader.mjs');
T.FileLoader.prototype.loadAsync=async path=>Uint8Array.from(readFileSync(new URL('../'+path,import.meta.url))).buffer;
const {prepareGrotto}=await import('../constellations.js');
const {cradle,cradleView}=await import('../starcave-cradle.js');
const {starSites,cavernY,starFloor}=await import('../starcave-layout.js');
const {ways,views}=await import('../scenic-ways.js');
const {trailRide}=await import('../gallop.js');
const {hypot,abs,max,min}=Math;
const V=(...a)=>new T.Vector3(...a);
const lampCenters=[],maps=new Map(),visit=await prepareGrotto(sculptLoader(),{async loadAsync(file){
  const bytes=readFileSync(new URL('../'+file,import.meta.url));
  assert(bytes.length>80);
  const m=new T.Texture();maps.set(file,m);return m;
}});
const [x,z]=starSites.find(q=>q.id==='orrery').entry;
const eye=V(x,cavernY(x,z)+1.53,z);
const hub=V(42,cavernY(42,21)+4.41,21);
const at=(root,name)=>{
  const obj=root.getObjectByName(name);assert(obj,name);return obj;
};
const cert=event=>assert(event?.text&&event.hz&&event.notes?.length&&event.at.isVector3,JSON.stringify(event));
for(const low of [true,false]){
  const root=new T.Group(),sound={sing(){}};
  const region=visit(root,{sky:new T.Texture(),grass:new T.Texture(),gem:new T.Texture(),low,sound});
  assert(root.getObjectByName('Moon owlet')?.isSkinnedMesh);
  assert(region.clear(...region.owlView.entry,.38));
  assert.deepEqual(Object.keys(region.activities).sort(),['echo','falls','grove','orrery']);
  for(const {entry,id} of region.sites)assert(region.clear(...entry,.9),id+' blocked');
  const find=n=>at(root,n),desk=find('Crescent cradle');
  assert(!region.clear(desk.position.x,desk.position.z));
  const game=region.activities.orrery,world=find('Baby planet');
  const candidates=['Twin moons','Pearl rings','Cosmos crown'];
  const items=candidates.map(n=>at(world,n));
  const used=new Set();
  root.traverse(o=>{
    if(o.geometry)for(const a of Object.values(o.geometry.attributes)){
      assert(a.array.every(Number.isFinite),'non-finite '+o.name);
    }
    if(o.material){
      for(const a of Object.values(o.material))if(a?.isTexture)used.add(a);
      for(const a of Object.values(o.material.uniforms||{}))if(a.value?.isTexture)used.add(a.value);
    }
  });
  for(const [file,map] of maps)assert(used.has(map),'outside normal disposal pass '+file);
  if(low){
    // These markers post-date the original scenic ride. A trail can
    // clear the large mushrooms but still go straight through a lamp.
    region.tick(0,V(30,3,-26),null);root.updateMatrixWorld(true);
    for(const name of ['Sun cap','Star cap','Moon cap']){
      lampCenters.push(find(name).getWorldPosition(V()));
    }
  }
  let t=5;
  const ray=new T.Raycaster();
  function tick(dt){
    t+=dt;
    region.tick(t,eye,null);root.updateMatrixWorld(true);
    assert(game.choices.length===3&&game.choices.every(k=>k.length&&k.length<=16));
    assert(game.prompt&&game.prompt.length<=80,game.prompt);
  }
  function hit(target,side){
    const hand=eye.clone().add(V(side*.237,-.261,.087));
    ray.set(hand,target.getWorldPosition(V()).sub(hand).normalize());
    const event=region.touch(ray,t);
    assert(event?.game,target.name+' missed');cert(event);return event;
  }
  const key=(k,side)=>hit(find('Nursery key '+k),side);
  const choose=i=>cert(game.choose(i,t));
  tick(.13);
  for(let kind=0;kind<3;kind++)for(let hat=0;hat<3;hat++){
    const k=(kind+hat)%2?1:-1;
    assert.deepEqual(game.choices,['Ocean','Garden','Ember']);
    assert(find('Sleepy eyes').visible&&items.every(m=>!m.visible));
    key(kind,k);tick(.941);
    assert.equal(world.children[0].material.userData.world.value,kind);
    if(!find('Bright eyes').visible)tick(.35);
    assert(find('Bright eyes').visible);
    key(hat,-k);tick(.523);assert(items[hat].visible);
    const distance=world.position.distanceTo(eye);
    assert.match(hit(world,k).text,/tickles/);tick(.92);
    assert(world.position.distanceTo(eye)<distance-.54);
    tick(1.5);key(1,-k);tick(.831);
    assert(find('Sleepy eyes').visible);
    key(2,k);tick(2.1);tick(1.4);
    assert.match(game.prompt,/sun/);
    assert(region.perform('orrery',t).hz===392);
    assert.match(key(1,-k).text,/comet/);tick(.967);
    assert(find('Nursery stardust').visible);
    key(0,k);tick(7.39);
    assert.deepEqual(game.choices,['Cuddle','Lullaby','Fly up']);
    assert(items[hat].visible&&world.position.distanceTo(desk.position)<2.6);
    choose(2);tick(7.11);choose(2);tick(7.2);
  }
  const where=desk.position;
  region.tick(t+1,V(0,0,-71),null);
  assert(!desk.visible&&!world.visible&&!find('Nursery stardust').visible);
  ray.set(eye,where.clone().sub(eye).normalize());assert(!region.touch(ray,t)?.game);
  console.log((low?'Mobile':'Desktop')+' 9 combinations, controller taps, stage resets, culling and maps passed');
}

const sampleWorld=new T.Group();
const test=cradle(sampleWorld,{low:false,gem:new T.Texture()});
const play=test.gamePlay;
const desk=at(sampleWorld,'Crescent cradle'),center=desk.position.clone();
const planet=at(sampleWorld,'Baby planet'),rings=at(planet,'Pearl rings');
const keys=[0,1,2].map(i=>at(sampleWorld,'Nursery key '+i));
test.tick(1,eye);sampleWorld.updateMatrixWorld();
const camera=new T.PerspectiveCamera(),look=V(),tmp=V(),spot=V(),old=new T.Quaternion();
let rider=Infinity,view=Infinity,lamps=Infinity,harp=Infinity;
function glades(p){
  for(const q of lampCenters)lamps=min(lamps,hypot(p.x-q.x,p.z-q.z));
  harp=min(harp,hypot(p.x+34,p.z+31));
}
for(const r of [4.24,5.4]){
  const f={pivot:new T.Group(),yaw:1.71,pony:{height:2.47,update(){}}};
  f.pivot.position.set(-1.63,.03,-5.79);
  const region={ridePoints:ways.grotto,rideViews:views.grotto,sites:starSites,height:cavernY,floor:starFloor};
  const ride=trailRide(f,0,region);
  for(let j=0;j<ride.duration*23;j++){
    ride(j/23);
    const p=f.pivot.position;
    const yaw=f.yaw+.08;
    look.copy(p).y+=f.pony.height*.64;
    ride.follow(camera,yaw,.13,r+1.41,look);
    look.add(tmp.set(.57*Math.sin(yaw),.02,.57*Math.cos(yaw)));
    glades(p);
    rider=min(rider,hypot(p.x-center.x,p.z-center.z));
    for(let k=0;k<=12;k++){
      tmp.lerpVectors(look,camera.position,k/12);
      glades(tmp);
      view=min(view,hypot(tmp.x-center.x,tmp.z-center.z));
    }
  }
}
assert(lamps>2.87&&harp>1.25,JSON.stringify({lamps,harp}));
assert(rider>3.44&&view>3.24,JSON.stringify({rider,view}));

// Conservative sampled proximity to upper brasswork. Test the sphere
// and all four hoop centerlines, including the moving equatorial tilt.
const metal=[];
desk.children[0].traverse(m=>{
  if(!m.isMesh)return;
  const pa=m.geometry.attributes.position;
  for(let j=0;j<pa.count;j++){
    tmp.fromBufferAttribute(pa,j).applyMatrix4(m.matrixWorld);
    if(tmp.y-center.y>.96)metal.push(tmp.clone());
  }
});
const ring=new T.Matrix4(),tilt=new T.Matrix4().makeRotationFromEuler(new T.Euler(Math.PI*.5+.524,.107,-.111));
tilt.setPosition(0,-.013,0);
const bands=[[.817,.043],[.887,.013],[.94,.027],[1.041,.018]];
let tip=Infinity,brass=Infinity,sun=Infinity,speed=0,turn=0,ndc=0;
const angles=[.407,.463,.752,.786,.82,1.34,1.777].flatMap(aspect=>[true,false].map(reduced=>{
  const lens=(aspect<.68?cradleView.portraitLens:cradleView.lens)*cradleView.playZoom[aspect<.78?1:0];
  return {aspect,reduced,lens,zoom:1,angle:0};
}));
const yaw=-Math.atan2(cradleView.aim[0]-x,z-cradleView.aim[1]);
const marks=[planet,...keys],q=V();
function fit(t,dt){
  for(const item of angles){
    const {aspect,reduced,lens}=item;
    const focus=play.framing(t,aspect);
    item.angle=reduced?0:T.MathUtils.damp(item.angle,focus.turn,5,dt);
    item.zoom=reduced?1:T.MathUtils.damp(item.zoom,focus.zoom,6,dt);
    camera.aspect=aspect;camera.fov=aspect<.82?64:45;camera.zoom=lens*item.zoom;
    camera.position.copy(eye);camera.rotation.set(-cradleView.pitch+item.angle,yaw,0,'YXZ');
    camera.updateMatrixWorld();camera.updateProjectionMatrix();
    for(const o of marks){
      const radius=o===planet?.95*planet.scale.x:.291;
      o.getWorldPosition(q);
      const rim=radius/q.distanceTo(eye)/Math.tan(camera.getEffectiveFOV()*Math.PI/360);
      q.project(camera);
      ndc=max(ndc,abs(q.x)+rim/aspect,abs(q.y)+rim);
      assert(ndc<.99,JSON.stringify({t,aspect,reduced,ndc,object:o.name}));
    }
  }
}
function sweep(){
  const p=planet.position,scale=planet.scale.x;
  sun=min(sun,p.distanceTo(hub)-1.142*scale);
  if(p.distanceToSquared(center)>27)return;
  ring.multiplyMatrices(rings.matrixWorld,tilt).invert();
  for(const point of metal){
    const d2=point.distanceToSquared(p);
    if(d2>2.13)continue;
    brass=min(brass,Math.sqrt(d2)-.673*scale);
    tmp.copy(point).applyMatrix4(ring);
    if(abs(tmp.z)>.19)continue;
    const d=hypot(tmp.x,tmp.y);
    for(const [r,w] of bands)tip=min(tip,(hypot(d-r,tmp.z)-w)*scale);
  }
}
let t=5.28;
play.choose(0,t);play.choose(1,t+.631);t+=1.73;
const hz=24;
for(const duration of [3.79,5.72,8.87,11.94,14.75,17.31]){
  const end=Math.round(duration*hz);
  for(let j=0;j<end+13*hz;j++){
    if(j===hz||j===hz+9)play.choose(0,t);
    if(j===hz*3)play.choose(1,t);
    if(j===hz*4)play.choose(2,t);
    if(j===hz*8||j===hz*8+4||j===hz*14)play.choose(1,t);
    if(j===end+hz*4)play.choose(0,t);
    test.tick(t,eye);sampleWorld.updateMatrixWorld();
    const p=planet.position;
    if(j){
      speed=max(speed,p.distanceTo(spot)*hz);
      turn=max(turn,planet.quaternion.angleTo(old)*hz);
    }
    old.copy(planet.quaternion);spot.copy(p);
    assert(p.y-cavernY(p.x,p.z)>1.87);
    if(j%2===0)sweep();
    fit(t,1/hz);
    t+=1/hz;
  }
  assert.equal(play.choices[0],'Cuddle');
}
const report={lamps,harp,rider,view,sun,speed,turn,brass,tip,ndc};
console.table(Object.fromEntries(Object.entries(report).map(([k,v])=>[k,v.toFixed(4)])));
assert(sun>3.87&&speed<10&&turn<2.9&&brass>.022&&tip>.012&&ndc<.99);
