// Small groups of porters and attendants, built in metres and batched into a single draw call.
import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
const {sin,cos,PI}=Math
const V=(...a)=>new T.Vector3(...a)
const complexions=[0x814125,0x9c5530,0x61331f,0x904321]
export function gathering(scene,entries,ao,block,pick){
 const shapes=[]
 function figure(x,z,turn,size,role,tone,waving=false){
  const loc=new T.Matrix4().compose(V(x,.027,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),turn),V(size,size,size))
  const cloth=[0xe9d6ae,0xffedcf,0xfff5d7,0xe6c397][tone%4],skin=complexions[tone%4]
  const black=0x211611,gold=0xf4b445,reed=0xc18a48,blue=0x196475
  const dressed=role==='bearer'||role==='woman',carry=role==='bearer'||role==='porter'
  function add(g,col){
   g.applyMatrix4(loc)
   const c=new T.Color(col),p=g.attributes.position,a=[]
   for(let j=0;j<p.count;j++){
    const y=p.getY(j)/size,v=.63+.37*Math.min(1,y*4)
    a.push(v*c.r,v*c.g,v*c.b)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(a,3))
   g.deleteAttribute('uv')
   shapes.push(g)
  }
  function form(col,pts,n=14,fold=0){
   const pos=[],idx=[]
   pts.forEach(([y,w,d,dx=0,dz=0],i)=>{
    for(let j=0;j<n;j++){
     const a=PI*2*j/n,r=1+fold*cos(12*a+.2*i)
     pos.push(dx+sin(a)*w*r,y,dz+cos(a)*d*r)
     const k=n*i+j,l=n*i+(j+1)%n
     if(i)idx.push(k-n,l-n,k,l-n,l,k)
    }
   })
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
   add(g,col)
  }
  function orb(col,x,y,z,w,h,d){
   add(new T.SphereGeometry(1,10,7).scale(w,h,d).translate(x,y,z),col)
  }
  function limb(a,b,ratios){
   const A=V(...a),B=V(...b),vec=B.clone().sub(A),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),vec.clone().normalize())
   const g=new T.LatheGeometry(ratios.map(([t,r])=>new T.Vector2(r,vec.length()*t)),10)
   g.applyQuaternion(q).translate(...a);add(g,skin)
  }
  // Feet, calves and weight-bearing knees
  for(const side of [-1,1]){
   const offset=side*(carry?.13:.058),a=side*.109
   orb(skin,a,.05,offset+.051,.051,.045,.123)
   form(skin,[[.051,.04,.044,a,offset],[.14,.034,.04,a,offset],[.31,.059,.069,a,offset*.66-.021],[.41,.062,.064,a,offset*.59],[.51,.054,.065,a,offset*.58+.016],[.7,.078,.085,a*.92,.01]])
  }
  form(skin,[[.94,.152,.111],[1.075,.135,.098],[1.17,.144,.1],[1.32,.185,.126],[1.4,.206,.113],[1.447,.18,.095],[1.485,.084,.072],[1.55,.061,.066]])
  if(dressed){
   form(cloth,[[.13,.206,.185],[.58,.185,.15],[.94,.194,.144],[1.13,.159,.122],[1.31,.184,.157,0,.01],[1.4,.188,.126],[1.445,.153,.11],[1.49,.079,.078]],36,.026)
  }else{
   const hem=role==='official'?.31:.562
   form(cloth,[[hem,.257,.196],[hem+.025,.25,.194],[.85,.2,.165],[.98,.172,.139],[1.05,.151,.114]],36,.038)
   form(0xfff3d8,[[hem+.005,.112,.018,.017,.184],[.98,.062,.01,0,.141],[1.03,.044,.01,0,.127]])
  }
  form(tone%2?0x844026:cloth,[[1.01,.178,.14],[1.058,.166,.127]],24)
  if(role==='official'||role==='woman'){
   for(let j=0;j<4;j++)form(j%2?gold:blue,[[1.4+j*.022,.181-j*.025,.133-j*.012],[1.425+j*.022,.159-j*.025,.124-j*.012]],24)
  }
  // Jaw, soft cheeks and orbital rims. Shade the eyes and lips in the same mesh.
  const xy=[],index=[],tints=[],skinTint=new T.Color(skin)
  const G=x=>Math.exp(-x*x),profile=[[0,.018,.101,.045],[.013,.041,.111,.028],[.044,.064,.115,-.038],[.091,.079,.111,-.08],[.126,.081,.104,-.095],[.171,.081,.104,-.093],[.201,.075,.086,-.078],[.224,.057,.058,-.061],[.234,.026,.027,-.03],[.237,.001,.001,0]]
  const rows=44,cols=46
  for(let j=0;j<=rows;j++){
   const y=j/rows*.237
   const k=profile.findIndex((r,i)=>i>0&&r[0]>=y),a=profile[k-1],b=profile[k],q=(y-a[0])/(b[0]-a[0])
   const [w,front,back]=a.slice(1).map((v,n)=>v+q*(b[n+1]-v))
   for(let i=0;i<=cols;i++){
    const phase=(i/cols-.5)*2*PI,ang=phase-.51*sin(phase),x=w*sin(ang),X=Math.abs(x),l=j*(cols+1)+i
    let z=(front+back)/2+(front-back)/2*cos(ang),v=.74+.26*G((y-.086)/.093)
    if(cos(ang)>0){
     const H=(a,b,c,d)=>G((X-a)/c)*G((y-b)/d)
     z+=.012*H(.042,.086,.026,.02)-.009*H(.033,.114,.02,.011)+.012*H(.035,.133,.021,.01)
     z+=.016*H(0,.105,.01,.033)+.022*H(0,.083,.014,.011)+.01*H(.014,.078,.007,.007)
     z+=.008*H(0,.05,.025,.011)+.006*H(0,.019,.018,.012)
     v*=1-.57*H(.033,.111,.023,.012)-.72*H(.035,.132,.026,.005)-.67*H(.007,.075,.009,.003)-.83*H(0,.049,.024,.004)
    }
    xy.push(x,1.524+y,z);tints.push(skinTint.r*v,skinTint.g*v,skinTint.b*v)
    if(i&&j)index.push(l-cols-2,l-cols-1,l,l-cols-2,l,l-1)
   }
  }
  const head=new T.BufferGeometry()
  head.setAttribute('position',new T.Float32BufferAttribute(xy,3));head.setIndex(index);head.computeVertexNormals()
  add(head,skin);head.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  for(let a of [-1,1]){
   orb(skin,.079*a,1.623,.011,.012,.025,.015)
   orb(0xd4b591,.033*a,1.637,.091,.013,.004,.006)
   orb(black,.033*a,1.637,.097,.005,.005,.003)
   if(dressed)orb(gold,.085*a,1.602,.019,.005,.009,.005)
  }
  if(role!=='official'){
   form(black,[[1.65,.098,.11],[1.71,.095,.103],[1.76,.056,.063],[1.77,.001,.002]],18)
   orb(black,0,1.633,-.053,.097,.12,.073)
   if(dressed){
    for(let s of [-1,1])form(black,[[1.42,.053,.103,s*.108,-.027],[1.6,.03,.086,s*.086,-.017],[1.7,.037,.066,s*.065,-.018]])
    form(gold,[[1.651,.104,.115],[1.665,.103,.115]],20)
   }
  }
  for(let s of [-1,1]){
   if(waving&&s===1)continue
   const held=carry&&s===1,fold=!carry&&s===-1
   const A=[.185*s,1.39,0],B=held?[.347,1.585,.06]:[.246*s,1.128,-.017],C=held?[.215,1.84,.044]:fold?[-.08,1.06,.175]:[s*.216,.868,.07]
   limb(A,B,[[-.07,.026],[.08,.066],[.35,.058],[.86,.041],[1,.042]])
   orb(skin,...B,.04,.043,.044)
   limb(B,C,[[0,.04],[.29,.048],[.82,.028],[1,.026]])
   orb(skin,C[0],C[1]+(held?.039:fold?0:-.05),C[2],.028,.065,.039)
  }
  if(carry){
   orb(cloth,0,1.77,0,.103,.03,.104)
   form(reed,[[1.784,.017,.016],[1.79,.147,.145],[1.98,.255,.245],[1.995,.239,.229]],24)
   for(let j=0;j<8;j++)add(new T.TorusGeometry(.149+j*.015,.008,5,24).rotateX(PI/2).translate(0,1.793+j*.026,0),j%3?reed:0x936232)
   orb(0xb57e38,0,1.986,0,.237,.045,.228)
   for(let j=0;j<5;j++)orb(0xd9984c,cos(j*1.26)*.12,2.01,sin(j*1.26)*.12,.091,.055,.079)
  }
  ao(x,.035,z,1.08,1.04);block(x,z,.45,.38)
  const label=role==='scribe'?'The royal scribe':carry?'Basket carrier':role==='official'?'An official':'A visitor to Giza'
  pick(x,.94,z,.51,1.89,.5,label,role==='scribe'?'A scribe counted deliveries and wrote them down. Can you find both red ink and black ink on his table?':carry?'People carried goods in woven baskets. At Giza archaeologists found a town with bakeries and grain stores, about 400 metres south of the Sphinx.':'These people are imagined. Workers, artisans and administrators lived near the plateau. We do not know exactly who was here on a particular day.')
 }
 entries.forEach(args=>figure(...args))
 const group=new T.Mesh(mergeGeometries(shapes),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}))
 group.receiveShadow=group.castShadow=true
 scene.add(group)
}

