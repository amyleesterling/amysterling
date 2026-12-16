import * as T from './three.module.min.js'
import {masonry,seedRandom,patch} from './masonry.js?v=14'
import {gardenWalk} from './arbor.js?v=14'
import {orchard} from './orchard.js?v=14'
import {waterworks} from './waterworks.js?v=16'
import {lilyGarden} from './lilies.js?v=16'
import {capital,steps,curtain} from './palace.js?v=16'
import {flock,ship} from './nile.js?v=16'
const {PI,sin,cos}=Math

// Model each curved leaf separately. Share geometry and only draw the finer
// sprays and blossoms near the visitor. Coordinates refer to the plant atlas.
export function nursery(scene,texture,rand){
 const groups=new Map(),dummy=new T.Object3D(),color=new T.Color()
 const material=new T.MeshStandardMaterial({map:texture('botanical.webp'),side:T.DoubleSide,alphaTest:.44,roughness:.76})
 const surfaces=[[.313,.797,.617,.968],[.293,.239,.525,.493]].map(([l,t,r,b],i)=>{
  const g=new T.PlaneGeometry(1,1,2,3),{position:p,uv}=g.attributes
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j)
   uv.setXY(j,l+(x+.5)*(r-l),1-b+(y+.5)*(b-t))
   p.setXYZ(j,x,y+.5,(i?.43:.28)*(x*x-y*y))
  }
  g.computeVertexNormals()
  return g
 })
 function leaf(x,y,z,size,a,tilt,flower=false,fine=false){
  const id=flower?1:0,key=fine?Math.floor(z/7)+':'+id:'base'
  if(!groups.has(key))groups.set(key,{id,detail:fine,items:[]})
  dummy.position.set(x,y,z);dummy.rotation.set(tilt,a,(rand()-.5)*.9,'YXZ')
  dummy.scale.set(size*(flower?1:.7),size,size)
  dummy.updateMatrix()
  color.setHex(flower?[0xffb289,0xffecdf,0xffe3ae][Math.floor(rand()*3)]:[0x98ba84,0xf5e698,0x9eba6a,0xe4f99c][Math.floor(rand()*4)])
  groups.get(key).items.push([dummy.matrix.clone(),color.clone()])
 }
 function tuft(x,y,z,r,flowers=false){
  for(let i=0;i<(flowers?40:25);i++){
   const a=i*2.4,d=rand()*r,h=.68*r*(1-d/r)
   leaf(x+cos(a)*d,y+h*.66,z+sin(a)*d,r*(.46+.54*rand()),PI/2-a,.56+d/r*1.17,false,i>17)
   if(flowers&&i%5===0)leaf(x+cos(a)*d,y+h+.28*r,z+sin(a)*d,r*.32,a,-rand(),true,true)
  }
 }
 function trail(x,y,z,length){
  for(let i=0;i<length;i+=.088){
   const a=sin(i*5)*.09
   leaf(x+a,y-i,z+a,.22+rand()*.21,rand()*6,1.8+rand(),false,rand()<.33)
   if(rand()<.15)leaf(x+a,y-i,z+a,.16,rand()*6,0,true,true)
  }
 }
 function finish(){
  const lod=[]
  for(const {id,items,detail} of groups.values()){
   const m=new T.InstancedMesh(surfaces[id],material,items.length)
   items.forEach(([matrix,tint],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint)})
   m.receiveShadow=true;m.castShadow=!detail
   m.computeBoundingBox();scene.add(m)
   if(detail)lod.push(m)
  }
  return position=>{for(const m of lod)m.visible=m.boundingBox.distanceToPoint(position)<13}
 }
 return {tuft,trail,finish}
}



