// The room is an architectural reconstruction. A separate, removable
// collection shows possible grave goods and two examples of linen wrapping.
import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {mergeGeometries} from './merge.js'
import {masonry,patch,seedRandom} from './masonry.js?v=14'
import {relics} from './relics.js?v=14'
import {artisan} from './workshop.js?v=14'

const {PI,abs,sin,cos,pow,exp}=Math
const {lerp,clamp}=T.MathUtils
const west=-3.86,entry=4.061
export const chamberViews=[
 [-1.468,1.18,1.111,-.321],[3.085,.931,0,-.195],[-.971,.584,0,-.171],
 [entry,-.187,PI,-.096],[.105,-.947,PI,-.187],[2.632,.77,1.469,-.079]
]
const bay=[3.241,4.881]
function granite(scene,texture,rnd){
 const stones=[]
 const stone=(g,x,y,z,tint=1,inside=false)=>{
  const {position:p,normal:n,uv}=g.attributes
  const color=[],a=rnd(),b=rnd(),scale=inside?1.561:1.166
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
   let shade=tint
   if(!inside)shade*=.74+.26*clamp((v+y)/.913,0,1)
   if(inside){
    // The rim and all four faces are continuous on this hollow monolith.
    // One corner of the surviving chest is damaged.
    const chip=Math.max(0,(u+w-1.484)*.652)*clamp((v-.824)/.15,0,1)
    p.setY(i,v-chip)
    if(abs(u)<.375&&abs(w)<1.013&&v<1.044)shade*=.061+.231*pow(v,4)
    shade*=.67+.34*clamp(v/.38,0,1)
   }
   const s=(abs(n.getX(i))>.55?w:u)/scale,t=(abs(n.getY(i))>.55?w:v)/scale
   uv.setXY(i,a+s+.078*t,b+t-.078*s)
   color.push(shade,shade,shade)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  if(!g.index)g.setIndex(Array.from({length:p.count},(_,k)=>k))
  g.translate(x,y,z)
  stones.push(g)
 }
 function slab(x,y,z,w,h,d,tone=1){
  stone(new RoundedBoxGeometry(w-.004,h-.004,d-.004,1,.011),x,y,z,tone*(.866+.172*rnd()))
 }
 function courses(start,stop,y,z){
  let x=start
  while(x<stop){
   const width=1.67+rnd()*1.94
   const w=stop-x<width+.948?stop-x:width
   slab(x+w/2,y,z,w,1.16,.914)
   x+=w
  }
 }
 // Clear span 10.50 by 5.20 by 5.80 m. Five courses and nine ceiling
 // beams. Keep every block away from the open north passage.
 for(let j=0;j<5;j++){
  const y=(j+.5)*1.16
  courses(-5.52,5.52,y,-3.057)
  if(j>1)courses(-5.52,5.52,y,3.057)
  else{
   courses(-5.52,bay[0],y,3.057)
   courses(bay[1],5.52,y,3.057)
  }
  for(const s of [-1,1]){
   const dz=2.2+rnd()*.8
   slab(s*5.693,y,dz*.5-2.6,.886,1.16,dz)
   slab(s*5.693,y,dz*.5,.886,1.16,5.2-dz)
  }
 }
 for(let i=0;i<9;i++)slab((i-4)*10.5/9,6.031,0,10.5/9,.462,5.23,.73)
 for(let i=0;i<3;i++)coursesOfFloor(i)
 function coursesOfFloor(i){
  let x=-5.274
  while(x<5.26){
   const w=Math.min(5.274-x,1.781+rnd()*1.39)
   slab(x+w/2,-.179,(i-1)*1.74,w,.358,1.74,.87)
   x+=w
  }
 }
 for(let i=0;i<6;i++){
  const z=3.514+(i+.5)*1.381
  for(const s of [-1,1])slab(entry+s*1.066,1.155,z,.492,2.33,1.381,.76)
  slab(entry,2.47,z,1.676,.31,1.381,.72)
 }
 slab(entry,-.141,7.227,1.667,.282,9.281,.83)
 slab(entry,1.27,11.83,2.377,3,.31,.221)
 const surface=new T.MeshStandardMaterial({map:texture('estate/aswan.webp'),roughness:.68,vertexColors:true,envMapIntensity:.32})
 surface.bumpMap=surface.map;surface.bumpScale=.0021
 // The matte wall blocks scatter light more softly than the worked rim.
 surface.onBeforeCompile=program=>{
  program.fragmentShader=program.fragmentShader.replace('#include <map_fragment>',
   '#include <map_fragment>\n diffuseColor.rgb=diffuseColor.rgb*.207+vec3(.051,.027,.021);')
 }
 function finish(name,mat){
  const mesh=new T.Mesh(mergeGeometries(stones),mat)
  mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh)
  stones.length=0
 }
 finish('Aswan granite · five courses and nine beams',surface)
 const rim=new T.Shape()
 function rectangle(w,d,r,shape){
  shape.moveTo(w-r,d);shape.lineTo(w-.131,d);shape.lineTo(-w+r,d)
  shape.lineTo(-w,d-r);shape.lineTo(-w,-d+r);shape.lineTo(-w+r,-d)
  shape.lineTo(w-.134,-d);shape.lineTo(w-r,-d)
  shape.lineTo(w,-d+r);shape.lineTo(w,-d+.15);shape.lineTo(w,d-r);shape.closePath()
 }
 rectangle(.487,1.136,.013,rim)
 const hollow=new T.Path()
 rectangle(.349,.994,.011,hollow)
 rim.holes.push(hollow)
 const coffer=new T.ExtrudeGeometry(rim,{depth:1.033,steps:7,bevelThickness:.008,bevelSize:.006,bevelSegments:3})
 stone(coffer.rotateX(-PI/2),west,.008,0,.793,true)
 slab(west,.082,0,.726,.164,2.042,.188)
 const chest=surface.clone()
 chest.roughness=.613;chest.color.set(0xd4bba7);chest.envMapIntensity=.114
 finish('Khufu · plain granite coffer',chest)
}

