import * as T from './three.module.min.js'
import {masonry,patch,clamp,TAU,seedRandom,vec} from './masonry.js?v=14'
import {paving,sunlight} from './clerestory.js?v=16'
import {gardens} from './garden.js?v=25'
import {courtPeople} from './attendants.js?v=25'
import {royalAudience} from './audience.js?v=25'
import {collection} from './gallery.js?v=25'
import {exhibits} from './offerings.js?v=14'
const {PI,sin,cos}=Math

// In plan the gate looks out over the lake (+Z). A shallow flight takes
// the whole width of the hall, with no invisible jumps at the side aisles.
export const raised=1.12,kingZ=-45.8
export function palaceFloor(z){
 return raised*clamp((-z-36.2)/3.78)-2.24*clamp((z-2.4)/7.28)
}
export function steps(m,z,y,n,run,rise,width){
 for(let i=0;i<n;i++){
  const top=y-(i+1)*rise
  m.box('limestone',0,top-.205,z+run*(i+.5),width,.41,run+.004)
  m.box('alabaster',0,top-.048,z+run*(i+1),width,.092,.048)
 }
}
export function capital(m,x,y,z,h,r,stone=false){
 const {shaft,box,lathe,ring}=m
 const s=h/10,top=y+h,base=stone?'plaster':'azure'
 box('limestone',x,y+.14*s,z,2.73*r,.28*s,2.73*r)
 lathe('alabaster',x,y,z,[[1.26*r,.28*s],[1.31*r,.34*s],[1.32*r,.41*s],[1.14*r,.56*s],[1.03*r,.59*s],[1.01*r,.66*s]],32)
 shaft(base,x,y+4.53*s,z,r,7.85*s,r*.807,32)
 // Lobes suggest a bundled stalk and give the columns a changing silhouette.
 m.nearby(x,z,16,()=>{for(let j=0;j<16;j++){
  const a=j*PI/8
  const stalk=t=>[x+sin(a)*r*t,z+cos(a)*r*t]
  const [u,v]=stalk(.942),[p,q]=stalk(.749)
  m.bar(base,[u,y+1.66*s,v],[p,y+7.5*s,q],r*.106,r*.09,6)
 }})
 for(let [level,w,radius,pattern] of [[1.14,.98,1.031,'reed'],[7.74,.54,.86,'rosettes']]){
  shaft('inlay',x,y+level*s,z,r*radius,w*s,r*(radius-.012),32,pattern,2)
  m.nearby(x,z,21,()=>{
   for(const a of [-1,1])ring('gold',x,y+(level+a*w/2)*s,z,r*(radius-.002),.051*s)
  })
 }
 shaft(stone?'teak':'royal',x,y+8.21*s,z,r*.88,.449*s,r*.88,24)
 for(let j=1;j<4;j+=2)shaft('gold',x,y+(8.06+j*.106)*s,z,r*.89,.109*s,r*.89,24)
 const profile=[[.85,8.37],[.862,8.57],[.91,8.75],[1.01,8.94],[1.23,9.16],[1.59,9.38],[1.66,9.45]]
 lathe('inlay',x,y,z,profile.map(([w,h])=>[w*r,h*s]),40,'lotus',2)
 shaft('gold',x,y+9.49*s,z,1.68*r,.116*s,1.68*r,40)
 shaft(stone?'plaster':'carmine',x,y+9.63*s,z,1.61*r,.22*s,1.46*r)
 box('limestone',x,top-.142*s,z,2.66*r,.293*s,2.66*r)
}
export function curtain(m,x,top,z,w,h,k='wine',side=1,ry=0){
 // Folded, gathered linen. The tie draws the lower folds off the vertical.
 const cloth=(u,v)=>{
  const hem=1-v,tie=Math.exp(-((hem-.63)**2)/.024)
  const t=TAU*(6*u+.057*sin(v*6+u*3))
  const wave=sin(t)*.104+sin(2*t+.6)*.023
  return [(u-.5)*w*(1-.66*tie-.12*(1-v))+side*w*(.29*tie+.11*hem),
    -h*hem-.073*(1+cos(t))*(1-v)**4,wave*(1-.56*tie)+.12*sin(PI*v),w*u,h*v,.68+.28*sin(t+.7)]
 }
 m.add(k,patch(64,17,cloth),x,top,z,ry)
 const g=patch(64,2,(u,v)=>{
  const [X,Y,Z]=cloth(u,.351+.035*v)
  return [X,Y,Z+.016,u,v]
 })
 m.add('inlay',m.decorate(g,'rosettes'),x,top,z,ry)
}

