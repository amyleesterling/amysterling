import {offerVR} from '../enter.js?v=visor1';

const reasons={
 checking:'Checking whether this browser can start immersive VR…',
 missing:'This browser does not offer WebXR. It can still show the safari on a flat screen.',
 unsupported:'This browser reports that immersive VR is unavailable. A flat cinema screen can still show the safari.',
 insecure:'WebXR requires a secure connection. Open the HTTPS link below.',
 policy:'This embedded player lacks permission to track a headset. Open the safari directly.',
 denied:'This browser blocked VR or the permission request was dismissed. Check the site’s VR permissions and try again.',
 failed:'The headset could not start VR. Close any other immersive session and try again.'
};
export function headset(renderer,onEnd,stop){
 const dialog=document.querySelector('#headset'),button=document.querySelector('#vr');
 const direct=dialog.querySelector('a'),copy=dialog.querySelector('#copy'),retry=dialog.querySelector('#recheck');
 const status=dialog.querySelector('[role=status]');
 function explain(reason){
   const link=new URL(location.href);
   if(!isSecureContext)link.protocol='https:';
   if(stop)link.searchParams.set('stop',stop());
   direct.href=link;copy.textContent='Copy link';copy.hidden=!navigator.clipboard?.writeText;
   status.textContent=reasons[reason];
   if(!dialog.open)dialog.showModal();
 }
 const probe=offerVR(renderer,button,onEnd,explain);
 // On runtimes with a mirrored page the entry button is also an exit.
 const enter=button.onclick;
 let entered=false;
 renderer.xr.addEventListener('sessionstart',()=>{
   entered=true;
   button.disabled=false;button.textContent='Leave';
   button.setAttribute('aria-label','Exit VR');
   button.onclick=()=>renderer.xr.getSession()?.end().catch(()=>{});
 });
 renderer.xr.addEventListener('sessionend',()=>{button.onclick=enter});
 // Leave more time for tracking and interaction on standalone headsets.
 renderer.xr.setFramebufferScaleFactor(.73);
 retry.onclick=async()=>{
   // Preserve a fresh gesture for requestSession after checking for a device.
   const reason=await probe();
   if(!dialog.open)return;
   if(reason)explain(reason);
   else{dialog.close();button.focus()}
 };
 copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(direct.href);copy.textContent='Link copied'}
   catch{status.textContent='Open this link in your headset browser. '+direct.href}
 };
 // Immersive Horizon OS PWAs can enter XR without a click. A shared link
 // in a regular browser must still wait for the visitor to choose VR.
 function onVisible(callback){
   const resume=()=>{
     if(document.hidden)return;
     document.removeEventListener('visibilitychange',resume);
     callback();
   };
   document.addEventListener('visibilitychange',resume);
 }
 return async function launchInstalled(params){
   if(params.get('source')!=='quest'||!window.getDigitalGoodsService||!navigator.xr?.isSessionSupported)return;
   if(entered||button.disabled||dialog.open)return;
   // A cold launch can start behind the OS splash screen. Never start
   // while hidden, or re-enter after the visitor has left a session.
   if(document.hidden)return onVisible(()=>launchInstalled(params));
   if(await probe()||entered||button.disabled||dialog.open)return;
   if(document.hidden)return onVisible(()=>launchInstalled(params));
   await enter();
 };
}
