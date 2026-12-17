// Node 22.15+. Uses the shipped geometry and mounted route, no browser.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
// The bridge's shared halo texture needs a drawing context at import.
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const T=await import('three');
const {habitats,poseAnimal,grottoLife}=await import('../starcave-life.js');
const {cavernY,starFloor,starSites,trail,bank,causewayX}=await import('../starcave-layout.js');
const {geology}=await import('../starcave-earth.js');
const {bridge}=await import('../starcave-wonders.js');
const {crystals}=await import('../starcave-crystals.js');
const {trailRide}=await import('../gallop.js');
const {ways,views}=await import('../scenic-ways.js');
const {sin,cos,min,max,hypot,atan2,abs}=Math;
const V=(...v)=>new T.Vector3(...v);
const [birds,koi,flies]=habitats(),animals=[...birds,...koi,...flies];
const far=V(371,10,718),eye=V(),q=V(),last=V();
assert(birds.length>30&&koi.length>=21&&flies.length>111);
for(const {id,entry:[x,z]} of starSites){
  assert(animals.some(f=>hypot(x-f.p.x,z-f.p.z)<12),id);
}
for(const f of animals){
  assert(f.size>.53&&f.size<1.47&&f.tone.isColor);
  assert(hypot(f.home.x+34,f.home.z+31)>12,'Keep the singing circle clear');
}
const arch=[],cam=new T.PerspectiveCamera(53,1.47,.09,132);
for(const low of [true,false]){
  const parent=new T.Group(),options={low,gem:new T.Texture()};
  const rock=crystals(parent,options,{value:0});
  geology(parent,options,rock);
  bridge(parent,options,rock);
  const quartz=rock.finish(),spires=parent.getObjectByName('Singing quartz'),matrix=new T.Matrix4();
  // The trunk extends below the crystal point on both sets of spires.
  for(const {home} of birds){
    quartz(home);
    let dist=Infinity;
    for(let i=0;i<spires.count;i++){
      spires.getMatrixAt(i,matrix);
      q.set(0,1,0).applyMatrix4(matrix);
      if(home.y>q.y)dist=min(dist,q.distanceTo(home));
    }
    assert(dist<.157,JSON.stringify({dist,home}));
  }
  parent.traverse(mesh=>{
    if(!mesh.name.startsWith('Basalt vault'))return;
    const {attributes,index}=mesh.geometry;
    const vertex=i=>V().fromBufferAttribute(attributes.position,index.getX(i));
    for(let i=0;i<index.count;i+=3){
      const a=vertex(i),b=vertex(i+1),c=vertex(i+2);
      if(min(a.y,b.y,c.y)>9)continue;
      const bounds=new T.Box3().setFromPoints([a,b,c]).expandByScalar(3);
      if(koi.some(f=>bounds.distanceToPoint(f.home)<f.reach+2))arch.push({bounds,tri:new T.Triangle(a,b,c)});
    }
  });
  const tick=grottoLife(parent,options);
  const group=parent.getObjectByName('Starlight wildlife'),sprites=group.getObjectByName('Living sparks');
  assert.equal(group.children.length,7);
  for(const mesh of group.children){
    const {attributes,index}=mesh.geometry;
    for(const a of Object.values(attributes))assert(a.array.every(Number.isFinite),mesh.name);
    if(mesh===sprites)continue;
    assert(mesh.isInstancedMesh&&index.count%3===0&&index.count/3<17000);
    assert(index.array.every(i=>i<attributes.position.count));
    assert.equal(attributes.part.count,attributes.position.count);
    assert(attributes.alive.isInstancedBufferAttribute&&attributes.palette.isInstancedBufferAttribute);
  }
  let peak=0,dt=0;
  function load(camera){
    tick(dt+=.052,eye,camera);
    let cost=0;
    group.traverseVisible(o=>{
      if(!o.isInstancedMesh)return;
      assert(o.count>0&&o.count<=o.instanceMatrix.count);
      assert(o.instanceMatrix.array.every(Number.isFinite));
      for(const key of ['alive','palette'])assert(o.geometry.attributes[key].array.every(Number.isFinite));
      cost+=o.count*o.geometry.index.count/3;
    });
    const {attributes,drawRange}=sprites.geometry;
    assert(drawRange.count<=attributes.radiance.count&&attributes.position.array.every(Number.isFinite));
    peak=max(peak,cost);
    return cost;
  }
  for(const {entry:[x,z],aim:[a,b]} of starSites){
    eye.set(x,cavernY(x,z)+1.53,z);
    cam.position.copy(eye);cam.lookAt(a,1.5,b);cam.updateMatrixWorld();
    const wide=load(null);
    assert(wide>0&&load(cam)<=wide);
  }
  for(let i=0;i<170;i++){
    const x=sin(i*.241)*54,z=cos(i*.193)*46;
    eye.set(x,cavernY(x,z)+1.62,z);load(null);
  }
  eye.copy(far);assert.equal(load(null),0);assert.equal(sprites.visible,false);
  assert(peak<(low?55000:97000),peak);
  console.log(low?'mobile':'desktop','peak sampled triangles without frustum culling',peak);
}

