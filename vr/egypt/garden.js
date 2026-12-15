import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
const {PI,sin,cos}=Math

// Model each curved leaf separately. Share geometry and only draw the finer
// sprays and blossoms near the visitor. Coordinates refer to the plant atlas.
export function nursery(scene,texture,rand){
 const groups=new Map(),dummy=new T.Object3D(),color=new T.Color()
 const material=new T.MeshStandardMaterial({map:texture('botanical.webp'),side:T.DoubleSide,alphaTest:.44,roughness:.76})
 const surfaces=[[.313,.797,.617,.968],[.293,.239,.525,.493]].map(([l,t,r,b],i)=>{
  const g=new T.PlaneGeometry(1,1,2,3),{position:p,uv}=g.attributes
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j)
   uv.setXY(j,l+(x+.5)*(r-l),1-b+(y+.5)*(b-t))
   p.setXYZ(j,x,y+.5,(i?.43:.28)*(x*x-y*y))
  }
  g.computeVertexNormals()
  return g
 })
 function leaf(x,y,z,size,a,tilt,flower=false,fine=false){
  const id=flower?1:0,key=fine?Math.floor(z/7)+':'+id:'base'
  if(!groups.has(key))groups.set(key,{id,detail:fine,items:[]})
  dummy.position.set(x,y,z);dummy.rotation.set(tilt,a,(rand()-.5)*.9,'YXZ')
  dummy.scale.set(size*(flower?1:.7),size,size)
  dummy.updateMatrix()
  color.setHex(flower?[0xffb289,0xffecdf,0xffe3ae][Math.floor(rand()*3)]:[0x98ba84,0xf5e698,0x9eba6a,0xe4f99c][Math.floor(rand()*4)])
  groups.get(key).items.push([dummy.matrix.clone(),color.clone()])
 }
 function tuft(x,y,z,r,flowers=false){
  for(let i=0;i<(flowers?40:25);i++){
   const a=i*2.4,d=rand()*r,h=.68*r*(1-d/r)
   leaf(x+cos(a)*d,y+h*.66,z+sin(a)*d,r*(.46+.54*rand()),PI/2-a,.56+d/r*1.17,false,i>17)
   if(flowers&&i%5===0)leaf(x+cos(a)*d,y+h+.28*r,z+sin(a)*d,r*.32,a,-rand(),true,true)
  }
 }
 function trail(x,y,z,length){
  for(let i=0;i<length;i+=.088){
   const a=sin(i*5)*.09
   leaf(x+a,y-i,z+a,.22+rand()*.21,rand()*6,1.8+rand(),false,rand()<.33)
   if(rand()<.15)leaf(x+a,y-i,z+a,.16,rand()*6,0,true,true)
  }
 }
 function finish(){
  const lod=[]
  for(const {id,items,detail} of groups.values()){
   const m=new T.InstancedMesh(surfaces[id],material,items.length)
   items.forEach(([matrix,tint],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint)})
   m.receiveShadow=true;m.castShadow=!detail
   m.computeBoundingBox();scene.add(m)
   if(detail)lod.push(m)
  }
  return position=>{for(const m of lod)m.visible=m.boundingBox.distanceToPoint(position)<13}
 }
 return {tuft,trail,finish}
}

