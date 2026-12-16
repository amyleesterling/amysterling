// The palettes stand beside the real market wheel. They share the web
// editor's commands, but need no DOM overlay during an immersive session.
import * as T from './three.module.min.js'
import {radius,names,clamp} from './clay-profile.js?v=20'
import {inks,signs,tools,sizes,toolSample} from './clay-paint.js?v=20'

const V=()=>new T.Vector3(),tau=Math.PI*2
const width=528,height=852
function palette(side,root){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const g=canvas.getContext('2d')
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const plane=new T.Mesh(new T.PlaneGeometry(.226,.226*height/width),
  new T.MeshBasicMaterial({map,toneMapped:false,transparent:true,alphaTest:.055}))
 root.add(plane)
 plane.position.set(side*.364,.258,.024)
 plane.rotation.set(-.285,-side*.625,0,'YXZ')
 plane.name=side<0?'Wheel tools':'Pot design'
 const buttons=[]
 function text(label,x,y,size,color='#fff6dd',limit=width-52){
  g.fillStyle=color;g.font='bold '+size+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(label,x,y,limit)
 }
 function rect(x,y,w,h,fill,stroke,r=24){
  g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=4
  g.beginPath();g.roundRect(x,y,w,h,r);g.fill();g.stroke()
 }
 function row(top,h,entries){
  const w=(width-36)/entries.length
  for(const [i,[cmd,label,style='']] of entries.entries()){
   const x=18+w*i+6,y=top+5,ww=w-12,hh=h-10,cx=x+ww/2,cy=y+hh/2
   const gold=style==='gold',on=style==='on',off=style==='off'
   rect(x,y,ww,hh,gold?'#ffd68b':on?'#775129':'#392f25',on||gold?'#ffda91':'#72604d',18)
   if(!off)buttons.push({cmd,x,y,w:ww,h:hh})
   const [type,value]=cmd.split(':')
   if(type==='ink'){
    g.fillStyle=inks[+value][1];g.strokeStyle='#ffe7b8';g.lineWidth=on?9:2
    g.beginPath();g.arc(cx,cy,hh*.35,0,tau);g.fill();g.stroke()
   }else if(type==='tool'&&value!=='brush'&&value!=='erase'){
    toolSample(g,value,cx,cy-14,hh*.71,hh*.65,'#ffe8b4')
    text(label,cx,y+hh-16,23,'#ffedcd',ww-12)
   }else text(label,cx,cy+1,32,gold?'#271604':off?'#ad9e8d':'#fff6dd',ww-18)
  }
 }
 function refresh({mode,shape,ink,tool,size,undo,redo}){
  buttons.length=0
  g.clearRect(0,0,width,height)
  rect(5,5,width-10,height-10,'#211b16f5','#c8a365',40)
  const cap=(label,y=53)=>text(label,width/2,y,36,'#ffd893')
  const line=(label,y)=>text(label,width/2,y,29,'#ffefd0')
  const selected=v=>v?'on':''
  const toolButton=(name,label=tools[name])=>['tool:'+name,label,selected(tool===name)]
  if(mode==='kiln'){cap('Firing your pot',height/2);map.needsUpdate=true;return}
  if(mode==='ready'){
   if(side<0){
    cap('3  ·  Fired')
    line('Your '+names[shape.kind]+' is ready!',181)
    line('Pinch it to pick it up.',284)
    line('Or point and hold the trigger.',346)
    line('Let go to put it back.',463)
    line('Find your latest pot',636)
    line('at Maker Station.',687)
   }else{
    cap('Well done!')
    line('Ready to try another?',218)
    row(354,137,[['new','New clay']])
    row(619,128,[['leave','Back to market','gold']])
   }
  }else if(side<0){
   if(mode==='shape'){
    cap('1  ·  Shape')
    line('Pick a starting shape',119)
    names.forEach((n,i)=>row(160+98*i,95,[['start:'+i,n[0].toUpperCase()+n.slice(1),selected(shape.kind===i)]]))
    row(479,101,[['smooth','Smooth the clay']])
   }else{
    cap('Paint colors')
    const colors=inks.map((_,i)=>['ink:'+i,'',selected(i===ink)])
    row(101,110,colors.slice(0,3));row(213,110,colors.slice(3))
    line(inks[ink][0],360)
    row(398,95,[toolButton('brush'),toolButton('erase')])
    row(495,92,[['size','Size · '+sizes[size]]])
   }
   row(611,104,[['undo','Undo',undo?'':'off'],['redo','Redo',redo?'':'off']])
   row(719,108,[['left','Turn left'],['right','Turn right']])
  }else if(mode==='shape'){
   cap('Potter’s wheel')
   line('Press in with a fingertip.',140)
   line('Pinch the clay and pull',207)
   line('out to widen, up to raise.',252)
   line('Use both hands if you like.',324)
   line('Or point and hold a trigger.',395)
   line('Pinch or select a button.',477)
   row(551,134,[['paint','Paint your pot  →','gold']])
   row(717,106,[['leave','Back to market']])
  }else{
   cap('2  ·  Signs & bands')
   row(87,114,[toolButton('ankh'),toolButton('eye','Eye'),toolButton('scarab')])
   row(205,114,[toolButton('lotus'),toolButton('owl'),toolButton('sun','Sun')])
   row(323,109,[toolButton('rim'),toolButton('water','Water')])
   row(436,109,[toolButton('petals','Lotus border'),toolButton('chain','Diamonds')])
   line(signs[tool]?signs[tool][0]+' · '+signs[tool][2]:tool==='brush'?'Touch the outside to draw.':tool==='erase'?'Rub to remove paint.':'Touch to wrap a band.',592)
   row(638,102,[['shape','← Shape'],['fire','Fire pot','gold']])
   row(743,88,[['leave','Back to market']])
  }
  map.needsUpdate=true
 }
 function at(u,v){
  const x=u*width,y=(1-v)*height
  return buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)?.cmd
 }
 return {plane,refresh,at,buttons,dispose(){plane.geometry.dispose();map.dispose();plane.material.dispose()}}
}

