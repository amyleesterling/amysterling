// Point at an open part of the scene. A* is only needed for a turn around
// a stall, column or pool. Pointer motion itself only does a floor test.
import * as T from './three.module.min.js'
import {soundEffect} from './music.js?v=14'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const clamp=T.MathUtils.clamp
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function routes(limits,blocked,floorY,step=.29,hall=false){
 const [x0,x1,z0,z1]=limits
 const cols=Math.ceil((x1-x0)/step)+1,rows=Math.ceil((z1-z0)/step)+1
 const inside=(x,z)=>x>=x0&&x<=x1&&z>=z0&&z<=z1
 const valid=(x,z)=>inside(x,z)&&!blocked.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
 const point=(x,z)=>V(x,floorY(z),z)
 const near=(x,z,r=.71)=>{
  if(valid(x,z))return point(x,z)
  for(let i=.103;i<=r;i+=.103){
   const n=Math.ceil(8+i*12)
   for(let k=0;k<n;k++){
    const a=2*Math.PI*k/n,u=x+i*Math.cos(a),v=z+i*Math.sin(a)
    if(valid(u,v))return point(u,v)
   }
  }
  return null
 }
 const clear=(a,b)=>{
  const n=Math.ceil(dist(a,b)/.105)
  for(let j=1;j<=n;j++)if(!valid(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false
  return true
 }
 function aim(ray,max=35){
  if(!ray)return null
  const {origin:p,direction:d}=ray
  // In the narrow pyramid, a point a little to the side of the walkway
  // still means "go along the hall". Stop at the next bend, even when a
  // horizontal ray would pass above the slope.
  const corridor=hall&&Math.abs(d.x)<.38&&Math.abs(d.z)>.706
  const follow=k=>{
   const z=clamp(p.z+k*d.z,z0,z1)
   return near(0,z,.31)
  }
  // Use the actual changing floor height for the garden stairs, dais,
  // outside approach and Great Gallery. A horizontal plane misses ramps.
  let before=.1
  for(let k=.22;k<=max;k+=k<3?.147:k<10?.285:.427){
   if(p.y+k*d.y>floorY(p.z+k*d.z)){before=k;continue}
   let high=k
   for(let i=0;i<9;i++){
    const mid=(before+high)*.5
    if(p.y+mid*d.y>floorY(p.z+mid*d.z))before=mid
    else high=mid
   }
   const x=p.x+d.x*high,z=p.z+d.z*high
   if(corridor)return follow(high)
   if(x<x0-.66||x>x1+.66||z<z0-1||z>z1+1)return null
   return near(clamp(x,x0,x1),clamp(z,z0,z1),.555)
  }
  if(corridor)return follow(8)
  return null
 }
 let mask=null,maskedCount=0
 const at=id=>point(x0+id%cols*step,z0+Math.floor(id/cols)*step)
 const gridId=p=>Math.round((p.z-z0)/step)*cols+Math.round((p.x-x0)/step)
 function build(){
  maskedCount=blocked.length
  mask=new Uint8Array(cols*rows)
  for(let i=0;i<cols*rows;i++){
   const x=x0+i%cols*step,z=z0+Math.floor(i/cols)*step
   if(!inside(x,z))mask[i]=1
  }
  for(const [a,b,c,d] of blocked){
   const left=clamp(Math.ceil((a-x0)/step),0,cols),right=clamp(Math.floor((b-x0)/step)+1,0,cols)
   for(let j=Math.max(0,Math.ceil((c-z0)/step));j<rows&&z0+j*step<d;j++)
    mask.fill(1,cols*j+left,cols*j+right)
  }
 }
 function nearest(p){
  const center=gridId(p)
  if(!mask[center]&&center>=0&&center<mask.length)return center
  for(let j=1;j<5;j++)for(let u=-j;u<=j;u++)for(let w=-j;w<=j;w++){
   const k=center+u+w*cols
   if(k>=0&&k<mask.length&&!mask[k]&&clear(p,at(k)))return k
  }
  return -1
 }
 function path(from,goal){
  if(!goal||!valid(goal.x,goal.z))return []
  if(clear(from,goal))return [goal]
  if(!mask||maskedCount!==blocked.length)build()
  const start=nearest(from),end=nearest(goal)
  if(start<0||end<0)return []
  const heap=[],closed=new Uint8Array(mask.length),cost=new Float32Array(mask.length).fill(Infinity),prev=new Int32Array(mask.length).fill(-1)
  function push(id,score){
   let i=heap.length
   while(i>0){
    const parent=(i-1)>>1
    if(heap[parent][1]<=score)break
    heap[i]=heap[parent];i=parent
   }
   heap[i]=[id,score]
  }
  function pop(){
   const top=heap[0][0],last=heap.pop()
   if(heap.length){
    let i=0
    while(i*2+1<heap.length){
     let j=i*2+1
     if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++
     if(last[1]<=heap[j][1])break
     heap[i]=heap[j];i=j
    }
    heap[i]=last
   }
   return top
  }
  push(start,0);cost[start]=0
  const neighbors=[1,-1,cols,-cols,cols+1,cols-1,-cols+1,-cols-1]
  while(heap.length){
   const id=pop()
   if(id===end){
    const steps=[goal]
    for(let k=end;k!==start;k=prev[k])steps.push(at(k))
    const route=[]
    let p=from
    for(let i=steps.length-1;i>=0;){
     let k=i
     while(k>0&&clear(p,steps[k-1]))k--
     if(!clear(p,steps[k])&&valid(p.x,p.z))return []
     p=steps[k];route.push(p);i=k-1
    }
    return route
   }
   if(closed[id])continue
   closed[id]=1
   for(const delta of neighbors){
    const next=id+delta
    if(next<0||next>=mask.length||mask[next]||closed[next])continue
    const dx=next%cols-id%cols
    if(Math.abs(dx)>1)continue
    const diagonal=dx&&Math.abs(delta)>1
    if(diagonal&&(mask[id+dx]||mask[next-dx]))continue
    const candidate=cost[id]+(diagonal?Math.SQRT2:1)
    if(candidate>=cost[next])continue
    cost[next]=candidate;prev[next]=id
    const a=Math.abs(next%cols-end%cols),b=Math.abs(Math.floor(next/cols)-Math.floor(end/cols))
    push(next,candidate+Math.max(a,b)+.414*Math.min(a,b))
   }
  }
  return []
 }
 return {valid,path,near,aim,clear}
}
export function footsteps(scene,limits,blocked,floorY,rig,onMove,n,reduced=()=>false){
 const map=routes(limits,blocked,floorY,n===3||n===8?.16:.29,n===2)
 const ring=new T.Group()
 ring.name='Walk here'
 const band=(r,R,color,opacity)=>{
  const mesh=new T.Mesh(new T.RingGeometry(r,R,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}))
  mesh.renderOrder=21
  ring.add(mesh)
  return mesh
 }
 band(.01,.295,0x06242b,.38);band(.225,.272,0xffdf89,.98);band(.027,.062,0xfff7d3,.96)
 const pulse=band(.30,.318,0xfff3c7,.91)
 ring.visible=false;scene.add(ring)
 let path=[],lock=0,walked=0,hovering=false
 function place(pt){
  const old=ring.visible;ring.visible=!!pt
  if(!pt)return old
  const dist=pt.distanceTo(rig.position)
  const slope=(floorY(pt.z+.3)-floorY(pt.z-.3))/.6
  ring.position.copy(pt);ring.position.y+=Math.abs(slope)>.01?.149:.038
  ring.rotation.x=-Math.atan(slope)
  ring.scale.setScalar(n===2?.75:Math.min(2.6,.86+dist*.055))
  return true
 }
 function target(ray){
  if(!ray)return null
  const p=map.aim(ray,n===2?44:n===3?11:n===8?20:37)
  return p&&dist(p,rig.position)>.16?p:null
 }
 return {
  map,ring,
  preview(ray){
   if(path.length||performance.now()<lock)return false
   const dest=target(ray)
   hovering=!!dest
   return place(dest)
  },
  go(p,blink=false){
   const route=map.path(rig.position,p)
   if(!route.length)return false
   path=route
   place(p);hovering=false
   if(blink){
    rig.position.copy(p);path=[];place(null);onMove(true)
   }
   return true
  },
  hit(ray,blink=false){
   const dest=target(ray)
   return !!dest&&this.go(dest,blink)
  },
  get walking(){return !!path.length},
  cancel(){path=[];hovering=false;lock=0;place(null)},
  step(dt,now){
   const visible=ring.visible
   if(visible){
    pulse.scale.setScalar(reduced()?1:1+.11*Math.sin(now*.005))
    if(!path.length&&!hovering&&now>lock)place(null)
   }
   if(!path.length||!dt)return visible&&(!reduced()||!ring.visible)
   const p=rig.position,next=path[0],length=dist(p,next)
   const speed=n===2?Math.min(3.172,2.02+length*.206):n===8||n===3?2.18:Math.min(4.65,2.02+length*.18)
   const travel=Math.min(speed*dt,length)
   if(length<=travel+.001){
    p.copy(next);path.shift()
    if(!path.length)lock=now+230
   }else{
    p.lerp(next,travel/length);p.y=floorY(p.z)
   }
   walked+=travel
   if(walked>.694){walked=0;soundEffect('step')}
   onMove(!path.length)
   return true
  }
 }
}
