import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
import {seedRandom,vec,patch,TAU} from './masonry.js?v=14'
const {PI,sin,cos,abs,sqrt}=Math

// Split a date palm frond into pairs of tapering leaflets. The texture
// describes the slits and ribs while the mesh arches, folds and twists.
function pinnae(){
 const img=document.createElement('canvas')
 const x=img.getContext('2d'),w=img.width=512,h=img.height=1536
 const random=seedRandom(3907)
 const golden=x.createLinearGradient(0,0,0,h)
 golden.addColorStop(0,'#bac04f');golden.addColorStop(.6,'#838437');golden.addColorStop(1,'#a68b4a')
 x.fillStyle=golden
 x.beginPath();x.moveTo(.498*w,0);x.lineTo(.476*w,h);x.lineTo(.524*w,h);x.lineTo(.502*w,0);x.fill()
 for(const side of [-1,1]){
  for(let i=0;i<62;i++){
   const v=.003+i/66,d=w*side*(.112+.34*Math.pow(sin(PI*(v*.97+.006)),.47))*(.77+.31*random())
   const a=(1-v)*h,vary=random(),height=h*(.038+.127*sqrt(1-v))*(.63+.45*random())
   const grad=x.createLinearGradient(w*.5,a,w*.5+d,a-height)
   grad.addColorStop(0,'#34471d')
   grad.addColorStop(.31,['#5a7129','#4b632c','#748334'][i%3])
   grad.addColorStop(.83,['#849835','#667e30','#94a047'][i%3])
   grad.addColorStop(1,i%4?'#98a543':'#e3bf68')
   const xx=w*.5+side*2,pt=xx+d,py=a-height
   x.beginPath()
   x.moveTo(xx,a)
   x.bezierCurveTo(xx+d*.31,a-.27*height-9,xx+d*.65,py-17,pt,py)
   x.quadraticCurveTo(xx+d*.82,py+3,xx+d*.49,a-.46*height+3)
   x.lineTo(xx,a+16+4*vary)
   x.fillStyle=grad;x.fill()
   x.beginPath();x.moveTo(xx,a+3)
   x.bezierCurveTo(xx+d*.21,a-.18*height,xx+d*.65,py-8,pt,py)
   x.lineWidth=2.23;x.strokeStyle=i%3?'#9ea957':'#ccd16b';x.stroke()
  }
 }
 const tex=new T.CanvasTexture(img)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
function crown(rnd,low=false){
 const all=[]
 for(let i=0;i<30;i++){
  const a=i*2.4+.153*rnd(),open=i/30
  const r=(3.1+rnd()*1.32)*(.36+1.23*sin(1.72*open))*(1-.44*open**6)
  const reach=4.39-4.54*open+1.55*rnd()
  const swing=3.34*Math.pow(open,.77)+.65
  const twist=.64*(rnd()-.5)
  const frond=patch(low?1:2,low?6:12,(u,v)=>{
   const side=2*u-1
   const x=(low?.81:.69)*side*(.74+.26*rnd())*(1-.24*v)+twist*v*v
   const t=r*v
   const y=reach*v-swing*v*v-.227*abs(side)*(low?.28:1)+.141*sin(5.47*v+a)+side*twist*v
   return [sin(a)*t+cos(a)*x,y-.078,cos(a)*t-sin(a)*x,u,v,(.45+.62*v)*(1.22-.29*open)]
  })
  if(!low||i%3!==1)all.push(frond)
 }
 return mergeGeometries(all)
}
function blade(uv,cols=2,rows=2,curve=.2){
 return patch(cols,rows,(u,v)=>[u-.5,v,curve*(abs(u-.5)+v*v),uv[0]+uv[2]*u,1-uv[1]-uv[3]*(1-v),.57+v*.55])
}
function branches(rnd,low=false){
 const branch=blade([.504,.508,.487,.49],1,1),parts=[]
 for(let j=0;j<24;j++){
  const a=j*2.3999
  const lean=Math.acos(1-1.84*(j/24))
  const g=branch.clone().scale(.241,.388+.19*rnd(),.36)
  g.translate(0,.19,0).rotateX(lean).rotateY(a)
  if(!low||j%3===0)parts.push(g)
 }
 return mergeGeometries(parts)
}
export function orchard(scene,tools,seed=4112){
 const rnd=seedRandom(seed),{texture,ao,block}=tools,wind={value:0}
 const dummy=new T.Object3D(),batches=new Map(),detail=[]
 const fronds=pinnae(),leafTexture=texture('estate/leaves.webp')
 const leaves=new T.MeshStandardMaterial({map:leafTexture,side:T.DoubleSide,alphaTest:.395,roughness:.77,vertexColors:true})
 const date=leaves.clone();date.map=fronds;date.alphaTest=.301
 const trunk=new T.MeshStandardMaterial({map:texture('bark.webp'),normalMap:texture('estate/palm-n.webp',false),color:0xaf825d,roughness:.92,vertexColors:true})
 trunk.normalScale.setScalar(.81)
 const material=[leaves,date,trunk]
 for(const m of [leaves,date]){
  m.alphaToCoverage=true
  m.onBeforeCompile=s=>{
   s.uniforms.breeze=wind
   s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float phase=instanceMatrix[3].x+instanceMatrix[3].z*.72;
    float waving=sin(1.17*breeze+phase+position.x*.71)*.6+.4*sin(2.45*breeze+position.z+phase);
    transformed.x+=position.y*.018*waving;
    transformed.y+=.013*waving*length(position);
   `)
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    diffuseColor.rgb*=gl_FrontFacing?1.:1.21;
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*.17;
   `)
  }
 }
 // Texture coordinates below are normalized to a packed four-part sheet.
 const geo=[
  blade([.004,.013,.488,.459]),
  blade([.506,.008,.485,.487],2,2,-.2),
  blade([.008,.662,.104,.131],1,1),
  blade([.129,.667,.108,.13],1,1),
  blade([.255,.653,.099,.15],1,1),
  blade([.505,.505,.49,.49],2,2,.32),
  crown(rnd),branches(rnd),
  patch(13,18,(u,v)=>{
   const r=(.241+.091*(1-v)**6+.058*v**8+.018*sin(v*25)+.017*cos(u*13+v))
   return [r*sin(TAU*u)+.29*v*v,v*8,r*cos(TAU*u),u,v*4,.57+.44*Math.min(1,v*4)]
  })
 ]
 const afar={
  0:blade([.004,.013,.488,.459],1,1),
  6:crown(seedRandom(seed+11),true),
  8:patch(7,4,(u,v)=>[.26*sin(TAU*u)+.29*v*v,v*8,.26*cos(TAU*u),u,v*4,.81]),
  7:branches(seedRandom(413),true)
 }
 function inst(id,x,y,z,w,h,d,a,rx,rz,color=0xffffff,fine=false){
  dummy.position.set(x,y,z)
  dummy.rotation.set(rx,a,rz,'YXZ')
  dummy.scale.set(w,h,d);dummy.updateMatrix()
  const key=id+':'+((id===0||id>5||fine)?Math.floor(x/27)+':'+Math.floor(z/34):'all')
  if(!batches.has(key))batches.set(key,{id,fine,entries:[]})
  batches.get(key).entries.push([dummy.matrix.clone(),new T.Color(color)])
 }
 function palm(x,y,z,h,s=1,contact=true){
  const a=rnd()*TAU,lean=rnd()*.142-.067,scale=.87+s*.17
  inst(8,x,y-.08,z,scale,(h+.08)/8,scale,a,lean,0,0xe4d6c8)
  const offset=vec(.29*scale,h,0).applyEuler(new T.Euler(lean,a,0,'YXZ'))
  inst(6,x+offset.x,y+h,z+offset.z,s,.83+.21*s,s,a+rnd(),0,0,[0xfff8cc,0xeaf5d9,0xfaf0d7][Math.floor(rnd()*3)])
  if(contact){
   block(x,z,.6,.6);ao(x,y,z,3.84,3.84)
  }
 }
 function bush(x,y,z,r,gold=false){
  const c=[0xb9d481,0xc8e494,0xbfe392,0xbddd95,0xe2e893]
  for(let i=0;i<11;i++){
   const a=i*2.399,d=r*sqrt(rnd())*.785
   const u=x+sin(a)*d,w=z+cos(a)*d,h=r*(1.08-.5*d/r)
   inst(0,u,y,w,h*.92,h,h*.82,a,.12+.54*d/r,rnd()*.32,c[i%5],i>6)
   if(gold&&i%2===0){
    const v=y+h*(.558+.23*rnd())
    inst(1,u,v,w,r*.192,r*.196,r*.09,a,1.08+rnd()*.7,.3*rnd(),0xffeac8,true)
   }
  }
 }
 function grass(x,y,z,k,n=8){
  for(let j=0;j<n;j++){
   const a=2.4*j,d=k*rnd(),s=.63*k+.58*k*rnd()
   const u=x+sin(a)*d,w=z+cos(a)*d
   inst(2+j%3,u,y,w,s,s,s,a+rnd(),0,rnd()*.35,[0xbed380,0xd5eea9,0xfdffab][j%3],true)
  }
 }
 function vines(x,y,z,n,side){
  for(let i=0;i<n;i++){
   const t=i*.351
   const a=side===1?-PI/2:PI/2
   const h=.81+.22*rnd()
   inst(0,x-side*(.085+.057*sin(5*t)),y-t,z+.093*sin(4*t),.56,h,.34,a+1.48*(rnd()-.5),PI+.14,rnd()*.62-.36,0xc6d493)
  }
 }
 function fig(m,x,y,z,h,contact=true){
  const s=h/5
  const A=vec(x,y,z),B=vec(x+s*(rnd()-.5),y+h*.443,z+s*(rnd()-.5))
  m.bar('teak',A.toArray(),B.toArray(),.244*s,.151*s,8)
  for(let i=0;i<9;i++){
   const a=i*2.4,r=(.224+.182*rnd())*h
   const end=vec(B.x+r*sin(a),y+h*(.61+.295*rnd()),B.z+r*cos(a))
   const mid=B.clone().lerp(end,.56);mid.y+=.25*s
   m.bar('teak',B.toArray(),mid.toArray(),.135*s,.081*s,7)
   m.bar('teak',mid.toArray(),end.toArray(),.082*s,.035*s,6)
   for(let j=0;j<9;j++){
    const f=1.31*s+rnd()*s
    const loc=end.clone().lerp(mid,rnd()*.56)
    const alpha=j*2.4
    inst(7,loc.x+s*.758*sin(alpha),loc.y+(rnd()-.29)*s,loc.z+s*.758*cos(alpha),f,f*.71,f,alpha,rnd()*.88,0,[0xc9d18b,0xb9ce72,0xeae994,0xbce4bf][j%4],j>4)
   }
  }
  if(contact){block(x,z,.64,.64);ao(x,y,z,6.14*s,6.14*s)}
 }
 function finish(){
  const meshes=[]
  for(const {id,entries,fine} of batches.values()){
   const mesh=new T.InstancedMesh(geo[id],material[id===6?1:id===8?2:0],entries.length)
   entries.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
   mesh.receiveShadow=true;mesh.castShadow=!fine&&id!==0
   mesh.name='Garden · '+(['greenery','flowers','grass','grass','grass','leaves','palm crown','fig leaves','palm trunk'][id])
   mesh.computeBoundingBox()
   mesh.boundingBox.expandByScalar(.72)
   scene.add(mesh)
   meshes.push(mesh)
   if(fine||afar[id])detail.push([mesh,id,fine])
  }
  const update=(t,pos,xrMarket=false)=>{
   wind.value=t
   for(const [f,id,fine] of detail){
    const d=f.boundingBox.distanceToPoint(pos)
    f.visible=!fine||d<(xrMarket?8:15)
    if(afar[id])f.geometry=d>(xrMarket?8:id===7?19:31)?afar[id]:geo[id]
   }
  }
  update.dispose=()=>{
   for(const g of [...geo,...Object.values(afar)])g.dispose()
  }
  return update
 }
 return {palm,bush,grass,fig,vines,finish,inst}
}
