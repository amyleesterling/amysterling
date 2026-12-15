// Geometry for the handling collection. All the pieces of an object share
// a single draw call, including inlays with different surface finishes.
import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {mergeGeometries} from './merge.js'
import {seedRandom,patch} from './masonry.js?v=13'
import {object3D,shelfCopy} from './models.js?v=13'
import {sculptures} from './relics.js?v=13'
const {PI,cos,sin,abs,pow,sqrt}=Math,tau=2*PI
const v=(...a)=>new T.Vector3(...a)
const lerp=T.MathUtils.lerp,up=v(0,1,0)
// Three sheets. The first two are mineral and craft samples. The last
// contains four bands of cloisonne inlay. UVs stay inside the sample edges.
const finishes={
 stone:[0,0xfff8df,.34,.03,.90],lapis:[1,0xcddeff,.32,.17,.976],diorite:[2,0x696866,.32,.15,.95],glaze:[3,0xacfdff,.28,.15,.953],
 gold:[4,0xffca77,.29,.79,.42],rush:[5,0xe3b574,.71,0,.87],wood:[6,0xebbc84,.42,.02,.86],paper:[7,0xffedc3,.82,0,.93],
 lotus:[8,0xfff4de,.35,.44,1],wings:[9,0xffeede,.34,.42,1],rose:[10,0xfff6ed,.36,.42,1],zig:[11,0xfff1d9,.35,.36,1],
 reed:[5,0xeeb974,.71,.01,.42],rope:[5,0xcd9657,.69,0,.47],linen:[7,0xfff5e4,.83,0,.22],sand:[7,0xd7aa75,.79,0,.38],
 pale:[0,0xffe2ad,.31,.07,.31],cedar:[6,0xd3975b,.53,.08,.56],ebony:[6,0x493629,.39,.03,.77],blue:[1,0x123969,.5,.02,.38],
 bronze:[4,0xd78c5d,.37,.78,.297],copper:[4,0xc77949,.29,.79,.19],silver:[2,0xe9e2d6,.23,.89,.059],
 clay:[0,0xad5029,.74,.03,.18],ochre:[7,0xc67638,.69,0,.36],jet:[2,0x16151c,.29,.08,.39],red:[0,0xb12209,.32,.11,.47],
 emerald:[3,0x127466,.37,.17,.57],leaf:[3,0x759445,.56,.03,.39],water:[3,0x4ab8da,.22,.16,.48],chalk:[7,0xfff6de,.81,.025,.135]
}
const rects=[
 [0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5],
 [0,1,.5,.5],[.5,1,.5,.5],[0,1.5,.5,.5],[.5,1.5,.5,.5],
 [0,2,1,.25],[0,2.25,1,.252],[0,2.506,1,.223],[0,2.731,1,.269]
]
export function artisan(texture){
 const material=new T.MeshStandardMaterial({map:texture('estate/materials.webp'),vertexColors:true,side:T.DoubleSide,envMapIntensity:1.75})
 material.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 glaze; varying vec3 pigment;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pigment=glaze;')
  s.fragmentShader='varying vec3 pigment;\n'+s.fragmentShader
   .replace('#include <map_fragment>','diffuseColor.rgb*=mix(vec3(1.),texture2D(map,vMapUv).rgb,pigment.z);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=pigment.y;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=pigment.x;')
 }
 return (item,fine=true)=>{
  if(sculptures.has(item.id)){
   if(!fine)return shelfCopy(item.id)
   const obj=object3D(item.id)
   if(obj){obj.setDetail(fine);return obj}
   return null
  }
  const rnd=seedRandom(73+item.index*858),bits=[]
  const sides=fine?48:14
  function add(k,g,x=0,y=0,z=0,rz=0,ry=0,rx=0){
   if(!g.index){
    const n=g.attributes.position.count
    g.setIndex(Array.from({length:n},(_,i)=>i))
   }
   if(rx)g.rotateX(rx)
   if(rz)g.rotateZ(rz)
   if(ry)g.rotateY(ry)
   if(x||y||z)g.translate(x,y,z)
   const [t,c,r,m,w]=finishes[k]
   const [l,top,width,h]=rects[t]
   const {position:p,uv}=g.attributes
   const glaze=new Float32Array(3*p.count),color=new Float32Array(3*p.count),tone=new T.Color(c)
   const f=.945+rnd()*.104
   for(let i=0;i<p.count;i++){
    const u=uv.getX(i),a=uv.getY(i)
    uv.setXY(i,l+width*(.021+.958*u),1-(top+h*(.019+.962*(1-a)))/3)
    const shade=f*(g.attributes.color?.getX(i)??1)
    color[3*i]=tone.r*shade;color[3*i+1]=tone.g*shade;color[3*i+2]=tone.b*shade
    glaze[3*i]=r;glaze[3*i+1]=m;glaze[3*i+2]=w
   }
   g.setAttribute('glaze',new T.BufferAttribute(glaze,3))
   g.setAttribute('color',new T.BufferAttribute(color,3))
   bits.push(g)
   return g
  }
  function box(k,x,y,z,w,h,d,rz=0,ry=0,rx=0){
   const r=Math.min(w,h,d)
   add(k,fine&&r>.044?new RoundedBoxGeometry(w,h,d,1,Math.min(.027,r*.18)):new T.BoxGeometry(w,h,d),x,y,z,rz,ry,rx)
  }
  function o(k,x,y,z,a,b=a,c=a,rz=0,ry=0,rx=0){
   const n=fine?a<.07?10:a<.21?18:34:a<.08?5:8
   add(k,new T.SphereGeometry(1,n,Math.ceil(n*.6)).scale(a,b,c),x,y,z,rz,ry,rx)
  }
  function line(k,p,d,r,end=r,n=0){
   const src=v(...p),dst=v(...d),axis=dst.clone().sub(src),center=src.clone().lerp(dst,.5)
   const g=new T.CylinderGeometry(end,r,axis.length(),n||((r<.06?10:sides)*(fine?1:.61)|0))
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
   return add(k,g,...center.toArray())
  }
  const rod=(k,x,y,z,r,h,t=r)=>line(k,[x,y-h/2,z],[x,y+h/2,z],r,t)
  function path(k,pts,r,n=20,closed=false){
   const p=new T.CatmullRomCurve3(pts.map(c=>v(...c)),closed)
   add(k,new T.TubeGeometry(p,fine?n:Math.max(5,n>>1),r,fine?8:4,closed))
  }
  function ring(k,x,y,z,r,t,rx=PI/2,ry=0,rz=0){
   add(k,new T.TorusGeometry(r,t,fine?9:4,sides),x,y,z,rz,ry,rx)
  }
  function lathe(k,profile,x=0,y=0,z=0,sx=1,sz=1,rz=0){
   const g=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),sides)
   // Arc length UVs prevent texture bands stretching over rounded lips.
   const length=[0]
   for(let i=1;i<profile.length;i++)length.push(length.at(-1)+Math.hypot(profile[i][0]-profile[i-1][0],profile[i][1]-profile[i-1][1]))
   const uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setY(i,length[i%length.length]/length.at(-1))
   return add(k,g.scale(sx,1,sz),x,y,z,rz)
  }
  const surface=(k,n,h,fn)=>add(k,patch(fine?n:Math.max(2,n>>1),fine?h:Math.max(2,h>>1),fn))
  function bowl(k,points,...pos){
   const pl=points.at(-1)
   const a=[[0,0],...points,[pl[0]-.021,pl[1]+.003],...points.slice(1).reverse().map(([r,h])=>[r-.04,h-.024]),[0,points[1][1]+.008]]
   lathe(k,a,...pos)
  }
  const around=(n,fn)=>{for(let i=0;i<n;i++)fn(tau*i/n,i)}
  const both=fn=>{fn(-1);fn(1)}
  const disc=(k,x,y,z,r,t)=>line(k,[x,y,z-t/2],[x,y,z+t/2],r)
  const band=(k,r,y,h)=>rod(k,0,y,0,r,h)
  const legs=(x,z,f)=>both(s=>both(d=>f(s*x,d*z,s,d)))
  const cap=(k,x,y,z,r)=>{o(k,x,y,z,r,r*.45,r);rod('gold',x,y+.049,z,r*.29,.06)}
  const id=item.id
  switch(id){

   case 'headrest':
    box('wood',0,.049,0,1.34,.101,.59)
    for(const d of [-1,1]){
     box('gold',d*.6,.065,0,.071,.108,.535)
     box('wings',0,.056,d*.297,1.174,.083,.011)
    }
    lathe('stone',[[0,.1],[.32,.1],[.33,.137],[.19,.195],[.113,.266],[.106,.762],[.18,.805],[.221,.831],[.223,.898]])
    for(let j=0;j<6;j++)ring(j%3?'gold':'lapis',0,.312+.071*j,0,.113,.013)
    for(let d of [-1,1])path('gold',Array.from({length:13},(_,i)=>[(i-6)*.124,.892+.0069*(i-6)**2,d*.217]),.026,30)
    surface('wood',40,2,(u,v)=>[(u-.5)*1.53,.93+(u-.5)**2, .437*(v-.5)])
    surface('wood',40,2,(u,v)=>[(u-.5)*1.53,.85+(u-.5)**2,.437*(v-.5)])
    both(d=>surface('rose',40,1,(u,v)=>[(u-.5)*1.53,.85+(u-.5)**2+.08*v,.218*d]))
    both(d=>box('gold',.764*d,1.139,0,.022,.095,.46))
    break
   case 'oils':
    box('stone',0,.07,0,2.12,.14,.85)
    box('pale',0,.139,0,2.046,.027,.789)
    for(let i=-3;i<=3;i++){
     const x=.278*i
     rod('cedar',x,.156,.058,.108,.009)
     rod(i%2?'ochre':'gold',x,.161,.058,.078,.006)
     ring('stone',x,.161,.058,.106,.018)
     for(let k=0;k<4;k++)box('wood',x-.06+.04*k,.159,-.241,.012,.009,.055+.069*rnd())
    }
    break
   case 'diadem':
    lathe('gold',[[.693,.032],[.731,.032],[.741,.178],[.718,.203],[.693,.188],[.693,.032]])
    lathe('rose',[[.746,.056],[.746,.178]])
    // Open central bore with ornamental rim.
    ring('gold',0,.02,0,.719,.024);ring('gold',0,.204,0,.716,.027)
    around(12,(a,i)=>{
     const x=.732*sin(a),z=.732*cos(a)
     for(let j=-2;j<=2;j++){
      const b=j*.442,r=.098
      o(j%2?'lapis':'gold',x+r*cos(a)*sin(b),.237+cos(b)*r,z-r*sin(a)*sin(b),.036,.11,.028,-b,a)
     }
     o(i%2?'glaze':'red',x,.239,z,.056)
    })
    break
   case 'collar':
    for(let j=0;j<7;j++){
     const r=.388+j*.087,n=fine?Math.floor(51*r):16
     const arc=i=>(i/n-.5)*PI*1.14
     path('gold',Array.from({length:n+1},(_,i)=>[sin(arc(i))*r,.07,cos(arc(i))*r]),.029,n)
     for(let i=0;i<n;i++){
      const a=arc(i+.5)
      o(i%9===0?'gold':['red','glaze','lapis','glaze','gold','red','lapis'][j],r*sin(a),.084,r*cos(a),r*1.75/n,.037,.047,0,a)
      if(j===6) o(i%2?'glaze':'gold',(r+.114)*sin(a),.081,(r+.114)*cos(a),.031,.034,.093,0,a)
     }
    }
    both(s=>{
     box('gold',s*.621,.069,-.166,.607,.097,.219,0,s*.215)
     box('wings',s*.619,.121,-.166,.538,.013,.186,0,s*.215)
     ring('gold',s*.618,.082,-.316,.063,.021)
    })
    break
   case 'shell':
    o('gold',0,.224,.02,.544,.224,.782)
    for(let i=0;i<26;i++){
     const z=(i-12.5)*.053
     both(s=>o('pale',s*.113,.23+.209*sqrt(1-z*z/.655),z,.121,.037,.021,.09*s))
    }
    path('ebony',[[0,.316,-.742],[0,.43,-.38],[0,.45,.05],[0,.422,.445],[0,.32,.743]],.027,30)
    ring('gold',0,.213,-.851,.145,.046)
    break
   case 'bracelet':
    lathe('gold',[[.46,0],[.545,0],[.542,.667],[.46,.667],[.46,0]])
    surface('wings',64,2,(u,v)=>[.546*sin(tau*u),.116+.444*v,.546*cos(tau*u)])
    for(const y of [.038,.085,.596,.643])ring('gold',0,y,0,.535,.027)
    break
   case 'drops':
    both(s=>{
     const x=.256*s
     ring('gold',x,.878,0,.175,.023,0)
     ring('gold',x,.678,0,.041,.011,PI/2,PI/2)
     o('red',x,.603,0,.072)
     lathe('glaze',[[0,.043],[.047,.052],[.106,.096],[.134,.178],[.125,.242],[.039,.524],[0,.532]],x)
     for(const h of [.139,.187,.235])ring('gold',x,h,0,.133,.015)
    })
    break
   case 'pectoral':
    box('gold',0,.426,0,1.304,.854,.124)
    box('wings',0,.451,.067,1.223,.521,.02)
    both(s=>ring('gold',.38*s,.918,0,.096,.025,0))
    for(let i=-6;i<=6;i++)o(i%2?'red':'lapis',i*.097,.103,.069,.041,.068,.029)
    for(let j=-1;j<=1;j++)box('lapis',0,.746+j*.042,.07,1.195,.019,.023)
    break
   case 'anklet':
    for(let i=0;i<3;i++)ring('gold',0,.084,.082,.541+i*.044,.026)
    around(28,(a,i)=>{
     o(i%2?'glaze':'red',.591*cos(a),.092,.082+.591*sin(a),.042,.048,.081,0,PI/2-a)
     if(i%2===0)path('gold',[[.657*cos(a),.092,.082+.657*sin(a)],[.797*cos(a+.064),.11,.082+.797*sin(a+.064)],[.847*cos(a+.164),.074,.082+.847*sin(a+.164)]],.049,11)
    })
    break
   case 'ring':
    ring('gold',0,.515,0,.463,.061,0)
    ring('gold',0,.515,.069,.463,.035,0)
    lathe('gold',[[0,.892],[.276,.882],[.31,.923],[.327,1.035],[.304,1.072],[.272,1.063]],0,0,0,1,.841)
    o('lapis',0,1.058,0,.275,.101,.232)
    around(21,a=>o('gold',sin(a)*.298,1.067,.249*cos(a),.024))
    break
   case 'beads':
    ring('rope',0,.063,0,.877,.023)
    around(30,(a,i)=>{
     const pos=t=>[.884*sin(a+t),.067,.884*cos(a+t)]
     line(i%3?'glaze':'lapis',pos(-.072),pos(.072),.043)
     o(i%2?'gold':'red',...pos(.103),.031)
    })
    break
   case 'ankh':
    path('gold',Array.from({length:24},(_,i)=>{
     const a=tau*i/24
     return [.258*cos(a)*(1+.33*sin(a)),1.33+.382*sin(a),0]
    }),.064,64,true)
    box('gold',0,.94,0,1.05,.155,.13)
    box('gold',0,.463,0,.169,.899,.129)
    box('zig',0,.46,.069,.121,.839,.013)
    box('lotus',0,.94,.069,.99,.112,.012)
    disc('gold',0,.943,.095,.136,.065)
    disc('red',0,.943,.137,.085,.034)
    break

   case 'calcite':
    bowl('stone',[[.23,0],[.31,.047],[.37,.252],[.412,.719],[.39,.966],[.311,1.069],[.215,1.118],[.192,1.223],[.272,1.25],[.272,1.299]])
    break
   case 'lugjar':
    bowl('diorite',[[.242,0],[.36,.049],[.507,.189],[.57,.392],[.558,.562],[.473,.689],[.329,.742],[.292,.776],[.317,.856]])
    ring('diorite',0,.858,0,.298,.039)
    both(s=>ring('diorite',.546*s,.537,0,.087,.042,0))
    break
   case 'ewer':
    bowl('copper',[[.27,0],[.31,.069],[.343,.661],[.292,.787],[.132,.843],[.112,1.064],[.161,1.153]])
    ring('bronze',0,1.155,0,.149,.021)
    line('copper',[.243,.685,0],[.754,1.033,0],.114,.052)
    line('ebony',[.735,1.022,0],[.762,1.038,0],.038)
    ring('bronze',0,.669,0,.343,.009)
    break
   case 'basin':
    bowl('bronze',[[.577,0],[.676,.031],[.744,.073],[.81,.158],[.836,.326],[.908,.355]])
    ring('gold',0,.361,0,.894,.021)
    ring('copper',0,.254,0,.829,.011)
    both(s=>ring('copper',.868*s,.234,0,.153,.022,.98))
    break
   case 'unguent':
    lathe('stone',[[0,0],[.376,0],[.414,.071],[.399,.488],[.322,.594],[.242,.637],[.251,.752],[.372,.789],[.371,.844],[0,.844]])
    rod('lotus',0,.264,0,.416,.246)
    rod('gold',0,.859,0,.349,.03)
    cap('stone',0,.913,0,.397)
    break
   case 'beerjar':
    lathe('clay',[[0,0],[.143,0],[.224,.056],[.36,.397],[.392,.627],[.377,.869],[.174,1.096],[.192,1.241],[0,1.275]])
    rod('sand',0,1.261,0,.199,.209,.143)
    for(let i=0;i<5;i++)ring('rope',0,1.141+i*.028,0,.199,.018)
    around(8,a=>path('rope',[[.194*sin(a),1.136,.194*cos(a)],[.191*sin(a),1.305,.191*cos(a)],[0,1.373,0]],.009))
    o('clay',0,1.382,0,.085,.054,.085)
    break
   case 'recurve':
    bowl('pale',[[.382,0],[.466,.023],[.657,.092],[.786,.209],[.803,.344],[.766,.408],[.668,.457]])
    break
   case 'nw':
    bowl('glaze',[[.266,0],[.391,.033],[.481,.163],[.566,.355],[.566,.558],[.492,.702],[.276,.821],[.29,.945],[.334,.954]])
    ring('glaze',0,.954,0,.32,.031)
    break
   case 'goblet':
    lathe('glaze',[[0,0],[.331,.007],[.339,.049],[.111,.104],[.073,.201],[.067,.61],[.153,.711]])
    bowl('glaze',[[.089,0],[.185,.043],[.278,.154],[.344,.371],[.449,.557],[.569,.677]],0,.654)
    around(14,(a,i)=>surface(i%2?'lapis':'gold',6,13,(u,t)=>{
     const b=a+.388*(u-.5)*sin(PI*t)**.55
     const r=.118+.285*sqrt(t)+.131*t**5
     return [r*sin(b),.666+.621*t,r*cos(b)]
    }))
    for(const h of [.116,.536,.6])ring('gold',0,h,0,h>.11&&h<.13?.117:.077,.029)
    ring('gold',0,1.339,0,.555,.027)
    break
   case 'libation':
    lathe('stone',[[0,0],[.514,.005],[.535,.062],[.474,.126],[.381,.236],[.217,.884],[.163,1.164],[.369,1.205],[.389,1.281],[0,1.281]])
    surface('lotus',48,3,(u,a)=>[(.456-.064*a)*sin(u*tau),.151+.174*a,(.456-.064*a)*cos(u*tau)])
    bowl('diorite',[[.277,0],[.433,.05],[.599,.16],[.656,.272]],0,1.281)
    break
   case 'palette':
    box('cedar',0,.069,0,1.86,.132,.461)
    for(let i=0;i<2;i++){
     const x=i*.303-.754
     rod('ebony',x,.137,0,.135,.016)
     rod(i?'red':'jet',x,.143,0,.107,.024)
     ring('wood',x,.151,0,.114,.01)
    }
    box('ebony',.306,.139,0,1.084,.01,.214)
    for(let i=-2;i<=2;i++){
     const z=i*.036,u=.123*rnd()
     line('reed',[-.203+u,.162,z],[.755,.162,z],.014,.009)
     line(i%3?'jet':'red',[-.229+u,.162,z],[-.168+u,.162,z],.015,.012)
    }
    break
   case 'register':
    box('paper',0,.032,0,1.72,.052,1.177)
    both(s=>line('paper',[.801*s,.091,-.642],[.801*s,.091,.642],.077))
    for(let i=-2;i<=2;i++)box('red',0,.061,.225*i,1.375,.004,.006)
    for(let j=0;j<4;j++){
     const z=-.343+.226*j
     for(let i=0;i<j+3;i++)box('jet',-.549+.058*i,.061,z,.014,.01,.094,0,rnd()*.186)
     for(let i=0;i<5-j;i++)box('jet',.111+.063*i,.061,z,.014,.01,.087,0,rnd()*.207)
     o('red',.584,.064,z,.059,.007,.044)
    }
    break
   case 'brushes':
    bowl('clay',[[.224,0],[.239,.054],[.286,.715],[.291,.786]])
    band('zig',.283,.598,.142)
    for(let i=0;i<12;i++){
     const a=i*2.4,h=1.163+.33*rnd(),r=.166+.204*rnd(),k=i%3?'jet':'red'
     line('reed',[0,.1,0],[r*sin(a),h,r*cos(a)],.023)
     line(k,[r*sin(a),h,r*cos(a)],[(r+.022)*sin(a),h+.103,(r+.022)*cos(a)],.024,.013)
    }
    break
   case 'case':
    line('wood',[-1.02,.24,0],[1.02,.24,0],.236)
    for(const x of [-.973,-.917,.793,.85,.976])line(x===.793?'lapis':'gold',[x-.014,.24,0],[x+.014,.24,0],.247)
    line('rose',[-.364,.24,0],[.364,.24,0],.238)
    path('rope',[[-.87,.43,0],[-.687,.79,0],[.281,.769,0],[.697,.406,0]],.021)
    break
   case 'seal':
    lathe('lapis',[[.089,0],[.316,0],[.325,.821],[.083,.821],[.089,0]])
    surface('wings',72,2,(u,a)=>[.331*sin(u*tau),.146+.534*a,.331*cos(u*tau)])
    for(let i=0;i<4;i++)ring('gold',0,i<2?.033+i*.067:.77-(i-2)*.067,0,.321,.021)
    break
   case 'bulla':
    both(s=>path('rope',[[-.955,.037,.093*s],[-.211,.044,-.052*s],[.979,.045,-.151*s]],.034))
    o('clay',0,.159,0,.578,.165,.476)
    rod('ochre',0,.306,0,.382,.073)
    ring('clay',0,.333,0,.377,.028)
    for(let i=-2;i<=2;i++)box('clay',.091*i,.347,0,.039,.018,.297+.149*cos(i))
    break
   case 'weight':
    lathe('diorite',[[0,0],[.522,.004],[.581,.073],[.532,.421],[.421,.651],[.237,.832],[.056,.891],[0,.891]])
    for(let i=-2;i<=2;i++)box('pale',.082*i,.342,.545-.007*i*i,.021,.132,.028,.03*i,0,-.14)
    break
   case 'scales':
    box('wood',0,.06,0,1.264,.115,.622)
    rod('cedar',0,.743,0,.064,1.254)
    rod('gold',0,1.413,0,.097,.216)
    box('wood',0,1.427,.084,2.312,.089,.087)
    disc('gold',0,1.426,.159,.076,.084)
    both(s=>{
     const x=s*1.023
     bowl('bronze',[[.16,0],[.268,.037],[.368,.117]],x,.317,.084)
     around(3,a=>line('rope',[x,1.42,.087],[x+.364*sin(a),.42,.084+.364*cos(a)],.009))
     disc('gold',x,1.425,.126,.041,.076)
    })
    break
   case 'papyrus':
    for(let i=-1;i<2;i++){
     const y=i?.203:.539,z=i*.196
     line('paper',[-.819,y,z],[.84-.081*i,y,z],.191)
     for(let j=1;j<5;j++)ring('reed',-.823,y,z,j*.041,.005,0,PI/2)
    }
    both(s=>path('rope',[[s*.42,.07,.341],[s*.42,.208,.404],[s*.42,.711,.097],[s*.42,.711,-.097],[s*.42,.208,-.404],[s*.42,.07,-.341]],.027,32,true))
    o('clay',.41,.714,0,.116,.047,.109)
    break

   case 'scoop':
    bowl('cedar',[[.239,0],[.31,.042],[.424,.104],[.437,.254]],-.38,0,0,1.39,.929)
    line('wood',[.143,.181,0],[1.119,.389,0],.081,.053)
    ring('bronze',1.18,.411,0,.076,.017,0)
    break
   case 'honey':
    lathe('stone',[[0,0],[.312,0],[.391,.124],[.421,.387],[.409,.581],[.244,.765],[.247,.816],[0,.84]])
    surface('linen',48,8,(u,v)=>{
     const r=.225+.096*(1-v)+.031*cos(u*PI*14)*(1-v)
     return [r*cos(tau*u),.683+.171*v+.098*abs(sin(PI*5*u))*(1-v),r*sin(tau*u)]
    })
    o('linen',0,.854,0,.236,.057,.236)
    for(let i=0;i<3;i++)ring('rope',0,.792+.023*i,0,.279-.009*i,.014)
    both(s=>path('rope',[[.019,.827,.279],[.148*s,.841,.311],[.09*s,.759,.312],[.019,.801,.291],[.126*s,.535,.42]],.013))
    break
   case 'quern':
    box('diorite',0,.262,0,.926,.192,1.578,0,0,.239)
    box('diorite',0,.187,-.547,.854,.34,.346)
    line('sand',[-.436,.51,-.148],[.436,.51,-.148],.131)
    for(let i=0;i<(fine?57:12);i++){
     const z=.053+.623*rnd()
     o('reed',.577*(rnd()-.5),.391-.247*z,z,.019,.017,.041,0,rnd()*5)
    }
    break
   case 'measure':
    bowl('rush',[[.416,0],[.437,.037],[.511,.625],[.535,.703]])
    for(const h of [.049,.529,.709])ring('rope',0,h,0,.432+h*.13,.028)
    rod('reed',0,.548,0,.459,.177)
    for(let i=0;i<(fine?121:23);i++){
     const r=sqrt(rnd())*.419
     o('reed',sin(i*2.4)*r,.719-.147*r,cos(i*2.4)*r,.045,.036,.068,0,rnd()*3)
    }
    break
   case 'strainer':
    // The little openings are gaps between real strands.
    for(let j=0;j<12;j++){
     const r=.197+j*.039
     ring('reed',0,.011+j*.032,0,r,.015)
    }
    rod('wood',0,.015,0,.21,.031)
    around(fine?51:20,a=>line('rope',[sin(a)*.189,.006,cos(a)*.189],[sin(a)*.664,.393,cos(a)*.664],.012))
    ring('wood',0,.392,0,.662,.026)
    both(s=>ring('wood',.756*s,.377,0,.124,.027))
    break
   case 'mould':
    bowl('clay',[[.064,0],[.089,.037],[.188,.437],[.315,.919],[.372,1.095],[.364,1.157]])
    ring('clay',0,1.14,0,.356,.028)
    break
   case 'waterpot':
    bowl('clay',[[.081,0],[.208,.051],[.386,.231],[.412,.581],[.327,.784],[.118,.956],[.106,1.153],[.146,1.199]],0,.199)
    ring('clay',0,1.411,0,.13,.028)
    ring('wood',0,.482,0,.415,.049)
    around(3,a=>line('cedar',[.549*cos(a),0,.549*sin(a)],[.426*cos(a),.538,.426*sin(a)],.047,.037))
    ring('rope',0,.152,0,.51,.023)
    break
   case 'tray':
    bowl('rush',[[.604,0],[.721,.02],[.824,.037],[.917,.161]])
    for(let j=0;j<3;j++)ring(j===1?'clay':'reed',0,.118+.027*j,0,.894+j*.013,.017)
    around(32,a=>line('rush',[cos(a)*.764,.059,sin(a)*.764],[cos(a)*.921,.181,sin(a)*.921],.007))
    break
   case 'spindle':
    rod('cedar',0,.856,0,.037,1.712,.024)
    lathe('diorite',[[0,.112],[.224,.112],[.24,.166],[.218,.212],[.041,.306]])
    lathe('linen',[[.036,.369],[.141,.618],[.117,1.096],[.036,1.302]])
    path('rope',Array.from({length:134},(_,i)=>{
     const p=i/133,h=.385+p*.907,r=.049+.102*(sin(PI*p)**.64)
     return [r*cos(93*p),h,r*sin(93*p)]
    }),.0065,144)
    break
   case 'loom':
    legs(.769,.451,(x,z)=>rod('wood',x,.114,z,.049,.228))
    both(s=>line('cedar',[s*.713,.114,-.609],[s*.713,.114,.609],.054))
    for(let i=-12;i<=12;i++)line(i%5?'linen':'clay',[-.742,.114,i*.034],[.743,.114,i*.034],.008)
    box('linen',-.431,.129,0,.536,.024,.864)
    for(let i=0;i<3;i++)box('clay',-.23-.064*i,.148,0,.022,.019,.87)
    for(const x of [.225,.331])line('cedar',[x,.162,-.513],[x,.162,.513],.021)
    line('wood',[-.107,.173,-.44],[.113,.177,.259],.044,.019)
    break
   case 'linen':
    for(let j=0;j<6;j++){
     const z=(rnd()-.5)*.049,x=(rnd()-.5)*.074
     box(j===2?'blue':'linen',x,.047+j*.095,z,1.465,.102,.906)
     for(let i=0;i<3;i++)box(j===2?'linen':'red',x-.576+i*.043,.051+j*.095,z,.011,.103,.911)
    }
    for(let i=0;i<27;i++)path('linen',[[(i-13)*.051,.528,.421],[(i-13)*.051,.525,.464],[(i-13)*.051+.016*rnd(),.421+rnd()*.071,.518]],.007,6)
    break
   case 'skein':
    both(s=>box('cedar',s*.531,.168,0,.079,.336,.452))
    line('wood',[-.551,.164,0],[.556,.164,0],.068)
    for(let i=0;i<19;i++){
     const h=.052+i*.012
     path(i<10?'linen':'reed',[[-.577,h,-.146],[0,.252-h*.44,-.039],[.571,h,-.163],[.592,h,0],[.573,h,.149],[0,.089+h*.34,.043],[-.571,h,.156],[-.589,h,0]],.012,36,true)
    }
    break
   case 'mallet':
    lathe('cedar',[[0,0],[.394,.027],[.415,.137],[.397,.457],[.305,.744],[.116,.844],[.069,1.373],[.094,1.452],[.064,1.506],[0,1.51]])
    break
   case 'wheel':
    lathe('wood',[[0,0],[.49,0],[.514,.098],[.132,.121],[.108,.414],[.38,.524],[.712,.533],[.724,.691],[0,.691]])
    for(let j=0;j<4;j++)ring('cedar',0,.692,0,.183+j*.13,.013)
    o('clay',0,.796,0,.22,.131,.211)
    break
   case 'mirror':
    lathe('gold',[[0,0],[.108,0],[.109,.064],[.064,.143],[.034,.608],[.088,.686],[.178,.789],[.174,.838],[0,.851]])
    for(let j=0;j<7;j++)ring(j%2?'gold':'glaze',0,.157+.071*j,0,.064-.0039*j,.019)
    disc('bronze',0,1.287,0,.514,.036)
    disc('copper',0,1.287,.019,.486,.017)
    ring('gold',0,1.287,.011,.51,.012,0)
    break
   case 'box':
    box('wood',0,.056,0,1.481,.112,.798)
    for(let s of [-1,1]){
     box('wood',.701*s,.249,0,.079,.498,.8)
     box('cedar',0,.248,.368*s,1.342,.451,.072)
     box('rose',0,.31,.406*s,1.301,.151,.019)
     box('gold',0,.479,.373*s,1.486,.061,.081)
    }
    box('ebony',-.403,.486,0,1.442,.06,.679)
    box('lotus',-.391,.52,0,1.32,.013,.568)
    rod('gold',-.98,.544,0,.065,.073)
    break
   case 'pigment':
    box('stone',0,.064,0,1.781,.129,.511)
    for(let j=-2;j<=2;j++){
     let k=['ochre','jet','chalk','lapis','red'][j+2]
     ring('pale',.331*j,.139,0,.149,.014)
     o(k,.331*j,.124,0,.141,.052,.141)
    }
    both(s=>line('reed',[-.79,.034,.354+.046*s],[.743,.036,.47+.046*s],.022,.012))
    break

   case 'harp': {
    const end=[.528,1.81,0]
    path('wood',[[-.743,.117,0],[.108,.339,0],[.662,.984,0],[.643,1.596,0],end],.076,44)
    path('gold',[[-.571,.223,.043],[.058,.391,.052],[.596,.993,.054],[.589,1.578,.038],end],.012,44)
    o('cedar',-.156,.263,0,.647,.176,.271,.262)
    o('pale',-.164,.394,0,.598,.052,.186,.284)
    for(let i=0;i<9;i++){
     const t=i/9,x=.544+.165*sin(t*2.42),y=1.749-.899*t
     line('pale',[-.676+t*.984,.314+.228*t,0],[x,y,0],.006)
     line('gold',[x-.088,y,0],[x+.128,y,0],.015)
     o('lapis',x+.14,y,0,.034)
    }
    o('gold',...end,.095)
    break
   }
   case 'sistrum':
    rod('glaze',0,.411,0,.071,.814,.051)
    for(const h of [.049,.086,.64,.69])ring('gold',0,h,0,.067,.015)
    box('wings',0,.809,0,.478,.188,.193)
    path('bronze',[[-.16,.879,0],[-.278,1.564,0],[0,1.821,0],[.278,1.564,0],[.16,.879,0]],.039,45)
    for(let j=0;j<3;j++){
     const h=1.082+j*.213
     line('copper',[-.37,h,0],[.37,h,0],.018)
     both(s=>{
      line('gold',[s*.118,h,0],[s*.138,h,0],.113)
      o('bronze',.38*s,h,0,.042)
     })
    }
    break
   case 'pipes':
    both(s=>{
     const x=.094*s
     rod('reed',x,.941,0,.091,1.824)
     rod('wood',x,1.922,0,.051,.147,.036)
     for(let j=1;j<7;j++)disc('jet',x,.221+j*.159,.083,.027,.016)
     for(const y of [.028,1.422,1.479,1.816])ring('rope',x,y,0,.088,.018)
    })
    box('cedar',0,1.466,0,.392,.087,.198)
    break
   case 'drum':
    lathe('clay',[[0,.006],[.376,.01],[.391,.066],[.228,.391],[.281,.596],[.439,.845],[.472,1.094],[0,1.094]])
    rod('pale',0,1.096,0,.486,.047)
    ring('wood',0,1.088,0,.485,.022)
    ring('rope',0,.517,0,.289,.029)
    around(14,a=>both(s=>line('rope',[.289*sin(a),.514,.289*cos(a)],[.492*sin(a+.223*s),1.093,.492*cos(a+.223*s)],.012)))
    break
   case 'clappers':
    both(s=>{
     path('pale',[[s*.039,.06,0],[s*.166,.549,0],[s*.441,1.089,0],[s*.426,1.277,0]],.069,26)
     o('pale',s*.417,1.298,0,.137,.186,.05)
     for(let j=-1;j<3;j++) line('pale',[s*(.39+j*.053),1.42,0],[s*(.399+j*.054),1.561-.047*abs(j),0],.022)
     o('pale',s*.284,1.363,0,.057,.086,.038,-.31*s)
    })
    ring('rope',0,.083,0,.163,.024)
    break
   case 'senet':
    box('wood',0,.144,0,2.061,.282,.656)
    box('rose',0,.152,.332,1.982,.177,.011)
    for(let i=0;i<30;i++){
     const x=(i%10-4.5)*.197,z=(Math.floor(i/10)-1)*.197
     box('pale',x,.292,z,.187,.023,.187)
     if(i>24)ring('blue',x,.306,z,.062,.006)
     if([0,2,3,5,8,10,11,14,17,19].includes(i)){
      lathe(i%2?'glaze':'red',[[0,0],[.064,0],[.061,.026],[.029,.049],[i%2?.022:.049,.126],[0,.153]],x,.303,z)
     }
    }
    break
   case 'mehen':{
    rod('stone',0,.096,0,.837,.19)
    rod('diorite',0,.193,0,.781,.008)
    const pt=t=>[(.115+.659*t)*sin(t*25),.224,(.115+.659*t)*cos(t*25)]
    path('glaze',Array.from({length:100},(_,i)=>pt(i/99)),.072,124)
    for(let i=0;i<(fine?86:42);i++){
     const q=i/(fine?86:42)
     line('gold',pt(q),pt(q+.002),.077)
    }
    o('glaze',-.037,.246,.08,.159,.117,.106,-.087,-.29)
    both(s=>o('jet',-.112,.344,.067*s+.039,.023))
    break
   }
   case 'sticks':
    for(let j=0;j<4;j++){
     const k=j<2?'pale':'ebony',x=(j-1.5)*.224
     box(k,x,.061,0,.159,.079,1.293,0,.107*(j-1.5))
     for(let i=-1;i<2;i++)box(j<2?'ebony':'pale',x,.105,i*.061,.103,.008,.027)
    }
    break
   case 'hounds':
    box('cedar',0,.11,0,1.219,.171,1.613)
    legs(.492,.6,(x,z)=>rod('gold',x,.069,z,.071,.138))
    box('pale',0,.204,0,1.183,.027,1.594)
    both(s=>{
     for(let j=0;j<29;j++){
      const x=s*(j<12?.11:j<17?.11+.082*(j-11):.52)
      const z=j<12?.69-.108*j:j<17?-.55-.141*sin(PI*(j-11)/6):-.495+(j-17)*.108
      rod('jet',x,.22,z,.031,.008)
      if([5,9,18,23,27].includes(j)){
       const k=s<0?'ebony':'gold'
       rod(k,x,.341,z,.021,.247)
       o(k,x,.471,z,.044,.059,.046)
       o(k,x,.461,z+.039,.03,.026,.047)
       both(d=>o(k,x+.023*d,.535,z-.011,.018,s<0?.052:.026,.022))
      }
     }
    })
    break
   case 'ball':
    o('clay',0,.491,0,.49)
    around(6,a=>{
     path('rope',Array.from({length:14},(_,i)=>{
      const k=i*PI/13,r=.491*sin(k)
      return [r*sin(a),.491+.491*cos(k),r*cos(a)]
     }),.007,24)
    })
    ring('reed',0,.491,0,.493,.017)
    break
   case 'raft':
    for(let i=-4;i<=4;i++){
     const z=i*.102,y=.063+.007*i*i
     path('reed',[[-1.12+.014*abs(i),y+.277,z],[-.69,y+.068,z],[0,y,z],[.83,y+.064,z],[1.12-.019*abs(i),y+.281,z]],.054,24)
    }
    for(let i=-2;i<=2;i++){
     const x=i*.387,y=.061+.017*i*i
     path('rope',[[x,y,.451],[x,y+.18,.426],[x,y+.061,0],[x,y+.18,-.426],[x,y,-.459],[x,y-.054,0]],.026,22,true)
    }
    break
   case 'sailboat':{
    surface('cedar',46,14,(u,t)=>[(u-.5)*2.67,.073+.265*(1-sin(t*PI))+.492*(2*u-1)**4,.382*cos(t*PI)*sin(PI*u)**.731])
    for(let j=-5;j<=5;j++){
     const x=.196*j
     box('wood',x,.314+.477*(x/1.34)**4,0,.114,.038,.746*cos(x*1.133)**.798)
    }
    rod('cedar',.05,1.067,0,.027,1.847)
    for(let h of [.698,1.892])line('wood',[-.67,h,-.329],[.765,h,.329],.025)
    surface('linen',24,12,(u,t)=>[.05+(u-.5)*1.32,.699+1.19*t,(u-.5)*.609+.281*sin(PI*t)*sin(PI*u)**.23])
    both(s=>line('rope',[.05,1.959,0],[s*1.182,.53,0],.009))
    break
   }
   case 'oar':
    line('cedar',[-1.064,.105,0],[.597,.105,0],.052,.087)
    o('wood',.642,.08,0,.546,.074,.266)
    both(s=>o('pale',.676,.152,s*.066,.402,.012,.031))
    ring('bronze',-.911,.105,0,.059,.007,0,PI/2)
    break
   case 'basket':
    for(let j=0;j<14;j++)ring('rope',0,j*.093,0,.432-.311*(j/13)**3,.014)
    around(fine?46:20,a=>path('reed',Array.from({length:6},(_,i)=>{
     const t=i/5,r=.429-.314*t**3
     return [r*sin(a),t*1.218,r*cos(a)]
    }),.013,10))
    rod('rush',0,.017,0,.421,.029)
    ring('cedar',0,1.209,0,.12,.027)
    break
   case 'line':
    for(let j=0;j<5;j++)path('rope',Array.from({length:97},(_,i)=>{
     const a=i/96,r=.29+.477*(j%2?1-a:a)
     return [r*sin(a*tau*5),.061+(j+a)*.091,r*cos(a*tau*5)]
    }),.046,154)
    path('rope',[[0,.497,.773],[.567,.33,.554],[.84,.061,.516],[.996,.062,.857]],.043)
    break
   case 'float':
    for(let j=0;j<=12;j++){
     const t=j/12,x=1.936*(t-.5)
     line('rope',[x,.221,-.577],[x,.066,.486],.008)
     if(j%2===0){
      o('cedar',x,.19,-.546,.104,.096,.161)
      o('diorite',x,.071,.463,.074,.053,.06)
     }
    }
    for(let i=0;i<10;i++)line('rope',[-.97,.221-.01722*i,-.577+.118*i],[.97,.221-.01722*i,-.577+.118*i],.009)
    break
   case 'fish':
    bowl('glaze',[[.337,0],[.436,.036],[.518,.117],[.535,.249]],0,0,0,1.57,.799)
    box('glaze',-.832,.115,0,.306,.135,.418,0,PI/4)
    o('glaze',.694,.193,0,.197,.094,.167)
    o('jet',.721,.281,0,.042,.015,.042)
    break
   case 'chest':
    box('cedar',0,.29,0,1.412,.565,.785)
    box('wood',0,.613,0,1.473,.094,.841)
    for(let i=-1;i<2;i++)box('ebony',i*.565,.344,0,.088,.677,.866)
    both(s=>{
     path('rope',[[s*.701,.448,.224],[s*.917,.326,0],[s*.701,.448,-.224]],.037)
     for(let i=0;i<3;i++)box('wood',0,.146*i+.157,s*.401,1.347,.018,.024)
    })
    break
   case 'riverpot':
    o('clay',0,.443,0,.471,.454,.233)
    rod('clay',0,.923,0,.084,.162,.112)
    ring('clay',0,1.021,0,.111,.021)
    for(let i=0;i<5;i++)ring(i%2?'pale':'ebony',0,.443,.236-.0067*i*i,.076+i*.055,.014,0)
    both(s=>ring('clay',s*.188,.889,0,.101,.029,0))
    break

   case 'villa':
   case 'garden':
   case 'bakery': {
    const villa=id==='villa',garden=id==='garden'
    box('sand',0,.04,0,2.115,.107,1.723)
    both(s=>{
     box('chalk',s*.981,.313,0,.116,.477,1.567)
     box('clay',s*.981,.564,0,.117,.049,1.581)
     box('chalk',s*.592,.248,.778,.848,.331,.095)
    })
    box('chalk',0,.38,-.729,1.974,.669,.121)
    if(villa||garden){
     box('pale',0,.909,-.443,1.831,.111,.689)
     box('clay',0,.941,-.095,1.853,.065,.074)
     for(let i=-2;i<=2;i++){
      const x=.37*i
      rod('cedar',x,.517,-.217,.037,.836)
      rod('emerald',x,.817,-.217,.042,.115,.073)
     }
    }
    if(garden){
     box('blue',0,.127,.299,.895,.094,.647)
     box('water',0,.176,.301,.836,.011,.566)
     legs(.667,.214,(x,z)=>{
      rod('cedar',x,.348,z+.253,.033,.517)
      for(let i=0;i<7;i++)o('leaf',x+.096*sin(i*2.4),.606+.032*cos(i*7),z+.253+.096*cos(i*2.4),.06,.069,.139,0,i*2.4,.394)
     })
    }else if(villa){
     box('chalk',0,.474,-.538,1.856,.766,.344)
     for(let i=-2;i<=2;i++){
      box('wood',.357*i,.448,-.36,.186,.32,.032)
      box('jet',.357*i,.737,-.36,.144,.082,.028)
     }
     for(let i=0;i<8;i++)box('sand',-.727,.524-i*.055,-.335+.112*i,.329,.113,.119)
     box('blue',.481,.201,.312,.436,.238,.402)
    }else{
     for(let i=-2;i<=2;i++){
      const x=i*.333
      rod('clay',x,.311,-.434,.165,.414,.118)
      rod('ebony',x,.518,-.434,.08,.022)
      ring('ochre',x,.528,-.434,.097,.029)
      o('clay',x,.221,.432,.099,.121,.099)
     }
     box('wood',0,.18,.087,1.477,.207,.31)
     for(let i=-4;i<=4;i++)o('reed',.147*i,.31,.075,.071,.052,.067)
    }
    break
   }
   case 'pyramid':
    box('sand',0,.037,0,2.016,.096,2.016)
    // With a four-sided cone, sqrt(2) converts half the width to the radius.
    add('chalk',new T.ConeGeometry(1.322,1.193,4).rotateY(PI/4),0,.677,0)
    add('gold',new T.ConeGeometry(.131,.117,4).rotateY(PI/4),0,1.221,0)
    for(let j=0;j<7;j++)box('sand',0,.112+.049*j,.992-.036*j,.148,.042,.061)
    break
   case 'mastaba':
    add('sand',new T.CylinderGeometry(1.053,1.27,.761,4).rotateY(PI/4).scale(1,1,.733),0,.395,0)
    for(let i=-1;i<=1;i++)box('clay',i*.132,.289,.619,.062,.533,.067)
    box('pale',0,.546,.621,.446,.097,.089)
    box('wood',0,.263,.641,.133,.433,.03)
    box('sand',0,.053,.733,.542,.095,.261)
    break
   case 'column':
    box('pale',0,.047,0,.701,.094,.701)
    rod('glaze',0,.989,0,.206,1.789,.164)
    around(10,a=>line('emerald',[.19*sin(a),.114,.19*cos(a)],[.153*sin(a),1.693,.153*cos(a)],.049,.036))
    for(let i=0;i<5;i++)band(i%2?'gold':'blue',.216,1.451+i*.061,.063)
    lathe('lotus',[[.182,1.677],[.209,1.823],[.26,1.935],[.371,1.999],[.372,2.052]])
    box('pale',0,2.097,0,.621,.111,.621)
    break
   case 'tiles':
    box('sand',0,.662,0,1.554,1.327,.142)
    for(let j=-4;j<=4;j++)for(let i=0;i<5;i++){
     box((j+i)%3?'glaze':'water',j*.153,.206+.228*i,.091,.142,.214,.09)
    }
    break
   case 'plumb':
    both(s=>line('cedar',[s*.762,0,0],[0,1.469,0],.066))
    box('wood',0,.527,0,1.092,.125,.088)
    box('pale',0,.536,.053,.022,.116,.014)
    line('rope',[0,1.491,.078],[0,.322,.078],.009)
    disc('bronze',0,1.426,.064,.044,.028)
    lathe('bronze',[[0,0],[.081,.092],[.036,.173],[0,.187]],0,.161,.078)
    break
   case 'sled':
    both(s=>path('wood',[[-1.089,.114,s*.366],[.586,.074,s*.366],[.91,.112,s*.366],[1.061,.315,s*.366]],.067))
    for(let j=-3;j<4;j++)box('cedar',j*.254-.121,.166,0,.184,.095,.954)
    box('sand',0,.588,0,1.233,.764,.817)
    both(s=>path('rope',[[.498*s,.076,-.454],[.498*s,.883,-.425],[s*.478,.966,-.402],[s*.478,.978,.396],[s*.486,.904,.441],[s*.482,.076,.454]],.027,28))
    break
   case 'egg':
    bowl('chalk',[[.113,0],[.238,.063],[.349,.194],[.4,.328],[.423,.464],[.4,.646],[.33,.827],[.201,.981],[.074,1.059]])
    around(6,a=>path('rope',Array.from({length:13},(_,i)=>{
     const r=.087+.351*sin(i*PI/12)**.66
     return [r*cos(a),.54-.526*cos(i*PI/12),r*sin(a)]
    }),.011))
    ring('rope',0,.464,0,.429,.016)
    break
   case 'coil':
    path('emerald',Array.from({length:96},(_,i)=>{
     const a=i/95,r=.613-.381*a
     return [r*sin(a*16),.102+.224*a**3,r*cos(a*16)]
    }),.077,119)
    o('emerald',-.121,.344,-.235,.216,.113,.116,0,.27)
    both(s=>o('gold',-.207,.421,-.215+s*.07,.025))
    ring('gold',0,.278,.271,.086,.024,0)
    break
   case 'plow':
    line('cedar',[-.794,.121,0],[1.311,.691,0],.071,.042)
    both(s=>{
     line('wood',[-.346,.254,0],[-1.121,.869,.316*s],.034,.047)
     line('rope',[-.682,.149,0],[-1.005,.74,.266*s],.013)
    })
    line('wood',[.871,.569,-.546],[.871,.569,.546],.074)
    box('wood',-.67,.117,0,.61,.133,.199,.211)
    break
   case 'lift':
    both(s=>rod('cedar',0,.603,.182*s,.039,1.206))
    line('wood',[0,1.164,-.269],[0,1.164,.269],.056)
    line('cedar',[-.76,.884,0],[1.299,1.652,0],.051,.031)
    o('clay',-.671,.842,0,.271,.218,.217)
    line('rope',[1.254,.396,0],[1.254,1.631,0],.009)
    bowl('wood',[[.126,0],[.178,.11],[.196,.254]],1.254,.013)
    both(s=>line('rope',[1.254,.404,0],[1.254+.183*s,.276,0],.011))
    break
   case 'flax':
    around(fine?54:21,(a,i)=>{
     const r=.243*sqrt(rnd()),h=1.267+.497*rnd()
     path('reed',[[r*sin(a),0,r*cos(a)],[.621*r*sin(a),.812,.621*r*cos(a)],[r*1.476*sin(a),h,r*1.476*cos(a)]],.018,9)
     o(i%2?'reed':'ochre',r*1.476*sin(a),h,r*1.476*cos(a),.031,.054,.033)
    })
    for(let j=0;j<4;j++)ring('rope',0,.737+j*.028,0,.185,.018)
    break
   case 'garlic':
    path('rope',[[0,.074,0],[-.062,.83,0],[0,1.346,0]],.046)
    ring('rope',0,1.451,0,.144,.027,0)
    for(let i=0;i<11;i++){
     const x=.145*sin(i*2.44),z=.145*cos(i*2.44),y=.157+.093*i
     around(7,a=>o('pale',x+.059*sin(a),y,z+.059*cos(a),.063,.102,.059))
     rod('reed',x,y+.143,z,.024,.153)
    }
    break
   case 'pitch':
    bowl('bronze',[[.249,0],[.297,.076],[.419,.113],[.641,.286],[.725,.469]])
    o('wood',0,.363,0,.633,.21,.623)
    for(let j=0;j<(fine?69:29);j++){
     const r=.606*sqrt(rnd()),x=r*sin(2.4*j),z=r*cos(2.4*j)
     add(j%4?'stone':'ochre',new T.DodecahedronGeometry(.068+.046*rnd()),x,.612-r*.221,z,rnd()*6,rnd()*4)
    }
    break
   case 'hampers':
    lathe('rush',[[0,0],[.489,0],[.526,.064],[.581,.578],[.588,.699],[0,.694]])
    lathe('rush',[[.624,.649],[.632,.769],[.541,.848],[.26,.936],[0,.95]])
    for(let j=0;j<3;j++)ring('wood',0,.641+j*.064,0,.627,.013)
    ring('rope',0,1.001,0,.093,.038,0)
    break
   case 'obelisk':
    box('diorite',0,.068,0,.816,.138,.816)
    box('stone',0,.194,0,.629,.127,.629)
    add('stone',new T.CylinderGeometry(.204,.355,1.791,4).rotateY(PI/4),0,1.149,0)
    add('gold',new T.ConeGeometry(.204,.286,4).rotateY(PI/4),0,2.191,0)
    around(4,a=>box('lotus',.211*sin(a),1.127,.211*cos(a),.109,1.621,.024,0,a,-.06))
    break
   case 'sun':
    disc('gold',0,.466,0,.314,.161)
    disc('red',0,.466,.031,.256,.177)
    both(s=>{
     for(let i=0;i<15;i++){
      const t=i/14,x=s*(.265+.907*t)
      const h=.469+.252*t
      o(i%2?'lapis':'glaze',x,h,0,.061,.281-.091*t,.04,-.542*s)
      line('gold',[x-.111*s,h-.153,.032],[x+.14*s,h+.211,.032],.013,.005)
     }
     path('gold',[[.18*s,.709,0],[.677*s,.832,0],[1.315*s,.947,0]],.044)
    })
    break
   case 'hedjet':
    lathe('chalk',[[.374,0],[.378,.126],[.366,.443],[.314,.611],[.179,.898],[.141,.987],[.19,1.13],[.196,1.211],[.151,1.317],[.077,1.36],[0,1.376]])
    ring('pale',0,.037,0,.373,.026)
    break
   case 'shen':
    for(let i=0;i<3;i++)ring(i===2?'gold':'glaze',0,.629,0,.511+i*.063,.041,0)
    around(38,a=>o('gold',.614*sin(a),.629+.614*cos(a),.026,.017))
    box('gold',0,.066,0,1.547,.139,.156)
    box('zig',0,.067,.079,1.397,.102,.012)
    break
   case 'fly':
    o('gold',0,.346,0,.239,.144,.452)
    o('gold',0,.362,-.344,.229,.151,.155)
    both(s=>{
     o('jet',.149*s,.428,-.462,.061)
     o('gold',.243*s,.445,.132,.172,.067,.513,0,s*.468)
     for(let j=-1;j<=1;j++)line('wood',[.136*s,.516,-.139],[s*(.391+.069*j),.507,.443],.007)
    })
    ring('gold',0,.333,-.527,.115,.031)
    break
   case 'heart':
    lathe('red',[[0,0],[.18,.059],[.349,.194],[.399,.443],[.312,.633],[.14,.742],[.21,.853],[0,.879]],0,0,0,1,.666)
    both(s=>o('red',.37*s,.491,0,.129,.065,.081,.51*s))
    ring('gold',0,.929,0,.13,.027,0)
    break
   case 'fan':
    rod('gold',0,.431,0,.037,.853)
    for(let j=0;j<5;j++)ring(j%2?'lapis':'gold',0,.083+j*.059,0,.044,.018)
    for(let i=-10;i<=10;i++){
     const a=i*.108
     o(i%3?'linen':'glaze',.513*sin(a),.873+.513*cos(a),i*.003,.092,.476,.024,-a)
     line('gold',[0,.873,.043],[.942*sin(a),.873+.942*cos(a),.043],.008,.003)
    }
    disc('gold',0,.904,.046,.178,.073);disc('lapis',0,.904,.091,.135,.035)
    break
   case 'incense':
    lathe('gold',[[0,0],[.361,0],[.372,.052],[.163,.108],[.081,.161],[.064,.969],[.128,1.19],[.224,1.256]])
    bowl('bronze',[[.186,0],[.37,.136],[.471,.301]],0,1.194)
    for(let i=0;i<6;i++)band(i%2?'lapis':'glaze',.091,.301+.123*i,.033)
    ring('gold',0,1.492,0,.461,.031)
    break
   case 'pin':
    line('gold',[0,.022,0],[0,1.296,0],.014,.039)
    around(10,a=>o('glaze',.117*sin(a),1.404+.117*cos(a),0,.045,.111,.023,-a))
    disc('red',0,1.404,.026,.071,.039)
    break
   case 'casket':
    box('wood',0,.369,0,1.262,.625,.782)
    legs(.53,.297,(x,z)=>rod('gold',x,.118,z,.049,.222))
    both(s=>{
     box('rose',0,.377,.394*s,1.175,.437,.018)
     box('lotus',.63*s,.37,0,.028,.441,.693)
     rod('gold',.402*s,.812,0,.067,.146)
     o('lapis',.402*s,.892,0,.086,.051,.086)
    })
    box('gold',0,.712,0,1.291,.106,.816)
    box('zig',0,.767,0,1.209,.017,.742)
    break
   default: throw Error('Unknown design '+id)
  }
  const g=mergeGeometries(bits)
  g.computeBoundingBox()
  const c=g.boundingBox.getCenter(v())
  const mesh=new T.Mesh(g,material)
  mesh.name=id;mesh.castShadow=mesh.receiveShadow=true
  mesh.extent=g.boundingBox.getSize(v()).toArray()
  g.translate(-c.x,-g.boundingBox.min.y,-c.z)
  return mesh
 }
}
