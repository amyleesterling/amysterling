// Run with Node 22.15+. Exercise the game rigs and raycasts with the
// translated palace origin. No browser, network or rendered images.
import assert from 'node:assert/strict';
import {loader,T,soleTips} from './walk-probe.mjs';
const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const {gardenRoam,ramble,rambles,fountainLawn}=await import('../garden-roam.js');
const {friends}=await import('../atlas.js');
const {walkingSurface}=await import('../garden-steps.js');
const {strolls,strollAt}=await import('../garden-walk.js');
const {meadowBeds}=await import('../estate-plants.js');
const {parterres}=await import('../parterres.js');
const {dice}=await import('../gardens.js');
const {hedges,plantings,arches,byWaypost,palaceFloor,waterline}=await import('../estate-plan.js');
const {stride,offset,stance}=await import('../gait.js');
const {abs,hypot,sin,cos,atan2,max,min,PI}=Math;
const V=(...args)=>new T.Vector3(...args),s=T.MathUtils.smoothstep;
const angle=h=>atan2(sin(h),cos(h));
const eyes={cloudberry:V(3.29,1.73,-41.46),sakurabloom:V(48,1.6,-93),honeybee:V(11,1.6,-221)};
assert.deepEqual(rambles.map(r=>r.id),Object.keys(eyes));

// Check the whole turning envelope, not just the centre of the saddle.
// Include both seeded flower layouts and Rose's path *and* camera.
const obstacles=[
  [0,-51,2.89,'fountain'],[0,-238,7.32,'bandstand'],
  ...arches.map(([x,z])=>[x,z,2.61,'portal']),
  ...hedges.map(([x,z,h])=>[x,z,.31*h,'cherry']),
  ...plantings.map(([x,,z,h])=>[x,z,.2*h,'tree'])
];
for(const side of [-1,1])for(let i=-2;i<=2;i++)obstacles.push([59+3.37*side,-95+.51*i,.47,'bench']);
for(const [i,leg] of strolls.entries()){
  const home=i===strolls.length-1;
  for(let t=0;t<=leg.seconds;t+=.17){
    const {x,z,heading:h,pos}=strollAt(i,t);
    obstacles.push([x,z,.68,'guide',home],[pos.x,pos.z,.32,'camera',home]);
    for(const a of [.94,-.9])obstacles.push([x+sin(h)*a,z+cos(h)*a,.48,'guide',home]);
  }
}
for(const low of [false,true]){
  const beds=meadowBeds(new T.Group(),low,parterres);
  for(const [x,,z,h] of beds.plants)obstacles.push([x,z,.08+.41*h,'border']);
  const random=dice(37),lane=ramble(rambles[0]);
  for(let i=0;i<72;i++)random(); // height and yaw of 36 edging bouquets
  for(let i=0;i<(low?467:864);i++){
    const a=random(0,PI*2),r=random(5.11,14.33),x=sin(a)*r,z=cos(a)*r-51;
    if(z> -51&&abs(x)<3.27||z< -51&&(abs(x)<1.61||abs(abs(x)*.406+(z+51)*.914)<1.64))continue;
    const h=random(.14,.634);
    if(!lane.inLane(x,z,h))obstacles.push([x,z,.08+.45*h,'fern']);
    if(i%23===1&&r>7){
      const rose=random(.82,1.38);
      if(!lane.inLane(x,z,rose))obstacles.push([x,z,.08+.45*rose,'rose']);
    }
  }
}
for(const plan of rambles){
  const {id,knots}=plan,path=ramble(plan);
  const near=obstacles.filter(([x,z])=>knots.some(([a,b])=>abs(x-a)<10&&abs(z-b)<10));
  let previous,maxTurn=0,clear=10,halts=0,length=0;
  for(let t=0;t<path.seconds+.1;t+=.025){
    const p=path.at(t),{x,z,speed,heading:h}=p;
    assert.notEqual(palaceFloor(x,z,1),null);
    assert(!byWaypost(x,z,1.45)&&waterline(x,z)>1.2);
    if(previous){
      maxTurn=max(maxTurn,abs(angle(h-previous.heading))/.025);
      length+=hypot(x-previous.x,z-previous.z);
      if(!speed&&previous.speed)halts++;
      assert(abs(speed-previous.speed)<.021);
    }
    previous=p;
    for(const [a,b,r,label,home] of near){
      if(home&&id==='cloudberry'&&!p.park)continue;
      const l=T.MathUtils.clamp((a-x)*sin(h)+(b-z)*cos(h),id==='cloudberry'?-1:-1.36,1.02);
      const gap=hypot(x+l*sin(h)-a,z+l*cos(h)-b)-.32-r;
      assert(gap>.04,[id,label,t,a,b,gap].join(' '));
      clear=min(clear,gap);
    }
  }
  assert(halts>=3&&maxTurn<.8&&length>19);
  console.log(id,'loop',{metres:+length.toFixed(2),halts,degreesPerSecond:+(maxTurn*180/PI).toFixed(2),margin:+clear.toFixed(3)});
}

