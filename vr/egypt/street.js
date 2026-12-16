import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
import {seedRandom} from './masonry.js?v=14'
import {houseSkin,road} from './surfaces.js?v=16'

const {abs,sin,cos,PI}=Math
export function homes(scene,m,texture,ao){
 road(scene,texture)
 const rand=seedRandom(12343),parts=[]
 const paint=houseSkin(texture)
 function section(s,z,h,foot,w,d,tone,lip=false){
  const g=new T.BoxGeometry(w,h,d,1,lip?1:10,10)
  const {position:p,normal:n,uv}=g.attributes,c=[]
  const off=rand()*3,b=rand(),scale=2.6+rand()*.73
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),u=p.getZ(i),v=p.getY(i)+h/2
   const top=v/h,y=v+foot
   const corner=Math.max(0,abs(u)-d*.39)/d*9
   const joist=(.5+.5*cos(2*PI*u))*Math.max(0,1-abs(v-h+.45)*2.13)
   const surface=(x*s<0?1:0)
   const wobble=.035*sin(2.45*u+y*1.4)+.023*sin(4.731*u-y*2.4)+.007*cos(8*u+6*y)
   const ox=surface*(wobble+.054*corner+.14*top)
   p.setXYZ(i,x+s*(6+ox),y+.044*top*cos(2*u+off),u+z)
   const value=tone*(1-.09*corner-.18*joist-.18*(1-top)**5-.26*top**10)*(.948+.087*rand())
   c.push(value,value*.992,value*.966)
   uv.setXY(i,(abs(n.getX(i))>.5?u:x)/scale+off,(abs(n.getY(i))>.5?u:v)/scale+b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.computeVertexNormals();parts.push(g)
 }
 // Sun-dried brick with earthen render, deep reed screens, exposed round
 // beam ends, battened wood doors and hand-worn thresholds.
 for(const s of [-1,1])for(let i=0;i<7;i++){
  const z=-i*5,h=3.92+rand()*2.09,tone=.809+rand()*.38
  section(s,z,h,-.022,4.061,5.012,tone)
  section(s,z,.239,h-.069,4.34,5.016,tone*1.08,true)
  const crown=h+.174
  // Flat rooftop, a projecting drain and an irregular clay parapet
  m.box('teak',s*3.93,h-.145,z,.247,.08,5,.0,0,0,.71)
  m.box('teak',s*3.78,h-.08,z+1.53,.75,.115,.172,0,0,s*.075,.839)
  m.box('dark',s*3.397,h-.106,z+1.53,.01,.062,.091)
  for(let j=0;j<5;j++){
   const y=h-.45+(rand()-.5)*.066,u=z-2+j
   m.bar(j%2?'teak':'ebony',[s*4.16,y,u],[s*(3.571+rand()*.246),y-.014,u],.108,.083,9)
  }
  if(i>=5)continue
  const door=z+(i===0?1.04:(rand()-.5)*1.18)
  const y=1.03+rand()*.09
  m.box('dark',s*3.91,y,door,.125,2*y,1.218)
  m.box('limestone',s*3.812,.064,door,.492,.128,1.52,0,0,0,.76)
  ao(s*3.719,.004,door,1.16,2.23)
  for(let j=0;j<7;j++){
   const offset=door+(j-3)*.152
   m.box('teak',s*(3.849+rand()*.013),y+.016,offset,.062,1.955*y,.144,0,0,0,.56+rand()*.44)
  }
  for(const side of [-1,1]){
   m.box('ebony',s*3.848,y,door+side*.589,.243,2.02*y,.13)
   m.box('teak',s*3.785,y+side*.697,door,.054,.119,1.085,side*.012,.0,0,.728)
  }
  m.box('teak',s*3.855,2*y+.045,door,.438,.198,1.613,0,0,0,.65)
  m.box('ebony',s*3.796,.943,door+.39,.082,.193,.141)
  m.box('teak',s*3.724,.905,door+.447,.095,.079,.51)
  m.nearby(s*3.71,z,9,()=>{
   m.ring('copper',s*3.659,.824,door+.39,.071,.012,0,PI/2)
   for(const side of [-1,1])for(let j=-1;j<=1;j++)
    m.oval('ebony',s*3.755,y+side*.697,door+j*.433,.013,.022,.022,0,0,0,7)
  })
  // Unlit interiors set behind vertical screens high above the street.
  for(const j of [-1,1]){
   const y=h-1.23,u=z+j*1.03
   if(y<2.62)continue
   m.box('dark',s*3.992,y,u,.162,.689,.861,0,0,0,.56)
   for(const k of [-1,1])m.box('teak',s*3.935,y+k*.372,u,.31,.11,1.113,0,0,0,.72)
   for(let k=-3;k<=3;k++)m.box('ebony',s*3.89,y,u+.113*k,.069,.69,.037)
  }
  // A few inhabited roofs with a reed shade, never a full row of copies.
  if((i+2*s)%3===0||s<0&&i===2){
   for(const j of [-1,1])for(const a of [4.2,6.58])
    m.bar('teak',[s*a,h,z+1.64*j],[s*(a+.05*j),crown+1.62,z+1.69*j],.073,.049,7)
   for(let j=-8;j<=8;j++)m.box('teak',s*5.365,crown+1.563+.033*sin(j*.67),z+j*.213,2.923,.053,.184,0,.045,.017,.81+rand()*.4)
  }
 }
 const homes=new T.Mesh(mergeGeometries(parts),paint)
 homes.name='Mudbrick houses';homes.castShadow=homes.receiveShadow=true
 scene.add(homes)
}


