import {parkPins} from './reserve.js?v=atlas1';
import {route,slot} from './route.js?v=atlas1';
import {record} from './records.js?v=ruler1';
import {locality,regions,biomes,project} from './habitats.js?v=atlas1';

const number=id=>String(slot(id)+1).padStart(2,'0');
const icon=id=>'<i class="plate" style="--column:'+id%3+';--row:'+Math.floor(id/3)+'" aria-hidden="true"></i>';

export function atlas(dialog,stops,go,extra,driving=()=>true){
 const $=s=>dialog.querySelector(s);
 dialog.setAttribute('aria-labelledby','atlas-heading');
 dialog.innerHTML=`
  <div class="map-top">
    <div class="map-brand"><div class="map-label">Baby Dinosaurs</div><h2 id="atlas-heading">Habitat map</h2></div>
    <div class="layers" role="group" aria-label="Choose a map">
     <button id="park" aria-pressed="true">Jeep route</button>
     <button id="finds" aria-pressed="false">Fossil sites</button>
    </div>
    <div class="map-selects">
     <select id="era" aria-label="Geological period">
      <option value="">All periods</option>
      <option>Cretaceous</option>
      <option>Jurassic</option>
     </select>
     <select id="biome" aria-label="Habitat">
      <option value="">All habitats</option>
      ${Object.entries(biomes).map(([key,name])=>'<option value="'+key+'">'+name+'</option>').join('')}
     </select>
    </div>
    <button class="leave-map" aria-label="Close habitat map">×</button>
  </div>
  <div class="atlas-layout">
   <div class="map-main">
    <div class="world-sheet">
     <div class="earth" role="group" aria-label="Fossil regions on a present-day map">
      <div class="park-pins"></div>
      <div class="fossil-pins"></div>
      <svg aria-hidden="true" class="rose" viewBox="0 0 64 76">
       <text x="32" y="11" text-anchor="middle" fill="currentColor" stroke="none">N</text>
       <circle cx="32" cy="44" r="21"/>
       <path d="M32 14 37 39 61 44 37 49 32 73 27 49 3 44 27 39Z"/>
       <path fill="currentColor" d="M32 14 32 44 27 39ZM32 44 61 44 37 49ZM32 44 32 73 27 49ZM32 44 3 44 27 39Z"/>
      </svg>
     </div>
     <p class="route-key">Jeep route · Illustrated park plan</p>
     <p class="map-source">Fossil finds on today’s coastlines <span>· Relief by Natural Earth</span></p>
    </div>
    <div class="species-info" aria-live="polite" aria-atomic="true"></div>
   </div>
   <div class="index-wrap">
    <div class="index-head"><b>All stops</b><button class="clear-area" hidden>Show all</button></div>
    <nav class="species-index" aria-label="Choose a dinosaur"></nav>

   </div>
  </div>
 `;
 const period=$('#era'),habitat=$('#biome'),index=$('.species-index'),pins=$('.fossil-pins');
 const rows=stops.map((spec,id)=>({...record(id,spec),...locality(id)}));
 const park=$('.park-pins'),earth=$('.earth');
 let current=0,selected=0,area='',here,finds=false;
 function changeLayer(value){
   finds=value;
   dialog.dataset.layer=value?'finds':'park';
   earth.setAttribute('aria-label',value?'Fossil regions on a present-day map':'Jeep route through the park');
   $('#park').setAttribute('aria-pressed',String(!value));
   $('#finds').setAttribute('aria-pressed',String(value));
   applyFilters();
 }
 const choice=()=>route.filter(id=>{
   const r=rows[id];
   return (!period.value||r.period.endsWith(period.value))&&(!habitat.value||r.biome===habitat.value);
 });
 function select(id,scroll=true){
   const r=rows[id];
   selected=id;
   const card=$('.species-info');
   const home=id===current;
   card.innerHTML=`
    <div class="map-picture">${icon(id)}</div>
    <div class="taxon">
     <div class="date-line">${r.period} · ${r.age} million years ago</div>
     <h3>${r.title}</h3>
     <div class="site-tag">${r.habitat} <span>·</span> ${r.place}</div>
     <p>${r.note}</p>
     <small>${r.formation}</small>
    </div>
    <button class="visit">${home?'Return to':driving()?'Drive to':'Visit'} stop ${number(id)} <span aria-hidden="true">→</span></button>`;
   $('.visit').onclick=()=>{dialog.close();go(id)};
   for(const item of index.querySelectorAll('button')){
     const active=+item.dataset.id===id;
     item.setAttribute('aria-pressed',String(active));
     if(scroll&&active){
       index.scrollTop=item.offsetTop-(index.clientHeight-item.offsetHeight)/2;
     }
   }
   for(const item of park.querySelectorAll('.station')){
     item.setAttribute('aria-pressed',String(+item.dataset.id===id));
   }
   for(const item of pins.querySelectorAll('button')){
     const active=item.dataset.key===r.key;
     item.setAttribute('aria-pressed',String(active));
     const dot=item.closest('.map-spot'),first=+item.dataset.first;
     const node=active?r:rows[first],pos=project(node.lon,node.lat);
     dot.style.setProperty('--x',pos[0]+'%');dot.style.setProperty('--y',pos[1]+'%');
     const mark=dot.querySelector('line');
     mark.setAttribute('x1',pos[0]+'%');mark.setAttribute('y1',pos[1]+'%');
     dot.classList.toggle('marked',active);
     item.querySelector('.mini').innerHTML=icon(node.id);
   }
 }
 function showList(scroll=true){
   const ids=choice().filter(id=>!area||rows[id].key===area);
   index.replaceChildren();
   $('.index-head b').textContent=(area?regions[area][0]:ids.length===18?'All stops':'Matches')+' · '+ids.length;
   $('.clear-area').hidden=!(area||period.value||habitat.value);
   for(const id of ids){
     const r=rows[id],item=document.createElement('button');
     item.type='button';item.dataset.id=id;
     item.innerHTML='<em>'+number(id)+'</em><span><strong>'+r.title+'</strong><span>'+r.habitat+'</span></span>';
     if(id===current)item.setAttribute('aria-current','location');
     item.setAttribute('aria-label','Stop '+number(id)+' · '+r.title+' · '+r.habitat);
     item.onclick=()=>{
       select(id,false);
       if(dialog.scrollTop>0){
         dialog.scrollTop=0;
         $('.visit').focus({preventScroll:true});
       }
     };
     index.append(item);
   }
   if(!ids.includes(selected))selected=ids[0];
   select(selected,scroll);
 }
 function applyFilters(){
   area='';
   for(const opt of habitat.options){
     opt.disabled=!!opt.value&&!rows.some(r=>r.biome===opt.value&&r.period.endsWith(period.value));
   }
   if(habitat.selectedOptions[0]?.disabled)habitat.value='';
   const all=choice();
   pins.replaceChildren();park.replaceChildren();
   if(!finds){
     parkPins(park,extra,rows,all,selected,id=>select(id),key=>{dialog.close();extra.go(key)});
     for(const b of park.querySelectorAll('.station')){
       const id=Number(b.dataset.id);
       b.innerHTML='<span class="mini">'+icon(id)+'</span><b>'+b.textContent+'</b>';
       if(id===current)b.setAttribute('aria-current','location');
     }
     showList();
     return;
   }
   for(const [key,[name,,,left,top]] of Object.entries(regions)){
     const ids=all.filter(id=>rows[id].key===key);
     if(!ids.length)continue;
     const group=document.createElement('div');
     group.className='map-spot';
     group.style.setProperty('--left',left+'%');group.style.setProperty('--top',top+'%');
     const first=ids.includes(3)?3:ids.includes(7)?7:ids[0];
     const label=name+' · '+ids.map(id=>rows[id].title).join(', ');
     group.innerHTML=`<svg class="leader" aria-hidden="true"><line x2="${left}%" y2="${top}%"/></svg>
       <span class="find-dot"></span>
       <button aria-label="${label}" title="${label}" data-key="${key}" data-first="${first}">
        <span class="mini"></span>${ids.length>1?'<b>'+ids.length+'</b>':''}
        <span class="pin-name">${name}</span>
       </button>`;
     group.querySelector('button').onclick=()=>{
       if(area===key)selected=ids[(ids.indexOf(selected)+1)%ids.length];
       else if(!ids.includes(selected))selected=first;
       area=key;showList();
     };
     pins.append(group);
   }
   showList();
 }
 $('.clear-area').onclick=()=>{habitat.value=period.value='';applyFilters()};
 $('#park').onclick=()=>changeLayer(false);
 $('#finds').onclick=()=>changeLayer(true);
 period.onchange=habitat.onchange=applyFilters;
 $('.leave-map').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const b=dialog.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
 });
 dialog.addEventListener('close',()=>{here?.focus?.({preventScroll:true})});
 return (id,fossils=false,returnTo=null)=>{
   current=selected=id;
   here=returnTo??document.activeElement;
   habitat.value=period.value='';
   dialog.showModal();
   changeLayer(fossils);
   dialog.scrollTop=0;
   $('.leave-map').focus({preventScroll:true});
 };
}
