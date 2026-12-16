// The last verse can be skipped to or revisited. Sample the real skinned
// heads, feet, mother's wing and train in both levels of detail.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){
  if(specifier==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(specifier,context);
}});
const T=await import('three');
const {peafowl}=await import('../garden-peafowl.js');
const V=(...p)=>new T.Vector3(...p);
const {min,max,abs}=Math;
const eye=V(103.15,.432,-171.01),site=10;
const bone=(m,key)=>m.getObjectByName(key);
function snapshot(root){
  const pose=[];
  root.traverse(o=>pose.push(...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()));
  return pose;
}
function gap(A,B){
  let best=10;
  for(const a of A)for(const b of B)best=min(best,a.distanceToSquared(b));
  return Math.sqrt(best);
}
function select(m,keep){
  const {skinIndex,position}=m.geometry.attributes;
  const samples=[];
  for(let i=0;i<position.count;i++){
    if(keep(m.skeleton.bones[skinIndex.getX(i)].name,position.getY(i),i))samples.push(i);
  }
  assert(samples.length);
  const points=samples.map(()=>V());
  return ()=>{
    for(let j=0;j<samples.length;j++)m.getVertexPosition(samples[j],points[j]).applyMatrix4(m.matrixWorld);
    return points;
  };
}
for(const low of [true,false]){
  const family=peafowl(new T.Group(),low,site),{root,targets,update}=family;
  const birds=['Peacock','Peahen','Peachick 1','Peachick 2'].map(label=>root.getObjectByName(label));
  const [dad,hen,a,b]=birds,train=root.getObjectByName('Ocellated train');
  assert.equal(targets.length,5);
  const initial=a.geometry;
  const order=a.skeleton.bones.map(b=>b.name);
  update(0,eye,{site,age:0,bedtime:true});
  assert.equal(initial!==a.geometry,low);
  assert.deepEqual(a.skeleton.bones.map(b=>b.name),order);
  let triangles=0;
  root.traverse(p=>{if(p.isMesh)triangles+=p.geometry.index.count/3});
  assert(triangles<(low?30000:55000),'close-up triangles '+triangles);
  console.log(low?'Mobile':'Desktop','close-up',triangles,'triangles');
  const tips=select(train,(_,y,i)=>train.geometry.attributes.uv.getY(i)>.994);
  const wing=select(hen,name=>name==='Wing_1');
  const bill=select(hen,name=>name==='Lower_bill');
  const [first,second]=[a,b].map(m=>select(m,key=>/^(Skull|Eye_|Lid_|Lower_bill)/.test(key)));
  const chests=birds.map(m=>select(m,(key,y)=>key==='Breast'&&y<.25));
  const feet=birds.flatMap(m=>[-1,1].map(side=>bone(m,'Foot_'+side)));
  const planted=feet.map(()=>V()),close=[20.2,18,11.4,15.2];
  const sample=t=>{update(t+4,eye,{site,age:t,bedtime:true});root.updateMatrixWorld(true)};
  let kiss=9,near=9,cover=9,tip=9,sole=9,breast=9,slip=0,closedY=0;
  const at=V();
  for(let j=0;j<=30*20;j++){
    const t=j/20;
    sample(t);
    for(const [k,m] of birds.entries()){
      const lid=bone(m,'Lid_1'),pupil=bone(m,'Eye_1');
      if(t>=close[k]){
        assert(lid.scale.y>.99&&pupil.scale.y<.022,m.name+' not asleep');
      }
      if(!t)assert(pupil.scale.y>.9);
    }
    for(const [k,foot] of feet.entries()){
      foot.getWorldPosition(at);
      if(!t)planted[k].copy(at);
      slip=max(slip,planted[k].distanceTo(at));
      sole=min(sole,at.y-root.position.y);
    }
    if(j%3===0){
      for(const p of tips())tip=min(tip,p.y-root.position.y);
      for(const points of chests){
        const height=min(...points().map(q=>q.y-root.position.y));
        breast=min(breast,height);
        if(t>20&&points!==chests[0])closedY=max(closedY,height);
      }
    }
    if(t===.8||t===1.45)assert(bone(a,'Lower_bill').rotation.x>.2);
    if(t===2.15||t===2.55||t===12.1)assert(bone(b,'Lower_bill').rotation.x>.2);
    if(t===9.85)assert(bone(b,'Lower_bill').rotation.x>.4);
    if([0,5.8,6.6,7.35,10,12.1,15.2,19,22,27].includes(t)){
      const A=first(),B=second(),W=wing();
      const distance=gap(A,B);
      near=min(near,distance);
      if(!t)assert(distance>.064);
      if(t>=15)assert(distance<.019);
      if(t===6.6)kiss=gap(bill(),A);
      cover=min(cover,gap(W,A),gap(W,B));
    }
  }
  assert(near>.001&&cover>.001&&kiss<.027&&kiss>.001);
  assert(slip<.0001&&sole>0&&tip>-.0001&&breast>-.0001&&closedY<.022);
  const rest=snapshot(root);
  sample(2);sample(30);
  assert.deepEqual(snapshot(root),rest,'seeking changed the pose');
  // Returning to the ordinary promenade must release the wing, gaze,
  // lowered posture, eyelids and every quill of the fan.
  const normal=peafowl(new T.Group(),low,site);
  for(const [t,moment] of [[42,null],[43,{site:3,age:2,bedtime:true}],[44,{site,age:0}],[46,{site,age:2}]]){
    update(t,eye,moment);
    normal.update(t,eye,moment);
    assert.deepEqual(snapshot(root),snapshot(normal.root),'bedtime state lingered at '+t);
  }
  console.log(low?'Mobile':'Desktop','minimum gaps (mm)',Object.fromEntries(
    Object.entries({kiss,cover,near,tip,slip,breast}).map(([k,v])=>[k,+(v*1000).toFixed(2)])));
}
