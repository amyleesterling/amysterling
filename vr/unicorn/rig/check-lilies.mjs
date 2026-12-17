// Measure the space for a visitor under the eight lights. The same
// window map is sampled by the glass and by the floor in sunlight.js.
import assert from 'node:assert/strict';
import {T} from './walk-probe.mjs';
const c=new Proxy({},{get:()=>()=>c});
document.createElement=()=>({getContext:()=>c});
const {arcades}=await import('../wish-glass.js');
const {bays}=await import('../wish-plan.js');
const {bellLilies}=await import('../bell-lilies.js');
const {palaceFloor}=await import('../estate-plan.js');
const v=new T.Vector3(),q=new T.Vector3(),w=new T.Vector3(),matrix=new T.Matrix4();
for(const low of [false,true]){
  const root=new T.Group(),glass=arcades(root,low);
  const update=bellLilies(root,low);
  const panes=root.getObjectByName('Glass of the eight wishes');
  assert.equal(panes.material.map,glass);
  assert.equal(panes.count,8);
  const layers=['Opening petals','Bell hearts'].map(n=>root.getObjectByName(n));
  assert.deepEqual(layers.map(m=>m.count),[120,120]);
  // Prove a sepal stays inside its fifth of the rotation even at its
  // smallest angle. The two layers have different folded profiles.
  for(const [j,layer] of layers.entries()){
    const position=layer.geometry.attributes.position;
    for(let i=0;i<position.count;i++){
      const p=v.fromBufferAttribute(position,i);
      const a=j?.317:.592,radial=p.y*Math.sin(a)+p.z*Math.cos(a);
      assert(Math.abs(p.x)<radial*Math.tan(Math.PI/5),'neighbouring petals cross');
    }
  }
  let gap=9,span=0,drift=0,checks=0;
  const pins=[],starts=[],base=[];
  function check(p){
    assert.ok(Number.isFinite(p.x+p.y+p.z));
    gap=Math.min(gap,Math.abs(p.x)-4.13);
    span=Math.max(span,Math.abs(p.x));
  }
  root.updateMatrixWorld(true);
  root.getObjectByName('The bell lilies').traverse(m=>{
    if(!m.isMesh||layers.includes(m))return;
    const attr=m.geometry.attributes.position;
    for(let j=0;j<attr.count;j++)check(q.fromBufferAttribute(attr,j).applyMatrix4(m.matrixWorld));
  });
  for(let j=0;j<=144;j++){
    const time=j/24;
    update(1+time,time);
    for(let i=0;i<240;i++){
      const layer=layers[+(i%10>4)],positions=layer.geometry.attributes.position;
      layer.getMatrixAt(Math.floor(i/10)*5+i%5,matrix);
      v.setFromMatrixPosition(matrix);
      q.setFromMatrixColumn(matrix,1);
      if(j===0){
        const z=bays.find(z=>Math.abs(v.z-z)<1.25);
        // The leaves of the open doors occupy the nearest end of bay one.
        assert(z&&palaceFloor(Math.sign(v.x)*4.13,z-.25,1)!=null);
        pins.push(v.clone());base.push(q.clone());
      }
      assert.ok(v.distanceTo(pins[i])<1e-6,'A petal detached from its stem');
      drift=Math.max(drift,Math.abs(q.length()-base[i].length()));
      if(q.distanceTo(base[i])>1e-5&&starts[i]===undefined)starts[i]=time;
      for(let k=0;k<positions.count;k++){
        check(w.fromBufferAttribute(positions,k).applyMatrix4(matrix));
        checks++;
      }
    }
  }
  for(let i=0;i<8;i++){
    const beat=Math.min(i,6)*.14;
    assert.ok(starts[30*i+10]>=beat&&starts[30*i+10]<beat+.05);
    assert.ok(starts[30*i]>starts[30*i+10]);
  }
  console.log(low?'Compact':'Full',checks,'points',gap,'aisle gap',span,'extent',drift,'length change');
  assert(gap>.22&&span<5.049&&drift<1e-6);
  update(8,7,false);assert(layers.every(m=>!m.parent.visible));
}

const {bells}=await import('../palace-magic.js');
const rig=new T.Group(),ring=bells(rig);
const bellsInOrder=[1,0,2].map(i=>rig.getObjectByName('Wish bell '+i));
const clappers=bellsInOrder.map(b=>b.getObjectByName('Clapper'));
assert(clappers.every(c=>c));
let narrow=1,maxSwing=0,peak=0;
for(let i=0;i<600;i++){
  const t=i/120;
  ring(t,1,t);
  rig.updateMatrixWorld();
  const bounds=[];
  for(let k=0;k<3;k++){
    const bell=bellsInOrder[k],tongue=clappers[k];
    // The mouth is the widest part and the furthest from the pivot.
    const a=bell.rotation.z;
    const x=bell.position.x+1.23*bell.scale.x*Math.sin(a);
    const r=bell.scale.x*.599;
    bounds[k]=[x-r,x+r];
    const u=Math.abs(tongue.rotation.z);
    assert(.66*Math.sin(u)+.108<.53,'clapper passes through the rim');
    if(t<=.14*k)assert(Math.abs(a)<1e-6);
    if(i===Math.round(.14*k*120)+16)assert(a>.092);
    maxSwing=Math.max(maxSwing,u);
    peak=Math.max(peak,Math.abs(a));
  }
  narrow=Math.min(narrow,bounds[0][0]-bounds[1][1],bounds[2][0]-bounds[0][1]);
}
assert(narrow>.09&&peak>.21&&maxSwing>.41);
const pose=()=>bellsInOrder.concat(clappers).map(o=>o.rotation.z);
assert(pose().every(a=>Math.abs(a)<.0001),'bells never settled');
ring(5.31,1,.31);
const interrupted=pose();
ring(5.31,0,0);assert.deepEqual(pose(),interrupted,'another chime reset the pivots');
console.log('Minimum gap between bells',narrow);
