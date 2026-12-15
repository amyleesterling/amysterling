import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
import {seedRandom} from './masonry.js?v=13'
import {charactersOn,reduced} from './motion.js?v=13'
import {soundEffect} from './music.js?v=13'

const {cos,sin,PI}=Math
const v=(...a)=>new T.Vector3(...a)
const {lerp,smoothstep:ease}=T.MathUtils
// A continuous surface is pressed, rounded, fitted into the conical mold and
// risen. The top crust is darker than the sides which were inside the pot.
function bread(){
 const slices=54,rings=32
 const geometry=new T.SphereGeometry(1,slices,rings)
 const p=geometry.attributes.position,colors=[]
 // Tiny pores, toasted patches and flour left on the crust.
 const rnd=seedRandom(548),pixels=new Uint8Array(512*256*4)
 for(let j=0;j<256;j++)for(let i=0;i<512;i++){
  const F=(i*2*PI/512),u=sin(F)*sin(PI*j/256),w=cos(F)*sin(PI*j/256),q=j/255
  const grain=rnd(),bubbles=grain<.03?.46:.96+.04*grain
  const v=bubbles*(.89+.174*rnd()+.042*sin(w*23+u*7+q*10)*cos(w*13-u*4)+.033*sin(w*48+u*82))
  const base=4*(i+512*j),t=1-.176*ease(q,.52,.96)+.13*cos(u*18+w*4+sin(q*16))*ease(q,.65,1)
  pixels[base]=Math.min(255,241*v);pixels[base+1]=Math.min(255,247*v*t)
  pixels[base+2]=Math.min(255,248*v*t);pixels[base+3]=255
 }
 const crumb=new T.DataTexture(pixels,512,256);crumb.needsUpdate=true
 crumb.wrapS=T.RepeatWrapping;crumb.magFilter=T.LinearFilter;crumb.generateMipmaps=true;crumb.minFilter=T.LinearMipmapLinearFilter
 for(let j=0;j<=rings;j++)for(let i=0;i<=slices;i++){
  const a=i*2*PI/slices,b=j*PI/rings
  const u=sin(b)*cos(a),w=sin(b)*sin(a)
  const toast=.91+.146*sin(39*u+4*w)*sin(36*w+u)+.087*cos(73*w+17*u)
  const split=Math.max(0,cos(9*u+.52*sin(w*5))-.84)*ease(1-j/rings,.64,.93)
  colors.push(toast,toast*(.912+split),toast*(.781+split))
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.882,map:crumb,bumpMap:crumb,bumpScale:.009})
 const shape=new T.Mesh(geometry,mat),loaf=new T.Group(),seedBits=[]
 const dough=new T.Color(0xffefc6),brown=new T.Color(0xc67e3c)
 for(let i=0;i<32;i++){
  const a=i*2.401,r=Math.sqrt(rnd())*.099,x=r*cos(a),z=r*sin(a)
  const y=.215+.037*(1-r*r/.0177)
  seedBits.push(new T.SphereGeometry(1,7,4).scale(.0024,.0017,.0059).rotateY(PI*rnd()).translate(x,y,z))
 }
 const crust=new T.Mesh(mergeGeometries(seedBits),new T.MeshStandardMaterial({color:0xdca464,roughness:.724}))
 loaf.name='A fresh loaf';loaf.add(shape,crust)
 shape.castShadow=shape.receiveShadow=true
 let last=''
 function form(pressure,conform,rise,roll){
  const key=[pressure,conform,rise,roll].join()
  if(key===last)return
  last=key
  mat.color.copy(dough).lerp(brown,rise)
  for(let j=0;j<=rings;j++)for(let i=0;i<=slices;i++){
   const a=i*2*PI/slices,b=j*PI/rings,q=cos(b),r=sin(b),u=1-j/rings
   const bulge=.982+.015*sin(5*a+b)*r+.018*sin(7*b+3*a)*r+.009*cos(19*a)*r
   const skin=.0016*sin(17*a+b*28)*sin(b*23)*r
   const top=ease(u,.677,.769)
   const fill=1-ease(u,.657,.999)
   const width=Math.min(1,u*42)*(.063+.074*Math.min(1,u/.712))*Math.sqrt(Math.max(0,fill))
   const x=-lerp(r*(.172+.014*pressure-.072*roll),width*.951,conform)*cos(a)*bulge
   const z=lerp(r*(.121+.024*pressure-.014*roll),width*.951,conform)*sin(a)*bulge
   const raw=.083*(1-.319*pressure)*(q+1)+.021*roll*(q+1)
   const risen=-.022+Math.min(.216,.315*u)+(.056*rise-.029)*top+.031*top*(1-fill)*rise-.004*rise*top*Math.pow(Math.max(0,cos(47*x+3*sin(z*17))),6)
   p.setXYZ(j*(slices+1)+i,x,lerp(raw,risen,conform)+skin,z)
  }
  p.needsUpdate=true;geometry.computeVertexNormals()
  crust.scale.set(1,1,1)
  crust.visible=rise>.88
 }
 form(0,0,0,0)
 return {loaf,form}
}

