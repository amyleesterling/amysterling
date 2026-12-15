// Keep the point between the fingers fixed in world space as the field of view changes.
// The headset owns its projection. All zoom and pan offsets are browser-only.
export function gestures(canvas,camera,blocked,drag){
 const fingers=new Map(),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const reset=document.querySelector('#scale');
 let pinch=null,ox=0,oy=0,single=null;
 function apply(scale,x,y){
   const limit=(scale-1)*.5;
   ox=clamp(x,-limit,limit);oy=clamp(y,-limit,limit);
   camera.zoom=scale;
   if(scale===1)camera.clearViewOffset();
   else camera.setViewOffset(innerWidth,innerHeight,ox*innerWidth,oy*innerHeight,innerWidth,innerHeight);
   reset.hidden=scale===1;
   reset.textContent=scale.toFixed(1)+'× · Reset';
 }
 function clear(){
   fingers.clear();single=null;pinch=null;drag.cancel();apply(1,0,0);
 }
 reset.onclick=clear;
 function zoom(factor,x,y,x0=x,y0=y){
   const z=clamp(camera.zoom*factor,1,4);
   const ratio=z/camera.zoom;
   apply(z,(ox+x0/innerWidth-.5)*ratio-x/innerWidth+.5,(oy+y0/innerHeight-.5)*ratio-y/innerHeight+.5);
 }
 function measure(){
   const [a,b]=fingers.values();
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(6,Math.hypot(a.x-b.x,a.y-b.y))};
 }
 canvas.onpointerdown=e=>{
   if(blocked())return;
   canvas.setPointerCapture(e.pointerId);
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(fingers.size===1){single=e.pointerId;drag.start(e)}
   else{single=null;drag.cancel();pinch=measure()}
 };
 canvas.onpointermove=e=>{
   if(blocked())return;
   if(!fingers.has(e.pointerId)){if(!fingers.size)drag.move(e);return}
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(fingers.size>=2){
     const p=measure();
     zoom(p.d/pinch.d,p.x,p.y,pinch.x,pinch.y);pinch=p;
   }else if(single===e.pointerId)drag.move(e);
 };
 function release(e){
   if(!fingers.delete(e.pointerId))return;
   if(single===e.pointerId&&e.type==='pointerup'&&!blocked())drag.end(e);
   else drag.cancel();
   single=null;pinch=fingers.size>=2?measure():null;
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
 canvas.addEventListener('wheel',e=>{
   if(blocked()||!e.deltaY)return;
   if(window!==window.top&&!e.ctrlKey&&!e.metaKey)return;
   e.preventDefault();drag.cancel();
   zoom(Math.exp(-e.deltaY*(e.ctrlKey?.009:.0014)*(e.deltaMode?16:1)),e.clientX,e.clientY);
 },{passive:false});
 // Safari also emits a proprietary page-zoom gesture over a multi-touch canvas.
 for(const name of ['gesturestart','gesturechange'])canvas.addEventListener(name,e=>e.preventDefault(),{passive:false});
 return clear;
}
