import * as T from './three.module.min.js'
import {works,grid,ship,flock} from './nile.js?v=10'
import {riverSurface} from './current.js?v=10'
import {greeter} from './people.js?v=10'
const {PI,sin,cos,abs}=Math
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
export const duration=36
// A short imagined stretch of water. The palace landing marks the far end.
function banks(scene,{texture,rand,box,rod,oval,shape,ring,painting,palm,pot}){
 const {add,beam,orb,done}=works(scene,texture)
 box('sand',0,-.4,-80,238,2.1,60)
 box('sand',0,-.4,67,207,2.1,36)
 for(const side of [-1,1]){
  box('sand',side*57,-.64,0,79,2.18,160)
  box('sand',side*58,.59,0,70,.5,156)
  for(let i=0;i<54;i++){
   const z=i*2.1-57,x=side*(17.8+1.4*sin(z*.21)+rand()),h=2.4+rand()*4.1
   oval('sand',x,-.38,z,2.64,1.05,3.5)
   for(let j=0;j<3;j++)orb(j===0?'rush':'leaf',x+rand()*side,.45,z+rand(),.8+rand(),.38+rand(),1.18)
   for(let k=0;k<22;k++){
    const t=rand()*PI*2,a=x-side*(1.58+rand()),b=z+2*rand()
    add(k%3?'rush':'reeds',new T.ConeGeometry(.043+rand()*.036,.8+rand()*1.75,4).rotateZ(.3*cos(t)).translate(a,.31,b))
   }
   if(i%2===0){
    beam('timber',[x,.24,z],[x,h,z],.196,.117)
    for(let j=0;j<14;j++){
     const a=j*2.4,r=1.75+rand()*1.34,q=j%6*.42+1.4
     add(j%3?'rush':'reeds',grid(2,6,(u,v)=>{
      const w=(u-.5)*(.19+.84*sin(PI*v))
      return [x+cos(a)*r*v+w*sin(a),h+q*v-2.72*v*v-.48*abs(w),z+sin(a)*r*v-w*cos(a)]
     }))
    }
   }
   if(i%3===1){
    const x=side*(24+rand()*4),w=5+rand()*3
    box('plaster',x,h/2,z,6,h,w)
    box('cedar',x,h,z,6.54,.24,w+.36)
    box('red',x,1.1,z,6.05,1.09,w+.04)
    for(let k=-1;k<=1;k++)box('wood',x-3*side,h-.94,z+k*1.46,.1,.89,.65)
    box('wood',x-side*3.04,1.62,z+.75,.15,2.41,1.01)
   }
  }
  for(let j=0;j<7;j++)palm(side*(17.45+rand()*1.89),-42+14*j+rand()*4)
  for(let j=0;j<6;j++)box('plaster',side*(3+j*5),1.73,53,4.8,3.5+rand()*2.1,5.8)
  for(let j=0;j<11;j++)box('rock',side*(49+rand()*17),1.65,-70+j*15,20,4+rand()*5,19,rand()*.4)
 }
 done()
 for(const [x,z,r] of [[-46,-113,45],[-85,-122,31],[34,-141,32]]){
  shape(new T.ConeGeometry(r,r*.92,4).rotateY(.67),'plaster',x,r*.46,z)
 }
 // The market pier runs alongside the boat on the right.
 for(let i=0;i<14;i++)box('cedar',3.04,.6,34.56-i*.386,3.45,.21,.38)
 for(const x of [1.46,4.52]){
  for(const z of [29.62,33.4]){
   const post=x===1.46&&z===33.4?2.44:x
   rod('wood',post,1.22,z,.091,3.5)
   for(let j=0;j<5;j++)rod('straw',post,2.71+j*.031,z,.098,.024)
  }
 }
 for(let j=0;j<10;j++)box(j%2?'indigo':'linen',3,2.96,29.5+.43*j,3.7,.071,.43)
 for(let j=0;j<5;j++)pot(1.84+.59*j,.713,30.14,.69+.31*rand(),j)
 for(let i=0;i<43;i++)box('cedar',1.52+i*.396,.6,37,.39,.21,4.5)
 for(let i=0;i<13;i++)box('cedar',0,.6,-44.9-i*.43,5,.21,.422)
 for(let i=0;i<24;i++)box('cedar',2.11,.6,-44.5+i*.4,1.27,.21,.392)
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   for(const [x,z] of [[1.59+i*2.99,37+s*2.16],[s*2.46,-45-i*1.16]]){
    rod('wood',x,.38,z,.112,1.94)
    for(let j=0;j<5;j++)rod('straw',x,1.08+.04*j,z,.126,.031)
   }
  }
  for(let i=0;i<5;i++)pot(s*(2.98+i*.91),.65,-50.8,.72+rand()*.52,i)
  for(let i=0;i<4;i++)palm(s*(8.6+i*3.52),-51.6-rand()*4)
  for(let i=0;i<4;i++)pot(5.41+.81*i,.71,37+s*1.5,.73+rand()*.41,i+1)
  for(let i=0;i<3;i++){
   const x=s*(3.3+2.46*i)
   rod('stone',x,.88,-52.8,.61,.52)
   rod('blue',x,3.07,-52.8,.418,4.18,.352)
   rod('red',x,5.2,-52.8,.37,.85,.693)
   for(const [y,r] of [[1.21,.47],[1.44,.47],[4.52,.403],[4.68,.416],[5.54,.694]])rod('gold',x,y,-52.8,r,.091)
  }
  box('plaster',s*5.94,3.29,-56,8.25,5.46,1)
  painting('marsh',s*5.94,3.32,-55.48,8.12,2.72,2)
  box('red',s*5.94,1.17,-55.43,8.16,1.08,.19)
  box('blue',s*1.93,3.14,-55.23,.29,5,.32)
  box('gold',s*1.93,5.47,-55.19,.43,.24,.46)
  for(let j=0;j<5;j++)box(j%2?'blue':'gold',s*(1.39-j*.13),6.55-j*.146,-51.62,1.9-j*.26,.126,.12,0,0,.117*s)
 }
 box('plaster',0,6.13,-54,20.56,1.22,4.34)
 painting('bloom',0,5.97,-51.818,20.52,.68,10)
 box('gold',0,6.74,-54,20.74,.14,4.44)
 ring('gold',0,6.33,-51.46,.628,.091,true)
 oval('red',0,6.33,-51.46,.55,.55,.12)
 box('plaster',0,3.2,-70,17,6,1)
 painting('marsh',0,3,-69.48,13,4,3)
 for(let s of [-1,1]){
  palm(s*3.31,-64)
  box('wood',s*3.42,4.19,-58,1.4,7,7)
 }
 box('wood',0,5.86,-58,8,.32,7)
 box('red',0,.669,-53.74,2.26,.038,7.4)
}
// Two leaves pivot inward around the door jambs when the ferry approaches.
function palaceDoors(scene,texture){
 const leaves=[]
 for(const s of [-1,1]){
  const hinge=new T.Group()
  scene.add(hinge);leaves.push(hinge)
  hinge.position.set(s*1.8,.65,-55.45)
  const {add,orb,done}=works(hinge,texture)
  for(let j=0;j<8;j++)add('timber',new T.BoxGeometry(.222,4.95,.15).translate(-s*(j+.5)*.225,2.475,0))
  for(const h of [.22,1.61,3.42,4.74]){
   add('gold',new T.BoxGeometry(1.8,.085,.04).translate(-s*.9,h,.09))
   for(let j=0;j<6;j++)orb('blue',-s*(.16+.295*j),h,.12,.036,.036,.014)
  }
  for(let i=0;i<12;i++){
   const a=i*PI/6
   add(i%2?'gold':'blue',new T.SphereGeometry(1,8,6).scale(.23,.068,.038).rotateZ(a).translate(-s*.9+cos(a)*.37,2.46+sin(a)*.37,.096))
  }
  orb('gold',-s*.9,2.46,.14,.14,.14,.04)
  orb('gold',-s*1.62,1.91,.17,.093,.093,.11)
  done()
 }
 return f=>leaves.forEach((leaf,i)=>leaf.rotation.y=(i? -1:1)*1.49*ease(f,.815,.984))
}
function welcome(parent,x,y,z,role,phase,tone){
 const p=greeter(role,tone,phase)
 parent.add(p);p.position.set(x,y,z)
 return p
}
export function buildVoyage(scene,tools,rig,events){
 const {texture,desertSky,pick}=tools
 scene.fog=new T.FogExp2(0xffdfb6,.0069)
 scene.add(new T.HemisphereLight(0xfff7e7,0xf6cf9a,1.66))
 const sun=new T.DirectionalLight(0xffdda4,3.7);sun.position.set(-15,19,-9);scene.add(sun)
 const fill=new T.DirectionalLight(0xfff6e8,1.55);fill.position.set(7,7,13);scene.add(fill)
 desertSky();banks(scene,tools)
 const doors=palaceDoors(scene,texture)
 const birds=flock(scene),ferry=ship(texture,'passenger')
 ferry.rotation.y=-PI/2;scene.add(ferry)
 const dock=[welcome(scene,-1.3,.713,-46.35,'official',0,1),welcome(scene,1.33,.713,-46.85,'woman',2,2)]
 const vendor=welcome(scene,1.9,.709,31.79,'woman',3,3)
 const replies=new Set()
 let focus=-1,steer=0,finished=false
 const boats=['cargo','skiff','canopy'].map((kind,i)=>{
  const boat=ship(texture,kind)
  boat.rotation.y=PI/2;scene.add(boat)
  const side=i===1?1:-1
  const crew=(i===0?[-3.05,-1.58,3.05]:[-2.85,-1.33,1.21]).map((x,j)=>
   welcome(boat,x,.68+1.06*(x/5.3)**4,-side*(j===2?.53:.18),['woman','official','scribe'][(j+i)%3],i+j*.81,(j+i)%4))
  const hit=pick(0,0,0,2.55,3.17,10.74,'Passing crew','',()=>{
   if(abs(rig.position.z-boat.position.z)>20)return
   replies.add(i);events.greet(replies.size)
  })
  if(i===0){
   const sail=pick(0,5.4,0,4,4.52,6.48,'Cargo sail','',hit.userData.fn)
   boat.add(sail);sail.position.set(-.8,5.38,0)
   sail.geometry.rotateY(PI/2)
  }
  return {boat,crew,hit,side}
 })
 const water=riverSurface(scene,boats.map(b=>b.boat))
 function step(t){
  // Ease out of the berth and coast to a stop with a level horizon.
  const u=Math.min(t,duration),ramp=3
  const distance=(u<ramp?u*u/(2*ramp):u>duration-ramp?duration-ramp-(duration-u)**2/(2*ramp):u-ramp/2)/(duration-ramp)
  const z=37-75*distance
  ferry.position.set(0,.015*sin(t*1.41),z)
  rig.position.set(0,.72,z)
  birds(t)
  let closest=-1
  steer=-.16*(1-ease(u,0,3.75))
  doors(distance)
  for(const [i,{boat,crew,hit,side}] of boats.entries()){
   const x=side*(4.3+.27*sin(t*.29+i)),bz=[15,-10,-37][i]+[.82,.76,.67][i]*u
   const gap=z-bz
   boat.position.set(x,.025*sin(1.32*t+i),bz)
   boat.rotation.set(.014*sin(t*1.24+i),PI/2,.012*sin(t*.86+i),'YXZ')
   hit.position.set(x,1.49,bz)
   const near=ease(gap,-8,-1)*(1-ease(gap,10,19))
   if(gap<16&&gap>-4)closest=i
   // Briefly look toward the greeting, never rotating a headset.
   steer-=side*1.12*ease(gap,-8,.5)*(1-ease(gap,.5,15))
   for(const person of crew){
    const dz=gap+person.position.x
    person.rotation.y=Math.atan2(-x,dz)-PI/2
    person.wave(t,near)
   }
  }
  vendor.rotation.y=Math.atan2(-1.9,z-31.79);vendor.wave(t,1-ease(u,2,5))
  for(const p of dock){
   p.rotation.y=Math.atan2(-p.position.x,z-p.position.z)
   p.wave(t,ease(distance,.75,.93))
  }
  water.update(t,null,ferry)
  if(u>=duration&&!finished){finished=true;events.arrive()}
  else if(u<duration&&closest!==focus){focus=closest;events.pass(closest)}
  events.progress(distance)
 }
 return {step,follow:()=>steer,reflect:water.reflect,dispose:water.dispose}
}
