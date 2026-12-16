import {songs} from '../music.js?v=14'

// Keep one audio element alive while advancing the playlist on mobile.
const tracks=[
 ['lotus',209,'The Nile','nile','../nile.webp','39%'],
 ['market',102,'Village market','market','../workshop.webp','62%'],
 ['palace',120,'Royal palace','palace','../court.webp','52%'],
 ['garden',150,'Water garden','palace&view=garden','garden.jpg','50%'],
 ['sphinx',116,'The Great Sphinx','sphinx&view=face','../sphinx.webp','70%'],
 ['pyramid',129,'Grand Gallery','pyramid&view=gallery','gallery.jpg','50%'],
 ['bakery',112,'The baker','baker&view=bake','../market.webp','48%']
].map(([key,seconds,place,stop,art,x])=>({key,seconds,place,stop,art,x,title:songs[key],url:'../estate/'+key+'.mp3'}))
const $=id=>document.getElementById(id)
const player=$('recording'),scrub=$('scrub')
const fmt=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
const indexFromHash=()=>Math.max(0,tracks.findIndex(t=>t.key===location.hash.slice(1)))
let index=indexFromHash(),pendingSeek=null,sourceId=0
const buttons=tracks.map(({title,place,seconds},n)=>{
 const row=document.createElement('li'),b=document.createElement('button')
 b.innerHTML='<span class="num" aria-hidden="true"></span><span><strong></strong><small></small></span><time></time>'
 b.querySelector('strong').textContent=title
 b.querySelector('small').textContent=place
 b.querySelector('time').textContent=fmt(seconds)
 b.onclick=()=>n===index?toggle():select(n,true)
 row.append(b);$('queue').append(row)
 return b
})
function sync(){
 const paused=player.paused
 $('play').querySelector('use').setAttribute('href',paused?'#triangle':'#bars')
 $('play').ariaLabel=paused?'Play':'Pause'
 buttons.forEach((b,n)=>{
  const active=n===index,playing=active&&!paused
  if(active)b.setAttribute('aria-current','true')
  else b.removeAttribute('aria-current')
  b.ariaLabel=(playing?'Pause ':'Play ')+tracks[n].title
  b.firstChild.innerHTML=active?'<svg><use href="'+(playing?'#bars':'#triangle')+'"/></svg>':String(n+1).padStart(2,'0')
 })
 if('mediaSession' in navigator)navigator.mediaSession.playbackState=paused?'paused':'playing'
}
function update(){
 const length=Number.isFinite(player.duration)?player.duration:tracks[index].seconds
 const now=pendingSeek??player.currentTime
 scrub.max=length;scrub.value=now
 scrub.style.setProperty('--mark',100*now/length+'%')
 scrub.setAttribute('aria-valuetext',fmt(now)+' of '+fmt(Math.round(length)))
 $('elapsed').textContent=fmt(now)
 $('duration').textContent=fmt(Math.round(length))
}
function say(message){
 $('warning').hidden=!message
 $('warning').textContent=message
}
// WebKit can issue a Range request even on preload="none". Leave the
// audio element unbound until a play or seek gesture.
function attach(){
 const url=$('file').href
 if(player.src!==url)player.src=url
}
async function play(){
 const id=sourceId
 if(!location.hash)history.replaceState(null,'','#'+tracks[index].key)
 say('')
 try{
  attach()
  if(player.error)player.load()
  await player.play()
 }catch(e){
  if(id===sourceId&&e.name!=='AbortError')say('Tap play to retry or choose another track.')
 }
}
function toggle(){player.paused?play():player.pause()}
function select(n,start,share=true){
 index=(n+tracks.length)%tracks.length
 const t=tracks[index]
 if(share)history.replaceState(null,'','#'+t.key)
 const id=++sourceId
 pendingSeek=null
 player.pause()
 if(!start&&player.hasAttribute('src')){
  player.removeAttribute('src')
  player.load()
 }
 $('file').href=t.url
 if(start)attach()
 $('file').download=t.title+'.mp3'
 $('file').title='Save '+t.title
 $('visit').href='../?stop='+t.stop
 $('title').textContent=t.title
 $('place').textContent=t.place
 const art=new Image()
 art.onload=()=>{
  if(sourceId!==id)return
  $('cover').src=t.art;$('cover').style.objectPosition=t.x+' 50%'
 }
 art.src=t.art
 document.title=t.title+' · Ancient Egypt'
 if('mediaSession' in navigator&&'MediaMetadata' in window){
  navigator.mediaSession.metadata=new MediaMetadata({
   title:t.title,artist:'Sophie’s Time Machine',album:'Ancient Egypt',
   artwork:[{src:new URL(t.art,location.href).href}]
  })
 }
 say('');update();sync()
 if(start)play()
}
function seek(time){
 attach()
 if(player.readyState>=1)player.currentTime=Math.min(time,player.duration)
 else{
  pendingSeek=time
  if(player.preload==='none')player.preload='metadata'
 }
 update()
}
player.onloadedmetadata=()=>{
 const seekTo=pendingSeek;pendingSeek=null
 if(seekTo!=null)seek(seekTo)
 update()
}
player.ontimeupdate=update
player.onpause=player.onplay=sync
player.onended=()=>{
 if(index+1<tracks.length)select(index+1,true)
 else select(0,false)
}
player.onerror=()=>say('Tap play to retry or choose another track.')
scrub.oninput=()=>seek(scrub.valueAsNumber)
$('prev').onclick=()=>select(index-1,true)
$('next').onclick=()=>select(index+1,true)
$('play').onclick=toggle
$('repeat').onclick=()=>{
 player.loop=!player.loop
 $('repeat').setAttribute('aria-pressed',String(player.loop))
}
window.addEventListener('hashchange',()=>select(indexFromHash(),!player.paused,false))
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();toggle()}
})
if('mediaSession' in navigator){
 const actions={play,pause:()=>player.pause(),nexttrack:$('next').onclick,previoustrack:$('prev').onclick,seekto:e=>seek(e.seekTime)}
 for(const [key,action] of Object.entries(actions)){
  try{navigator.mediaSession.setActionHandler(key,action)}catch{}
 }
}
select(index,false,false)