const messages=[
 'Press and fold the dough made from emmer wheat.',
 'Round the dough and settle it in a clay mold.',
 'The hot clay bakes the bread. Watch it rise!',
 'Fresh bread! Pick it up and turn it over.'
]
const marks=[1.84,6.62,10.64,14.18]
export function baking(scene,{texture,pick,stock,shade},actor,basket){
 const station=new T.Group()
 station.name='Bread making';station.visible=false;scene.add(station)
 const {loaf,form}=bread()
 const mount=(g,m,x,y,z)=>{
  const ob=new T.Mesh(g,m)
  ob.position.set(x,y,z);ob.castShadow=ob.receiveShadow=true;station.add(ob)
  return ob
 }
 const board=new T.MeshStandardMaterial({color:0xe0ba82,map:texture('rough_wood_diff.jpg'),roughness:.84})
 mount(new T.BoxGeometry(.908,.03,.634),board,0,.885,-3.662)
 const flour=[],rnd=seedRandom(2911)
 for(let j=0;j<206;j++){
  const a=j*2.39,r=.037+.151*rnd(),s=.0015+.004*rnd()
  flour.push(new T.SphereGeometry(1,6,3).scale(s,.59*s,s).translate(-.137+1.56*r*cos(a),.902,-3.742+1.031*r*sin(a)))
 }
 mount(mergeGeometries(flour),new T.MeshStandardMaterial({color:0xffedc2}),0,0,0)
 const clay=new T.MeshStandardMaterial({color:0xd67a42,roughness:.794,map:texture('clay_plaster_diff.jpg')})
 const potX=.225,potZ=-3.786
 const pot=mount(new T.LatheGeometry([[0,0],[.081,0],[.099,.061],[.151,.189],[.167,.199],[.163,.225],[.144,.225],[.072,.033],[0,.033]].map(([r,y])=>new T.Vector2(r,y)),46),clay,potX,.9,potZ)
 mount(new T.TorusGeometry(.155,.007,8,45).rotateX(PI/2),clay,potX,1.125,potZ)
 station.add(shade(potX,.902,potZ,.431,.44))
 const glow=new T.PointLight(0xff9132,0,1.1)
 glow.position.set(potX,1.103,potZ+.124)
 station.add(glow)
 const steam=new T.Group()
 for(let i=0;i<5;i++){
  const curve=new T.CatmullRomCurve3(Array.from({length:10},(_,j)=>v(.013*sin(i+j*.71),j*.025,.009*cos(i+j*.83))))
  steam.add(new T.Mesh(new T.TubeGeometry(curve,17,.0041,5),new T.MeshBasicMaterial({color:0xfff7eb,transparent:true,depthWrite:false})))
 }
 station.add(steam,loaf)
 const shadow=shade(0,0,0,.59,.44)
 station.add(shadow)
 const token=pick(0,0,0,.311,.315,.288,'Warm emmer loaf','At Giza, excavators found bakeries with ash and stacks of clay molds. Here we sped up the baking so you could see one loaf rise. Can you see how the pot shaped it?')
 token.userData.away=true
 stock(token,loaf,null,{onTake:()=>soundEffect('dough')})
 let t=0,phase=-1,paused=false,single=false,lastBeat=-1
 const status=()=>window.dispatchEvent(new CustomEvent('egypt-baking',{detail:{
  phase,paused,single,message:messages[phase]||''
 }}))
 function setPhase(n){
  if(phase!==n){phase=n;status()}
 }
 function stop(){
  if(phase<0)return
  token.userData.away=true
  station.visible=false;basket.shadow.visible=basket.object.visible=true;basket.hit.userData.away=false
  setPhase(-1)
 }
 function command(action){
  if(action==='stop')return stop()
  if(action==='start'||phase===3){
   t=0;paused=false;lastBeat=-1;single=reduced()||!charactersOn()
   station.visible=true;basket.shadow.visible=basket.object.visible=false;basket.hit.userData.away=true
   token.userData.away=true;phase=0
   if(single)t=marks[0]
   status()
  }else if(single){
   t=marks[phase+1];setPhase(phase+1)
  }else{paused=!paused;status()}
 }
 function animate(dt){
  if(phase<0)return
  if(!single&&!paused)t=Math.min(marks[3],t+dt)
  setPhase(t<4.76?0:t<8.12?1:t<13.74?2:3)
  const roll=ease(t,4.63,5.976),push=(1-cos(t*2*PI/1.19))*.5*(1-roll)
  const lift=ease(t,5.625,6.392)-ease(t,7.417,8.125)
  const across=ease(t,6.241,7.528),fit=ease(t,7.49,8.18),rise=ease(t,8.389,11.452)
  const show=ease(t,11.68,12.642),offer=ease(t,12.725,13.936)
  const beat=Math.floor(t/1.19+.53)
  if(beat!==lastBeat&&beat>0&&beat<=4&&t<5){lastBeat=beat;soundEffect('dough')}
  const x=lerp(-.123,potX,across)-potX*offer
  const z=lerp(-3.87+push*.068,potZ,across)+.035*offer
  const y=.903+.305*lift+.055*fit+.373*show-.148*offer
  if(loaf.parent===station){
   loaf.position.set(x,y,z);loaf.rotation.y=t*.148
   form(push,fit,rise,roll)
   token.position.set(x,y+.119,z)
   token.userData.away=t<13.74
  }
  shadow.position.set(x,.902,z);shadow.visible=y<1.073&&!fit
  glow.intensity=(.245+.04*sin(t*11.37))*(fit-show)
  clay.emissive.setHex(0xff480d);clay.emissiveIntensity=.175*(fit-show)
  for(const [i,wisp] of steam.children.entries()){
   const u=(t*.623+i*.2)%1
   wisp.visible=loaf.parent===station
   wisp.position.set(x+(i-2)*.035+.011*sin(t*3),y+.184+u*.089,z+.017*cos(i*2.78))
   wisp.material.opacity=Math.max(0,.313*sin(u*PI)*ease(t,9.191,10.187)*(1-ease(t,13.22,14.18)))
   wisp.scale.y=.19+u*.877
  }
  const waiting=ease(t,7.6,8.69)-ease(t,10.928,11.88)
  actor.bending?.(t,(1-offer)*.86+.17)
  const goals=[-1,1].map(s=>{
   const rollHand=roll-ease(t,11.52,12.316)*.56
   const sx=x+s*lerp(.101,.14,roll)+s*.1*waiting-s*.015*offer
   const sy=lerp(y+.22-.065*push,y+.117-.106*offer,roll)+.045*waiting
   const sz=z-.097-.055*waiting
   const wrist=actor.worldToLocal(v(sx,sy,sz))
   return [wrist,v(-s*(.225-.111*offer),-.139+.171*roll,1),
    v(-s*rollHand,lerp(-1,-.145,roll)+offer*1.113,-.13)]
  })
  actor.guideHands?.(goals)
 }
 return {command,animate,stop,token,get active(){return phase>=0},get playing(){return phase>=0&&!single&&!paused&&t<marks.at(-1)},get finished(){return phase===3}}
}
