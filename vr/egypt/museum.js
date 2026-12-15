import {collection} from './collection.js?v=13'
const $=id=>document.getElementById(id)
const museum=$('treasury'),catalog=$('catalog'),page=$('objectPage')
const photo=$('objectPhoto'),stage=$('zoomStage')
const find=id=>collection.find(o=>o.objectID===id)
const path=(o,small=false)=>'met/'+(small?'s':'')+o.objectID+'.webp'
const bench=[
 [47,12,544234],[25,22,544419],[15,40,543929],[48,63,544168],[86,36,544227],[19,87,544130]
]
let list=collection,at=0,group='All',origin,view=0
// Large, horizontally scrollable photo studies keep the markers in image coordinates.
const explorer=$('explorer'),lane=$('scrollScene'),landscape=$('landscape')
const scenes=[
 ['market',16/9,[[12,35,551052],[28,33,543899],[57,53,545798],[68,64,552233],[32,84,544258]]],
 ['court',16/9,[[7,67,543888],[52,36,543935],[64,34,543874],[93,48,543900],[82,64,551095]]],
 ['workshop',1.5,bench]
]
let currentScene=-1,catalogY=0,scrollX=0,scrollY=0
function markers(container,pins){
 container.replaceChildren()
 for(const [x,y,id] of pins){
  const b=document.createElement('button')
  b.ariaLabel=find(id).title;b.textContent='+'
  b.style.left=x+'%';b.style.top=y+'%'
  b.onclick=()=>select(find(id),b)
  container.append(b)
 }
}
function fitScene(){
 const ratio=scenes[currentScene][1]
 const w=Math.max(lane.clientWidth,ratio*lane.clientHeight)
 landscape.style.width=w+'px'
 landscape.style.height=w/ratio+'px'
 lane.scrollLeft=(w-lane.clientWidth)/2
 lane.scrollTop=(w/ratio-lane.clientHeight)/2
}
function explore(i,restore=false){
 if(!catalog.hidden)catalogY=catalog.scrollTop
 currentScene=i
 $('stringScene').hidden=i!==2
 const [file,,pins]=scenes[i]
 catalog.hidden=true;page.hidden=true;explorer.hidden=false
 $('catalogBack').hidden=false;$('collectionTitle').hidden=true
 $('catalogBack').textContent='‹  Collection'
 $('itemNumber').textContent=''
 const tabs=[...$('sceneTabs').children]
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 $('sceneGuide').textContent=(i===2?'Middle':'Old')+' Kingdom · imagined scene. Swipe to explore. Tap + for a museum photo.'
 landscape.style.backgroundImage='url('+file+'.webp)'
 markers(landscape,pins)
 fitScene()
 if(restore)lane.scrollTo(scrollX,scrollY)
 tabs[i].focus({preventScroll:true})
}
;[...$('sceneTabs').children].forEach((b,i)=>b.onclick=()=>explore(i))
$('expandBench').onclick=()=>explore(2)
function back(){
 if(!page.hidden&&currentScene>=0)explore(currentScene,true)
 else showCatalog()
}
function showCatalog(){
 currentScene=-1;explorer.hidden=true
 page.hidden=true;catalog.hidden=false
 $('catalogBack').hidden=true;$('collectionTitle').hidden=false
 $('itemNumber').textContent=''
 catalog.scrollTop=catalogY
 origin?.focus({preventScroll:true})
}
function display(i){
 at=(i+list.length)%list.length
 const o=list[at]
 if(!catalog.hidden)catalogY=catalog.scrollTop
 if(!explorer.hidden){scrollX=lane.scrollLeft;scrollY=lane.scrollTop}
 explorer.hidden=true
 $('catalogBack').textContent=currentScene>=0?'‹  Scene':'‹  Collection'
 catalog.hidden=true;page.hidden=false
 $('catalogBack').hidden=false;$('collectionTitle').hidden=true
 $('itemNumber').textContent=(at+1)+' / '+list.length
 $('era').textContent=o.period+' · '+o.objectDate
 $('objectTitle').textContent=o.title
 $('medium').textContent=o.medium
 $('credit').textContent='The Metropolitan Museum of Art · '+o.accessionNumber+' · '+o.creditLine+' · Open Access (CC0)'
 $('record').href='https://www.metmuseum.org/art/collection/search/'+o.objectID
 $('clue').hidden=!o.look
 $('clue').textContent=o.look||''
 $('turnPage').hidden=list.length<2
 $('pageText').scrollTop=0
 showView(0)
}
function showView(i){
 const o=list[at],count=1+(o.views||0)
 view=(i+count)%count
 $('otherView').hidden=count===1
 $('otherView').textContent='Photo '+(view+1)+' / '+count+'  ›'
 photo.alt=o.title+' · photograph '+(view+1)
 photo.onerror=()=>{photo.onerror=null;photo.src=path(o,true)}
 photo.src=view?'met/'+o.objectID+'-'+view+'.webp':path(o)
 setZoom(false)
}
$('otherView').onclick=()=>showView(view+1)
function select(o,trigger){
 origin=trigger
 if(!list.includes(o))reset()
 display(list.indexOf(o))
 $('catalogBack').focus()
}
function reset(){
 group='All';$('period').value='';$('searchArt').value=''
 results()
}
function results(){
 const q=$('searchArt').value.trim().toLowerCase()
 list=collection.filter(o=>(group==='All'||o.group===group)&&o.period.includes($('period').value)&&
  [o.title,o.medium,o.period,o.objectDate,o.accessionNumber].join(' ').toLowerCase().includes(q))
 $('tiles').replaceChildren()
 $('resultCount').textContent=list.length+' of '+collection.length
 $('empty').hidden=!!list.length
 for(const button of $('groups').children)button.setAttribute('aria-pressed',button.textContent===group)
 for(const o of list){
  const b=document.createElement('button'),pic=new Image(),time=document.createElement('span'),title=document.createElement('strong')
  pic.alt='';pic.loading='lazy';pic.decoding='async';pic.src=path(o,true)
  title.textContent=o.title
  time.textContent=o.period
  b.append(pic,time,title);b.onclick=()=>select(o,b)
  $('tiles').append(b)
 }
}
export function openMuseum(id,panorama){
 if(!$('groups').childElementCount){
  for(const label of new Set(['All',...collection.map(o=>o.group)])){
   const b=document.createElement('button');b.textContent=label
   b.onclick=()=>{group=label;results()}
   $('groups').append(b)
  }
  markers($('benchImage'),bench)
  results()
 }
 origin=null;currentScene=-1;explorer.hidden=true
 if(!museum.open)museum.showModal()
 if(panorama)explore(2)
 else if(find(id)){reset();display(list.indexOf(find(id)))}
 else showCatalog()

}
$('period').onchange=$('searchArt').oninput=results
$('catalogBack').onclick=back
$('museumExit').onclick=()=>{museum.close();if($('note').open)$('note').close()}
$('earlier').onclick=()=>display(at-1)
$('later').onclick=()=>display(at+1)
museum.oncancel=e=>{if(catalog.hidden){e.preventDefault();back()}}
museum.onkeydown=e=>{
 if(page.hidden)return
 if(e.key==='ArrowRight')display(at+1)
 if(e.key==='ArrowLeft')display(at-1)
}
// Tap to magnify the photograph around the selected point. Pan only the image.
let zoom=false,dx=0,dy=0,drag
function position(){
 const sx=Math.min(stage.clientWidth/photo.naturalWidth,photo.clientHeight/photo.naturalHeight)
 const clamp=(n,m)=>Math.min(Math.max(n,-m),m)
 dx=clamp(dx,Math.max(0,(3*photo.naturalWidth*sx-stage.clientWidth)/2))
 dy=clamp(dy,Math.max(0,(3*photo.naturalHeight*sx-photo.clientHeight)/2))
 photo.style.transform='translate('+dx+'px,'+dy+'px) scale(3)'
}
function setZoom(on,x=0,y=0){
 zoom=on;drag=null;dx=-2*x;dy=-2*y
 if(on&&photo.naturalWidth)position()
 else photo.style.transform=''
 stage.classList.toggle('enlarged',on)
 $('zoomButton').textContent=on?'Zoom out':'Zoom in'
}
$('zoomButton').onclick=()=>setZoom(!zoom)
stage.onpointerdown=e=>{
 if(e.target.closest('button')||!e.isPrimary||!photo.naturalWidth)return
 drag=[e.clientX,e.clientY,dx,dy];stage.setPointerCapture(e.pointerId)
}
stage.onpointermove=e=>{
 if(!drag||!zoom||!e.isPrimary)return
 dx=drag[2]+e.clientX-drag[0];dy=drag[3]+e.clientY-drag[1];position()
}
stage.onpointerup=e=>{
 if(!drag||!e.isPrimary)return
 if(!zoom&&Math.abs(e.clientX-drag[0])>55&&Math.abs(e.clientY-drag[1])<45&&list[at].views){
  showView(view+(e.clientX<drag[0]?1:-1))
  return
 }
 if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7){
  const r=stage.getBoundingClientRect()
  setZoom(!zoom,e.clientX-r.left-r.width/2,e.clientY-r.top-photo.clientHeight/2)
 }
 drag=null
}
stage.onpointercancel=()=>drag=null
window.addEventListener('resize',()=>{if(zoom)setZoom(false);if(!explorer.hidden&&museum.open)fitScene()})
