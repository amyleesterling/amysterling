// A single continuous wheel-thrown mesh. Each section runs from the foot,
// up the exterior, over a rounded lip and back down to a thick inner floor.
import * as T from './three.module.min.js'
import {levels,radius,startingShape} from './clay-profile.js?v=20'
import {paint} from './clay-paint.js?v=20'

const {sin,cos,PI}=Math,segments=96,lipSteps=8,rows=2*(levels+1)+lipSteps+2
const n=(segments+1)*rows,lip=.0075
// Tool marks stay attached to the clay as it stretches. Compute their
// angular offsets once. Only positions and normals need dynamic uploads.
const guide=new Float32Array(3*n)
function lathe(){
 const geo=new T.BufferGeometry(),indices=[]
 for(const [key,size] of [['position',3],['normal',3],['color',3],['uv',2],['outside',1]]){
  const a=new T.BufferAttribute(new Float32Array(n*size),size)
  geo.setAttribute(key,a)
 }
 for(let j=0;j<segments;j++)for(let k=0;k<rows-1;k++){
  const a=j*rows+k,b=a+rows
  indices.push(a,b,a+1,b,b+1,a+1)
 }
 geo.setIndex(indices)
 const {position,normal,uv,color,outside}=geo.attributes
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 const sample=profile(startingShape())
 for(let j=0;j<=segments;j++){
  const u=j/segments,t=(u-.5)*2*PI,st=sin(t),ct=cos(t)
  for(let k=0;k<rows;k++){
   const index=j*rows+k,[,y,v,mask,shade]=sample[k]
   const hand=.005*sin(3*t+y*14)+.003*sin(5*t-y*6)+.0027*sin(8*t+y*27)
   const f=1+hand+.0026*sin(y*542+t)
   guide[3*index]=f*st
   guide[3*index+1]=1+.0034*sin(3*t)+.0016*cos(10*t+y*7)
   guide[3*index+2]=f*ct
   uv.setXY(index,u,v)
   outside.setX(index,mask)
   color.setXYZ(index,shade,shade,shade)
  }
 }
 geo.boundingBox=new T.Box3()
 geo.boundingSphere=new T.Sphere()
 return geo
}
function profile(shape){
 const {r,h}=shape,section=[]
 const row=(R,y,v,mask=1,dark=1)=>section.push([R,y,v,mask,dark])
 row(0,0,0,0,.44);row(r[0]-.006,0,0,0,.72)
 for(let i=0;i<=levels;i++){
  const v=i/levels
  row(r[i],.004+v*(h-.004),v,1,.6+.4*T.MathUtils.smoothstep(v,0,.19))
 }
 for(let i=1;i<lipSteps;i++){
  const a=i*PI/lipSteps
  row(r[levels]-lip+lip*cos(a),h+lip*sin(a),1,1-T.MathUtils.smoothstep(i,0,lipSteps*.62),1-.125*i/lipSteps)
 }
 for(let i=levels;i>=0;i--){
  const v=i/levels,y=.019+v*(h-.019)
  row(radius(shape,(y-.004)/(h-.004))-lip*2,y,v,0,.14+.72*v**2)
 }
 row(0,.019,0,0,.11)
 return section
}
function reshape(geo,shape){
 const section=profile(shape)
 const {position,normal}=geo.attributes
 const p=position.array,m=normal.array
 for(let k=0;k<rows;k++){
  const [r,y]=section[k]
  for(let i=k*3;i<p.length;i+=rows*3){
   p[i]=guide[i]*r;p[i+1]=guide[i+1]*y;p[i+2]=guide[i+2]*r
  }
 }
 // Differentiate along and around the vessel instead of accumulating every
 // triangle. The two sides of the UV seam share the same neighbours.
 const stride=rows*3
 for(let j=0;j<=segments;j++){
  const left=(j?j-1:segments-1)*stride,right=(j===segments?1:j+1)*stride
  const offset=j*stride
  m[offset+1]=-1;m[offset+stride-2]=1
  for(let k=3;k<stride-3;k+=3){
   const i=offset+k,a=left+k,b=right+k
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
   const dx=p[i+3]-p[i-3],dy=p[i+4]-p[i-2],dz=p[i+5]-p[i-1]
   const nx=y*dz-z*dy,ny=z*dx-x*dz,nz=x*dy-y*dx
   const d=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
   m[i]=nx*d;m[i+1]=ny*d;m[i+2]=nz*d
  }
 }
 position.needsUpdate=normal.needsUpdate=true
 // Enclose the irregular hand-thrown surface with a small safety margin.
 // The precise box used on pickup is still measured from the final mesh.
 const r=Math.max(...shape.r)*1.02,h=(shape.h+lip)*1.01
 geo.boundingBox.min.set(-r,0,-r);geo.boundingBox.max.set(r,h,r)
 geo.boundingSphere.center.set(0,h/2,0);geo.boundingSphere.radius=Math.hypot(r,h/2)
}
function earthenware(texture,canvas,firing,pressure){
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4
 const grain=texture('clay_plaster_diff.jpg')
 const mat=new T.MeshStandardMaterial({map,normalMap:texture('clay_plaster_nor_gl.jpg',false),vertexColors:true,roughness:.44})
 mat.clayGrain=grain
 mat.onBeforeCompile=shader=>{
  shader.uniforms.fired=firing
  shader.uniforms.pressure=pressure
  shader.uniforms.clayGrain={value:grain}
  shader.vertexShader='attribute float outside; varying float vOutside;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOutside=outside;')
  shader.fragmentShader='uniform float fired; uniform vec2 pressure; uniform sampler2D clayGrain; varying float vOutside;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 coord=vMapUv;
   vec4 pigment=texture2D(map,coord);
   vec3 grain=texture2D(clayGrain,coord).rgb;
   float u=coord.x*6.283185;
   float h=coord.y+.0023*sin(4.*u+coord.y*4.)+.0013*sin(8.*u);
   float wave=.037*sin(308.*h+u)+.024*sin(187.*h-u)+.012*sin(541.*h+u);
   float rim=smoothstep(.967,.997,h);
   vec3 earth=mix(vec3(.285,.108,.061),vec3(.491,.102,.037),fired);
   earth*=1.-(.16+.23*fired)*rim;
   vec3 color=mix(earth,pigment.rgb,pigment.a*vOutside);
   vec2 fromFinger=abs(coord.yy-pressure);
   float distanceToGrip=min(fromFinger.x,fromFinger.y);
   float glint=1.-smoothstep(.001,.006,distanceToGrip);
   color=mix(color,vec3(.98,.65,.29),.44*glint*vOutside);
   diffuseColor.rgb*=color*(.71+grain.r*1.21+wave)*(1.+(grain.g-.24)*.45);
  `)
 }
 mat.customProgramCacheKey=()=> 'painted-earthenware-1'
 return mat
}
export function vessel(texture){
 const canvas=document.createElement('canvas')
 // Keep the idle market cheap. Allocate the full painting surface on demand.
 canvas.width=canvas.height=2
 const g=canvas.getContext('2d')
 const fired={value:0}
 const pressure={value:new T.Vector2(-1,-1)}
 function guide(a=-1,b=-1){
  if(Math.abs(pressure.value.x-a)<.001&&Math.abs(pressure.value.y-b)<.001)return false
  pressure.value.set(a,b)
  return true
 }
 const mat=earthenware(texture,canvas,fired,pressure),mesh=new T.Mesh(lathe(),mat)
 mesh.castShadow=mesh.receiveShadow=true
 function preparePaint(){
  if(canvas.width>2)return
  mat.map.dispose();canvas.width=1536;canvas.height=640
  mat.map.needsUpdate=true
 }
 function paintAll(marks){
  if(marks.length)preparePaint()
  g.clearRect(0,0,canvas.width,canvas.height)
  for(const mark of marks)paint(g,mark)
  mat.map.needsUpdate=true
 }
 function dab(mark){
  preparePaint();paint(g,mark,true);mat.map.needsUpdate=true
 }
 function fire(f){
  fired.value=f
  mat.roughness=.437+.235*f
  mat.normalScale.setScalar(.3-.1*f)
  mat.emissive.setRGB(1,.157,.014)
  mat.emissiveIntensity=f>=1?0:sin(PI*f)**2*1.42
 }
 function finish(){
  fire(1)
  // Pickup disables shadow casting. A grab before the next shadow pass
  // still needs a fresh upload of the last gesture's vertex data.
  const wet=mesh.geometry
  mesh.geometry=new T.BufferGeometry().copy(wet)
  wet.dispose()
 }
 // A hit on the inner wall must not leave a stray stroke on the outer wall.
 function contact(ray){
  mesh.updateWorldMatrix(true,false)
  const hit=ray.intersectObject(mesh,false)[0]
  if(!hit)return null
  const row=hit.face.a%rows
  return {u:hit.uv.x,v:hit.uv.y,distance:hit.distance,point:hit.point,exterior:row>=1&&row<=levels+3}
 }
 fire(0)
 return {mesh,guide,form:shape=>reshape(mesh.geometry,shape),paintAll,dab,fire,finish,contact}
}
