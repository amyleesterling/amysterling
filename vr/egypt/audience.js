import * as T from './three.module.min.js'
import {masonry,patch,seedRandom,TAU,vec} from './masonry.js?v=14'
import {curtain} from './palace.js?v=25'
import {procession} from './gift.js?v=25'
import {personHit} from './roles.js?v=14'
import {visitor} from './attendants.js?v=25'
import {object3D} from './models.js?v=14'
const {sin,cos,PI}=Math

// Sweep an outer layer of linen over the seated king's knees.
function apron(m,z,y){
 const path=new T.CatmullRomCurve3([
  vec(0,.586,.522),vec(0,.739,.518),vec(0,.846,.487),vec(0,.91,.409),
  vec(0,.944,.296),vec(0,.948,.192),vec(0,.962,.118),vec(0,.946,.065)
 ])
 function drape(u,v,offset=0){
  const center=path.getPointAt(v),t=path.getTangentAt(v)
  const a=(2*u-1),edge=Math.abs(a)**12
  const width=.287-.051*v-.146*Math.max(0,(v-.79)/.21)**1.7
  const x=a*width
  const phase=TAU*(u*26+.211*v*v+.082*sin(v*11+a*1.6))
  const p=(.5+.5*cos(phase))**2.5
  const h=.0058*p-.011*cos(a*6)*sin(PI*v)+offset
  const drop=edge*(.023+.26*T.MathUtils.smoothstep(v,.09,.597))
  return [x,center.y-t.z*h-drop+.006*sin(phase)*(1-v)**6+y,center.z+t.y*h-.164*edge*(1-v)+z,u,v,.85+.21*p]
 }
 m.add('linenwhite',patch(156,32,drape))
 for(const sign of [-1,1]){
  // Roll the edge of the pleats around the knees, down to the seat.
  m.add('linenwhite',patch(30,20,(u,v)=>{
   const [x,a,b]=drape(sign<0?0:1,u)
   return [x-sign*(.023+.019*sin(u*41))*(1-v),(.609+y)*(1-v)+a*v,b-.154*(1-v)*(1-u),u,v,.64+.23*v]
  }))
 }
 const panel=patch(10,35,(u,v)=>{
  const [x,a,b]=drape(.5+(.233-.077*v)*(u-.5),v*.832+.036,.008)
  return [x,a,b,v,1-u]
 })
 m.add('inlay',m.decorate(panel,'reed',1))
 for(let side of [-1,1]){
  const pts=Array.from({length:25},(_,i)=>drape(.5+side*(.233-.077*i/24)*.5,i/24*.832+.036,.011).slice(0,3))
  m.curve('paleGold',pts,.004,32)
 }
 m.curve('gold',Array.from({length:29},(_,i)=>drape(i/28,.009,.004).slice(0,3)),.003,28)
}
function chair(scene,m,z,y){
 const seat=object3D('throne')
 if(seat){
  seat.position.set(0,y,z);seat.scale.set(.824,.844,.66)
  seat.userData.distanceDetail=true
  scene.add(seat)
 }
 m.box('teak',0,y+.092,z+.505,.708,.181,.452)
 m.panel('rosettes',0,y+.094,z+.733,.704,.142)
 m.box('gold',0,y+.186,z+.505,.717,.019,.459)
 m.box('navy',0,y+.199,z+.505,.674,.012,.421)
 apron(m,z,y)
 m.finish('Footstool and linen')
}

