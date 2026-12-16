import * as T from './three.module.min.js'
import {patch,seedRandom,TAU} from './masonry.js?v=14'
import {sunMap} from './surfaces.js?v=16'
const {abs,cos,sin}=Math
const deckHeight=x=>.675+1.06*(x/5.3)**4

// Grain runs along the actual curve of the planks. Mortise plugs, the
// shadow at the gunwale and loose line all follow the same sheer.
export function deck(hull,texture,hullPoint,player){
 const geom=patch(54,14,(u,v)=>{
  const [x,y,w]=hullPoint(u,1),z=(1-2*v)*w
  const rim=1-.53*abs(1-2*v)**5
  const shade=player?1-.62*Math.exp(-((x+2.49)**2*9.3+(z-.356)**2*14.86))-.37*Math.exp(-((x+3.49)**2*12+(z-.294)**2*8))-.49*Math.exp(-((x+2.433)**4*1.63+(z+.644)**2*58)):1
  return [x,y-.025,z,x/3.08+.113,z/2.66+.494,rim*shade]
 })
 const mat=new T.MeshStandardMaterial({map:sunMap(texture,'deck'),normalMap:sunMap(texture,'deck-n',false),
  color:0xdfcdba,vertexColors:true,roughness:.777,normalScale:new T.Vector2(.51,.51),side:T.DoubleSide})
 const floor=new T.Mesh(geom,mat)
 floor.name='Lashed wooden deck';floor.receiveShadow=true
 hull.add(floor)
}

export function mooring({cord,beam,orb,add}){
 const rnd=seedRandom(44309)
 // One continuous coiled line leads up and around a wooden cleat.
 const p=[]
 for(let j=0;j<134;j++){
  const r=.061+j*.00161,a=.297*j
  const x=-2.51+1.17*r*cos(a)+.024*sin(3*a),z=.356+r*sin(a)+.012*cos(4*a)
  p.push([x,deckHeight(x)+.017+.004*cos(a*2),z])
 }
 const post=-3.43,base=deckHeight(post),q=.302
 p.push([-2.83,deckHeight(-2.83)+.034,.481],[-3.09,deckHeight(-3.09)+.039,.351])
 for(let i=0;i<=39;i++){
  const a=i*TAU/16+.387,x=post+.079*cos(a),z=q+.078*sin(a)
  p.push([x,base+.056+i*.0021,z])
 }
 p.push([post-.142,base+.067,.302],[post-.364,deckHeight(post-.364)+.035,.23],[-4.024,deckHeight(-4.024)+.022,.212])
 cord('fiber',p,.015)
 beam('timber',[post,base-.024,q],[post,base+.218,q],.068,.063)
 beam('cedar',[post-.134,base+.17,q],[post+.131,base+.17,q],.029)
 // Small rounded plugs are set flush with the deck near the seams.
 for(let j=-3;j<=3;j++){
  const z=j*.205
  for(let i=-1;i<=1;i++){
   const x=i*1.93-.68+.04*rnd()+.046*(j%2)
   orb('timber',x,deckHeight(x),z,.017,.006,.017)
  }
 }
 // A few bundles of papyrus tied to the opposite rail.
 for(let j=0;j<12;j++){
  const dz=j%4*.049,z=-.72+dz,h=.026+Math.floor(j/4)*.039
  const a=-3.27+.073*rnd(),b=-1.65+.22*rnd()
  const path=Array.from({length:9},(_,i)=>{
   const t=i/8,x=a+(b-a)*t
   return [x,deckHeight(x)+h,z+.168*(1-t)**2-.077*t]
  })
  cord(j%3?'rush':'reeds',path,.024)
 }
 for(const t of [.19,.76]){
  const x=-3.225+t*1.685,z=-.644+.168*(1-t)**2-.077*t
  for(let j=0;j<3;j++){
   const u=x+.024*j
   add('fiber',new T.TorusGeometry(.106,.012,5,14).scale(1.,.764,1).rotateY(Math.PI/2).translate(u,deckHeight(u)+.068,z))
  }
 }
}