// Autonomous sweeps. Protect the ground, the full width of the walkway,
// the ritual circle and both actual versions of each basalt arch.
let archGap=Infinity,speed=0,turn=0,hover=Infinity;
const shoals=new Map();
for(const fish of koi){
  const key=fish.track;
  if(!shoals.has(key))shoals.set(key,{leader:fish,points:[],radius:0});
  const shoal=shoals.get(key);
  shoal.radius=max(shoal.radius,fish.size*1.47+.081);
}
const boundsByFish=koi.map(f=>arch.filter(item=>item.bounds.distanceToPoint(f.home)<f.reach+2));
for(let step=0;step<=560;step++){
  const t=step/20;
  for(const f of [...koi,...flies]){
    const a=f.yaw;
    last.copy(f.p);
    poseAnimal(f,t,far,.05);
    if(step){
      const delta=f.yaw-a;
      speed=max(speed,last.distanceTo(f.p)*20);
      turn=max(turn,20*abs(atan2(sin(delta),cos(delta))));
    }
    const {x,y,z}=f.p;
    assert(hypot(x+34,z+31)>11);
    if(f.type===2){
      hover=min(hover,y-cavernY(x,z));
      assert(trail(x,z)>1.42);
    }
  }
  // Horizontal tracks repeat within 27 seconds. An extra .081 m of
  // radius covers half a frame at the fastest measured speed.
  for(const {leader,points} of shoals.values())points.push(V(leader.p.x,0,leader.p.z));
  for(const [j,f] of koi.entries()){
    const {x,y,z}=f.p;
    assert(bank(x,z)<-1.01&&y>1.13);
    if(z>18&&z<48)assert(abs(x-causewayX(z))>5.4);
    for(let i=0;i<j;i++)assert(koi[i].p.distanceToSquared(f.p)>7);
    for(const {tri,bounds} of boundsByFish[j]){
      if(bounds.containsPoint(f.p))archGap=min(archGap,tri.closestPointToPoint(f.p,q).distanceTo(f.p));
    }
  }
}
assert(speed<2.96&&turn<1.57&&hover>.407&&archGap>1.83,JSON.stringify({speed,turn,hover,archGap}));

// Turn toward a visitor, blink, rise and make room. The same visitor can
// leave and return after a turn without forcing a second welcome during it.
const owl=birds[0],insect=flies[0],fish=koi[0];
eye.copy(owl.home).add(V(sin(owl.yaw+.68),.84,cos(owl.yaw+.68)));
let shut=false,open=false;
for(let i=0;i<381;i++){
  poseAnimal(owl,i/45,eye,1/45);
  shut||=owl.lid<.13;open||=owl.lid>.97;
}
assert(shut&&open&&owl.look>.58&&owl.awake>.96&&owl.greet===0);
poseAnimal(owl,9,far,.09);poseAnimal(owl,10,eye,.09);
assert.equal(owl.greet,10);
eye.copy(insect.home).y+=.41;
for(let i=0;i<=50;i++){
  poseAnimal(insect,i/25,eye,.04);
  assert(insect.p.distanceTo(eye)>.69);
}
assert(insect.p.y>eye.y+.63);
for(let i=0;i<39;i++){
  eye.copy(fish.p);poseAnimal(fish,28+i/25,eye,.04);
}
assert(fish.awake>.91);

// Test the corridor from mounted eye to follow camera. Bound an entire
// flight orbit for each dragonfly, including the wings at full extension.
const path={ridePoints:ways.grotto,rideViews:views.grotto,sites:starSites,height:cavernY,floor:starFloor};
const sight=new T.Line3(),point=V(),target=V();
let body=Infinity,view=Infinity;
for(const distance of [5.65,6.81]){
  const rider={pivot:new T.Group(),yaw:1.71,pony:{height:2.47,update(){}}};
  rider.pivot.position.set(-1.63,.03,-5.79);
  const ride=trailRide(rider,0,path);
  for(let i=0;i<ride.duration*20;i++){
    ride(i/20);
    const a=rider.yaw+.08,p=rider.pivot.position;
    target.copy(p).y+=rider.pony.height*.64;
    ride.follow(cam,a,.13,distance,target);
    point.copy(p).y=0;
    sight.start.set(p.x+.57*sin(a),0,p.z+.57*cos(a));
    sight.end.copy(cam.position).y=0;
    function sample(pos,r){
      body=min(body,pos.distanceTo(point)-r);
      view=min(view,sight.closestPointToPoint(pos,true,last).distanceTo(pos)-r);
    }
    for(const f of animals){
      if(f.type===1||f.home.distanceToSquared(p)>14**2)continue;
      const radius=f.type===0?.847*f.size:.819+.51*f.size;
      q.copy(f.home).y=0;
      sample(q,radius);
    }
    for(const {leader,points,radius} of shoals.values()){
      if(leader.home.distanceToSquared(p)>(14+leader.reach)**2)continue;
      for(const pos of points)sample(pos,radius);
    }
  }
}
assert(body>1.25&&view>.68,JSON.stringify({body,view}));
console.log('Grotto wildlife',birds.length,'owlets,',koi.length,'koi,',flies.length,'dragonflies');
console.log({speed,turn,hover,archGap,body,view});
