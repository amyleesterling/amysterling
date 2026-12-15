// Start a session only inside a user gesture. Experiences that supply
// guidance keep a visible shortcut even in a flat browser window.
export function offerVR(renderer,button,onEnd,explain){
 renderer.xr.enabled=true;
 renderer.xr.setReferenceSpaceType('local');
 renderer.xr.setFramebufferScaleFactor(.84);
 let reason='checking',generation=0,starting=false;
 const xr=navigator.xr;
 function display(value){
   reason=value;
   button.hidden=!!reason&&!explain;
   button.textContent=reason?'VR':'Enter VR';
   button.setAttribute('aria-label',reason?'VR setup':'Enter VR');
   if(reason)button.setAttribute('aria-haspopup','dialog');
   else button.removeAttribute('aria-haspopup');
 }
 async function probe(){
   const id=++generation;
   let error='';
   try{
     const policy=document.permissionsPolicy??document.featurePolicy;
     if(!window.isSecureContext)error='insecure';
     else if(!xr)error='missing';
     else if(policy?.features?.().includes('xr-spatial-tracking')&&!policy.allowsFeature('xr-spatial-tracking'))error='policy';
     else if(!await xr.isSessionSupported('immersive-vr'))error='unsupported';
   }catch(e){error=e.name==='SecurityError'?'denied':'failed'}
   if(id===generation&&!starting)display(error);
   return error;
 }
 async function start(){
   if(starting)return;
   starting=true;button.disabled=true;
   let session;
   try{
     session=await xr.requestSession('immersive-vr',{optionalFeatures:['hand-tracking']});
     session.addEventListener('end',()=>{
       starting=false;button.disabled=false;probe();requestAnimationFrame(onEnd);
     },{once:true});
     await renderer.xr.setSession(session);
   }catch(e){
     if(session)await session.end().catch(()=>{});
     starting=false;button.disabled=false;
     const error=['SecurityError','NotAllowedError'].includes(e.name)?'denied':e.name==='NotSupportedError'?'unsupported':'failed';
     if(explain)explain(error);
     else button.textContent='Retry VR';
   }
 }
 if(explain)display('checking');
 button.onclick=()=>reason?explain?.(reason):start();
 xr?.addEventListener?.('devicechange',probe);
 window.addEventListener('pageshow',e=>{if(e.persisted)probe()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!starting)probe()});
 probe();
 return probe;
}
