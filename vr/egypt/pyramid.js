import * as T from './three.module.min.js'
import {masonry,patch,seedRandom} from './masonry.js?v=14'
import {orchard} from './orchard.js?v=25'

const {abs,atan,PI}=Math
const {clamp,lerp,smoothstep:ease}=T.MathUtils
// Section from the original north entrance. All coordinates in metres,
// with the foot of the Grand Gallery at zero. Increasing Z heads outside.
const slope=.5,run=1/Math.hypot(1,slope),door=67*run,fork=39*run
const gallery=46.7*run,threshold=(door-2*fork)*slope,ground=threshold-17
export const endPassage=-gallery-8.55
export const pyramidFloor=z=>{
 if(z>door)return Math.max(ground,threshold-(z-door)*.5)
 if(z>=fork)return (z-2*fork)*.5
 if(z>=-gallery)return -z*.5
 return gallery*.5+.81*clamp((-z-gallery)/1.64,0,1)
}
export const pyramidViews=[
 [0,99.21,0,.37],[0,door+2.11,0,-.065],[0,fork+.91,0,.291],
 [0,-.82,0,.504],[0,-gallery-1.98,PI,-.32],[0,door-2.26,PI,.114]
]
export const steps=[
 {to:door+.025,label:'Climb the steps',name:'Great Pyramid',hint:'Point at the steps to climb, or take a guided walk.'},
 {to:fork,label:'Go inside',name:'North entrance',hint:'Through the door, the passage slopes down.'},
 {to:-.82,label:'Walk up',name:'Ascending passage',hint:'The passage climbs again. Follow the lights.'},
 {to:-gallery-2.02,label:'Walk the gallery',name:'Grand Gallery',hint:'Can you count seven steps in each high wall?'},
 {to:endPassage+.04,label:'Enter the chamber',name:'Great Step',hint:'The low doorway leads to the King’s Chamber.'}
]
export const segment=z=>z>door+.61?0:z>fork+.72?1:z>1.64?2:z>-gallery-1.49?3:4
export function tiltOnPath(z){
 return .296-.727*ease(door-z,-2.74,2.96)+.794*ease(fork-z,-2.85,2.881)+.071*ease(-z,-2,2)-.525*ease(-gallery-z,-4.32,1.51)
}
function approach(scene,m,tools){
 const {texture,pick,block,ao,desertSky}=tools,rnd=seedRandom(481)
 desertSky()
 scene.fog=new T.FogExp2(0xffdda4,.00341)
 const sun=new T.DirectionalLight(0xffebc8,3.77)
 sun.position.set(-49,54,117);sun.target.position.set(0,-6,62)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(1536)
 Object.assign(sun.shadow.camera,{left:-30,right:30,top:33,bottom:-27,near:.51,far:164})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00031;sun.shadow.normalBias=.018
 scene.add(sun,sun.target)
 const bounce=new T.HemisphereLight(0xfffbef,0xe7b571,1.432)
 scene.add(bounce)
 // Four sloped casing planes, split around the portal. The opening is a
 // real gap with a view back to the sky at the north end of the passage.
 const half=115.2,height=146.6,peak=ground+height,k=half/height
 const center=door-(peak-threshold)*k
 const face=y=>center+(peak-y)*k
 function slab(y0,y1,side=0,back=0){
  const shape=patch(2,4,(u,v)=>{
   const y=T.MathUtils.lerp(y0,y1,v),depth=face(y)-center
   const x=(7.14-depth)*(1-u)+(7.14+depth)*u
   const a=side===0?x:side<0?T.MathUtils.lerp(7.14-depth,-1.025,u):T.MathUtils.lerp(1.025,7.14+depth,u)
   return [a-7.14,y,depth,a/4.426,y/4.426,.92+.057*rnd()]
  })
  m.add('plaster',shape,7.14,0,center,back)
 }
 slab(ground,threshold)
 for(const side of [-1,1])slab(threshold,threshold+2.505,side)
 slab(threshold+2.505,peak)
 for(let j=1;j<4;j++)slab(ground,peak,0,PI*j/2)
 // Nearby courses have separate joints, chipped projecting rims and the
 // massive paired chevrons over the entrance.
 // Align the limestone courses to the face all the way to the peak.
 // A narrow chamfer gives each joint a real light and dark edge.
 const unit=.864
 for(let j=-20;j*unit<peak-threshold;j++){
  const bottom=Math.max(ground,threshold+j*unit),top=Math.min(peak,bottom+unit)
  const start=j<0||j>=7?7.14-(face(top)-center):j<=2?1.059:j===3?2.761:3.968
  const end=7.14+face(top)-center
  let x=start
  while(x<end-.011){
   const w=Math.min(end-x,2.11+rnd()*1.57)
   const lo=x,hi=x+w
   const fade=1-ease(Math.hypot(x,j*.834),18,52)
   const shade=.845+.152*rnd(),du=rnd(),dv=rnd(),project=.03+rnd()*.018*fade
   const near=fade>.02
   const block=patch(near?3:1,near?3:1,(u,v)=>{
    const a=near?(u===0||u===1?u:u<.5?.011:.989):u
    const b=near?(v===0||v===1?v:v<.5?.025:.975):v
    const X=lerp(lo+.006,hi-.006,a),y=lerp(bottom+.004,top-.004,b)
    const edge=near&&(a===0||b===0||a===1||b===1)
    return [X,y,face(y)+project-(edge?.017*fade:0),du+X*.37,dv+y*.471,shade*(edge?1-.222*fade:1)]
   })
   m.add('plaster',block)
   x=hi
  }
  if(j>=0&&j<7){
   const right=start
   for(let lo=-right;lo>7.14-(face(top)-center);){
    const width=Math.min(2.131+rnd()*1.538,lo-7.14+face(top)-center)
    const y=(bottom+top)/2
    m.box('plaster',lo-width/2,y,face(y)-.038,width-.014,1.096,.137,0,-atan(k),0,.849+.12*rnd())
    lo-=width
   }
  }
 }
 for(const s of [-1,1]){
  m.box('limestone',s*1.614,threshold+1.396,door-.31,1.174,2.875,1.623)
  m.box('wall',s*2.979,threshold+1.216,door-.932,1.56,2.512,1.489)
  for(let r=0;r<2;r++){
   m.box('limestone',s*1.896,threshold+4.28+1.126*r,door-1.591,4.551,.913,4.02,0,0,-s*.481)
  }
 }
 m.box('wall',0,threshold+3.06,door-.821,6.04,.758,2.435)
 m.box('limestone',0,threshold+2.666,door-.036,2.207,.253,1.043)
 pick(0,threshold+4.99,door+.254,7.41,3.67,1.53,'Above the entrance','Two slanting stones meet like a roof. Look for another pair above them. These enormous stones protect the opening below.')
 pick(1.68,threshold+1.242,door+.387,.984,2.358,.491,'A doorway high on the pyramid','The original entrance was about 17 metres up. In real life the passages were very low. We added steps and extra headroom for this visit and took you past three stone plugs.')
 // Visitors ascend 17 m on a modern interpretive walkway. The floor
 // follows the stair gradient without moving the viewer up at every tread.
 const length=34,stairs=94,d=length/stairs
 for(let i=0;i<stairs;i++){
  const z=door+(i+.5)*d,y=threshold-i*d*.5
  m.box('limestone',0,y-.117,z,2.756,.227,d+.028)
  for(const s of [-1,1]){
   m.box('wall',s*1.483,y-.242,z,.248,.543,d+.041)
   if(i%6===0){
    m.shaft('teak',s*1.441,y+.423,z,.062,1.041,.058,10)
    for(let j=0;j<3;j++)m.shaft('textile',s*1.441,y+.78+j*.042,z,.069,.037,.068,9)
   }
  }
 }
 for(const s of [-1,1]){
  m.box('wall',s*1.317,threshold-9.862,door+17,.424,2.89,38.269,0,atan(.5))
  m.bar('teak',[s*1.44,threshold+.831,door],[s*1.44,ground+.871,door+34],.049,.048,12)
 }
 m.box('wall',0,threshold-13.911,door+17,2.39,9.213,37.26,0,atan(.5))
 m.box('sand',0,ground-.38,102,364,.76,224)
 const plants=orchard(scene,{texture,block,ao},3844)
 for(let j=0;j<58;j++){
  const x=(rnd()-.5)*231,z=151+rnd()*30,h=2.15+rnd()*4.061
  m.box('wall',x,ground+.458*h,z,4.29+rnd()*4.38,h,5.68)
  m.box('teak',x,ground+1.35,z-2.854,1.057,2.676,.194)
  if(j%2)plants.palm(x,ground,z-5.1,5.71+rnd()*3.991,.937,false)
 }
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   const x=s*(7.76+rnd()*28.31),z=97.08+rnd()*22
   m.box('wall',x,ground+1.98,z,6.94,4.014,10.335)
   m.box('limestone',x,ground+4.031,z,7.2,.37,10.624)
  }
 }
 const foliage=plants.finish()
 return {bounce,foliage}
}