function structure(m,tools){
 const {box,shaft,panel,ring,lathe}=m
 const {ao,block}=tools
 const width=48,sideAisle=16.65
 // Ground, screen apertures, daises.
 steps(m,-39.98,raised,7,.54,.16,width)
 box('wall',0,-1.94,-25.7,width,3.21,56.2)
 box('wall',0,-1.65,-38.1,width,3.15,5.9)
 box('wall',0,-1.69,-47.24,width,2.69,14.52)
 for(const s of [-1,1]){
  // Solid perimeter up to the high run of lattice windows.
  box('wall',s*24.47,3.25,-26.1,.96,8.7,56.8)
  box('black',s*23.93,1.07,-26.1,.17,2.2,56.8)
  box('gold',s*23.82,2.19,-26.1,.21,.108,56.8)
  for(let i=0;i<7;i++){
   const z=-2.1-8*i
   box('limestone',s*23.86,4.67,z,.79,9.84,1.02)
   if(i<6)panel('relief',s*23.95,4.57,z-4,7.01,4.54,1,-s*PI/2)
   if(i%2===0){
    for(const p of [-1,1])box('teak',s*23.65,8.18,z-2.3+p,.19,2.23,.087)
   }
  }
  box('teak',s*23.87,9.26,-26.1,.67,.59,56.8)
  panel('lotus',s*23.35,6.98,-26.1,56.8,.72,19,-s*PI/2)
  for(let i=0;i<7;i++)for(const row of [0,1]){
   const z=-2-8*i,x=s*(row?sideAisle:7.36),y=palaceFloor(z)
   const r=row?.734:1.035
   capital(m,x,y,z,(row?9.34:12.16)-y,r,!!row)
   ao(x,y,z,6.65*r,6.65*r);block(x,z,r*2.47,r*2.47)
  }
  m.finish('Papyrus colonnade')
  // The lower roof leaves a long clerestory. Gaps between the high beams
  // let the directional light fall all the way onto the central aisle.
  box('teak',s*7.36,12.73,-26.15,1.72,1.19,56.42)
  panel('lotus',s*6.49,12.72,-26.15,56.25,.96,15,-s*PI/2)
  box('teak',s*sideAisle,9.73,-26.14,1.23,.81,56.44)
  box('teak',s*15.94,10.11,-26.2,16.3,.33,56.42)
  box('plaster',s*16.05,10.48,-26.17,16.66,.41,56.42)
  panel('reed',s*7.7,10.46,-26.17,56.41,.53,22,-s*PI/2)
  for(let i=0;i<15;i++){
   const z=1.45-3.94*i
   box('teak',s*16,9.65,z,16.05,.63,.52)
   box('teak',s*7.97,11.52,z,.5,1.78,.43)
   box('gold',s*7.97,11.84,z,.55,.158,.49)
  }
  for(const z of [-10,-26,-42]){
   const h=8.69-palaceFloor(z)
   curtain(m,s*17.48,9.27,z,3.8,h,'wine',s,s*PI/2)
   block(s*17.48,z,1.14,3.82)
  }
  // Slim runner borders echo the beadwork, with stone visible on either side.
  box('royal',s*3.35,.004,-19.2,.38,.008,33.96)
  for(const d of [-1,1])box('gold',s*(3.35+.215*d),.005,-19.2,.053,.012,33.96)
 }
 box('wall',0,7.6,-54.72,49.9,15.9,1)
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const x=s*(9+j*9.94)
   panel('relief',x,5.61,-54.19,9.88,6.58)
   box('royal',x,1.75,-54.09,9.88,1.32,.39)
  }
  curtain(m,s*5.69,12,-52.65,4.25,10.78,'wine',s)
 }
 box('royal',0,7.78,-53.74,10.28,13.31,.9)
 for(let s of [-1,1]){
  box('gold',s*4.98,7.8,-53.19,.15,13.3,.22)
  box('teak',s*4.72,7.8,-53.18,.26,13.3,.23)
  panel('signs',s*4.7,7.87,-53.04,12.72,.37,7,0,0,PI/2)
 }
 panel('sun',0,10.63,-53.22,9,2.13)
 for(let i=0;i<8;i++){
  const z=1-7.68*i
  box('teak',0,13.45,z,16.53,.71,.54)
  panel('reed',0,13.45,z+.281,16.3,.52,7)
  box('navy',0,13.88,z-2.63,16.6,.31,5.6)
  for(let k=0;k<5;k++)box('ebony',0,13.6,z-1.1*k,16.1,.29,.16)
 }
 // Monumental gate seen from the water garden.
 for(const s of [-1,1]){
  box('limestone',s*16.45,10.68,1.57,16.62,1.38,1.72)
  panel('lotus',s*16.45,10.73,2.443,16.57,.89,5)
  box('gold',s*16.45,11.41,1.57,16.78,.14,1.94)
  for(let j=0;j<2;j++)capital(m,s*(10.74+10.6*j),0,1.37,10,.87)
  for(const x of [10.74,21.34])block(s*x,1.37,2.49,2.49)
 }
 box('limestone',0,13.35,1.12,17.56,2.98,2.87)
 panel('sun',0,13.29,2.571,12.52,2.64)
 box('gold',0,14.91,1.12,17.92,.21,3.12)
 m.finish('Hall and clerestory')
}

