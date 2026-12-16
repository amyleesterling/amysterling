import * as T from './three.module.min.js'
import {patch,TAU,seedRandom} from './masonry.js?v=14'
import {mergeGeometries} from './merge.js'
import {sunMap} from './surfaces.js?v=16'
const {PI,sin,cos}=Math

function floatingLeaf(fine){
 return patch(fine?44:16,fine?4:2,(u,v)=>{
  const a=.096+(TAU-.192)*u
  const r=.001+v*(.957+.018*cos(17*a)+.028*cos(6*a)+.016*sin(31*a))
  const rise=.045*r*r+.021*cos(5*a)*r+.012*cos(21*a)*r
  return [r*sin(a),rise,r*cos(a),u,v,(1.-.084*cos(21*TAU*u))*(.59+.44*v)]
 })
}
function bloom(fine){
 const parts=[],rnd=seedRandom(1299)
 function brush(g,tip,base){
  const uv=g.attributes.uv,c=[],a=new T.Color(tip),b=new T.Color(base),p=new T.Color()
  for(let i=0;i<uv.count;i++){
   const v=uv.getY(i)
   p.copy(b).lerp(a,v**1.34).multiplyScalar(.71+.32*v+.04*sin(uv.getX(i)*16))
   c.push(p.r,p.g,p.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));parts.push(g)
 }
 // The flower rises on its own stalk beside the leaf, never above empty air.
 brush(new T.CylinderGeometry(.042,.052,1.84,6).translate(0,-.91,0),0x759334,0x3b6730)
 const count=fine?20:11
 for(let i=0;i<count;i++){
  const a=i*2.399,t=i/count,tilt=.49+t*.842+.136*rnd(),h=1.18-.32*t+.07*rnd()
  brush(patch(fine?3:2,fine?5:3,(u,v)=>{
   const w=(u-.5)*(.008+.391*sin(v*PI)**.81)
   const r=.066+cos(tilt)*v*h+.056*sin(PI*v)
   return [sin(a)*r+cos(a)*w,sin(tilt)*v*h+.121*v*v+Math.abs(w)*.51,cos(a)*r-sin(a)*w,u,v]
  }),i<3?0x6a8553:i<count*.68?0x797bea:0xbeb6ff,i<3?0x4b7835:0xfff1cc)
 }
 brush(new T.SphereGeometry(.149,9,6).scale(1,1.68,1).translate(0,.39,0),0xffdb61,0xdc6c15)
 if(fine)for(let j=0;j<13;j++){
  const a=j*2.399
  const stamen=new T.CylinderGeometry(.019,.024,.44,4).translate(0,.24,0).rotateZ(.21+.18*rnd()).translate(-.047,.217,0).rotateY(a)
  brush(stamen,0xffdf48,0xda7715)
 }
 return mergeGeometries(parts)
}

export function lilyGarden(scene,tools,level,shore=null){
 const rnd=seedRandom(4676)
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
   const w=.143+.226*rnd()
   instance(pads,px,.012+.009*rnd(),pz,w,rnd()*TAU)
   if(rnd()<.26)instance(blossoms,px+.613*w,.114+.094*rnd(),pz,.119+rnd()*.104,a)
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
 const map=sunMap(tools.texture,'pad')
 const leaf=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0026,side:T.DoubleSide,vertexColors:true,roughness:.573})
 const petal=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.49})
 const layers=[]
 for(const [shape,items,material] of [[floatingLeaf,pads,leaf],[bloom,blossoms,petal]]){
  const create=fine=>{
   const m=new T.InstancedMesh(shape(fine),material,items.length)
   m.name='Blue water lilies';m.receiveShadow=true
   // The instance subset changes along the path. Conservatively bound
   // the full cluster so an old subset never culls a newly visible plant.
   items.forEach((a,i)=>m.setMatrixAt(i,a))
   m.computeBoundingSphere()
   platform.add(m)
   return m
  }
  const tones=items===pads?items.map((_,i)=>new T.Color([0xffecaa,0xc9ebdc,0xe4eccd,0xc6dacb,0xffffe8][i%5])):null
  const near=create(true),far=create(false)
  layers.push(pos=>{
   near.count=far.count=0
   for(let j=0;j<items.length;j++){
    const matrix=items[j],x=matrix.elements[12],z=matrix.elements[14]
    const target=(x-pos.x)**2+(z-pos.z)**2<105?near:far
    target.setMatrixAt(target.count,matrix)
    if(tones)target.setColorAt(target.count,tones[j])
    target.count++
   }
   for(const m of [near,far]){
    m.visible=m.count>0
    if(m.visible){
     m.instanceMatrix.needsUpdate=true
     if(m.instanceColor)m.instanceColor.needsUpdate=true
    }
   }
  })
 }
 let lastX=Infinity,lastZ=Infinity
 return (t,pos)=>{
  platform.visible=!!shore||pos.z>0&&pos.z<83
  platform.position.y=level+.005*sin(t*1.75)
  if(!platform.visible||Math.abs(lastX-pos.x)+Math.abs(lastZ-pos.z)<.53)return
  lastX=pos.x;lastZ=pos.z
  for(const refresh of layers)refresh(pos)
 }
}