export function xrStudio(center,item,editor,lift){
 const root=new T.Group()
 root.position.copy(center);root.rotation.y=Math.PI/2
 root.name='Potter’s workshop'
 item.mesh.parent.add(root)
 const panels=[palette(-1,root),palette(1,root)]
 const screens=panels.map(p=>p.plane)
 const sessions=new Map(),p=V()
 const panelAt=(o,u,v)=>panels[screens.indexOf(o)].at(u,v)
 function target(ray){
  if(!ray)return null
  const panel=ray.intersectObjects(screens,false)[0]
  const hit=item.contact(ray)
  if(panel&&(!hit||panel.distance<hit.distance)){
   return {panel:true,distance:panel.distance,cmd:panelAt(panel.object,panel.uv.x,panel.uv.y)}
  }
  return hit
 }
 function planePoint(ray){
  if(!ray||Math.abs(ray.ray.direction.x)<.05)return null
  const t=(center.x-ray.ray.origin.x)/ray.ray.direction.x
  if(t<0||t>3)return null
  ray.ray.at(t,p)
  return {x:center.z-p.z,y:p.y-center.y}
 }
 function nearButton(tip){
  for(const {plane,at} of panels){
   plane.worldToLocal(p.copy(tip))
   if(Math.abs(p.z)>.043)continue
   const {width,height}=plane.geometry.parameters
   const cmd=at(.5+p.x/width,.5+p.y/height)
   if(cmd)return cmd
  }
 }
 function direct(tip){
  const {shape}=editor.state
  const x=center.z-tip.z,z=tip.x-center.x,y=tip.y-center.y
  const v=clamp((y-.004)/(shape.h-.004),0,1),r=Math.hypot(x,z)
  const u=T.MathUtils.euclideanModulo(.5+(Math.atan2(x,z)-item.mesh.rotation.y+Math.PI/2)/tau,1)
  return {pos:{x,y,r},contact:{u,v,exterior:true},gap:r-radius(shape,v),aligned:y>=-.004&&y<=shape.h+.012}
 }
 function cancel(s){
  editor.end(s);sessions.delete(s)
 }
 function tactile(s){
  s.source?.gamepad?.hapticActuators?.[0]?.pulse?.(.21,34)?.catch?.(()=>{})
 }
 function choose(s,ray,hit,cmd){
  if(cmd||hit?.panel){
   if(cmd||hit.cmd){tactile(s);editor.commit(cmd||hit.cmd)}
  }else if(editor.mode==='ready'){
   if(hit&&lift(s))tactile(s)
  }else{
   const pos=planePoint(ray)
   if(pos&&editor.begin(s,hit,pos))tactile(s)
  }
 }
 function trigger(s,ray,kind,down){
  if(down){
   if(sessions.has(s))return
   sessions.set(s,{kind})
   choose(s,ray,target(ray))
  }else if(sessions.get(s)?.kind===kind)cancel(s)
 }
 function frame(s,ray,tip){
  const hand=!!tip
  const slot=sessions.get(s)
  const d=hand?direct(tip):null
  const g=editor.gesture(s)
  const pinch=hand&&s.span<(slot?.pinched?.035:.021)
  const near=d?.aligned&&Math.abs(d.gap)<.047
  const hit=near||slot?.direct?null:target(ray)
  if(hand&&pinch&&!slot?.pinched){
   // Direct touch always wins over a ray hitting something behind the hand.
   if(near||g?.source==='finger'){
    if(editor.mode==='ready'){
     if(lift(s))tactile(s)
    }else if(g?.kind!=='paint'){
     editor.end(s);editor.begin(s,d.contact,d.pos,'pinch')
    }
    sessions.set(s,{pinched:true,direct:true})
   }else{
    editor.end(s);sessions.set(s,{pinched:true})
    choose(s,ray,hit,nearButton(tip))
   }
  }else if(slot?.pinched&&!pinch){
   cancel(s);sessions.set(s,{release:true})
  }else if(hand&&!pinch&&slot?.release){
   // Let go of the wall before making a new impression.
   if(!near)sessions.delete(s)
  }else if(g?.source==='pinch'){
   editor.move(s,d.pos,d.aligned&&Math.abs(d.gap)<.065?d.contact:null)
  }else if(g?.source==='finger'){
   if(!d.aligned||d.gap>.025||d.gap<-.102)cancel(s)
   else editor.move(s,d.pos,d.contact)
  }else if(g?.source==='pointer'){
   editor.move(s,planePoint(ray),hit?.panel?null:hit)
  }else if(editor.mode!=='ready'&&hand&&!slot&&d.aligned&&d.gap>=-.045&&d.gap<=.006){
   if(editor.begin(s,d.contact,d.pos,'finger'))sessions.set(s,{direct:true})
  }
  const pointing=ray&&!sessions.get(s)?.direct&&!near
  s.beam.visible=!!pointing
  s.dot.visible=!!(pointing&&hit)
  if(pointing){
   const size=hit?.distance??.8
   s.beam.scale.z=size;s.beam.material.opacity=hand?.24:.5
   s.dot.position.z=-Math.max(.005,size-.004);s.dot.scale.setScalar(.005)
  }
 }
 return {frame,trigger,cancel,
  show(){root.visible=true;root.updateWorldMatrix(true,true)},
  hide(){root.visible=false;sessions.clear();editor.finish()},
  refresh(state){for(const panel of panels)panel.refresh(state)},
  dispose(){root.removeFromParent();for(const a of panels)a.dispose();sessions.clear()}
 }
}
