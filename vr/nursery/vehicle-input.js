// Buttons, a two-axis touch stick and tracked controllers feed exactly
// the same controls. Looking around never changes the pilot's heading.
const $=s=>document.querySelector(s);
const clamp=v=>Math.max(-1,Math.min(1,v));
const actionKeys=new Set(['w','a','s','d','q','e','arrowleft','arrowright','arrowup','arrowdown']);
const coarse=matchMedia('(pointer:coarse)');
export function vehicleInput(outing,renderer,actions){
 const stick=$('#yoke'),knob=stick.firstElementChild,held=new Set();
 const vertical=new Map();
 let x=0,y=0,pointer=null,prior='',prev=null;
 function release(){
   x=y=0;pointer=null;knob.style.transform='';held.clear();
   for(const [k,b] of vertical)b.classList.remove('engaged');
   vertical.clear();
 }
 function move(e){
   if(e.pointerId!==pointer)return;
   const r=stick.getBoundingClientRect(),unit=r.width*.342;
   x=(e.clientX-r.x-r.width*.5)/unit;y=(r.y+r.height*.5-e.clientY)/unit;
   const d=Math.max(1,Math.hypot(x,y));x/=d;y/=d;
   knob.style.transform='translate('+x*unit+'px,'+(-y*unit)+'px)';
 }
 stick.onpointerdown=e=>{
   if(pointer!==null)return;
   stick.setPointerCapture(e.pointerId);pointer=e.pointerId;move(e);
 };
 stick.onpointermove=move;
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
   if(pointer===e.pointerId){x=y=0;pointer=null;knob.style.transform=''}
 };
 for(const id of ['up','down']){
   const el=$('#'+id);
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);vertical.set(e.pointerId,el);el.classList.add('engaged')};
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
   if(actionKeys.has(k)){held.add(k);e.preventDefault();return true}
   if(k==='c'&&driver.mode==='flight'){if(!e.repeat)actions.cabin();return true}
   if(k==='l'&&driver.mode==='flight'){if(!e.repeat)actions.land();return true}
   if(k==='r'&&!e.repeat){actions.resetView();return true}
   return false;
 }
 function sample(){
   const trip=outing(),driver=trip?.vehicle;
   if(!driver)return;
   if(document.querySelector('dialog:modal'))release();
   const bind=(...keys)=>+keys.some(k=>held.has(k));
   let forward=y+bind('w','arrowup')-bind('s','arrowdown');
   let turn=x+bind('d','arrowright')-bind('a','arrowleft');
   let up=bind('e')-bind('q');
   for(const b of vertical.values())up+=b.id==='up'?1:-1;
   const dead=v=>Math.abs(v)>.17?v:0;
   const session=renderer.xr.getSession?.();
   if(session)for(const input of session.inputSources??[]){
     const a=input.gamepad?.axes;
     if(!a||a.length<2)continue;
     const lateral=dead(a.at(-2)),rise=-dead(a.at(-1));
     if(input.handedness==='right'){up+=rise;turn+=lateral}
     else {forward+=rise;turn+=lateral}
   }
   return {forward:clamp(forward),turn:clamp(turn),up:clamp(up),pan:trip.yaw};
 }
 function sync(driver){
   if(prev!==driver){release();prior='';prev=driver}
   const flight=driver?.mode==='flight';
   document.body.classList.toggle('riding',!!driver);
   $('#routes').hidden=!driver||driver.returning;
   $('#flight-tools').hidden=!flight;
   $('#controls').hidden=!driver;
   $('#climb').hidden=!flight;
   if(!driver)return;
   $('#cabin').textContent=driver.inside?'Chase view':'Cockpit';
   $('#land').hidden=driver.onPad||driver.returning;
   $('#hold').textContent=driver.onPad?'Lift off':driver.automatic?(flight?'Hover':'Brake'):(flight?'Tour':'Cruise');
   $('#hold').hidden=driver.returning;
   $('#next').textContent=flight?'Jeep':'Fly';
   const tip=flight?(coarse.matches?'Steer with the stick · ↑ ↓ Height':'W S Fly · A D Turn · Q E Height · C Camera'):
     (coarse.matches?'Push to drive · Drag to look around':'W S Drive · A D Look · R Recenter');
   $('#tip').textContent=driver.returning?'Returning to the helipad':driver.border?'At the meadow edge · Turn toward the park':
     driver.onPad?'Choose Lift off to fly again':driver.focus?(driver.arrived?'Drag to look around · Scroll to zoom':'On the way to '+driver.focus.title):tip;
   prior='';
   telemetry(driver);
 }
 function telemetry(d){
   const key=d.mode==='drive'?'Jeep':'Helicopter';
   const heading=['N','NW','W','SW','S','SE','E','NE'][(Math.round(d.heading*4/Math.PI)%8+8)%8];
   const speed=Math.round(Math.abs(d.speed)*3.6);
   const altitude=d.mode==='flight'?Math.round(d.location.y)+' m · ':'';
   const info=key+' · '+altitude+speed+' km/h · '+heading;
   if(info!==prior){$('footer small').textContent=info;prior=info}
 }
 return {keys,sample,sync,telemetry,release};
}