// Individual feathers are curved meshes. Their vane and rachis move together.
function standard(scene,texture,x,y,z,side,phase){
 const root=new T.Group()
 root.position.set(x,y,z)
 scene.add(root)
 const p=masonry(root,texture,seedRandom(428))
 p.shaft('gold',0,.056,0,.025,2.12,.021,12)
 for(let j=0;j<6;j++)p.shaft(j%2?'blue':'gold',0,.925+.043*j,0,.044+.013*j,.046,.057+.013*j,20)
 p.oval('lapis',0,1.203,0,.158,.106,.07)
 const random=seedRandom(494)
 for(let i=-9;i<=9;i++){
  const a=i*.098,r=.712+random()*.095-.0014*i*i
  const path=(v,w)=>[sin(a)*(.047+r*v)+w*cos(a),1.24+cos(a)*(.047+r*v)-sin(a)*w,.024*sin(v*3+a)+.09*v*v+.0018*i]
  p.add(i%3?'textile':'teal',patch(4,8,(u,v)=>{
   const w=(u-.5)*(.033+.078*sin(v*PI)**.61)
   const [px,py,pz]=path(v,w)
   return [px,py,pz-.66*Math.abs(w),u,1.9*v,.57+.38*v]
  }))
  p.curve('paleGold',[0,.33,.77,.99].map(v=>path(v,0)),.004,7,4)
 }
 p.panel('sun',0,1.215,.083,.417,.113)
 p.finish('Feather fan')
 return t=>{
  root.rotation.z=-side*(.147+.127*sin(t*.92+phase))
  root.rotation.y=side*(.219+.31*sin(t*.87+phase))
  root.rotation.x=-.095+.16*cos(t*.92+phase)
 }
}

function canopy(m,z,y,tools){
 const {box,shaft,panel,ring,lathe}=m
 const {ao,block}=tools
 for(const s of [-1,1]){
  for(const d of [-3.13,1.18]){
   const x=s*3.84
   box('black',x,y+.162,z+d,.976,.324,.976)
   ao(x,y,z+d,2.65,2.65);block(x,z+d,.98,.98)
   lathe('gold',x,y,z+d,[[.409,.323],[.429,.409],[.298,.554],[.289,.611],[.311,.732]])
   shaft('royal',x,y+2.615,z+d,.305,3.84,.239,32)
   for(const a of [-1,1])shaft('inlay',x,y+2.65+a*1.47,z+d,a>0?.261:.313,.836,a>0?.253:.299,32,'signs',1)
   for(let j=0;j<12;j++)shaft('gold',x+.269*sin(j*PI/6),y+2.662,z+d+.269*cos(j*PI/6),.021,2.11,.016,7)
   for(const h of [.754,1.61,3.68,4.553])ring('gold',x,y+h,z+d,h<2?.318:.273,.026)
   shaft('inlay',x,y+4.779,z+d,.255,.54,.523,32,'lotus',1)
   shaft('gold',x,y+5.073,z+d,.54,.082,.55)
  }
  curtain(m,s*3.084,y+5.14,z-2.26,2.76,5.09,'wine',s)
  curtain(m,s*4.01,y+5.14,z-.99,2.21,5.07,'navy',s,PI/2)
  // The king is silhouetted against lapis and a gilded sunburst.
  box('gold',s*1.96,y+2.67,z-2.817,.136,5.21,.2)
 }
 box('teak',0,y+5.285,z-.97,8.97,.392,5.68)
 box('gold',0,y+5.54,z-.97,9.17,.134,5.927)
 box('navy',0,y+5.743,z-.97,9.38,.321,6.037)
 panel('sun',0,y+5.551,z+2.078,5.03,1.145)
 for(let s of [-1,1])panel('lotus',s*3.62,y+5.524,z+2.077,2.19,.617)
 box('gold',0,y+5.924,z-.97,9.5,.084,6.184)
 box('royal',0,y+2.56,z-3.153,7.76,5.131,.284)
 panel('sun',0,y+3.979,z-2.997,4.68,1.084)
 for(let j=-10;j<=10;j++){
  const a=j*.142
  m.bar('gold',[.936*sin(a),y+1.71+.936*cos(a),z-2.987],[1.765*sin(a),y+1.71+1.765*cos(a),z-2.987],.012,.034)
 }
 ring('gold',0,y+1.71,z-2.989,1.819,.045,0)
 m.finish('Royal canopy')
}

