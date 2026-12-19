// A short row below the horizon, independent of the browser's HTML controls.
// Keep a stable bearing during small head motions so targets stay easy to hit.
import * as T from './three.module.min.js'

import {design,freeJewel,necklace,palette} from './jewels.js?v=14'

export function createNavigation(rig,{toggleSound,soundOn,action,destination,previous,next,exit,stepBack,changeView,ride,viewLabel='View'}){
 const root=new T.Group(),bar=new T.Group()
 rig.add(root);root.add(bar)
 bar.position.set(0,-.57,-1.48)
 bar.rotation.x=-.35
 let buttons=[]
 let tag,subtitle,sound,expires=0,turnStart=null,initial=true
 // Repaint one surface for each frequently changing caption or pickup tip.
 // Do not create/dispose GPU textures on every pinch.
 const messages=new Map()
 function tile(text,sub,width,height,gold,key){
  const previous=messages.get(key)
  const c=previous?.material.map.image||document.createElement('canvas')
  if(!previous){c.width=Math.round(width*1400);c.height=Math.round(height*1400)}
  const g=c.getContext('2d'),w=c.width,h=c.height
  g.clearRect(0,0,w,h)
  g.fillStyle=gold?'#ffd584':'#19242bf2';g.strokeStyle='#ffda96';g.lineWidth=5
  g.beginPath();g.roundRect(4,4,w-8,h-8,h*.36);g.fill();g.stroke()
  g.fillStyle=gold?'#211509':'#ffefd0';g.textAlign='center';g.textBaseline='middle'
  g.font='bold '+Math.floor(h*.38)+'px Arial';g.fillText(text,w*.5,h*(sub?.35:.5),w*.85)
  if(sub){g.font='bold '+Math.floor(h*.24)+'px Arial';g.fillText(sub,w*.5,h*.73,w*.85)}
  if(previous){
   previous.material.map.needsUpdate=true
   bar.add(previous)
   return previous
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false})
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),mat)
  if(key){mesh.userData.reusable=true;messages.set(key,mesh)}
  mesh.renderOrder=1000;bar.add(mesh)
  return mesh
 }
 function add(text,sub,width,fn,gold=false){
  const mesh=tile(text,sub,width,.146,gold)
  mesh.name=text;mesh.userData.click=fn
  if(stepBack&&fn===stepBack)mesh.userData.stepBack=true
  buttons.push(mesh)
 }
 add(exit?'Exit VR':stepBack?'Previous':'← Back','',.244,previous)
 if(changeView)add(ride?.buttons.secondary||viewLabel,'',ride||viewLabel.length>5 ? .278 : .22,changeView)
 if(stepBack)add('Step back','',.302,stepBack)
 const split=buttons.length
 if(ride)add(ride.buttons.primary,ride.buttons.sub,.354,next,true)
 else add(action+(action==='Next'?' →':''),action==='Play again'?'':destination,.322,next,true)
 const soundTitle=()=>soundOn()?'Mute':'Sound'
 if(toggleSound){
  add(soundTitle(),'',.218,toggleSound)
  sound=buttons.at(-1)
 }
 // Keep the central line of sight clear for low market jars and ground
 // targets. A pinch at a jar must not hit Next at the same depression angle.
 const widthOf=group=>group.reduce((v,b)=>v+b.geometry.parameters.width+.028,-.028)
 let x=stepBack?-.29-widthOf(buttons.slice(0,split)):-widthOf(buttons)/2
 for(const [i,b] of buttons.entries()){
  if(stepBack&&i===split)x=.29
  const w=b.geometry.parameters.width
  b.position.x=x+w/2;x+=w+.028
 }
 const travelButtons=buttons
 let inspection=null
 // The buttons keep the same height and aiming distance in the collection.
 // The object stays at eye level, so children need not reach up to a high shelf.
 function closeStudy(){
  if(!inspection)return
  inspection.remove()
  inspection=null
  for(const mesh of buttons)remove(mesh)
  buttons=travelButtons
  for(const mesh of buttons)mesh.visible=true
  if(tag){remove(tag);tag=null}
 }
 function study({index,items,show}){
  closeStudy()
  for(const mesh of buttons)mesh.visible=false
  buttons=[]
  let object=null,seq=0
  const holder=new T.Group()
  holder.name='Treasure in hand'
  holder.position.set(0,.008,-.91)
  root.add(holder)
  const clear=()=>{
   seq++
   if(object){
    holder.remove(object)
    // Collection sculptures share the scene's GPU buffers. Hand-crafted
    // objects have a one-off geometry and material just for this inspection.
    if(object.isMesh){object.geometry.dispose();object.material.dispose()}
    object=null
   }
  }
  inspection={remove(){clear();holder.removeFromParent()}}
  const label=text=>{
   if(tag)remove(tag)
   tag=tile(text,'',1.041,.103,false)
   tag.position.y=.159;expires=Infinity
  }
  async function view(change){
   clear()
   const ticket=seq
   index=(index+change+items.length)%items.length
   const item=items[index]
   label('Opening '+item.title+'…')
   try{
    const art=await show(item,()=>ticket===seq)
    if(seq!==ticket)return
    if(!art)throw Error('missing')
    object=art
    const size=.44/Math.hypot(...art.extent)
    art.scale.setScalar(size)
    art.position.y=-art.extent[1]*size*.5
    art.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
    holder.rotation.set(art.extent[1]/Math.max(...art.extent)<.34?.74:.172,.4,0,'XYZ')
    holder.add(art)
    label((index+1)+' / '+items.length+'    '+item.title)
   }catch{
    if(seq===ticket)label('Couldn’t load this treasure. Try the next one.')
   }
  }
  add('←','',.163,()=>view(-1))
  add('Turn','',.206,()=>{holder.rotation.y+=Math.PI/4})
  add('Tilt','',.181,()=>{holder.rotation.x+=Math.PI/6})
  add('→','',.163,()=>view(1))
  add('Done','',.21,closeStudy,true)
  let left=-buttons.reduce((v,b)=>v+b.geometry.parameters.width+.024,-.024)/2
  for(const b of buttons){
   const w=b.geometry.parameters.width
   b.position.x=left+w/2;left+=w+.024
  }
  view(0)
 }
 // Readable, head-height notes use the same projection and target row
 // as the inspection viewer. No DOM overlays are required in a headset.
 function profile(info,close,act,hear){
  closeStudy()
  for(const b of buttons)b.visible=false
  buttons=[]
  const card=tile('','',1.052,.613,false)
  bar.remove(card);root.add(card)
  card.position.set(0,.026,-1.43)
  const c=card.material.map.image,g=c.getContext('2d'),w=c.width,h=c.height
  g.clearRect(0,0,w,h)
  g.beginPath();g.roundRect(6,6,w-12,h-12,44)
  g.fillStyle='#062630f5';g.strokeStyle='#7fe7e0';g.lineWidth=5;g.fill();g.stroke()
  g.textAlign='left'
  g.font='bold 34px Arial';g.fillStyle='#a7fbf4';g.fillText(info.source.toUpperCase(),74,92,w-152)
  g.font='bold 74px Georgia';g.fillStyle='#ffdc93';g.fillText(info.title,74,193,w-152)
  g.font='48px Arial';g.fillStyle='#f5ffff'
  let line='',y=304
  for(const word of info.body.split(' ')){
   if(g.measureText(line+word).width>w-162){g.fillText(line,74,y);line='';y+=68}
   line+=word+' '
  }
  g.fillText(line,74,y)
  if(info.phrase){
   g.fillStyle='#a7fbf4';g.font='bold 44px Arial'
   g.fillText(info.phrase.reading,74,h-134,w-152)
   g.fillStyle='#ffdc93';g.fillText(info.phrase.meaning,74,h-73,w-152)
   add('Hear','Egyptian',.29,hear)
  }
  card.material.map.needsUpdate=true
  inspection={card,dismiss:close,remove:()=>remove(card)}
  if(act)add(info.label,'',.363,()=>{close();act()})
  add('Done','',.246,close,true)
  let left=-widthOf(buttons)/2
  for(const b of buttons){
   const w=b.geometry.parameters.width
   b.position.x=left+w/2;left+=w+.028
  }
 }
 function beads(){
  closeStudy()
  for(const mesh of buttons)mesh.visible=false
  buttons=[]
  const work=design()
  let object=null
  function refresh(message){
   if(object)freeJewel(object)
   object=necklace(work.beads,true)
   object.position.set(0,.059,-.914);object.scale.setScalar(1.17)
   object.traverse(m=>{m.castShadow=false;m.receiveShadow=false})
   root.add(object)
   if(tag)remove(tag)
   tag=tile(message||(!work.beads.length?'Choose a bead to start':work.full?'Ready to keep':work.beads.length+' / 24   ·   Repeat to finish'),'',.96,.093,false)
   tag.position.y=.338;expires=Infinity
  }
  inspection={remove(){if(object)freeJewel(object)}}
  for(let i=0;i<palette.length;i++){
   const [name,color]=palette[i]
   add(name,'',.211,()=>{if(work.full)return refresh('Use Undo or Clear to change it');work.add(i);refresh()})
   const button=buttons.at(-1)
   button.position.set((i-2.5)*.229,.18,0)
   const canvas=button.material.map.image,g=canvas.getContext('2d')
   g.fillStyle='#'+color.toString(16).padStart(6,'0')
   g.strokeStyle='#ffedbb';g.lineWidth=2
   g.beginPath();g.roundRect(canvas.width*.23,canvas.height*.73,canvas.width*.54,canvas.height*.152,16);g.fill();g.stroke()
   button.material.map.needsUpdate=true
  }
  for(const [label,method] of [['Undo','undo'],['Clear','clear'],['Repeat','repeat']]){
   add(label,'',.214,()=>{work[method]();refresh()})
  }
  add('Keep it','',.258,()=>{
   if(!work.beads.length)return refresh('Choose a bead first')
   work.save();refresh('Saved for Maker Station')
  },true)
  add('Done','',.21,closeStudy)
  for(let j=6;j<buttons.length;j++)buttons[j].position.x=(j-8)*.256
  refresh()
 }
 function remove(mesh){
  mesh.removeFromParent()
  if(mesh.userData.reusable)return
  mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()
 }
 const facing=new T.Vector3()
 return {
  working(working){root.visible=!working},
  update(camera,now,controllers,raycaster){
   if(!root.visible)return
   if(sound&&sound.name!==soundTitle()){
    const spare=tile(soundTitle(),'',.218,.146,false)
    sound.material.map.dispose();sound.material.dispose()
    sound.material=spare.material;sound.name=soundTitle()
    spare.removeFromParent();spare.geometry.dispose()
   }
   if(tag&&now>=expires){remove(tag);tag=null}
   root.position.copy(camera.position)
   facing.set(0,0,-1).applyQuaternion(camera.quaternion)
   const yaw=Math.atan2(-facing.x,-facing.z)
   const turned=Math.cos(yaw-root.rotation.y)<.25&&Math.abs(facing.y)<.8
   if(!turned)turnStart=null
   else turnStart??=now
   if(initial||(turned&&now-turnStart>600)){
    root.rotation.y=yaw;initial=false;turnStart=null
   }
   root.updateWorldMatrix(true,true)
   for(const b of buttons)b.scale.setScalar(1)
   for(const controller of controllers){
    if(!controller.visible)continue
    controller.updateWorldMatrix(true,false)
    raycaster.setFromXRController(controller)
    const hit=raycaster.intersectObjects(buttons,false)[0]
    if(hit)hit.object.scale.setScalar(1.07)
   }
  },
  study,closeStudy,profile,beads,
  get inspecting(){return !!inspection},
  hover(raycaster){if(!root.visible)return null;return raycaster.intersectObjects(buttons,false)[0]},
  select(raycaster){
   if(!root.visible)return false
   const hit=raycaster.intersectObjects(buttons,false)[0]
   if(!hit){
    if(!inspection)return false
    // A pinch beside a job card closes it without requiring a button.
    // Consume the pinch here so it cannot also move or select the scene.
    if(inspection.card&&!raycaster.intersectObject(inspection.card,false).length)inspection.dismiss()
    return true
   }
   hit.object.userData.click()
   return true
  },
  sailing({primary,sub:caption,secondary}){
   if(!ride||inspection)return
   for(const [b,text,sub,gold] of [[buttons[1],secondary,'',false],[buttons[2],primary,caption,true]]){
    const replacement=tile(text,sub,b.geometry.parameters.width,.146,gold)
    b.material.map.dispose();b.material.dispose()
    b.material=replacement.material;b.name=text
    replacement.removeFromParent();replacement.geometry.dispose()
   }
  },
  subtitle(line){
   if(subtitle){remove(subtitle);subtitle=null}
   if(tag)tag.position.y=stepBack||line?-.172:.155
   if(!line||inspection)return
   subtitle=tile(line.meaning,line.name+'   ·   '+(line.unavailable?'Audio unavailable':line.reading),1.12,.15,false,'translation')
   subtitle.name='Egyptian translation'
   subtitle.position.y=.17
  },
  message(text){
   if(inspection)return
   if(tag)remove(tag)
   tag=tile(text,'',.76,.115,false,'tip')
   tag.position.y=stepBack||subtitle?-.172:.155
   expires=performance.now()+2800
  },
  dispose(){
   closeStudy()
   for(const b of buttons)remove(b)
   if(tag)remove(tag)
   if(subtitle)remove(subtitle)
   for(const mesh of messages.values()){mesh.userData.reusable=false;remove(mesh)}
   messages.clear()
   root.removeFromParent()
  }
 }
}
