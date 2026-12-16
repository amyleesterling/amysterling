import {grounds,sideTrips,titans,lengths,habitat,stationNumber,artwork,renderPark} from './reserve.js?v=zoo1';

const icon=id=>'<i class="plate'+(id>=18?' giant':'')+'" style="--column:'+id%3+';--row:'+Math.floor(id%18/3)+'" aria-hidden="true"></i>';
const compass=`<svg class="compass" width="38" height="45" viewBox="0 0 50 60" aria-hidden="true">
 <circle cx="25" cy="35" r="17"/><path d="M25 11 29 31 48 35 29 39 25 57 21 39 2 35 21 31Z"/>
 <path fill="currentColor" d="M25 11 25 35 21 31ZM25 35 29 31 48 35ZM25 35 29 39 25 57ZM25 35 21 39 2 35Z"/>
 <text text-anchor="middle" x="25" y="10" stroke="none" fill="currentColor" font-size="11" font-weight="bold">N</text>
</svg>`;

// One button per habitat selects the whole community. The adjacent
// roster is the only place that initiates travel and works without art.
export function atlas(dialog,stops,go,extra,driving=()=>true){
 const $=s=>dialog.querySelector(s);
 const extras=extra?.items??{finale:true};
 const places=[...grounds,...sideTrips].filter(a=>!a.special||extras[a.special]);
 const direct=!!extra?.standalone;
 const title=id=>id>=18?titans[id-18]:stops[id].title;
 dialog.setAttribute('aria-labelledby','atlas-heading');
 dialog.innerHTML=`
  <section class="park-drawing" aria-label="Illustrated zoo grounds">
   <div class="park-sheet">
    <canvas width="2100" height="1400" aria-hidden="true"></canvas>
    <div class="park-areas" role="group" aria-label="Choose a habitat"></div>
   </div>
  </section>
  <section class="map-panel">
   <div class="map-heading">
    <div><div class="map-label">Baby Dinosaurs</div><h2 id="atlas-heading">Zoo map</h2></div>
    <button class="leave-map" aria-label="Close zoo map">×</button>
   </div>
   <div class="map-key">${compass}<span><i aria-hidden="true"></i>Jeep route</span>
    <span class="here"><svg width="14" height="20" viewBox="0 0 16 20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M8 20Q0 10 0 8A8 8 0 1 1 16 8Q16 10 8 20M5 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/></svg>You are here</span>
   </div>
   <div class="zoo-details" aria-live="polite" aria-atomic="true"></div>
  </section>`;
 const panel=$('.zoo-details'),sheet=$('.park-sheet'),canvas=$('canvas');
 const ctx=canvas.getContext('2d');
 let art,origin,area,focus,current;
 function redraw(){
   if(!dialog.open||!art)return;
   const w=canvas.clientWidth;
   const size=Math.min(1.5,Math.max(1,600/(w||900)));
   renderPark(ctx,art,area,origin,extras,size);
 }
 function select(a){
   area=a;
   for(const item of $('.park-areas').children){
     item.setAttribute('aria-pressed',String(item.dataset.key===a.key));
     if(item.dataset.key===origin?.key)item.setAttribute('aria-current','location');
     else item.removeAttribute('aria-current');
   }
   redraw();
   const guests=a.residents??[];
   const range=a.special?(a.special==='finale'?'Titanosaurs':'Side trip'):'Stops '+stationNumber(guests[0].n)+'–'+stationNumber(guests.at(-1).n);
   panel.innerHTML=`
    <div class="zone-name">
     <div class="map-label">${range} <span>·</span> ${a.terrain}</div>
     <h3>${a.name}</h3>
     <p>${a.note}</p>
    </div>
    <div class="residents"></div>`;
   const list=$('.residents');
   const visit=()=>{dialog.close();extra.go(a.special)};
   for(const {id,n} of guests){
     const here=current===id&&!direct;
     const action=direct?'Visit':here?'Return to':driving()?'Drive to':'Visit';
     const row=document.createElement(a.special?'div':'button');
     row.className='roster';
     row.innerHTML=icon(id)+'<span>'+(a.special?'<em>About '+lengths[id-18]+' m</em>':'<em>'+action+' stop '+stationNumber(n)+'</em>')+'<b>'+title(id)+'</b></span>'+(a.special?'':'<strong aria-hidden="true">→</strong>');
     if(!a.special){
       row.dataset.id=id;
       if(here)row.setAttribute('aria-current','location');
       row.onclick=()=>{dialog.close();go(id)};
     }
     list.append(row);
   }
   if(a.special&&extra?.go){
     const target=document.createElement('button');
     target.className='side-trip';
     target.textContent={garden:'Walk the garden',submarine:'Board the submarine',finale:'Watch the finale'}[a.special]+' →';
     target.onclick=visit;list.append(target);
   }
   panel.scrollTop=0;
 }
 for(const a of places){
   const item=document.createElement('button');
   item.type='button';item.className='park-zone';item.dataset.key=a.key;
   item.setAttribute('aria-controls','zoo-residents');
   item.setAttribute('aria-label',a.name+(a.residents?' · '+a.residents.map(r=>title(r.id)).join(', '):''));
   item.style.left=a.sign[0]/15+'%';
   item.style.top=a.sign[1]/10+'%';
   item.onclick=()=>select(a);
   if(!a.residents)item.classList.add('short-tour');
   $('.park-areas').append(item);
 }
 panel.id='zoo-residents';
 // On small phones, let the browser render legible signs without
 // stretching the geographic layout when the device is rotated.
 const watch=new ResizeObserver(()=>{if(dialog.open)redraw()});
 watch.observe(sheet);
 $('.leave-map').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const b=dialog.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
 });
 dialog.addEventListener('close',()=>{focus?.focus?.({preventScroll:true})});
 return (id,returnTo=null,start=null)=>{
   current=direct?null:id;origin=direct?null:habitat(id);
   focus=returnTo??document.activeElement;
   $('.here').hidden=direct;
   art??=artwork(redraw);
   dialog.showModal();
   select(places.find(a=>a.key===start)??habitat(id));
   dialog.scrollTop=0;
   $('.leave-map').focus({preventScroll:true});
 };
}
