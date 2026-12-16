import {names} from './clay-profile.js?v=20'
import {toolSample,tools,signs,bands,inks,sizes,isPen} from './clay-paint.js?v=20'

const paths={
 market:'M20 12H4M11 5L4 12L11 19',
 next:'M4 12H20M13 5L20 12L13 19',
 undo:'M9 4L3 10L9 16M3 10H14C23 10 23 21 14 21H10',
 redo:'M15 4L21 10L15 16M21 10H10C1 10 1 21 10 21H14',
 jar:'M7 2H17L16 5C16 9 21 9 21 14Q21 18 16 22H8Q3 18 3 14C3 9 8 9 8 5ZM7 6H17M3 14H21',
 bowl:'M2 9C3 19 10 17 8 21H16C14 17 21 19 22 9M2 9C2 5 22 5 22 9S2 13 2 9Z',
 flask:'M9 2H15L14 5V8C14 11 20 10 20 16Q20 19 16 22H8Q4 19 4 16C4 10 10 11 10 8V5ZM10 6H14',
 smooth:'M3 6C10 1 14 11 21 6M3 12C10 7 14 17 21 12M3 18C10 13 14 23 21 18',
 fire:'M13 2C13 8 5 8 5 15A7 7 0 0 0 19 15Q19 11 17 9Q17 12 15 12Q17 6 13 2ZM12 14Q7 20 12 22Q17 20 12 14Z',
 left:'M6 4L2 9L7 12M2 9C8 4 22 6 22 12C22 16 15 19 6 17M6 17L10 14M6 17L9 21',
 right:'M18 4L22 9L17 12M22 9C16 4 2 6 2 12C2 16 9 19 18 17M18 17L14 14M18 17L15 21',
 check:'M4 12L10 18L20 6',
 new:'M4 12H20M12 4V20'
}
const icon=key=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'
const cap=s=>s[0].toUpperCase()+s.slice(1)
function button(command,title,html,cls=''){
 return '<button type="button" data-clay="'+command+'" title="'+title+'" aria-label="'+title+'" class="'+cls+'">'+html+'</button>'
}
const samples={brush:'Brush',ankh:'Ankh',eye:'Eye',scarab:'Beetle',lotus:'Lotus',owl:'Owl',sun:'Sun',rim:'Lines',water:'Water',petals:'Petals',chain:'Gems',erase:'Erase'}
function sample(tool){
 const title=tools[tool]+(Object.hasOwn(signs,tool)?' hieroglyph':Object.hasOwn(bands,tool)?' band':'')
 return button('tool:'+tool,title,'<canvas aria-hidden="true" width="88" height="68" data-sample="'+tool+'"></canvas><span>'+samples[tool]+'</span>','clayTool')
}
export function hint({mode,tool,ink,size,message,shape},xr=false){
 if(message)return message
 if(mode==='ready')return 'Your '+names[shape.kind]+' is ready! Find it at Maker Station.'
 if(mode==='kiln')return 'The time machine is drying and firing your clay.'
 if(mode==='shape')return xr?'Press with a fingertip. Pinch and pull to widen or lift.':'Tap to indent. Drag outward to widen or up to raise.'
 if(isPen(tool)){
  if(tool==='erase')return 'Rub the clay to remove paint. Turn to reach the back.'
  return xr?'Touch the clay to paint. Or point and hold to draw.':inks[ink][0]+' · Draw on the clay or choose a sign or band.'
 }
 if(Object.hasOwn(signs,tool))return signs[tool][0]+' · '+signs[tool][2]+'. '+(xr?'Touch':'Tap')+' the clay to stamp.'
 return tools[tool]+' · '+(xr?'Touch':'Tap')+' to wrap a band around your pot.'
}
export function tray(commit){
 const root=document.createElement('section')
 root.id='clayStudio'
 root.setAttribute('aria-label','Potter’s wheel')
 root.hidden=true
 const preset=names.map((name,i)=>button('start:'+i,'Start with a '+name,icon(name)+cap(name))).join('')
 const pigments=inks.map(([name,color],i)=>button('ink:'+i,name,'<i style="--pigment:'+color+'">'+icon('check')+'</i>','clayInk')).join('')
 root.innerHTML=`
 <div id="clayHeading">
  ${button('leave','Back to market',icon('market')+'<span>Market</span>','glass')}
  <div id="clayHeadingText"><div id="clayStep"></div><h2 id="clayTitle"></h2></div>
 </div>
 <div id="claySpace" aria-hidden="true"></div>
 <div id="clayTurn">
  ${button('left','Turn pot left',icon('left'),'glass')}
  ${button('right','Turn pot right',icon('right'),'glass')}
 </div>
 <div id="clayBottom">
  <div id="clayHint" role="status"></div>
  <div id="clayTray">
   <div id="clayShapes" class="clayRow" role="group" aria-label="Starting shapes">${preset}${button('smooth','Smooth the clay',icon('smooth')+'Smooth')}</div>
   <div id="clayPaint">
    <div id="claySigns" class="clayRow" role="group" aria-label="Brush and hieroglyphs">${['brush',...Object.keys(signs)].map(sample).join('')}</div>
    <div id="clayBands" class="clayRow" role="group" aria-label="Bands and eraser">${Object.keys(bands).map(sample).join('')}${sample('erase')}${button('size','Change size','<i></i><span>Size</span>','clayTool')}</div>
    <div id="clayColors" class="clayRow" role="group" aria-label="Paint colors">${pigments}</div>
   </div>
   <div id="clayActions" class="clayRow">
    ${button('shape','Back to shaping',icon('market')+'Shape')}
    ${button('undo','Undo',icon('undo')+'<span>Undo</span>')}${button('redo','Redo',icon('redo')+'<span>Redo</span>')}
    ${button('paint','Paint your pot','Paint'+icon('next'),'action')}
    ${button('fire','Fire pot',icon('fire')+'Fire pot','action')}
    ${button('new','Start a new pot',icon('new')+'New clay')}
    ${button('lift','Pick up your pot','Pick up'+icon('next'),'action')}
   </div>
  </div>
 </div>`
 document.body.append(root)
 const byId=id=>root.querySelector('#clay'+id)
 const space=byId('Space'),step=byId('Step'),title=byId('Title'),tip=byId('Hint')
 const buttons=Object.fromEntries(Array.from(root.querySelectorAll('button'),b=>[b.dataset.clay,b]))
 root.onclick=e=>{
  const button=e.target.closest('button')
  if(button&&!button.disabled)commit(button.dataset.clay)
 }
 function thumbnails(){
  for(const c of root.querySelectorAll('[data-sample]')){
   const g=c.getContext('2d')
   g.clearRect(0,0,c.width,c.height)
   toolSample(g,c.dataset.sample,44,34,63,58,'#ffe7b4')
  }
 }
 thumbnails()
 function show(state){
  const {mode,shape,tool,ink,size}=state
  root.hidden=false
  document.body.classList.add('throwing')
  root.dataset.mode=mode
  step.textContent=({shape:'1 of 3 · Shape',paint:'2 of 3 · Decorate',kiln:'3 of 3 · The kiln',ready:'3 of 3 · Fired'})[mode]
  title.textContent=({shape:'Potter’s wheel',paint:'Paint your pot',kiln:'Firing…',ready:'Your '+names[shape.kind]})[mode]
  tip.textContent=hint(state)
  for(const [id,b] of Object.entries(buttons)){
   const [key,value]=id.split(':')
   if(key==='start'||key==='ink'||key==='tool')b.setAttribute('aria-pressed',key==='start'?shape.kind===+value:key==='ink'?ink===+value:tool===value)
  }
  buttons.undo.disabled=!state.undo;buttons.redo.disabled=!state.redo
  buttons.size.querySelector('i').style.setProperty('--dot',[7,13,20][size]+'px')
  buttons.size.querySelector('span').textContent=sizes[size]
  buttons.size.title=buttons.size.ariaLabel='Change size · '+sizes[size]
  buttons.leave.disabled=mode==='kiln'
 }
 return {
  show,thumbnails,
  bounds(){return space.getBoundingClientRect()},
  hide(){root.hidden=true;document.body.classList.remove('throwing')},
  dispose(){root.remove();document.body.classList.remove('throwing')}
 }
}
