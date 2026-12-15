// The garden's smaller stops share the palace collection and its high-detail
// inspection meshes. Only the vine canopy and fresh fruit need new geometry.
import * as T from './three.module.min.js'
import {masonry,seedRandom,patch} from './masonry.js?v=14'
import {artisan} from './workshop.js?v=14'
import {relics} from './relics.js?v=14'

const {PI,cos,sin}=Math
const y=-2.24,x=-12.91,z=39
const animals=['gazelle','ibis','duck','frog','hare','turtle','goose','hedgehog']
export const natureViews=[[-8.187,z,PI/2,.124],[-1.814,13.037,2.413,-.156]]
function littleStatues(parent,m,tools){
 const {ao,block,shade,pick,stock,texture}=tools,craft=artisan(texture)
 for(let row=0;row<4;row++)for(const side of [-1,1]){
  const id=animals[row*2+(side>0?1:0)]
  const item=relics.find(q=>q.id===id),animal=craft(item,false)
  if(!animal)continue
  const a=side*3.616,c=[14.976,37.018,40.973,65.231][row]
  const top=y+.867
  m.box('wall',a,y+.077,c,.843,.173,.843)
  m.box('royal',a,y+.195,c,.736,.076,.736)
  m.box('alabaster',a,y+.481,c,.664,.519,.664)
  m.box('gold',a,y+.726,c,.686,.041,.686)
  m.box('ebony',a,y+.801,c,.816,.132,.816)
  for(const angle of [0,PI,PI/2,-PI/2]){
   m.panel('lotus',a+.338*sin(angle),y+.474,c+.338*cos(angle),.567,.139,1,angle)
  }
  block(a,c,.78,.78);ao(a,y+.022,c,1.78,1.78)
  const scale=.613/Math.max(...animal.extent)
  const [w,h,d]=animal.extent.map(q=>q*scale)
  animal.scale.setScalar(scale);animal.rotation.y=-side*PI*.64
  animal.position.set(a,top,c)
  const contact=shade(a,top,c,d*1.62+.118,w*1.39+.136)
  parent.add(animal,contact)
  const hit=pick(a,top+h*.5,c,Math.max(.39,d+.1),Math.max(.23,h+.069),Math.max(.379,w+.096),item.title,item.detail)
  hit.userData.relic=item.index
  stock(hit,animal,contact,{garden:true,fine:true})
 }
 m.finish('Garden animal trail')
}