export function royalAudience(scene,m,tools,z,level){
 const {texture,ao,pick,block,advance}=tools
 const y=level+.195
 m.box('limestone',0,level+.085,z-.78,6.19,.17,4.63)
 m.box('black',0,level+.178,z-.78,6.19,.027,4.63)
 m.panel('rosettes',0,level+.086,z+1.543,6.16,.154,4)
 ao(0,level,z,7.74,6.41);ao(0,y,z,3.13,2.49)
 block(0,z-1.078,6.16,4.72)
 canopy(m,z,level,tools)
 chair(scene,m,z,y)
 const royalGift=procession(scene,tools,z,level)
 const king=visitor(texture,'menkaure',.27,1)
 king.position.set(0,y,z);scene.add(king)
 personHit(pick,king,0,y+1.195,z+.21,.776,1.21,.483)
 // Light from a high aperture picks out faces and hands, with a warmer
 // return off the gold screen. Give the near field its own fine shadow map.
 const key=new T.SpotLight(0xffe4c2,35,11,1.03,.88,2)
 key.position.set(-2.41,y+3.63,z+2.52)
 key.target.position.set(.31,y+1.25,z)
 key.castShadow=true;key.shadow.bias=-.00021;key.shadow.normalBias=.0042
 key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=.9
 key.shadow.radius=1.5
 scene.add(key,key.target)
 const rim=new T.PointLight(0xffbd75,12.3,7.5)
 rim.position.set(1.55,y+2.78,z-1.39)
 scene.add(rim)
 const fans=[-1,1].map((s,i)=>standard(scene,texture,s*2.988,y+1.047,z+.071,s,i*1.76))
 const court=[
  [.974,z+.196,-.135,1,'queen',1,y],
  [1.57,z-.352,-.246,.997,'lotuslady',2,y],
  [2.059,z+.514,-.419,.975,'steward',0,y],
  [-1.141,z-.283,.272,1,'official',1,y],
  [-1.732,z+.438,.325,.976,'woman',1,y]
 ]
 for(const s of [-1,1]){
  court.push([s*2.654,z-.212,-s*.095,1,s<0?'bearer2':'bearer',s+1,y])
  court.push([s*3.147,z+1.919,-s*.39,1,s===1?'guardred':'guard',s+1,level])
  court.push([s*5.956,z+1.468,-s*.681,1,s===1?'official':'woman',s+1,level])
  court.push([s*5.192,z+3.76,-s*.612,.978,s===1?'woman':'captain',1,level])
  pick(s*3.187,y+2.367,z-.123,1.25,1.46,.65,'A fan for the king','The plumes are light. A long handle lets an attendant move air over the king from several steps away.')
 }
 pick(0,y+1.586,z+.062,.456,.343,.368,'The royal headcloth','The striped cloth is called a nemes. A cobra rests above the king’s brow. Artists showed Menkaure wearing a nemes. We imagined his face and colors.',advance)
 pick(0,y+1.28,z+.139,.56,.279,.27,'A collar of many colours','Gold, blue-green faience and red stone look like bands of light on the king’s collar. What colors can you see?',advance)
 pick(0,y+.741,z+.094,.65,.492,.81,'King Menkaure','Menkaure built the smallest of the three great pyramids at Giza. His statue with a royal woman helped us imagine this audience.',advance)
 pick(0,y+1.276,z-.364,1.51,2.54,.243,'The throne','Furniture makers fit pieces of wood together before adding gold leaf and colorful inlays. This imagined high-backed seat has a lion on each arm.',advance)
 pick(0,y+.31,z+.28,1.26,.62,.713,'The throne','Find the lion paws on the legs of this chair. In ancient Egypt even furniture could have animal feet.',advance)
 return {court,royalGift,update(t,pos){
  const greeting=royalGift.update(t,pos)
  if(pos.z>2){king.visible=false;return}
  king.visible=true
  king.setDetail(pos.z<-31);king.wave(t,Math.max(greeting,king.userData.speechWave||0));for(const fan of fans)fan(t)
 }}
}
