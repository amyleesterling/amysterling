import {lines} from './lines.js?v=21'

const $=id=>document.getElementById(id),audio=$('voice'),cast=Object.values(lines)
const words={
 menkaure:['Menkaure','𓊵𓏏𓊪','Peace'],envoy:['Gift bearer','𓋹','Life'],
 potter:['Potter','𓈗','Water'],jeweler:['Bead maker','𓋞','Gold'],
 lady:['Trader','𓃀𓂧𓏏𓇣','Emmer'],grainseller:['Grain measurer','𓎤𓌽','Grain'],
 steward:['Linen keeper','𓏠𓈖𓐍𓏏𓋲','Clothing'],baker:['Baker','𓏏𓏐𓏒','Bread'],
 captain:['Captain','𓂧𓊪𓏏𓊛','Boat'],dockworker:['Dockworker','𓇋𓏏𓂋𓅱𓈗','River']
}
const buttons=[],portrait=key=>'portraits/'+key+'.webp'
let at=-1,touring=false,playing=false,timer,serial=0
function status(){
 for(const [id,active,label] of [['tour',touring,'Play all'],['listen',playing,'Listen']]){
  const button=$(id)
  button.querySelector('use').setAttribute('href',active?'#stop':'#play')
  button.querySelector('span').textContent=active?'Stop':label
 }
}
function cancel(){
 clearTimeout(timer);serial++
 audio.pause()
 playing=touring=false
 status()
}
function fail(){
 cancel()
 $('error').textContent='Couldn’t play the voice. Tap Listen to try again.'
}
function play(){
 clearTimeout(timer)
 const seq=++serial,url=cast[at].url
 $('error').textContent=''
 if(audio.src!==url||audio.error)audio.src=url
 else audio.currentTime=0
 audio.playbackRate=$('slow').ariaPressed==='true' ? .75 : 1
 playing=true;status()
 audio.play().catch(()=>{if(seq===serial)fail()})
}
function choose(i,save=true){
 at=(i+cast.length)%cast.length
 const line=cast[at],key=line.id
 if(save)history.replaceState(null,'','#'+key)
 $('where').textContent=({king:'The royal court',market:'Village market',baker:'The bakery'})[line.stop]
 $('portrait').src=portrait(key)
 $('number').textContent='Voice '+String(at+1).padStart(2,'0')+' / '+cast.length
 $('visit').href='../?stop='+line.stop+'&speaker='+key
 $('story').textContent=line.note
 $('sign').textContent=words[key][1]
 $('words').title=line.script
 $('word').textContent=words[key][2]
 for(const name of ['name','reading','meaning'])$(name).textContent=line[name]
 $('error').textContent=''
 buttons.forEach((button,j)=>button.setAttribute('aria-current',String(j===at)))
 const row=$('people'),button=buttons[at]
 if(button.offsetLeft<row.scrollLeft||button.offsetLeft+button.offsetWidth>row.scrollLeft+row.clientWidth){
  row.scrollLeft=button.offsetLeft+button.offsetWidth/2-row.clientWidth/2
 }
}
function listen(i){
 cancel();choose(i);play()
}
for(const [index,line] of cast.entries()){
 const button=document.createElement('button'),img=new Image()
 img.src=portrait(line.id);img.alt='';img.width=64;img.height=64
 button.title=line.name
 button.setAttribute('aria-label','Listen to '+line.name)
 button.append(img,words[line.id][0])
 button.onclick=()=>listen(index)
 buttons.push(button);$('people').append(button)
}
$('listen').onclick=()=>{if(playing)cancel();else{cancel();play()}}
$('tour').onclick=()=>{
 if(touring)return cancel()
 cancel();choose(0);touring=true;play()
}
$('slow').onclick=()=>{
 const slow=$('slow').ariaPressed!=='true'
 $('slow').ariaPressed=String(slow)
 if(playing)audio.playbackRate=slow ? .75 : 1
}
$('next').onclick=()=>listen(at+1)
$('previous').onclick=()=>listen(at-1)
audio.addEventListener('ended',()=>{
 playing=false
 if(touring&&at<cast.length-1)timer=setTimeout(()=>{choose(at+1);play()},1850)
 else touring=false
 status()
})
audio.addEventListener('error',()=>{if(playing)fail()})
window.addEventListener('pagehide',cancel)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
function initial(){
 cancel();choose(Math.max(0,cast.findIndex(line=>line.id===location.hash.slice(1))),false)
}
window.addEventListener('hashchange',initial)
initial()
