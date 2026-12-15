import * as T from '../three.module.min.js'
import {waveDetector} from '../tracked.js'
import {routes} from '../footpaths.js'
import assert from 'node:assert/strict'
const V=(...p)=>new T.Vector3(...p)
const head=V(0,1.23,0),p=V(),q=new T.Quaternion()
for(const hz of [12,24,50,72,90,120])for(const yaw of [0,1.57,Math.PI,-.72]){
 const run=(fn,y=1.17,free=true,turn=false)=>{
  const w=waveDetector();let found=0
  for(let i=0;i<1.5*hz;i++){
   const t=i/hz
   const rota=q.setFromAxisAngle(V(0,1,0),yaw)
   p.set(fn(t),y,-.4).applyQuaternion(rota)
   if(turn)rota.setFromAxisAngle(V(0,1,0),yaw+Math.sin(t*6))
   if(w.update(t,p,head,rota,free))found++
  }
  return found
 }
 const wave=t=>.2+.086*Math.sin(8.2*t)
 assert.equal(run(wave),1)
 assert.equal(run(wave,.6),0)
 assert.equal(run(wave,1,false),0)
 assert.equal(run(t=>.11+.2*t),0)
 assert.equal(run(t=>.2+.019*Math.sin(t*34)),0)
 assert.equal(run(t=>.3,1.12,true,true),0)
}
const f=routes([-5,5,-8,8],[[-.72,.72,-3,2]],z=>-.2*z)
const route=f.path(V(0,0,5),V(0,1,-5))
assert(route.length>=3)
let p0=V(0,0,5)
for(const k of route){assert(f.clear(p0,k));p0=k}
assert.deepEqual(f.path(p0,V(0,0,0)),[])
console.log('PASS wave gestures, 144 scenarios, collision and route tests')
