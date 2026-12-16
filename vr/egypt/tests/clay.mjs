// No WebGL or browser required. Exercise both the profile and drawing history.
import assert from 'node:assert/strict'
import {startingShape,levels,press,pull,validProfile,radius} from '../clay-profile.js'
import {studio} from '../clay-studio.js'
import {signs,tools,inks,markAt,validMarks} from '../clay-paint.js'

let seed=2418
function rand(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return seed/4294967296
}
for(let kind=0;kind<3;kind++){
 let shape=startingShape(kind)
 const p=radius(shape,.5)
 for(const sign of [-1,1]){
  const contact={v:.5,x:sign*.06,y:.1}
  pull(contact,contact.x,.1)
  const indent=press(shape,[contact])
  assert(radius(indent,.5)<p-.01)
  pull(contact,sign*.1,.127)
  const widened=press(shape,[contact])
  assert(widened.h>shape.h)
  assert(radius(widened,.5)>p+.025)
 }
 for(let i=0;i<1200;i++){
  const contacts=Array.from({length:i%2+1},()=>({v:rand(),delta:rand()*.5-.25,lift:rand()*.32-.16}))
  shape=press(shape,contacts)
  assert(validProfile(shape))
  for(let j=1;j<=levels;j++)assert(Math.abs(shape.r[j]-shape.r[j-1])<2.36*shape.h/levels)
 }
 for(const tool of Object.keys(tools))for(let size=0;size<3;size++){
  const m=markAt({tool,ink:size,size},shape,{u:rand(),v:rand()})
  assert(validMarks([m]))
 }
}
assert(!validProfile({...startingShape(),h:NaN}))
assert(!validProfile({...startingShape(),r:[.11,.12]}))
assert(!validMarks([{tool:'constructor',path:[0,0],w:.1,h:.1,ink:1}]))
assert(!validMarks([{tool:'brush',path:[0,0,1],w:.1,h:.1,ink:0}]))
assert(!validMarks([{tool:'eye',path:[1,0],w:Infinity,h:.1,ink:1}]))
assert(!validMarks([{tool:'brush',path:[.5,1],w:.1,h:.1,ink:inks.length}]))
let fired=0,rotation=0
const noop=()=>{}
const edit=studio({guide:noop,form:noop,paintAll:noop,dab:noop,fire:noop},{
 refresh:noop,draw:noop,turn:a=>{rotation+=a},action:id=>{if(id==='fire')fired++}
})
const spot={u:.5,v:.5,exterior:true},at={x:.13,y:.15,r:.13}
const start=edit.state.shape
edit.begin(0,spot,at,'pinch')
edit.begin(1,{...spot,v:.8},at,'pinch')
edit.move(0,{...at,r:.161})
edit.move(1,{...at,r:.091})
const together=edit.state.shape
edit.end(0)
edit.move(1,{...at,r:.091})
assert.deepEqual(edit.state.shape,together)
edit.move(1,{...at,r:.087});edit.end(1)
assert(radius(edit.state.shape,.5)>radius(start,.5)+.023)
edit.commit('undo');assert.deepEqual(edit.state.shape,start)
edit.commit('redo')
assert(radius(edit.state.shape,.8)<radius(start,.8)-.03)
edit.commit('fire');assert.equal(fired,0)
edit.commit('paint')
for(const tool of Object.keys(signs)){
 edit.commit('tool:'+tool)
 edit.begin(1,spot,at)
 edit.move(1,at,{...spot,u:.97})
 edit.end(1)
}
assert.equal(edit.state.marks.length,6)
assert.equal(edit.state.marks[0].path[0],.97)
edit.commit('tool:brush')
edit.begin(1,{...spot,u:.99},at);edit.move(1,at,{...spot,u:.01});edit.end(1)
assert.equal(edit.state.marks.at(-1).path.length,4)
const marks=structuredClone(edit.state.marks)
edit.commit('shape');edit.commit('start:1')
assert.deepEqual(edit.state.marks,marks)
edit.commit('paint');edit.commit('left')
assert(rotation<0)
edit.commit('fire');edit.commit('fire');assert.equal(fired,1)
edit.ready(true);edit.commit('undo')
assert.deepEqual(edit.state.marks,marks)
assert(!edit.begin(1,spot,at))
console.log('PASS 3,600 pressure combinations, bounds, two-hand undo, six signs, paint history and the firing lock.')

import {vessel} from '../clay-vessel.js'
import * as T from '../three.module.min.js'
// Geometry can be verified without rendering the CanvasTexture.
globalThis.document={createElement:()=>({getContext:()=>({})})}
const model=vessel(()=>new T.Texture())
delete globalThis.document
const point=new T.Vector3(),normal=new T.Vector3()
for(let kind=0;kind<3;kind++){
 let shape=startingShape(kind)
 for(let i=0;i<12;i++){
  model.form(shape)
  const geo=model.mesh.geometry,attrs=geo.attributes
  const rows=attrs.position.count/97
  for(let j=0;j<attrs.position.count;j++){
   point.fromBufferAttribute(attrs.position,j)
   normal.fromBufferAttribute(attrs.normal,j)
   assert(geo.boundingBox.containsPoint(point)&&geo.boundingSphere.containsPoint(point))
   assert(Math.abs(normal.length()-1)<.0001)
   if(j<rows){
    const last=attrs.position.count-rows+j
    assert(point.distanceTo(new T.Vector3().fromBufferAttribute(attrs.position,last))<.000001)
    assert(normal.distanceTo(new T.Vector3().fromBufferAttribute(attrs.normal,last))<.000001)
   }
  }
  const ray=new T.Raycaster(new T.Vector3(0,.5*shape.h,1),new T.Vector3(0,0,-1))
  const hit=model.contact(ray)
  assert(hit?.exterior&&Math.abs(hit.u-.5)<.001)
  shape=press(shape,[{v:rand(),delta:rand()*.4-.2,lift:rand()*.27-.135}])
 }
}
console.log('PASS vertex bounds, normals, UV seams and picking across 36 shapes.')
