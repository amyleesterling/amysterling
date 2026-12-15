// An imagined royal audience. Coordinates are metres above the floor of the hall.
// The facial mesh uses landmarks from the project’s original costume study.
import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
const {sin,cos,PI,sqrt,exp,abs,max,min}=Math
const V=(...p)=>new T.Vector3(...p),circle=2*PI,G=x=>exp(-x*x)
export function sovereign(scene,texture){
 const batches={}
 const materials={
  face:{map:texture('menkaure.webp'),color:0xfff7ef,roughness:.84},
  body:{map:texture('menkaure.webp'),color:0xf5ece0},
  skin:{map:texture('menkaure.webp'),color:0xecdcca},shade:{color:0x60311c},onyx:{color:0x1c1517},
  flax:{map:texture('rough_linen_diff.jpg'),normalMap:texture('rough_linen_nor_gl.jpg',false),normalScale:new T.Vector2(.25,.25),color:0xfff6db},
  lapis:{color:0x123c67,roughness:.36},aqua:{color:0x199993,roughness:.3},
  gold:{color:0xffc159,roughness:.26,metalness:.71},carnelian:{color:0xb83f1f}
 }
 let head=false
 const push=(k,g)=>{
  if(head)g.translate(0,-.041,0)
  if(k==='skin'){
   const uv=g.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,(402+uv.getX(j)*66)/1024,1-(455+uv.getY(j)*105)/1536)
  }
  ;(batches[k]??=[]).push(g)
 }
 function surface(k,cols,rows,fn){
  const xyz=[],uv=[],idx=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,[x,y,z,s=u,t=v]=fn(u,v)
   xyz.push(x,y,z);uv.push(s,t)
   if(i&&j){const n=j*(cols+1)+i;idx.push(n-cols-2,n-cols-1,n,n-cols-2,n,n-1)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();push(k,g)
 }
 function oval(k,x,y,z,w,h,d,turn=0){
  push(k,new T.SphereGeometry(1,20,14).scale(w,h,d).rotateZ(turn).translate(x,y,z))
 }
 function between(k,a,b,profile){
  const start=V(...a),axis=V(...b).sub(start)
  const g=new T.LatheGeometry(profile.map(([u,r])=>new T.Vector2(r,axis.length()*u)),28)
  push(k,g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize())).translate(...a))
 }
 function line(k,points,r){
  push(k,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),max(6,points.length*2),r,7))
 }
 function profile(rows,t){
  let i=0
  while(i<rows.length-2&&t>rows[i+1][0])i++
  const a=rows[i],b=rows[i+1],f=(t-a[0])/(b[0]-a[0])
  return a.slice(1).map((x,n)=>x+(b[n+1]-x)*f)
 }
 head=true
 const face=[[0,.018,.099,.028],[.009,.039,.113,.002],[.027,.059,.115,-.03],[.063,.073,.112,-.069],[.104,.082,.11,-.087],[.144,.081,.107,-.092],[.176,.075,.101,-.086],[.2,.048,.073,-.065],[.214,.002,.012,.008]]
 surface('face',112,108,(u,v)=>{
  const a=(u-.5)*circle,h=v*.214,[w,f,b]=profile(face,h),x=w*sin(a)
  let z=(b+f)*.5+(f-b)*.5*cos(a)
  const y=211-h*796,X=x*796
  const B=(px,py,r,t)=>G((abs(X)-px)/r)*G((y-py)/t)
  if(cos(a)>0){
   z+=.016*B(36,127,24,17)-.009*B(29,110,18,9)+.009*B(29,96,22,6)
   z+=.017*B(0,122,8,26)+.023*B(0,137,10,10)+.009*B(12,142,6,6)
   z+=.009*B(0,165,20,5)+.01*B(0,174,20,5)+.006*B(0,196,17,8)
  }
  return [x,1.383+h,z+.022,(506+X)/1024,1-max(76,y)/1536]
 })
 head=false
 between('skin',[0,1.227,0],[0,1.412,.02],[[0,.102],[.4,.078],[1,.063]])
 // Torso and deltoids
 surface('body',72,54,(u,v)=>{
  const a=(u-.5)*circle,h=v*.474
  const [w,d]=profile([[0,.161,.124],[.12,.15,.117],[.23,.166,.12],[.343,.186,.134],[.411,.217,.103],[.448,.15,.081],[.474,.069,.059]],h)
  const x=w*sin(a),z=d*cos(a)+.016*G((abs(x)-.106)/.067)*G((h-.308)/.047)*max(0,cos(a))
  return [x,.841+h,z,(506+x*767)/1024,1-(618-h*720)/1536]
 })
 // Royal headcloth. Ribbed crown and folded lappets over the shoulders.
 head=true
 const crown=[[1.404,.19,.024,-.144],[1.459,.158,.056,-.149],[1.508,.118,.087,-.128],[1.55,.098,.141,-.108],[1.579,.089,.133,-.092],[1.608,.06,.091,-.07],[1.622,.001,.018,.016]]
 surface('flax',96,84,(u,v)=>{
  const h=1.404+v*.218,a=(u-.5)*circle,[w,f,b]=profile(crown,h),d=.0016*sin(h*507)
  return [(w+d)*sin(a),h,(f+b)/2+((f-b)/2+d)*cos(a)]
 })
 for(const s of [-1,1]){
  oval('skin',.081*s,1.468,.065,.013,.028,.014)
  oval('shade',.082*s,1.471,.078,.006,.016,.002)
  const flap=[[1.179,.069,.137,.17],[1.202,.067,.153,.173],[1.29,.065,.17,.107],[1.367,.073,.178,.053],[1.411,.079,.19,.042],[1.481,.09,.147,.034],[1.525,.081,.104,.065],[1.566,.063,.08,.083]]
  surface('flax',48,84,(u,v)=>{
   const h=1.179+v*.387,a=(u-.5)*circle*s,[lo,hi,d]=profile(flap,h)
   const x=lo+(hi-lo)*(.5+.5*sin(a))
   return [s*x,h+.013*sin(a),d-.025+.03*Math.sign(cos(a))*abs(cos(a))**.32+.002*sin(h*490)+.004*sin(a*9)]
  })
  for(let j=0;j<15;j++){
   const y=1.19+j*.0158,[l,r,d]=profile(flap,y)
   line(j%4?'lapis':'gold',[[s*l,y-.012,d],[s*(l+.014),y-.007,d+.008],[s*(r-.012),y+.009,d+.008],[s*r,y+.013,d]],.003)
  }
 }
 for(let j=0;j<4;j++){
  const points=Array.from({length:31},(_,i)=>{const a=(i-15)*.097;return [.1*sin(a),1.55+j*.006-.03*(1-cos(a)),.02+.122*cos(a)]})
  line(j===2?'lapis':'gold',points,.0041)
 }
 // Brow ornament and ceremonial beard
 line('gold',[[0,1.55,.146],[0,1.588,.151],[0,1.601,.161],[0,1.596,.171]],.006)
 oval('gold',0,1.585,.151,.012,.017,.006)
 oval('carnelian',0,1.593,.164,.004,.004,.004)
 between('onyx',[0,1.267,.184],[0,1.389,.121],[[0,.017],[.02,.019],[.86,.018],[1,.022]])
 for(let j=0;j<17;j++){
  const y=1.269+j*.007,z=.184-(y-1.267)*.53
  push(j%8?'onyx':'gold',new T.TorusGeometry(.018,.00165,6,24).rotateX(1.17).translate(0,y,z))
 }
 head=false
 // Inlaid collar following the sloping upper chest
 for(let j=0;j<11;j++){
  const k=['gold','aqua','lapis','gold','carnelian','gold','aqua','lapis','aqua','gold','gold'][j]
  const path=Array.from({length:41},(_,i)=>{
   const a=(i-20)*.077
   return [(.087+j*.0096)*sin(a),1.29-(.027+j*.012)*cos(a),.027+(.093+j*.0042)*cos(a)]
  })
  line(k,path,.0047)
  for(let i=1;i<40;i++){
   const [x,y,z]=path[i],metal=i%8===0||j===0
   const bead=new T.SphereGeometry(1,9,6).scale(.0054,.0067,.0063)
   bead.rotateY((i-20)*.077).translate(x,y,z+.002)
   push(metal?'gold':k,bead)
  }
  if(j===9)for(let i=3;i<40;i+=2)oval('gold',path[i][0],path[i][1]-.017,path[i][2],.007,.014,.007)
 }
 // Pleated linen across the lap and over the knees
 surface('flax',128,46,(u,v)=>{
  const a=(u-.5)*circle,h=.58+v*.349
  const [w,d,cz]=profile([[.58,.223,.151,.337],[.733,.213,.317,.15],[.792,.21,.334,.141],[.825,.214,.307,.138],[.856,.205,.225,.091],[.892,.169,.142,.014],[.929,.152,.129,0]],h)
  const q=t=>Math.sign(t)*abs(t)**.55
  return [(w+.003*sin(a*38))*q(sin(a)),h+.009*cos(a*6)*(1-v),cz+(d+.004*cos(a*38))*q(cos(a))]
 })
 for(let j=0;j<4;j++)push(j===1?'lapis':'gold',new T.TorusGeometry(.158,.008,6,44).rotateX(PI/2).scale(1,.96,.89).translate(0,.918+.011*j,0))
 oval('gold',0,.933,.145,.037,.032,.012);oval('aqua',0,.933,.156,.017,.02,.008)
 for(const s of [-1,1]){
  const shoulder=[.199*s,1.224,.005],elbow=[.292*s,1.006,.067],wrist=[.296*s,1.009,.334]
  oval('skin',...shoulder,.073,.086,.08)
  between('skin',shoulder,elbow,[[-.06,.057],[.17,.071],[.48,.063],[.78,.052],[1,.047]])
  oval('skin',...elbow,.046,.048,.049)
  between('skin',elbow,wrist,[[0,.047],[.21,.054],[.51,.045],[.87,.031],[1,.03]])
  for(let j=0;j<6;j++){
   const k=['gold','lapis','aqua','gold','lapis','gold'][j]
   between(k,elbow,wrist,[[.72+j*.033,.043-j*.001],[.753+j*.033,.043-j*.001]])
   between(k,shoulder,elbow,[[.38+j*.029,.07-j*.001],[.409+j*.029,.07-j*.001]])
  }
  oval('skin',s*.296,1,.362,.045,.026,.065)
  for(let j=0;j<4;j++){
   const x=s*(.266+.019*j),z=.435-.006*abs(j-1)
   line('skin',[[x,1.004,.38],[x,1,z-.02],[x,.988,z],[x,.946+.006*j,z+.007]],.0095)
  }
  line('skin',[[s*.27,1,.345],[s*.25,.986,.371],[s*.242,.971,.389]],.014)
  between('skin',[s*.125,.272,.379],[s*.142,.706,.366],[[0,.034],[.17,.039],[.61,.07],[.78,.064],[1,.06]])
  oval('skin',s*.127,.271,.437,.053,.046,.117)
  for(let j=0;j<5;j++)oval('skin',s*(.087+j*.02),.252,.553-.009*j,.013,.018,.036)
  oval('gold',s*.126,.232,.45,.067,.008,.153)
  line('gold',[[.072*s,.26,.463],[.125*s,.319,.462],[.18*s,.26,.463]],.009)
 }
 const group=new T.Group();group.position.set(0,0,-28.19)
 for(const [key,list] of Object.entries(batches)){
  const mesh=new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.81,...materials[key]}))
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 scene.add(group)
 return t=>{
  group.scale.y=1+.0026*sin(1.73*t)
  group.rotation.y=.057*sin(t*.73)+.024*sin(1.26*t)
  group.rotation.x=.009*sin(t*1.76)
 }
}