function fixture(low){
  const parent=new T.Group(),pending=[],sounds=[],disposed=[];
  parent.position.set(0,34,-222);
  const garden=gardenRoam(parent,{low,
    loader:{loadAsync(uri){const job=loader.loadAsync(uri);pending.push(job);return job}},
    sound:{sing(position,pitch){sounds.push(pitch)}},
    dispose(root){disposed.push(root);root.removeFromParent()}
  });
  function tick(t,eye,home,moment){
    garden.update(t,eye,home,moment);
    parent.updateMatrixWorld(true);
  }
  async function settle(t,eye){
    tick(t,eye);
    while(pending.length){
      await Promise.all(pending.splice(0));
      await new Promise(setImmediate);
      tick(t,eye);
    }
  }
  return {garden,parent,tick,settle,sounds,disposed};
}
for(const plan of rambles)for(const [low,fps] of [[true,9],[false,60]]){
  const {id}=plan,path=ramble(plan),eye=eyes[id],spec=friends[id];
  const {garden,parent,tick,settle,sounds,disposed}=fixture(low);
  const floor=id==='cloudberry'?fountainLawn:walkingSurface(low);
  await settle(0,eye);
  const pivot=parent.getObjectByName(spec.name);
  const active=()=>pivot.children.find(node=>node.visible);
  const skin=model=>model.getObjectByProperty('isSkinnedMesh',true);
  const mesh=skin(active()),height=active().scale.y;
  assert(mesh.geometry.index.count/3>=50000);
  const tips=soleTips(mesh,id),point=V(),last=tips.map(()=>({planted:false,at:V()}));
  let cycle=0,old,sink=0,lift=0,slip=0,contacts=0;
  for(let i=0;i<=Math.ceil(path.seconds*fps);i++){
    const t=i/fps,p=path.at(t);
    tick(t,eye);
    assert(hypot(p.x-pivot.position.x,p.z-pivot.position.z)<.0001);
    assert(active().visible&&skin(active())===mesh);
    if(old){
      const arc=angle(p.heading-old.heading);
      const step=hypot(p.x-old.x,p.z-old.z,.38*height*arc);
      cycle+=step/(height*stride(0)*(.69+.31*s(p.speed,.23,.66)));
    }
    old=p;
    for(const [j,tip] of tips.entries()){
      mesh.getVertexPosition(tip,point).applyMatrix4(mesh.matrixWorld).sub(parent.position);
      const mm=1000*(point.y-floor(point.x,point.z)),foot=last[j];
      sink=max(sink,-mm);
      // Exclude the deliberate lifting of the feet in the petal dance.
      const planted=p.speed>.04&&(cycle+offset(j,0))%1<=stance(0);
      if(planted){
        lift=max(lift,mm);
        if(foot.planted){contacts++;slip=max(slip,point.distanceTo(foot.at)*1000)}
        foot.at.copy(point);
      }
      foot.planted=planted;
    }
  }
  console.log(id,fps+' Hz',{contacts,sinkMM:+sink.toFixed(3),liftMM:+lift.toFixed(3),slipMM:+slip.toFixed(4)});
  assert(contacts>fps*32&&sink<9&&lift<9&&slip<.1);

  const t=Math.ceil(path.seconds*fps)/fps;
  const look=pivot.getWorldPosition(V()).add(V(0,.52*height,0));
  const right=V(cos(pivot.rotation.y),0,-sin(pivot.rotation.y));
  const ray=new T.Raycaster(look.clone().addScaledVector(right,3),right.clone().negate());
  assert(!garden.touch(ray,t,1),'occluded target');
  assert(garden.touch(ray,t)&&garden.touch(ray,t+.1));
  assert.deepEqual(sounds,[spec.pitch]);
  const close=look.sub(parent.position).addScaledVector(right,1.47);
  for(let j=1;j<=27;j++)tick(t+j*.1,close);
  const waiting=pivot.position.clone();
  for(let j=28;j<=40;j++)tick(t+j*.1,close);
  assert(waiting.distanceTo(pivot.position)<1e-6);
  tick(t+4.01,eye.clone().add(V(0,0,45)));
  assert(skin(active()).geometry.index.count/3<4000&&disposed.includes(mesh.parent));
  await settle(t+4.01,eye);
  assert(active().scale.y===height&&skin(active()).geometry.index.count/3>=50000);
  garden.hide();assert(!garden.touch(ray,t+5));
  garden.stop();
}

// Just missed the daisies. Exercise the longest remaining trip when
// Rose sets out from Rose Walk, even at a low headset frame rate.
const {parent,tick,settle,garden}=fixture(true),eye=eyes.cloudberry;
const path=ramble(rambles[0]),final=strolls.length-1;
await settle(0,eye);
const cloud=parent.getObjectByName('Cloudberry');
let time=0;
while(!path.at(time).park)tick(time+=.1,eye);
while(path.at(time).park)tick(time+=.1,eye);
const last=cloud.position.clone();
for(let i=0;i<strolls[final].seconds;i+=.1){
  const frame=strollAt(final,i,.48);
  tick(time+i,frame.pos,true);
  assert(last.distanceTo(cloud.position)<.101,'abrupt repositioning');
  last.copy(cloud.position);
  if(i>37)assert(hypot(last.x+6.753,last.z+44.563)<.01);
}
garden.stop();
const late=fixture(false);
const loading=late.settle(0,eye);
late.garden.stop();await loading;
assert(late.disposed.length>0&&!late.parent.getObjectByName('Cloudberry').children.length,'late arrival');
