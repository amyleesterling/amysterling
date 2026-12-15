import * as T from './three.module.min.js'
import {bones,gestures} from './gestures.js?v=13'
const Q=()=>new T.Quaternion(),ease=T.MathUtils.smoothstep
let data
// A single small local file covers all performers, even on the mobile build.
export const performances=fetch(new URL('./estate/movement.bin?v=13',import.meta.url))
 .then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(bytes=>{
  if(bytes.byteLength!==Object.values(gestures).reduce((s,g)=>s+6*g.n*g.count,0))return
  const source=new Int16Array(bytes)
  data=new Float32Array(source.length*4/3)
  for(let k=0,j=0;k<source.length;k+=3,j+=4){
   const x=source[k]/32767,y=source[k+1]/32767,z=source[k+2]/32767
   data[j]=x;data[j+1]=y;data[j+2]=z;data[j+3]=Math.sqrt(Math.max(0,1-x*x-y*y-z*z))
  }
  window.dispatchEvent(new Event('egyptmotion'))
 }).catch(()=>{})
export function playPose(joints){
 // Express each motion in this skeleton's parent frame. A head nod must
 // still be a nod even if the two bind poses have different neck angles.
 const joint=bones.map(key=>{
  const j=joints[key]
  if(!j)return
  const parentInv=j.bind.clone().multiply(j.rot.clone().invert())
  return {...j,parentInv}
 })
 const a=Q(),b=Q()
 function sample(clip,seconds,weight=1,from=0,until=13){
  if(!data||!weight||seconds<0)return
  const {n,count,time,offset}=gestures[clip]
  const frame=Math.min(count-1,(count-1)*seconds/time),lo=Math.floor(frame),hi=Math.min(count-1,lo+1)
  for(let i=from;i<Math.min(until,n);i++){
   const j=joint[i]
   if(!j)continue
   a.fromArray(data,4*(offset/3+n*lo+i))
   b.fromArray(data,4*(offset/3+n*hi+i))
   a.slerp(b,frame-lo).premultiply(j.parentInv).multiply(j.rot)
   j.o.quaternion.slerp(a,weight)
  }
 }
 function gesture(clip,t,strength=1,delay=3,until=13){
  const {time}=gestures[clip],s=t%(time+delay)
  if(s>=time)return
  sample(clip,s,strength*ease(s,0,.61)*(1-ease(s,time-.81,time)),0,until)
 }
 function stride(distance,strength=1,carry=false){
  const {time}=gestures.walk
  const t=(Math.abs(distance)/1.16%1)*time
  // Reset legs before blending. This makes stopping frame-rate independent.
  for(let i=13;i<joint.length;i++){
   const j=joint[i]
   if(j)j.o.quaternion.copy(j.bind)
  }
  sample('walk',t,(carry?.24:.93)*strength,0,carry?5:13)
  sample('walk',t,strength,13,22)
  const hips=joint[13]?.o
  if(hips){
   if(!hips.userData.rest)hips.userData.rest=hips.position.y
   hips.position.y=hips.userData.rest+(.019*Math.sin(4*Math.PI*t/time-.96)-.013)*strength
  }
 }
 return {sample,gesture,stride}
}
