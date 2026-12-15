import {show,move,enterVR,inVR} from './world.js?v=3';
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
[2,'The Great Sphinx','Explore the plateau. Select a + to look closer.','Enter the pyramid','sphinx',[
[70,27,'A face in the rock','The Sphinx was carved from the limestone here at Giza. This reconstruction gives it back its nose. Its lion body stretches about 73 metres.'],
[51,39,'Bright white stone','The pyramids once had a smooth outer skin of fine limestone. Imagine how brightly they would have shone in the sun.'],
[90,76,'A potter’s work','A clay jar could keep water cool as moisture evaporated through its walls. Look for more jars in the palace.']]],
[3,'An audience with Menkaure','The king’s scribe is recording a delivery. Can you find him?','Visit the Nile','court',[
[51,40,'King Menkaure','The headcloth is called a nemes. A statue of Menkaure and a royal woman inspired this imagined audience.'],
[64,32,'A royal woman','A close-fitting dress and a long wig appear on the paired statue from Giza. The woman’s identity is uncertain.'],
[87,53,'The scribe','A scribe could use a reed brush, black ink and red ink to record deliveries. The grain came by boat along the Nile.'],
[21,63,'A stone vessel','Artisans shaped fine vessels from translucent calcite. Look for the pale jars on the tables.']]],
[3,'The royal court','Walk between the pillars to the throne. Tap the royal treasures along the way.','Meet the king'],
[4,'On the Nile','Find the crocodile before heading up to the plateau.','Visit the Sphinx','nile',[
[58,55,'Nile crocodile','Look for the eyes and nostrils high on its head. It can see and breathe while most of its body stays underwater.'],
[22,43,'A boatload of grain','The Nile had a branch much closer to Giza. At high water boats could carry supplies to the pyramid builders.'],
[87,42,'Papyrus','Papyrus grows at the edge of the water. Crossed layers of its inner stem could be pressed into sheets for writing.']]],
[5,'The village market','Hold ↑ to walk past the stalls. Follow the golden sun to the palace gate.','Enter the palace'],
[5,'Bread for the journey','Take a warm loaf from the baker to teleport home.','Take bread & return','market',[
[67,62,'bread'],[32,51,'Linen','Flax stems became thread, then cloth. Sunlight helped whiten the linen.'],[55,57,'Painted pottery','Storage jars protected grain from dirt. A clay seal could show if someone had opened a jar.']]],
[0,'Back at the Maker Station','Welcome back, Sophie! The loaf made it through time with you.','Play again']]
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
$('sound').onclick=()=>{
 sound=!sound;audioIcon()
 if(!audio){audio=new AudioContext();let b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),v=b.getChannelData(0);for(let i=1;i<v.length;i++)v[i]=v[i-1]*.982+(Math.random()-.5)*.09
 let src=audio.createBufferSource();src.loop=true;src.buffer=b;ambience=audio.createGain();src.connect(ambience).connect(audio.destination);src.start()}
 ambience.gain.value=sound?.22:0;chime()
}
audioIcon()
function note(title,desc,tag='Field notes'){
 $('subject').textContent=title;$('detail').textContent=desc;$('tag').textContent=tag;$('note').showModal()
}
$('close').onclick=()=>$('note').close()
$('note').onclick=e=>{if(e.target===$('note'))$('note').close()}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():body.requestFullscreen()
$('vr').onclick=async()=>{try{await enterVR();go(index===0?1:index)}catch(e){note('Headset mode','Open this link in a WebXR browser on a compatible headset, such as Meta Quest Browser. On this device, choose Begin journey to explore with touch or a mouse.','Enter VR')}}
$('route').innerHTML=tabs.map(({stop:[title,short,go,path]})=>'<button title="'+title+'">'+icon(path,32,32)+'<span>'+(innerWidth<730?short:title)+'</span></button>').join('<i></i>')
const nav=[...$('route').querySelectorAll('button')]
nav.forEach((b,i)=>b.onclick=()=>go(tabs[i].stop[2]))
nav[0].classList.add('active')
function next(){go(index===10?1:trip[trip.indexOf(index)+1])}
$('brand').onclick=()=>go(index===0?1:0)
$('back').onclick=()=>go(trip[trip.indexOf(index)-1]);$('advance').onclick=$('begin').onclick=next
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
 index=n;body.classList.toggle('home',n===0);body.classList.toggle('walk',!img)
 nav.forEach((b,i)=>b.classList.toggle('active',area===tabs[i].id))
 $('kicker').textContent=n===10?'Journey complete':n===1?'Present day':'Giza  ·  2500 BCE'
 $('name').textContent=title;$('tip').textContent=tip+(img&&innerWidth<innerHeight?' Swipe to look around.':'')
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
window.addEventListener('keydown',e=>{if($('note').open||inVR())return;if(e.key==='Escape')go(0);if(e.key==='Enter'&&e.target===body)next()})
for(const img of ['court','market','nile']){const a=new Image();a.src=img+'.webp'}
