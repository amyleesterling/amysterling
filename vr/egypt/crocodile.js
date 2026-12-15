// Nile crocodile, nose to tail about 4.1 m. +X trails the head.
import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
const {sin,cos,abs,PI,pow,max,sqrt}=Math
function hide(rand){
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const ctx=c.getContext('2d')
 ctx.fillStyle='#39392c';ctx.fillRect(0,0,c.width,c.height)
 for(let j=-1;j<23;j++)for(let i=-1;i<=36;i++){
  const x=(i+.5*(j%2))*29,y=j*23
  const l=120+Math.floor(85*rand())
  ctx.fillStyle='rgb('+l+','+(l+5)+','+(l-17)+')'
  ctx.beginPath();ctx.roundRect(x+rand(),y+rand(),28,22,4+rand()*6);ctx.fill()
  ctx.strokeStyle='#d9cb8959';ctx.lineWidth=1.6;ctx.stroke()
  ctx.fillStyle='#fdfadc47';ctx.fillRect(x+7,y+4,14,2)
 }
 for(let j=0;j<53000;j++){
  ctx.fillStyle=j%3?'#160d0180':'#ffc68e80'
  ctx.fillRect(rand()*1024,rand()*512,rand()*3,rand()*2)
 }
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4
 return m
}
export function swimmer(rand){
 const group=new T.Group(),clock={value:0},armor=[],eyes=[]
 const paint=(g,color,plain=false)=>{
  const c=new T.Color(color),p=g.attributes.position,uv=g.attributes.uv,colors=[]
  for(let i=0;i<p.count;i++){
   colors.push(c.r,c.g,c.b)
   if(!plain)uv.setXY(i,p.getX(i)*.94,(p.getZ(i)+p.getY(i)*.69)*1.47)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  ;(plain?eyes:armor).push(g)
 }
 function lump(col,x,y,z,w,h,d,plain=false,turn=0){
  paint(new T.SphereGeometry(1,plain?16:10,plain?12:7).scale(w,h,d).rotateY(turn).translate(x,y,z),col,plain)
 }
 const back=[[-1.61,.008,.054,.007],[-1.584,.089,.073,.049],[-1.51,.124,.072,.069],[-1.42,.119,.063,.064],[-1.3,.128,.068,.073],[-1.18,.146,.078,.086],[-1.035,.213,.083,.117],[-.901,.231,.077,.128],[-.758,.213,.052,.127],[-.6,.25,.022,.158],[-.36,.304,-.018,.219],[0,.347,-.034,.234],[.28,.319,-.042,.207],[.56,.26,-.048,.17],[.84,.198,-.045,.151],[1.1,.142,-.053,.134],[1.55,.093,-.074,.102],[1.94,.056,-.065,.075],[2.24,.036,-.062,.056],[2.52,.004,-.051,.01]]
 function sections(x){
  const i=Math.max(1,back.findIndex(p=>x<=p[0])),a=back[i-1],b=back[i],t=(x-a[0])/(b[0]-a[0])
  return [1,2,3].map(k=>a[k]+(b[k]-a[k])*t)
 }
 const w=64,h=158,vertices=[],index=[],colors=[],uv=[]
 for(let j=0;j<=h;j++){
  const x=-1.61+j/h*4.13,[b,y,d]=sections(x)
  for(let i=0;i<=w;i++){
   const a=(i/w-.5)*2*PI,z=b*sin(a),q=cos(a)
   const edge=x<-.75?.61:.88
   const Y=y+d*Math.sign(q)*abs(q)**edge
   const v=.65+.24*rand()+.13*cos(22*x+4*sin(3*a))+.11*cos(7*a)
   const tint=new T.Color(q<-.08?0xe4c98a:0x898258).multiplyScalar(v)
   vertices.push(x,Y,z);uv.push(x*.71,i/w*2.84);colors.push(tint.r,tint.g,tint.b)
   const n=j*(w+1)+i
   if(i&&j)index.push(n-w-2,n-w-1,n,n-w-2,n,n-1)
  }
 }
 const geom=new T.BufferGeometry()
 for(const [name,p,n] of [['position',vertices,3],['uv',uv,2],['color',colors,3]])geom.setAttribute(name,new T.Float32BufferAttribute(p,n))
 geom.setIndex(index);geom.computeVertexNormals();armor.push(geom)
 for(const side of [-1,1]){
  // Undulating mouth seam, chin and sparse teeth visible with jaws closed
  const jaw=[]
  for(let j=0;j<26;j++){
   const x=-1.59+j*.028,[b,y]=sections(x)
   const Y=y-.021+.011*sin(j*.56)
   jaw.push(new T.Vector3(x,Y,side*b*.994))
   if(j<21&&j%2===1){
    const len=.015+.014*rand()
    paint(new T.ConeGeometry(.008,len,6).rotateZ(j%4===1?PI:0).translate(x,Y,side*b),0xe6d5a0,true)
   }
  }
  paint(new T.TubeGeometry(new T.CatmullRomCurve3(jaw),40,.005,6),0x261b10,true)
  lump(0xa89f69,-1.52,.123,.057*side,.061,.026,.041)
  lump(0x161714,-1.539,.146,.059*side,.019,.005,.011,true)
  lump(0x908858,-1.068,.177,.132*side,.105,.079,.071)
  lump(0x38371c,-1.086,.21,.175*side,.059,.039,.032,true)
  lump(0xeec144,-1.093,.21,.18*side,.034,.029,.032,true)
  lump(0x100f09,-1.103,.211,.21*side,.006,.024,.004,true)
  lump(0xffffff,-1.112,.225,.207*side,.004,.004,.004,true)
  lump(0x817c49,-1.067,.243,.15*side,.087,.021,.047)
  lump(0x998552,-1.26,.143,.093*side,.176,.022,.028,false,-.15*side)
  for(const x of [-.59,.52]){
   lump(0x716744,x,-.077,.247*side,.15,.098,.11,false,side*.21)
   lump(0x8e8758,x+.131,-.144,.336*side,.185,.062,.07,false,-side*.53)
  }
 }
 // Dorsal plates. Paired high ridges merge into one crest down the tapering tail.
 for(let i=0;i<42;i++){
  const x=-.875+i*.079,[b,y,d]=sections(x)
  for(const r of (x<.81?[-.79,-.52,-.185,.185,.52,.79]:x<1.48?[-.47,.47]:[0])){
   const a=y+d*sqrt(1-r*r),z=b*r
   const size=x<.8?.029:x<1.77?.058:.036
   const l=x<.8?.156*b:.026
   const plate=new T.SphereGeometry(1,8,5),p=plate.attributes.position
   for(let j=0;j<p.count;j++){
    const k=p.getY(j)
    p.setXYZ(j,x+.051*p.getX(j)+.017*k,a+size*k,z+p.getZ(j)*l*(1-.79*max(k,0)))
   }
   plate.computeVertexNormals()
   paint(plate,rand()>.52?0x7b8054:0xaba066)
  }
 }
 const map=hide(rand)
 for(const [list,options] of [[armor,{map,bumpMap:map,bumpScale:.012,roughness:.45}],[eyes,{roughness:.29}]]){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,...options})
  mat.onBeforeCompile=shader=>{
   shader.uniforms.swimTime=clock
   shader.vertexShader='uniform float swimTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float t=max(position.x+.82,0.);
    transformed.z+=.049*t*t*sin(3.3*position.x-3.8*swimTime);
    transformed.y+=.005*t*sin(position.x*6.-3.8*swimTime);
   `)
  }
  const mesh=new T.Mesh(mergeGeometries(list),mat)
  mesh.frustumCulled=false
  group.add(mesh)
 }
 group.tick=t=>{
  clock.value=t
  const u=.084*t-.078
  group.position.set(-6.25*sin(u),.011*sin(2.16*t),-7.13+2.62*cos(u))
  group.rotation.y=Math.atan2(-2.62*sin(u),6.25*cos(u))
 }
 return group
}
