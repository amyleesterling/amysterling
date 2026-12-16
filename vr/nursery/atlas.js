import {grounds,sideTrips,titans,lengths,habitat,stationNumber,artwork,renderPark,styles,mapStyle} from './reserve.js?v=deep1';
import {slot,sameStop} from './itinerary.js?v=tidal1';

export const icon=id=>{
 // Keep the original atlas intact. The three titans have a separate
 // strip and the new pterosaur has a wider, transparent wing portrait.
 const tile=id>=19?id-19:id===18?15:id;
 return '<i class="plate'+(id>=19?' giant':id===15?' flyer':'')+'" style="--column:'+tile%3+';--row:'+Math.floor(tile/3)+'" aria-hidden="true"></i>';
};
const motifs={
 prairie:'M4 21Q10 9 21 3M8 15Q5 12 7 8M12 11Q10 8 13 5M7 17Q12 19 16 16M12 12Q16 14 19 11',
 coast:'M7 11a5 5 0 0 1 10 0M12 2v1M4 5l1 1M19 6l1-1M2 14q2-2 5 0t5 0 5 0 5 0M2 19q2-2 5 0t5 0 5 0 5 0',
 canyon:'m2 19 3-7 2-8h5l2 9 2-5h3l3 11ZM12 19l2-6M6 9h7',
 lagoon:'M2 17q2-2 5 0t5 0 5 0 5 0M6 20h12M7 15 4 9m13 6 3-6m-9 5V3m4 11V6',
 bluffs:'M2 19 9 5l8 14ZM14 13l3-5 5 11h-5M6 12l3-1 3 1',
 valley:'m12 2-6 8h3l-5 7h16l-5-7h3ZM12 17v5',
 delta:'M10 2c-4 8 9 11 1 20M9 7Q9 16 2 19M13 13q6 0 9-6M13 17l7 3',
 grove:'M4 21Q9 11 18 6M7 16C3 6 12 5 21 3Q21 21 7 16ZM12 12v-2m-1 3h4',
 meadow:'M12 22V12M12 16Q9 12 4 14q3 6 8 5 5 1 8-5-5-2-8 2ZM5 4q7 2 14 0-1 7-7 7T5 4ZM9 5l3-3 3 3',
 garden:'M12 8C5-1 2 8 8 12c-9 6 0 11 4 4 6 9 11 0 4-4 9-6 0-11-4-4ZM10 12h4M12 10v4',
 submarine:'M2 11Q5 6 13 8q6 1 6 6t-6 5H7Q2 19 2 11ZM9 8V4h5M19 13l3-2v6l-3-2M7 13h1m4 0h1',
 map:'m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17',
 wash:'M12 2c-2 5-7 8-7 13a7 7 0 1 0 14 0c0-5-5-8-7-13ZM9 15q0 3 3 3',
 model:'m2 7 10-5 10 5v10l-10 5-10-5ZM2 7l10 5 10-5M12 12v10',
 night:'M20 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12ZM17 3v6m-3-3h6',
 close:'M6 6 18 18M18 6 6 18',
 arrow:'M4 12h16M14 5l7 7-7 7',
 jeep:'M2 16V9h2V5h9l4 5h4l1 6h-3m-5 0H9m-5 0H2M4 10h13m-8-5v5M4 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0M14 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0'
};
const glyph=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+motifs[id]+'"/></svg>';
const badge=a=>'<span class="biome">'+glyph(a.key)+'</span>';
const marks={prairie:5,coast:3,canyon:0,lagoon:7,bluffs:8,valley:11,delta:15,grove:17,meadow:19};

