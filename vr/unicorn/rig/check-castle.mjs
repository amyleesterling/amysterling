// A legal path from one end of the bridge to every stop, without using
// the map or teleporting through any gate. Run with Node 22.15 or newer.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){
 if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
 return next(name,context);
}});
const {sites,V,clear,floor,obstructed,bridgeLevel,hall,terrace,summit}=await import('../waterfall-plan.js');
const {landOnSurface}=await import('../realms.js');
const {pointsToCastle,inCastle,passages}=await import('../castle-route.js');
const {Ray}=await import('three');
const region={sites,floor,clear,obstructed,castle:true};
const start=[16,138],todo=[start],seen=new Set([start.join()]),pitch=.5;
for(const [x,z] of todo)for(const [dx,dz] of [[-1,0],[0,-1],[1,0],[0,1]]){
  const q=[x+dx,z+dz],tag=q.join();
  if(seen.has(tag))continue;
  const u=X=>pitch*(x+X*dx),v=X=>pitch*(z+X*dz);
  if(!clear(u(.5),v(.5),.44)||!clear(u(1),v(1),.44))continue;
  if(Math.abs(floor(u(0),v(0))-floor(u(1),v(1)))>.437)continue;
  seen.add(tag);todo.push(q);
}
const reachable=(x,z)=>seen.has([x,z].map(c=>Math.round(c/pitch)).join());
for(const {entry:[x,z],id} of sites){
 assert(clear(x,z,.64),id+' has no arrival space');
 assert(reachable(x,z),id+' is unreachable');
 assert(inCastle('grove',id));
}
for(const s of [-1,1]){
 for(const [x,z,y] of [[23,-19,hall],[23,-12,0],[16,-50,terrace],[16,-38,hall],[6,-53,summit],[0,61,-3.6],[0,7,0]]){
   assert(reachable(s*x,z),'No access to '+[s*x,z]);
   assert.equal(floor(s*x,z),y);
 }
}
assert.equal(clear(4.22,25),false);
assert.equal(clear(0,-46),false);
assert.equal(clear(10,-35),false);
assert.equal(obstructed(V(0,hall,-36),V(16,hall,-36)),true);
assert.equal(obstructed(V(0,hall,-29),V(18,hall,-29)),false);
const p=landOnSurface(region,new Ray(V(0,1.53,0),V(0,-1,-4).normalize()),V());
assert(p&&p.z<0);
for(const key of ['grove','hollow','court']){
 const d=V(.897,.367,-.341).normalize();
 if(key==='grove')d.multiply(V(-1,1,-1));
 const ray=new Ray(V(0,1.53,0),d);
 assert(pointsToCastle(key,ray,{floor:()=>0}),key+' can’t see the castle');
 assert(!pointsToCastle(key,ray,{floor:()=>18}),'must not select through a bank');
 assert(!pointsToCastle(key,ray,region));
 const view={sites:[]};
 passages(view,key);
 assert.equal(view.mapSites[0].id,'castle');assert.equal(view.sites.length,0);
}
passages(region,'grove',{key:'hollow',title:'Back to Honeybee Hollow'});
assert.equal(region.mapSites.at(-1).passage.key,'hollow');
assert.equal(bridgeLevel(7),0);
console.log(sites.length+' walkable stops, '+seen.size*pitch*pitch+' m² connected. Both stairwells, three sky views, return route and wall tests passed.');
