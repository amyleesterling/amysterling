// Only enter from a user gesture. Browsers without WebXR keep the touch interface.
export async function offerVR(renderer,button,onEnd){
 renderer.xr.enabled=true;
 renderer.xr.setReferenceSpaceType('local');
 renderer.xr.setFramebufferScaleFactor(.84);
 try{
   if(!await navigator.xr?.isSessionSupported('immersive-vr'))return;
 }catch{return}
 button.hidden=false;
 button.onclick=async()=>{
   button.disabled=true;
   try{
     const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['hand-tracking']});
     session.addEventListener('end',()=>{button.disabled=false;requestAnimationFrame(onEnd)},{once:true});
     await renderer.xr.setSession(session);
   }catch{
     button.disabled=false;button.textContent='Retry VR';
   }
 };
}
