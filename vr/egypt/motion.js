// Character movement has its own clock. Pausing the river, opening a sheet
// or walking with reduced motion must not change the pace of an animation.
const media=matchMedia('(prefers-reduced-motion: reduce)')
let choice=null
const key='egyptPeople'
try{
 const value=sessionStorage.getItem(key)
 if(value==='on'||value==='off')choice=value==='on'
}catch{}
export const charactersOn=()=>choice??!media.matches
export const reduced=()=>media.matches
export function setCharacters(value){
 choice=value
 try{
  if(value===null)sessionStorage.removeItem(key)
  else sessionStorage.setItem(key,value?'on':'off')
 }catch{}
 window.dispatchEvent(new Event('egyptmotion'))
}
media.addEventListener('change',()=>setCharacters(null))

export function clocks(){
 let last=null,cast=0,ambient=0
 document.addEventListener('visibilitychange',()=>{last=null})
 return {
  step(now,active,people,scene){
   // Integrate on every requestAnimationFrame, even between rendered frames.
   // Discard suspension and loading time, which can be minutes on a phone.
   const delta=last===null?0:Math.min(.65,Math.max(0,(now-last)/1000))
   last=now
   if(active&&people)cast+=delta
   if(active&&scene)ambient+=delta
   return {delta,cast,ambient}
  },
  seek(t){last=null;cast=ambient=t},
  reset(){last=null}
 }
}
