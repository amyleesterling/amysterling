// The same flowers and leaves appear from both ends of the avenue.
// Move the camera and the headset across the switches. A bloom may
// move between batches, but never between colours or locations.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,next){
  if(id==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(id.replace(/\?v=\w+$/,''),c);
}});
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const T=await import('three');
const {garlands}=await import('../rosettes.js');
const {sightlines}=await import('../sightlines.js');
delete globalThis.document;
const matrix=new T.Matrix4(),color=new T.Color(),center=new T.Vector3();
const camera=new T.PerspectiveCamera(55,1.78,.03,613);
const planes=new T.Frustum();
const root=new T.Group();root.position.set(0,34,-222);
const walk=new T.Group();walk.position.set(-59,0,-95);root.add(walk);
const stems=garlands(walk,true,1928);
const v=(...p)=>new T.Vector3(...p);
for(let i=0;i<590;i++){
  const a=Math.PI*(i%89)/88;
  stems.blossom(v(2.72*Math.cos(a),2.86+2.38*Math.sin(a),12-4*Math.floor(i/89)),
    v(Math.sin(a),-.64*Math.sin(a),1),.238+.04*Math.cos(i*3.7),i%3);
}
const pieces=stems.finish(true);
const source=new Map();
function key(mesh,i){
  mesh.getColorAt(i,color);mesh.getMatrixAt(i,matrix);
  return matrix.elements.join(',')+'/'+color.getHex();
}
for(const m of pieces)for(let i=0;i<m.count;i++){
  const id=key(m,i);
  const p=center.setFromMatrixPosition(matrix).add(walk.position).add(root.position);
  source.set(id,p.clone());
}
const trim=sightlines(root);
const local=v(-59,1.5,-74);
let checks=0;
function read(stereo=false){
  const found=new Set();
  let triangles=0;
  for(const o of walk.children){
    if(!o.visible)continue;
    assert(o.count<=o.instanceMatrix.count&&o.count>0);
    triangles+=o.count*o.geometry.index.count/3;
    for(let i=0;i<o.count;i++){
      const k=key(o,i);checks++;
      if(!source.has(k)||found.has(k))assert.fail('Rose duplicated or displaced');
      found.add(k);
    }
  }
  for(const [key,p] of source){
    if(stereo||planes.containsPoint(p))assert(found.has(key),'Missing visible rose');
  }
  return {triangles,plants:found.size};
}
function view(at,angle,zoom=1){
  camera.position.copy(walk.position).add(root.position).add(v(at*Math.sin(angle),4,at*Math.cos(angle)));
  camera.lookAt(walk.position.clone().add(root.position).add(v(0,4,0)));
  camera.zoom=zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  planes.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  trim(camera);
  return read();
}
const far=view(45,0),zoomed=view(45,0,4);
assert.equal(far.plants,source.size);assert.equal(zoomed.plants,source.size);
assert(zoomed.triangles>far.triangles*2);
for(let i=0;i<67;i++){
  camera.aspect=i%2?1.82:.428;
  view(8.6+27*(i%17)/17,i*.49,i%5===0?2.71:1);
}
local.set(-59,1.6,-54);trim(null,local);
const distant=read(true);
local.set(-59,1.6,-95);trim(null,local);
const close=read(true);
assert.equal(close.plants,source.size);
assert(distant.triangles<close.triangles*.5);
assert.equal(close.triangles,pieces.reduce((n,m)=>n+m.instanceMatrix.count*m.geometry.index.count/3,0));
console.log({checks,far,zoomed,distant,close});