function runner(m){
 const {box,panel}=m
 function carpet(z,y,d){
  box('wine',0,y+.011,z,4.52,.024,d)
  for(const side of [-1,1]){
   box('navy',side*2.07,y+.027,z,.267,.008,d)
   panel('rosettes',side*2.073,y+.034,z,d,.183,Math.max(1,Math.round(d/2)),PI/2,-PI/2,0)
   for(const a of [-1,1])box('gold',side*(2.068+a*.154),y+.03,z,.029,.009,d)
  }
 }
 // Bound end of the runner and the individual linen warp threads.
 const rand=seedRandom(34918)
 for(let i=0;i<2;i++)panel(i?'petals':'reed',0,.028,-14.53-.21*i,3.86,.196,4,0,-PI/2)
 m.nearby(0,-14.12,9,()=>{
  for(let i=0;i<130;i++){
   const x=4.48*(i/129-.5)
   const end=-14.087+rand()*.082
   m.bar(i%5?'linenwhite':'wine',[x,.011,-14.201],[x+.031*(rand()-.5),.009,end],.008,.012,4)
  }
 })
 carpet(-25.19,0,22.01)
 carpet(-42.63,raised,5.32)
 for(let j=0;j<7;j++){
  const y=raised-(j+1)*.16,z=-39.98+(j+.5)*.54
  carpet(z,y,.54)
  box('wine',0,y+.094,z-.268,4.52,.161,.019)
  m.bar('gold',[-2.34,y+.047,z-.218],[2.34,y+.047,z-.218],.023)
 }
 m.finish('Processional runner',false)
}

