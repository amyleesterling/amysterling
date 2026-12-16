import * as T from './three.module.min.js'
import {patch,seedRandom,TAU,vec} from './masonry.js?v=14'
import {mergeGeometries} from './merge.js'

const {sin,cos,PI}=Math
// Curled rushes and triangular papyrus stems. Each spray grows from one
// joint with stiff, upward-facing rays in the middle and drooping ones outside.
export function wetland(scene){
 const rnd=seedRandom(43561),parts=[],clock={value:0}
 function brush(g,start,tip,tone=1){
  const c=[],uv=g.attributes.uv,a=new T.Color(start),b=new T.Color(tip),col=new T.Color()
  for(let j=0;j<uv.count;j++){
   const v=uv.getY(j),u=uv.getX(j)
   col.copy(a).lerp(b,v).multiplyScalar(tone*(.91+.092*cos(14*u)+.091*sin(6*u+v*2)))
   c.push(col.r,col.g,col.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));parts.push(g)
 }
 for(const s of [-1,1]){
  for(let i=0;i<31;i++){
   const x=s*(1.834+rnd()**1.24*6.746),z=.013+rnd()*1.47
   for(let j=0;j<9;j++){
    const a=j*2.414+rnd()*.41,len=.289+rnd()*.864,reach=.163+.554*rnd(),radius=.018+.052*rnd()
    const px=x+sin(a)*rnd()*.29,pz=z+cos(a)*rnd()*.302,bend=.09+.627*rnd()
    const dry=rnd()<.136
    brush(patch(2,6,(u,v)=>{
     const w=(u-.5)*radius*(1-v**1.66),d=reach*(v*.24+.76*v*v)
     const theta=a+v*.72
     return [px+d*sin(a)+w*cos(theta),-.08+len*(v-bend*v**3)+.436*Math.abs(w),pz+d*cos(a)-w*sin(theta)]
    }),dry?0x604127:0x22371c,dry?0xd7aa5f:[0x96b249,0x66812b,0x9eaa41,0x587c34][j%4],.75+.419*rnd())
   }
  }
  for(let i=0;i<27;i++){
   const x=s*(2.1+rnd()*6.653),z=rnd()*1.82-.37
   const h=.81+1.62*rnd(),dx=.683*(rnd()-.5),dz=.61*(rnd()-.5),k=.704+.519*rnd()
   const foot=vec(x,-.22,z),tip=vec(x+dx,h,z+dz)
   const stem=new T.CylinderGeometry(.011,.023,tip.distanceTo(foot),4)
   stem.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),tip.clone().sub(foot).normalize()))
   stem.translate(...foot.lerp(tip,.5).toArray())
   brush(stem,0x344c1c,0x8a9d40,k)
   for(let j=0;j<33;j++){
    const a=j*2.4+.14*rnd(),r=(.141+.269*rnd())*(j%5?.96:.59)
    const rise=.286+.21*rnd(),fall=r*(.865+.674*rnd()),thick=.0061+rnd()*.008
    brush(patch(1,4,(u,v)=>{
     const angle=a+.224*v,w=(u-.5)*thick*(1-.54*v)
     return [tip.x+sin(angle)*r*v+cos(angle)*w,h+rise*v-fall*v*v+.58*w,tip.z+cos(angle)*r*v-sin(angle)*w]
    }),0x63752c,j%6?0x9eae4b:0xc59a45,k*(.83+rnd()*.27))
   }
   for(let j=0;j<5;j++){
    const a=TAU*j/5
    brush(patch(2,3,(u,v)=>{
     const w=(u-.5)*.041*(1-v)
     return [tip.x+v*.149*sin(a)+w*cos(a),h-.088*v*v+Math.abs(w),tip.z+v*.149*cos(a)-w*sin(a)]
    }),0x385622,0x68842f)
   }
  }
 }
 const reeds=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.821})
 reeds.onBeforeCompile=shader=>{
  shader.uniforms.air=clock
  shader.vertexShader='uniform float air;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float phase=air*.873+position.x*.75+position.z*.31;
   transformed.x+=max(0.,position.y)*(.024*sin(phase)+.008*sin(phase*2.52));
   transformed.z+=max(0.,position.y)*.014*cos(1.2*phase);
  `)
 }
 const blades=new T.Mesh(mergeGeometries(parts),reeds)
 blades.name='Papyrus and bank rushes';blades.receiveShadow=true;blades.castShadow=true
 scene.add(blades)
 return t=>{clock.value=t}
}

// Two pairs of wings beat out of phase. Long pauses near the stems keep
// the waterline quiet. Each flight follows a separate path above the flowers.
export function skimmers(scene){
 const insects=[]
 const blue=new T.Color(0x218e98),bronze=new T.Color(0x984019),dark=new T.Color(0x193b37)
 const finish=new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.36})
 const glass=new T.MeshStandardMaterial({color:0xffedbd,transparent:true,opacity:.473,metalness:.18,roughness:.284,side:T.DoubleSide,depthWrite:false})
 const beat={value:0}
 glass.onBeforeCompile=shader=>{
  shader.uniforms.beat=beat
  shader.vertexShader='uniform float beat;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float angle=.12+.378*sin(beat+sign(position.z)*1.01+modelMatrix[3].x);
   transformed.y+=abs(position.x)*sin(angle);
   transformed.x*=cos(angle);
  `)
 }
 for(let i=0;i<3;i++){
  const insect=new T.Group(),wings=[]
  const parts=[],colors=[]
  function enamel(g,col){
   parts.push(g)
   for(let j=0;j<g.attributes.position.count;j++)colors.push(col.r,col.g,col.b)
  }
  const jewel=i===1?bronze:blue
  enamel(new T.SphereGeometry(1,9,5).scale(.0063,.0068,.015),dark)
  enamel(new T.CylinderGeometry(.0033,.0024,.054,7).rotateX(-PI*.5).translate(0,.001,-.034),jewel)
  for(const s of [-1,1]){
   enamel(new T.SphereGeometry(.0045,7,5).translate(s*.0036,.002,.013),jewel)
   for(const p of [-1,1])wings.push(patch(2,7,(u,v)=>[
    s*v*.062,.004+.004*sin(v*PI),p*(.0052+v*.015)+(u-.5)*.018*sin(v*PI)**.592
   ]))
  }
  const body=mergeGeometries(parts)
  body.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const airfoils=new T.Mesh(mergeGeometries(wings),glass)
  insect.add(new T.Mesh(body,finish),airfoils)
  insect.name='Dragonfly';scene.add(insect)
  insects.push(t=>{
   const phase=t*.363+i*2.521,u=phase+.719*sin(phase*1.531)
   const x=(i===1?-1:1)*(i===2?5.09:1.784)
   insect.position.set(x+.82*sin(u),.456+.195*cos(phase*2.38)+.028*sin(phase*7),-.525+.647*cos(u*1.375))
   insect.rotation.y=Math.atan2(cos(u),-.93*sin(u*1.375))
  })
 }
 return t=>{beat.value=t*39;for(const update of insects)update(t)}
}
