// Small groups of porters and attendants, built in metres and batched into a single draw call.
import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
const {sin,cos,PI}=Math
const V=(...a)=>new T.Vector3(...a)
export function gathering(scene,entries,ao,block,pick){
 const shapes=[]
 function figure(x,z,turn,size,role,tone){
  const loc=new T.Matrix4().compose(V(x,.027,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),turn),V(size,size,size))
  const cloth=[0xe9d6ae,0xffedcf,0xfff5d7,0xe6c397][tone%4],skin=[0x814125,0x9c5530,0x61331f,0x904321][tone%4]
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
  form(skin,[[1.5,.037,.055,0,.04],[1.534,.066,.085,0,.025],[1.61,.088,.107,0,.009],[1.694,.092,.1],[1.738,.069,.078],[1.76,.006,.009]],20)
  for(let a of [-1,1]){
   orb(skin,.087*a,1.603,0,.017,.03,.019)
   orb(black,.034*a,1.622,.107,.014,.004,.004)
   orb(black,.035*a,1.638,.103,.018,.003,.004)
  }
  form(skin,[[1.585,.017,.012,0,.106],[1.594,.013,.015,0,.114],[1.635,.007,.007,0,.105]])
  orb(0x52251c,0,1.562,.114,.023,.004,.003)
  if(role!=='official'){
   form(black,[[1.65,.098,.11],[1.71,.095,.103],[1.76,.056,.063],[1.77,.001,.002]],18)
   orb(black,0,1.633,-.053,.097,.12,.073)
   if(dressed){
    for(let s of [-1,1])form(black,[[1.42,.053,.103,s*.108,-.027],[1.6,.03,.086,s*.086,-.017],[1.7,.037,.066,s*.065,-.018]])
    form(gold,[[1.651,.104,.115],[1.665,.103,.115]],20)
   }
  }
  for(let s of [-1,1]){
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
  const label=carry?'Basket carrier':role==='official'?'An official':'A visitor to Giza'
  pick(x,.94,z,.51,1.89,.5,label,carry?'People carried goods in woven baskets. At Giza archaeologists found a town with bakeries and grain stores, about 400 metres south of the Sphinx.':'These people are imagined. Workers, artisans and administrators lived near the plateau. We do not know exactly who was here on a particular day.')
 }
 entries.forEach(args=>figure(...args))
 const group=new T.Mesh(mergeGeometries(shapes),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}))
 group.receiveShadow=group.castShadow=true
 scene.add(group)
}