function day(scene,{texture}){
 const dir=vec(.285,1,.47).normalize()
 const sun=new T.DirectionalLight(0xffe0b7,5.05)
 const fill=new T.HemisphereLight(0xd1e6ff,0xf5b175,.946)
 const bounce=new T.DirectionalLight(0xffd39d,.254)
 bounce.position.set(-4,3,-6)
 sun.castShadow=true
 const size=matchMedia('(pointer: coarse)').matches?1536:2048
 sun.shadow.mapSize.set(size,size)
 sun.shadow.bias=-.00009;sun.shadow.normalBias=.018;sun.shadow.radius=2.1
 scene.add(sun,sun.target,fill,bounce)
 scene.fog=new T.FogExp2(0xf1cfaa,.0067)
 const sky=new T.Mesh(new T.SphereGeometry(330,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{sky:{value:texture('sky.webp')},cloud:{value:texture('estate/clouds.webp')},sunDir:{value:dir}},
  vertexShader:`varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}`,
  fragmentShader:`varying vec3 d;uniform sampler2D sky,cloud;uniform vec3 sunDir;void main(){
   vec3 n=normalize(d);
   float y=asin(clamp(n.y,-1.,1.));
   float a=atan(n.x,n.z)-atan(sunDir.x,sunDir.z);
   vec3 c=textureLod(sky,vec2(.6+.159155*a,.5+.31831*y*.67),.45).rgb;
   float glow=max(0.,dot(sunDir,n));
   vec3 vapor=textureLod(cloud,vec2(.62+.159155*a,.503+.31831*y),.45).rgb;
   c=mix(vec3(1.,.72,.48),c*vec3(1.07,1.19,1.34),smoothstep(-.065,.32,n.y));
   c=mix(c,vapor*vec3(1.09,1.14,1.28),.48*smoothstep(.026,.27,n.y));
   c+=vec3(1.,.76,.45)*(.37*pow(glow,13.)+1.15*pow(glow,375.)+3.*smoothstep(.99979,.99999,glow));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
 // Keep the shadow texel density highest by the king. Re-center in discrete
 // steps to avoid crawling shadows when the camera moves a few centimetres.
 let last='',shadowTime=-5
 return (t,pos,renderer,force)=>{
  const garden=pos.z>-.2,near=pos.z<-35
  const radius=garden?46:near?17:36
  const stride=radius*.48
  const x=Math.round(pos.x/stride)*stride,z=Math.round((pos.z+(garden?8:-3))/stride)*stride
  const key=[radius,x,z].join()
  if(last!==key||t-shadowTime>(garden?.69:.324)){
   last=key;shadowTime=t
   sun.target.position.set(x,0,z)
   sun.position.copy(sun.target.position).addScaledVector(dir,99)
   Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:6,far:205})
   sun.shadow.camera.updateProjectionMatrix()
   renderer.shadowMap.needsUpdate=true
  }
 }
}

export function palace(scene,tools){
 const {texture,ao,block,pick,bake}=tools,rand=seedRandom(302)
 const m=masonry(scene,texture,rand)
 paving(scene,texture);structure(m,tools);runner(m)
 const light=day(scene,tools)
 const audience=royalAudience(scene,m,tools,kingZ,raised)
 const show=exhibits(scene,m,tools)
 const galleries=collection(scene,m,tools)
 const visitors=courtPeople(scene,texture,[
  ...audience.court,...show,
  [-12.22,13.65,2.33,.989,'lady',3,-2.24,'gardener'],[-11.17,13.04,-1.14,1,'captain',0,-2.24],
  [-14.716,37.732,.971,.974,'lady',1,-2.24,'gardener'],
  [7.22,39.02,-1.34,1,'lotuslady',2,-2.24],[6.18,39.32,2.31,.98,'steward',0,-2.24],
  [24.46,14,-1.92,.992,'woman',1,-2.24],[-26.85,50.73,.271,.977,'captain',0,-2.24],
  [-3.56,96.86,2.2,1,'captain',3,-2.24],[3.55,95.32,-1.77,1,'steward',1,-2.24]
 ],ao,block,pick)
 bake()
 const air=sunlight(scene)
 const park=gardens(scene,tools)
 const carving=[]
 scene.traverse(o=>{if(o.userData.adjustRelief)carving.push(o.userData.adjustRelief)})
 return {
  royalGift:audience.royalGift,
  update(t,pos,renderer,force,cast=t){
   air.update(t,pos)
   light(Math.max(cast,t),pos,renderer,force)
   for(const adjust of carving)adjust(pos)
   audience.update(cast,pos)
   galleries(pos)
   visitors(cast,pos)
   park.update(t,pos)
  },
  reflect:park.reflect,dispose(){air.dispose();park.dispose()}
 }
}