// The torso and legs stay planted on deck. Each joint has its own pivot.
export function greeter(role,tone,phase){
 const person=new T.Group(),noop=()=>{}
 gathering(person,[[0,0,0,1,role,tone,true]],noop,noop,noop)
 const shadow=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0x1c0d05,transparent:true,opacity:.32,depthWrite:false}))
 shadow.rotation.x=-PI/2;shadow.scale.set(.31,.18,1);shadow.position.set(0,.032,.03);person.add(shadow)
 const arm=new T.Group(),elbow=new T.Group(),wrist=new T.Group()
 person.add(arm);arm.add(elbow);elbow.add(wrist)
 arm.position.set(.185,1.416,0)
 elbow.position.y=.297;wrist.position.y=.258
 const skin=new T.MeshStandardMaterial({color:complexions[tone],roughness:.86})
 function segment(parent,parts){
  parent.add(new T.Mesh(mergeGeometries(parts),skin))
 }
 const round=(r,y)=>new T.SphereGeometry(r,10,8).translate(0,y,0)
 segment(arm,[round(.063,.012),new T.CylinderGeometry(.042,.061,.28,12).translate(0,.15,0)])
 segment(elbow,[round(.045,0),new T.CylinderGeometry(.046,.042,.07,12).translate(0,.035,0),new T.CylinderGeometry(.028,.046,.19,12).translate(0,.164,0)])
 const band=new T.Mesh(new T.CylinderGeometry(.033,.034,.034,12),new T.MeshStandardMaterial({color:0xffbf55,roughness:.31,metalness:.28}))
 band.position.y=.234;elbow.add(band)
 const hand=[new T.SphereGeometry(1,12,8).scale(.047,.068,.024).translate(0,.05,0)]
 for(let j=-2;j<2;j++)hand.push(new T.CapsuleGeometry(.0095,.059-.008*Math.abs(j),4,6).translate(.021*(j+.5),.123,0).rotateZ(-.055*(j+.5)))
 hand.push(new T.CapsuleGeometry(.014,.045,4,6).rotateZ(.65).translate(-.048,.066,.008))
 segment(wrist,hand)
 person.wave=(time,strength)=>{
  const a=time*(6.4+phase*.14)+phase
  arm.rotation.set(.29,-.12,-2.91+strength*(1.54+.062*sin(a)))
  elbow.rotation.z=.08+strength*(1.06+.39*sin(a))
  wrist.rotation.z=strength*.24*sin(a-.65)
 }
 return person
}