// The open axis extends more than a hundred metres. These are fantasy
// terraces, drawing on Egyptian pool gardens and the user's Babylon idea.
const ground=-2.24,lake=ground-.179
function promenade(m,tools){
 const {block,ao}=tools,{box,panel}=m
 const lawn=(x,z,w,d)=>box('lawn',x,ground-.324,z,w,.585,d)
 const paving=(x,z,w,d)=>box('path',x,ground-.108,z,w,.216,d)
 steps(m,2.4,0,14,.52,.16,48)
 lawn(0,3,224,26)
 lawn(0,39,224,6)
 lawn(0,83.75,224,39.5)
 box('wall',0,ground-.586,102.98,233,1,.98)
 box('limestone',0,ground-.14,102.91,224,.26,1.29)
 box('sand',0,ground-1.411,37,364,1.11,192)
 for(const s of [-1,1]){
  // Buttresses protect the sides of the stairs without closing off the view.
  box('wall',24.53*s,ground+1.02,5.91,1.12,2.67,8.22)
  box('alabaster',24.53*s,ground+2.458,5.91,1.28,.222,8.44)
  block(24.45*s,5.68,1.29,8.84)
  for(let i=0;i<14;i++){
   const x=s*2.951,z=2.4+.52*(i+.5),y=-(i+1)*.16
   box('royal',x,y+.004,z,.199,.008,.51)
   box('gold',x+s*.124,y+.005,z,.037,.011,.52)
  }
  lawn(s*67.55,26,88.9,20);lawn(s*67.55,53,88.9,22)
  for(const [z,len] of [[26,20],[53,22]]){
   const x=13.375*s
   block(x,z,19.65,len+.1)
   for(const side of [-1,1]){
    const edge=x+side*9.694
    box('limestone',edge,ground-.274,z,.45,.627,len+.3)
    box('turquoise',edge,ground+.036,z,.159,.022,len+.3)
    const border=z+side*len*.5
    box('limestone',x,ground-.274,border,19.61,.627,.426)
    box('turquoise',x,ground+.036,border,19.61,.022,.166)
   }
  }
  box('limestone',s*3.386,ground-.17,40,.396,.368,48.66)
  for(const side of [-1,1]){
   box('gold',s*3.386+side*.169,ground+.016,40,.046,.022,48.66)
  }
  for(const z of [14.8,37.5,40.5,65.16]){
   for(let i=0;i<9;i++)box('flag',s*(5.16+i*2.11),ground-.051,z,2.085,.117,1.523)
  }
  paving(s*27.4,43,5.9,54)
  for(const z of [26,53])paving(s*32.6,z,7.3,4.47)
 }
 paving(0,56,6.73,92.812)
 for(const [z,d] of [[12.86,6.32],[39,5.97],[67,5.77],[99.27,5.46]]){
  for(const s of [-1,1])paving(s*25.36,z,44,d)
 }
 // Long lines of fitted stone, with the joints at walking scale.
 for(let j=0;j<31;j++)for(let i=0;i<4;i++){
  const a=(i-1.5)*1.408
  box('limestone',a,ground-.06,10.616+j*1.898,1.393,.143,1.882)
 }
 for(const side of [-1,1]){
  box('royal',side*2.949,ground+.008,39,.199,.017,58.6)
  for(let k=0;k<14;k++)panel('rosettes',side*2.949,ground+.023,11.79+4.163*k,4.158,.168,2,PI/2,-PI/2)
 }
 m.finish('Garden walks')
}
function terraces(m,tools,plants,rnd){
 const {box,panel}=m,{ao,block,pick}=tools
 for(const side of [-1,1]){
  const yaw=-side*PI/2
  for(let bed=0;bed<2;bed++){
   const cz=bed?53:26
   // A pair of hanging gardens flank each pool. The inner arcade is walkable.
   for(let j=0;j<3;j++){
    const x=side*(38.5+j*4.8),top=ground+2.05+j*2.57
    box('wall',x,(top+ground)/2-.1,cz,4.83,top-ground+.2,20.17)
    box('alabaster',x,top+.081,cz,5.38,.276,20.56)
    panel('lotus',x-side*2.424,top-.51,cz,20.12,.61,7,yaw)
    for(const axis of [-1,1])panel('lotus',x,top-.51,cz+axis*10.105,4.78,.61,2,axis<0?PI:0)
    block(x,cz,4.94,20.16)
    for(let i=0;i<23;i++){
     const z=cz-9.37+.863*i
     plants.bush(x-side*(1.42+.65*rnd()),top+.17,z,.71+.81*rnd(),true)
     if(i%4!==0)plants.vines(x-side*2.72,top+.287,z,1+Math.floor((.4+.72*rnd())*6),side)
     if(i%7===2){
      if(j===1||j===2&&i>10)plants.palm(x+side*.73,top+.014,z,4.7+3*rnd(),.76,false)
      else plants.fig(m,x+side*.31,top+.079,z,3.2+rnd()*.66,false)
     }
    }
    for(const k of [-1,1])for(let a=-1;a<2;a++)plants.bush(x+a,top+.036,cz+k*9.44,1.14,true)
   }
   const x=side*33.42
   box('teak',x,ground+6.52,cz,5.91,.41,21.24)
   box('limestone',x,ground+6.83,cz,6.29,.249,21.58)
   box('gold',x,ground+6.994,cz,6.34,.09,21.63)
   panel('reed',side*30.444,ground+6.539,cz,21.22,.392,10,yaw)
   for(let j=0;j<5;j++){
    const z=cz+(j-2)*4.94
    capital(m,side*31.58,ground,z,6.36,.382,true)
    block(side*31.58,z,1.09,1.09)
    ao(side*31.58,ground,z,3.51,3.51)
    for(const s of [1,-1])box('teak',x,ground+6.224,z+s*.6,6.78,.258,.25)
   }
   for(const s of [-1,1]){
    curtain(m,x+s*1.64,ground+6.37,cz+9.76*s,1.91,6.29,bed?'navy':'wine',s)
    block(x+s*1.64,cz+9.76*s,1.86,.364)
   }
   for(let j=0;j<23;j++){
    const z=cz-9.87+.926*j
    plants.bush(side*(31.14+.71*rnd()),ground+6.983,z,.76+rnd()*.477,true)
    if(j%4!==0)plants.vines(side*30.22,ground+7.17,z,Math.floor(1+10*rnd()),side)
   }
   pick(x,ground+3.7,cz,5.1,5.73,19.28,'The hanging gardens','These high gardens are Sophie’s imaginary addition, inspired by stories of Babylon. Egyptian gardeners did grow fruit trees and vines by pools.')
   m.finish('Hanging gardens')
  }
 }
}

