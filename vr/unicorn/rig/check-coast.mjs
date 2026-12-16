// Walk the beach and both sloping paths at the gameplay step scale.
import assert from 'node:assert/strict';
import {coastSites,coastFloor,coastClear,palms} from '../coast-plan.js';
const visited=new Set(['0,-5']),queue=[[0,-5]];
for(const [x,z] of queue){
 const h=coastFloor(x,z);
 for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const u=x+a,v=z+b,key=u+','+v;
   if(visited.has(key)||!coastClear(u,v)||!coastClear(x+.5*a,z+.5*b))continue;
   if(Math.abs(coastFloor(u,v)-h)>.81)continue;
   visited.add(key);queue.push([u,v]);
 }
}
assert(visited.size>12500);
for(const {entry,id} of coastSites){
 const [x,z]=entry,[u,v]=entry.map(Math.round);
 assert(visited.has([u,v].join(','))&&coastClear(x,z)&&coastClear((x+u)/2,(z+v)/2),id+' is isolated');
}
for(const [x,,z] of palms)assert(!coastClear(x,z),'solid trunk missing');
for(const [x,z,r] of [[0,-5,4.01],[26,-9,3.24]]){
 for(let i=0;i<72;i++)for(let d=0;d<r;d+=.08){
   const u=x+d*Math.sin(i),v=z+d*Math.cos(i);
   assert(coastClear(u,v),'blocked grazing path');
   assert(Math.abs(coastFloor(u,v))<.025,'uneven hooves at '+u+' '+v);
 }
}
console.log('Connected shore · '+visited.size+' m² sampled at one metre, '+coastSites.length+' stops, '+palms.length+' palms.');
