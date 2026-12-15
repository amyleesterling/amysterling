import {studio} from './studio.js?v=13'
import {relics,families} from './relics.js?v=13'

const $=id=>document.getElementById(id)
const dialog=$('vault'),browse=$('vaultBrowse'),study=$('vaultStudy')
const grid=$('pieceGrid'),familiesSelect=$('family'),search=$('findPiece'),bar=$('turnTools')
const stage=$('turntable'),canvas=stage.querySelector('canvas'),loading=$('loadingPiece')
const preview=item=>'estate/previews/'+item.id+'.webp'
let display,ready,matches=relics,selected,callbacks,request=0,savedTop=0
function resize(){
 if(!dialog.open||study.hidden)return
 display?.resize(stage.clientWidth,stage.clientHeight,Math.min(2,devicePixelRatio))
}
new ResizeObserver(resize).observe(stage)
const tableName=section=>'Table '+(section+1)+' · '+families[section]
families.forEach((name,i)=>familiesSelect.add(new Option(tableName(i),String(i))))
function filter(){
 const term=search.value.trim().toLowerCase()
 const cat=familiesSelect.value
 matches=relics.filter(o=>(!cat||o.section===Number(cat))&&(!term||[o.title,o.group,o.detail].join(' ').toLowerCase().includes(term)))
 const group=document.createDocumentFragment()
 let section=-1
 for(const item of matches){
  if(section!==item.section){
   section=item.section
   const heading=document.createElement('h3')
   heading.textContent=tableName(section)
   group.append(heading)
  }
  const b=document.createElement('button'),img=new Image()
  b.dataset.key=item.id
  img.loading='lazy';img.alt='';img.src=preview(item);img.decoding='async'
  b.append(img,item.title)
  b.onclick=()=>{savedTop=browse.scrollTop;openItem(item)}
  group.append(b)
 }
 grid.replaceChildren(group)
 $('noPieces').hidden=!!matches.length
 $('pieceCount').textContent=matches.length+(matches.length===1?' object':' objects')
 browse.scrollTop=0
}
search.oninput=familiesSelect.onchange=filter
function list(){
 callbacks.stopReading()
 request++
 display?.clear()
 browse.hidden=$('vaultName').hidden=false
 study.hidden=$('allTreasures').hidden=true
 filter();browse.scrollTop=savedTop
 if(selected)grid.querySelector('[data-key="'+selected.id+'"]')?.focus({preventScroll:true})
}
function openItem(item){
 callbacks.stopReading()
 const ticket=++request
 selected=item
 browse.hidden=$('vaultName').hidden=true
 study.hidden=$('allTreasures').hidden=false
 const i=matches.indexOf(item)
 $('pieceCount').textContent=(i+1)+' / '+matches.length
 $('pieceLabel').textContent=tableName(item.section)
 $('pieceTitle').textContent=item.title
 $('pieceDetail').textContent=item.detail
 $('pieceNote').scrollTop=0
 $('comparePiece').hidden=!item.met
 $('otherPieces').hidden=matches.length<2
 loading.hidden=false
 canvas.hidden=true
 loading.querySelector('span').textContent='Opening in 3D…'
 loading.querySelector('img').src=preview(item)
 ready??=studio(canvas)
 ready.then(async viewer=>{
  if(ticket!==request)return
  display=viewer
  resize()
  if(!await viewer.inspect(item)||ticket!==request)return
  canvas.hidden=false
  loading.hidden=true
  canvas.ariaLabel=item.title+'. Drag to turn or use the arrow keys. Plus and minus zoom.'
  viewer.draw()
 }).catch(error=>{
  if(ticket!==request)return
  console.warn('3D view',error.message)
  ready=null
  loading.querySelector('span').textContent='Showing a still view. Choose Reset to retry.'
 })
}
function step(dir){
 openItem(matches[(matches.indexOf(selected)+matches.length+dir)%matches.length])
}
$('allTreasures').onclick=list
$('nextPiece').onclick=()=>step(1)
$('prevPiece').onclick=()=>step(-1)
$('findTable').onclick=()=>{
 dialog.close()
 callbacks.visit(selected)
}
$('comparePiece').onclick=()=>{callbacks.stopReading();callbacks.museum(selected.met)}
$('leaveVault').onclick=()=>dialog.close()
dialog.onclose=()=>{
 callbacks.stopReading()
 request++
 display?.clear()
 pointers.clear()
}
const pointers=new Map()
const separation=()=>{
 const [a,b]=pointers.values()
 return Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
}
canvas.onpointermove=e=>{
 const prev=pointers.get(e.pointerId)
 if(!prev)return
 const d=pointers.size===2?separation():0,dx=e.clientX-prev.x,dy=e.clientY-prev.y
 prev.x=e.clientX;prev.y=e.clientY
 if(d)display.rotate(0,0,separation()/d)
 else display.rotate(dx*.012,dy*.012)
}
canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
canvas.onwheel=e=>{
 e.preventDefault()
 display?.rotate(0,0,Math.exp(-e.deltaY*.0014))
}
canvas.onkeydown=e=>{
 const p={ArrowLeft:[-.27],ArrowRight:[.27],ArrowUp:[0,-.27],ArrowDown:[0,.27],'+':[0,0,1.22],'-':[0,0,.819]}[e.key]
 if(p){e.preventDefault();display?.rotate(...p)}
}
bar.children[0].onclick=()=>display?.rotate(-Math.PI/4)
bar.children[1].onclick=()=>display?.rotate(0,0,.769)
bar.children[2].onclick=()=>loading.hidden?display.reset():openItem(selected)
bar.children[3].onclick=()=>display?.rotate(0,0,1.3)
bar.children[4].onclick=()=>display?.rotate(Math.PI/4)

export function openVault(options,key){
 callbacks=options
 const item=typeof key==='number'?relics[key]:relics.find(o=>o.id===key)
 savedTop=0;selected=null
 familiesSelect.value=search.value=''
 matches=relics
 if(item)openItem(item)
 else list()
 dialog.showModal()
 $('leaveVault').focus({preventScroll:true})
}
