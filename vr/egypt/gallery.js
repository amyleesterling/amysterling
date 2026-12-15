import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
import {relics,families} from './relics.js?v=12'
import {artisan} from './workshop.js?v=12'

// The outer cases sit in the bays beyond the second colonnade. All fifteen
// bays open toward the central aisle. Right and left are from the entrance.
function bay(section){
 const side=section%2===0?-1:1
 const x=side*(section<10?13.4:21.74)
 const z=section<10?-4.1-7.25*Math.floor(section/2):-5.8-13.46*Math.floor((section-10)/2)
 return {side,x,z,yaw:-side*Math.PI/2}
}
function position(item){
 const {side,x,z,yaw}=bay(item.section)
 const rear=item.slot>4
 return {x:x+side*(rear?.347:-.372),y:rear?1.291:.803,z:z+side*(item.slot%5-2)*.929,yaw}
}
export function atTable(index,portrait){
 const item=relics[index],{side,x,yaw}=bay(item.section)
 const {z}=position(item)
 return [x-side*(portrait?1.97:2.25),z,yaw,-(item.slot<5?.292:.094)]
}
export function collection(scene,m,tools){
 const create=artisan(tools.texture)
 const {pick,block,ao}=tools
 const groups=[]
 for(let section=0;section<families.length;section++){
  const {side:s,x,z,yaw}=bay(section)
  const tint=['navy','wine','teal'][section%3]
  const label=families[section]
  const tray=new T.Group()
  tray.name=label
  scene.add(tray)
  groups.push({tray,x,z})
  const plank=(k,u,v,w,a,b,c)=>m.box(k,x-w*s,v,z+u*s,c,b,a)
  const panel=(k,v,w,h)=>m.panel(k,x-w*s,v,z,4.87,h,4,yaw)
  plank('ebony',0,.692,0,4.996,.181,1.52)
  plank('teak',0,1.033,-.362,4.947,.463,.769)
  for(const [v,w,b] of [[.803,.387,.748],[1.291,-.362,.79]]){
   plank(tint,0,v-.013,w,4.96,.026,b)
   for(const sign of [-1,1])plank('gold',0,v-.023,w+sign*b*.496,5,.039,.021)
  }
  panel('petals',.685,.762,.125)
  panel('rosettes',1.025,.024,.19)
  for(const a of [-2.302,0,2.302]){
   for(const b of [-.59,.59]){
    const t=x-b*s,u=z+a*s
    m.shaft('teak',t,.317,u,.066,.64,.093,12)
    for(const y of [.064,.572])m.shaft('gold',t,y,u,.099,.092,.097,12)
    ao(t,0,u,.46,.46)
   }
  }
  block(x,z,1.53,5)
  ao(x,0,z,3.21,7.65)
  m.finish(label+' display')
  // Batch the small craft pieces. The sculpted pieces already share an
  // atlas with separate geometry for view frustum culling.
  const parts=[]
  let material
  for(const item of relics.slice(section*10,section*10+10)){
   const art=create(item,false)
   if(!art)continue
   const {x:a,y:b,z:c}=position(item)
   const scale=(item.slot<5?.475:.576)/Math.max(...art.extent)
   const [w,h,d]=art.extent.map(r=>r*scale)
   art.scale.setScalar(scale)
   art.rotation.y=yaw
   art.position.set(a,b,c)
   if(art.isMesh){
    art.updateMatrix()
    parts.push(art.geometry.applyMatrix4(art.matrix))
    material=art.material
   }else tray.add(art)
   ao(a,b,c,Math.min(.745,d*1.68+.16),Math.min(.839,w*1.67+.17))
   const hit=pick(a,b+Math.max(.111,h)*.5,c,Math.max(.23,d),Math.max(.111,h)+.029,Math.max(.43,w+.059),item.title,item.detail)
   hit.userData.relic=item.index
  }
  if(parts.length){
   const mesh=new T.Mesh(mergeGeometries(parts),material)
   mesh.name=label+' · inlaid work'
   mesh.castShadow=mesh.receiveShadow=true
   tray.add(mesh)
  }
 }
 return pos=>{
  for(const {tray,x,z} of groups)tray.visible=(pos.x-x)**2+(pos.z-z)**2<43*43
 }
}