// Two different, recumbent figures. The surface follows the contours of
// forehead, chin, shoulders, folded arms, knees and feet under a shroud.
// Strips are wound over the surface, so their edges can overlap and cast shade.
const profile=[
 // station along length, radius across, depth, centre above the bed
 [0,.002,.001,.123],[.009,.047,.051,.123],[.028,.087,.096,.126],
 [.054,.099,.119,.126],[.076,.097,.121,.126],[.099,.084,.111,.118],
 [.119,.07,.084,.116],[.139,.097,.087,.113],[.157,.178,.099,.119],
 [.19,.235,.115,.131],[.234,.244,.138,.141],[.285,.231,.145,.15],
 [.34,.217,.146,.152],[.405,.202,.136,.143],[.472,.194,.123,.13],
 [.516,.184,.112,.119],[.567,.159,.099,.114],[.628,.14,.087,.108],
 [.675,.131,.098,.108],[.72,.126,.091,.095],[.79,.119,.09,.094],
 [.848,.105,.073,.08],[.902,.087,.063,.071],[.93,.091,.065,.073],
 [.947,.095,.085,.093],[.959,.102,.121,.131],[.975,.101,.133,.138],
 [.988,.082,.115,.128],[.998,.037,.049,.124],[1,.002,.001,.123]
]
function contour(t){
 let j=1
 while(j<profile.length-1&&t>profile[j][0])j++
 const b=profile[j],a=profile[j-1],l=profile[Math.max(0,j-2)],r=profile[Math.min(j+1,profile.length-1)]
 const w=b[0]-a[0],u=clamp((t-a[0])/w,0,1)
 return [1,2,3].map(i=>{
  const m=(b[i]-l[i])*w/(b[0]-l[0]),n=(r[i]-a[i])*w/(r[0]-a[0])
  return lerp(a[i],b[i],u*u*(3-2*u))+u*(1-u)*(m*(1-u)-n*u)
 })
}
const bell=x=>exp(-x*x)
function shroud(m,x,y,z,wrapped){
 const length=wrapped?1.861:1.743,turns=wrapped?36:24
 function at(t,angle,extra=0){
  const [wide,deep,cy]=contour(t)
  const up=cos(angle),across=-sin(angle)
  const a=Math.max(up,0),scale=wrapped?1:.93
  const below=(1-a)*.011
  const face=bell((t-.078)/.012)*pow(a,19)*.044+bell((t-.104)/.009)*pow(a,8)*.023+bell((t-.06)/.011)*pow(a,3)*.008
  const arms=(bell((t-.303+.066*across)/.033)+bell((t-.373-.068*across)/.031))*.014*pow(a,2)
  const folds=sin(angle*15+.971*sin(t*27)+t*7)*.00195+cos(28*angle-t*19)*.00097
  const press=wrapped?.0023*sin(2*PI*t*turns+.6*angle):.006*abs(sin(angle*5+t*2))
  const e=(extra+folds+press)*Math.min(1,t*40,(1-t)*40)
  const dz=(wide*scale+e+below)*across
  let h=cy+(deep+e)*up+face+arms
  h-=.012*a*bell(across/.272)*bell((t-.695)/.227)
  return [(t-.5)*length,Math.max(.003,h),dz]
 }
 const whole=patch(155,42,(u,v)=>{
  const angle=v*PI*2
  return [...at(u,angle),u*5,v*2.7,.64+.25*cos(angle)]
 })
 m.add('linenwhite',whole,x,y,z)
 function band(i,t,t2,lean,r,material){
  const u0=PI*i*.64,fine=i%3?1:.981
  // Along the angle first, then backwards along the axis, to face outward.
  const g=patch(48,8,(u,v)=>{
   const angle=u*PI*2
   const slant=lean*sin(angle)+.0019*sin(angle*2+u0)+.0016*cos(angle*4+2*v+u0)
   const s=clamp(lerp(t2,t,v)+slant,.001,.999)
   const lip=[0,.0009,.00186,.00091,.00019,.00037,.0011,.0017,0][Math.round(v*8)]
   const edge=[.43,.84,1,.957,.937,.963,.937,.845,.529][Math.round(v*8)]
   const shade=(.823+.197*cos(angle))*fine*edge*(.91+.089*sin(u0))
   return [...at(s,angle,r+lip+.00161*(1-v)),u*2.311+i*.19,s*6.211+v*.1,shade]
  })
  m.add(material,g,x,y,z)
 }
 if(wrapped){
  for(let i=0;i<turns;i++){
   const a=i/turns,b=(i+1)/turns
   const lean=.0078*sin(a*19)+.0064*cos(a*32)
   band(i,a-.006,b+.004,lean,.004,'textile')
  }
  for(let [a,dir] of [[.167,.009],[.244,-.029],[.3,.033],[.371,-.031],[.441,.023],[.718,-.017],[.916,.008]]){
   band(2,a,a+.0215,dir,.01,'linenwhite')
  }
 }else{
  for(let a of [.047,.102,.187,.406,.542,.691,.833,.915,.956]){
   band(1,a,a+.024,.006,.006,'textile')
  }
  for(const s of [-1,1]){
   const g=patch(101,6,(u,v)=>{
    const t=.021+u*.957,a=s*(.18+.158*sin(t*16))+.19*(v-.5)
    return [...at(t,a,.013+.002*sin(v*PI)),t*7,v*.18,v===0||v===1?.56:.891]
   })
   m.add('textile',g,x,y,z)
  }
  for(const a of [.219,.327,.488,.663,.799,.887])band(4,a,a+.021,.002,.015,'linenwhite')
 }
}


