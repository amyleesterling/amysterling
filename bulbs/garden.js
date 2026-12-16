const $=id=>document.getElementById(id), modal=$('modal'), page=$('page'), content=$('content');
let current=0, mode='';
const arrow='<svg class="arrow" viewBox="0 0 80 40" fill="none" stroke="#56866b" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 27 Q35 2 72 20 M59 5L73 20 54 29"/></svg>';
const sun='<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="8" fill="#ffbf29"/><path d="M16 2v2m0 24v2M2 16h2m24 0h2M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2" stroke="#e59c13" stroke-width="3" stroke-linecap="round"/></svg>';
const ruler='<svg viewBox="0 0 23 50"><rect x="1" y="1" width="21" height="48" rx="3" fill="#ffcf4a" stroke="#875f14" stroke-width="1.6"/><path d="M1 7h11M1 13h6M1 19h11M1 25h6M1 31h11M1 37h6M1 43h11" stroke="#725114" stroke-width="2"/></svg>';
const child='<svg class="kid" viewBox="0 0 100 300"><path d="M36 160L32 280M64 160L70 280" stroke="#3a609d" stroke-width="25" stroke-linecap="round"/><path d="M32 290H17M70 290H85" stroke="#173c43" stroke-width="19" stroke-linecap="round"/><path d="M26 84L10 157M74 84L90 157" stroke="#aa6140" stroke-width="15" stroke-linecap="round"/><path d="M19 167L22 119L6 113L18 80Q48 57 82 80L94 113L78 119L81 167Z" fill="#0b847c"/><path d="M50 55V76" stroke="#aa6140" stroke-width="20" stroke-linecap="round"/><circle cx="50" cy="37" r="31" fill="#ba744d"/><path d="M18 43Q0 2 35 5Q78 -13 85 19L81 48Q76 11 36 26L23 21Z" fill="#452d2a"/><path d="M37 39v2m26-2v2M43 52q7 6 14 0" stroke="#36231d" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
const tiles=names=>plants.map(p=>'<button data-go="'+p.i+'" title="'+p.name+'"><img alt="'+(names?'':p.name)+'" src="'+p.image+'">'+(names?p.name:'')+'</button>').join('');
$('thumbs').innerHTML=tiles(false);
const specimen=(p,n)=>n===0?underground(p.kind,p.id):n===1?sprout(p.kind):'<img src="'+p.image+'" alt="'+p.alt+'">';
const labels=p=>[p.start,p.kind==='amaryllis'?'Flower bud':'Young plant','In bloom'];
function gallery(keepHash=false){
 if(modal.open)modal.close();
 document.body.classList.add('overview');
 page.innerHTML='<div class="gallery" aria-label="All 11 flowers">'+tiles(true)+'</div>';
 if(location.hash&&keepHash!==true)history.replaceState(null,'',location.pathname+location.search);
 window.scrollTo(0,0);
}
function show(i){
 const fromGarden=document.body.classList.contains('overview');
 document.body.classList.remove('overview');
 if(modal.open)modal.close();
 current=(i+plants.length)%plants.length;
 const p=plants[current];
 page.innerHTML='<div class="heading"><div><h1>'+p.name+'</h1><div class="season">'+sun+p.season+'</div></div><button class="height" data-chart>'+ruler+'<span><strong>'+p.height+' tall</strong>'+p.comparison+'</span></button></div>'+
 '<div class="stages">'+labels(p).map((label,j)=>'<button class="stage" data-zoom="'+j+'" aria-label="Enlarge '+label+' for '+p.name+'"><span class="art">'+specimen(p,j)+'</span><span class="caption"><b>'+(j+1)+'</b>'+label+'</span>'+(j<2?arrow:'')+'</button>').join('')+'</div>'+
 '<div class="question"><b>?</b><span>'+p.question+'</span></div>';
 $('count').textContent=(current+1)+' of '+plants.length;
 Array.from($('thumbs').children).forEach((el,n)=>el.setAttribute('aria-current',n===current));
 if(fromGarden&&!location.hash)history.pushState(null,'','#'+p.id);else history.replaceState(null,'','#'+p.id);
}
function overlay(title,html,type){
 $('dialogtitle').textContent=title;content.innerHTML=html;mode=type;
 if(!modal.open)modal.showModal();modal.scrollTop=0;if(type==="chart")fitChart();
}
function zoom(n){
 const p=plants[current],lbl=labels(p)[n];
 const info=n===2?'<a target="_blank" rel="noopener" href="https://www.dutchbulbs.com/products/'+p.slug+'">Photo and plant details from K. van Bourgondien</a>':n===1?'Young plants can look alike. Look closely at the shape of the leaves.':p.start==='Corm'?'A corm stores food in a thick, solid stem underground.':p.start==='Bulb'?'A bulb stores food in layers, like an onion.':'These roots have no soil around them. That’s why we call them bare roots.';
 overlay(p.name+' · '+lbl,'<div class="zoom">'+specimen(p,n)+'</div><div class="note">'+info+'</div>','zoom'+n);
}
function chart(short=false){
 let top=short?32:90;
 const lineup=[...plants].filter(p=>p.max<=top).sort((a,b)=>a.max-b.max);
 if(!short)lineup.splice(lineup.length-1,0,{short:'Child',max:48,id:'child'});
 const ticks=short?[6,12,18,24,30]:[12,24,36,48,60,72,84];
 const html='<div class="plot">'+ticks.map(h=>'<div class="tick" style="bottom:'+100*h/top+'%"><span>'+(short?h+'″':h/12+' ft')+'</span></div>').join('')+
 lineup.map(p=>{
 let tag=p.id==='child'?'div':'button';
 return '<'+tag+' class="specimen" '+(tag==='button'?'data-go="'+p.i+'" aria-label="'+p.name+', '+p.height+'"':'')+' style="--h:'+100*p.max/top+'%">'+(tag==='button'?flower(p.id):child)+'<small>'+p.max+'″</small><label>'+p.short+'</label></'+tag+'>';
 }).join('')+'</div>';
 overlay('How tall can they grow?',html+'<button id="switch" class="switch">'+(short?'Show everyone':'Zoom in on shorter plants')+'</button><div class="note">A school ruler is 12 inches long. '+(short?'':'The child is 4 feet tall. ')+'We used the tallest size listed for each plant. Real heights vary.</div>','chart');
 $('switch').onclick=()=>chart(!short);
}
// Only contact the video host when the viewer opens a film.
const films = [
 {id:'W2Yrj7LNTtY', name:'In water', by:'Seemingly Forever Timelapse', prompt:'Look through the glass. Which way do the roots grow?'},
 {id:'X0DxUEcKdGo', name:'In soil', by:'eLapse', prompt:'Can you spot the first green shoot? Watch 135 days go by!'},
 {name:'Animation'}
];
function playFilm(i,autoplay=true){
 const f=films[i];
 content.querySelectorAll('[data-film]').forEach((button,index)=>button.setAttribute('aria-pressed',index===i));
 const oldMovie=$('screen').querySelector('video');
 if(oldMovie)oldMovie.pause();
 if(!f.id){
  $('screen').innerHTML='<video controls muted playsinline aria-label="Illustration of a tulip growing from bulb to flower"><source src="Tulip.mp4" type="video/mp4"><source src="Tulip.webm" type="video/webm"></video>';
  $('observation').textContent='What is growing under the ground?';
  $('source').textContent='Illustrated tulip · 19 seconds';
  $('direct').href='Tulip.mp4';
  $('direct').textContent='Open video ↗';
  if(autoplay)$('screen').firstElementChild.play().catch(()=>{});
  return;
 }
 $('direct').textContent='Open on YouTube ↗';
 const frame=document.createElement('iframe');
 frame.title='Tulip time-lapse · '+f.name+' · '+f.by;
 frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
 frame.allowFullscreen=true;
 frame.referrerPolicy='strict-origin-when-cross-origin';
 frame.src='https://www.youtube-nocookie.com/embed/'+f.id+'?playsinline=1&rel=0&mute=1&autoplay='+(autoplay?'1':'0');
 $('screen').replaceChildren(frame);
 $('observation').textContent=f.prompt;
 $('source').textContent='Video by '+f.by;
 $('direct').href='https://www.youtube.com/watch?v='+f.id;
}
function watch(autoplay=true,first=0){
 modal.dataset.filmHash=location.hash;
 modal.classList.add('cinema');
 overlay('From bulb to bloom',
  '<div class="films">'+films.map((f,i)=>'<button data-film="'+i+'">'+f.name+'</button>').join('')+'</div>'+
  '<div id="screen"></div><p id="observation" aria-live="polite"></p>'+
  '<div class="filmcredit"><span id="source"></span><a id="direct" target="_blank" rel="noopener">Open on YouTube ↗</a></div>', 'film');
 content.querySelectorAll('[data-film]').forEach((btn,i)=>btn.onclick=()=>playFilm(i));
 playFilm(first,autoplay);
}
$('watch').onclick=()=>watch();
modal.addEventListener('close',()=>{
 if(modal.open)return;
 modal.classList.remove('cinema');
 if(mode==='film'){
  content.replaceChildren();
  if(modal.dataset.filmHash===location.hash&&['#watch','#animation'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search);
 }
 mode='';
});
$('grid').onclick=gallery;
$('compare').onclick=()=>chart();
$('next').onclick=()=>show(current+1);
$('prev').onclick=()=>show(current-1);
$('home').onclick=gallery;
$('close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left||e.target===modal&&e.clientX>modal.getBoundingClientRect().right)modal.close()};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 if(btn.hasAttribute('data-go'))show(+btn.dataset.go);
 if(btn.hasAttribute('data-zoom'))zoom(+btn.dataset.zoom);
 if(btn.hasAttribute('data-chart'))chart();
});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 if(modal.open){
 if(mode.startsWith('zoom')&&['ArrowLeft','ArrowRight'].includes(e.key))zoom((Number(mode.slice(-1))+(e.key==='ArrowLeft'?2:1))%3);
 return;
 }
 if(e.key==='Escape')gallery();
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show((document.body.classList.contains('overview')?(e.key==='ArrowRight'?-1:0):current)+(e.key==='ArrowRight'?1:-1))}
 if(e.key==='Home')show(0);if(e.key==='End')show(10);
 if(e.key.toLowerCase()==='c')chart();
});
let start;
document.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
document.addEventListener('touchend',e=>{
 if(!start||modal.open||document.body.classList.contains('overview'))return;
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.35)show(current+(dx<0?1:-1));
 start=null;
},{passive:true});
function route(){
 if(location.hash==='#animation'){gallery(true);watch(true,2);return;}
 if(location.hash==='#watch'){gallery(true);watch(false);return;}
 const index=plants.findIndex(p=>p.id===location.hash.slice(1));
 if(index<0)gallery();else show(index);
}
window.addEventListener('hashchange',route);
route();
function fitChart(){
 document.querySelectorAll('.specimen svg').forEach(art=>{
  const room=art.parentElement.clientWidth, w=art.getBoundingClientRect().height*art.viewBox.baseVal.width/art.viewBox.baseVal.height;
  art.style.transform='scaleX('+Math.min(1,room*1.07/w)+')';
 });
}
window.addEventListener('resize',()=>{if(modal.open&&mode==='chart')fitChart()});
