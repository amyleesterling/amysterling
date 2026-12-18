import {cast} from './cast.js?v=4';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const id=n=>String(n).padStart(2,'0');
const glyphs=['#ffdcb9','#efceec','#e4d3f9','#a6e2e1','#f9cbcb','#ffddc5','#cbcff4'];
const byKey=Object.fromEntries(cast.map(p=>[p.key,p]));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let current,viewer,pending,notes=false,expanded=false,timer;
const page=$('#spread'),art=$('#art'),photo=$('#photo'),canvas=$('#canvas');
function status(row){return row.live?'In the game':row.model?'Animated':'Sculpt'}
function setLink(el,p){
 el.href='#'+p.key;
 el.querySelector('img').src='art/'+p.key+'.webp';
 el.querySelector('span').textContent=p.name;
 el.title=p.name;
}
for(const [x,y,z] of [[9,16,24],[14,12,11],[78,74,23],[85,30,11],[8,71,12],[87,24,21],[20,79,18],[80,80,11]]){
 $('.glimmer').insertAdjacentHTML('beforeend','<svg style="left:'+x+'%;top:'+y+'%;width:'+z+'px;height:'+z+'px"><use href="#star"/></svg>');
}
for(const place of new Set(cast.map(r=>r.region)))$('#world').add(new Option(place,place));
if(cast.every(row=>row.model))$('#status [value=study]').remove();
function toTop(){
 window.scrollTo({top:0,behavior:'instant'});
}
for(const p of cast){
 $('.dots').appendChild(document.createElement('i'));
 const a=document.createElement('a');a.className='tile';a.href='#'+p.key;
 a.style.setProperty('--tint',glyphs[(p.n-1)%glyphs.length]);
 a.innerHTML='<span class="thumb"><img alt="" loading="lazy" width="192" height="192" src="art/'+p.key+'.webp"><span class="tag '+(p.live?'live':'')+'">'+status(p)+'</span></span><strong>'+p.name+'</strong><small>'+p.kind+'</small>';
 a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;toTop();if(p===current&&p.model&&canvas.hidden)choose("model");$('#name').focus({preventScroll:true})});
 $('#tiles').appendChild(a);
}
function filter(){
 let shown=0;
 const q=$('#find').value.trim().toLowerCase(),place=$('#world').value,s=$('#status').value;
 [...$('#tiles').children].forEach((a,i)=>{
  const p=cast[i],yes=(!place||p.region===place)&&(!s||(s==='game'?p.live:s==='stage'?p.model:!p.model))&&[p.species,p.kind,p.where,p.region,p.name].join(' ').toLowerCase().includes(q);
  a.hidden=!yes;if(yes)shown++;
 });
 $('#empty').hidden=!!shown;
}
for(const element of all('.filters select,.filters input'))element.oninput=filter;
$('#clear').onclick=()=>{for(const el of all('.filters select,.filters input'))el.value='';filter();$('#find').focus()};
function explain(){
 const p=current;$('#story').setAttribute('aria-pressed',String(!notes));$('#rig').setAttribute('aria-pressed',String(notes));
 $('#story').textContent=p.live&&p.key==='moonowlet'?'How to play':'Play idea';
 $('#first').textContent=notes?p.prepare:p.play;
 $('#second').textContent=notes?(p.cues?.[$('#clips').value]||p.action):p.delight;
 if(notes){
  const title=document.createElement('b');title.textContent=p.model?'Watch for this. ':'Movement test. ';$('#second').prepend(title);
 }
 $('#state').textContent=notes&&p.model?p.bones+' bones · '+p.actions.length+' actions':status(p);
 $('#state').classList.toggle('live',p.live);
}
$('#clips').addEventListener('change',explain);
$('#story').onclick=()=>{notes=false;explain()};$('#rig').onclick=()=>{notes=true;explain()};
function notice(t=''){$('#msg').textContent=t;$('#msg').hidden=!t}
function imageView(p,v){
 photo.src='art/'+p.key+'-'+v+'.jpg';photo.hidden=false;
 photo.alt=p.name+' · '+({front:'front view',left:'side view',under:'belly repair',pose:'reference pose'})[v];
 $('#chick').hidden=!(p.key==='locket'&&v==='pose');art.classList.toggle('pair',!$('#chick').hidden);
}
async function choose(v){
 pending?.abort();pending=new AbortController();
 const {signal}=pending,p=current;
 delete document.body.dataset.model;
 viewer?.suspend();
 art.dataset.kind=v;art.classList.toggle('night',['moonowlet','aster','tindra','calypso','bento','atlas','cadence'].includes(p.key));
 for(const b of all('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===v));
 canvas.hidden=$('.tools').hidden=$('#motion').hidden=true;
 notice();imageView(p,v==='model'?'front':v);$('#studio').dataset.viewing=v;
 if(v!=='model')return;
 notice('Opening the 3D view…');
 try{
  const module=await import('./studio.js?v=2');if(signal.aborted)return;
  viewer??=module.studio(canvas);
  await viewer.load(p,signal);
  if(signal.aborted)return;
  canvas.hidden=$('.tools').hidden=$('#motion').hidden=false;
  viewer.show();photo.hidden=true;
  notice();document.body.dataset.model=p.key;explain();
 }catch(err){
  if(signal.aborted)return;
  console.warn('3D view',err);
  await choose('front');notice('3D unavailable. The illustrated views still work.');
 }
}
for(const b of all('[data-view]'))b.onclick=()=>choose(b.dataset.view);
function show(p){
 if(p===current){if(p.model&&canvas.hidden)choose("model");return}
 pending?.abort();viewer?.free();current=p;
 document.body.dataset.page=p.key;
 $('#name').textContent=p.name;document.title=p.name+' · Rose’s Pose Book';
 $('#species').textContent=p.kind;
 $('#region').textContent=p.region+'  /  '+p.where;
 $('#visit').href=p.url;$('#visit span').textContent=p.live?(p.key==='moonowlet'?'Meet the owlet':'Meet '+p.name):'Visit the setting';
 $('#visit').title=p.where+' · '+p.region;
 $('#number').textContent=id(p.n)+'  /  '+cast.length;
 setLink($('#prev'),cast[(p.n+cast.length-2)%cast.length]);setLink($('#next'),cast[p.n%cast.length]);
 for(const el of all('[aria-current]'))el.removeAttribute('aria-current');
 $('#tiles').children[p.n-1].setAttribute('aria-current','page');
 [...$('.dots').children].forEach((dot,i)=>dot.classList.toggle('current',p.n===i+1));
 $('[data-view=model]').hidden=!p.model;
 $('[data-view=under]').hidden=p.key!=='meringue';
 $('[data-view=pose]').title=['moonowlet','minuet'].includes(p.key)?'Original reference pose':'Suggested rigging pose';
 explain();choose(p.model?'model':'front');
 if(!reduced)$('article').animate([{opacity:.4,transform:'translateX(5px)'},{opacity:1,transform:'none'}],{duration:225});
}
function navigate(){
 const key=location.hash.slice(1);
 if(expanded)expand(false);
 if(!current||Object.hasOwn(byKey,key))show(Object.hasOwn(byKey,key)?byKey[key]:byKey.moonowlet);
 if(key==='cast')$('#cast').scrollIntoView();
 else if(key==='spread'||Object.hasOwn(byKey,key))toTop();
}
for(const el of all('.browse'))el.addEventListener('click',()=>{if(location.hash==='#cast')$('#cast').scrollIntoView()});
$('#copy').onclick=async()=>{
 const link=location.href.split('#')[0]+'#'+current.key;
 try{
  await navigator.clipboard.writeText(link);clearTimeout(timer);
  $('#copied').hidden=false;timer=setTimeout(()=>$('#copied').hidden=true,2000);
 }catch{window.prompt('Copy this link',link)}
};
function expand(yes){
 expanded=yes;document.body.classList.toggle('large',yes);
 for(const q of ['header','article','#page','#cast','footer'])$(q).inert=yes;
 const b=$('#expand');b.title=yes?'Close expanded view':'Expand view';
 b.setAttribute('aria-label',b.title);b.querySelector('use').setAttribute('href',yes?'#close':'#expand-icon');
 b.focus({preventScroll:true});
}
$('#expand').onclick=()=>expand(!expanded);
window.addEventListener('hashchange',navigate);
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&expanded){expand(false);return}
 if(expanded||e.metaKey||e.altKey||e.ctrlKey||e.target.matches('input,select,canvas'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();location.hash=$(e.key==='ArrowLeft'?'#prev':'#next').hash;
 }
});
$('#name').tabIndex=-1;
navigate();
