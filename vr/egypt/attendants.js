import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
const {sin,cos,PI,abs,exp}=Math
const G=x=>exp(-x*x)
const library=new WeakMap()
// Fit horizontal sections to the original 1254px costume studies. Each section
// defines height, width, depth and offset. Back UVs sample cloth or hair only.
function tailor(lady,captain){
 const unit=(lady?1.69:1.79)/1230,cx=lady?625:captain?622:616,cy=lady?96:captain?78:89
 function shell(rows,n=26,{face=false,pleats=0,skin=false}={}){
  const p=[],uv=[],idx=[]
  for(let j=0;j<rows.length;j++){
   const [y,w,d,x=0,z=0,u=cx+x,r=w,v=y]=rows[j]
   for(let i=0;i<=n;i++){
    const a=(i/n-.5)*PI*2,s=sin(a),c=cos(a),k=p.length/3
    let X=x+w*s,Z=z+d*c,U=u+r*s,V=v
    if(face){
     const h=y-cy
     Z+=Math.max(0,c)**3*(23*G(X/10)*G((h-20)/12)+11*G(X/8)*G((h-6)/21)
      -7*G((abs(X)-22)/13)*G(h/7)+6*G((abs(X)-28)/15)*G((h-15)/13)
      +5*G((abs(X)-22)/18)*G((h+11)/7)+8*G(X/23)*G((h-39)/8)+7*G(X/21)*G((h-56)/10))
     if(c<0){V=lady?50+abs(h*.5):23+abs(h*.14);U=cx+(lady?62:0)+s*(lady?7:22)}
    }else if(!skin&&c<0&&abs(x)<30){
     U=u+(r*.54+r*.38*abs(s))*Math.sign(s||1)
    }
    const f=pleats*cos(a*26+y*.003)*Math.min(w/140,1)
    p.push((X+s*f)*unit,(1240-y)*unit,(Z+c*f)*unit)
    uv.push(U/1254,1-V/1254)
    if(i&&j)idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals();return g
 }
 const headRows=lady?[[12,2,3],[23,39,49],[42,59,68],[70,66,79],[100,64,81],[125,56,71],[149,43,50],[166,24,28],[172,2,2]]:[[10,2,2],[17,38,52],[32,53,69],[55,62,78],[92,58,79],[116,52,69],[141,43,53],[158,27,29],[166,2,2]]
 const face=[]
 for(let i=1;i<headRows.length;i++){
  const a=headRows[i-1],b=headRows[i]
  for(let h=a[0];h<b[0];h+=3){
   const [y,w,d]=a.map((v,j)=>v+(b[j]-v)*(h-a[0])/(b[0]-a[0]))
   face.push([y,w,d,0,Math.max(0,y-113)*.87,cx,w*.965])
  }
 }
 const head=[shell(face,52,{face:true})]
 if(captain){
  for(const s of [-1,1])head.push(shell([[12,5,17,s*31],[38,17,53,s*52],[98,14,60,s*68],[177,27,69,s*85],[204,27,64,s*84]].map(([y,w,d,x])=>[y,w,d,x,-29,cx+x,w*.6,Math.min(y,172)]),18))
  head.push(shell([[29,37,46,0,-23,627,21,18],[97,69,56,0,-47,624,25,17],[201,86,46,0,-64,626,28,23]],24))
 }
 if(lady){
  for(const s of [-1,1])head.push(shell([[36,4,7,s*45],[63,14,38,s*57],[117,22,66,s*66],[176,25,78,s*71],[213,26,84,s*73],[224,16,62,s*72]].map(([y,w,d,x])=>[y,w,d,x,-13,cx+x,w*.65]),18))
  head.push(shell([[34,28,38,0,-24,563,9,70],[105,65,53,0,-47,560,11,136],[209,78,31,0,-62,552,14,183]],24))
 }
 const trunk=[shell([[122,34,34,0,0,cx,31,lady?187:174],[180,39,40],[225,50,48,0,0,cx,33,lady?197:181]],22,{skin:true})]
 const dress=lady?[[208,43,52],[225,98,69],[247,126,86],[284,134,101],[325,126,106],[394,100,82],[406,92,78],[411,94,79],[461,93,80],[467,94,79],[505,116,95],[567,125,99],[783,136,101],[1008,149,107],[1135,157,113],[1144,147,109]]:[[183,44,49],[201,95,66],[224,133,77],[249,145,89],[310,146,99],[399,130,91],[432,118,87],[438,104,83],[445,105,84],[494,103,83],[502,107,87],[559,132,97],[640,136,101],[840,140,107],[870,137,105],[877,127,99]]
 trunk.push(shell(dress.map(([y,w,d])=>[y,w,d,0,0,cx,Math.min(w*.92,lady?132:126)]),80,{pleats:lady?3:1.8}))
 const limbs=[]
 for(const side of [-1,1]){
  const legs=[],foot=side*(captain?118:111)
  if(!lady)legs.push(shell([[837,43,54],[894,39,41],[936,42,45],[989,36,39],[1090,22,24],[1164,26,26]].map(([y,w,d])=>[y,w,d,foot,0,(captain?602:605)+side*(captain?108+(y-840)*.024:110),w*.76]),18))
  legs.push(shell([[1140,22,27,-4],[1175,32,62,18],[1206,41,87,39],[1226,44,95,41],[1237,42,95,41]].map(([y,w,d,z])=>[y,w,d,foot,z,(lady?615:608)+side*(y<1176?110:122),w*.76,y>1226?1225:y]),20))
  trunk.push(...legs)
  const arm=(rows)=>shell(rows.map(([y,x,w,r=w])=>[y,w,w*.93,x*side,0,(lady?623:609)+side*x,r*.8]),18,{skin:true})
  const upper=arm([[232,116,15],[252,130,35],[280,144,47],[327,153,48],[341,157,48],[348,159,36],[400,187,30],[437,209,32],[453,215,21],[460,215,3]])
  const lower=[arm([[407,199,6],[416,202,22],[433,211,31],[458,223,32],[492,243,29],[545,278,21],[560,289,21],[578,301,20],[590,306,17]])]
  const hand=[arm([[560,287,15],[581,300,19],[603,313,26],[630,323,24],[640,324,14]])]
  for(let i=0;i<4;i++){
   const x=308+i*10,h=(lady?676:695)-abs(i-1.5)*7
   hand.push(shell([[621,6,9,side*x],[649,5.5,6,side*(x+6)],[h-4,4.8,5,side*(x+3),9],[h,2,2,side*(x+2),12]].map(([y,w,d,x,z])=>[y,w,d,x,z,(lady?623:609)+side*318,3,610]),9))
  }
  hand.push(arm([[593,316,7],[613,299,10],[647,287,6,3],[651,286,2,1]]))
  limbs.push([upper,mergeGeometries(lower),mergeGeometries(hand)])
 }
 return {body:mergeGeometries(trunk),head:mergeGeometries(head),limbs,unit}
}
export function visitor(texture,role,phase,tone){
 const lady=role==='woman'
 const captain=role==='captain'
 const map=texture(lady?'lady.webp':captain?'captain.webp':'official.webp')
 if(!library.has(map))library.set(map,tailor(lady,captain))
 const {body,head,limbs,unit}=library.get(map)
 const root=new T.Group(),mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.71,color:[0xfff8ec,0xe5e4df,0xffe5c8,0xdac4b3][tone%4]})
 function joint(parent,g,x,y){
  const pivot=new T.Group(),m=new T.Mesh(g,mat)
  m.castShadow=m.receiveShadow=true
  pivot.position.set(x*unit,(1240-y)*unit,0)
  m.position.copy(pivot.position).negate()
  pivot.add(m);parent.add(pivot)
  if(parent!==root)pivot.position.add(parent.children[0].position)
  return pivot
 }
 const chest=joint(root,body,0,1180),neck=joint(chest,head,0,151)
 const arms=limbs.map(([upper,lower,hand],i)=>{
  const s=i?1:-1
  const shoulder=joint(chest,upper,s*131,267)
  const elbow=joint(shoulder,lower,s*209,434)
  return {shoulder,elbow,wrist:joint(elbow,hand,s*297,572),s}
 })
 root.wave=(t,strength)=>{
  const v=t+phase*2.37
  chest.scale.y=1+.0026*sin(1.67*v)
  chest.rotation.y=.075*sin(v*.79)
  neck.rotation.set(.055*sin(v*1.55)+.07*strength,.23*sin(.96*v),.035*cos(v*1.12))
  for(const {shoulder,elbow,wrist,s} of arms){
   const wave=s===1?strength:0
   shoulder.rotation.set(-.13-.06*sin(v+s)-.19*wave,0,s*(-.26+.036*cos(v*1.59)+wave*1.34),'ZXY')
   elbow.rotation.set(-.29-.15*sin(1.84*v+s)-.2*wave,0,s*(-.16+wave*(1.55+.29*sin(5.85*v))),'ZXY')
   wrist.rotation.z=s*(.08*sin(2*v)+wave*(.24+.24*sin(5.85*v+.5)))
  }
 }
 root.wave(0,0)
 return root
}
export function courtPeople(scene,texture,entries,ao,block,pick){
 const people=entries.map(([x,z,turn,size,role,tone],i)=>{
  const p=visitor(texture,role,i*.73,tone)
  scene.add(p);p.position.set(x,0,z);p.scale.setScalar(size);p.rotation.y=turn
  ao(x,0,z,1.31,.85);block(x,z,.53,.45)
  const scribe=role==='scribe'
  pick(x,.94,z,.54,1.87,.5,scribe?'The royal scribe':role==='woman'?'A visitor to Giza':'An official',scribe?'A scribe counted deliveries and wrote them down. Can you find both red ink and black ink on his table?':'A royal household needed many people to keep track of supplies, greet visitors and prepare for celebrations. Their faces and clothes are imagined.')
  return p
 })
 return (t,pos)=>people.forEach((p,i)=>{
  const d=p.position.distanceTo(pos)
  if(d<18)p.wave(t,(1-T.MathUtils.smoothstep(d,3,7))*.98*T.MathUtils.smoothstep(sin(.93*t+i*2.41),.19,.83))
 })
}
