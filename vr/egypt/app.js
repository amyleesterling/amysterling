import {soundStage} from './voices/stage.js?v=25'
import {souvenirs} from './jewels.js?v=14'
import {music,room,duck,soundEffect,songs,chooseMusic,scoreVolume} from './music.js?v=14'
import {collect,found,finds,medallion} from './seal.js?v=14'
import {show,visitSpeaker,walkPyramid,bakeAction,closeRole,summon,acceptPendant,move,visitTreasure,sailCommand,rideControls,exitVR,enterVR,inVR,sphinxView,lookAtStop,twilight,pauseRiver} from './world.js?v=26';
import {charactersOn,setCharacters,reduced} from './motion.js?v=14'
const $=id=>document.getElementById(id), body=document.body
const icon=(path,size=22,view=24)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 '+view+' '+view+'" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
const arrow=icon('M3 12H21M14 5L21 12L14 19')
$('begin').innerHTML='Start journey'+arrow;$('begin').disabled=false
$('back').innerHTML=icon('M21 12H3M10 5L3 12L10 19')+'Back'
$('vr').innerHTML=icon('M4 5H20Q22 5 22 8V16Q22 19 19 19H16L13 15Q12 14 11 15L8 19H5Q2 19 2 16V8Q2 5 4 5ZM6 11h2M16 11h2')+'Enter VR'
$('full').innerHTML=icon('M9 4H4V9M15 4H20V9M9 20H4V15M15 20H20V15')
$('forward').innerHTML=icon('M5 15L12 8L19 15')+'<span>Walk</span>'
$('reverse').innerHTML=icon('M5 9L12 16L19 9')+'<span>Step back</span>'
function motionButtons(){
 const on=charactersOn(),word=on?'Pause':'Play'
 const mark=icon(on?'M8 5V19M16 5V19':'M7 4L20 12L7 20Z',18)
 for(const btn of document.querySelectorAll('.castToggle')){
  btn.innerHTML=mark+word+' character motion'
  btn.onclick=()=>{
   setCharacters(!on)
   btn.closest('dialog')?.close()
  }
 }
 $('playPeople').hidden=on||![4,5,6,7,8,9,12].includes(index)
}
window.addEventListener('egyptmotion',motionButtons)
const landmarks={
 1:['Maker Station','M16 1V6M16 26V31M1 16H6M26 16H31M16 4A12 12 0 1 1 15.99 4M16 8A8 8 0 1 1 15.99 8M19 12L17 17L13 20L15 15Z'],
 2:['Great Pyramid','M1 26L13 5L25 26ZM13 5L16 26M20 17L24 11L31 26H25M7 21H15M10 16H14'],
 4:['The Sphinx','M1 26H31M3 26V23Q3 21 7 21H13L11 16L9 19L5 17V10L3 8L6 4H15L19 9L17 14Q27 14 29 21V26M5 11H8M11 16L14 9L5 8M16 17L20 21H25M9 23H18L16 26M6 14H7'],
 6:['Royal Palace','M2 27H30M4 24H28M6 24V12L4 8H28L26 12V24M4 12H28M10 12V24M14 12V24M18 12V24M22 12V24M2 5H30'],
 7:['The Nile','M2 20H30L25 25H7ZM16 20V2L5 17H16M19 5L26 17H19ZM2 29Q5 26 9 29Q12 31 16 29Q20 26 24 29Q27 31 30 29'],
 8:['Village Market','M3 13L6 5H26L29 13Q26 19 22 13Q19 19 16 13Q13 19 10 13Q6 19 3 13ZM5 16V27H27V16M6 21H26M12 5L10 13M20 5L22 13M16 5V13'],
}
const pictures={
 0:['sphinx'],
 11:['court',[
[51,40,'King Menkaure','The headcloth is called a nemes. A statue of Menkaure and a royal woman inspired this imagined audience.'],
[64,32,'A royal woman','A close-fitting dress and a long wig appear on the paired statue from Giza. The woman’s identity is uncertain.'],
[87,53,'The scribe','A scribe could use a reed brush, black ink and red ink to record deliveries. The grain came by boat along the Nile.'],
[21,63,'A stone vessel','Artisans shaped fine vessels from translucent calcite. Look for the pale jars on the tables.']]]
}
// Stable scene IDs, shared by browser and headset. The market opens and closes the trip.
const trip=[0,1,8,12,6,5,7,4,2,3,9,10]

