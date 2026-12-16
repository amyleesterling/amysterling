// Check the camera against the world in metres, including every vertex
// in the island base. The fit must hold as the viewport changes shape.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,context,next){
  if(id==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(id,context);
}});
const T=await import('three');
const {skyline,highCamera,highView}=await import('../estate-skyline.js');
const {skyCrag}=await import('../sky-crag.js');
const {sites,estate,plantings}=await import('../estate-plan.js?v=paths20');
const {photoScale}=await import('../camera.js');
const root=new T.Group(),map=new T.Texture(),origin=new T.Vector3(0,34,-222);
const shell=skyCrag(root,map,false);
const c=new T.PerspectiveCamera(),p=new T.Vector3(),a=new T.Vector3();
const {rx,rz,z}=estate;
let checks=0,largest=0,extreme=0,poses=0;
assert.equal(highView(3.7),0);assert.equal(highView(12),1);
const points=[
 ...sites.map(({x,z})=>[x,5,z]),
 ...plantings.map(([x,y,z,h])=>[x,y+h,z]),
 ...Array.from({length:72},(_,i)=>[rx*Math.sin(i*Math.PI/36),4,z+rz*Math.cos(i*Math.PI/36)]),
 [-14,32,-15],[14,32,-11],[0,0,14],[-11,-15,-8],[11,-15,-8]
];
for(const low of [true,false]){
 const children=new T.Group(),update=skyline(children,map,low);
 const start=p.set(0,1.68,-51),end=a.set(0,175,100);
 shell(start);assert.equal(root.children[0].visible,false);
 assert.equal(update(0,start),0);
 const wisps=children.getObjectByName('Clouds at the garden rim');
 assert(!wisps.visible);
 const roses=children.getObjectByName('Distant Rose Walk');
 const lake=children.getObjectByName('Distant Water Lily Lake');
 const approach=low?[-45.47,1.65,-145.63]:[-40.24,1.65,-162.9];
 update(1,a.set(...approach));assert(roses.visible);
 update(1,a.set(-59,1.65,-126));assert(!roses.visible);
 update(1,a.set(103,1.65,-165));assert(!roses.visible&&!lake.visible);
 update(1,a.set(low?-14.55:16.8,1.65,-162.36));assert(lake.visible);
 update(1,a.set(-37,1.65,-166));assert(!lake.visible);
 assert(!wisps.visible);
 assert(update(0,a.set(0,9,-79))>140);
 end.set(0,175,100);
 shell(end);assert(root.children[0].visible);
 assert.equal(update(8,end),825);assert(wisps.visible);
 const court=children.getObjectByName('Distant fountain and garden gates');
 assert(court.visible);
 assert(update(0,a.set(0,16,-55))>185);assert(!court.visible);
 assert.equal(update(1,start),0);
 for(const [w,h] of [[320,893],[390,844],[410,754],[812,375],[1024,768],[1440,810],[3840,1440],[5120,1440]]){
   const f=photoScale(w,h,low,4096);
   assert(w*h*f*f<=(low?3500000:9000000)+1);
   assert(Math.max(w,h)*f<=(low?2560:3840)+1e-6);
 }
}
const side=root.getObjectByName('Hanging cliffs');
assert(side.geometry.index.count>10000);
const pos=side.geometry.attributes.position;
const outer=[];
for(let i=0;i<pos.count;i++){
  p.fromBufferAttribute(pos,i);
  assert(Number.isFinite(p.length()));
  outer.push(p.toArray());
}
for(const ratio of [.358,.46,.69,1,1.37,16/9,2.24,2.72,3.56]){
  c.aspect=ratio;
  for(let i=0;i<32;i++)for(const tilt of [-1.16,-.65,-.37,-.105,0,.12,.28]){
    const local=highCamera(c,origin,2.32*i/31-1.16,tilt);poses++;
    assert(Math.abs(local.distanceTo(p.set(0,0,z))-375)<1e-6);
    assert(local.y>75&&c.near>0&&c.far>600);
    for(const [extra,set] of [[false,points],[true,outer]]){
      for(const item of set){
        p.fromArray(item).add(origin).project(c);
        assert(Math.abs(p.z)<=1&&Number.isFinite(p.length()));
        const value=Math.max(Math.abs(p.x),Math.abs(p.y));
        if(extra)extreme=Math.max(extreme,value);
        else largest=Math.max(largest,value);
        checks++;
      }
    }
  }
}
console.log({checks,poses,largest,extreme});
assert(largest<.966&&extreme<1);
