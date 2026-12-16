// A slow hand wheel. Inclined profiles follow the clay from the foot over
// the rim and down the inside. The same mesh is then handled in the market.
import * as T from './three.module.min.js'
import {seedRandom} from './masonry.js?v=14'
import {sunMap} from './surfaces.js?v=16'
import {reduced} from './motion.js?v=14'
import {soundEffect} from './music.js?v=14'

const {PI,sin,cos}=Math, turns=58, rows=43, ease=T.MathUtils.smoothstep
const key='sophieGizaClay1',names=['jar','bowl','flask']
let latest=-1
try{
 const saved=localStorage.getItem(key)
 if(/^[012]$/.test(saved))latest=Number(saved)
}catch{}

// Radius, height in cm. Five corresponding parts on each template keep
// the wall continuous during pulling, with a rolled lip and a thick foot.
const lump=[[0,0],[8.8,0],[11,1],[13.1,3.8],[13.3,7],[12.1,10],[9.9,12],[7.8,13.52],[5.01,14.5],[3.21,14.93],[2.9,14.99],[2.6,15],[2,15.01],[1.8,15.02],[1.52,15.04],[1.22,15.041],[.9,15.06],[.46,15.071],[.32,15.072],[.12,15.074],[0,15.08]]
const cup=[[0,0],[8.9,0],[10.5,1.2],[11.9,3.2],[12.8,5.8],[13.16,8.9],[13.58,11.6],[13.67,13.3],[13.5,14.9],[13.14,15.91],[12.55,16.38],[11.9,16.5],[11.06,16.36],[10.56,15.9],[10.25,15.13],[10.01,13.25],[9.73,9.98],[8.4,7.24],[6.05,5.48],[3.04,4.32],[0,4.28]]
const raised=[[0,0],[8,0],[9.18,1.15],[10.54,4.5],[10.8,10.7],[11.3,15.9],[11.67,20.1],[11.8,22.71],[11.78,24],[12,25.65],[11.79,26.38],[11.23,26.6],[10.62,26.45],[10.27,25.87],[10.22,24.5],[10.18,21.64],[9.88,14.87],[9.01,8.54],[8.11,4.69],[6.31,2.98],[0,2.77]]
const finished=[
 [[0,0],[7.4,0],[8.7,.73],[10.3,4.6],[13.29,10.3],[14.2,15.47],[13.02,20.65],[9.67,24.2],[7.56,26.76],[7.51,29.29],[8.93,30.09],[8.68,31.22],[7.8,31.56],[6.67,31.09],[6.23,27.7],[7.835,24.06],[11.72,19.12],[12.1,13.15],[8.53,5.17],[5.85,2.04],[0,1.85]],
 [[0,0],[6,0],[7.44,.65],[7.59,2.2],[11.28,4.31],[14.84,7.25],[16.34,9.42],[17.58,11.8],[18.21,14.28],[18.46,15.82],[18.6,16.57],[18.32,17.12],[17.77,17.28],[17.39,16.86],[17.14,15.66],[16.73,13.67],[15.36,10.74],[12.6,7.496],[8.32,4.86],[5.23,3.93],[0,3.53]],
 [[0,0],[6.5,0],[7.2,.55],[7.58,3.55],[10.6,9.72],[12.1,16.69],[10.83,21.91],[6.74,26.34],[4.73,29.12],[4.37,35.06],[5.3,36.33],[5.45,37.16],[4.4,37.68],[3.24,37.03],[3.1,32.06],[3.78,28.36],[9.44,21.16],[10.48,16.3],[8.9,10.72],[5.09,2.84],[0,2.14]]
]
function samples(data){
 const line=new T.CatmullRomCurve3(data.map(([x,y])=>new T.Vector3(x*.01,y*.01,0)))
 return line.getPoints(rows-1)
}
const templates=[lump,cup,raised,...finished].map(samples)

