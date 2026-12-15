import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
import {visitor} from './attendants.js?v=12'
import {exhibit} from './models.js?v=12'
import {riverSurface} from './current.js?v=12'
import {swimmer} from './crocodile.js?v=1'
const {sin,cos,abs,PI,pow,sqrt,max}=Math,TAU=2*PI
const V=(...p)=>new T.Vector3(...p)
export function grid(n,m,fn){
 const xyz=[],uv=[],idx=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const a=i/n,b=j/m,k=j*(n+1)+i
  xyz.push(...fn(a,b));uv.push(a,b)
  if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return g
}
// Batch local geometry by material. Moving objects stay in their parent space.
export function works(group,texture){
 const batches={}
 function add(k,g){(batches[k]??=[]).push(g)}
 function cord(k,points,r=.018){
  add(k,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),max(points.length*2,8),r,6))
 }
 function beam(k,a,b,r,r2=r){
  const p=V(...a),d=V(...b).sub(p)
  add(k,new T.CylinderGeometry(r2,r,d.length(),9).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate(...p.lerp(V(...b),.5).toArray()))
 }
 function orb(k,x,y,z,w,h,d){
  add(k,new T.SphereGeometry(1,10,7).scale(w,h,d).translate(x,y,z))
 }
 function done(){
  for(const [k,list] of Object.entries(batches)){
   const paint={cedar:0xdca975,timber:0x945130,fiber:0xe3b977,linen:0xffefd4,ochre:0xa74323,blue:0x145369,reeds:0x8c9d38,rush:0x507038,light:0xe9b861,gold:0xdb952b,bud:0xe6d4ff,purple:0x7366d9,leaf:0x537132,black:0x433827,white:0xfff5dd}
   const wood=k==='cedar'||k==='timber'
   const opt={side:T.DoubleSide,color:paint[k],roughness:.89}
   if(wood)opt.map=texture('rough_wood_diff.jpg')
   if(k==='linen'||k==='fiber')opt.map=texture('rough_linen_diff.jpg')
   if(wood||k==='fiber'||k==='linen'||k==='ochre'){
    const surface=wood?'rough_wood':k==='ochre'?'clay_plaster':'rough_linen'
    opt.map=texture(surface+'_diff.jpg');opt.normalMap=texture(surface+'_nor_gl.jpg',false)
    opt.normalScale=new T.Vector2(.43,.43)
   }
   if(k==='gold'){opt.metalness=.46;opt.roughness=.35}
   const mesh=new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial(opt))
   mesh.castShadow=mesh.receiveShadow=true
   group.add(mesh)
  }
 }
 return {add,beam,cord,orb,done}
}
export function ship(texture,style="grain"){
 const distant=style==='ferry',sailing=style==='grain'||style==='cargo'||distant
 const player=style==='passenger',royal=style==='canopy'
 const cargo=[],crew=[]
 const hull=new T.Group(),{add,cord,beam,orb,done}=works(hull,texture)
 // Curving planked hull, lashed steering oars, cargo, bipod mast and square sail.
 function hullPoint(u,v){
  const x=(u-.5)*10.6,a=abs(u*2-1)
  return [x,-.52+v*1.22+1.06*a**4,(.55+.61*sqrt(v))*(1-a**2.52)]
 }
 for(let s of [-1,1]){
  add('timber',grid(48,8,(u,v)=>{const [x,y,z]=hullPoint(u,v);return [x,y,z*s]}))
  for(let i=0;i<6;i++){
   const path=Array.from({length:28},(_,j)=>{const [x,y,z]=hullPoint(j/27,.29+.142*i);return [x,y,s*z]})
   cord(i===5?'cedar':i===4?'ochre':'timber',path,i===5?.055:.024)
  }
  if(sailing){
  beam('cedar',[-.48,.71,.76*s],[-.48,7.97,.03*s],.096,.059)
  for(const i of [-1,1])cord('fiber',[[-.48,7.91,.024*s],[i*2.27,3.94,.19*s],[i*4.63,1.31,s*.27]])

  }
  beam('cedar',[3.12,2,.45*s],[4.92,-.38,1.73*s],.046)
  add('timber',new T.SphereGeometry(1,12,8).scale(.129,.671,.055).rotateZ(.637).rotateY(-.57).translate(4.52,.12,1.464*s))
  if(sailing)for(let j=-1;j<2;j++)cord('fiber',[[j*.078-.46,7.9,.05*s],[1.8+j*.069,3.99,s*.11],[4.7,1.44,.21*s]],.013)
 }
 add('cedar',grid(42,5,(u,v)=>{const [x,y,z]=hullPoint(u,1);return [x,y-.025,z*(2*v-1)]}))
 for(let j=0;j<25;j++){
  const [x,y,z]=hullPoint(.08+.84*j/24,1)
  beam('timber',[x,y-.02,-z],[x,y-.02,z],.019)
 }
 if(sailing){
 const sail=(u,v)=>{
  const h=v*PI,x=(u-.5)*(5.63+v*.44)
  return [x-.48-.87*sin(h)+.022*sin(u*56),3.555+3.89*v+.186*cos(u*TAU)+.09*x,x*.61+.56*sin(h)+.025*sin(u*56)]
 }
 add('linen',grid(56,26,sail))
 for(const side of [0,1]){
  const pt=sail(side,1),dir=side?1:-1
  cord('fiber',[pt,[2.71*dir,4.31,dir*1.89],[2.47*dir,.8,dir*.9]])
 }
 for(const v of [0,1])beam('cedar',sail(-.063,v),sail(1.063,v),.063)
 for(let i=0;i<=11;i++){
  const u=i/11
  cord(i===0||i===11?'ochre':'fiber',Array.from({length:16},(_,j)=>sail(u,j/15)),i===0||i===11?.043:.012)
  if(i%2===0)cord('fiber',[sail(u,1),[-.48,7.91,.01]],.014)
 }
 for(const v of [.04,.066,.948])cord('ochre',Array.from({length:30},(_,j)=>sail(j/29,v)),v===.066?.015:.026)
 if(distant){
  for(let j=0;j<16;j++){
   const h=.817+Math.floor(j/4)*.157,z=(j%4-1.5)*.21
   beam(j%2?'rush':'fiber',[.118,h,z],[2.534,h+.064,z],.091)
  }
 }else{
 const goods=['wheat','onions','wheat','nilotic','figs','wheat','bread','fruit']
 for(let i=0;i<goods.length;i++){
  const x=(i%4)*.73-.034,z=i<4?.423:-.423
  const y=.681+1.06*(x/5.3)**4
  const bag=exhibit(hull,goods[i],x,y,z,[.654,.34,.729,.573,.61,.724,.282,.442][i],i*.716)
  if(bag){
   bag.rotation.z=.8*(x/5.3)**3
   cargo.push(bag)
  }
 }
 }
 }
 if(!sailing){
  const trim=royal?'blue':player?'ochre':'rush'
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const path=Array.from({length:43},(_,i)=>{
     const [x,y,z]=hullPoint(i/42,1)
     return [x,y+.061*j+.058,s*z]
    })
    cord(j===0||j===3?'gold':trim,path,.043)
   }
   for(let j=0;j<=16;j++){
    const [x,y,z]=hullPoint(j/16,1)
    beam('fiber',[x,y-.045,z*s],[x,y+.27,z*s],.019)
   }
  }
  for(let j=-4;j<=4;j++){
   const path=Array.from({length:44},(_,i)=>{
    const [x,y,z]=hullPoint(i/43,1)
    return [x,y-.021,z*j*.21]
   })
   cord('timber',path,.009)
  }
  if(royal){
   for(let s of [-1,1])for(let x of [.2,2.65]){
    beam('cedar',[x,.7,.81*s],[x,3.14,.81*s],.055)
    for(let y of [.84,2.61,2.81])beam('gold',[x,y,.81*s],[x,y+.085,.81*s],.069)
   }
   const canopy=(u,v)=>[-.16+u*3.18,3.02-.19*sin(PI*u)+.07*cos(v*TAU),2.2*v-1.1]
   add('linen',grid(16,14,canopy))
   for(let j=0;j<14;j++){
    const u=j/14
    add(j%2?'blue':'ochre',grid(2,16,(a,v)=>canopy(u+.028*a,v)))
   }
   for(let v of [0,1])cord('gold',Array.from({length:17},(_,j)=>canopy(j/16,v)),.057)
  }
  if(player){
   // A furled linen sail is lashed behind the visitor for the downstream journey.
   for(const s of [-1,1]){
    beam('timber',[1.65,.71,s*.84],[1.65,5.54,s*.04],.09,.063)
    cord('fiber',[[1.65,5.4,s*.04],[3.3,3.14,s*.24],[4.56,1.42,s*.28]])
    for(let j=0;j<4;j++)cord('fiber',Array.from({length:29},(_,k)=>{
     const a=TAU*k/28
     return [-2.53+(.16+.022*j)*cos(a),.751+.012*j,s*.445+(.14+.022*j)*sin(a)]
    }),.014)
   }
   beam('linen',[1.65,4.38,-2.52],[1.65,4.38,2.52],.154)
   for(let z=-2.3;z<2.5;z+=.46)beam('fiber',[1.65,4.38,z],[1.65,4.38,z+.05],.172)
   for(const s of [-1,1])for(let i=0;i<8;i++){
    const a=i/7*1.5
    beam(i%2?'blue':'gold',[-4.38,1.21,.04*s],[-4.38+.23*sin(a),1.21+.29*cos(a),s*.27*sin(a)],.02,.039)
   }
   orb('gold',-4.38,1.29,0,.128,.128,.128)
  }
  if(style==='skiff')for(let j=0;j<11;j++){
   const y=.75+j%3*.058,z=(j%4-.5)*.106
   beam(j%2?'rush':'reeds',[.36,y,z],[2.65,y+.065,z],.059)
  }
 }
 done()
 if(style==='grain'||distant){
  for(const [i,x,role] of [[0,-3.41,distant?'official':'sailor'],[1,3.127,'captain']]){
   const passenger=visitor(texture,role,1.28*i,i)
   passenger.position.set(x,.678+1.06*(x/5.3)**4,i?-.23:0)
   passenger.rotation.y=i?-1.84:-1.21
   hull.add(passenger);crew.push(passenger)
  }
 }
 hull.animate=(t,near)=>{
  for(const p of crew){p.wave(t,.244+.24*sin(t*.93));p.setDetail(near)}
  for(const bag of cargo)bag.setDetail(near)
 }
 return hull
}
function wetlands(scene,rand,texture){
 const {add,cord,beam,orb,done}=works(scene,texture)
 for(const s of [-1,1]){
  for(let i=0;i<104;i++){
   const x=s*(1.81+rand()*6.6),z=rand()*2.2-.49,h=.51+1.91*rand()
   const dx=rand()*.72-.36,dz=rand()*.75-.36,k=i%2?'rush':'reeds'
   if(i%4===0){
    const tip=[x+dx,h,z+dz]
    beam(k,[x,-.1,z],tip,.026,.012)
    for(let j=0;j<24;j++){
     const t=(j+rand())*TAU/24,r=.12+rand()*.21
     const a=r*sin(t),b=r*cos(t)
     add(j%5===0?'light':'reeds',grid(1,4,(u,v)=>[tip[0]+a*v+(u-.5)*.016,tip[1]+.31*v-.265*v*v,tip[2]+b*v]))
    }
   }else{
    add(k,grid(1,7,(u,v)=>[x+dx*v+(u-.5)*.068*(1-v),h*v-.4*v**3,z+dz*v-.12*v**2]))
   }
  }
  for(let i=0;i<94;i++){
   const x=s*(1.56+rand()*4.49),z=1.66-rand()*1.84,h=.47+rand()*.88
   const dx=rand()*.58-.29,dz=rand()*.8-.42
   add(i%3?'rush':'reeds',grid(2,6,(u,v)=>{
    const w=(u-.5)*.109*(1.-v*v)
    return [x+dx*v*v+w,h*v-.2*v*v,z+dz*v+abs(w)]
   }))
  }
  for(let j=0;j<54;j++){
   const x=s*(.65+rand()*3.8),z=1.48-rand()*4.55
   const a=rand()*TAU,r=.08+rand()*.148
   add(j%3?'leaf':'reeds',grid(24,3,(u,v)=>[x+r*v*sin(a+u*6.03),.011+.015*v*v+.006*sin(18*u),z+r*v*cos(a+u*6.03)]))
   if(j%4===0){
    beam('rush',[x,0,z],[x,.15,z],.009)
    for(let i=0;i<18;i++){
     const t=TAU*i/9,r=i<9?.137:.087
     add(i<9?'purple':'bud',grid(4,5,(u,v)=>{
      const w=(u-.5)*.076*sin(v*PI)
      return [x+v*r*cos(t)-w*sin(t),.138+v*v*(i<9?.058:.094)+.014*abs(2*u-1),z+v*r*sin(t)+w*cos(t)]
     }))
    }
    orb('gold',x,.177,z,.045,.039,.045)
   }
  }
 }
 done()
}
export function village(scene,texture,rand){
 const {beam,add,orb,done}=works(scene,texture)
 // In the distance the fronds resolve to long bent leaves.
 for(let i=0;i<110;i++){
  const x=rand()*190-95,z=-54-rand()*26,h=2.5+6.3*rand(),dx=rand()*1.5-.75
  beam('timber',[x,.4,z],[x+dx,h,z],.216,.134)
  for(let j=0;j<15;j++){
   const a=j*2.4,r=1.36+rand()*1.44,q=j%6*.48+1
   add(j%3?'rush':'reeds',grid(2,5,(u,v)=>{
    const w=(u-.5)*(.16+.764*sin(PI*v))
    return [x+dx+cos(a)*r*v+w*sin(a),h+q*v-2.62*v*v-.63*abs(w),z+sin(a)*r*v-w*cos(a)]
   }))
  }
 }
 for(let j=0;j<221;j++){
  const x=rand()*223-111,z=-51-rand()*9,h=.34+rand()*1.63
  for(let i=0;i<5;i++)orb(i%4?'rush':'leaf',x+2*rand()-1,.51,z+rand(),.41+rand()*.75,h*(.45+.7*rand()),.78)
 }
 for(let j=0;j<1170;j++){
  const x=rand()*188-94,z=-51-rand()*1.97
  add(j%4?'rush':'reeds',new T.ConeGeometry(.098,.65+rand()*1.02,4).rotateZ(rand()-.5).translate(x,.65,z))
 }
 done()
}
// A flock glides across the west bank. Each wing folds around its shoulder.
export function flock(scene){
 const flock=new T.Group(),wings=[]
 const mat=new T.MeshStandardMaterial({color:0xfffce6,side:T.DoubleSide}),black=new T.MeshStandardMaterial({color:0x26221c,side:T.DoubleSide})
 for(let i=0;i<7;i++){
  const bird=new T.Group()
  bird.position.set(-1.87*i,sin(i*14)*.99,-abs(i-3)*2.15)
  bird.add(new T.Mesh(new T.SphereGeometry(1,9,6).scale(.37,.109,.133),mat))
  bird.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(.15,0,0),V(.356,.094,0),V(.6,.122,0)]),7,.046,5),mat))
  bird.add(new T.Mesh(new T.ConeGeometry(.034,.21,5).rotateZ(-PI/2).translate(.685,.12,0),black))
  for(const s of [-1,1]){
   const wing=new T.Group()
   wing.add(new T.Mesh(grid(3,10,(u,v)=>[.12*sin(v*PI)-.28*v**3+(u-.5)*(.33-.31*v**3),.134*sin(v*PI)-.047*u*u,s*v]),mat))
   bird.add(wing);wings.push([wing,s,i])
  }
  flock.add(bird)
 }
 scene.add(flock)
 return t=>{
  flock.position.set((t*2.67+59)%107-53,8.9+sin(.61*t),-29)
  for(const [w,s,i] of wings)w.rotation.x=s*(.47*sin(t*9.1+1.8*i)*max(0,sin(t*2+i))-.175)
 }
}
export function buildNile(scene,tools){
 const {texture,rand,box,shape,palm,block,pick,rod,pot,desertSky}=tools
 scene.fog=new T.FogExp2(0xffdfb6,.0056)
 scene.add(new T.HemisphereLight(0xfff7e7,0xf4cc99,1.75))
 const sun=new T.DirectionalLight(0xffdda4,3.89);sun.position.set(-15,19,-9);scene.add(sun)
 const rim=new T.DirectionalLight(0xfff1d2,1.33);rim.position.set(8,6,15);scene.add(rim)
 desertSky()
 const water=riverSurface(scene),croc=swimmer(rand),boat=ship(texture),birds=flock(scene)
 scene.add(croc,boat)
 const far=ship(texture);far.scale.setScalar(.68);scene.add(far)
 box('sand',0,-.37,22.15,320,1.08,40)
 box('sand',0,.2,-86,340,.96,70)
 box('sand',0,-.087,-51,340,.31,4.9)
 for(let j=0;j<12;j++)box('sand',0,-.264-j*.012,2.25-.124*j,340,.829,.19)
 box('sand',0,2.7,-143,354,5.76,94)
 for(let i=0;i<47;i++){
  const x=rand()*150-75,z=-63-rand()*23,h=2.8+rand()*3.8
  box('plaster',x,h/2,z,6.9,h,5.8)
  box('red',x,h-.35,z+.06,7,.19,5.85)
  for(const dx of [-1.94,0,1.94])box('wood',x+dx,h-1.31,z+2.92,.63,1.09,.12)
 }
 for(let i=0;i<80;i++){
  const x=rand()*250-125
  box('rock',x,.42,-90-rand()*15,14,6+rand()*6.8,13,rand()*.23)
 }
 for(let [x,z,r] of [[31,-187,64],[-49,-161,43],[-99,-137,23]]){
  shape(new T.ConeGeometry(r,r*.936,4).rotateY(.655),'plaster',x,r*.468+5,z)
 }
 village(scene,texture,rand);wetlands(scene,rand,texture)
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){const x=s*(4.21+rand()*4),z=3+i*2.12;palm(x,z);block(x,z,.58,.58)}
  for(let i=0;i<3;i++)pot(s*(2.4+.76*i),.17,3.39,.68+.41*rand(),i===0?4:i===1?3:0)
  pick(4*s,1.08,.83,5.2,2.23,2.43,'Papyrus','Look at the umbrella of fine stems. Ancient Egyptians cut the soft inside of the stalk into strips and pressed two layers together to make a writing sheet.')
  pick(2.51*s,.126,-1.16,3.85,.41,2.2,'Blue water lilies','These flowers open above the water in daylight. Can you find their pointed petals painted in the palace too?')
 }
 // The rest of the near bank can be seen from the boat and the tracking view.
 for(let side of [-1,1]){
  for(let j=0;j<14;j++){
   const x=side*(11+j*5.46),z=8+rand()*7,h=2.26+rand()*2.56
   box('plaster',x,h/2,z,5.14,h,5.8)
   box('wood',x,h*.315,z-2.96,1.13,h*.63,.22)
   box('red',x,.5,z-2.91,5.12,.64,.025)
   box('cedar',x,h,z,5.42,.17,6.15)
  }
 }
 for(let j=-4;j<=4;j++)box('plaster',j*4.3,2,18,4.16,4,4)
 const bend=works(scene,texture)
 for(let side of [-1,1])for(let i=0;i<66;i++){
  const z=rand()*58-52,x=side*(78+rand()*13)
  bend.orb('light',x,-.28,z,6,1.28,6)
  bend.orb('leaf',x,1.31,z,2.3,1.21,2.9)
  if(i%3===0){
   const h=4.65+3.04*rand()
   bend.beam('timber',[x,1,z],[x,h,z],.209,.124)
   for(let k=0;k<12;k++)bend.add('rush',grid(2,5,(u,v)=>[x+2.47*v*cos(k*2.4)+.55*(u-.5),h+3*v-(k%3+2)*v*v-.33*abs(u-.5),z+2.47*v*sin(k*2.4)+.47*(u-.5)]))
  }
 }
 bend.done()
 // Small landing and a clear walking path along the bank.
 for(let j=0;j<11;j++)box('cedar',0,.146,2.199+j*.305,2.69,.13,.299)
 for(const s of [-1,1])for(const z of [2.37,5.14]){
  rod('wood',s*1.32,.41,z,.107,1.28)
  for(let j=0;j<5;j++)rod('straw',s*1.32,.84+j*.032,z,.118,.026)
  block(s*1.32,z,.22,.22)
 }
 for(const s of [-1,1])box('wood',s*1.31,.112,3.72,.18,.2,3.44)
 const targets=[]
 function target(obj,x,y,w,h,d,title,body){
  const mesh=pick(0,0,0,w,h,d,title,body)
  targets.push({mesh,obj,x,y})
 }
 target(croc,0,.015,3.43,.7,.86,'Nile crocodile','The bumps behind the eyes are bony plates. Watch the tail sweep from side to side. Its push against the water propels the crocodile while the legs tuck close to its body.')
 target(croc,-1.12,.165,1.22,.53,1.33,'Eyes above the water','The eyes, ears and nostrils sit high on the head. The crocodile can watch, listen and breathe while nearly all of it stays hidden.')
 for(const ship of [boat,far]){
  target(ship,0,.74,10.5,1.58,2.21,'A boatload of grain','A branch of the Nile once ran much closer to the pyramids. Cargo boats could bring supplies for Giza’s bakers, who fed the builders.')
  target(ship,-3.39,1.705,.81,1.84,.74,'The lookout','Look over the bow. River channels shifted with the seasons. Crews needed to watch the water for shallow places and sandbars.')
  target(ship,-.71,5.52,5.82,4.61,3.14,'A square sail','The Nile flows north. Winds often blow south, helping a boat sail upstream. Look for the two long steering oars at the stern.')
 }
 function step(t){
  croc.tick(t);birds(t)
  boat.animate(t,true);far.animate(t+.21,false)
  // Each hull follows its heading through a slow turn.
  const a=.051*t,b=.041*t
  boat.position.set(-1.21-8*sin(a),.024*sin(1.23*t),-23.57+3.9*cos(a-.28))
  boat.rotation.set(.012*sin(t*1.13),Math.atan2(-3.9*sin(a-.28),8*cos(a)),.009*sin(t*1.8),'YXZ')
  far.position.set(14.1-19*sin(b),.011*sin(1.42*t),-41+5*cos(b-.41))
  far.rotation.y=Math.atan2(-5*sin(b-.41),19*cos(b))
  for(const {obj,mesh,x,y} of targets){
   mesh.position.set(x,y,0).multiplyScalar(obj.scale.x).applyQuaternion(obj.quaternion).add(obj.position)
   mesh.scale.copy(obj.scale);mesh.quaternion.copy(obj.quaternion)
  }
  water.update(t,croc,boat)
 }
 const pos=V(),vertical=V(0,1,0)
 function follow(view,rig){
  if(view===1){
   pos.set(-3.17,1.05,3.495).applyAxisAngle(vertical,croc.rotation.y).add(croc.position)
   rig.position.set(pos.x,1.05-1.58,pos.z)
   return croc.rotation.y-.635
  }
  if(view===2){
   pos.set(2.62,0,.88).applyAxisAngle(vertical,boat.rotation.y).add(boat.position)
   rig.position.set(pos.x,.778,pos.z)
   return boat.rotation.y+1.365
  }
  return 0
 }
 return {step,follow,reflect:water.reflect,dispose:water.dispose}
}
