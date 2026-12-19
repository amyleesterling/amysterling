import * as T from './three.module.min.js'
import {masonry,seedRandom,TAU,patch} from './masonry.js?v=14'
import {baking} from './baking.js?v=14'
import {orchard} from './orchard.js?v=25'
import {courtPeople} from './attendants.js?v=25'
import {artisan} from './workshop.js?v=14'
import {relics} from './relics.js?v=14'
const {PI,cos,sin}=Math

// A fictional open baking yard. Rows of clay bedja bowls and ash beds are
// based on excavated bakeries at Giza. All the food can be reached from the
// entry point. The centre basket is the return ticket to Maker Station.
export function bakery(scene,tools){
 const {block,pick,ao,texture,advance,box,shape,table,light,sunny,desertSky,merchandise}=tools
 const rnd=seedRandom(90302),m=masonry(scene,texture,rnd),plants=orchard(scene,tools,1211)
 const craft=artisan(texture)
 sunny();desertSky()
 const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
 sun.target.position.set(0,0,-4)
 sun.position.set(-10,15,-.4)
 Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:36})
 sun.shadow.camera.updateProjectionMatrix()
 scene.fog.density=.017
 const display=(id,x,y,z,size,turn=0,fn=null)=>{
  const item=relics.find(o=>o.id===id)
  const obj=craft(item,true)
  if(!obj)return
  const k=size/Math.max(...obj.extent)
  obj.scale.setScalar(k);obj.position.set(x,y,z);obj.rotation.y=turn
  scene.add(obj)
  const [w,h,d]=obj.extent.map(q=>q*k)
  const shadow=tools.shade(x,y,z,1.58*w,1.57*d);scene.add(shadow)
  const hit=pick(x,y+h/2,z,Math.max(w,.21),Math.max(h,.098)+(fn?.14:0),Math.max(d,.23),item.title,item.detail,fn)
  if(!fn){
   hit.userData.relic=item.index
   tools.stock(hit,obj,shadow,{fine:true})
  }
  return {object:obj,hit,shadow}
 }
 // Partially screened courtyard and market lane behind the baker.
 box('sand',0,-.23,-13,218,.46,226)
 for(const s of [-1,1]){
  m.box('wall',s*6.11,1.55,-4,1,3.17,14)
  m.box('alabaster',s*6.11,3.16,-4,1.09,.21,14.1)
  m.box('carmine',s*5.59,.33,-4,.12,.65,14)
  m.box('wall',s*4.513,1.92,-10.32,5.64,3.84,.85)
  m.box('alabaster',s*4.513,3.93,-10.32,5.75,.176,1.06)
  m.box('teak',s*1.74,1.773,-10.246,.343,3.561,1.118)
  for(let j=0;j<5;j++)m.bar('teak',[s*(2.35+j*.71),3.193,-10.41],[s*(2.35+j*.71),3.193,-9.532],.086)
  for(let j=0;j<6;j++){
   const x=s*(5.55+8.158*rnd()),z=-14-j*5.67,h=2.55+2.15*rnd()
   m.box('wall',x,h/2,z,6.32,h,5.98)
   m.box('teak',x,h+.074,z,6.54,.197,6.07)
   m.box('carmine',x,.248,z,6.35,.583,6.1)
   for(let i=-1;i<2;i++)m.box('ebony',x+i*1.754,h-1.093,z+3.011,.64,.88,.12)
   plants.palm(s*(2.92+4*rnd()),0,z+2.21,4.66+3.07*rnd(),.93,false)
  }
  plants.palm(s*4.38,0,-8.22,6.134+rnd()*1.81)
  for(let j=0;j<8;j++){
   const z=-1.593-j*1.11
   plants.bush(5.37*s,0,z,.577+.48*rnd(),true)
   if(j%3===0)plants.palm(s*(7+2.44*rnd()),0,z,5.994+rnd()*3.991,1.02,false)
  }
 }
 m.box('teak',0,3.604,-10.255,3.873,.442,1.03)
 m.box('plaster',0,4.014,-10.255,4.18,.378,1.131)
 m.panel('reed',0,3.903,-9.682,4.092,.435,3)
 m.box('wall',0,1.656,3.12,14,3.39,.68)
 m.box('limestone',0,3.349,3.12,14.18,.168,.757)
 m.box('wall',0,1.7,-44,23,3.478,2.1)
 m.add('plaster',new T.ConeGeometry(43,39,4,1,false,.916),-8.971,19.5,-95)
 block(0,-10.28,12,1);block(0,3,12,.8)
 // Granaries and work surfaces around the walled yard.
 for(const x of [-4.3,-2.718,3.103]){
  const z=-8.853,h=x<0?2.67:2.254
  m.lathe('plaster',x,0,z,[[.814,0],[.823,h*.577],[.813,h*.724],[.746,h*.83],[.51,h*.935],[.287,h*.97],[.286,h],[.213,h],[.21,h-.15]],36)
  m.shaft('teak',x,h+.039,z,.331,.104,.303)
  m.box('teak',x,.534,z+.812,.561,.512,.132)
  for(const j of [-1,1])m.box('ebony',x,.534+j*.174,z+.89,.616,.053,.068)
  ao(x,0,z,2.741,2.65);block(x,z,1.54,1.621)
  pick(x,h*.5,z,1.614,h,1.745,'A grain store','A narrow opening at the top lets grain go in. Can you find a little door near the bottom to let it out?')
 }
 // Shade screen. Sunlight falls through the uneven reed slats.
 for(let a of [-1,1])for(let b of [-1,1]){
  const x=2.293*a,z=-3.859+1.492*b
  m.shaft('teak',x,1.668,z,.106,3.33,.091,13)
  block(x,z,.218,.211)
  for(let j=0;j<6;j++)m.ring('linenwhite',x,2.727+j*.036,z,.109,.019)
  m.shaft('ebony',x,.091,z,.153,.192,.137)
  ao(x,0,z,.65,.649)
  if(a===1)m.box('teak',0,3.092,z,5.08,.168,.161)
  if(b===1)m.box('teak',x,2.968,-3.875,.116,.126,3.346)
 }
 for(let j=0;j<47;j++){
  const x=-2.444+j*.106
  m.bar(j%3?'teak':'ebony',[x,3.18,-5.56-.16*rnd()],[x,3.232+.034*sin(j*.47),-2.003+.061*rnd()],.056,.04,8)
 }
 // A striped hanging edge gives the food stall a soft shelter.
 for(const z of [-5.37,-2.318]){
  shape(patch(64,5,(u,v)=>{
   const f=sin(u*25+v*.61)
   return [4.74*(u-.5),2.801+.403*v+.027*f-.072*sin(PI*u),.054*f,u*2.25,v*.324]
  }),'madder',0,0,z)
 }
 // Bread table, stone grinding bench, and a stack of sacks.
 table(0,-3.543,3.75)
 box('reedmat',0,.855,-3.543,3.794,.027,.898)
 box('indigo',0,.684,-3.076,3.771,.326,.043)
 for(let j=0;j<2;j++)m.box('teak',0,.204,-3.543+(j-.5)*.598,3.648,.108,.085)
 const basket=display('bread',0,.87,-3.537,.814,.018,advance)
 display('honey',-.827,.87,-3.674,.382,.267)
 display('scoop',-1.061,.87,-3.328,.684,-.24)
 display('fruit',-1.441,.87,-3.636,.456,.81)
 display('wheat',1.397,.87,-3.642,.612,.938)
 display('measure',.776,.87,-3.598,.459,-.368)
 const grain=[[-3.175,-1.862],[-3.943,-1.53],[-3.741,-2.34],[-4.677,-2.068],[3.5,-3.279]]
 for(const [x,z] of grain)merchandise('wheat',x,0,z,.712+.26*rnd(),rnd()*TAU)
 table(-3.753,-4.49,2.843)
 display('quern',-3.647,.851,-4.465,.817,-.251)
 display('scoop',-2.858,.851,-4.4,.556,.472)
 display('strainer',-4.717,.851,-4.443,.657,1.71)
 display('waterpot',-2.866,0,-3.576,.696)
 display('flax',-4.936,0,-3.591,1.057,-1.262)
 // A low ash bed. Conical pottery molds were preheated before receiving dough.
 const pit=m.material('ochre')
 pit.color.setHex(0xe38a51);pit.map=texture('clay_plaster_diff.jpg')
 pit.normalMap=texture('clay_plaster_nor_gl.jpg',false);pit.normalScale.setScalar(.782);pit.roughness=.86
 const x=3.728,z=-5.239
 m.box('wall',x,.184,z,2.636,.398,1.478)
 m.box('black',x,.385,z,2.586,.048,1.461)
 for(let a of [-1,1]){
  m.box('wall',x,.54,z+a*.731,2.88,.364,.184)
  m.box('wall',x+1.363*a,.54,z,.189,.364,1.64)
 }
 for(let j=0;j<114;j++){
  const u=x+(rnd()-.5)*2.445,w=z+(rnd()-.5)*1.116
  m.oval(j%5?'black':'carmine',u,.461+.076*rnd(),w,.117,.062,.084,rnd()*PI,0,.22*rnd(),8)
 }
 for(let j=0;j<8;j++){
  const u=x+(j%4-1.5)*.58,w=z+(j<4?.286:-.279)
  const h=.342+.13*rnd()
  const mold=m.lathe('ochre',u,.517,w,[[.194,0],[.223,.012],[.226,.046],[.194,.102],[.152,h*.63],[.101,h*.942],[.082,h],[.059,h*1.01],[0,h*1.02]],27)
  const {position:p,color}=mold.attributes
  const tint=.68+rnd()*.29
  for(let n=0;n<p.count;n++){
   const a=p.getX(n)-u,b=p.getY(n)-.517,c=p.getZ(n)-w
   const patina=1+.025*sin(37*a+53*c)*cos(28*b)
   p.setXYZ(n,u+a*patina+b*.028,.518+b+.004*sin(39*c),w+c*patina)
   const v=tint*(.372+.75*Math.min(b*4,1))
   color.setXYZ(n,v,v,v)
  }
  mold.computeVertexNormals()
  m.ring('ochre',u,.63,w,.193,.009)
  ao(u,.558,w,.792,.768)
 }
 block(x,z,2.932,1.837)
 ao(x,0,z,4.845,2.628)
 pick(x,.614,z,2.912,1.09,1.768,'Clay bread molds','At Giza, archaeologists found rooms with ash, hearths and large clay bread molds. Hot pottery held enough heat to bake a loaf.')
 for(let j=0;j<3;j++)display('mould',4.831-.44*j,0,-3.691,.438,j)
 for(let j=0;j<6;j++){
  const a=j*2.41,r=.38+.36*rnd()
  m.bar('ebony',[4.58+cos(a)*r,.05,-6.13+sin(a)*r],[5.059,.121+j*.046,-6.34],.062,.038)
 }
 for(const [x,z] of [[2.911,-2.583],[3.782,-2.391],[-2.81,-6.933],[-1.978,-7.297]])merchandise('nilotic',x,0,z,.644+.32*rnd(),rnd()*TAU)
 m.finish('Bakehouse')
 const staff=courtPeople(scene,texture,[
   [0,-4.313,.027,1.073,'baker',2],
   [-3.848,-5.374,.431,.983,'lady',0,0,'miller'],[3.098,-6.584,-.449,1.013,'sailor',3],
   [-1.229,-8.853,.275,.992,'porter',2],[.9,-13.323,-.234,1.013,'official',1]
 ],ao,block,pick,false)
 light(-.271,2.271,-2.15,3.34,4.54,0xffe7c0)
 const heat=new T.PointLight(0xff781c,1.91,2.825)
 heat.position.set(x,.956,z+.178);scene.add(heat)
 const demo=baking(scene,tools,staff.people[0],basket)
 const foliage=plants.finish()
 // Motions use world time so disabled animation leaves a complete still scene.
 let last=-1
 return {demo,update(t,pos,r,force,cast=t,dt=0){
  staff(cast,pos);foliage(t,pos)
  if(demo.active)demo.animate(dt)
  heat.intensity=1.591+.15*sin(13.44*t)+.237*cos(4.24*t)
  if(force||cast-last>.42||demo.playing){last=cast;r.shadowMap.needsUpdate=true}
 },dispose:foliage.dispose}
}