function vessel(texture){
 const geo=new T.LatheGeometry(templates[0].map(p=>new T.Vector2(p.x,p.y)),turns)
 const {position:p,uv}=geo.attributes
 const tint=new T.BufferAttribute(new Float32Array(3*p.count),3)
 geo.setAttribute('color',tint)
 const mat=new T.MeshStandardMaterial({
  map:texture('clay_plaster_diff.jpg'),normalMap:texture('clay_plaster_nor_gl.jpg',false),
  vertexColors:true,color:0xffffff,roughness:.42
 })
 const firing={value:0}
 mat.onBeforeCompile=shader=>{
  shader.uniforms.fired=firing
  shader.fragmentShader='uniform float fired;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 coord=vMapUv;
   vec3 grain=texture2D(map,coord).rgb;
   float u=coord.x*6.283185;
   float h=coord.y+.0037*sin(4.*u+coord.y*4.)+.0018*sin(8.*u);
   float wave=.041*sin(318.*h+u)+.027*sin(187.*h-u)+.015*sin(581.*h+u);
   float tooth=abs(fract(coord.x*18.)*2.-1.);
   float ivory=(1.-smoothstep(.002,.009,abs(abs(h-.63)-.069)))+
     (1.-smoothstep(.002,.012,abs(h-.59-.079*tooth)))+
     (1.-smoothstep(.002,.007,abs(h-.902)));
   float rim=smoothstep(.937,.954,h)+.72*(1.-smoothstep(.004,.014,abs(h-.529)));
   vec3 slip=mix(vec3(.53,.112,.041),vec3(.091,.025,.013),clamp(rim,0.,1.));
   slip=mix(slip,vec3(.92,.681,.365),clamp(ivory,0.,1.));
   vec3 earth=mix(vec3(.239,.088,.046),slip,fired);
   diffuseColor.rgb*=earth*(.68+grain.r*1.28+wave)*(1.+(grain.g-.24)*.44);
  `)
 }
 mat.customProgramCacheKey=()=> 'thrown-earthenware'
 const mesh=new T.Mesh(geo,mat)
 mesh.castShadow=mesh.receiveShadow=true
 function form(kind,stage){
  const shapes=[0,1,2,3+kind],i=Math.min(3,Math.floor(stage)),a=templates[shapes[i]],b=templates[shapes[Math.min(i+1,3)]]
  const f=ease(stage,i,i+1),h=T.MathUtils.lerp(a[24].y,b[24].y,f)
  firing.value=ease(stage,3,4)
  mat.roughness=.515+.088*firing.value
  mat.normalScale.setScalar(.39-.15*firing.value)
  for(let j=0;j<=turns;j++){
   const u=j/turns,t=u*2*PI
   for(let k=0;k<rows;k++){
    const index=j*rows+k
    const y=T.MathUtils.lerp(a[k].y,b[k].y,f)
    const radius=T.MathUtils.lerp(a[k].x,b[k].x,f)
    const hand=.006*sin(3*t+y*14)+.004*sin(5*t-y*6)+.003*sin(8*t+y*27)
    const height=y/h
    const r=radius*(1+hand*(1+4.38*(1-ease(stage,0,1)))+.0041*sin(y*613+t))
    p.setXYZ(index,r*sin(t),y*(1+.004*sin(3*t)+.0021*cos(10*t+y*7)),r*cos(t))
    uv.setXY(index,u,height)
    const interior=k>26?1-ease(height,.35,.99):0
    const shade=1-.52*(1-ease(height,.0,.134))-.81*interior*ease(stage,0,1)
    tint.setXYZ(index,shade,shade,shade)
   }
  }
  p.needsUpdate=tint.needsUpdate=uv.needsUpdate=true
  geo.computeVertexNormals()
  // A lathe duplicates the UV seam. Share its lighting after reshaping.
  const n=geo.attributes.normal,last=turns*rows
  for(let k=0;k<rows;k++){
   const q=new T.Vector3().fromBufferAttribute(n,k).add(new T.Vector3().fromBufferAttribute(n,last+k)).normalize()
   n.setXYZ(k,q.x,q.y,q.z);n.setXYZ(last+k,q.x,q.y,q.z)
  }
  geo.computeBoundingBox();geo.computeBoundingSphere()
 }
 return {mesh,form}
}

const story='You shaped Nile clay and turned the rim. A real pot has to dry before it goes into the kiln. Your time machine skipped the wait!'
export function homePot(scene,{texture,shade,pick,stock}){
 if(latest<0)return false
 const item=vessel(texture)
 item.form(latest,4)
 const x=-1.059,y=.854,z=-3.227,title='Your clay '+names[latest]
 item.mesh.position.set(x,y,z);item.mesh.scale.setScalar(1.33);item.mesh.name=title
 const shadow=shade(x,y,z,.627,.623)
 scene.add(item.mesh,shadow)
 const height=finished[latest][12][1]*.0133
 const hit=pick(x,y+.49*height,z,.464,height+.02,.44,title,story)
 stock(hit,item.mesh,shadow,{keep:true})
 return true
}

// Low bench with a stone pivot, wooden turntable, throwing rib, burnishing
// pebble, wet clay and a water dish. Its sides keep the centre aisle free.
function bench(m,x,z,ao,block,box,scene,texture){
 const rand=seedRandom(4679)
 block(x,z,.93,2.025)
 for(const a of [-1,1]){
  for(const b of [-1,1]){
   m.shaft('teak',x+a*.339,.31,z+b*.843,.078,.616,.067,9)
   ao(x+a*.339,.001,z+b*.843,.42,.38)
  }
  m.box('ebony',x+a*.339,.535,z,.078,.117,1.93)
 }
 for(let j=-2;j<=2;j++)box('worktop',x+j*.182,.621,z,.18,.071,2.01+rand()*.019)
 ao(x,.002,z,1.72,3.58)
 m.shaft('dark',x,.679,z,.216,.049,.151)
 m.shaft('limestone',x,.727,z,.142,.053,.101)
 ao(x,.661,z,.761,.743)
 const y=.658
 // A dish of water and the curved edge of a wooden smoothing tool.
 m.lathe('carmine',x,y,z-.742,[[0,0],[.072,0],[.102,.023],[.136,.087],[.14,.109],[.13,.111],[.119,.079],[.065,.024],[0,.017]],32)
 m.shaft('azure',x,y+.075,z-.742,.117,.007,.118,34)
 m.ring('copper',x,y+.096,z-.742,.136,.004)
 ao(x,y,z-.742,.421,.421)
 m.oval('teak',x+.212,y+.019,z-.691,.05,.014,.155,.42,.01,0,13)
 m.oval('ebony',x+.18,y+.033,z-.768,.012,.002,.016,0,0,0,9)
 m.oval('black',x+.151,y+.019,z-.478,.034,.022,.051,.53,0,0,9)
 for(let i=0;i<2;i++)m.bar('teak',[x-.249+i*.041,y+.009,z-.805],[x-.177+i*.032,y+.009,z-.419],.011,.006,7)
 // Fresh clay on a reed pad, and thumb-sized scraps.
 m.box('teak',x-.205,y+.015,z+.52,.36,.022,.34,.075)
 const clay=new T.DodecahedronGeometry(.158,5)
 const p=clay.attributes.position
 for(let i=0;i<p.count;i++){
  const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
  const k=1+.106*cos(28*a+41*b)*sin(19*c)+.061*sin(54*c+12*a+8*b)
  p.setXYZ(i,a*k,Math.max(-.079,b*.727*k)+.078,c*k)
 }
 clay.computeVertexNormals()
 // The spare clay is a smooth handful with a flattened foot.
 const n=clay.attributes.normal
 for(let i=0;i<n.count;i++){
  const q=new T.Vector3(p.getX(i),p.getY(i)-.081,p.getZ(i)).normalize()
  if(p.getY(i)>.002)n.setXYZ(i,q.x,q.y,q.z)
 }
 const handful=new T.Mesh(clay,new T.MeshStandardMaterial({
  color:0xa15c41,map:texture('white_plaster_rough_01_diff.jpg'),
  normalMap:texture('clay_plaster_nor_gl.jpg',false),normalScale:new T.Vector2(.46,.46),roughness:.636
 }))
 handful.castShadow=handful.receiveShadow=true
 handful.position.set(x-.205,y+.027,z+.525)
 scene.add(handful)
 ao(x-.205,y+.027,z+.525,.398,.39)
 m.nearby(x,z,7.5,()=>{
  for(let i=0;i<34;i++){
   const a=rand()*2*PI,r=.366+rand()*.091
   const u=x+r*sin(a),v=z+r*cos(a),k=.006+rand()**3*.016
   m.oval(i%3?'carmine':'teak',u,y+.003,v,k*.91,k*.36,k*1.41,a,0,0,6)
  }
 })
}

export function pottersWheel(scene,{m,box,ao,stock,shade,block,texture,pick,redraw,notify}){
 const x=-2.31,z=-1.126,y=.826
 bench(m,x,z,ao,block,box,scene,texture)
 const wheel=new T.Group()
 wheel.position.set(x,y,z)
 const disk=new T.Mesh(new T.CylinderGeometry(.332,.326,.074,52),new T.MeshStandardMaterial({
  map:sunMap(texture,'worktop'),normalMap:sunMap(texture,'worktop-n',false),normalScale:new T.Vector2(.29,.29),color:0xd8c8ae,roughness:.72
 }))
 disk.position.y=-.037;disk.castShadow=disk.receiveShadow=true;wheel.add(disk)
 const groove=new T.MeshStandardMaterial({color:0x543427,roughness:.86})
 for(const [r,h] of [[.296,-.0009],[.319,-.0009],[.329,-.027],[.329,-.043]]){
  const ring=new T.Mesh(new T.TorusGeometry(r,.0029,4,56),groove)
  ring.rotation.x=.5*PI;ring.position.y=h;wheel.add(ring)
 }
 const {mesh,form}=vessel(texture)
 const clay=mesh.geometry
 const shadeSpot=shade(x,y,z,.526,.526)
 mesh.position.set(x,y,z);mesh.name='Clay on a wheel'
 scene.add(wheel,mesh,shadeSpot)
 let kind=0,phase=0,progress=0,spin=0
 const next=(k=1)=>names[(kind+k)%3]
 const instructions=()=>[
  'Tap the clay to press a hollow.',
  'Tap again to pull the sides up.',
  'Tap the clay to shape the rim.',
  'One last tap to dry and fire your '+names[kind]+'.',
  'Lift your '+names[kind]+'! Tap the spare clay to make a '+next()+'.'
 ][phase]
 const prompt=()=>notify(instructions(),[
  'Select the clay to begin','Pull up the sides','Shape the rim','Dry and fire it','Lift your '+names[kind]+'!'
 ][phase])
 const hit=pick(x,y+.11,z,.412,.29,.412,'Potter’s wheel',story,advance)
 const diskHit=pick(x,y-.035,z,.606,.084,.606,'Turn the wheel','',advance)
 pick(x-.205,.765,z+.523,.325,.247,.295,'Spare clay','',()=>{
  if(phase<4||progress<4)return prompt()
  if(hit.userData.away)return
  mesh.geometry.dispose();mesh.geometry=clay
  kind=(kind+1)%3;phase=progress=0;spin=0
  delete hit.userData.goods
  hit.userData.title='Potter’s wheel';hit.scale.set(1,1,1)
  hit.position.set(x,y+.11,z);mesh.name='Clay on a wheel'
  form(kind,0);announce();redraw()
 })
 function announce(){prompt();soundEffect('dough')}
 function advance(){
  if(phase===4){if(progress===4)prompt();return}
  // If the child taps faster than the spin, finish the last pull first.
  if(progress<phase)update(2)
  phase++
  if(reduced())update(2)
  if(phase<4)announce()
  else if(progress<4)notify('Through the kiln in a flash…','Firing your pot…')
  redraw()
 }
 function update(dt){
  if(progress===phase)return
  const speed=phase===4?.94:.74
  progress=Math.min(phase,progress+(reduced()?1:dt/speed))
  const amount=ease(progress,phase-1,phase)
  form(kind,progress)
  if(!reduced())mesh.rotation.y=wheel.rotation.y=spin+PI*1.16*(1-(1-amount)**2)
  if(progress===phase){
   spin=mesh.rotation.y
   if(phase===4){
    // Lifting switches off casting shadows. If firing and pickup happen
    // between frames, Three can reuse the geometry from the previous
    // shadow pass. Give the same mesh a fresh, final vertex buffer so
    // the very first held frame already shows the finished silhouette.
    mesh.geometry=new T.BufferGeometry().copy(clay)
    clay.dispose()
    latest=kind
    try{localStorage.setItem(key,String(kind))}catch{}
    mesh.name=hit.userData.title='Your clay '+names[kind]
    stock(hit,mesh,shadeSpot,{market:true})
    soundEffect('gift')
    prompt()
   }
  }
 }
 form(kind,0)
 return {update,instructions,prompt,get stage(){return phase},get formed(){return progress===4}}
}
