// Buttons, a two-axis pointer stick and tracked controllers feed exactly
// the same controls. Looking around never changes the pilot's heading.
const $=s=>document.querySelector(s);
const clamp=v=>Math.max(-1,Math.min(1,v));
const actionKeys=new Set(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown']);
const heightKeys=new Set(['q','e','pageup','pagedown']);
const coarse=matchMedia('(pointer:coarse)');
export function vehicleInput(outing,renderer,actions){
 const stick=$('#yoke'),knob=stick.querySelector('i'),held=new Set();
 const altitude=$('#altitude'),rise=$('#up'),sink=$('#down');
 // Keep a quick tap long enough to reach at least one simulation tick,
 // even on a busy headset that receives down and up in the same frame.
 const vertical=new Map(),taps=new Map();
 let nudge=0,dx=0,dy=0;
 let x=0,y=0,pointer=null,prior='',prev=null;
 function release(){
   x=y=0;pointer=null;knob.style.transform='';held.clear();
   rise.classList.remove('engaged');sink.classList.remove('engaged');
   vertical.clear();taps.clear();nudge=0;
 }
 function move(e){
   if(e.pointerId!==pointer)return;
   const r=stick.getBoundingClientRect(),unit=r.width*.342;
   x=(e.clientX-r.x-r.width*.5)/unit;y=(r.y+r.height*.5-e.clientY)/unit;
   const d=Math.max(1,Math.hypot(x,y));x/=d;y/=d;
   knob.style.transform='translate('+x*unit+'px,'+(-y*unit)+'px)';
 }
 stick.onpointerdown=e=>{
   if(pointer!==null||e.button!==0)return;
   outing()?.vehicle?.takeControl();
   stick.setPointerCapture(e.pointerId);pointer=e.pointerId;move(e);
   nudge=.1;dx=x;dy=y;
 };
 stick.onpointermove=move;
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
   if(pointer===e.pointerId){
     if(e.type==='pointerup'){dx=x;dy=y}else nudge=0;
     x=y=0;pointer=null;knob.style.transform='';
   }
 };
 for(const id of ['up','down']){
   const el=$('#'+id);
   el.onpointerdown=e=>{
     if(e.button!==0)return;
     taps.set(id,.1);
     el.setPointerCapture(e.pointerId);vertical.set(e.pointerId,el);el.classList.add('engaged');
   };
   el.onclick=e=>{if(!e.detail)taps.set(id,.1)};
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{vertical.delete(e.pointerId);el.classList.remove('engaged')};
 }
 addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
 addEventListener('blur',release);
 document.addEventListener('visibilitychange',release);
 $('#routes-panel').addEventListener('close',release);
 function keys(e){
   const driver=outing()?.vehicle;
   if(!driver)return false;
   const k=e.key.toLowerCase();
   if(actionKeys.has(k)||driver.mode==='flight'&&heightKeys.has(k)){
     if(!e.repeat)taps.set(k,.1);
     held.add(k);e.preventDefault();return true;
   }
   if(k==='c'&&driver.mode==='flight'){if(!e.repeat)actions.cabin();return true}
   if(k==='l'&&driver.mode==='flight'){if(!e.repeat)actions.land();return true}
   if(k==='r'&&!e.repeat){actions.resetView();return true}
   return false;
 }
 function sample(dt){
   const trip=outing(),driver=trip?.vehicle;
   if(!driver)return;
   if(document.querySelector('dialog:modal')||driver.returning){release();return {}}
   const bind=(...keys)=>+keys.some(k=>held.has(k)||taps.has(k));
   const tap=pointer===null&&nudge>0;
   let forward=(tap?dy:y)+bind('w','arrowup')-bind('s','arrowdown');
   let turn=(tap?dx:x)+bind('d','arrowright')-bind('a','arrowleft');
   const buttons=Array.from(vertical.values());
   let up=(buttons.includes(rise)?1:bind('e','pageup','up'))-(buttons.includes(sink)?1:bind('q','pagedown','down'));
   if(nudge>0)nudge-=dt;
   for(const [k,t] of taps){
     if(t<=dt)taps.delete(k);
     else taps.set(k,t-dt);
   }
   const dead=v=>Math.abs(v)>.17?v:0;
   const session=renderer.xr.getSession?.();
   if(session)for(const input of session.inputSources??[]){
     const a=input.gamepad?.axes;
     if(!a||a.length<2)continue;
     const lateral=dead(a.at(-2)),rise=-dead(a.at(-1));
     if(input.handedness==='right'){up+=rise;turn+=lateral}
     else {forward+=rise;turn+=lateral}
   }
   if(driver.mode==='flight'){
     rise.classList.toggle('engaged',up>0);sink.classList.toggle('engaged',up<0);
   }
   if(pointer===null&&!session){
     const unit=95/Math.max(1,Math.hypot(forward,turn));
     knob.style.transform=turn||forward?'translate('+turn*unit+'%,'+-forward*unit+'%)':'';
   }
   return {forward:clamp(forward),turn:clamp(turn),up:clamp(up),pan:trip.yaw};
 }
 function sync(driver){
   if(prev!==driver){release();prior='';prev=driver}
   const flight=driver?.mode==='flight';
   document.body.classList.toggle('riding',!!driver);
   document.body.classList.toggle('flying',flight);
   $('#routes').hidden=!driver||driver.returning;
   $('#flight-tools').hidden=!flight;
   $('#controls').hidden=!driver||driver.returning;
   $('#climb').hidden=!flight;
   if(!driver)return;
   $('#cabin').textContent=driver.inside?'Chase view':'Cockpit';
   $('#land').hidden=driver.onPad||driver.returning;
   $('#hold').textContent=driver.onPad?'Lift off':driver.automatic?(flight?'Hover':'Brake'):(flight?'Tour':'Cruise');
   $('#hold').hidden=driver.returning;
   $('#next').textContent=flight?'Jeep':'Fly';
   const tip=flight?(coarse.matches?'Drag to steer · Double arrows for height':'↑ ↓ Fly · ← → Turn · E Climb · Q Descend · C Camera'):
     (coarse.matches?'Push to drive · Drag to look around':'W S Drive · A D Look · R Recenter');
   const look='Drag to look around · '+(coarse.matches?'Pinch':'Scroll')+' to zoom';
   $('#tip').textContent=driver.returning?'Returning to the helipad':driver.border?'Over open sea · Turn back toward the island':
     driver.onPad?'Choose Lift off to fly again':driver.focus?(driver.arrived?look:'On the way to '+driver.focus.title):tip;
   prior='';
   telemetry(driver);
 }
 function telemetry(d){
   const key=d.mode==='drive'?'Jeep':'Helicopter';
   const heading=['N','NW','W','SW','S','SE','E','NE'][(Math.round(d.heading*4/Math.PI)%8+8)%8];
   const speed=Math.round(Math.abs(d.speed)*3.6);
   const height=d.mode==='flight'?Math.round(d.clearance)+' m':'';
   const info=key+' · '+(height?height+' · ':'')+speed+' km/h · '+heading;
   if(info!==prior){$('footer small').textContent=info;altitude.textContent=height;prior=info}
 }
 return {keys,sample,sync,telemetry,release};
}