export function atlas(dialog,stops,go,extra,driving=()=>true){
 const $=s=>dialog.querySelector(s);
 const extras=extra?.items??{finale:true};
 const places=[...grounds,...sideTrips].filter(a=>!a.special||extras[a.special]);
 const direct=!!extra?.standalone;
 const title=id=>id>=19?titans[id-19]:stops[id].title;
 dialog.setAttribute('aria-labelledby','atlas-heading');
 dialog.innerHTML=`
  <div class="map-heading">
   <img class="park-logo" src="assets/brand/zoo.svg?v=sprig1" alt="Baby Dinosaur Zoo">
   <h2 id="atlas-heading">Zoo map</h2>
   <div class="paper-switch" role="group" aria-label="Map style">
    ${Object.entries(styles).map(([key,name])=>'<button aria-label="'+name+'" title="'+name+'" data-style-id="'+key+'">'+glyph(key)+'<span>'+name+'</span></button>').join('')}
   </div>
   <button class="leave-map" aria-label="Close zoo map">${glyph('close')}</button>
  </div>
  <section class="park-drawing" aria-label="Illustrated zoo grounds">
   <div class="park-sheet">
    <canvas width="1848" height="1232" aria-hidden="true"></canvas>
    <div class="park-animals" role="group" aria-label="Visit a dinosaur"></div>
    <div class="park-areas" role="group" aria-label="Choose a habitat"></div>
   </div>
   <div class="map-key"><span><i></i>Jeep route</span><span class="here">${glyph('jeep')}You are here</span>
    <span class="instruction"></span>
    <div class="map-switch" role="group" aria-label="Map markers"><button data-show="animals">Dinosaurs</button><button data-show="labels">Habitats</button></div>
   </div>
  </section>
  <section class="map-panel" aria-label="Zoo residents">
    <div class="zoo-details" id="zoo-residents" aria-live="polite" aria-atomic="true"></div>
    <div class="biome-index" role="group" aria-label="Browse by habitat"></div>
  </section>`;
 const panel=$('.zoo-details'),sheet=$('.park-sheet'),canvas=$('canvas'),index=$('.biome-index');
 const ctx=canvas.getContext('2d');
 const images={};
 let art,origin,area,focus,current,style,timer,mode;
 const initial=new URLSearchParams(location.search);
 let lastMap;
 try{lastMap=localStorage.getItem('zoo.markers')}catch{}
 function address(){
   if(!dialog.open)return;
   const url=new URL(location);
   url.searchParams.set('show',mode);url.searchParams.set('style',style);
   if(area)url.searchParams.set(direct?'area':'map',area.key);
   history.replaceState(history.state,'',url);
 }
 function markers(value){
   mode=dialog.dataset.markers=value==='animals'?'animals':'labels';
   for(const opt of $('.map-switch').children)opt.setAttribute('aria-pressed',String(opt.dataset.show===mode));
   $('.instruction').textContent=mode==='animals'?'Choose a dinosaur to visit':'Choose a habitat to meet its residents';
   address();
 }
 for(const opt of $('.map-switch').children)opt.onclick=()=>{
   markers(opt.dataset.show);
   try{localStorage.setItem('zoo.markers',mode)}catch{}
 };
 function redraw(){
   if(!dialog.open||!art)return;
   renderPark(ctx,art,area,current===null?-1:slot(current),extras,style,canvas.clientWidth<555);
 }
 function paint(id){
   style=id;dialog.dataset.paint=id;
   $('.park-logo').src='assets/brand/'+(style==='night'?'reverse':'zoo')+'.svg?v=calf1';
   for(const b of $('.paper-switch').children)b.setAttribute('aria-pressed',String(b.dataset.styleId===id));
   art=images[id]??=artwork(redraw,id);
   redraw();
 }
 for(const option of $('.paper-switch').children)option.onclick=()=>{
   paint(option.dataset.styleId);
   try{localStorage.setItem('zoo.map',style)}catch{}
   address();
 };
 function select(a,force=false){
   clearTimeout(timer);
   if(a===area&&!force)return;
   area=a;address();
   for(const item of dialog.querySelectorAll('[aria-controls="zoo-residents"]')){
     item.setAttribute('aria-pressed',String(item.dataset.key===a.key||item.dataset.jump===a.key));
     if(item.dataset.key===origin?.key&&origin)item.setAttribute('aria-current','location');
     else item.removeAttribute('aria-current');
   }
   for(const item of $('.park-animals').children)item.classList.toggle('lit',item.dataset.region===a.key);
   redraw();
   const guests=a.residents??[];
   const range=a.special?(a.special==='finale'?'Titanosaurs':'Side trip'):
     stationNumber(guests[0].n)===stationNumber(guests.at(-1).n)?'Stop '+stationNumber(guests[0].n)+' · Shared clearing':
       'Stops '+stationNumber(guests[0].n)+'–'+stationNumber(guests.at(-1).n);
   panel.style.setProperty('--biome',a.color);
   panel.innerHTML=`
    <div class="zone-name">
     <div class="map-label">${badge(a)}${a.terrain}</div>
     <h3>${a.name}</h3>
     <p>${a.note}</p>
    </div>
    <div class="headcount">${range}</div>
    <div class="residents"></div>`;
   const list=$('.residents');
   for(const {id,n} of guests){
     const here=current===id&&!direct;
     const short=!direct&&driving()&&sameStop(current,id);
     const action=short?(slot(id)>slot(current)?'Pull forward at':'Roll back at'):direct?'Visit':here?'Return to':driving()?'Drive to':'Visit';
     const row=document.createElement(a.special&&!extra?.go?'div':'button');
     row.className='roster';
     row.innerHTML=icon(id)+'<span><b>'+title(id)+'</b>'+(a.special?'<em>About '+lengths[id-19]+' m</em>':'<em>'+action+' stop '+stationNumber(n)+'</em>')+'</span>'+(a.special&&!extra?.go?'':glyph('arrow'));
     if(!a.special){
       row.dataset.id=id;
       if(here)row.setAttribute('aria-current','location');
       row.onclick=()=>{dialog.close();go(id)};
     }else if(extra?.go){
       row.onclick=()=>{dialog.close();extra.go(a.special,title(id).toLowerCase())};
     }
     list.append(row);
   }
   if(a.special&&extra?.go){
     if(a.special==='finale'&&extra.vehicles){
       for(const [mode,text] of [['drive','Drive the meadow'],['flight','Fly a helicopter']]){
         const entry=document.createElement('button');
         entry.className='side-trip';
         entry.innerHTML=text+' '+glyph('arrow');
         entry.onclick=()=>{dialog.close();extra.go('finale',mode)};
         list.append(entry);
       }
     }
     const target=document.createElement('button');
     target.className='side-trip';
     target.innerHTML={garden:'Walk the garden',submarine:'Board the submarine',finale:'Watch the finale'}[a.special]+' '+glyph('arrow');
     target.onclick=()=>{dialog.close();extra.go(a.special)};
     list.append(target);
   }
   panel.scrollTop=0;
 }
 function link(item,a){
   item.type='button';
   item.style.setProperty('--biome',a.color);
   item.setAttribute('aria-controls','zoo-residents');
   item.setAttribute('aria-label',a.name+(a.residents?' · '+a.residents.map(r=>title(r.id)).join(', '):''));
   // A brief still pointer means interest. Crossing another name on
   // the way to an animal should keep the chosen family in reach.
   item.onpointermove=e=>{
     if(e.pointerType==='touch'||e.buttons||area===a)return;
     clearTimeout(timer);timer=setTimeout(()=>select(a),145);
   };
   item.onpointerleave=()=>clearTimeout(timer);
   item.onfocus=()=>{if(item.matches(':focus-visible'))select(a)};
   item.onclick=()=>select(a);
   item.onkeydown=e=>{
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='ArrowDown'||e.key==='ArrowUp'){
       const direction=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;
       const siblings=Array.from(item.parentNode.querySelectorAll('button'));
       siblings[(siblings.indexOf(item)+direction+siblings.length)%siblings.length].focus();
       e.preventDefault();
     }
     if(e.key==='Enter'||e.key===' '){
       e.preventDefault();select(a);
       panel.querySelector('button')?.focus();
     }
   };
 }
 // Large, independent hit areas for early readers. The silhouette and
 // the text entry invoke the same destination, including the return trip.
 const centers=[[16.8,15.4],[49.8,15.8],[82.6,15.4],[82.9,43.3],[51.9,43.6],
   [16.6,45.3],[17.6,75.1],[50,75.1],[82.4,75.1]];
 for(const a of places){
   const center=centers[grounds.indexOf(a)];
   if(center){
     const count=a.residents.length;
     a.residents.forEach(({id},j)=>{
       const animal=document.createElement('button');
       const offset=j-(count-1)/2;
       animal.className='park-animal';animal.dataset.region=a.key;
       animal.dataset.species=id;
       animal.style.setProperty('--biome',a.color);
       animal.setAttribute('aria-label','Visit '+title(id));
       animal.style.width=(count>2?10.7:15.7)+'%';
       animal.style.left=(center[0]+offset*(count>2?10.55:15.1))+'%';
       animal.style.top=(center[1]+(count>2&&j===1?1.95:0))+'%';
       animal.innerHTML=icon(id);
       animal.onpointerenter=e=>{if(e.pointerType!=='touch')select(a)};
       animal.onfocus=()=>select(a);
       animal.onclick=()=>{
         select(a);
         if(a.special&&!extra?.go)return;
         dialog.close();
         if(a.special)extra.go(a.special,title(id).toLowerCase());else go(id);
       };
       $('.park-animals').append(animal);
     });
   }
   const item=document.createElement('button');
   item.className='park-zone';item.dataset.key=a.key;
   item.innerHTML=badge(a)+'<span>'+a.name+'</span>';
   item.style.left=a.sign[0]/15+'%';item.style.top=a.sign[1]/10+'%';
   link(item,a);
   if(!a.residents)item.classList.add('short-tour');
   $('.park-areas').append(item);
   if(a.key in marks){
     const shortcut=document.createElement('button');
     shortcut.className='index-icon';shortcut.dataset.jump=a.key;
     shortcut.innerHTML=icon(marks[a.key]);
     shortcut.title=a.name;link(shortcut,a);index.append(shortcut);
   }
 }
 new ResizeObserver(()=>{if(dialog.open)redraw()}).observe(sheet);
 $('.leave-map').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const b=dialog.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
 });
 dialog.addEventListener('close',()=>{
   clearTimeout(timer);
   if(!direct){
     const url=new URL(location);
     for(const k of ['map','show','style'])url.searchParams.delete(k);
     history.replaceState(history.state,'',url);
   }
   focus?.focus?.({preventScroll:true});
 });
 return (id,returnTo=null,start=null)=>{
   const visit=extra?.active?.();
   current=direct||visit?null:id;
   origin=direct?null:places.find(a=>a.special===visit&&visit)??habitat(id);
   focus=returnTo??document.activeElement;
   $('.here').hidden=direct||!!visit;
   markers(mode??initial.get('show')??lastMap??'animals');
   paint(style??mapStyle());dialog.showModal();
   select(places.find(a=>a.key===start)??origin??habitat(id),true);
   dialog.scrollTop=0;
   $('.leave-map').focus({preventScroll:true});
 };
}
