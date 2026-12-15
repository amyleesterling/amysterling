import {collect,found,finds,medallion} from './seal.js?v=1'
import {show,move,enterVR,inVR,sphinxView,lookAtStop,twilight,pauseRiver} from './world.js?v=8';
const $=id=>document.getElementById(id), body=document.body
const icon=(path,size=22,view=24)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 '+view+' '+view+'" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
const arrow=icon('M3 12H21M14 5L21 12L14 19')
$('begin').innerHTML='Begin journey'+arrow;$('begin').disabled=false
$('back').innerHTML=icon('M21 12H3M10 5L3 12L10 19')
$('vr').innerHTML=icon('M4 5H20Q22 5 22 8V16Q22 19 19 19H16L13 15Q12 14 11 15L8 19H5Q2 19 2 16V8Q2 5 4 5ZM6 11h2M16 11h2')+'Enter VR'
$('full').innerHTML=icon('M9 4H4V9M15 4H20V9M9 20H4V15M15 20H20V15')
$('forward').innerHTML=icon('M5 15L12 8L19 15')
$('reverse').innerHTML=icon('M5 9L12 16L19 9')
const stops=[
['Maker Station','Station',1,'M16 1V6M16 26V31M1 16H6M26 16H31M16 4A12 12 0 1 1 15.99 4M16 8A8 8 0 1 1 15.99 8M19 12L17 17L13 20L15 15Z'],
['Great Pyramid','Pyramid',2,'M1 26L13 5L25 26ZM13 5L16 26M20 17L24 11L31 26H25M7 21H15M10 16H14'],
['The Sphinx','Sphinx',4,'M1 26H31M3 26V23Q3 21 7 21H13L11 16L9 19L5 17V10L3 8L6 4H15L19 9L17 14Q27 14 29 21V26M5 11H8M11 16L14 9L5 8M16 17L20 21H25M9 23H18L16 26M6 14H7'],
['Royal Palace','Palace',6,'M2 27H30M4 24H28M6 24V12L4 8H28L26 12V24M4 12H28M10 12V24M14 12V24M18 12V24M22 12V24M2 5H30'],
['The Nile','Nile',7,'M2 20H30L25 25H7ZM16 20V2L5 17H16M19 5L26 17H19ZM2 29Q5 26 9 29Q12 31 16 29Q20 26 24 29Q27 31 30 29'],
['Village Market','Market',8,'M3 13L6 5H26L29 13Q26 19 22 13Q19 19 16 13Q13 19 10 13Q6 19 3 13ZM5 16V27H27V16M6 21H26M12 5L10 13M20 5L22 13M16 5V13']]
const scenes=[
[0,'','','','sphinx'],
[0,'Maker Station','Tap the dial to land in Giza’s market. The king is waiting at the palace.','To the market'],
[1,'The Grand Gallery','Hold the arrows to walk. Look up at the seven stone steps.','King’s Chamber'],
[1,'King’s Chamber','Khufu’s walls were plain. Tap the coffer, or turn right for a display of possible burial gifts.','Back to the market'],
[2,'The Great Sphinx','Tap Face for a close look. Explore the temple and the path between the paws.','Enter the pyramid'],
[3,'An audience with Menkaure','Tap the king, his collar or his royal headcloth.','Visit the Nile'],
[3,'The royal court','Walk to the throne or visit the scribe’s table.','Meet the king'],
[4,'On the Nile','Tap a crocodile, a boat and a plant to earn a souvenir.','Visit the Sphinx'],
[5,'The village market','Hold ↑ to walk past the stalls. Follow the golden sun to the palace gate.','Enter the palace'],
[5,'Bread for the journey','Take a warm loaf from the baker to teleport home.','Take bread & return','market',[
[67,62,'bread'],[32,51,'Linen','Flax stems became thread, then cloth. Sunlight helped whiten the linen.'],[55,57,'Painted pottery','Storage jars protected grain from dirt. A clay seal could show if someone had opened a jar.']]],
[0,'Back at the Maker Station','Welcome back, Sophie! The loaf made it through time with you.','Play again'],
[3,'A court portrait','Can you find the scribe recording a delivery?','Return to the king','court',[
[51,40,'King Menkaure','The headcloth is called a nemes. A statue of Menkaure and a royal woman inspired this imagined audience.'],
[64,32,'A royal woman','A close-fitting dress and a long wig appear on the paired statue from Giza. The woman’s identity is uncertain.'],
[87,53,'The scribe','A scribe could use a reed brush, black ink and red ink to record deliveries. The grain came by boat along the Nile.'],
[21,63,'A stone vessel','Artisans shaped fine vessels from translucent calcite. Look for the pale jars on the tables.']]]]
// Stable scene IDs, shared by browser and headset. The market opens and closes the trip.
const trip=[0,1,8,6,5,7,4,2,3,9,10]
const tabs=[0,5,3,4,2,1].map(id=>({id,stop:stops[id]}))
let index=0,busy=false,sound=false,audio,ambience
function audioIcon(){
 $('sound').innerHTML=icon('M3 9H7L12 5V19L7 15H3Z '+(sound?'M16 8Q20 12 16 16M19 5Q25 12 19 19':'M16 9L22 15M22 9L16 15'))
 $('sound').title=sound?'Mute sound':'Turn sound on'
}
function chime(){
 if(!sound)return
 ;[220,330,440,554,660].forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.087;o.frequency.value=f;o.connect(g).connect(audio.destination);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+2);o.start(t);o.stop(t+2)})
}
// Layer short, filtered splashes and soft bird calls in a looping stereo buffer.
// Created only after the visitor enables sound and visits the river.
let riverGain
function riverSounds(){
 if(!audio)return
 const wet=index===7&&sound
 if(wet&&!riverGain){
  const hz=22050,length=hz*16,buf=audio.createBuffer(2,length,hz)
  const left=buf.getChannelData(0),right=buf.getChannelData(1)
  for(let i=0;i<264;i++){
   const start=Math.floor(Math.random()*length),duration=.09+Math.random()**2*1.04
   const pan=Math.random(),freq=175+Math.random()**2*1360
   let low=0,high=0,phase=0
   for(let j=0;j<duration*hz;j++){
    const k=(start+j)%length,t=j/(duration*hz)
    low=low*.67+(Math.random()-.5)*.33
    high=high*.93+.07*low
    phase+=2*Math.PI*freq*(1+.67*t)/hz
    const wave=Math.sin(Math.PI*t)**2*(low-high+.034*Math.sin(phase)*Math.exp(-t*5))
    left[k]+=(1-pan)*wave;right[k]+=pan*wave
   }
  }
  for(const start of [1.62,1.87,2.11,7.72,8.14,12.3,12.55]){
   let phase=0
   for(let j=0;j<.213*hz;j++){
    const t=j/(.213*hz),k=Math.floor(start*hz)+j
    phase+=2*Math.PI*(1404+500*Math.sin(t*4.6)+220*Math.cos(18*start))/hz
    const value=.062*Math.sin(phase)*Math.sin(Math.PI*t)**3
    left[k]+=value;right[k]+=value*.64
   }
  }
  const src=audio.createBufferSource();src.loop=true;src.buffer=buf
  riverGain=audio.createGain();riverGain.gain.value=0
  src.connect(riverGain).connect(audio.destination);src.start()
 }
 if(riverGain)riverGain.gain.setTargetAtTime(wet?.24:0,audio.currentTime,.115)
}
$('sound').onclick=()=>{
 sound=!sound;audioIcon()
 if(!audio){audio=new AudioContext();let b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),v=b.getChannelData(0);for(let i=1;i<v.length;i++)v[i]=v[i-1]*.982+(Math.random()-.5)*.09
 let src=audio.createBufferSource();src.loop=true;src.buffer=b;ambience=audio.createGain();src.connect(ambience).connect(audio.destination);src.start()}
 if(sound)audio.resume()
 ambience.gain.value=sound?.22:0;riverSounds();chime()
}
audioIcon()
const voice=window.speechSynthesis
let reading
function stopReading(){
 if(reading){reading=null;voice.cancel()}
 $('read').textContent='Read aloud'
}
$('read').hidden=!(voice&&window.SpeechSynthesisUtterance)
$('read').onclick=()=>{
 if(reading){stopReading();return}
 const line=new SpeechSynthesisUtterance($('subject').textContent+'. '+$('detail').textContent)
 line.lang='en-US';line.rate=.92
 line.onend=()=>{if(reading===line)stopReading()}
 line.onerror=()=>{if(reading===line){stopReading();$('read').textContent='Voice unavailable'}}
 reading=line;$('read').textContent='Stop reading';voice.speak(line)
}
$('note').onclose=stopReading
function progress(){
 $('kicker').textContent='Nile discoveries  ·  '+found.size+' / 3'
 for(const i of found)$('angles').children[i+1]?.classList.add('found')
 if(found.size===3)$('tip').textContent='You found all three! Look for your gold medal at the Maker Station.'
}
let icons
function note(title,desc,tag='Field notes'){
 const stamps=$('stamps')
 stamps.hidden=true;stamps.replaceChildren()
 if(index===7&&finds.some(f=>f.titles.includes(title))){
  const earned=collect(title)
  if(earned&&sound)chime()
  progress()
  tag=found.size===3?'All 3 discoveries found':'Nile discoveries  ·  '+found.size+' / 3'
  icons??=finds.map((f,i)=>medallion(i).toDataURL())
  finds.forEach((f,i)=>{
   const tile=document.createElement('button'),img=new Image()
   img.alt='';img.src=icons[i]
   if(found.has(i))tile.classList.add('done')
   tile.append(img,f.name)
   tile.ariaLabel=(found.has(i)?'Found. ':'Find the ')+f.name
   tile.onclick=()=>{$('note').close();$('angles').children[i+1].click()}
   stamps.append(tile)
  })
  if(earned&&found.size===3)desc+=' Sophie, your gold medal will be waiting in the time machine!'
  stamps.hidden=false
 }else if(title==='Sophie’s Nile medal'){
  const picture=new Image();picture.src=medallion().toDataURL();picture.alt='A crocodile, blue water lilies and a sailboat on a golden medal'
  const link=document.createElement('a');link.href=picture.src;link.download='Sophies-Nile-medal.png';link.textContent='Save medal'
  stamps.append(picture,link);stamps.hidden=false
 }
 const compare=$('compare'),id=comparisons[title]
 compare.hidden=!id
 if(id){
  const image=new Image();image.src='met/s'+id+'.webp';image.alt=''
  compare.replaceChildren(image,'Compare a museum object ↗')
  compare.onclick=()=>museum(id)
 }
 $('subject').textContent=title;$('detail').textContent=desc;$('tag').textContent=tag;$('note').showModal()
}
$('close').onclick=()=>$('note').close()
$('note').onclick=e=>{if(e.target===$('note'))$('note').close()}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():body.requestFullscreen()
$('vr').onclick=async()=>{try{await enterVR();go(index===0?1:index)}catch(e){note('Headset mode','Open this link in a WebXR browser on a compatible headset, such as Meta Quest Browser. On this device, choose Begin journey to explore with touch or a mouse.','Enter VR')}}
$('route').innerHTML=tabs.map(({stop:[title,short,go,path]})=>'<button title="'+title+'">'+icon(path,32,32)+'<span>'+(innerWidth<730?short:title)+'</span></button>').join('<i></i>')
$('views').querySelectorAll('button:not(#dusk)').forEach((b,i)=>b.onclick=()=>sphinxView(i))
$('dusk').onclick=()=>{
 const on=$('dusk').getAttribute('aria-pressed')!=='true'
 $('dusk').setAttribute('aria-pressed',on)
 twilight(on)
}
function clearView(on){
 body.classList.toggle('clear',on)
 $('clear').title=$('clear').ariaLabel=on?'Show controls':'Hide controls'
 $('clear').innerHTML=icon(on?'M4 8H8V4M16 4V8H20M20 16H16V20M8 20V16H4':'M2 8V5H7 M17 5H22V8 M22 16V19H17 M7 19H2V16 M6 12Q12 4 18 12Q12 20 6 12Z M11 12A1 1 0 1 0 13 12A1 1 0 1 0 11 12')
}
clearView(false)
$('clear').onclick=()=>clearView(!body.classList.contains('clear'))
const nav=[...$('route').querySelectorAll('button')]
nav.forEach((b,i)=>b.onclick=()=>go(tabs[i].stop[2]))
nav[0].classList.add('active')
function next(){if(index===10)found.clear();go(index===11?5:index===10?1:trip[trip.indexOf(index)+1])}
$('brand').onclick=()=>go(index===0?1:0)
$('back').onclick=()=>go(index===11?5:trip[trip.indexOf(index)-1]);$('advance').onclick=$('begin').onclick=next
const shortcuts={
 7:['Bank','Crocodile','Sail','Reeds'],
 8:['Street','Bread','Pottery','Gate'],
 6:['Courtyard','Treasures','Scribe','Throne'],
 5:['King','Collar','Side','Portrait'],
 3:['Coffer','Gifts','Mummies']
}
const hints={
 7:[null,'Tap the crocodile’s eyes or watch how its tail pushes the water.','Drag to look around the deck. Tap the sail or cargo.','Tap a papyrus stalk or a blue water lily.'],
 8:[null,'Tap the loaves to learn how bakers made bread.','Tap the blue vessel to discover its brilliant colour.','Tap the sun gate or walk through to the royal court.'],
 6:[null,'Tap the collar, mirror or ewer to compare them with museum finds.','Tap the scribe or find his two ink wells.'],
 5:[null,'Tap the rows of beads beneath the ceremonial beard.','Drag to look around the hall or tap the king’s headcloth.'],
 3:[null,'Tap the inlaid box. These gifts are our reconstruction.','Tap the linen models or the projected signs above them.']
}
function viewButtons(n){
 const row=$('angles');row.replaceChildren();row.hidden=!shortcuts[n]
 shortcuts[n]?.forEach((label,i)=>{
  const b=document.createElement('button')
  b.textContent=label
  if(i===0)b.setAttribute('aria-current','true')
  b.onclick=()=>{
   if(n===5&&i===3)return go(11)
   if(n===6&&i===3)return go(5)
   body.classList.toggle('closeup',((n===6||n===3)&&i===1)||(n===8&&i===2))
   body.classList.toggle('tracking',n===7&&(i===1||i===2))
   lookAtStop(n,i)
   row.querySelector('[aria-current]')?.removeAttribute('aria-current')
   b.setAttribute('aria-current','true')
   $('tip').textContent=hints[n][i]||scenes[n][2]
   if(n===7&&found.size===3)progress()
  }
  row.append(b)
 })
 body.classList.remove('tracking','closeup')
 if(n===7){
  const toggle=document.createElement('button')
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
  const set=()=>{
   toggle.innerHTML=paused?icon('M7 4L20 12L7 20Z',16):icon('M8 5V19M16 5V19',16)
   toggle.title=toggle.ariaLabel=paused?'Play river animation':'Pause river animation'
   pauseRiver(paused)
  }
  toggle.id='motion';toggle.onclick=()=>{paused=!paused;set()};set();row.append(toggle)
 }
}
const photo=$('picture')
let offset=0,start=null
function fit(){
 if(index===0)return
 const w=Math.max(innerWidth,innerHeight*16/9),h=w*9/16
 offset=Math.max(innerWidth-w,Math.min(0,offset))
 Object.assign(photo.style,{width:w+'px',height:h+'px',left:offset+'px',top:(innerHeight-h)/2+'px'})
}
photo.onpointerdown=e=>{if(index&&!e.target.closest('button')){start=[e.clientX,offset];photo.setPointerCapture(e.pointerId)}}
photo.onpointermove=e=>{if(start){offset=start[1]+e.clientX-start[0];fit()}}
photo.onlostpointercapture=()=>start=null
window.addEventListener('resize',()=>{nav.forEach((b,i)=>b.lastChild.textContent=tabs[i].stop[innerWidth<730?1:0]);fit()})
async function go(n){
 if(busy||n<0||!scenes[n])return
 busy=true;body.classList.add('changing');chime()
 try{
 const [area,title,tip,label,img,pins]=scenes[n]
 let ready=Promise.resolve()
 if(img){const a=new Image();a.src=img+'.webp';ready=a.decode()}
 await Promise.all([ready,new Promise(r=>setTimeout(r,270))])
 clearView(false);$('dusk').setAttribute('aria-pressed','false')
 $('views').hidden=n!==4;viewButtons(n);index=n;body.classList.toggle('home',n===0);body.classList.toggle('walk',!img)
 nav.forEach((b,i)=>b.classList.toggle('active',area===tabs[i].id))
 $('kicker').textContent=n===10?'Journey complete':n===1?'Present day':'Giza  ·  2500 BCE'
 $('name').textContent=title;$('tip').textContent=tip+(img&&innerWidth<innerHeight?' Swipe to look around.':'')
 riverSounds()
 if(n===7)progress()
 if(n===10&&found.size===3)$('tip').textContent='Welcome home, Sophie! Tap the gold medal to save it.'
 $('advance').innerHTML=label+arrow
 photo.replaceChildren();photo.removeAttribute('style')
 if(img){
 photo.style.backgroundImage='url('+img+'.webp)'
 offset=innerWidth/2-Math.max(innerWidth,innerHeight*16/9)*({sphinx:.67,market:.68,nile:.59}[img]||.5)
 fit()
 pins?.forEach(([x,y,h,b])=>{const pin=document.createElement('button');pin.className='pin';pin.title=h;pin.ariaLabel=h;pin.style.left=x+'%';pin.style.top=y+'%';pin.onclick=()=>h==='bread'?next():note(h,b);photo.append(pin)})
 }
 await show(n,scenes[n],next,note)
 }catch(e){console.error(e);note('Unable to load this stop','Check your connection and try again. The 3D rooms need WebGL 2.')}
 finally{body.classList.remove('changing');busy=false}
}
for(const [id,d] of [['forward',1],['reverse',-1]]){
 let b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);move(d)};b.onlostpointercapture=()=>move(0)
}
// Comparisons lead to real objects. Related finds may date to a later dynasty.
const comparisons={
 'King Menkaure':543935,'The royal headcloth':543935,'A royal woman':543899,
 'The royal scribe':543900,'The scribe':543900,'Scribe’s palette':543900,'Papyrus roll':551095,
 'An official':543998,'Basket carrier':577373,'A visitor to Giza':543899,
 'A collar of many colours':544168,'Inlaid bracelets':544130,'Polished mirror':544234,
 'A stone vessel':543888,'Calcite jar':543888,'Blue vessel':543904,'Storage jar':545798,
 'Folded linen':551052,'Linen':551052,'Painted pottery':545798,'Red ware':551006,
 'Wooden headrest':551282,'Bread basket':552233,'Dates':544258,'Gilded cup':551045,
 'Copper ewer':561064,'Copper basin':551977,'Ointment pot':543929,'Polished jar':543939,
 'A square sail':543894,'A boatload of grain':552238,'The lookout':552238,'Papyrus':548547,
 'The face of the Sphinx':543896,'Lion paws':549541,'A stone lion':549541,
 'Khufu’s coffer':552235,'A possible burial gift':544001,'Linen mummy model':543920,
 'Projected signs':577371,'The unfinished temple':543910
}
async function museum(id,panorama=false){
 stopReading()
 try{(await import('./museum.js?v=8')).openMuseum(id,panorama)}
 catch(error){console.error(error);note('Collection unavailable','Please reconnect and try again.')}
}
for(const button of document.querySelectorAll('.museum')){
 button.innerHTML=icon('M2 6L7 2H17L22 6L12 21ZM2 6H22M7 2L8 6L12 21L16 6L17 2M8 6L12 2L16 6',20)+'Artifacts'
 button.title='Explore 94 artifacts'
 button.onclick=()=>museum()
}
const params=new URLSearchParams(location.search)
if(params.get('stop')==='workshop')museum(null,true)
else if(params.get('stop')==='artifacts'||params.has('artifact'))museum(Number(params.get('artifact')))
const landing={chamber:3,sphinx:4,market:8,palace:6,king:5,nile:7}[new URLSearchParams(location.search).get('stop')]
if(Number.isInteger(landing))go(landing).then(()=>{
 if(shortcuts[landing]){
  const view=new URLSearchParams(location.search).get('view')
  const i=shortcuts[landing].findIndex(k=>k.toLowerCase()===view)
  if(i>0)$('angles').children[i].click()
 }
 if(landing===4&&new URLSearchParams(location.search).get('light')==='dusk')$('dusk').click()
})
window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||inVR())return;if(e.key==='Escape')body.classList.contains('clear')?clearView(false):go(0);if(e.key==='Enter'&&e.target===body)next()})
for(const img of ['court','market']){const a=new Image();a.src=img+'.webp'}
