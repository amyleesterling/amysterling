// Shared gesture history for the phone, mouse, tracked hands and controllers.
// One touch/drag, including a two-handed pull, is one undo step.
import {startingShape,smooth,press,pull,clamp} from './clay-profile.js?v=20'
import {tools,inks,sizes,markAt,isPen,extend} from './clay-paint.js?v=20'

export function studio(item,{refresh,draw,turn,action,feedback}){
 let state={shape:startingShape(),marks:[]},mode='shape',ink=0,size=1,tool='brush',message=''
 const past=[],future=[],contacts=new Map()
 let base=null,section=null,changed=false,total=0
 const view=()=>({...state,mode,tool,size,ink,message,undo:!!past.length,redo:!!future.length})
 function redraw(){
  item.form(state.shape);item.paintAll(state.marks)
  total=state.marks.reduce((n,m)=>n+m.path.length,0)
  draw(true)
 }
 function save(previous){
  past.push(previous)
  if(past.length>48)past.shift()
  future.length=0
 }
 function finish(){
  if(item.guide())draw()
  if(changed){save(base);draw(mode==='shape')}
  contacts.clear();changed=false;base=section=null
 }
 function end(id){
  if(!contacts.has(id))return
  contacts.delete(id)
  if(!contacts.size){finish();refresh()}
  else if(mode==='shape'){
   // Rebase the other grip on the shape it is currently touching, so
   // releasing one hand never undoes a change made by both.
   section=state.shape
   highlight()
   for(const c of contacts.values()){
    if(c.kind!=='shape')continue
    c.x=c.pos.x;c.y=c.pos.y;c.start=c.pos.r
    c.restart=true;c.delta=c.lift=0
   }
  }
 }
 function commit(event){
  finish();message=''
  if(event==='leave'||mode==='ready'&&['lift','new'].includes(event))return action(event)
  if(mode==='ready'||mode==='kiln')return
  const [key,value]=event.split(':'),i=Number(value)
  if(key==='undo'||key==='redo'){
   const back=key==='undo',from=back?past:future
   if(from.length){(back?future:past).push(state);state=from.pop();redraw()}
  }else if(key==='shape'||key==='paint'){
   mode=key
  }else if(key==='fire'&&mode==='paint'){
   mode='kiln';action('fire')
  }else if(key==='left'||key==='right'){
   turn((key==='left'?-1:1)*Math.PI/6)
  }else if(key==='start'||key==='smooth'){
   save(state)
   state={...state,shape:key==='smooth'?smooth(state.shape):startingShape(i)}
   redraw()
  }else if(key==='tool'&&Object.hasOwn(tools,value)){
   tool=value
  }else if(key==='ink'&&inks[i]){
   ink=i
   if(tool==='erase')tool='brush'
  }else if(key==='size'){
   size=value===undefined?(size+1)%sizes.length:i
  }
  refresh()
 }
 function highlight(){
  const rows=[...contacts.values()].filter(c=>c.kind==='shape').map(c=>c.v)
  if(item.guide(...rows))draw()
 }
 function shapeNow(){
  const moves=[...contacts.values()].filter(c=>c.kind==='shape')
  if(!moves.length)return
  state={...state,shape:press(section,moves)}
  item.form(state.shape);changed=true;draw()
 }
 function startMark(c,hit){
  if(!hit?.exterior)return
  if(state.marks.length>=1024||total+2>120000){
   message='Your pot is full of art! Undo a mark or fire it now.'
   return
  }
  const mark=markAt({tool,ink,size},state.shape,hit)
  state={...state,marks:[...state.marks,mark]}
  total+=2;c.mark=mark;changed=true;item.dab(mark);draw()
 }
 function begin(id,hit,pos,source='pointer'){
  if(mode==='kiln'||mode==='ready'||contacts.has(id)||contacts.size>=2)return false
  if(!contacts.size){base=state;section=state.shape;message=''}
  const c={kind:hit?mode:'turn',source,pos,x:pos.x,y:pos.y,last:pos.x,v:hit?.v,start:pos.r}
  contacts.set(id,c)
  if(c.kind==='shape'){
   highlight();feedback?.()
   c.lift=0;c.delta=source==='finger'?-.006:source==='pinch'?0:-.019
   if(source!=='pinch')shapeNow()
  }else if(c.kind==='paint'){
   if(hit.exterior)startMark(c,hit)
   else {message='Try the outside of the pot.';refresh()}
  }
  return true
 }
 function move(id,pos,hit){
  const c=contacts.get(id)
  if(!c||!pos)return
  if(c.kind==='turn'){
   turn(clamp((pos.x-c.last)*7.5,-1.65,1.65));c.last=pos.x
  }else if(c.kind==='shape'){
   if(Math.hypot(pos.x-c.pos.x,pos.y-c.pos.y,(pos.r||0)-(c.pos.r||0))<.00048)return
   c.pos=pos
   if(c.source==='pointer'){
    pull(c,pos.x,pos.y)
   }else{
    const d=pos.r-c.start
    if(c.source==='finger'){
     // With open fingers only pressure matters. Closing around clay
     // switches to a pinch and allows pulling it out and up.
     c.delta=Math.min(c.delta,d-(c.restart?0:.006))
    }else{
     c.delta=Math.sign(d)*Math.max(0,Math.abs(d)-.002)
     const rise=pos.y-c.y
     c.lift=Math.sign(rise)*Math.max(0,Math.abs(rise)-.003)
    }
   }
   shapeNow()
  }else if(c.kind==='paint'){
   if(!hit?.exterior){if(isPen(tool))c.mark=null;return}
   if(!c.mark){startMark(c,hit);return}
   if(isPen(tool)){
    if(total+2<=120000&&extend(c.mark,hit)){total+=2;item.dab(c.mark);draw()}
   }else{
    // Drag a stamp or border to position it before letting go.
    const m=c.mark
    if(Math.abs(m.path[0]-hit.u)+Math.abs(m.path[1]-hit.v)<.002)return
    Object.assign(m,markAt({tool,ink,size},state.shape,hit))
    item.paintAll(state.marks);draw()
   }
  }
 }
 function reset(kind){
  finish()
  state={shape:startingShape(kind),marks:[]};past.length=future.length=0
  tool='brush';mode='shape';message=''
  item.fire(0);redraw();refresh()
 }
 redraw()
 return {
  get state(){return view()},get mode(){return mode},
  begin,move,end,finish,commit,reset,gesture:id=>contacts.get(id),
  get active(){return !!contacts.size},
  ready(saved){mode='ready';message=saved?'':'Find it at Maker Station on this visit. Storage is off.';past.length=future.length=0;refresh()},
  repaint(){item.paintAll(state.marks)}
 }
}
