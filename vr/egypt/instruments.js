import * as T from './three.module.min.js'
const {sin,cos,PI}=Math
const V=(...a)=>new T.Vector3(...a)
export function performanceInstrument(role,group,j,arms){
 if(role==='flutist'){
  // The instrument pivots at the player's mouth. Both hands are solved
  // along its shaft rather than moving the tube independently of the lips.
  const pipe=new T.Group(),head=j.Head.o
  const reed=new T.MeshStandardMaterial({color:0xba7a39,roughness:.6})
  const gold=new T.MeshStandardMaterial({color:0xeab15e,metalness:.7,roughness:.33})
  const hole=new T.MeshStandardMaterial({color:0x28170f,roughness:.8})
  function part(wood,h,y,r,x=0,z=0){
   const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,16),wood)
   mesh.position.set(x,-y,z);pipe.add(mesh)
   return mesh
  }
  pipe.name='End-blown reed flute';group.add(pipe)
  part(reed,.708,.354,.0155)
  for(const a of [.027,.049,.266,.484,.653,.689])part(gold,.009,a,.0172)
  for(const a of [.316,.357,.39,.445,.509,.542])part(hole,.003,a,.0046,0,.0156).rotation.x=PI/2
  part(hole,.002,.709,.0129)
  const mouth=j.Head.pos.clone().add(V(-.003,.021,.131))
  const rest=j.Head.pos.clone()
  return t=>{
   const breath=sin(t*1.53),lift=sin(t*.77)
   const origin=mouth.clone().add(V(.008*lift,.008*breath,.01*lift))
   const line=V(-.173+.033*breath,-.66+.057*lift,.735).normalize()
   pipe.position.copy(origin)
   pipe.quaternion.setFromUnitVectors(V(0,-1,0),line)
   for(const a of arms){
    const s=a.side,point=origin.clone().addScaledVector(line,s>0?.208:.366)
    const w=point.add(V(s*.114,-.043,-.049))
    const pose=a.pose(w,V(s,-.92,-.54),V(-s,.39,.571),V(-s,-.55,-.81))
    a.apply(pose,pose,0,.018*sin(t*5+s))
    const hand=s>0?'Left':'Right'
    for(const [i,b] of ['Index','Middle','Ring'].entries()){
     const k=j[hand+'Hand'+b+'1']
     if(k)k.o.quaternion.copy(k.bind).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),.177+.088*sin(t*4.9+i*1.84+s)))
    }
   }
  }
 }
 if(role==='harpist'){
  // The harp plane is 39 cm ahead. Alternate the two hands across its nine
  // actual strings, with a visible pull, release and change of register.
  return t=>{
   for(const a of arms){
    const s=a.side,u=t*1.087+(s<0?.5:0)
    const f=u%1,n=Math.floor(u),order=[0,2,1,3,1,0,2,1]
    const k=order[n%8],next=order[(n+1)%8],blend=T.MathUtils.smoothstep(f,.24,.86)
    const string=((s<0?0:4)+T.MathUtils.lerp(k,next,blend))/9
    const h=s<0?.49+.052*sin(t):.58+.079*cos(t*.73)
    const x=T.MathUtils.lerp(-.65+string*1.018,.683+.046*sin(string*PI),h)
    const y=T.MathUtils.lerp(.316+string*.25,1.795-string*.85,h)
    const w=V(x-.265+.071*s,y-.019,.279-.095*Math.sin(f*PI))
    const pose=a.pose(w,V(s,-.62,-.91),V(-s*.66,.15,1),V(-s,.07,-.45))
    a.apply(pose,pose,0,.123*sin(2*PI*u))
   }
  }
 }
}