// Shelf spacing is based on the largest dimension of each piece. Nothing
// on the display is represented as an object excavated in Khufu's chamber.
const cases=[
 [
  [['urn',.44],['jackal',.56],['coffer',.65],['incense',.54],['blooms',.46]],
  [['unguent',.196],['oils',.31],['shell',.195],['bracelet',.237],['casket',.391],['recurve',.276],['calcite',.331]]
 ],
 [
  [['headrest',.404],['mirror',.468],['collar',.525],['ewer',.442],['lugjar',.348]],
  [['linen',.359],['anklet',.205],['beads',.315],['diadem',.302],['pectoral',.265],['basin',.338],['box',.281]]
 ]
]
function displays(scene,tools,rnd){
 const {texture,stock,shade,panelText,pick,block}=tools,m=masonry(scene,texture,rnd)
 const craft=artisan(texture)
 function stand(x,z,w,d,s,high){
  const light=shade(x,.001,z,w*1.34,d*1.762)
  scene.add(light)
  block(x,z,w,d)
  for(const dx of [-1,1])for(const dz of [-1,1]){
   const u=x+dx*(w*.5-.104),v=z+dz*(d*.5-.101)
   m.shaft('ebony',u,high*.473,v,.042,high*.946,.057,10)
   m.shaft('copper',u,.057,v,.059,.106,.05,12)
   m.shaft('gold',u,high-.192,v,.059,.049,.057,10)
  }
  m.box('teak',x,high-.103,z,w-.035,.133,d-.019)
  m.box('ebony',x,high-.032,z,w,.049,d)
  m.box('navy',x,high-.008,z,w-.017,.016,d-.013)
  m.box('gold',x,high-.155,z,w+.005,.012,d+.005)
  if(!s)return
  m.panel('rosettes',x,high-.092,z+s*(.5*d+.002),w-.068,.081,5,s===1?0:PI)
 }
 function put(id,x,y,z,size,yaw){
  const item=relics.find(q=>q.id===id)
  const model=craft(item,true)
  if(!model)return
  const scale=size/Math.max(...model.extent)
  model.scale.setScalar(scale)
  model.position.set(x,y,z);model.rotation.y=yaw
  const [w,h,d]=model.extent.map(a=>scale*a)
  const contact=shade(x,y,z,w*1.47+.039,d*1.5+.027)
  scene.add(model,contact)
  const hit=pick(x,y+h*.5,z,Math.max(.144,w+.023),Math.max(.128,h+.034),Math.max(.145,d+.013),item.title,item.detail+' This model is part of our display. No list of Khufu’s burial gifts survives.')
  hit.userData.relic=item.index
  stock(hit,model,contact,{beads:id==='beads'||id==='collar'})
 }
 for(let j=0;j<cases.length;j++){
  const x=j?.112:3.103,z=j?1.967:-1.967,s=j?-1:1,w=j?4.314:3.781,angle=j?PI:0
  stand(x,z,w,1.112,s,.781)
  m.box('ebony',x,.885,z-s*.214,w-.134,.208,.624)
  m.box('blue',x,.984,z-s*.214,w-.133,.012,.624)
  m.box('gold',x,.956,z+s*.103,w-.149,.017,.011)
  cases[j].forEach((row,k)=>{
   const remaining=w-.15-row.reduce((sum,[,size])=>sum+size,0)
   const gap=remaining/row.length
   let u=-(w-.15)*.5
   for(const [id,size] of row){
    const a=u+(size+gap)*.5
    put(id,x+s*a,k?.781:.99,z+s*(k?.33:-.215),size,angle+s*.097*(rnd()-.5))
    u+=size+gap
   }
  })
  const title=j?'ROYAL OBJECTS   /   MODELS':'BURIAL GIFTS   /   MODELS'
  panelText(title,x,1.906,z-.578*s,2.008,.287).rotation.y=angle
  pick(x,1.906,z-.525*s,2,.279,.057,'What might have been here?','Nearby tombs give us clues. Queen Hetepheres had fine furniture and silver bracelets. Some of our examples come from later centuries. We do not know exactly what Khufu took with him.')
 }
 stand(-.918,-2.008,4.065,.906,0,.736)
 for(let i=0;i<2;i++){
  const x=-1.9+i*1.967,z=-2.008
  m.box('teak',x,.768,z,1.897,.06,.689)
  m.box('wine',x,.805,z,1.881,.026,.679)
  const shadow=shade(x,.817,z,2.54,.83)
  scene.add(shadow)
  shroud(m,x,.817,z,!i)
  pick(x,1.005,z,1.834,.4,.718,i?'A linen shroud':'Linen mummy model',i?'A shroud is a large piece of cloth. Look for long ties that hold it in place. Both figures are models for our time machine.':'Look for the overlapping linen strips. Egyptian embalmers used different ways of wrapping over time. No mummy of Khufu was found in this granite chest.')
 }
 panelText('LINEN WRAPPINGS   /   MODELS',-.951,1.462,-2.55,2.59,.279)
 panelText('𓏏    𓈖    𓇳    𓋹',-.951,2.039,-2.55,2.362,.568,true)
 pick(-.951,2.034,-2.475,2.41,.561,.094,'Projected signs','Look from left to right for bread, water, the sun and the sign for life. These are a lesson from the time machine. The chamber walls themselves are plain.')
 m.material('linenwhite').color.set(0xffe4bc)
 m.material('textile').color.set(0xfac48a)
 m.material('textile').normalScale.setScalar(.779)
 m.finish('Teaching models')
}