let index=0,busy=false,sound=false,audio,ambience
motionButtons()
function audioIcon(){
 $('sound').innerHTML=icon('M3 9H7L12 5V19L7 15H3Z '+(sound?'M16 8Q20 12 16 16M19 5Q25 12 19 19':'M16 9L22 15M22 9L16 15'))
 const cue=!sound&&$('hologram').hidden&&$('vendorCalls').checked&&({8:'Hear voices',5:'Hear the king',9:'Hear the baker'})[index]
 $('listen').classList.toggle('voiceCue',!!cue)
 $('listen').innerHTML=$('sound').innerHTML+'<span>'+(cue||(sound?'Mute':'Sound'))+'</span>'
 $('listen').ariaLabel=sound?'Mute music, voices and sounds':cue?cue+'. Turn on sound':'Turn on music, voices and sounds'
 $('listen').setAttribute('aria-pressed',String(sound))
 $('listen').title=$('listen').ariaLabel
 $('sound').append(sound?'Mute':'Sound on')
 $('sound').title=sound?'Mute sound':'Turn sound on'
}
function chime(){
 if(!sound)return
 ;[220,330,440,554,660].forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.087;o.frequency.value=f;o.connect(g).connect(audio.destination);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+2);o.start(t);o.stop(t+2)})
}
// Layer short, filtered splashes and soft bird calls in a looping stereo buffer.
// Created only after the visitor enables sound and visits the river.
let riverGain,inGarden=false,hiddenPage=false
const hearsWorld=()=>sound&&!document.hidden&&!hiddenPage
function riverSounds(){
 if(!audio)return
 const wet=(index===7||index===12||index===6&&inGarden)&&hearsWorld()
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
 if(riverGain)riverGain.gain.setTargetAtTime(wet?(index===6?.143:.24):0,audio.currentTime,.28)
}
function mixWorld(){
 if(!audio)return
 soundStage.output(audio,hearsWorld())
 ambience.gain.setTargetAtTime(hearsWorld()?.03:0,audio.currentTime,.055)
 riverSounds()
}
window.addEventListener('egypt-garden',({detail})=>{inGarden=detail;riverSounds()})
document.addEventListener('visibilitychange',mixWorld)
window.addEventListener('pagehide',()=>{hiddenPage=true;mixWorld()})
window.addEventListener('pageshow',()=>{hiddenPage=false;mixWorld()})
for(const [id,title] of Object.entries(songs))$('musicChoice').add(new Option(title,id))
$('musicChoice').onchange=e=>{
 chooseMusic(e.target.value)
 if(!sound)toggleSound()
}
$('scoreVolume').oninput=e=>scoreVolume(e.target.valueAsNumber/100)
window.addEventListener('egypt-score',({detail})=>{
 const {enabled,title,waiting,error,choice}=detail
 const playing=choice==='auto'?title:'On repeat'
 $('nowPlaying').textContent=enabled?error?'Tap to retry':waiting?'Tuning up…':playing:'Sound is off'
})
$('sound').onclick=toggleSound
$('listen').onclick=()=>{
 if(toggleSound()&&!$('hologram').hidden&&!$('whoPhrase').hidden)hearEgyptian()
}
function toggleSound(){
 sound=!sound;audioIcon()
 if(!audio){audio=new AudioContext();let b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),v=b.getChannelData(0);for(let i=1;i<v.length;i++)v[i]=v[i-1]*.982+(Math.random()-.5)*.09
 let src=audio.createBufferSource();src.loop=true;src.buffer=b;ambience=audio.createGain();src.connect(ambience).connect(audio.destination);src.start()}
 if(sound){audio.resume();soundStage.rearm()}
 music(audio,sound,index);mixWorld()
 if(sound&&index===8&&$('tip').textContent===previewHint)setHint(prompts[index])
 return sound
}
audioIcon()
const voice=window.speechSynthesis
let reading,speaking=false
function stopReading(){
 soundStage.narration(false)
 duck(speaking)
 if(reading){reading=null;voice.cancel()}
 $('whoHear').textContent='Read aloud'
 $('read').textContent='Read aloud'
 $('readPiece').textContent='Listen'
}
$('readPiece').hidden=$('read').hidden=!(voice&&window.SpeechSynthesisUtterance)
$('read').onclick=()=>{
 if(reading){stopReading();return}
 narrate($('subject').textContent+'. '+$('detail').textContent)
}
$('readPiece').onclick=()=>{
 if(reading){stopReading();return}
 narrate($('pieceTitle').textContent+'. '+$('pieceDetail').textContent,$('readPiece'))
}
function narrate(text,control=$('read')){
 stopReading()
 const line=new SpeechSynthesisUtterance(text)
 line.lang='en-US';line.rate=.92
 line.onend=()=>{if(reading===line)stopReading()}
 line.onerror=()=>{
  if(reading!==line)return
  stopReading()
  if($('vault').open||$('note').open)control.textContent='Voice unavailable'
  else setHint('Voice unavailable. '+prompts[index])
 }
 soundStage.narration(true)
 duck(true);reading=line;control.textContent=control.id==='readPiece'?'Stop':'Stop reading';voice.speak(line)
}
$('note').onclose=stopReading
window.addEventListener('egypt-stamp',()=>{if(index===7)progress()})
function progress(){
 $('kicker').textContent='Step '+trip.indexOf(7)+' of '+mapStops.length+'  ·  '+found.size+'/3 found'
 for(const i of found)$('angles').children[i+1]?.classList.add('found')
 if(found.size===3)setHint('You earned a medal! Find it back home.')
}
let icons
function note(title,desc,tag='Field notes'){
 stopReading()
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
$('full').append('Full screen')
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=async()=>{
 $('settings').close()
 if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{})
 else await body.requestFullscreen().catch(()=>{})
}
document.addEventListener('fullscreenchange',()=>{$('full').lastChild.textContent=document.fullscreenElement?'Exit full screen':'Full screen'})
$('vr').onclick=async()=>{try{$('settings').close();await enterVR();go(index===0?1:index,'reset')}catch(e){note('Headset mode','Open this link in a WebXR browser on a compatible headset, such as Meta Quest Browser. On this device, choose Start journey to explore with touch or a mouse.','Enter VR')}}
const mapStops=trip.slice(1)
const trail=[]
const labels=['Start','Maker Station','Pyramid','Chamber','Sphinx','King','Palace','Nile','Market','Baker','Home','Portrait','Boat ride']
const names=['','Maker Station','Great Pyramid','King’s Chamber','Great Sphinx','King Menkaure','Royal palace','The Nile','Village market','The baker','Welcome home!','Royal portrait','Nile voyage']
const prompts=['','Tap the glowing dial or choose Next.','Tap a step or choose Climb the steps.','Tap the granite chest. Explore to find 24 model gifts.','Explore between the paws.','Tap the king or a member of his court.','Tap the floor to walk. Pick up a treasure or turn for the garden.','Explore to find the crocodile!','Tap the ground to walk. Lift a jar or Explore to make a pot.','Tap the bread to go home.','Tap the portal for more VR experiences.','Can you spot the scribe?','Wave in VR or tap a passing boat!']
const symbols={
 12:'M2 18Q16 24 30 18L26 25H6ZM8 19V11H24V19M5 11H27L23 7H9ZM2 29Q6 26 10 29T18 29T26 29',
 5:'M4 24H28L29 8L22 14L16 5L10 14L3 8ZM5 28H27',
 3:'M4 11L8 6H24L28 11V25H4ZM4 12H28M13 12V18H19V12',
 9:'M4 21Q-1 14 8 9Q16 3 26 9Q33 14 28 21Q24 27 4 21ZM8 9L12 15M15 7L18 13M22 8L25 13',
 10:'M2 15L16 3L30 15M6 12V28H26V12M13 28V19H19V28'
}
// Keep the voyage on the same gold button on screen and in the headset.
// Skipping is a separate, opt-in action even when reduced motion is on.
let rideState='off',greetingTimeout
function rideButtons(){
 if(rideState==='docked')return {primary:'Next',sub:'Palace',secondary:'Replay'}
 if(rideState==='walking')return {primary:'Skip walk',sub:'Palace',secondary:'Skip walk'}
 if(rideState==='sailing')return {primary:'Pause',sub:'Nile voyage',secondary:'Skip ride'}
 return {primary:rideState==='waiting'?'Set Sail':'Resume',sub:'to the Royal Dock',secondary:'Skip ride'}
}
function drawRide(message){
 const moored=rideState==='docked',moving=rideState==='sailing'
 const buttons=rideButtons(),{primary,sub,secondary}=buttons
 $('sail').innerHTML=icon(moored?'M3 5V11H9M3 11A9 9 0 1 1 6 19':'M6 5L16 12L6 19ZM19 5V19',17)+secondary
 $('sail').dataset.state=rideState
 $('name').textContent=moored?'Royal landing':rideState==='waiting'?'Market dock':'Nile voyage'
 $('advance').innerHTML='<span>'+primary+'<small>'+sub+'</small></span>'+(moving?icon('M8 5V19M16 5V19'):arrow)
 $('advance').ariaLabel=moored?'Next to Palace':primary+' '+sub
 setHint(message)
 rideControls(buttons,message)
 return buttons
}
function skipOrReplay(){
 if(busy||index!==12)return
 if(rideState==='walking')return go(6)
 if(rideState==='docked')return go(12,'again')
 clearTimeout(greetingTimeout)
 sailCommand('dock')
}
function toggleRide(){
 if(busy||index!==12)return
 clearTimeout(greetingTimeout)
 const moving=rideState==='sailing'
 rideState=moving?'paused':'sailing'
 sailCommand(moving?'pause':'go')
 drawRide(moving?'Paused. Choose Resume or skip to the dock.':'Wave in VR or tap a passing boat!')
}
$('sail').onclick=skipOrReplay
function prepareRide(reason,wasPalace){
 const moored=reason==='back'&&wasPalace
 const waiting=!moored&&reason!=='again'&&params.get('preview')!=='1'
 rideState=moored?'docked':waiting?'waiting':'sailing'
 const buttons=drawRide(moored?'Follow your guides into the palace.':waiting?'Ready? Choose Set Sail to begin your voyage.':prompts[12])
 let last=-1
 return {moored,waiting,buttons,secondary:skipOrReplay,
  enter(){if(index===12&&rideState==='walking')go(6)},
  progress(f){
   const value=Math.floor(f*100)
   if(value===last)return
   last=value
   $('wake').style.transform='scaleX('+f+')'
  },
  pass(i){
   clearTimeout(greetingTimeout)
   if(index!==12||rideState!=='sailing')return
   const text=['Wave or tap the grain boat!','Wave to the crew carrying reeds!','Wave to the shaded boat!','Look right! A Nile crocodile is swimming with us.'][i]||'Watch for the royal landing.'
   setHint(text)
   if(i!==-1)rideControls(null,i===3?text:i===1?'Wave to the boat on your right!':'Wave to the boat on your left!')
  },
  greet(count){
   if(index!==12||rideState==='docked')return
   $('kicker').textContent='Step '+trip.indexOf(12)+' of '+mapStops.length+' · '+count+'/3 waved'
   chime()
   const msg=count===3?'You waved to all three boats!':'They saw your wave!  '+count+' / 3'
   setHint(msg)
   rideControls(null,msg)
   clearTimeout(greetingTimeout)
   greetingTimeout=setTimeout(()=>{if(index===12&&rideState==='sailing')setHint(count===3?'Watch for the palace gates!':'Look for the next friendly face.')},2600)
  },
  arrive(){
   if(index!==12)return
   clearTimeout(greetingTimeout)
   rideState='docked'
   drawRide('Choose Palace to follow your guides ashore.')
   if(!moored)chime()
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)sailCommand('pause')
  }
 }
}
function target(){return index===11?5:index===10?1:trip[trip.indexOf(index)+1]}
function replay(){
 if(busy)return
 found.clear();trail.length=0;return go(1,'replay')
}
let leaving=false
async function worlds(){
 if(leaving)return
 leaving=true
 stopReading()
 if(inVR()){
  try{await exitVR()}catch{}
 }
 const url=new URL('https://amysterling.org/vr/')
 // For same-origin viewers, take the visitor out of the frame as well.
 try{
  if(window.top!==window.self&&window.top.location.origin===location.origin)window.top.location.assign(url.href)
  else location.assign(url.href)
 }catch{location.assign(url.href)}
}
window.addEventListener('pageshow',()=>leaving=false)
window.addEventListener('egypt-worlds',worlds)
$('replay').onclick=replay
$('moreWorlds').onclick=worlds
function next(){
 if(busy)return
 if(index===12&&rideState==='walking')return go(6)
 if(index===12&&rideState==='docked'&&!reduced()&&charactersOn()&&sailCommand('escort')){
  rideState='walking'
  $('name').textContent='To the palace'
  $('advance').innerHTML='<span>Skip walk<small>Palace</small></span>'+arrow
  $('advance').ariaLabel='Skip walk to palace'
  $('sail').hidden=true
  setHint('Follow your guides through the golden doors.')
  rideControls(rideButtons(),'Follow your guides through the doors.')
  return
 }
 if(index===12&&rideState!=='docked')return toggleRide()
 if(index===11)return previous()
 if(index===10)return worlds()
 return go(target())
}
function previous(){
 if(busy)return
 const n=trail.at(-1)??(index===11?5:trip[trip.indexOf(index)-1])
 if(!n&&inVR())return exitVR()
 return go(n??0,'back')
}
function setWalking(on,n=index){
 body.classList.toggle('walking',on)
 if(!on)move(0)
 if(n===8){
  $('walkToggle').textContent=body.classList.contains('noPad')?'Show arrows':'Hide arrows'
  return
 }
 $('walkToggle').innerHTML=icon('M13 3a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0M5 13l2-5 6-2 3 5 4 1M13 6l-2 7 4 3 1 6M11 13l-2 5-5 3')+(on?'Stop walking':'Walk')
}
const help=[
 '', 'Tap the dial to travel back in time.', 'Tap the path to walk or choose a view. We added steps and raised the low ceilings. Next takes you to the King’s Chamber.',
 'Pick up gifts on both tables. Plain room hides the models. Door leads back to the gallery.', 'Pick a place to stand by the Sphinx.',
 'Meet the king, queen and palace guards.', 'Walk, visit the garden or pick a treasure to turn in 3D.',
 'Tap the crocodile, boat and reeds to earn a medal.',
 'Try Make a pot under Explore. Tap Step back to retrace a walk. Hold an arrow to keep moving. In VR, pinch or squeeze to pick up a jar. You can also lift it with both open hands and spread them to put it back.', 'Find the bread basket on the table. Tap it to return to Maker Station.',
 'You’re back at Maker Station!', 'Swipe to find the people in the portrait.', 'Tap a passing boat to wave. Skip ride takes you straight to the dock.'
]
function setHint(text){
 $('tip').textContent=text
 $('help').textContent=text===prompts[index]?help[index]:text
}
$('hear').hidden=$('read').hidden
$('hear').insertAdjacentHTML('afterbegin',icon('M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19'))
$('hear').onclick=()=>{
 $('places').close()
 const step=index===10?'Choose More VR to visit another world, or play again.':index===11?'Return to the king.':index===12&&rideState!=='docked'?rideButtons().primary+' '+rideButtons().sub+'.':'Next takes you to '+labels[target()]+'.'
 narrate(names[index]+'. '+$('tip').textContent+' '+step)
}
const nav=mapStops.map((n,i)=>{
 const [title,path]=landmarks[n]||[]
 const b=document.createElement('button')
 b.title=symbols[n]?names[n]:title
 b.innerHTML=icon(symbols[n]||path,26,32)+'<span><small>'+(i+1)+'</small>'+(n===10?'Back home':names[n])+'</span>'
 b.onclick=()=>{$('map').close();if(index!==n)go(n)}
 $('route').append(b)
 return b
})
function sheets(trigger,id){
 $(trigger).onclick=()=>{
  closeRole()
  if(busy)return
  move(0)
  $(id).showModal()
  if(id==='map')$('route').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
 }
 $(id).querySelector('[data-dismiss]').onclick=()=>$(id).close()
 $(id).onclick=e=>{
  if(e.target!==$(id))return
  const box=e.target.getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)e.target.close()
 }
}
sheets('mapToggle','map');sheets('explore','places');sheets('options','settings')
$('mapToggle').insertAdjacentHTML('afterbegin',icon('M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22'))
$('options').innerHTML=icon('M5 12h.01M12 12h.01M19 12h.01')
$('explore').insertAdjacentHTML('afterbegin',icon('M3 12a9 9 0 1 1 18 0a9 9 0 1 1-18 0M16 8l-2.6 5.4L8 16l2.6-5.4Z'))
$('resetView').insertAdjacentHTML('afterbegin',icon('M3 5V11H9M3 11A9 9 0 1 1 6 19'))
$('resetView').onclick=()=>{$('places').close();if(index===12)sailCommand('forward');else go(index,'reset')}
$('walkToggle').onclick=()=>{
 $('places').close()
 if(index===8){
  const hide=body.classList.toggle('noPad')
  $('walkToggle').textContent=hide?'Show arrows':'Hide arrows'
  setHint(hide?prompts[index]:'Tap to step. Hold an arrow to keep walking.')
  return
 }
 if(body.classList.contains('tracking'))$('angles').firstChild.click()
 setWalking(!body.classList.contains('walking'))
 setHint(body.classList.contains('walking')?'Hold an arrow to walk. Drag to turn.':prompts[index])
}
$('stopWalk').onclick=()=>{setWalking(false);setHint(prompts[index])}
$('views').querySelectorAll('button:not(#dusk)').forEach((b,i)=>b.onclick=()=>{
 $('places').close();setWalking(false);sphinxView(i)
 $('views').querySelector('[aria-current]')?.removeAttribute('aria-current')
 b.setAttribute('aria-current','true')
 setHint(['Look for the cobra above the forehead.','Can you see the whole lion?','Look up at the Sphinx.','How long is the lion’s body?','Find the end of the tail.','Tap the temple stones.'][i])
})
$('dusk').onclick=()=>{
 const on=$('dusk').getAttribute('aria-pressed')!=='true'
 $('dusk').setAttribute('aria-pressed',on)
 $('dusk').textContent=on?'Daylight':'Dusk'
 twilight(on);$('places').close()
}
function clearView(on){body.classList.toggle('clear',on)}
$('clear').insertAdjacentHTML('afterbegin',icon('M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0'))
$('clear').onclick=()=>{$('settings').close();clearView(true)}
$('restore').onclick=()=>clearView(false)
$('brand').onclick=next
$('back').onclick=previous;$('advance').onclick=$('begin').onclick=next
$('walkPath').onclick=walkPyramid
window.addEventListener('egypt-retrace',async()=>{
 if(index!==3||busy)return
 await go(2,trail.at(-1)===2?'back':'visit')
 if(index===2)$('angles').children[4]?.click()
})
window.addEventListener('egypt-path',({detail})=>{
 if(index!==2)return
 const {name,hint,label,moving}=detail
 $('walkPath').textContent=moving?'Stop here':label
 $('name').textContent=name
 setHint(moving?'Tap Stop here to look around.':hint)
})
const shortcuts={
 2:['Steps','Doorway','Junction','Gallery','Top','Look back'],
 7:['Bank','Crocodile','Sail','Reeds','Music','Shore'],
 8:['Street','Bread','Pottery','Gate','Big jar','Make a pot'],
 9:['Baker','Wheat','Grinding','Ovens'],
 6:['Courtyard','Treasures','Scribe','Garden','Fountains','Senet','Harp','River view','Throne','Vines','Animals'],
 5:['Court','King','Throne','Art study','Queen','Guards','Red guard'],
 3:['Coffer','Gifts','Mummies','Door','Jewels','Plain room']
}
const hints={
 2:[null,'Look up at the great stones above the door.','The rising passage was sealed with granite plugs.','See how each layer of stone steps inward.','Look down the gallery or walk on to the chamber.','Look through the open door to the daylight.'],
 7:[null,'Tap the crocodile’s eyes.','Drag to look around the deck. Tap the sail or cargo.','Tap a papyrus stalk or a blue water lily.','Turn on music. Tap the musician to learn about the flute.','Take a break by the river. Tap the ground to stroll.'],
 9:[null,'Spot the grains inside the sack.','Tap the flat stone. How would you make flour?','Count the clay bread molds.'],
 8:[null,'Tap the loaves to learn how bakers made bread.','Tap a vessel to pick it up. Drag to turn it.','Tap the gate to board your boat.','Tap the big jar. Use two fingers to turn it and zoom.',null],
 6:[null,'Pick up the collar to make your own necklace.','Tap the scribe or find his two ink wells.','Tap any open path to walk. Drag to look around.','Tap a fountain to learn about the garden.','Count the squares on the game board.','Tap the harp. Can you spot all nine strings?','Look across the Nile for the square sail.',null,'Walk into the shade. Can you pick up the grapes?','Find eight different animals by the pools. Pick one up!'],
 5:[null,'Tap the rows of beads beneath the ceremonial beard.','Tap the throne. Can you find the lions?',null,'Tap the queen or one of her companions.','Find the golden falcon on the guard’s belt.','Compare the guards’ beaded collars.'],
 3:[null,'Pick up a gift. These models show what might have been here.','Tap the linen models or the projected signs above them.','Tap the passage or walk through the door to return to the gallery.','Pick up the bead collar, jewelry or mirror.','Khufu’s room has plain granite walls. Choose Explore to bring back our models.']
}
function viewButtons(n){
 const row=$('angles');row.replaceChildren();row.hidden=!shortcuts[n]
 shortcuts[n]?.forEach((label,i)=>{
  const b=document.createElement('button')
  b.textContent=label
  if(i===0)b.setAttribute('aria-current','true')
  b.onclick=()=>{
   $('places').close();setWalking(false)
   if(n===5&&i===3)return go(11)
   if(n===6&&i===8)return go(5)
   if(n===5)$('name').textContent=['King Menkaure','King Menkaure','The royal throne','','The queen','Palace guards','The red guard'][i]
   body.classList.toggle('tracking',n===7&&(i===1||i===2))
   if(n===6&&i===3)setWalking(true)
   lookAtStop(n,i)
   row.querySelector('[aria-current]')?.removeAttribute('aria-current')
   b.setAttribute('aria-current','true')
   if(n!==8||i!==5)setHint(hints[n][i]||prompts[n])
   if(n===7&&found.size===3)progress()
  }
  row.append(b)
 })
 body.classList.remove('tracking')
 if(n===7){
  const toggle=document.createElement('button')
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
  const set=()=>{
   toggle.innerHTML=paused?icon('M7 4L20 12L7 20Z',16):icon('M8 5V19M16 5V19',16)
   toggle.title=toggle.ariaLabel=paused?'Play river animation':'Pause river animation'
   toggle.append(toggle.title);pauseRiver(paused)
  }
  toggle.id='motion';toggle.onclick=()=>{paused=!paused;set();$('places').close()};set();row.append(toggle)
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
window.addEventListener('resize',fit)
async function go(n,reason='visit'){
 if(busy||n<0||names[n]===undefined)return
 stopPress();stopReading();soundStage.leave();busy=true;body.classList.add('changing');chime()
 try{
 const [img,pins]=pictures[n]||[]
 let ready=Promise.resolve()
 if(img){const a=new Image();a.src=img+'.webp';ready=a.decode()}
 await Promise.all([ready,new Promise(r=>setTimeout(r,270))])
 if(reason==='back')trail.pop()
 else if(reason==='visit'&&index!==n)trail.push(index)
 clearView(false);body.classList.remove('noPad');setWalking(false,n)
 $('dusk').setAttribute('aria-pressed','false');$('dusk').textContent='Dusk'
 $('views').querySelector('[aria-current]')?.removeAttribute('aria-current')
 const wasPalace=index===6
 clearTimeout(greetingTimeout)
 $('sail').hidden=$('course').hidden=n!==12
 $('walkPath').hidden=n!==2
 $('wake').style.transform='scaleX(0)'
 $('views').hidden=n!==4;viewButtons(n);index=n;motionButtons();rewardButtons();body.classList.toggle('home',n===0);body.classList.toggle('walk',!img)
 body.classList.toggle('market',n===8)
 $('back').innerHTML=icon('M21 12H3M10 5L3 12L10 19')+(n===8?'Previous':'Back')
 $('back').title=n===8?'Go to the previous stop':''
 $('walkToggle').hidden=!!img||n===12
 nav.forEach((b,i)=>{
  const here=mapStops[i]===(n===11?5:n)
  if(here)b.setAttribute('aria-current','step')
  else b.removeAttribute('aria-current')
  b.querySelector('small').textContent=here?'You are here':i+1
 })
 $('kicker').textContent=n===11?'Extra stop':'Step '+trip.indexOf(n)+' of '+mapStops.length
 $('name').textContent=names[n];audioIcon()
 setHint(prompts[n])
 inGarden=false;room(n);riverSounds()
 if(n===7)progress()
 if(n===10&&found.size===3)setHint('Tap your gold medal to save it.')
 body.classList.toggle('arrived',n===10)
 $('replay').hidden=n!==10
 $('explore').hidden=n===10
 const action=n===10?'More VR':n===11?'Return':'Next'
 const destination=n===10?'experiences':n===12?'Royal dock':labels[target()]
 $('advance').innerHTML='<span>'+action+'<small>'+destination+'</small></span>'+arrow
 $('advance').ariaLabel=n===10?'More VR experiences':n===11?action:action+' to '+destination
 photo.replaceChildren();photo.removeAttribute('style')
 if(img){
 photo.style.backgroundImage='url('+img+'.webp)'
 offset=innerWidth/2-Math.max(innerWidth,innerHeight*16/9)*({sphinx:.67,market:.68,nile:.59}[img]||.5)
 fit()
 pins?.forEach(([x,y,h,b])=>{const pin=document.createElement('button');pin.className='pin';pin.title=h;pin.ariaLabel=h;pin.style.left=x+'%';pin.style.top=y+'%';pin.onclick=()=>note(h,b);photo.append(pin)})
 }
 const ride=n===12?prepareRide(reason,wasPalace):null
 await show(n,img,next,note,{previous,replay,worlds,ride,toggleSound,soundOn:()=>sound,destination:ride?.moored?'Palace':destination,action,exit:trail.length?trail.at(-1)===0:n===1})
 }catch(e){console.error(e);note('Unable to load this stop','Check your connection and try again. The 3D rooms need WebGL 2.')}
 finally{body.classList.remove('changing');busy=false}
}
// A tap can begin and end between two animation frames. Give it a
// complete step. Only a held press should keep walking.
let padPress
function stopPress(e,tapped=false){
 const press=padPress
 if(!press||(e&&e.pointerId!==press.id))return
 padPress=null;clearTimeout(press.timer)
 if(tapped&&press.market&&index===8&&!busy)move(press.d,'end')
 else move(0)
}
for(const [id,d] of [['forward',1],['reverse',-1]]){
 const b=$(id)
 b.onpointerdown=e=>{
  if(e.button!==0||busy)return
  stopPress()
  b.setPointerCapture(e.pointerId)
  const press=padPress={id:e.pointerId,d,market:index===8}
  if(!press.market){move(d);return}
  move(0,'press')
  press.timer=setTimeout(()=>{
   if(padPress===press&&index===8&&!busy)move(d)
  },180)
 }
 b.onpointerup=e=>stopPress(e,true)
 b.onpointercancel=b.onlostpointercapture=e=>stopPress(e)
 b.onclick=e=>{if(!e.detail&&index===8&&!busy)move(d,'step')}
 b.oncontextmenu=e=>e.preventDefault()
}
window.addEventListener('blur',()=>stopPress())
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPress()})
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
window.addEventListener('egypt-role-opened',audioIcon)
window.addEventListener('egypt-role-closed',()=>{stopReading();audioIcon()})
window.addEventListener('museum-object',e=>museum(e.detail))
$('vendorCalls').onchange=$('captions').onchange=()=>{
 soundStage.settings($('vendorCalls').checked,$('captions').checked)
 audioIcon()
}
window.addEventListener('egypt-speaking',({detail})=>{
 speaking=detail;duck(!!reading||speaking)
 if(!$('hologram').hidden&&!$('whoPhrase').hidden){
  $('whoPhrase').classList.toggle('playing',speaking)
  $('whoPhrase').querySelector('small').textContent=speaking?'Playing Egyptian…':'Hear Egyptian'
 }
})
window.addEventListener('egypt-voice-unavailable',()=>{
 if(!$('hologram').hidden)$('whoPhrase').querySelector('small').textContent='Audio unavailable · Retry'
})
window.addEventListener('egypt-caption',({detail:line})=>{
 $('speech').hidden=!line
 if(!line)return
 $('speaker').textContent=line.name+'  ·  '+(line.unavailable?'Audio unavailable':line.reading)
 $('said').textContent=line.meaning
 $('speech').ariaLabel=(line.unavailable?'Retry ':'Replay ')+line.name+'. '+line.reading+' '+line.meaning
})
$('speech').onclick=()=>soundStage.replay()
function hearEgyptian(){
 stopReading()
 if(!sound)toggleSound()
 soundStage.hear()
}
window.addEventListener('egypt-hear',hearEgyptian)
$('whoPhrase').onclick=hearEgyptian
$('whoHear').hidden=$('read').hidden
$('whoHear').onclick=()=>{
 if(reading){stopReading();return}
 narrate($('whoName').textContent+'. '+$('whoStory').textContent,$('whoHear'))
}
async function museum(id,panorama=false){
 stopReading()
 try{(await import('./museum.js?v=14')).openMuseum(id,panorama)}
 catch(error){console.error(error);note('Collection unavailable','Please reconnect and try again.')}
}
for(const button of document.querySelectorAll('.museum')){
 button.innerHTML=icon('M2 6L7 2H17L22 6L12 21ZM2 6H22M7 2L8 6L12 21L16 6L17 2M8 6L12 2L16 6',20)+'Artifacts'
 button.title='Explore 94 artifacts'
 button.onclick=()=>{$('places').close();museum()}
}
async function inspectTreasure(key){
 if(busy||inVR())return
 stopReading();move(0)
 $('places').close()
 if($('treasury').open)$('treasury').close()
 try{
  const {openVault}=await import('./vault.js?v=14')
  openVault({museum,stopReading,async visit(item){
   if(index!==6&&index!==5)await go(6)
   setWalking(false)
   visitTreasure(item.index)
   setHint(item.title+' · Tap a treasure to turn it in 3D.')
   $('angles').querySelector('[aria-current]')?.removeAttribute('aria-current')
  }},key)
 }catch(error){
  console.error(error)
  note('Palace treasures','Check your connection and try again.')
 }
}
for(const button of document.querySelectorAll('.openVault')){
 button.insertAdjacentHTML('afterbegin',icon('M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22',19))
 button.onclick=()=>inspectTreasure()
}
window.addEventListener('inspect-treasure',e=>inspectTreasure(e.detail))
function breadLesson({phase=-1,message,paused,single}={}){
 $('breadLesson').hidden=index!==9
 $('bakeClose').hidden=phase<0
 const label=phase<0?'Watch the baker':phase===3?'Watch again':single?'Next step':paused?'Continue':'Pause'
 const symbol=phase>=0&&phase<3&&!paused&&!single?'M8 5V19M16 5V19':'M7 4L20 12L7 20Z'
 $('bakePlay').innerHTML=icon(symbol,17)+label
 if(index===9)setHint(phase<0?prompts[9]:message)
}
window.addEventListener('make-pot',()=>{
 if(index!==8)return
 if(inVR())lookAtStop(8,5)
 else $('angles').children[5].click()
})
window.addEventListener('egypt-potter',e=>{if(index===8)setHint(e.detail)})
window.addEventListener('egypt-baking',e=>breadLesson(e.detail))
$('bakePlay').onclick=()=>bakeAction('next')
$('bakeClose').onclick=()=>bakeAction('stop')
$('bakeNow').onclick=()=>{$('places').close();setWalking(false);bakeAction('start')}
$('askKing').onclick=()=>{$('places').close();summon()}
$('takeGift').onclick=acceptPendant
window.addEventListener('royal-gift',summon)
window.addEventListener('egypt-offering',e=>{
 const state=e.detail
 $('takeGift').hidden=state!=='offer'||index!==5
 if(index!==5)return
 const message=state==='kept'?'The lotus pendant will come home with you.':state==='offer'?'A gift from the king! Take it from the tray.':prompts[5]
 setHint(message)
 if(inVR())rideControls(null,message)
})
function rewardButtons(){
 $('keepsakes').hidden=!souvenirs.strand.length&&!souvenirs.pendant
 $('beadShop').hidden=![6,5,8].includes(index)
 $('askKing').hidden=index!==5
 $('takeGift').hidden=true
 $('bakeNow').hidden=index!==9
 breadLesson()
}
async function beads(keep=false){
 if(inVR())return
 stopReading()
 if($('places').open)$('places').close()
 try{(await import('./bench.js?v=14')).openBench(keep)}
 catch(e){console.error(e);note('The jeweler’s bench','The bead tools need WebGL. Try opening the tour again.')}
}
for(const b of document.querySelectorAll('.stringIt,#beadShop'))b.onclick=()=>beads()
$('keepsakes').onclick=()=>beads(true)
window.addEventListener('necklace',()=>beads())
window.addEventListener('egypt-keepsake',rewardButtons)
rewardButtons()
const params=new URLSearchParams(location.search)
const previewHint='Tap the speaker to hear First Light at the Market.'
// The guide recording is opt-in. Normal visits keep the seven-track score.
// The short link never enables audio without a visitor's gesture.
if(params.get('score')==='first-light'){
 const key='first-light'
 songs[key]='First Light at the Market'
 $('musicChoice').add(new Option(songs[key],key))
 $('musicChoice').value=key
 chooseMusic(key)
 $('vendorCalls').checked=false;$('vendorCalls').onchange()
}
if(params.get('stop')==='beads')beads()
if(params.get('stop')==='treasures'||params.has('treasure')&&!params.has('stop'))inspectTreasure(params.get('treasure'))
else if(params.get('stop')==='workshop')museum(null,true)
else if(params.get('stop')==='artifacts'||params.has('artifact'))museum(Number(params.get('artifact')))
const landing={station:1,home:10,pyramid:2,boat:12,chamber:3,sphinx:4,market:8,baker:9,palace:6,king:5,nile:7}[params.get('stop')]
if(Number.isInteger(landing))go(landing).then(()=>{
 if(landing===8&&$('musicChoice').value==='first-light'&&!sound)setHint(previewHint)
 if(params.get('preview')==='1'){document.head.insertAdjacentHTML('beforeend','<style>header,#hud,#restore,#intro,#copy,#sail,#pad{visibility:hidden!important}</style>');}
 if(params.has('treasure'))inspectTreasure(params.get('treasure'))
 if(shortcuts[landing]){
  const view=params.get('view')
  const i=shortcuts[landing].findIndex(k=>k.toLowerCase()===(landing===8?({jar:'big jar',potter:'make a pot',wheel:'make a pot'}[view]||view):view))
  if(i>0)$('angles').children[i].click()
 }
 if(landing===4){
  const i=['face','front','paws','side','tail','temple'].indexOf(params.get('view'))
  if(i>=0)$('views').children[i].click()
 }
 if(params.has('speaker')&&!params.has('view'))visitSpeaker(params.get('speaker'))
 if(landing===9&&params.get('view')==='bake')bakeAction('start')
 if(landing===12&&params.get('view')==='crocodile'){
  rideState='paused';sailCommand('crocodile')
  drawRide('A Nile crocodile! Choose Resume to watch it swim.')
 }
 if(landing===4&&new URLSearchParams(location.search).get('light')==='dusk')$('dusk').click()
})
window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||inVR())return;if(e.key==='Escape')body.classList.contains('clear')?clearView(false):previous();if(e.key==='Enter'&&e.target===body)next()})
for(const img of ['court','market']){const a=new Image();a.src=img+'.webp'}