// A five-lobed leaf with a serrated edge, fine secondary veins and a
// shallow fold. The same alpha-tested blade is instanced over the trellis.
function vineLeaf(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=384
 const c=canvas.getContext('2d'),rnd=seedRandom(47)
 const path=new Path2D()
 path.moveTo(192,320)
 for(let s of [-1,1]){
  const points=[[0,320],[47,346],[77,319],[80,284],[105,291],[137,259],[147,194],[120,183],[161,154],[169,79],[111,79],[66,111],[77,74],[0,14]]
  if(s===1)points.reverse()
  for(let j=1;j<points.length;j++){
   const [p,q]=points[j-1],[a,b]=points[j]
   const count=Math.ceil(Math.hypot(p-a,q-b)/11)
   for(let v=1;v<=count;v++){
    const u=v/count,t=u-.44/count
    path.lineTo(192+s*(p+(a-p)*t),q+(b-q)*t)
    path.lineTo(192+s*(p+(a-p)*u+rnd()*5),q+(b-q)*u-rnd()*6)
   }
  }
 }
 path.closePath()
 const g=c.createLinearGradient(0,18,0,342)
 g.addColorStop(0,'#c0d877');g.addColorStop(.64,'#80ab4c');g.addColorStop(1,'#688c39')
 c.fillStyle=g;c.fill(path)
 c.clip(path)
 for(let j=0;j<4600;j++){
  c.fillStyle=j%2?'#a7b74166':'#273f171c'
  c.fillRect(rnd()*384,rnd()*384,1+rnd()*4,1+rnd()*3)
 }
 function vein(a,b,w){
  c.beginPath();c.moveTo(...a);c.lineTo(...b)
  c.lineWidth=w;c.strokeStyle='#f9ed83a8';c.stroke()
 }
 for(const [a,b] of [[-149,94],[-141,211],[-77,318],[0,17],[149,94],[141,211],[77,318]]){
  vein([192,320],[192+a,b],2.11)
  for(let i=2;i<12;i++){
   const t=i/13,k=i%2===0?1:-1
   const p=192+a*t,q=320+(b-320)*t
   vein([p,q],[p+a*.119+k*23,q+(b-320)*.117+k*a*.182],1.096)
  }
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const blade=patch(4,5,(u,v)=>[u-.5,v-.185,.18*(u-.5)**2-.202*v**2+.034*Math.abs(u-.5)])
 const material=new T.MeshStandardMaterial({map:tex,alphaTest:.42,roughness:.698,side:T.DoubleSide,emissive:0x0e1704})
 material.alphaToCoverage=true
 return {blade,material}
}
function arborFruit(rnd){
 const mat=new T.MeshStandardMaterial({roughness:.43,envMapIntensity:.79})
 const dummy=new T.Object3D(),col=new T.Color()
 function grapes(items,full=false){
  const count=items.length*36
  const group=new T.InstancedMesh(new T.SphereGeometry(1,full?14:7,full?10:5),mat,count)
  let index=0
  for(const [a,b,c,gold] of items){
   for(let i=0;i<36;i++){
    const v=i/36,h=v**1.38
    const r=(.078-.061*h)*(.88+.24*rnd()),angle=i*2.39996
    const size=.027+rnd()*.01
    dummy.position.set(a+cos(angle)*r,b-h*.296,c+sin(angle)*r+.05*h)
    dummy.scale.set(size,size*1.149,size)
    dummy.updateMatrix()
    col.setHSL(gold?.193+rnd()*.047:.772+rnd()*.111,gold?.491:.393,(gold?.235:.06)*(.7+.78*rnd()))
    group.setMatrixAt(index,dummy.matrix);group.setColorAt(index++,col)
   }
  }
  group.computeBoundingSphere()
  group.castShadow=group.receiveShadow=true
  return group
 }
 return grapes
}
function pergola(arbor,m,tools,rnd){
 const {ao,block,shade,stock,pick}=tools
 const top=y+3.262,ext=2.266
 const bunch=arborFruit(rnd),canes=[],fruit=[]
 for(const s of [-1,1]){
  const a=x+s*ext
  for(const dir of [-1,1]){
   const c=z+dir*1.662
   m.box('limestone',a,y+.156,c,.579,.376,.579)
   m.shaft('teak',a,y+1.726,c,.14,2.91,.109,16)
   m.shaft('teal',a,y+.568,c,.145,.446,.139,16)
   m.shaft('inlay',a,top-.289,c,.128,.336,.253,16,'reed',2)
   m.box('ebony',a,top-.054,c,.506,.182,.501)
   block(a,c,.524,.524);ao(a,y+.006,c,1.776,1.827)
   for(const h of [.339,.758,2.612,2.759,3.138])m.shaft('gold',a,y+h,c,h<2?.155:.147,.054)
   for(const d of [1,-1]){
    const nodes=Array.from({length:16},(_,i)=>{
     const phi=i*.727+d*2.313
     return [a+.172*sin(phi),y+.403+i*.192,c+.178*cos(phi)]
    })
    m.curve('ebony',nodes,.018,32)
   }
   canes.push([a,c])
  }
  m.box('teak',x,top+.067,z+s*1.662,5.942,.19,.231)
  m.box('teak',a,top+.188,z,.284,.192,4.568)
  m.panel('rosettes',a+s*.147,top+.184,z,4.459,.146,6,s*PI/2)
 }
 for(let j=0;j<19;j++){
  const a=x-2.704+j*.3
  m.bar('teak',[a,top+.191,z-2.025],[a,top+.191,z+2.025],.051,.044,10)
  if(j%2===0){
   const nodes=Array.from({length:11},(_,i)=>[a+.132*sin(i*2.611),top+.271+.063*cos(i*2),z-2.211+i*.441])
   m.curve('ebony',nodes,.027,22)
   for(let i=0;i<3;i++){
    const c=z-1.768+i*1.418+rnd()*.692,h=top-.061-rnd()*.396
    fruit.push([a,h,c,rnd()<.26])
    m.bar('teak',[a,top+.22,c],[a,h-.061,c],.015,.009,6)
   }
  }
 }
 for(let j=0;j<14;j++)m.bar('teak',[x-2.829,top+.263,z-1.941+j*.296],[x+2.856,top+.263,z-1.941+j*.296],.029,.032,7)
 const collection=bunch(fruit)
 arbor.add(collection)
 const {blade,material}=vineLeaf()
 const leaves=new T.InstancedMesh(blade,material,1220)
 leaves.castShadow=leaves.receiveShadow=true
 const leaf=new T.Object3D()
 for(let i=0;i<leaves.count;i++){
  const [a,c]=canes[i%4]
  const w=.211+rnd()*.236
  if(i<156){
   leaf.position.set(a+.166*sin(i*.367),y+.506+rnd()*2.543,c+.186*cos(i*.358))
   leaf.rotation.set(2.5+rnd()*.7,rnd()*6,.5-rnd(),'YXZ')
  }else{
   const edge=i<392
   leaf.position.set(x+(edge?Math.sign(sin(i))*(2.48+rnd()*.244):rnd()*5.564-2.782),top+(edge?.34-rnd()*.64:.219+rnd()*.188),z+rnd()*4.04-2.02)
   leaf.rotation.set((edge?2.041:1.09)+rnd()*.981,PI*2*rnd(),.69-rnd()*1.43,'YXZ')
  }
  leaf.scale.setScalar(w);leaf.updateMatrix();leaves.setMatrixAt(i,leaf.matrix)
  leaves.setColorAt(i,new T.Color().setHSL(.186+rnd()*.093,.298,.337+rnd()*.439))
 }
 leaves.computeBoundingSphere();arbor.add(leaves)
 pick(x,top-.174,z,5.73,1.123,4.223,'A roof of grape leaves','Leaves screen out the hot sun but let in a breeze. In ancient Egypt, people trained grapevines over wooden supports. They ate grapes fresh or dried them into raisins.')

 // A low seat and a tray of harvest samples on the two sides of the walk.
 const seat=z+1.684,tray=z-1.642
 for(const c of [seat,tray]){
  const high=c===tray?.773:.472,w=c===tray?2.298:2.863
  for(const s of [-1,1])for(const d of [-1,1]){
   m.shaft('teak',x+s*(w/2-.153),y+high*.498,c+d*.212,.068,high,.062,12)
   m.shaft('copper',x+s*(w/2-.153),y+.063,c+d*.212,.071,.114,.063,12)
  }
  m.box('teak',x,y+high-.079,c,w,.15,.696)
  m.box(c===tray?'teal':'wine',x,y+high+.018,c,w,.046,.694)
  for(const d of [-1,1])m.panel('rosettes',x,y+high-.083,c+d*.353,w-.02,.107,4,d===1?0:PI)
  block(x,c,w,.71);ao(x,y+.018,c,w*1.51,1.311)
 }
 for(const s of [-1,1])m.box('teak',x+1.382*s,y+.591,seat,.118,.448,.713)
 const serve=y+.814
 for(const sign of [-1,1]){
  const a=x+sign*.69
  m.shaft('alabaster',a,serve+.026,tray,.211,.051,.249,32)
  m.ring('gold',a,serve+.061,tray,.245,.012)
  const grapes=bunch([[0,0,0,sign>0]],true)
  grapes.position.set(a+.13,serve+.164,tray)
  grapes.rotation.z=-PI*.5
  const contact=shade(a,serve+.051,tray,.485,.352)
  arbor.add(grapes,contact)
  const hit=pick(a,serve+.171,tray,.412,.287,.276,sign>0?'Green grapes':'Purple grapes','All the grapes in one bunch grow from tiny flowers. Can you see which way they hang on the vines above your head?')
  stock(hit,grapes,contact,{garden:true})
 }
 const cup=relics.find(q=>q.id==='goblet'),model=artisan(tools.texture)(cup)
 model.scale.setScalar(.287/Math.max(...model.extent))
 model.position.set(x,serve,tray)
 const contact=shade(x,serve,tray,.487,.45)
 arbor.add(model,contact)
 const hit=pick(x,serve+.153,tray,.283,.317,.287,cup.title,cup.detail)
 hit.userData.relic=cup.index;stock(hit,model,contact,{garden:true})
 m.finish('Vine arbor')
 return pos=>{
  const d=Math.hypot(pos.x-x,pos.z-z)
  collection.visible=d<18
  leaves.count=d>25?627:1220
 }
}

export function gardenWalk(park,tools){
 const rnd=seedRandom(55721)
 const arbor=new T.Group()
 arbor.name='Shade of the vines'
 park.add(arbor)
 littleStatues(park,masonry(park,tools.texture,rnd),tools)
 const update=pergola(arbor,masonry(arbor,tools.texture,rnd),tools,rnd)
 return pos=>{arbor.visible=pos.z>-7;update(pos)}
}
