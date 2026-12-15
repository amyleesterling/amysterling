import * as T from './three.module.min.js'
import {patch,TAU,seedRandom} from './masonry.js?v=14'
import {mergeGeometries} from './merge.js'

const {PI,sin,cos}=Math
// Radial pleats, a notch cut to the center and three whorls of petals.
export function lilyGarden(scene,tools,level,shore=null){
 const rnd=seedRandom(4676)
 const pad=patch(39,4,(u,v)=>{
  const a=.12+(TAU-.24)*u,r=.001+v*(.94+.039*cos(17*a)+.048*cos(6*a))
  return [r*sin(a),.083*r*r+.029*cos(5*a)*r+.013*cos(17*a),r*cos(a),u,v,(1.-.27*cos(13*TAU*u))*(.7+.33*v)]
 })
 const parts=[],brush=(g,hex,base)=>{
  const uv=g.attributes.uv,c=[],a=new T.Color(hex),b=new T.Color(base)
  for(let i=0;i<uv.count;i++){
   const v=uv.getY(i)
   c.push(...b.clone().lerp(a,v).toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));parts.push(g)
 }
 for(let i=0;i<19;i++){
  const a=i*2.399
  const tilt=.58+i*.05+.27*rnd()
  brush(patch(2,4,(u,v)=>{
   const w=(u-.5)*(.033+.324*sin(v*PI)**.71)
   const r=.083+cos(tilt)*v
   return [sin(a)*r+cos(a)*w,sin(tilt)*v+.114*v*v+Math.abs(w)*.44,cos(a)*r-sin(a)*w,u,v]
  }),i>11?0xebe6ff:0x7277fa,0xfffbdf)
 }
 brush(new T.SphereGeometry(.115,11,8).scale(1,2.4,1).translate(0,.25,0),0xffd445,0xcf6620)
 const flower=mergeGeometries(parts)
 const pads=[],blossoms=[],dummy=new T.Object3D()
 function instance(target,x,y,z,size,angle){
  dummy.position.set(x,y,z);dummy.scale.setScalar(size)
  dummy.rotation.set(0,angle,0);dummy.updateMatrix()
  target.push(dummy.matrix.clone())
 }
 function cluster(x,z,r){
  for(let j=0;j<12;j++){
   const a=j*2.4,d=(.21+.83*Math.sqrt(j/12))*r
   const px=x+d*sin(a),pz=z+d*cos(a)
   const w=.168+.292*rnd()
   instance(pads,px,.021+.011*rnd(),pz,w,rnd()*TAU)
   if(rnd()<.26)instance(blossoms,px+.49*w,.128+.13*rnd(),pz,.146+rnd()*.162,a)
  }
 }
 if(shore)for(const [x,z,r] of shore)cluster(x,z,r)
 else for(const s of [-1,1]){
  for(const [a,b] of [[16,36],[42,64]]){
   for(const x of [5.6,20.96]){
    for(const z of [a+2.02,b-2.07,(a+b)/2+rnd()*4-2])cluster(s*x,z,1.378)
   }
   cluster(s*(13+rnd()*3),b-2.436,1.735)
   tools.pick(s*5.66,level+.11,a+2.15,3.52,.64,3.27,'Blue water lilies','Find a blue flower and count the rings of petals. Egyptian artists painted the buds and open flowers on bowls, collars and palace walls.')
  }
 }
 const platform=new T.Group();scene.add(platform)
 for(const [geo,items,hex] of [[pad,pads,0x538333],[flower,blossoms,0xffffff]]){
  const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:hex,side:T.DoubleSide,vertexColors:true,roughness:.47}),items.length)
  items.forEach((mat,i)=>{
   mesh.setMatrixAt(i,mat)
   if(items===pads)mesh.setColorAt(i,new T.Color([0xdee498,0xcee6bb,0x92b7b3,0xfffdc3][i%4]))
  })
  mesh.receiveShadow=true;mesh.name='Blue water lilies'
  platform.add(mesh)
 }
 return (t,pos)=>{
  platform.visible=!!shore||pos.z>0&&pos.z<83
  platform.position.y=level+.006*sin(t*1.75)
 }
}
