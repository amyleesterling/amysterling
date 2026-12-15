import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
import {soundEffect} from './music.js?v=13'
const V=(...p)=>new T.Vector3(...p),{PI,cos,sin}=Math
export const palette=[
 ['Faience',0x24d1cc],['Lapis',0x2449ab],['Gold',0xf2b84b],['Carnelian',0xca3e19],['Calcite',0xffebbb],['Malachite',0x158b61]
]
const key='sophieGizaKeepsakes1'
export const souvenirs={pendant:false,strand:[]}
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved?.pendant===true)souvenirs.pendant=true
 if(Array.isArray(saved?.strand))souvenirs.strand=saved.strand.filter(i=>Number.isInteger(i)&&i>=0&&i<6).slice(0,24)
}catch{}
export function remember(item,pattern=[]){
 if(item==='strand')souvenirs.strand=pattern.slice(0,24)
 else if(item==='pendant')souvenirs.pendant=true
 try{localStorage.setItem(key,JSON.stringify(souvenirs))}catch{}
 window.dispatchEvent(new Event('egypt-keepsake'))
 soundEffect('gift')
}
function goldsmith(){
 const pieces={}
 function add(k,geo){(pieces[k]??=[]).push(geo);return geo}
 function bead(k,p,r,axis){
  const g=new T.SphereGeometry(1,24,16)
  if(k===0||k===4||k===1){
   const a=g.attributes.position
   for(let i=0;i<a.count;i++){
    const y=a.getY(i)
    a.setY(i,Math.tanh(y*1.79)*1.091)
   }
  }
  g.scale(r*(k===1?.76:1),r*1.14,r*.921)
  if(axis)g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis))
  add(k,g.translate(...p.toArray()))
 }
 function loop(p,r,w,q=new T.Quaternion()){
  add(2,new T.TorusGeometry(r,w,9,40).applyQuaternion(q).translate(...p.toArray()))
 }
 function finish(name){
  const group=new T.Group();group.name=name
  for(const [k,bits] of Object.entries(pieces)){
   const gold=+k===2
   const mat=new T.MeshStandardMaterial({color:palette[k][1],roughness:gold?.244:.289,metalness:gold?.847:.16,envMapIntensity:gold?1.994:1.13})
   const g=mergeGeometries(bits),p=g.attributes.position
   // Slight variations in glass and polished stone become visible when turned.
   const color=[]
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const v=gold?.948+.047*sin(4532*x):.881+.067*sin(712*x+109*y+1.7*sin(z*749))+.053*sin(y*2131-x*197)
    color.push(v,v,v)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(color,3));mat.vertexColors=true
   g.computeVertexNormals()
   const mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
  }
  return group
 }
 return {add,bead,loop,finish}
}
// Modern souvenir design, with a lotus on one face and a star on the other.
export function pendant(){
 const {add,bead,loop,finish}=goldsmith()
 const disc=(k,r,h,z)=>add(k,new T.CylinderGeometry(r,r,h,60).rotateX(PI/2).translate(0,0,z))
 disc(2,.061,.008,0);disc(1,.057,.009,0)
 for(const side of [-1,1]){
  loop(V(0,0,.004*side),.059,.0039)
  loop(V(0,0,.005*side),.048,.0017)
  for(let j=0;j<32;j++){
   const a=j*PI/16
   bead(j%4===0?3:j%2?0:2,V(.0536*sin(a),.0536*cos(a),.0054*side),.00325)
  }
  if(side>0){
   for(let j=-3;j<=3;j++){
    const a=j*.366
    for(let n=0;n<2;n++){
     const g=new T.SphereGeometry(1,24,16).scale(.0093-.002*n,.0334-.0028*n,.00266)
     g.translate(0,.0297,0).rotateZ(-a).translate(0,-.0226,.0068+n*.0023)
     add(n===0?2:j%2===0?0:4,g)
    }
   }
   for(let j=-2;j<=2;j++)bead(j%2?2:0,V(j*.0066,-.027,.0094),.004)
   bead(3,V(0,-.021,.013),.007)
  }else{
   for(let j=0;j<12;j++)add(j%2?2:0,new T.SphereGeometry(1,16,10).scale(.0046,.016,.0027).translate(0,.027,0).rotateZ(j*PI/6).translate(0,0,-.0075))
   bead(2,V(0,0,-.008),.015);bead(3,V(0,0,-.013),.011)
  }
 }
 loop(V(0,.068,0),.009,.0023)
 return finish('The king’s lotus pendant')
}
export const beadCount=24
export function necklace(sequence=[],guides=false){
 const {add,bead,loop,finish}=goldsmith()
 const curve=a=>V(.139*sin(a),.157*cos(a),.009*cos(2*a))
 const cord=new T.CatmullRomCurve3(Array.from({length:64},(_,i)=>curve(i*PI/32)),true)
 add(2,new T.TubeGeometry(cord,160,.0023,7,true))
 loop(V(0,.157,.009),.009,.0028)
 for(let i=0;i<beadCount;i++){
  const n=i+1,a=n/(beadCount+1)
  const pos=cord.getPointAt(a),direction=cord.getTangentAt(a).normalize()
  const rot=new T.Quaternion().setFromUnitVectors(V(0,0,1),direction)
  if(i>=sequence.length){
   if(guides)loop(pos,i===sequence.length?.012:.0048,i===sequence.length?.0021:.0012,rot)
   continue
  }
  const k=sequence[i]
  bead(k,pos,.0138,direction)
  for(const s of [-1,1])loop(pos.clone().addScaledVector(direction,.01543*s),.00668,.0019,rot)
  const spacer=pos.clone().addScaledVector(direction,.0182)
  bead(2,spacer,.00325,direction)
 }
 return finish('Your beaded necklace')
}
export function freeJewel(object){
 object.removeFromParent()
 object.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
}
// One pattern is shared between the immersive and touch versions.
export function design(saved=souvenirs.strand){
 let seq=saved.slice(),undo=[]
 const edit=fn=>{undo.push(seq.slice());if(undo.length>60)undo.shift();fn()}
 return {
  get beads(){return seq},get full(){return seq.length===beadCount},
  add(i){
   if(seq.length>=beadCount||!palette[i])return
   edit(()=>seq.push(i));soundEffect('bead',i)
  },
  clear(){if(seq.length)edit(()=>seq=[])},
  undo(){if(undo.length)seq=undo.pop();else seq.pop()},
  repeat(){
   if(!seq.length||seq.length===beadCount)return
   const pattern=seq.slice()
   edit(()=>{while(seq.length<beadCount)seq.push(pattern[seq.length%pattern.length])})
   soundEffect('bead',seq.at(-1))
  },
  save(){if(seq.length){this.repeat();remember('strand',seq)}}
 }
}
