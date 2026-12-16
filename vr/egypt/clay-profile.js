// A section through one wall of the spinning vessel, in metres. Keep gestures
// relative to the surface at first contact so a held finger can't grind a
// hole through the clay, even on a fast headset. Shared by XR and flat screens.
const {min,max,abs,exp}=Math
export const clamp=(n,a,b)=>min(b,max(a,n))
export const levels=56
export const names=['jar','bowl','flask']
const heights=[.307,.173,.369]
const radii=[
 [82,96,112,128,140,146,146,142,132,113,91,78,78,86],
 [68,75,84,105,123,137,150,161,171,179,185,188,188,190],
 [68,75,84,100,115,125,130,126,114,91,67,49,44,44,54]
]
export function startingShape(kind=0){
 const a=radii[kind]
 const r=Array.from({length:levels+1},(_,i)=>{
  const p=i*(a.length-1)/levels,j=Math.floor(p),t=p-j
  const b=a[j],c=a[min(a.length-1,j+1)],m=(c-a[max(0,j-1)])*.5,n=(a[min(a.length-1,j+2)]-b)*.5
  return (b+t*(m+t*(3*(c-b)-2*m-n+t*(2*(b-c)+m+n))))*.001
 })
 return {kind,r,h:heights[kind]}
}
export function radius({r},v){
 const index=clamp(v,0,1)*levels,j=Math.floor(index)
 return r[j]+(r[min(levels,j+1)]-r[j])*(index-j)
}
function soften(r,times){
 for(let n=0;n<times;n++){
  const src=r.slice()
  for(let i=1;i<levels;i++)r[i]=(src[i-1]+2*src[i]+src[i+1])*.25
 }
 return r
}
export function smooth(shape){
 return {...shape,r:soften(shape.r.slice(),14)}
}
export function validProfile(p){
 return p&&Number.isInteger(p.kind)&&p.kind>=0&&p.kind<3&&Number.isFinite(p.h)&&p.h>=.112&&p.h<=.402&&
  Array.isArray(p.r)&&p.r.length===levels+1&&p.r.every(x=>Number.isFinite(x)&&x>=.034&&x<=.218)
}
// One or two simultaneous pressure bands. Opposite fingers working on the
// same band share the pressure, fingers at different heights act independently.
export function press(shape,contacts){
 let rise=0
 for(const c of contacts)if(abs(c.lift)>abs(rise))rise=c.lift
 const h=clamp(shape.h+rise,.112,.402)
 const r=shape.r.map((base,i)=>{
  const v=i/levels
  let push=0,weight=0
  for(const c of contacts){
   const d=(v-c.v)*shape.h/(c.width||.039)
   const w=exp(-.5*d*d)
   push+=clamp(c.delta,-.115,.133)*w
   weight+=w
  }
  // A firm foot is easier to stand up. The mouth always stays open.
  const support=.54+.46*min(1,v*9)
  return clamp(base+support*push/max(1,weight),v<.06?.052:.034,.218)
 })
 // Carry a steep change into adjacent rows, keeping the wall continuous
 // and avoiding horizontal shelves on a very short or very narrow pot.
 const step=2.35*h/levels
 for(let i=1;i<=levels;i++)r[i]=min(r[i],r[i-1]+step)
 for(let i=levels-1;i>=0;i--)r[i]=min(r[i],r[i+1]+step)
 return {kind:shape.kind,h,r}
}
// A click leaves a small groove. As a drag starts, the gesture smoothly
// takes over from that initial impression. This works on either silhouette.
export function pull(c,x,y){
 const dx=abs(x)-abs(c.x),dy=y-c.y
 const lift=clamp(dy,-.25,.28)
 c.lift=lift*min(1,.51+c.v)
 c.delta=dx-(c.restart?0:.019)*max(0,1-Math.hypot(dx,dy)/.010)
}
