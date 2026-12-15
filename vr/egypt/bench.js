import * as T from './three.module.min.js'
import {HDRLoader} from './HDRLoader.js'
import {design,pendant,necklace,palette,freeJewel,souvenirs,beadCount} from './jewels.js?v=13'
const $=id=>document.getElementById(id)
const sheet=$('jewels'),canvas=$('strandView')
let active=null,board,view,scene,renderer,asset,drag,selection,slot,showing=false
const draw=()=>{if(sheet.open&&renderer&&asset)renderer.render(scene,view)}
function setup(){
 if(renderer)return
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22
 view=new T.OrthographicCamera(-.3,.3,.3,-.3,.01,9)
 view.position.z=1.55
 scene=new T.Scene()
 board=new T.Group();scene.add(board)
 const key=new T.DirectionalLight(0xffebcc,2.88),fill=new T.DirectionalLight(0x9fe1ff,1.65)
 key.position.set(-2,3,4);fill.position.set(3,.51,-1.2)
 scene.add(key,fill,new T.HemisphereLight(0xfff5e0,0xba7c65,1.36))
 new HDRLoader().load('studio.hdr',t=>{
  t.mapping=T.EquirectangularReflectionMapping;scene.environment=t;scene.environmentIntensity=.59;draw()
 })
}
function resize(){
 if(!sheet.open||!view)return
 const w=Math.max(canvas.clientWidth,1),h=Math.max(canvas.clientHeight,1),aspect=w/h
 const size=.193*(selection==='pendant'?.454:1)
 view.top=Math.max(size,size/aspect);view.bottom=-view.top
 view.right=view.top*aspect;view.left=-view.right
 view.updateProjectionMatrix();renderer.setSize(w,h,false);draw()
}
function repaint(){
 if(asset)freeJewel(asset)
 asset=selection==='pendant'?pendant():necklace(active.beads,!showing)
 board.add(asset)
 const n=active.beads.length
 $('craftHint').textContent=showing?(selection==='pendant'?'The king’s gift. Turn it over to find a star.':'Your necklace is saved on this device. Find it at Maker Station.'):!n?'Pick a bead to put it on the cord.':n+' / '+beadCount+(n===beadCount?'   ·   Your necklace is ready!':'   ·   Repeat your pattern or add another bead.')
 $('benchTitle').textContent=showing?(selection==='pendant'?'The lotus pendant':'Your necklace'):'Make a necklace'
 $('benchKicker').textContent=showing?'My keepsakes':'At the jeweler’s bench'
 $('keep').disabled=$('pattern').disabled=$('startOver').disabled=!n
 $('pattern').disabled||=n===beadCount
 $('beads').hidden=$('stringControls').hidden=showing
 $('jewelControls').hidden=!showing
 $('showOther').hidden=!souvenirs.pendant||!souvenirs.strand.length
 $('showOther').textContent=selection==='pendant'?'Necklace':'Pendant'
 $('editStrand').textContent=souvenirs.strand.length?'Edit necklace':'Make a necklace'
 for(const b of $('beads').children)b.disabled=n>=beadCount
 resize()
}
export function openBench(keep=false){
 setup()
 active=design();showing=keep
 selection=showing&&souvenirs.pendant?'pendant':'strand'
 board.rotation.set(0,0,0)
 if(!sheet.open)sheet.showModal()
 repaint()
}
for(const [i,[label,color]] of palette.entries()){
 const b=document.createElement('button')
 b.type='button';b.textContent=label;b.style.setProperty('--stone','#'+color.toString(16).padStart(6,'0'))
 b.onclick=()=>{active.add(i);repaint()}
 $('beads').append(b)
}
$('unthread').onclick=()=>{active.undo();repaint()}
$('startOver').onclick=()=>{active.clear();repaint()}
$('pattern').onclick=()=>{active.repeat();repaint()}
$('keep').onclick=()=>{active.save();showing=true;repaint()}
$('showOther').onclick=()=>{selection=selection==='strand'?'pendant':'strand';board.rotation.set(0,0,0);repaint()}
$('editStrand').onclick=()=>openBench(false)
$('returnToTour').onclick=$('benchDone').onclick=()=>sheet.close()
window.addEventListener('resize',resize)
sheet.onclose=()=>{if(asset)freeJewel(asset);asset=null;active=null}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,board.rotation.y,board.rotation.x]}
canvas.onpointermove=e=>{if(!drag)return;board.rotation.y=drag[2]+(e.clientX-drag[0])*.014;board.rotation.x=drag[3]+(e.clientY-drag[1])*.013;draw()}
canvas.onlostpointercapture=()=>drag=null
canvas.onkeydown=e=>{
 if(e.key.startsWith('Arrow')){
  e.preventDefault();board.rotation.y+=.2*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
  board.rotation.x+=.2*((e.key==='ArrowDown')-(e.key==='ArrowUp'));draw()
 }
}