function promenadeTrees(m,tools,plants,rnd){
 const {ao,pick}=tools,{palm,bush,grass,fig}=plants
 for(const s of [-1,1]){
  // Shade along the walk, with openings where one path crosses another.
  for(const [z,len] of [[26,20],[53,22]]){
   for(let j=-2;j<3;j++){
    const x=s*(23.96+.57*rnd()),a=z+j*(len-3)*.249
    palm(x,ground,a,6.41+rnd()*5.68,.86+rnd()*.29)
    for(let b=0;b<4;b++){
     bush(x+s*.157,ground-.026,a-1.4+b*.96,.63+.88*rnd(),true)
     grass(x+s*(.52+rnd()),ground-.016,a-1.48+b*.779,.462)
    }
   }
  }
  for(let j=0;j<5;j++){
   const z=72.5+j*5.533
   palm(s*(4.86+rnd()),ground,z,6.8+rnd()*3.48,1.17)
   fig(m,s*(17+rnd()*4),ground,z,5.14+2.53*rnd())
   for(let i=0;i<7;i++){
    const a=z+rnd()*3-1.56
    bush(s*(5.7+rnd()*1.67),ground,a,.83+rnd(),true)
    grass(s*(3.4+1.35*rnd()),ground,a,.69)
   }
   for(let k=0;k<3;k++)palm(s*(29+9*k+4.8*rnd()),ground,z,6.12+4.38*rnd(),.85+rnd()*.23)
  }
  for(let j=0;j<5;j++){
   for(const z of [7.6,78+rnd()*18]){
    const x=s*(27.9+j*7.11)
    if(z<10||j%2===0)fig(m,x,ground,z,4.39+2.87*rnd())
    for(let i=0;i<7;i++)bush(x+5*rnd()-1.5,ground,z+rnd()*3.11,.86+1.05*rnd(),true)
   }
  }
  // Low fragrant flowerbeds at the four corners of the promenade.
  for(const z of [15.08,37.08,40.87,65.36]){
   for(const [x,len] of [[7.28,5.32],[19.15,6.68]]){
    const center=x*s
    m.box('ebony',center,ground+.034,z,len,.114,1.025)
    for(const k of [-1,1]){
     m.box('alabaster',center,ground+.163,z+.519*k,len,.29,.093)
     m.box('alabaster',center+len/2*k,ground+.163,z,.098,.29,1.129)
    }
    ao(center,ground,z,len*1.27,1.86)
    tools.block(center,z,len,1.12)
    for(let j=0;j<10;j++){
     const u=center+len*(.47-.104*j)
     const size=.456+.221*rnd()
     bush(u,ground+.15,z,size,true)
     if(j%3===0)grass(u,ground+.23,z,.38)
    }
    if(x>10||z===15.08&&x<10){
     palm(center,ground+.06,z,6.9+rnd()*3.28,.86+rnd()*.14,false)
    }
   }
  }
  pick(s*7.28,ground+2.387,15.08,1.23,4.76,1.14,'Date palms','Date palms give fruit and shade. People also wove the leaves into mats, baskets and sandals.')
 }
 m.finish('Flower borders')
}
function horizon(m,tools,plants,rnd){
 const {box}=m
 // The river is a distant branch beyond the tree-lined garden walk.
 box('sand',0,ground-.21,211,340,1.38,128)
 // Settlements cluster around the water's edge. Gaps between buildings
 // open onto the foothills, with a shallow strand on the inside of the bend.
 for(const [a,b] of [[-125,-47],[-39,-25],[-5,22],[36,88],[110,123]]){
  for(let x=a;x<b;){
   const w=4.5+5.7*rnd(),z=158+15*rnd(),h=2.78+rnd()*4.58
   const wall=rnd()<.36?'wall':'plaster'
   box(wall,x,ground+h*.51,z,w,h,7.53)
   if(rnd()<.51)box('carmine',x,ground+h-.15,z,w+.04,.24,7.61)
   for(let n=1.1;n<w-.6;n+=1.96)box('ebony',x-w*.5+n,ground+h-1.177,z-3.79,.764,.84,.102)
   box('alabaster',x,ground+h+.131,z,w+.161,.326,7.72)
   for(let i=0;i<3;i++){
    const px=x+(i-1)*1.84
    if(rnd()<.37)plants.palm(px,ground+.36,149+4.69*rnd(),4.97+7.75*rnd(),.72+rnd()*.52,false)
   }
   x+=w+.384+rnd()*1.88
  }
 }
 // A roofed landing and stone stair on the far bank.
 const x=-17
 for(let j=0;j<6;j++)box('limestone',x,ground-.393+j*.17,145.73+j*.51,10.7+j*.73,.436,.592)
 box('limestone',x,ground+.268,152,14,.861,7.226)
 for(let j=-2;j<=2;j++){
  m.shaft('carmine',x+2.772*j,ground+3.021,149,.315,5,.222,12)
  m.shaft('inlay',x+2.772*j,ground+5.287,149,.261,.61,.563,15,'lotus',1)
 }
 box('alabaster',x,ground+5.967,151,14,.8,6.9)
 m.panel('lotus',x,ground+5.906,147.521,13.781,.55,5,PI)
 for(let i=0;i<72;i++){
  const a=-87+174*rnd(),z=147.11+rnd()*3.72
  if(Math.abs(a-x)<8.3)continue
  plants.bush(a,ground+.394,z,.958+1.27*rnd())
  if(i%4===1)plants.palm(a+1.474,ground+.45,150+rnd()*5,6.37+7.32*rnd(),.818+.32*rnd(),false)
 }
 for(let j=0;j<26;j++){
  const a=(j-11)*6.44
  for(const s of [-1,1]){
   const r=8+17*rnd()
   m.oval('sand',a+s*4,ground-.56,148+s*1.976,r,1.132,2.97+4.981*rnd(),.283*rnd(),0,0,13)
  }
 }
 for(let j=0;j<40;j++){
  const x=(j-20)*8.97
  box('sand',x,ground-4.63,208+rnd()*11.19,26,16+9.38*rnd(),56,.35*rnd())
 }
 for(const [x,z,h] of [[-26,234,47],[77,226,31.65]]){
  const r=h*1.12
  const shell=new T.ConeGeometry(r,h,4,1,false,.876)
  const uv=shell.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*19,uv.getY(i)*11)
  m.add('plaster',shell,x,h*.5+3.44,z)
  m.add('gold',new T.ConeGeometry(r*.051,h*.051,4,1,false,.876),x,h*.975+3.52,z)
 }
 for(const s of [-1,1])for(let j=0;j<26;j++){
  const x=s*(73+5.12*rnd()),z=-4+j*4.67,h=3.6+rnd()*6.38
  box('wall',x,h*.5+ground,z,17,h,8.22)
  box('alabaster',x,h+ground,z,17.12,.26,8.28)
  plants.palm(s*(61.81+rnd()*2.4),ground,z,7.48+6.75*rnd(),.97,false)
  for(let i=0;i<3;i++)plants.bush(s*(57+rnd()*3.87),ground,z+rnd(),1.86+rnd())
 }
 m.finish('The floodplain',false)
 const sail=ship(tools.texture,'ferry')
 sail.name='Sailing past the garden'
 const hit=tools.pick(0,lake+2.48,121,10.4,6.37,3.6,'A square sail','Look at the mast. A tall sail helped carry boats upstream when the wind was blowing south.')
 return {sail,hit}
}
export function gardens(scene,tools){
 const rng=seedRandom(284)
 const park=new T.Group()
 park.name='The water garden';scene.add(park)
 const m=masonry(park,tools.texture,seedRandom(91)),trees=orchard(park,tools)
 promenade(m,tools)
 terraces(m,tools,trees,rng)
 promenadeTrees(m,tools,trees,rng)
 const arbor=gardenWalk(park,tools)
 const {sail,hit}=horizon(m,tools,trees,rng)
 park.add(sail)
 const vegetation=trees.finish()
 const water=waterworks(scene,m,tools,lake)
 const lilies=lilyGarden(park,tools,lake)
 const birds=new T.Group(),group=flock(birds)
 birds.position.set(0,2.5,102);park.add(birds)
 tools.bake()
 return {
  update(t,pos){
   // The boat turns out of view along the river bend.
   sail.visible=pos.z>1
   if(sail.visible){
    const a=t*.014+.098
    sail.position.set(140*sin(a),lake+.034*sin(t*.78),123+5.4*sin(a*2))
    sail.rotation.set(.015*sin(t*.882),cos(a)>0?PI-.095:-.057,.019*sin(t*1.163))
    sail.animate(t,false)
    hit.position.set(sail.position.x,lake+2.48,sail.position.z)
   }else hit.position.x=400
   arbor(pos);group(t);vegetation(t,pos);water.update(t,pos);lilies(t,pos)
  },
  reflect(renderer,cam,t,pos){
   // The park starts at the gate. A view aimed into the throne hall can
   // skip the full set of terraces. Use all four near rays for wide screens.
   park.visible=true
   if(pos.z<0&&!renderer.xr.isPresenting){
    cam.updateWorldMatrix(true,false)
    const direction=new T.Vector3()
    let lookingOut=false
    for(const x of [-1,1])for(const y of [-1,1]){
     direction.set(x,y,.5).unproject(cam)
     if(direction.z>pos.z)lookingOut=true
    }
    park.visible=lookingOut
   }
   water.reflect(renderer,cam,t,pos)
  },dispose(){vegetation.dispose();water.dispose()}
 }
}
