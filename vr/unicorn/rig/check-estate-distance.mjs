// Node 24. No DOM, materials from the game, or WebGL context required.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,context,next){
  if(id==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(id,context);
}});
const T=await import('three');
const {distantLandmarks}=await import('../estate-distance.js');
const {sites,lakes,hedgerows,pillars}=await import('../estate-plan.js?v=paths20');
const a=new T.Vector3(),b=a.clone(),c=a.clone();
const ids=[1,3,4,5,6,7,8,9],water=i=>i===3||i===8;
const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:true});

for(const low of [false,true]){
  const root=new T.Group(),update=distantLandmarks(root,low,material);
  const item=i=>root.getObjectByName('Distant '+sites[i].title);
  let triangles=0,vertices=0,checks=0;
  assert.equal(root.children.length,ids.length);
  for(const i of ids){
    const m=item(i),{x,z}=sites[i];
    assert(m?.isMesh&&m.material===material);
    assert.deepEqual(m.position.toArray(),[x,water(i)?-.072:0,z]);
    const {position:p,color}=m.geometry.attributes,idx=m.geometry.index;
    assert(p.count===color.count&&color.itemSize===3&&p.array.every(Number.isFinite));
    assert(color.array.every(k=>Number.isFinite(k)&&k>=0));
    assert(idx.count%3===0&&idx.array.every(k=>k<p.count));
    for(let j=0;j<idx.count;j+=3){
      a.fromBufferAttribute(p,idx.getX(j));
      b.fromBufferAttribute(p,idx.getX(j+1)).sub(a);
      c.fromBufferAttribute(p,idx.getX(j+2)).sub(a);
      assert(b.cross(c).lengthSq()>1e-14,m.name+' degenerate triangle '+j/3);
    }
    vertices+=p.count;triangles+=idx.count/3;

    // Match the two different near cutovers, including equality and altitude.
    const range=i===1?(low?52:70):water(i)?(low?72:103):(low?72:105);
    for(const offset of [-.001,0,.001])for(const angle of [0,Math.PI/2]){
      const d=range+offset;
      update(a.set(x+d*Math.cos(angle),d*Math.sin(angle),z));
      assert.equal(m.visible,offset>=0&&(!water(i)||!angle),m.name+' boundary');
      checks++;
    }
  }
  assert(triangles<35000);
  // Check source locations on the actual indexed shapes, not just origins.
  function has(i,x,y,z,epsilon=.001){
    const m=item(i),p=m.geometry.attributes.position;
    a.set(x,y,z).sub(m.position);
    for(let j=0;j<p.count;j++)if(b.fromBufferAttribute(p,j).distanceTo(a)<epsilon)return;
    assert.fail(m.name+' missing detail at '+[x,y,z]);
  }
  for(const [x,z] of pillars){
    if(z> -112)has(1,x,2.92,z,.31);
    else if(z> -200)has(4,x,5.41,z,.33);
    else has(7,x,3.81,z,.30);
  }
  for(const [x,z,w,d] of hedgerows)for(const s of [-1,1]){
    has(6,x+(w>d?s*w/2:0),1.444,z+(w>d?0:s*d/2),.05);
  }
  for(const [j,[x,z,rx,rz]] of lakes.entries()){
    const i=j?8:3;
    for(const s of [-1,1]){
      has(i,x+s*rx,-.072,z);has(i,x,-.072,z+s*rz);
      has(i,x+s*(j?2.29:2.01),.1,z+(j?2:-20.25));
      has(i,x+s*(j?2.29:2.01),.1,z+(j?18.08:20.25));
    }
  }
  has(4,0,17.65,-162);has(7,0,12.43,-238);
  for(let j=0;j<28;j++){
    const angle=Math.PI*(.25+1.5*j/27);
    has(9,8.65*Math.sin(angle),1.549,-341+8.65*Math.cos(angle));
  }
  update(a.set(0,180,-51));
  assert(root.children.every(m=>m.visible));
  console.log({low,draws:root.children.length,triangles,vertices,checks});
}