// Run each roof and floor section along the surveyed slope. The inner
// corridor is deliberately raised to humane standing height in WebXR.
export function buildPyramid(scene,tools){
 const {texture,pick,block}=tools,rnd=seedRandom(42976)
 const m=masonry(scene,texture,rnd),outer=approach(scene,m,tools)
 const lamps=[]
 const beam=(name,x,a,b,w,h,offset,shade=1)=>{
  const za=pyramidFloor(a),zb=pyramidFloor(b)
  const angle=-atan((zb-za)/(b-a))
  // Shear instead of rotating a block, so the ends at a change of slope
  // meet in a vertical plane and leave no gap to see out of.
  const g=new T.BoxGeometry(w,h,b-a+.016),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
  const du=rnd(),dv=rnd()
  for(let j=0;j<p.count;j++){
   const y=p.getY(j),z=p.getZ(j)
   p.setY(j,y-z*Math.tan(angle))
   uv.setXY(j,du+(abs(n.getX(j))>.5?z:p.getX(j))*.43,dv+(abs(n.getY(j))>.5?z:y)*.43)
  }
  g.computeVertexNormals()
  m.add(name,g,x,offset+(za+zb)*.5,(a+b)*.5,0,0,0,shade)
 }
 const passage=(a,b,n,high=false)=>{
  for(let j=0;j<n;j++){
   const lo=a+(b-a)*j/n,hi=lo+(b-a)/n
   const surface=high&&j<9?'wall':'plaster'
   beam(surface,0,lo,hi,high?2.76:2.21,.29,-.146,.52+rnd()*.24)
   if(high){
    // Seven corbelled courses narrow the roof from 2.1 m to roughly 1 m.
    for(const s of [-1,1]){
     beam('limestone',s*.802,lo,hi,.56,.576,.285,.784)
     for(let k=0;k<8;k++){
      const h=k?.9:2.3,y=k?2.3+(k-1)*.9:0
      beam(k%3?'plaster':'limestone',s*(1.376-k*.078),lo,hi,.65,h-.008,y+h/2,.97-.031*k)
     }
    }
    beam('limestone',0,lo,hi,2.07,.42,8.8)
   }else{
    for(const s of [-1,1]){
     for(let k=0;k<3;k++)beam(k===0?'wall':'plaster',s*1.116,lo,hi,.41,.837,.426+k*.839,k===0?.61:.898)
     beam('wall',s*.812,lo,hi,.221,.167,.078,.63)
    }
    beam('plaster',0,lo,hi,2.36,.282,2.642,.225)
   }
  }
 }
 passage(fork,door,17)
 passage(0,fork,21)
 passage(-gallery,0,26,true)
 // Represent the sealed branches without suggesting that they open into
 // an accessible burial. The tour passes through the plugged section.
 for(const s of [-1,1]){
  m.box('wall',s*.992,1.248,0,.177,2.57,.413)
  for(let i=0;i<7;i++)m.box('limestone',s*(1.131-i*.077),2.889+i*.868,0,.481,.869,.324)
 }
 for(let i=0;i<8;i++)m.box('plaster',0,2.903+i*.825,.125,2.29,.82,.388)
 pick(.916,pyramidFloor(fork)+1.14,fork,.146,2,2.117,'The junction','The original passage continued down to a chamber in the rock. Three granite plugs seal the rising route. Our time machine takes us through them.')
 pick(-.813,1.131,-.138,.34,1.941,.25,'Where the gallery begins','From this junction a separate passage leads to the room called the Queen’s Chamber. The name does not tell us who used it.')
 for(let i=0;i<28;i++)for(const s of [-1,1]){
  const z=-.831-i*(gallery-1.42)/27
  beam('black',s*.828,z-.201,z+.201,.161,.019,.579,.481)
 }
 // Narrow wooden strips provide a visual rhythm on the traversable ramps.
 for(const [a,b,n] of [[-gallery,0,128],[0,fork,107],[fork,door,77]]){
  for(let j=0;j<n;j++){
   const u=a+j*(b-a)/n,v=a+(j+1)*(b-a)/n
   beam('teak',0,u+.01,v-.01,.831,.038,.024,.673+.199*rnd())
   if(j%2===0)beam('ebony',0,u+.01,u+.05,.846,.035,.059,.874)
  }
  for(const s of [-1,1])beam('teak',.423*s,a,b,.052,.069,.059)
 }
 const top=pyramidFloor(-gallery-2)
 for(const s of [-1,1]){
  m.box('wall',s*1.211,top+3.51,-gallery-.024,.613,9.252,.28)
  m.box('plaster',s*1.106,top+1.427,-gallery-1.121,.42,4.947,2.39)
 }
 m.box('limestone',0,top+5.03,-gallery-.177,2.47,5.264,.431)
 for(let j=0;j<6;j++)m.box('limestone',0,top-.75+.137*j,-gallery-.137-j*.274,1.971,.348,.273)
 passage(-gallery-8.69,-gallery-1.64,6)
 for(let j=0;j<3;j++){
  const z=-gallery-2.96-j*1.268
  for(const s of [-1,1])m.box('black',s*.887,top+1.167,z,.193,2.436,.342)
  m.box('black',0,top+2.42,z,2.15,.19,.358)
 }
 // The end continues into a shallow view of the chamber. Visitors cross
 // this threshold in either direction with no solid wall behind them.
 m.box('wall',0,top-.118,endPassage-2.43,10.41,.23,5.268)
 m.box('wall',0,top+2.88,endPassage-5.13,10.51,5.8,.45)
 m.box('wall',0,top+5.66,endPassage-2.5,10.59,.434,5.35)
 for(const s of [-1,1])m.box('wall',s*4.66,top+2.76,endPassage-2.5,.461,5.82,5.353)
 for(const s of [-1,1])block(s*1.193,4.35,1.062,111.89)
 for(let j=0;j<24;j++){
  const z=57.23-j*4.562,s=j%2?1:-1,high=z<0&&z>-gallery
  const x=s*(high?.777:.733),h=pyramidFloor(z)+(high?.597:.168)
  m.shaft('ebony',x,h+.307,z,.045,.624,.032,9)
  m.shaft('copper',x,h+.648,z,.055,.103,.121,13)
  m.shaft('dark',x,h+.703,z,.113,.018,.111,13)
  m.oval('gold',x,h+.754,z,.035,.104,.037,0,.06,0,9)
  lamps.push(new T.Vector3(x,h+.87,z))
 }
 const bowls=new T.InstancedMesh(new T.SphereGeometry(.039,8,6),new T.MeshBasicMaterial({color:0xfff1c6,toneMapped:false}),lamps.length)
 lamps.forEach((p,i)=>bowls.setMatrixAt(i,new T.Matrix4().makeScale(1,2.14,1).setPosition(p.x,p.y-.109,p.z)))
 scene.add(bowls)
 m.finish('Khufu · northern passages')
 const lights=Array.from({length:4},(_,i)=>{
  const lamp=new T.PointLight(i%2?0xffcb87:0xffdfab,11.28,8.62,2)
  scene.add(lamp);return lamp
 })
 const visitor=new T.PointLight(0xffe4bb,3.25,8.83);scene.add(visitor)
 const opening=new T.PointLight(0xffdaa3,24,5.153)
 opening.position.set(0,top+1.571,endPassage-1.591);scene.add(opening)
 let lastZ=NaN
 return {static:true,update(t,pos){
  if(pos.z===lastZ)return
  lastZ=pos.z
  const outside=ease(pos.z,door-7,door+3.5)
  outer.bounce.intensity=.14+1.66*outside
  visitor.position.copy(pos);visitor.position.y+=1.732
  visitor.intensity=4.15-3.77*outside
  visitor.color.setHex(pos.z<0?0xffd594:0xffe0a9)
  const start=clamp(Math.round((lamps[0].z-pos.z)/4.562)-1,0,lamps.length-lights.length)
  lights.forEach((l,i)=>l.position.copy(lamps[start+i]))
  outer.foliage(t,pos)
 },dispose:outer.foliage.dispose}
}
