import * as T from './three.module.min.js'
const {sin,cos,PI}=Math
const V=(...a)=>new T.Vector3(...a)
export function performanceInstrument(role,j,arms){
 if(role==='flutist'){
  // The wrists are solved in the unposed shoulder frame. Make the pipe a
  // child of the same moving chest so swaying rotates all three together.
  const chest=j.Spine2.o,head=j.Head.o,neck=j.Neck.o
  const rack=new T.Group(),pipe=new T.Group()
  rack.matrix.copy(chest.matrixWorld).invert()
  rack.matrixAutoUpdate=false
  chest.add(rack)
  pipe.name='End-blown reed flute';rack.add(pipe)
  const reed=new T.MeshStandardMaterial({color:0xb67b41,roughness:.61})
  const gold=new T.MeshStandardMaterial({color:0xeab15e,metalness:.7,roughness:.33})
  const hole=new T.MeshStandardMaterial({color:0x28170f,roughness:.8})
  function part(material,h,y,r,z=0,bottom=r){
   const mesh=new T.Mesh(new T.CylinderGeometry(r,bottom,h,20),material)
   mesh.position.set(0,-y,z);pipe.add(mesh)
   return mesh
  }
  part(reed,.708,.354,.011,0,.013)
  for(const dist of [.028,.036,.145,.298,.306,.506,.657,.684,.691]){
   part(gold,.0045,dist,.0118+.002*dist/.708)
  }
  part(hole,.001,.708,.0104)
  // In this rig the lower lip is skinned to Head and Neck. Track the
  // same point on both bones after the player has nodded or turned.
  const lip=j.Head.pos.clone().add(V(-.003,.062,.1165))
  const onHead=head.worldToLocal(lip.clone()),onNeck=neck.worldToLocal(lip.clone())
  const support=V(),line=V(),down=V(0,-1,0)
  const grips=arms.map(a=>{
   const s=a.side,key=s>0?'LeftHand':'RightHand',center=s>0?.225:.383
   const joint=name=>j[key+name]
   const finger=joint('Middle1'),up=V(-s*sin(.56),0,cos(.56)),normal=V(-s*cos(.56),0,-sin(.56))
   const wrist=V(s*.041,-center,.006).addScaledVector(up,-(finger?finger.pos.distanceTo(j[key].pos):.117))
   const pole=V(s,-.92,-.54),w=V(),dir=V(),palm=V()
   for(const d of [-.023,-.002,.019]){
    const y=center+d
    part(hole,.0014,y,.0042,.011+.002*y/.708).rotation.x=PI/2
   }
   // Curl the three finger joints around the reed. The thumb stays
   // underneath while each fingertip can lift off its own tone hole.
   const curls=s>0?[[-.282,.651,.909],[-.301,1.02,.686],[.017,.637,.678],[.243,.147,.455]]
                  :[[-.034,.354,.663],[-.129,.82,.702],[-.243,.959,.745],[.281,.11,.359]]
   const joints=[]
   if(finger&&joint('Pinky1')&&joint('Index1')){
    const d=finger.pos.clone().sub(j[key].pos).normalize()
    const thumb=joint('Index1').pos.clone().sub(joint('Pinky1').pos)
    const back=V().crossVectors(d,thumb).multiplyScalar(s).normalize()
    const axis=V().crossVectors(d,back)
    const bend=(name,amount,bendAxis,phase)=>{
     const b=joint(name)
     if(!b)return
     const local=bendAxis.clone().applyQuaternion(b.rot.clone().invert())
     const closed=b.bind.clone().multiply(new T.Quaternion().setFromAxisAngle(local,amount))
     const open=closed.clone().multiply(new T.Quaternion().setFromAxisAngle(local,-.21))
     joints.push({bone:b.o,closed,open,phase})
    }
    bend('Thumb1',s>0?-.53:.41,back)
    for(const [i,name] of ['Index','Middle','Ring','Pinky'].entries()){
     for(let k=0;k<3;k++)bend(name+(k+1),curls[i][k],axis,k===0&&i<3?i*1.84+s:undefined)
    }
   }
   return t=>{
    const q=pipe.quaternion
    w.copy(wrist).applyQuaternion(q).add(pipe.position)
    const pose=a.pose(w,pole,dir.copy(up).applyQuaternion(q),palm.copy(normal).applyQuaternion(q))
    a.apply(pose,pose,0)
    for(const {bone,closed,open,phase} of joints){
     bone.quaternion.copy(closed)
     if(phase!==undefined)bone.quaternion.slerp(open,T.MathUtils.smoothstep(sin(t*4.9+phase),.27,.98))
    }
   }
  })
  return t=>{
   head.updateWorldMatrix(true,false)
   pipe.position.copy(onHead).applyMatrix4(head.matrixWorld)
    .lerp(support.copy(onNeck).applyMatrix4(neck.matrixWorld),.05)
   rack.worldToLocal(pipe.position)
   line.set(-.158+.022*sin(t*1.53),-.654+.04*sin(t*.77),.749).normalize()
   pipe.quaternion.setFromUnitVectors(down,line)
   for(const grip of grips)grip(t)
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