// The entrance is visible over the visitor's shoulder. End the walk at
// the low storage yard, with another inhabited lane beyond its reed rack.
export function courtyard(m,plants,{ao,block,pot,merchandise,treasures}){
 const rand=seedRandom(5123)
 for(const s of [-1,1]){
  m.box('plaster',s*3.222,1.594,2.972,3.72,3.224,.937,0,0,0,.787)
  m.box('teak',s*3.171,3.162,2.912,3.76,.134,1.072)
  m.box('carmine',s*3.24,.231,2.486,3.83,.469,.06,0,0,0,.54)
  m.box('ebony',s*1.415,1.49,2.884,.281,3.036,1.045)
  for(let i=0;i<4;i++){
   const x=s*(1.64+i*.657)
   m.bar('teak',[x,2.759,2.267],[x,2.781,2.636],.086,.106,9)
  }
  for(let i=0;i<4;i++){
   const h=2.53+rand()*2.73,u=s*(4.06+rand()*.87),z=6.6+i*4.875
   m.box(i%2?'wall':'plaster',u,h/2,z,4.45,h,4.89,0,0,0,.667+rand()*.22)
   m.box('teak',u,h,z,4.578,.168,4.97)
   m.box('plaster',u,h+.137,z,4.69,.191,5.014,0,0,0,.882)
   for(const a of [-1,1]){
    m.box('dark',u+a*1.012,h-1.1,z-2.457,.517,.864,.069)
    m.box('dark',u-s*2.238,h-1.13,z+1.2*a,.073,.647,.452)
   }
  }
  plants.palm(1.332*s,.0,s===1?9.21:7.53,6.87+1.56*rand(),.98,false)
  plants.bush(s*1.348,.002,5.5,.974,true)
 }
 m.box('wall',0,1.997,18.6,7.684,4.011,3.048)
 m.box('teak',0,4.118,18.6,7.839,.274,3.196)
 m.box('ebony',-.11,1.083,17,1.64,2.193,.23)
 // A timber lintel, a high shelf at the back of the pottery stand.
 m.box('teak',0,3.031,2.866,3.194,.299,1.099)
 m.box('plaster',0,3.394,2.91,9.27,.361,1.073,0,0,0,.924)
 m.box('ebony',0,3.235,2.357,9.27,.09,.11)
 m.box('teak',-3.525,1.108,-1.132,.58,.086,2.142)
 for(const s of [-1,1]){
  m.box('ebony',-3.737,.843,-1.132+s*.872,.326,.521,.117)
  m.bar('teak',[-3.761,.627,-1.132+s*.872],[-3.303,1.075,-1.132+s*.872],.052,.041,6)
  for(let i=0;i<3;i++)m.ring('teak',-3.557,1.954+.038*i,-1.132+s*.874,.074,.009)
  m.bar('teak',[-3.562,1.119,-1.132+s*.874],[-3.562,2.045,-1.132+s*.874],.056,.048)
  m.bar('teak',[-3.878,1.962,-1.132+s*.874],[-3.478,1.962,-1.132+s*.874],.044,.043)
 }
 m.box('teak',-3.555,1.951,-1.133,.089,.083,2.15)
 block(-3.515,-1.132,.572,2.139)
 // All example pieces on the shelf can be picked up like other stock.
 pot(-3.53,1.156,-1.909,.497,3)
 pot(-3.54,1.156,-1.562,.349,0)
 treasures.vessel(-3.554,1.156,-1.091,.568,'glaze',1)
 treasures.vessel(-3.534,1.156,-.642,.366,'honey',0)
 treasures.vessel(-3.468,1.156,-.275,.107,'bronze',2)
 // A view into the back street above the loaded produce stand.
 for(const s of [-1,1]){
  m.box('teak',s*.39,.259,2.271,.139,.491,.455)
  m.box('teak',s*.39,.361,2.232,.155,.179,1.295)
  m.box('ebony',0,.46,2.209+s*.373,2.388,.091,.082)
 }
 for(let i=-5;i<=5;i++)m.box('teak',i*.207,.516,2.226,.203,.065,1.123,0,0,0,.804+rand()*.34)
 ao(0,0,2.19,4.18,2.67)
 merchandise('wheat',-.783,.55,2.23,.748,.25)
 merchandise('onions',-.069,.55,2.114,.367,.27)
 merchandise('fruit',.674,.55,2.08,.392,1.325)
 merchandise('urn',-2.726,0,1.73,.975,.9)
 pot(-2.061,0,1.87,.683,0)
 merchandise('nilotic',2.76,0,1.776,.793,-1.59)
 pot(2.08,0,1.691,.944,3)
 // A strip of fine detail limited to the floor by each individual stand.
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=side*1.71,z=-4-i*5.25
  m.nearby(x,z,5.7,()=>{
   for(let j=0;j<46;j++){
    const u=x+side*(rand()-.58)*1.41,v=z+(rand()-.14)*2
    const dz=rand()*.116+.026,theta=rand()*6.28
    if((i+j)%5===0)m.oval('dark',u,.011,v,.011,.013,.019,theta,0,0,6)
    else m.box(j%3?'teak':'limestone',u,.006,v,.009,.004,dz,theta,rand()*.078,0,.73+rand()*.51)
   }
   // Loose, unevenly knotted ends of the woven awning.
   for(let j=0;j<42;j++){
    const fraction=(j+.45)/42
    const p=x-side*(.49-.05*sin(fraction*PI)-.055*sin(fraction*61))
    const y=3.17-.26*sin(fraction*PI)-.034*sin(fraction*42)-.021*sin(fraction*91)-.254-.035*cos(67*fraction)
    const q=z-1.92+fraction*3.84
    const len=.066+rand()*.092
    m.bar('linenwhite',[p,y,q],[p+rand()*.027,y-len,q+.022*(rand()-.5)],.008,.005,4)
   }
  })
 }
}

// A folded bolt swells at the edge and sags a little in the middle.
export function foldedCloth(j){
 const g=new T.BoxGeometry(.728,.084,.565,6,4,7),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const bend=.006*sin(13*x+2*j)+.004*cos(14*z+j)
  p.setXYZ(i,x*(1-.031*(y/.042)**2)+.005*sin(z*7+j),y+bend,z*(1-.053*(y/.042)**2)+.006*sin(23*x+5*j))
 }
 g.computeVertexNormals()
 return g
}
