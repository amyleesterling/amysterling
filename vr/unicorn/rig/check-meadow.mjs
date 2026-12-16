// Run with Node 22.15+. Stub only the DOM canvas API. Terrain, paths,
// geometry, inverse bind matrices and all six interactions are live.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
registerHooks({resolve(n,c,next){
 if(n!=='three')return next(n,c);
 return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
}});
const blank=new Proxy({},{get:()=>()=>blank});
globalThis.Path2D=class{constructor(){return blank}};
globalThis.document={createElement:n=>{assert.equal(n,'canvas');return {getContext:()=>blank}}};
const T=await import('three');
const {prairie,basket,houses,easel,pond}=await import('../cloudberry-plan.js');
const {cloudberry}=await import('../cloudberry.js');
const {floor,clear,sites,routes}=prairie;
let checked=0;
for(const [i,line]of routes.entries()){
 for(let j=1;j<line.length;j++){
   const [a,b]=line[j-1],[dx,dz]=line[j];
   for(let n=0;n<=5;n++){
     const x=a+(dx-a)*n/5,z=b+(dz-b)*n/5;
     assert(clear(x,z,i?.62:1.34),'obstruction at '+x+','+z);checked++;
   }
 }
}
const seen=new Set(['0,0']),todo=[[0,0]];
for(const [x,z]of todo){
 for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=x+dx,b=z+dz,id=a+','+b;
   if(seen.has(id)||!clear(a,b,.52)||!clear(x+dx*.5,z+dz*.5,.52))continue;
   if(Math.abs(floor(a,b)-floor(x,z))>.8)continue;
   assert(pond(a,b)>1.04,'entered the lake');
   seen.add(id);todo.push([a,b]);
 }
}
for(const site of sites)assert(seen.has(site.entry.join(',')),site.title+' is unreachable');
for(const [,x,z]of houses)assert(!clear(x,z));
assert(!clear(...basket)&&!clear(...easel)&&seen.size>=25000);
console.log(seen.size,'connected square metres,',checked,'clear trail samples.');
for(const low of [false,true]){
 const scene=new T.Scene(),options={low,sky:new T.Texture(),grass:new T.Texture(),bark:new T.Texture()};
 const field=cloudberry(scene,options);
 const children=scene.getObjectByName('Swan family').children;
 const wing=children.flatMap(o=>o.children).filter(m=>m.isSkinnedMesh);
 const birds=wing.filter(m=>m.name!=='Swan reflection');
 const lambs=['Peach','Honey','Stormy'].map(name=>scene.getObjectByName(name));
 assert.equal(birds.length,7);assert.equal(wing.length,14);
 assert.equal(birds.filter(m=>m.userData.adult).length,2);
 for(const b of birds)assert.equal(wing.filter(m=>m.skeleton===b.skeleton).length,2);
 for(const m of [...birds,...lambs]){
   assert(m.skeleton.bones.length>=8);
   const a=m.geometry.attributes.skinWeight;
   for(let i=0;i<a.count;i++)assert(Math.abs(a.getX(i)+a.getY(i)-1)<.00001);
 }
 const pos=new T.Vector3(),eye=new T.Vector3(),camera=new T.PerspectiveCamera();
 const probe=a=>{
   for(const m of a)for(let i=0;i<m.geometry.attributes.position.count;i+=37){
     m.getVertexPosition(i,pos);assert(Number.isFinite(pos.lengthSq())&&pos.length()<2.93,m.name+' bad skinning');
   }
 };
 let t=70;
 for(const m of sites.slice(1)){
   const [x,z]=m.entry;eye.set(x,floor(x,z)+1.53,z);
   camera.position.copy(eye);camera.lookAt(m.aim[0],eye.y,m.aim[1]);camera.updateMatrixWorld();
   field.tick(t,eye,camera,.01);
   const music=field.perform(m.id,t);
   assert(music?.at?.isVector3&&music.hz>0&&music.notes.length,m.id);
   field.perform(m.id,t+.031);
   for(const time of [.1,1.34,2.02,2.68,4.8,8.3,12,22.4,27.3]){
     field.tick(t+time,eye,camera,.04*time);
     scene.updateMatrixWorld();
     if(m.id==='sheep'||m.id==='swans'){
       probe(m.id==='sheep'?lambs:birds);
       if(m.id==='sheep'&&time===2.02)assert(lambs[2].position.y>1);
     }
     if(time===8.3&&m.id==='swans'){
       const left=birds[0].getObjectByName('Head'),right=birds[1].getObjectByName('Head');
       const bill=head=>head.localToWorld(new T.Vector3(0,-.164,.455));
       const gap=bill(left).distanceTo(bill(right));
       assert(gap<.025&&gap>.006,'swan bills gap '+gap);
     }
   }
   t+=32;
 }
 console.log((low?'Stereo':'Desktop')+' · seven swans, seven reflected poses and three lambs passed.');
}
