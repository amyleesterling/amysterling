import * as T from './three.module.min.js'
import {personHit} from './roles.js?v=14'
import {charactersOn} from './motion.js?v=14'
import {soundEffect} from './music.js?v=14'
import {works,grid,ship,flock} from './nile.js?v=25'
import {riverSurface} from './current.js?v=16'
import {exhibit} from './models.js?v=14'
import {masonry} from './masonry.js?v=14'
import {orchard} from './orchard.js?v=25'
import {capital,curtain} from './palace.js?v=25'
import {visitor} from './attendants.js?v=25'
import {nursery} from './garden.js?v=25'
import {swimmer} from './crocodile.js?v=14'
const {PI,sin,cos,abs}=Math
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
export const duration=56
// A short imagined stretch of water. The palace landing marks the far end.
function banks(scene,tools){
 const {bake,texture,rand,box,rod,oval,shape,ring,painting,pot}=tools
 const m=masonry(scene,texture)
 const trees=orchard(scene,tools,841)
 const palm=(x,z,y,h)=>trees.palm(x,y,z,h,.91,false)
 const {add,done}=works(scene,texture),plants=nursery(scene,texture,rand)
 box('sand',0,-.4,-80,238,2.1,60)
 // Keep the channel open astern. The far bank turns towards the east
 // behind a cluster of painted houses and continues into the haze.
 const meander=z=>Math.max(0,z-60)**1.4*.061
 const contour=(s,z)=>meander(z)+s*(19+1.02*sin(.18*z)+1.79*sin(.064*z))
 const astern=[]
 for(const side of [-1,1]){
  box('sand',side*57,-.64,0,79,2.18,160)
  box('sand',side*58,.59,0,70,.5,156)
  for(let i=0;i<54;i++){
   const z=i*2.1-57,x=side*(17.8+1.4*sin(z*.21)+rand()),h=2.4+rand()*4.1
   // Only the exposed cap of the bank can be seen. Map the sand in
   // metres instead of stretching a whole texture over every mound.
   const bluff=new T.SphereGeometry(1,13,6,0,2*PI,0,1.39).scale(2.64,1.05,3.5)
   const {position:bp,uv}=bluff.attributes
   for(let j=0;j<bp.count;j++){
    const a=bp.getX(j),b=bp.getZ(j)
    bp.setY(j,bp.getY(j)+.057*sin(1.72*a+2.21*b+z))
    uv.setXY(j,.35*a+.36*i,-.35*b)
   }
   bluff.computeVertexNormals()
   shape(bluff,'sand',x,-.38,z)
   plants.tuft(x,.37,z,.54+rand()*.72)
   plants.tuft(x+.75*side,.45,z+1,.56+rand()*.8)
   for(let k=0;k<22;k++){
    const t=rand()*PI*2,a=x-side*(1.58+rand()),b=z+2*rand()
    const w=.051+rand()*.041,len=.64+rand()*1.47
    add(k%3?'rush':'reeds',grid(1,4,(u,v)=>{
     const lean=(.57+.31*sin(t*3.6))*v*v,width=w*(u-.5)*(1-.8*v)
     return [a+lean*cos(t)+width*sin(t),-.08+len*(v-.324*v**3),b+lean*sin(t)-width*cos(t)]
    }))
   }
   if(i%4===2&&z>-46&&z<46)palm(side*(16.72+rand()*2.4),z,.25,4.2+rand()*6.7)
   if(i%3===1&&z>-48&&z<48){
    // Layer recessed openings, overhanging parapets and shaded work terraces.
    const wall=side*(22+rand()*1.47),w=5.4+rand()*.74,H=3.38+rand()*1.75
    const face=(k,d,y,a,depth,height,width)=>box(k,wall-side*d,y,z+a,depth,height,width)
    const masonry=i%4===1?'ashlar':'adobe'
    face(masonry,-3,.8+H*.5,0,6,H,w)
    face('ashlar',.03,1.04,0,.19,.78,w+.12)
    face('cedar',.07,H+.65,0,.38,.18,w+.15)
    face(masonry,.03,H+1.03,0,.29,.58,w+.11)
    for(let k=-3;k<=3;k++)face('wood',.19,H+.51,k*.82,.49,.17,.18)
    for(let j=0;j<3;j++){
     const dz=-1.85+1.75*j,y=H-.38
     face('black',.04,y,dz,.1,.94,.78)
     for(const m of [-1,1])face('wood',.094,y,dz+m*.36,.15,1,.076)
     face('cedar',.12,y+.5,dz,.21,.13,1.03)
     for(let k=-2;k<=2;k++)face('wood',.117,y,dz+k*.11,.058,.94,.046)
    }
    face('wood',.09,1.96,.21,.22,2.34,1.34)
    face('black',.22,1.88,.21,.06,2.29,1.01)
    face('cedar',.16,3.12,.21,.51,.17,1.68)
    if(i%4){
     face('adobe',-4.9,H+1.87,-.39,6.23,2.68,4.3)
     face('plaster',-4.9,H+3.27,-.39,6.4,.19,4.5)
     for(const a of [-1.36,.72])face('black',-1.76,H+2.11,a,.129,1.07,.71)
    }
    if(i%3===1&&i%2){
     for(const k of [-1,1])rod('wood',wall-side*2.25,1.78,z+k*2,.073,3.46)
     for(let j=-4;j<=4;j++)box(j%2?'linen':i%4===1?'madder':'indigo',wall-1.4*side,3.31,z+j*.49,2.75,.055,.49,0,0,side*.19)
     for(let j=0;j<4;j++)pot(wall-side*1.94,.84,z-1.59+j*.53,.49+.35*rand(),j)
    }else for(let j=0;j<6;j++)face('ashlar',.42+j*.47,.85+j*.206,-1.89,.52,.22+j*.412,1.21)
   }
  }
  const bank=grid(15,100,(a,b)=>{
   const z=56+b*231,u=side>0?1-a:a
   const dx=(u**1.7)*81
   return [contour(side,z)+side*(dx-4.21),-.58+1.49*ease(dx,.04,6.8)+.122*sin(z*.67+side*dx)+.27*sin(z*.23)+Math.max(0,dx-14)*(.152+.072*sin(z*.07)),z]
  })
  shape(bank,'sand',0,0,0,0,0,0,true)
  for(let j=0;j<27;j++){
   const z=56+4.23*j,x=contour(side,z)
   if(j<11)plants.tuft(x,.117,z,1.42+rand())
   if(j%3!==0&&j<19)palm(x+side*(2.56+2*rand()),z,.33,4.6+rand()*6.8)
   if(j%5<3){
    const h=2.6+rand()*2.7,wall=x+side*(7+rand()*4.1)
    box('plaster',wall,h*.5+.61,z,6,h,4.9)
    box('wood',wall,h+.36,z,6.24,.15,5.01)
    box('ashlar',wall,h+.76,z,6.03,.43,4.955)
    for(const q of [-1,1])box('wood',wall+1.82*q,h-.531,z-2.5,.79,1.04,.15)
   }
  }
  for(let j=0;j<11;j++)box('rock',side*(49+rand()*17),1.65,-70+j*15,20,4+rand()*5,19,rand()*.4)
  bake()
 }
 done()
 for(const [x,z,r] of [[-46,-113,45],[-85,-122,31],[34,-141,32]]){
  shape(new T.ConeGeometry(r,r*.92,4).rotateY(.67),'plaster',x,r*.46,z)
 }
 // The market pier runs alongside the boat on the right.
 for(let i=0;i<14;i++)box('quay',3.04,.6,34.56-i*.386,3.45,.21,.38)
 for(const x of [1.46,4.52]){
  for(const z of [29.62,33.4]){
   const post=x===1.46&&z===33.4?2.44:x
   rod('wood',post,1.22,z,.091,3.5)
   for(let j=0;j<5;j++)rod('straw',post,2.71+j*.031,z,.098,.024)
  }
 }
 for(let j=0;j<10;j++)box(j%2?'indigo':'linen',3,2.96,29.5+.43*j,3.7,.071,.43)
 for(let j=0;j<5;j++)pot(1.84+.59*j,.713,30.14,.69+.31*rand(),j)
 for(let i=0;i<43;i++)box('cedar',1.52+i*.396,.6,37,.39,.21,4.5)
 for(let i=0;i<13;i++)box('quay',0,.6,-44.9-i*.43,5,.21,.422)
 for(let i=0;i<24;i++)box('quay',2.11,.6,-44.5+i*.4,1.27,.21,.392)
 for(let j=0;j<5;j++){
  const z=-44.3+j*2.28
  rod('wood',2.7,.28,z,.101,1.85)
  rod('gold',2.7,1.17,z,.12,.09)
  for(let k=0;k<4;k++)rod('straw',2.7,.87+k*.047,z,.117,.032)
 }
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   for(const [x,z] of [[1.59+i*2.99,37+s*2.16],[s*2.46,-45-i*1.16]]){
    rod('wood',x,.38,z,.112,1.94)
    for(let j=0;j<5;j++)rod('straw',x,1.08+.04*j,z,.126,.031)
   }
  }
  exhibit(scene,'urn',s*5.61,.65,-51.12,1.38,-s*.45)
  for(let i=0;i<2;i++)pot(s*(6.9+i*.91),.65,-50.96,.667+rand()*.53,i)
  for(let i=0;i<4;i++)pot(5.41+.81*i,.71,37+s*1.5,.73+rand()*.41,i+1)
  // Palm crowns stay outside the full roof footprint, including the side towers.
  for(let j=0;j<3;j++)palm(s*(24.6+j*2.43),-54-j*4,.6,7+rand()*3)
  for(let i=0;i<4;i++){
   const x=s*(3.65+2.64*i)
   capital(m,x,.65,-52.8,7.62,.585)
  }
  box('ashlar',s*7.9,4.42,-56,12.2,7.8,1)
  m.panel('relief',s*7.9,4.03,-55.479,11.98,4.12)
  curtain(m,s*3.39,8.09,-53.95,2.468,7.36,'wine',s)
  box('lapis',s*7.9,1.21,-55.43,12.2,1.14,.19)
  box('electrum',s*7.9,1.81,-55.41,12.2,.13,.26)
  box('blue',s*1.93,3.14,-55.23,.29,5,.32)
  box('gold',s*1.93,5.47,-55.19,.43,.24,.46)
  m.box('black',s*4.119,1.447,-50.72,1.49,.476,2.44)
  m.box('gold',s*4.119,1.68,-50.72,1.52,.045,2.471)
  exhibit(scene,'lion',s*4.119,1.703,-50.72,1.564,-s*.054)
  m.panel('rosettes',s*4.119,1.476,-49.495,1.416,.263)
  for(let j=0;j<4;j++)trees.bush(s*(19.816+j*2.04),.62,-50.92,1.51+rand(),true)
  const x=s*15.85
  box('ashlar',x,6.9,-58,5.24,12.54,10)
  box('glaze',x,12.88,-58,5.4,.6,10.28)
  box('electrum',x,13.31,-58,5.72,.25,10.53)
  m.panel('lotus',x,11.97,-52.98,5.22,1.12,2)
  for(const a of [-1,1]){
   rod('wood',x+a*1.37,7.74,-52.59,.088,14.23)
   rod('gold',x+a*1.37,14.74,-52.59,.121,.46,.018)
   curtain(m,x+a*1.37,14.05,-52.395,1.662,8.76,'wine',a)
  }
  for(let j=0;j<5;j++){
   box('ashlar',s*(10.85+j*.29),.7-j*.12,-49.41+j*.53,15.4,1.04-j*.13,.56)
   box('gold',s*(10.85+j*.29),1.21-j*.185,-49.13+j*.53,15.4,.052,.051)
  }
 }
 box('ashlar',0,6.91,-56,4,2.66,1)
 m.panel('sun',0,6.48,-55.47,4,1.21)
 box('ashlar',0,9.21,-54,27.42,1.95,5.16)
 m.panel('lotus',0,9.16,-51.404,27.38,1.262,8)
 for(const y of [8.31,9.92,10.28])box('electrum',0,y,-54,27.68,.17,5.33)
 m.panel('sun',0,9.52,-51.061,12.46,2.782)
 box('plaster',0,6.46,-70,27,12,1)
 painting('marsh',0,3,-69.48,13,4,3)
 for(let s of [-1,1]){
  box('wood',s*3.42,4.19,-58,1.4,7,7)
  rod('blue',s*1.62,2.94,-64,.279,5.02,.23)
  rod('gold',s*1.62,5.35,-64,.29,.66,.57)
 }
 box('wood',0,5.86,-58,8,.32,7)
 box('madder',0,.669,-57.74,2.3,.038,15.4)
 m.finish('Royal landing')
 for(let i=0;i<2;i++){
  const sail=ship(texture,'ferry')
  sail.rotation.y=i?1.08:-1.864
  sail.scale.setScalar(i?1.21:.967);scene.add(sail);astern.push(sail)
 }
 const along=plants.finish(),garden=trees.finish()
 return {step(t,p,cast=t){along(p);garden(t,p)
  for(let i=0;i<2;i++){
   const z=(i?99:68)+(i?-1:1)*Math.sin(t*.031+i)*10
   astern[i].position.set(meander(z)+(i?6:-5),.014*sin(t+i),z)
   astern[i].animate(cast,false)
  }
 },dispose:garden.dispose}
}
// Two leaves pivot inward around the door jambs when the ferry approaches.
function palaceDoors(scene,texture){
 const leaves=[]
 for(const s of [-1,1]){
  const hinge=new T.Group()
  scene.add(hinge);leaves.push(hinge)
  hinge.position.set(s*1.8,.65,-55.45)
  const {add,orb,done}=works(hinge,texture)
  for(let j=0;j<8;j++)add('timber',new T.BoxGeometry(.222,4.95,.15).translate(-s*(j+.5)*.225,2.475,0))
  for(const h of [.22,1.61,3.42,4.74]){
   add('gold',new T.BoxGeometry(1.8,.085,.04).translate(-s*.9,h,.09))
   for(let j=0;j<6;j++)orb('blue',-s*(.16+.295*j),h,.12,.036,.036,.014)
  }
  for(let i=0;i<12;i++){
   const a=i*PI/6
   add(i%2?'gold':'blue',new T.SphereGeometry(1,8,6).scale(.23,.068,.038).rotateZ(a).translate(-s*.9+cos(a)*.37,2.46+sin(a)*.37,.096))
  }
  orb('gold',-s*.9,2.46,.14,.14,.14,.04)
  orb('gold',-s*1.62,1.91,.17,.093,.093,.11)
  done()
 }
 return f=>leaves.forEach((leaf,i)=>leaf.rotation.y=(i? -1:1)*1.49*ease(f,.815,.984))
}
function welcome(texture,parent,x,y,z,role,phase,tone){
 const p=visitor(texture,role,phase,tone)
 const shade=new T.Mesh(new T.PlaneGeometry(.96,.72),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.054,.016,.008,.69*(1.-smoothstep(.07,.5,length(v-.5))));}'
 }))
 shade.rotation.x=-PI/2;shade.position.set(x,y+.014,z)
 if(parent.isGroup)shade.rotation.y=-.8*(x/5.3)**3
 parent.add(shade)
 parent.add(p);p.position.set(x,y,z)
 p.shade=shade
 p.mark=p.position.clone()
 return p
}
export function buildVoyage(scene,tools,rig,events){
 const {texture,desertSky,pick}=tools
 scene.fog=new T.FogExp2(0xf3d2ad,.0082)
 scene.add(new T.HemisphereLight(0xd7e9ff,0xeebd88,1.012))
 const sun=new T.DirectionalLight(0xffe0b4,4.571);sun.position.set(-34,46,18);scene.add(sun,sun.target)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,far:132})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.000145;sun.shadow.normalBias=.022
 const fill=new T.DirectionalLight(0xfff2d8,.39);fill.position.set(7,7,13);scene.add(fill)
 desertSky();const foliage=banks(scene,tools)
 const doors=palaceDoors(scene,texture)
 const birds=flock(scene),ferry=ship(texture,'passenger')
 ferry.rotation.y=-PI/2;scene.add(ferry)
 const dock=[welcome(texture,scene,-.917,.713,-46.32,'steward',0,1),welcome(texture,scene,.937,.713,-46.56,'lotuslady',2,2),
  welcome(texture,scene,-1.982,.707,-49.416,'guard',4,1),welcome(texture,scene,1.982,.707,-49.416,'guardred',2.6,2)]
 const vendor=welcome(texture,scene,1.9,.709,31.79,'baker',3,3)
 const loader=welcome(texture,scene,3.69,.709,32.31,'dockworker',1,3)
 for(const [i,p] of [...dock,vendor,loader].entries()){
  if(i<2)p.userData.assignment='guide'
  p.token=personHit(pick,p,p.position.x,p.position.y+.924,p.position.z)
 }
 const croc=swimmer(tools.rand)
 scene.add(croc)
 const replies=new Set(),noticed=[-99,-99,-99]
 let now=0,arriving=null,escort=-1,requested=false,blink=false,done=false,lastFoot=0
 function greet(i){
  if(i<0||i>2||finished||abs(rig.position.z-boats[i].boat.position.z)>20)return false
  if(now-noticed[i]<1.8)return true
  noticed[i]=now
  if(!replies.has(i)){replies.add(i);events.greet(replies.size)}
  return true
 }
 let dip=0
 let focus=-1,steer=0,finished=false
 const boats=['cargo','skiff','canopy'].map((kind,i)=>{
  const boat=ship(texture,kind)
  boat.rotation.y=PI/2;scene.add(boat)
  const side=i===1?1:-1
  const roles=[['sailor','baker','captain'],['porter','official','woman'],['captain','lotuslady','steward']][i]
  const crew=(i===0?[-3.05,-1.58,3.05]:[-2.85,-1.33,1.21]).map((x,j)=>
   welcome(texture,boat,x,.68+1.06*(x/5.3)**4,-side*(j===2?.53:.18),roles[j],i+j*.81,(j+i)%4))
  for(const person of crew){
   const token=personHit(pick,person,0,.92,0)
   token.userData.crew=i
   person.add(token)
  }
  const hit=pick(0,0,0,2.55,3.17,10.74,'Passing crew','',()=>{
   greet(i)
  })
  if(i===0){
   const sail=pick(0,5.4,0,4,4.52,6.48,'Cargo sail','',hit.userData.fn)
   boat.add(sail);sail.position.set(-.8,5.38,0)
   sail.geometry.rotateY(PI/2)
  }
  return {boat,crew,hit,side}
 })
 const water=riverSurface(scene,boats.map(b=>b.boat))
 const path=new T.CatmullRomCurve3([
  [0,.72,-38],[.518,.812,-38.44],[1.963,.778,-39.17],[2.062,.718,-41.63],[1.86,.711,-44.56],
  [.554,.711,-46.63],[0,.707,-49.13],[0,.654,-50.53],[0,.685,-55.51],[0,.69,-58.81]
 ].map(a=>new T.Vector3(...a)))
 const view=new T.Vector3()
 function step(t,cast=t,dt=0){
  now=cast
  // The original 36 choreography cues are spread over the entire crossing.
  const u=Math.min(t/duration,1)*36,ramp=3
  const distance=(u<ramp?u*u/(2*ramp):u>36-ramp?36-ramp-(36-u)**2/(2*ramp):u-ramp/2)/(36-ramp)
  const z=37-75*distance
  // Keep the fine shadows on this reach of river and its nearest dock.
  const center=Math.round((z-6)/8)*8
  sun.target.position.z=center;sun.position.z=center+18
  ferry.position.set(0,.015*sin(t*1.41),z)
  rig.position.set(0,.72,z)
  birds(t)
  let closest=-1
  steer=-.306*(1-ease(u,1.1,3.84))
  doors(distance)
  for(const [i,{boat,crew,hit,side}] of boats.entries()){
   const x=side*(4.3+.27*sin(t*.29+i)),bz=[15,-10,-37][i]+[.82,.76,.67][i]*u
   const gap=z-bz
   boat.position.set(x,.025*sin(1.32*t+i),bz)
   boat.rotation.set(.014*sin(t*1.24+i),PI/2,.012*sin(t*.86+i),'YXZ')
   hit.position.set(x,1.49,bz)
   const near=ease(gap,-8,-1)*(1-ease(gap,10,19))
   if(gap<17.5&&gap>-5.5)closest=i
   // Briefly look toward the greeting, never rotating a headset.
   const greeting=ease(gap,-8,.5)*(1-ease(gap,.5,15))
   const facing=Math.atan2(abs(x),gap+crew[1].position.x)
   steer-=side*T.MathUtils.lerp(1.12*greeting,Math.min(facing,1.53),ease(gap,-1.6,2)*(1-ease(gap,4,9)))
   boat.animate(cast,abs(gap)<11)
   for(const [idx,person] of crew.entries()){
    person.setDetail(abs(gap)<11)
    const dz=gap+person.position.x
    person.rotation.y=Math.atan2(-x,dz)-PI/2
    const answer=cast-noticed[i]-.193*idx
    const nod=ease(answer,0,.38)*(1-ease(answer,2,3.08))
    const hello=near*(idx===0?.76+.218*sin(cast*1.93):.148+.132*sin(cast*2.63+idx))
    person.wave(cast,Math.max(hello,nod),'crew')
    if(nod>.13)person.motion('wave',Math.min(5.2,1.33*answer+.773),.73*nod)
   }
  }
  const aboard=charactersOn(),lift=aboard?ease(t,.12,1.02):0
  vendor.rotation.y=Math.atan2(-1.9,z-31.79)
  vendor.wave(cast,aboard?ease(t,.87,1.73)*(1-ease(t,5.71,7.63)):0,'leave',lift)
  loader.rotation.y=Math.atan2(-3.69,z-32.31)
  loader.wave(cast,0,'crew')
  if(aboard&&t>.7&&t<6.02)loader.motion('wave',t-.7,ease(t,.7,1.35)*(1-ease(t,5.21,6.02)))
  else loader.motion('look',cast%7.83,.71*ease(cast%7.83,0,.51)*(1-ease(cast%7.83,7,7.81)))
  if(distance>.821&&arriving===null)arriving=cast
  // A skip to the landing can put the guides seven metres away. Complete
  // their walk before turning them around to lead the visitor up the jetty.
  if(requested&&escort<0&&(events.moored||!aboard||cast-arriving>=6.14))escort=0
  for(const [i,p] of dock.entries()){
   const side=i%2?1:-1
   const elapsed=arriving===null?0:cast-arriving
   const travel=i<2?5.59+i*.67:0
   const a=aboard&&!events.moored?T.MathUtils.clamp((elapsed-.42*i)/5.67,0,1):1
   const progress=escort<0?a:1
   const covered=travel*progress,walk=escort<0?ease(progress,0,.087)*(1-ease(progress,.918,1)):0
   p.position.set(p.mark.x,p.mark.y,p.mark.z-travel+covered)
   const hello=elapsed-5.27-.47*i
   p.setDetail(distance>.785)
   p.rotation.y=Math.atan2(-p.position.x,z-p.position.z)
   p.wave(cast,i>1?0:ease(hello,0,.79)*(1-ease(hello,3.98,4.91)),'dock')
   if(i<2){
    p.stridePose(covered,walk)
    if(escort>=0){
     const e=escort-.4*i,turn=ease(e,.16,1.39)
     const d=Math.max(0,e-1.03)*1.31
     p.rotation.y=-side*(.096+(PI-.096)*turn)
     p.position.set(side*(abs(p.mark.x)-.217*ease(d,1,6)),.713-.061*ease(d,3.42,4.13),p.mark.z-d)
     p.wave(cast,0,'dock')
     p.stridePose(d,ease(e,.93,1.47))
    }
    p.position.y-=.059*ease(-p.position.z,49.53,50.17)*(escort<0?1:0)
    p.shade.position.copy(p.position);p.shade.position.y+=.013
    p.token.position.copy(p.position);p.token.position.y+=.943
   }
  }
  foliage.step(t,rig.position,cast)
  // The swimmer surfaces on the starboard side, keeps pace, then dives
  // before the reed boat passes. Only the flat-screen guide turns to follow.
  const above=ease(u,8.6,10.55)*(1-ease(u,13.55,15.1))
  const watch=ease(u,8.95,10.87)*(1-ease(u,13.21,15.43))
  croc.visible=above>0
  croc.tick(t)
  const dx=2.61+.17*sin(t*1.4),ahead=3.2-.29*(u-10)
  croc.position.set(dx,croc.position.y-.53*(1-above),z-ahead)
  croc.rotation.y=-PI/2+.068*sin(1.35*t)
  steer=T.MathUtils.lerp(steer,-Math.atan2(dx,ahead),watch)
  dip=-.424*watch+.306*ease(u,27.2,35.6)
  if(watch>.46)closest=3
  water.update(t,above>.83?croc:null,ferry)
  if(escort>=0&&!done){
   escort+=dt
   const progress=T.MathUtils.clamp((escort-.51)/13.81,0,1)
   const f=blink?(progress<.2?0:progress<.54?.27:progress<.8?.573:.813):progress
   path.getPointAt(f,view)
   rig.position.copy(view)
   // Rise from the thwart, cross the side gangway and follow both greeters.
   if(!blink)rig.position.y+=.157*ease(escort,0,.546)*(1-ease(escort,.546,1.92))
   steer=-.248*ease(escort,0,.73)*(1-ease(escort,1.16,2.69))+.284*ease(escort,1.5,3.4)*(1-ease(escort,5.67,7.98))
   dip=.306*(1-ease(escort,0,1.53))-.083*sin(PI*f)
   if(!blink&&progress>0&&escort-lastFoot>.477){soundEffect(f<.53?'wood':'step');lastFoot=escort}
   if(progress===1){done=true;events.enter()}
  }
  if(u>=36&&!finished){finished=true;events.arrive()}
  else if(u<36&&closest!==focus){focus=closest;events.pass(closest)}
  events.progress(distance)
 }
 return {step,wave:(id=focus)=>greet(id),escort(inVR){if(!finished||requested)return false;requested=true;blink=inVR;return true},dip:()=>dip,follow:()=>steer,reflect:water.reflect,dispose(){water.dispose();foliage.dispose()}}
}