export function buildChamber(scene,tools){
 const {pick,texture,block,ao,blocked,retrace}=tools,rnd=seedRandom(48107)
 const m=masonry(scene,texture,rnd)
 granite(scene,texture,rnd)
 block(west,0,.988,2.286);ao(west,.001,0,2.781,3.937)
 block((-5.25+bay[0])/2,5.75,bay[0]+5.25,6.3)
 block((5.25+bay[1])/2,5.75,5.25-bay[1],6.3)
 pick(west,.521,0,1.013,1.07,2.329,'Khufu’s coffer','This hollow stone chest is called a sarcophagus. It is a single block of red granite, cut smooth and left plain. Its lid is missing. No mummy of Khufu or intact collection of treasures was found here.')
 function lamp(x,z,level=0){
  m.shaft('ebony',x,.423+level,z,.052,.835,.036,16)
  m.shaft('copper',x,.093+level,z,.149,.159,.052,17)
  m.shaft('copper',x,.859+level,z,.06,.139,.188,24)
  m.shaft('obsidian',x,.931+level,z,.177,.009,.175,24)
  m.ring('paleGold',x,.928+level,z,.185,.007)
  for(const y of [.23,.261,.732,.762])m.shaft('gold',x,y+level,z,.063,.015,.063,14)
  const flame=patch(14,16,(u,v)=>{
   const r=.029*pow(sin(PI*pow(v,.507)),1.14)
   return [r*sin(u*2*PI)-.013*v*v+.004*cos(v*7),.147*v,r*cos(u*2*PI)]
  })
  const glow=new T.Mesh(flame,new T.MeshBasicMaterial({color:0xffe1a0,toneMapped:false}))
  glow.position.set(x,.935+level,z)
  scene.add(glow);ao(x,.001,z,.711,.711)
 }
 function glow(x,y,z,power,radius,color){
  const light=new T.PointLight(color,power,radius)
  light.position.set(x,y,z);scene.add(light)
 }
 for(const s of [-1,1]){
  const x=-3.538,z=s*1.728
  lamp(x,z)
  pick(x,.57,z,.391,1.212,.398,'Visitor lights','It is dark deep inside the pyramid. The time machine brought lights so we can see.')
  block(x,z,.322,.322)
  glow(x,1.118,z,3.46,3.64,0xffa348)
 }
 for(let i=0;i<3;i++){
  for(const s of [-1,1]){
   m.box('dark',entry+s*.777,1.14,4.115+i*1.418,.271,2.29,.296)
   m.box('teak',entry+s*.728,.095,7.166,.187,.189,9.112)
  }
  m.box('dark',entry,2.237,4.115+i*1.418,1.708,.211,.317)
 }
 lamp(entry-.581,6.628)
 m.finish('Chamber · visitor lights and door')
 glow(entry,1.492,6.354,12.63,6.83,0xffd9a2)
 glow(2.786,2.41,-.622,9.769,5.925,0xffe4bd)
 glow(-.161,2.268,1.307,6.216,4.545,0xffdcbd)
 glow(-1.426,2.52,-1.317,7.56,4.58,0xffdfb6)
 const key=new T.SpotLight(0xffe4c3,35.74,8,.832,.724,2)
 key.position.set(-1.732,3.864,.402);key.target.position.set(-3.6,.64,0)
 key.castShadow=true;key.shadow.mapSize.setScalar(1024)
 key.shadow.bias=-.00028;key.shadow.normalBias=.009
 scene.add(key,key.target)
 pick(entry,1.093,7.48,1.541,2.14,.134,'Back to the Grand Gallery','Follow the light back down to the Great Step.',retrace)
 const at=scene.children.length,base=blocked.length
 displays(scene,tools,rnd)
 const models=scene.children.slice(at),bounds=blocked.slice(base)
 let visible=true
 return {static:true,update(){},show(on){
  if(on===visible)return
  visible=on
  for(const node of models){
   node.visible=on
   if(node.userData.title)node.userData.away=!on
  }
  if(on)blocked.push(...bounds)
  else blocked.length=base
 }}
}