function fountains(scene,tools){
 const {rod,ring,oval,rand,block,ao,pick}=tools
 const jets=[],surfaces=[],drops=[],times=[],clock={value:0}
 function basin(x,z,r,high){
  block(x,z,r*1.82,r*1.82);ao(x,0,z,r*3.2,r*3.2)
  rod('stone',x,.15,z,r,.3,r*.94)
  ring('glaze',x,.33,z,r*.91,.092)
  ring('electrum',x,.388,z,r*.94,.026)
  surfaces.push(new T.CircleGeometry(r*.9,56).rotateX(-PI/2).translate(x,.37,z))
  rod('lapis',x,.81,z,.24,.96,.14)
  for(const h of [.5,.62,1.08,1.2])ring('electrum',x,h,z,h<1?.219:.16,.039)
  rod('glaze',x,1.3,z,.138,.39,.52)
  ring('gold',x,1.49,z,.507,.036)
  for(let j=0;j<14;j++){
   const a=2*PI*j/14
   oval(j%2?'gold':'lapis',x+.31*sin(a),1.36,z+.31*cos(a),.077,.194,.083,a,.18)
   const d=r*(.53+.19*(j%2))
   const point=t=>new T.Vector3(x+sin(a)*(.43+(d-.43)*t),1.51+.59*t-1.73*t*t,z+cos(a)*(.43+(d-.43)*t))
   jets.push(new T.TubeGeometry(new T.CatmullRomCurve3([0,.25,.5,.75,1].map(point)),18,.023,5))
   for(let k=0;k<13;k++){
    const p=point(k/13)
    drops.push(p.x,p.y,p.z);times.push(rand())
   }
  }
  for(let i=0;i<185;i++){
   const a=i*2.4,t=rand()
   drops.push(x+sin(a)*t*.35,1.5+high*4*t*(1-t),z+cos(a)*t*.35);times.push(rand())
  }
  pick(x,1,z,1.2,1.9,1.2,'Hanging gardens','Ancient Egyptians grew shaded gardens around pools. We imagined these terraces and fountains using stories of the Hanging Gardens of Babylon.')
 }
 for(const s of [-1,1])for(const z of [6,16])basin(s*3.9,z,1.73,1.18)
 basin(0,25,2.85,2.15)
 const spray=new T.BufferGeometry()
 spray.setAttribute('position',new T.Float32BufferAttribute(drops,3));spray.setAttribute('phase',new T.Float32BufferAttribute(times,1))
 const points=new T.Points(spray,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{clock},
  vertexShader:`uniform float clock;attribute float phase; varying float a;
  void main(){float t=fract(phase+clock*1.6);a=sin(t*3.14159);
   vec4 p=modelViewMatrix*vec4(position+vec3(.04*sin(phase*117.),.22*t*(1.-t)-.17*t,.042*cos(phase*137.)),1.);
   gl_Position=projectionMatrix*p;gl_PointSize=clamp(18./-p.z,1.,6.);}`,
  fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.91,1.,1.,a*(1.-smoothstep(.2,.5,length(gl_PointCoord-.5))));}`
 }))
 scene.add(points,new T.Mesh(mergeGeometries(jets),new T.MeshStandardMaterial({color:0xc5f4ff,roughness:.13,transparent:true,opacity:.59})))
 scene.add(new T.Mesh(mergeGeometries(surfaces),new T.ShaderMaterial({
  uniforms:{clock},vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float clock; varying vec3 p;void main(){
   vec2 q=p.xz;float t=clock*2.;float a=sin(19.*q.x+t+sin(15.*q.y-t))+sin(24.*q.y-t+sin(9.*q.x+t));
   float b=sin(29.*q.y+t+cos(q.x*5.+t));float f=pow(1.-normalize(cameraPosition-p).y,4.);
   gl_FragColor=vec4(mix(vec3(.052,.49,.51),vec3(.63,.89,.95),.23+.093*a+f*.53)+.28*pow(abs(a+b)/3.,7.),1.);
  }`
 })))
 return t=>{clock.value=t}
}

export function gardens(scene,tools){
 const {box,rod,palm,painting,rand,block,texture,ao,bake}=tools
 const plants=nursery(scene,texture,rand)
 box('floor',0,-.12,16,27,.24,32)
 for(const s of [-1,1]){
  for(const x of [1.65,6.32]){
   box('glaze',s*x,.003,11,.14,.006,22)
   box('gold',s*(x+.12),.003,11,.042,.007,22)
  }
  for(let level=0;level<3;level++){
   const x=s*(9.5+level*2.6),y=1.18+level*2.09
   box('ashlar',x+s*2.8,y*.5,16,5.6,y,32)
   box('lapis',x+s*2.66,y-.21,16,5.54,.27,32)
   box('gold',x+s*2.62,y-.038,16,5.56,.072,32)
   for(let j=0;j<30;j++){
    const z=.48+j*1.07
    plants.tuft(x+.39*s,y,z,.7+rand()*.64,true)
    plants.trail(x-.2*s,y+.12,z,.55+rand()*(level?1.67:.64))
   }
  }
  block(s*12,16,5,32)
  for(let i=0;i<5;i++){
   const z=2+i*6.5,x=s*11.1
   palm(x,z,1.18,5.6+rand()*3)
   palm(x+s*4.75,z+2,5.36,4+rand()*3)
  }
  for(const z of [1.6,11,20.4,28.5]){
   const x=s*6.9
   rod('stone',x,.17,z,1.15,.34,1.06);rod('blue',x,.36,z,1.07,.055)
   block(x,z,2.1,2.1);ao(x,0,z,3.2,3.2)
   palm(x,z,.36,4+rand()*2.2)
   for(let j=0;j<8;j++)plants.tuft(x+sin(j*.785)*.74,.38,z+cos(j*.785)*.74,.48,true)
  }
  bake()
  for(let i=0;i<6;i++){
   const x=s*(1.7+i*2.53)
   rod('ashlar',x,3.3,31,.405,6.6,.294)
   rod('glaze',x,6.04,31,.33,.88,.73)
   for(const y of [.32,.57,5.54,6.48])rod('gold',x,y,31,y>6?.76:.43,.092)
   plants.tuft(x,6.99,30,.93,true);plants.trail(x,7.1,29.48,1.9)
  }
 }
 box('ashlar',0,3.25,34,33,6.5,1)
 painting('marsh',0,3.27,33.47,29,4,5,PI)
 box('plaster',0,6.79,31,32,.6,3)
 painting('bloom',0,6.79,29.47,32,.54,16,PI)
 box('gold',0,7.14,31,32,.12,3.1)
 const spray=fountains(scene,tools),lod=plants.finish()
 return (t,pos)=>{spray(t);lod(pos)}
}
