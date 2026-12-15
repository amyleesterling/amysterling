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
   const link=new URL('./',location.href);
   if(!isSecureContext)link.protocol='https:';
   link.searchParams.set('stop',stop());
   if(new URLSearchParams(location.search).get('mode')==='land')link.searchParams.set('mode','land');
   direct.href=link;copy.textContent='Copy link';copy.hidden=!navigator.clipboard?.writeText;
   status.textContent=reasons[reason];
   if(!dialog.open)dialog.showModal();
 }
 const probe=offerVR(renderer,button,onEnd,explain);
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
}
