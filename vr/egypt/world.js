import {gardens} from './garden.js?v=11'
import {courtPeople} from './attendants.js?v=11'
import {createNavigation} from './xr-navigation.js?v=10'
import {objects,calcite} from './treasures.js?v=8'
import {HDRLoader} from './HDRLoader.js'
import {collect,found,medallion} from './seal.js?v=1'
import {buildNile} from './nile.js?v=11'
import {buildVoyage,duration} from './voyage.js?v=11'
import {pigments} from './paint.js?v=1'
import {sovereign} from './royal.js?v=11'
import {gathering} from './people.js?v=10'
import {carve} from './sphinx.js?v=3'
import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
let courtMotion,kingMotion,courtTime=0,lastShadow=0
const still=matchMedia('(prefers-reduced-motion: reduce)')
let exitZone,renderer,scene,cam,rig,controller,mode,advance,inspect,walk=0,yaw=0,pitch=0,drag,then=0,dirty=true,seed=1,blocked=[],limits,items=[],floorY=()=>0,portal,xrMenu
const controllers=[],hoverRay=new T.Raycaster()
const PI=Math.PI,rand=()=>((seed=seed*16807%2147483647)/2147483647),cache={},tex=new T.TextureLoader(),keys=new Set(),ray=new T.Raycaster()
const maps=['white_plaster_rough_01','large_sandstone_blocks','rough_wood','sand_01','clay_plaster','monastery_stone_floor','granite_wall','rough_linen']
// The light probe is shared across visits. Only shiny surfaces need strong reflections.
let probe
function reflections(room){
 probe??=new HDRLoader().loadAsync('studio.hdr').then(t=>{
  t.mapping=T.EquirectangularReflectionMapping
  return t
 }).catch(()=>null)
 probe.then(t=>{if(scene===room&&t){room.environment=t;room.environmentIntensity=.38;dirty=true}})
}
const treasures=objects({shape,box,ring,oval,rod,ao,pick})
const styles={
 ashlar:[-1,0xffe3be,3.2],bark:[-1,0xc6ac92],
 oat:[7,0xffe2c0,.48],midnight:[7,0x263e56,.38],honey:[-1,0xe8bf91],
 glaze:[-1,0x01818c],lapis:[-1,0x18387a],carnelian:[-1,0xcd461c],
 electrum:[-1,0xffba49],bronze:[-1,0xe58c5e],bright:[-1,0xffc18c],
 reed:[0,0xd99843],straw:[0,0xffcf87],
 madder:[-1,0xffffff],indigo:[-1,0xffffff],loaf:[-1,0xfffafa],
 bloom:[-1,0xffffff],marsh:[-1,0xffffff],stars:[-1,0xffffff],
 plaster:[0,0xffe6bf,2],red:[0,0xb34420,2],rock:[1,0xffe4b9,4],stone:[0,0xffdeae,1.7],wood:[2,0x995c39,1.6],cedar:[2,0xf4bf7b,1.8],sand:[3,0xffecca,4],clay:[4,0xff9858,1.2],floor:[5,0xffecd7,3],granite:[6,0xffb294,4],black:[0,0x362d28],blue:[0,0x198b9c],linen:[7,0xfff4e7,.65],gold:[-1,0xffbd55],kelp:[0,0x536b2c],leaf:[0,0x95a443],berry:[4,0x913915],sky:[-1,0xa8eeff],fire:[-1,0xffd46b]}
function texture(url,srgb=true){
 const key=url+'-'+srgb
 if(!cache[key]){const a=tex.load(url,()=>{dirty=true});a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4;if(srgb)a.colorSpace=T.SRGBColorSpace;cache[key]=a}return cache[key]
}
function woven(k){
 const cv=document.createElement('canvas');cv.width=cv.height=512
 const ctx=cv.getContext('2d')
 let n=148
 const rnd=()=>((n=n*16807%2147483647)/2147483647)
 const bar=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const color=k==='madder'?'#b44823':'#245963'
 bar(0,0,512,512,k==='loaf'?'#eeaf62':'#efd29d')
 if(k==='loaf'){
  for(let i=0;i<680;i++){
   const x=rnd()*512,y=rnd()*512,r=rnd()**5*29+4
   const gr=ctx.createRadialGradient(x,y,0,x,y,r)
   gr.addColorStop(0,i%3?'#702700b8':'#fffacfb9');gr.addColorStop(1,'#cf944400')
   bar(x-r,y-r,2*r,2*r,gr)
  }
 }else{
  for(let x=0;x<512;x+=256){
   bar(x,0,146,512,color)
   for(let d of [12,126])bar(x+d,0,6,512,'#ffdb8f')
   for(let d of [158,242])bar(x+d,0,4,512,color)
  }
  for(let j=0;j<512;j++){
   bar(0,j,512,1,'rgba(54,19,2,'+rnd()*.27+')')
   bar(j,0,1,512,'rgba(255,243,203,'+rnd()*.24+')')
  }
 }
 for(let j=0;j<9000;j++)bar(rnd()*512,rnd()*512,1+rnd()*2,1+rnd()*3,j%2?'#663e214d':'#ffffed57')
 const m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return m
}

function mat(k){
 if(cache[k])return cache[k]
 let [id,col]=styles[k],src=maps[id]
 let m=new T.MeshStandardMaterial({color:col,roughness:k==='gold'?.275:.87,metalness:k==='gold'?.68:0,vertexColors:true})
 if(['madder','indigo','loaf'].includes(k)){
  m.map=woven(k);m.bumpMap=m.map;m.bumpScale=k==='loaf'?.012:.003
 }
 if(['bloom','marsh','stars'].includes(k)){
  m.map=pigments(k);m.normalMap=texture('white_plaster_rough_01_nor_gl.jpg',false);m.normalScale.setScalar(.24)
 }
 if(src){m.map=texture(src+'_diff.jpg');m.normalMap=texture(src+'_nor_gl.jpg',false);m.normalScale.setScalar(['granite','rock','floor'].includes(k)?.68:.35)}
 if(k==='ashlar'){
  m.map=texture('ashlar-Diffuse.webp');m.roughnessMap=texture('ashlar-Rough.webp',false)
  m.normalMap=texture('ashlar-nor_gl.webp',false);m.normalScale.setScalar(.63)
 }
 if(k==='bark'){m.map=texture('bark.webp');m.bumpMap=m.map;m.bumpScale=.043}
 if(k==='honey'){m.map=calcite();m.roughness=.235}
 if(['glaze','lapis','carnelian'].includes(k)){m.roughness=.24;m.normalMap=texture('white_plaster_rough_01_nor_gl.jpg',false);m.normalScale.setScalar(.14)}
 if(['electrum','bronze','bright'].includes(k)){
  m.metalness=.88;m.roughness=k==='bright'?.112:k==='bronze'?.285:.198
  m.normalMap=texture('clay_plaster_nor_gl.jpg',false)
  m.normalScale.setScalar(k==='bright'?.022:.072)
  m.envMapIntensity=1.55
 }
 if(k==='fire'||k==='sky')m.emissive.set(col).multiplyScalar(2)
 return cache[k]=m
}
let batch={}
function shape(g,k,x,y,z,rx=0,ry=0,rz=0,box=false){
 const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,c=[],scale=styles[k][2]||1.5,shade=.89+rand()*.17,off=rand(),off2=rand()
 for(let i=0;i<p.count;i++){
 const a=p.getX(i),b=p.getY(i),d=p.getZ(i)
 if(box)u.setXY(i,(Math.abs(n.getX(i))>.5?d:a)/scale+off,(Math.abs(n.getY(i))>.5?d:b)/scale+off2)
 let v=shade*(y+b<.07&&Math.abs(n.getY(i))<.5?.57:1)
 c.push(v,v,v)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
 ;(batch[k]??=[]).push(g)
}
function box(k,x,y,z,w,h,d,ry=0,rx=0,rz=0){shape(new T.BoxGeometry(w,h,d),k,x,y,z,rx,ry,rz,true)}
function oval(k,x,y,z,a,b,c,ry=0,rz=0){shape(new T.SphereGeometry(1,a<.075?10:18,a<.075?7:12).scale(a,b,c),k,x,y,z,0,ry,rz)}
function rod(k,x,y,z,r,h,t=r){shape(new T.CylinderGeometry(t,r,h,r<.1?12:24),k,x,y,z)}
function ring(k,x,y,z,r,b,vertical=false){shape(new T.TorusGeometry(r,b,r<.4?6:8,r<.4?28:48),k,x,y,z,vertical?0:PI/2)}
function block(x,z,w,d){blocked.push([x-w/2-.21,x+w/2+.21,z-d/2-.21,z+d/2+.21])}
const floors=[]
function ao(x,y,z,w,d){
 if(!cache.ao){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=128
 let ctx=canvas.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
 gr.addColorStop(0,'#160800df');gr.addColorStop(.38,'#19090089');gr.addColorStop(1,'#23090000');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
 cache.ao=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})
 }
 floors.push(new T.PlaneGeometry(w,d).rotateX(-PI/2).translate(x,y+.006,z))
}
function bake(){
 for(let [k,list] of Object.entries(batch)){
 let mesh=new T.Mesh(mergeGeometries(list),mat(k));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 if(floors.length)scene.add(new T.Mesh(mergeGeometries(floors),cache.ao))
 batch={};floors.length=0
}
function pick(x,y,z,w,h,d,title,desc,fn){
 const obj=new T.Mesh(new T.BoxGeometry(w,h,d),cache.hit??=new T.MeshBasicMaterial({visible:false}))
 obj.position.set(x,y,z);obj.userData={title,desc,fn};scene.add(obj);items.push(obj);return obj
}
function light(x,y,z,p,d=10,col=0xffb963){let l=new T.PointLight(col,p,d);l.position.set(x,y,z);scene.add(l)}
function sunny(){
 scene.background=new T.Color(0xa6cbe0);scene.fog=new T.FogExp2(0xffe2bd,.012)
 const l=new T.DirectionalLight(0xffe5bf,4.3);l.position.set(4.65,21,-1.4);l.target.position.set(0,0,-13);scene.add(l,l.target)
 l.castShadow=true;Object.assign(l.shadow.camera,{left:-20,right:20,bottom:-20,top:20,near:.1,far:60})
 l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.00027;l.shadow.normalBias=.024;l.shadow.radius=3
 if(stop===5||stop===6){
  l.position.set(-12,37,14);l.target.position.set(0,0,0)
  Object.assign(l.shadow.camera,{left:-31,right:31,bottom:-34,top:34,far:90})
  l.shadow.camera.updateProjectionMatrix()
 }
 const bounce=new T.DirectionalLight(0xfff1d9,.97);bounce.position.set(-5,4,6);scene.add(bounce)
 scene.add(new T.HemisphereLight(0xfff9ec,0xffcda0,1.83))
}
function pot(x,y,z,h,type=0){
 const k=['clay','honey','glaze','red','cedar','electrum'][type],r=h*(type===4?.67:.34)
 const pts=type===4?[[0,0],[.74,0],[1,.93],[1,1],[.91,1],[.71,.08],[0,.08]]:[[0,0],[.46,0],[.63,.06],[.89,.27],[1,.51],[.98,.64],[.87,.73],[.52,.85],[.48,.93],[.61,.95],[.61,1],[.44,1],[.39,.84],[.8,.68],[.88,.49],[.42,.09],[0,.09]]
 shape(new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a*r,b*h)),32),k,x,y,z)
 if(type===4){
  for(let i=0;i<14;i++)rod(i%4?'reed':'straw',x,y+h*(.033+i*.072),z,r*(.781+i*.019),h*.056)
  for(let i=0;i<32;i++){
   const a=i*PI/16
   box('straw',x+Math.sin(a)*r*.893,y+h*.5,z+Math.cos(a)*r*.893,h*.018,h*1.01,h*.022,a,.169)
  }
  ring('straw',x,y+h,z,r,h*.036)
 }
 else{
 ring(k,x,y+h*.99,z,r*.092+r*.49,h*.026)
 if(type!==1)for(let i of [.52,.57,.62])ring(i===.57?'black':type?'gold':'linen',x,y+h*i,z,r*(i===.62?.983:1),h*.014)
 rod('black',x,y+h*.82,z,r*.49,.01)
 }
 ao(x,y,z,3*r,3*r)
 if(!y)block(x,z,r*1.45,r*1.45)
 pick(x,y+h/2,z,r*2,h,r*2,['Storage jar','Calcite jar','Blue vessel','Red ware','Reed basket','Gilded cup'][type],['Clay from the Nile valley could be shaped and fired into storage vessels. Some jars were closed with mud seals.','Polished calcite lets a little light through its walls. Craftspeople shaped these jars with stone tools.','Blue-green Egyptian faience gets its shining surface from a glaze. This imagined vessel borrows that color.','Iron-rich clay can turn a warm red during firing. Potters also used fine clay coatings called slips.','Reeds and grasses could be coiled and bound to make light containers for carrying food.','Gold could be hammered into thin sheets to cover a wooden object.'][type])
}
function table(x,z,w=1.9){
 box('wood',x,.8,z,w,.1,.85);for(let a of [-1,1])for(let b of [-1,1])box('wood',x+a*(w/2-.1),.38,z+b*.32,.085,.77,.085)
 block(x,z,w,.85);ao(x,0,z,w*1.7,1.75)
}
function food(x,y,z,dates){
 pot(x,y,z,.47,4)
 for(let i=0;i<(dates?64:15);i++){
 let a=rand()*6.28,b=Math.sqrt(rand())*.255
 oval(dates?'berry':'loaf',x+Math.sin(a)*b,y+.43+(.26-b)*.55+rand()*.055,z+Math.cos(a)*b,dates?.038:.11,dates?.036:.05,dates?.058:.115,a,a*.115)
 }
 pick(x,y+.48,z,.62,.25,.62,dates?'Dates':'Bread basket',dates?'Dates could be eaten fresh or dried and stored. Their sweetness made them useful in baking.':'Bread made from emmer wheat was a staple at Giza. Grinding the grain into flour was hard work.')
}
function chest(x,z){
 box('wood',x,.34,z,1.14,.66,.69);box('red',x,.71,z,1.2,.09,.74)
 for(let a of [-.46,0,.46]){box('gold',x+a,.37,z+.35,.052,.7,.022);box('gold',x+a,.76,z,.052,.014,.72)}
 for(let i=0;i<9;i++)box(i%2?'blue':'gold',x-.4+i*.1,.51,z+.35,.085,.07,.025)
 block(x,z,1.15,.73);ao(x,0,z,1.8,1.35);pick(x,.36,z,1.2,.8,.8,'Painted chest','Wood was valuable. Joinery, paint and gilding transformed a simple storage box into a royal possession.')
}
function scribe(x,z){
 table(x,z,2.4);box('linen',x-.18,.86,z,.85,.01,.48)
 for(let a of [-.6,.24])box('stone',x+a,.9,z,.08,.09,.5)
 box('cedar',x+.61,.89,z,.24,.055,.56);rod('black',x+.61,.92,z-.14,.07,.022);rod('red',x+.61,.92,z+.06,.07,.022)
 for(let i=0;i<4;i++)box('wood',x+.82+i*.046,.89,z,.012,.014,.45,i*.07)
 for(let i=0;i<7;i++)for(let j=0;j<9;j++)box(j?'black':'red',x-.48+j*.072,.87,z-.17+i*.052,.025+rand()*.028,.005,.01)
 pot(x-.94,.85,z,.28,2)
 pick(x+.73,.94,z,.62,.25,.68,'Scribe’s palette','One well holds black ink made with soot. The other holds red ochre for important words and headings.')
 pick(x-.17,.93,z,.93,.2,.52,'Papyrus roll','Thin strips from the stem of the papyrus plant were layered, pressed and dried to form a writing surface.')
}
function lamp(x,y,z){
 rod('black',x,y+.52,z,.093,1.04,.055);rod('gold',x,y+.12,z,.18,.08,.1);rod('gold',x,y+1.06,z,.09,.15,.23)
 oval('fire',x,y+1.22,z,.05,.14,.05);light(x,y+1.4,z,6,4);ao(x,y,z,.75,.75)
 pick(x,y+.67,z,.44,1.4,.44,'Light in the dark','These lamps are visitor lighting for the time machine. The pyramid did not have windows to light the way.')
}
let sunset,skyTint
function desertSky(){
 skyTint={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(243,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{river:{value:stop===7||stop===12?1:0},dusk:skyTint,skyMap:{value:texture('sky.webp')}},
  vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',
  fragmentShader:`varying vec3 dir; uniform sampler2D skyMap; uniform float dusk,river;
  void main(){
    vec3 n=normalize(dir);
    float az=atan(n.x,n.z);
    vec2 uv=vec2(az*.159155+.752,asin(clamp(n.y,-1.,1.))*.31831+.5);
    vec3 c=textureLod(skyMap,uv,0.5).rgb;
    c=mix(vec3(1.,.68,.39),c*vec3(.85,1.11,1.23),smoothstep(-.06,.41,n.y));
    c+=vec3(1.,.59,.26)*pow(max(0.,dot(n,normalize(vec3(-.92,.42,.58)))),18.)*.34;
    if(river>.5){
     float sun=max(0.,dot(n,normalize(vec3(-.196,.234,-1.))));
     c=mix(vec3(1.,.68,.32),c,smoothstep(-.03,.49,n.y));
     c+=vec3(1.,.62,.24)*(.32*pow(sun,11.)+1.05*pow(sun,119.)+3.*pow(sun,1280.));
     c+=vec3(1.,1.,.82)*smoothstep(.99958,.99968,sun);
    }
    if(dusk>.5){
     float y=max(0.,n.y);
     float sun=max(0.,dot(n,normalize(vec3(-.587,.349,-.8))));
     vec3 evening=mix(vec3(1.,.299,.087),vec3(.145,.106,.235),smoothstep(0.,.32,y));
     evening=mix(evening,vec3(.014,.025,.084),smoothstep(.23,.7,y));
     evening+=vec3(1.,.42,.089)*(pow(sun,19.)*.62+pow(sun,350.)*2.3);
     evening+=vec3(1.,.87,.68)*smoothstep(.9996,.99972,sun);
     vec2 p=floor(uv*vec2(1620.,810.));
     float v=fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);
     float r=length(fract(uv*vec2(1620.,810.))-.5);
     evening+=vec3(smoothstep(.998,1.,v)*(1.-smoothstep(.03,.38,r))*smoothstep(.26,.65,y));
     c=evening*(.87+c*.23);
    }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
}
function limestone(){
 if(cache.lion)return cache.lion
 const m=new T.MeshStandardMaterial({color:0xfff4de,map:texture('limestone.jpg'),vertexColors:true,bumpMap:texture('limestone.jpg'),bumpScale:.18,roughness:.92,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   if(p.y>0.0){
     #include <normal_fragment_maps>
   }
  `)
  shader.uniforms.strata={value:texture('blocks.webp')}
  shader.vertexShader='varying vec3 localRock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localRock=position;')
  shader.fragmentShader='varying vec3 localRock; uniform sampler2D strata;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 p=localRock;
   vec2 uv=vec2(p.x*.68+p.z*.81,p.y+.036*sin(p.x*2.)+.028*sin(p.z*2.));
   vec3 large=texture2D(map,uv*.165).rgb;
   vec3 small=texture2D(map,uv*.66).rgb;
   vec3 beds=texture2D(strata,uv*vec2(.11,.22)).rgb;
   float face=smoothstep(9.,14.,p.y);
   vec3 detail=(large+small*.64)*.61;
   detail*=mix(.34+beds*vec3(3.,3.5,4.),vec3(1.06),face);
   float variation=clamp((large.r-.45)*1.2,-.35,.43);
   detail*=1.+variation*(1.34-.58*face);
   diffuseColor.rgb*=detail;`)
 }
 return cache.lion=m
}
const viewpoints=[
 ['Face',12,19,.632,.102],
 ['Front',0,40,0,.21],
 ['Paws',0,14,0,.79],
 ['Side',50,1,1.36,.065],
 ['Tail',24,-64,2.42,.1],
 ['Temple',7,29,-2.73,.05]
]
let viewIndex=0
export function sphinxView(i){
 if(mode!=='sphinx')return
 viewIndex=i
 const [,x,z,turn,tilt]=viewpoints[i]
 rig.position.set(x,i===0?11.8:0,z);yaw=turn;pitch=tilt;rig.rotation.y=inVR()?yaw:0
 drag=null;walk=0;keys.clear();lens();dirty=true
}
export function twilight(on){if(mode==='sphinx')sunset(on)}
function plateau(){
 mode='sphinx';limits=[-51,51,-68,58]
 const sun=new T.DirectionalLight(0xffe4bc,4.88)
 sun.position.set(-62,44,39);sun.target.position.set(0,0,-9)
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-54,right:54,bottom:-44,top:44,near:1,far:162})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00018;sun.shadow.normalBias=.043
 const fill=new T.HemisphereLight(0xfff1df,0xffbe86,.66)
 const rim=new T.DirectionalLight(0xffd898,1.13)
 rim.position.set(14,11,-22);scene.add(sun,sun.target,fill,rim)
 const lamps=[]
 for(const side of [-1,1]){
  const l=new T.PointLight(0xff902f,0,18)
  l.position.set(side*5,3.4,11);lamps.push(l);scene.add(l)
 }
 sunset=on=>{
  skyTint.value=Number(on)
  sun.position.set(...(on?[-73,17,-4]:[-62,44,39]))
  sun.color.set(on?0xff9d5b:0xffe4bc);sun.intensity=on?3.65:4.88
  fill.color.set(on?0xbac3ff:0xfff1df);fill.groundColor.set(on?0xdb7548:0xffbe86)
  fill.intensity=on?.61:.66;rim.intensity=on?.62:1.13
  for(const l of lamps)l.intensity=on?127:0
  scene.fog.color.set(on?0x9e5b59:0xffdfb1)
  renderer.shadowMap.needsUpdate=true;dirty=true
 }
 scene.fog=new T.FogExp2(0xffdfb1,.0050)
 desertSky()
 const m=limestone()
 const monument=new T.Mesh(carve(),m);monument.castShadow=monument.receiveShadow=true;scene.add(monument)
 // The base of the quarry, with stores and an unfinished court on the eastern terrace.
 for(let j=0;j<12;j++){
   let x=(j-5.5)*3.9
   for(let n=0;n<3;n++){
     box('stone',x,.62+n*1.23,52,3.885,1.22,3.86)
   }
 }
 block(0,52,47,4)
 for(let s of [-1,1]){
   for(let j=0;j<6;j++){
     const x=s*(10+2.8*j),h=j<4?5.6:2.5
     box('granite',x,h/2,47,1.73,h,1.73)
     block(x,47,1.73,1.73)
     if(j<3)box('granite',x+s*1.4,6.12,47,2.81,1.04,1.76)
   }
   for(let j=0;j<5;j++){
     for(let k=0;k<2;k++)box('stone',s*(23.3+k*.9),.38+k*.76,22-j*3.8,3.68,.75,3.78)
   }
   block(s*23.7,14.4,4.6,19)
 }
 for(let i=0;i<8;i++){
   box('granite',-34,3,37-i*4,1.88,6,1.88)
   box('granite',-34,6.62,37-i*4,1.99,1.26,4.01)
 }
 block(-34,23,2,30)
 box('granite',-40,3.3,23,6,6.6,34);block(-40,23,6,34)
 // Shallow paved causeway and dusty threshold
 for(let j=0;j<13;j++)for(let i=0;i<13;i++){
   const x=i*3.23-19.34+(j%2)*1.62,z=28.35+j*1.7
   box('stone',x,-.09,z,3.21,.19+rand()*.029,1.68)
 }
 block(0,-21,15.8,53);block(0,-47,13,2);block(0,-38,19.4,16);block(0,-8,17.2,18)
 box('sand',0,-.21,-8,300,.4,300)
 box('rock',0,.22,3.18,12,.46,5.2);ao(0,0,-21,33,98);ao(0,0,1,21,25)
 for(const s of [-1,1]){
   block(s*5.89,14,5.85,25.4);ao(s*5.89,0,14,11,42)
   block(s*7,-27,4.2,17);
   if(s<0)for(let i=0;i<3;i++)palm(s*(14+i*3.2),-49+rand()*3)
   box('stone',s*5.87,.095,13.45,5.91,.21,26.65)
   ao(s*7,0,-30,12,38)
   for(let j=0;j<23;j++){
     const h=3.4+rand()*3.3
     box('rock',s*(58+rand()*1.5),h/2-.6,61-6*j,9,h,6.6)
   }
   for(let i=0;i<3;i++){palm(s*(30+i*4),34+rand()*4)}
   for(let i=0;i<5;i++){
     let h=1.8+rand()*2.7
     box('stone',s*28,h/2,56-4*i,2.7,h,2.77)
     block(s*28,56-4*i,2.7,2.77)
   }
 }
 for(let i=0;i<45;i++){
   const x=rand()*110-55
   box('rock',x,1.44,-75-rand()*6,12,4+rand()*4,12)
 }
 for(let [x,z,r] of [[-130,-144,103],[37,-177,89],[-220,-66,46]]){
   shape(new T.ConeGeometry(r,r*.94,4).rotateY(PI/4),'plaster',x,r*.47-2,z)
 }
 for(let j=0;j<145;j++){
   let x=rand()*92-46,z=rand()*108-60,r=.035+rand()**3*.34
   if(z>26&&z<52&&Math.abs(x)<21)continue;oval('stone',x,-.005,z,r*1.5,r*.57,r,rand()*PI)
 }
 // Groups are set outside the central walking line.
 gathering(scene,[
   [9.55,22.43,1.1,.99,'official',0],[1,30.55,.92,.97,'woman',1],[2,31,-2.4,1.01,'official',2],
   [10.86,22.84,-1.12,.93,'bearer',1],[12.64,22.31,-1.19,1,'porter',2],
   [-5.3,31.2,2.86,1.02,'porter',1],[-12,29.4,-1.11,.96,'bearer',2],
   [-17,20.8,1.2,1.03,'official',3],[-16,20.3,-.9,1,'porter',2],
   [-21,41,2.27,.97,'woman',0],[-20,40,-.89,.98,'bearer',3],
   [14,44,.25,.99,'official',2],[14.9,45,-2,1,'porter',1]
 ],ao,block,pick)
 for(const [x,z] of [[9.32,28.9],[-8,32],[17,40],[-16,44],[18,11],[-23,34]]){
   pot(x,.035,z,1.14,0);pot(x-.66,.035,z+.3,.69,3);pot(x+.72,.035,z+.42,.63,4)
   block(x,z,1.78,1)
 }
 // Long fronds at the edge of the approach
 palm(17.09,27.21)
 block(17.09,27.21,.48,.48)
 pick(0,3.3,49.5,49,6.6,6.9,'The unfinished temple','Builders used blocks from the Sphinx quarry to make a temple in front of the lion. They left it unfinished. We have no clear evidence that priests held regular ceremonies here in Menkaure’s time.')
 pick(-34,3,23,2,6,31,'Khafre’s Valley Temple','A causeway led uphill from the valley temple to Khafre’s pyramid complex. The builders’ settlement lay farther south.')
 pick(0,15,0,9.8,10.5,8.6,'The face of the Sphinx','The builders carved the face from the rock of the plateau. Look for the royal headcloth and cobra. We imagined the missing details, including the shape of the nose.')
 for(let s of [-1,1])pick(5.9*s,1.9,15,5.6,3.8,22,'Lion paws','Walk between the paws and look up. The head rises about 20 metres above the quarry floor.')
 pick(0,4,-21,16,8,52,'A stone lion','Head to tail, the Sphinx and its extended forelegs measure about 73 metres. The rock layers wear away at different rates.')
}

function gallery(){
 const a=Math.atan(.5),len=46.7,h=len*Math.sin(a),d=len*Math.cos(a)
 exitZone=({z})=>z < -d+1.1
 limits=[-.29,.29,-d+.6,-.6];floorY=z=>-z*.5
 box('stone',0,h/2-.16,-d/2,2.15,.32,len,0,a)
 for(let s of [-1,1]){
 box('rock',s*.8,h/2+.25,-d/2,.56,.59,len,0,a)
 for(let j=0;j<8;j++){
 let bottom=j===0?0:2.3+(j-1)*.9,th=j===0?2.3:.9
 box('rock',s*(1.33-j*.078),h/2+bottom+th/2,-d/2,.56,th*1.13,len,0,a)
 }
 }
 box('rock',0,h/2+8.74,-d/2,2,.36,len,0,a)
 box('rock',0,4,.12,3,10,.29);box('rock',0,h+4,-d,3,10,.25)
 for(let j=0;j<6;j++){let z=-4-j*7;lamp(.76*(j%2?1:-1),-z*.5+.55,z)}
 light(0,3,-2,14);light(0,8,-8,24);pitch=.43
}
function king(){
 limits=[-4.86,4.86,-2.26,2.26]
 for(let s of [-1,1]){
 box('granite',s*5.5,2.9,0,.5,5.8,5.3);box('granite',0,2.9,s*2.85,11,5.8,.5)
 }
 box('floor',0,-.12,0,11,.24,5.4);for(let j=0;j<9;j++)box('granite',j*1.17-4.68,6,0,1.16,.4,5.6)
 for(let a of [-1,1]){
 box('granite',-3.85+a*.42,.53,0,.14,1.06,2.28);box('granite',-3.85,.53,a*1.06,.8,1.06,.16)
 lamp(-3.25,0,a*1.84)
 }
 box('black',-3.85,.09,0,.86,.18,2.08);block(-3.85,0,1,2.28);ao(-3.85,0,0,2,3.7)
 light(-2.1,2.7,.4,16,6,0xffd7a0)
 pick(-3.85,.6,0,1.05,1.2,2.3,'Khufu’s coffer','A granite chest still stands at the west end of the chamber. No mummy of Khufu was found in it. Precious burial goods may once have been here, but no inventory survives. The royal objects on the side display are examples from the period.')
 // The museum display is deliberately separate from the original coffer.
 table(2.45,-2.03,3.55)
 treasures.vessel(1.16,.85,-2.13,.62,'honey',1)
 treasures.vessel(1.6,.85,-2.18,.382)
 treasures.vessel(1.52,.85,-1.84,.137,'bronze',2)
 treasures.ewer(3.52,.85,-2.19)
 treasures.vessel(3.91,.85,-2.12,.55,'glaze',1)
 treasures.cuffs(3.31,.85,-1.8)
 treasures.vessel(3.74,.85,-1.81,.135,'honey',3)
 box('blue',2.52,1.09,-2.05,1.14,.48,.6)
 box('gold',2.52,1.37,-2.05,1.2,.08,.64)
 for(const x of [2.03,2.52,3.01])box('gold',x,1.1,-1.74,.06,.48,.025)
 // Two panels of geometric inlay, rosettes and knob fasteners.
 for(const s of [-1,1]){
  const cx=2.52+.244*s
  box('lapis',cx,1.09,-1.744,.417,.386,.024)
  for(const h of [.923,1.257]){
   box('electrum',cx,h,-1.721,.427,.052,.018)
   for(let i=0;i<13;i++)box(['glaze','carnelian','oat'][i%3],cx+(i-6)*.032,h,-1.708,.026,.031,.009)
  }
  for(let i=0;i<14;i++){
   const a=i*PI/7
   oval(i%2?'glaze':'electrum',cx+.075*Math.cos(a),1.09+.075*Math.sin(a),-1.711,.043,.013,.012,0,a)
  }
  ring('electrum',cx,1.09,-1.707,.126,.006,true)
  oval('electrum',cx,1.09,-1.696,.043,.043,.02)
  oval('carnelian',cx,1.09,-1.679,.025,.025,.012)
  box('wood',2.52+s*.563,1.097,-2.05,.035,.491,.614)
 }
 for(let j=0;j<26;j++)box(j%2?'lapis':'carnelian',1.96+.045*j,1.37,-1.727,.038,.028,.011)
 for(let j=0;j<3;j++)box('electrum',2.03+j*.49,1.415,-2.05,.038,.018,.619)
 oval('electrum',2.52,1.247,-1.694,.034,.033,.029)
 pick(2.52,1.16,-2.05,1.2,.65,.65,'A possible burial gift','Gilded furniture and boxes were found in the nearby tomb of Queen Hetepheres I. This imagined chest shows what a royal burial could include. It was not found in Khufu’s chamber.')
 panelText('BURIAL GIFTS   /   RECONSTRUCTION',2.44,1.97,-2.54,2.66,.46)
 light(2.45,2.32,-1.18,8,4)
 panelText('MUMMY MODELS',-1.1,3.14,-2.53,1.85,.37)
 for(let i=0;i<2;i++){
 let x=-1.7+i*1.22,z=-2.04
 box('black',x,.13,z,.87,.26,.8);box('sky',x,.265,z,.82,.012,.75)
 oval('linen',x,1.89,z,.158,.2,.178)
 for(let j=0;j<28;j++){let r=.13+.13*Math.sin(j/28*2.35);oval('linen',x,.32+j*.051,z,r,.079,r*.82,0,Math.sin(j)*.065)}
 for(let j of [10,20,21])oval('gold',x,.32+j*.051,z,.26,.043,.215)
 block(x,z,.85,.78);pick(x,1.14,z,.65,2.04,.58,'Linen mummy model','This is a time-machine reconstruction of a wrapped burial. These two models were never found in this chamber.')
 }
 light(-1,2,-1.39,9,5,0x9bdcff);light(2,2,1,19)
 panelText('𓏏   𓈖   𓇳   𓋹',-1.1,2.59,-2.53,2.6,.59,true)
 pick(-1.1,2.59,-2.5,2.65,.6,.1,'Projected signs','The first sign is a loaf of bread. This is a projected sign chart. Khufu’s chamber walls were left plain.')
}
function palm(x,z,base=0,height=4.2+rand()*2.55){
 const h=base+height
 const trunk=new T.CylinderGeometry(.15,.24,height,12)
 const uv=trunk.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.25+uv.getX(i)*.5,uv.getY(i)*height*.45)
 shape(trunk,'bark',x,base+height/2,z)
 for(let j=0;j<6;j++)rod('bark',x,h-.065*j,z,.145,.085,.24-j*.002)
 // Curved midribs and opposite leaflets
 for(let i=0;i<17;i++){
 let a=i*2.4,r=2.6+rand()*1.2,q=i%5*.85+1.2
 const P=(t,u=0,v=0)=>new T.Vector3(x+Math.sin(a)*r*t+Math.cos(a)*u,h+q*t-3.3*t*t+v,z+Math.cos(a)*r*t-Math.sin(a)*u)
 const color=i%3?'kelp':'leaf'
 let pts=Array.from({length:10},(_,j)=>P(j/9))
 shape(new T.TubeGeometry(new T.CatmullRomCurve3(pts),8,.024,3),color,0,0,0)
 const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[]
 for(let j=0;j<27;j++)for(let side of [-1,1]){
 const t=j/27,b=side*(.05+Math.sin((.16+.84*t)*PI)*(.38+rand()*.2)),k=pos.length/3
 for(let point of [P(t),P(t+.05),P(t+.135,b,-Math.abs(b)*.58),P(t+.125,b,-Math.abs(b)*.59)])pos.push(...point.toArray())
 idx.push(k,k+1,k+2,k,k+2,k+3);uv.push(0,0,0,1,1,1,1,0)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 mat(color).side=T.DoubleSide;shape(geo,color,0,0,0)
 }
}
function painting(k,x,y,z,w,h,reps=1,turn=0,tilt=0){
 const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*reps)
 shape(g,k,x,y,z,tilt,turn)
}
function colonnade(){
 // The audience hall opens on a sunlit court. Raised roof, painted architraves,
 // limestone footings, fluted timber supports and a narrow clerestory.
 for(let s of [-1,1]){
  painting('marsh',s*11.67,2.21,-15,29.8,2.21,7,-s*PI/2)
  box('electrum',s*11.65,3.34,-15,.09,.063,29.8)
  painting('bloom',s*11.66,3.642,-15,29.8,.479,13,-s*PI/2)
  painting('marsh',s*8.1,2.21,-29.68,6.5,2.21,2)
  for(let j=0;j<7;j++){
   const x=s*8.5,z=-2.5-j*4.24
   box('stone',x,.17,z,.86,.34,.86);rod('blue',x,2.18,z,.31,3.75,.26)
   rod('red',x,3.82,z,.27,.66,.52)
   for(const y of [.43,.68,3.45,4.12])rod('electrum',x,y,z,y>4?.54:.34,.084)
   block(x,z,.84,.84);ao(x,0,z,2.7,2.7)
   box('wood',s*10,4.24,z,4.4,.24,.32)
   if(j%2===1)chest(s*10.55,z)
   else for(let k=0;k<3;k++)pot(s*10.8,0,z+1-k,.72+rand()*.85,k)
  }
  box('wood',s*8.5,4.32,-15,.64,.27,30)
  box('cedar',s*10.12,4.51,-15,4,.15,30)
  painting('bloom',s*8.16,4.29,-15,30,.36,12,-s*PI/2)
  for(let z of [-9,-13.3,-17.25,-21.3,-25.5]){
   const x=s*(z< -17.3?3:4.86)
   box('stone',x,.15,z,.76,.3,.76);rod('plaster',x,.362,z,.364,.185,.33)
   rod('blue',x,2.095,z,.282,3.41,.237)
   for(let j=0;j<12;j++){
    const a=j*PI/6
    rod('blue',x+Math.sin(a)*.231,2.012,z+Math.cos(a)*.231,.058,3.13,.036)
   }
   rod('red',x,3.805,z,.265,.59,.453)
   for(let [y,r] of [[.49,.32],[.57,.301],[.96,.302],[3.275,.276],[3.39,.28],[3.5,.283],[3.88,.413],[4.052,.477]]){
    rod('gold',x,y,z,r,.053)
   }
   box('wood',x,4.18,z,.98,.187,.97)
   block(x,z,.73,.73);ao(x,0,z,2.64,2.64)
  }
  box('wood',s*4.86,4.35,-11.6,.62,.26,12)
  box('wood',s*3,4.35,-23.72,.63,.26,12.8)
  for(let j=0;j<5;j++)box('cedar',s*4.887,4.55,-7.52-j*2.21,2.6,.19,.27)
  box('wood',s*4.89,3.87,-23.58,.43,.22,12.33)
  box('wood',s*4.89,4.96,-23.58,.53,.17,12.33)
  for(const z of [-17.51,-21.3,-25.5,-29.45]){
   box('wood',s*4.21,3.88,z,2.17,.27,.24)
   if(z< -28)box('wood',s*4.89,2,z,.39,4,.39)
  }
  for(let j=0;j<8;j++){
   const z=-18.38-j*1.5
   box('plaster',s*4.89,4.46,z,.39,1.065,.834)
  }
  for(let j=0;j<3;j++)pot(3.9*s,0,-20-j*2.05,.86,j)
 }
 for(let j=0;j<6;j++){
  box('wood',0,4.6,-17.57-j*2.23,10.66,.281,.24)
 }
 for(let j=0;j<45;j++)box('cedar',0,4.85,-17.37-j*.29,10.5,.15,.248)
 box('wood',0,4.57,-17.26,11.6,.96,.64)
 painting('bloom',0,4.56,-16.933,11.52,.794,4)
 for(let y of [4.123,5.012])box('gold',0,y,-16.925,11.65,.071,.061)
 for(let j=0;j<4;j++)painting('stars',0,4.755,-18.55-j*3,10.5,2.9,1,0,PI/2)
 // Throne recess and painted rear wall
 painting('marsh',0,2.16,-29.68,9.46,2.39,2)
 painting('bloom',0,3.638,-29.651,9.46,.61,4)
 box('wood',0,2.265,-29.38,3.33,4.24,.22)

 for(let i=0;i<4;i++)painting('stars',0,.716+1.023*i,-29.249,3.12,1.024,2)
 for(let s of [-1,1]){
  box('gold',1.52*s,2.153,-29.184,.081,3.8,.1)
  box('red',1.67*s,2.174,-29.152,.187,3.9,.16)
  box('gold',1.782*s,2.174,-29.135,.056,3.9,.19)
  for(let i=0;i<5;i++)box(i%2?'blue':'gold',.776*s,3.19-.088*i,-29.17,1.19-i*.139,.08,.091,0,0,.159*s)
 }
 oval('gold',0,3.066,-29.1,.348,.348,.094)
 oval('red',0,3.066,-29.03,.289,.289,.077)
 painting('bloom',0,3.919,-29.016,3.65,.55,2)
 painting('bloom',0,1.651,-28.462,.674,.159)
 painting('bloom',0,.68,-27.824,.714,.099)
 pick(11.61,2.21,-12,.2,2.3,11.2,'A marsh on the wall','Spot the long-legged bird. Artists painted birds and plants from the Nile marshes in Old Kingdom tombs. We borrowed that idea for this imagined palace.')
 pick(-11.61,2.21,-12,.2,2.3,11.2,'Blue water lilies','Egyptian artists turned the petals of water lilies into patterns. Find this flower again on the beam above the king’s hall.')
}

function throne(){
 const z=-28.2
 box('wood',0,.68,z,.735,.115,.749)
 box('red',0,.755,z,.692,.059,.688)
 box('wood',0,1.17,z-.34,.76,1.18,.084)
 box('blue',0,1.23,z-.293,.68,.96,.02)
 box('gold',0,1.753,z-.34,.82,.065,.109)
 for(let i=0;i<13;i++)box(i%2?'blue':'red',(i-6)*.059,1.753,z-.284,.044,.027,.006)
 for(const s of [-1,1]){
  for(const dz of [-.33,.33]){
   const x=s*.33
   rod('wood',x,.55,z+dz,.039,.65,.05)
   rod('gold',x,.256,z+dz,.049,.09)
   for(let j of [.32,.58,.67,.89])rod('gold',x,j,z+dz,.052,.026)
   oval('gold',x,.972,z+dz,.054,.046,.061)
  }
  box('gold',s*.354,1.25,z-.277,.031,.974,.035)
  box('wood',s*.313,.935,z,.099,.081,.775)
  box('gold',s*.313,.927,z+.004,.104,.018,.778)
  for(let j=0;j<12;j++)box(j%2?'gold':'blue',s*.294,.793+j*.076,z-.278,.066,.065,.023)
 }
 box('cedar',0,.209,z+.44,.61,.023,.32)
 ao(0,.204,z,1.6,1.5);ao(0,.224,z+.44,.7,.4)
 kingMotion=sovereign(scene,texture)
 light(-1.12,2.07,-27.43,4.1,3.7,0xffedcf)
 const meet=advance
 pick(0,1.493,-28.12,.43,.226,.39,'The royal headcloth','The striped cloth is called a nemes. A cobra rests above the king’s brow. Sculptors showed Menkaure wearing a nemes, but his living face and these colours are imagined.',meet)
 pick(0,1.173,-28.03,.46,.209,.088,'A collar of many colours','Look for rows of bright beads. Artisans used gold, blue-green faience and orange-red carnelian. How many colours can you count?',meet)
 pick(0,.818,-28.13,.72,.499,.72,'King Menkaure','Menkaure built the smallest of the three great pyramids at Giza. His statue with a royal woman helped us imagine this audience. Tap Portrait to explore the illustrated court.',meet)
 pick(0,.456,-28.18,.86,.5,.84,'The throne','Wooden chairs could have gold fittings and colourful inlays. This design is a reconstruction.',meet)
}
function court(audience=false){
 if(!audience)exitZone=({x,z})=>Math.abs(x)<2.3&&z<-25.25
 sunny();desertSky();limits=[-11.38,11.38,-29.2,29.9]
 box('sand',0,-.17,-14,110,.28,110);box('floor',0,-.12,-15,24,.24,30)
 const wall=(x,z,w,d)=>{
 box('red',x,.44,z,w,.88,d);box('black',x,.92,z,w,.075,d);box('plaster',x,2.49,z,w,3.03,d);block(x,z,w,d)
 }
 for(let s of [-1,1]){
 wall(s*12,-15,.6,30)
 for(const z of [-2.4,-6]){
  const x=s*4.86
  rod('blue',x,2.07,z,.32,4.14,.26)
  rod('red',x,3.85,z,.27,.61,.51)
  rod('gold',x,4.14,z,.54,.12);rod('gold',x,.41,z,.35,.092)
  block(x,z,.7,.7);ao(x,0,z,2.48,2.48)
 }
 box('wood',s*4.86,4.32,-2.82,.62,.27,5.68)
 table(s*3.84,-15.3);for(let j=0;j<4;j++)pot(s*3.84-.72+j*.46,.85,-15.3,.33+rand()*.33,j)
 for(let j=0;j<6;j++)pot(s*(4.05+rand()*.9),0,-7.3-j*1.19,.62+rand()*.58,j%4)

 chest(s*2,-26.8);lamp(s*1.48,.2,-27.1)
 }
 wall(0,-30,24,.6)
 box('wood',0,4.53,-2.87,10.6,.23,5.8)
 painting('stars',0,4.397,-2.87,10.6,5.8,3,0,PI/2)
 box('wood',0,4.31,-.1,10.6,.29,.28)
 colonnade()
 box('stone',0,.1,-28.2,4,.2,2.6);block(0,-28.2,4,2.6)
 throne()
 scribe(2.52,-12);chest(-3.3,-12);food(-2.3,0,-12,true)
 for(let j=0;j<3;j++)food(-2.55+j*.77,0,-19,j===1)
 box('red',0,.01,-22,2.3,.02,9)
 for(let s of [-1,1])for(let j=0;j<3;j++)box(j===1?'black':'cedar',s*(.92+.072*j),.026,-22,.06,.01,9)
 table(2.9,-8);for(let i=0;i<3;i++)pot(2.2+.69*i,.85,-8,.68,i+1)
 // Keep the garden batches separate so the frustum can reject them in the hall.
 bake()
 const garden=gardens(scene,{bake,texture,rand,box,rod,ring,oval,painting,block,palm,ao,pick})
 bake()
 const visitors=courtPeople(scene,texture,[
   [5.5,-6.8,-1.21,1,'woman',1],[-6.1,-16,.89,1,'captain',2],
   [-5.7,9.17,2.43,.99,'woman',0],[2.68,20,-2.91,1.03,'official',1],
   [2.81,-12.82,-.33,.98,'scribe',3],[-2.95,-13.2,.6,.97,'woman',1],
   [-2.11,-18.53,2.9,1.02,'captain',2],[2.2,-22,-1.13,1,'official',0],
   [-1.79,-24.67,1.14,.95,'woman',3]
 ],ao,block,pick)
 courtMotion=(t,pos)=>{garden(t,pos);visitors(t,pos);kingMotion(t)}
 // Light filters through the reed shade onto the jeweler's table.
 for(const x of [-4.68,-1.69]){
  box('wood',x,2.87,-7.71,.087,.14,3.22)
  rod('wood',x,1.42,-9.13,.058,2.84)
  block(x,-9.13,.12,.12)
 }
 for(let j=0;j<29;j++)box(j%4?'reed':'wood',-3.16,2.96,-6.22-j*.107,3.44,.029,.054,0,0,.003*Math.sin(j))
 table(-3.16,-8);treasures.courtTable(-3.16,-8)
 table(-3,-10,1.42);box('cedar',-3,.89,-10,.56,.08,.27);rod('wood',-3,1.037,-10,.07,.25)
 for(let a=-3;a<=3;a++)box('cedar',-3+a*.08,1.17+a*a*.012,-10,.088,.07,.22,0,0,.28*a)
 pick(-3,1.1,-10,.65,.5,.35,'Wooden headrest','A curved support cradled the head during sleep. Some headrests were beautifully carved.')
}
function riverGate(){
 // A real walk-through threshold, visible from the first row of stalls.
 const z=-22.7
 for(const sign of [-1,1]){
   const x=sign*2.82
   box('plaster',x,2.15,z,2.55,4.3,1.2)
   box('red',x,.5,z+.01,2.56,1,1.23)
   box('black',x,1.05,z,2.58,.08,1.26)
   block(x,z,2.55,1.2)
   for(let j=0;j<4;j++)box('plaster',x+(j-1.5)*.55,2.69,z+.62,.2,3.04,.21)
   box('wood',sign*1.54,1.84,z,.24,3.68,1.32)
   box('blue',sign*1.8,2.89,z+.77,.49,2.35,.06)
   for(let y of [1.78,1.9,3.94])box('gold',sign*1.8,y,z+.81,.5,.055,.015)
   pot(sign*2.14,0,z+1.25,1.18,1)
 }
 box('wood',0,3.92,z,3.13,.76,1.14)
 box('plaster',0,4.36,z,8.5,.28,1.52)
 box('gold',0,4.17,z+.69,8.23,.055,.06)
 painting('bloom',0,4.365,z+.768,8.44,.264,6)
 for(const s of [-1,1])painting('marsh',s*2.9,2.639,z+.753,1.64,2.78)
 for(let side of [-1,1])for(let j=0;j<4;j++)
   box('gold',side*.86,4.07-j*.09,z+.675,1.04-j*.12,.05,.07,0,0,.08*side)
 ring('gold',0,3.91,z+.69,.41,.05,true)
 oval('gold',0,3.91,z+.7,.33,.33,.085)
 // The shaded entrance to the landing
 box('plaster',0,2.6,-37,15,5.2,.5)
 box('red',0,.65,-36.7,15,1.3,.15)
 box('wood',0,4.1,-34,15,.33,5.8)
 for(const x of [-4.8,-1.6,1.6,4.8]){
   box('wood',x,2,-31.5,.45,4,.45)
   box('stone',x,.19,-31.5,.7,.38,.7)
   box('gold',x,3.5,-31.5,.48,.1,.48)
 }
 box('wood',0,1.55,-36.55,2.1,3.1,.25)
 pick(0,2,z+.69,3,4.5,.24,'River gate','',advance)
 exitZone=({x,z})=>Math.abs(x)<1.5&&z<-22.2
}
function canopy(s,i,z){
 // Tensioned linen over each stall with a woven hem and a little sag.
 const color=(i+(s===1?1:0))%2?'madder':'indigo'
 const sheet=(drop=false)=>{
  const g=new T.PlaneGeometry(1,1,36,38),p=g.attributes.position,uv=g.attributes.uv
  for(let j=0;j<p.count;j++){
   const u=uv.getX(j),v=uv.getY(j)
   const edge=Math.sin(v*PI),t=drop?0:u
   const drape=.26*edge+.034*Math.sin(v*42+.78*t)+.021*Math.sin(v*91)
   p.setXYZ(j,s*(1.22+2.96*t+.05*edge+(drop?.056*Math.sin(61*v)*u:0)),3.17+t*.67-drape-.16*Math.sin(t*PI)-(drop?u*(.272+.035*Math.cos(67*v)):0),z-1.92+3.84*v)
   uv.setXY(j,v*2,drop?.14*u:u*1.4)
  }
  g.computeVertexNormals()
  shape(g,color,0,0,0)
 }
 mat(color).side=T.DoubleSide
 sheet();sheet(true)
 for(const side of [-1,1]){
  box('wood',s*2.75,3.454,z+1.79*side,3.1,.085,.08,0,0,s*.218)
  for(let j=0;j<5;j++)ring('cedar',1.75*s,2.908+j*.037,z+side*1.78,.083,.018)
 }
 // Bolts of cloth hung on the shaded side of the stall
 if(i===0||i===2){
  for(let j=0;j<5;j++){
   const k=['linen','madder','linen','indigo','linen'][j],h=1.24+rand()*.64
   const g=new T.PlaneGeometry(.63,h,20,9)
   const p=g.attributes.position,uv=g.attributes.uv
   for(let q=0;q<p.count;q++){
    const t=uv.getX(q)
    p.setZ(q,.049*Math.sin(18*t)+.02*Math.sin(37*t)+.05*uv.getY(q))
   }
   g.computeVertexNormals();shape(g,k,s*3.61,2.965-h/2,z+1.06-j*.55,0,-s*PI/2)
  }
 }
}
function streetDetails(){
 // Rope and bundles of dates hanging over the tables
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   const z=-4-i*5.25
   const cord=new T.CatmullRomCurve3([-1.8,-.85,0,.85,1.8].map(t=>new T.Vector3(1.75*s,2.39+.128*t*t,z+t)))
   shape(new T.TubeGeometry(cord,24,.015,5),'cedar',0,0,0)
   for(let j=0;j<4;j++){
    const p=cord.getPoint(.13+.224*j)
    rod('cedar',p.x,p.y-.13,p.z,.009,.26)
    if((i+s+j)%3){
     for(let q=0;q<14;q++){
      const r=.079-q*.004
      shape(new T.SphereGeometry(1,7,5).scale(.039,.068,.042),q%3?'berry':'clay',p.x+r*Math.cos(q*2.4),p.y-.228-q*.014,p.z+r*Math.sin(q*2.4))
     }
    }else{
     oval('kelp',p.x,p.y-.31,p.z,.065,.146,.061,0,.23)
     oval('leaf',p.x,p.y-.29,p.z-.056,.079,.151,.05,0,-.16)
    }
   }
   pick(s*1.75,2.19,z,.36,.61,3.41,'Dates and herbs','Drying fruit made it easier to keep. Can you spot the dark dates in a basket on the street?')
   ao(s*2.37,.003,z,3.93,5.5)
   if(i===2)for(let j=0;j<4;j++)pot(s*(1.84+.391*j),.85,z-.3,.24+rand()*.21,(i+j)%4)
   if(i%2){
    for(let j of [0,3])oval('loaf',s*(1.85+.351*j),.932,z+.201,.163,.084,.13,j*.41)
   }
   for(const a of [-1,1]){
    rod('cedar',1.75*s,3.08,z+1.78*a,.077,.435)
    rod('wood',1.75*s,.124,z+1.78*a,.116,.234)
   }
  }
  for(let j=0;j<3;j++)palm(s*(4.2+j*1.66),-7-j*6.3)
  for(let j=0;j<130;j++){
   const r=.009+rand()**4*.052
   shape(new T.SphereGeometry(r,5,3).scale(1.55,.61,1),j%3?'stone':'clay',s*(.2+rand()*1.72),-.004,-2-20*rand(),0,j)
  }
 }
 // A screen above the start frames the sunlit street. Slits admit strips of daylight.
 for(let j=0;j<28;j++)box(j%3?'cedar':'wood',0,3.732-.065*Math.sin(j*.135),-1.38-.086*j,8.4,.046,.067,0,0,.012)
 for(let j of [-1.4,-3.65])box('wood',0,3.636,j,8.35,.118,.127)
}

function market(){
 sunny();desertSky()
 light(-1.6,2.38,-2.85,3.1,3.1,0xffe7bb)
 gathering(scene,[
  [-2.35,-4.76,.65,.98,'woman',2],[2.38,-4.78,-.4,1.01,'official',0],
  [-2.36,-10.08,.7,.97,'woman',1],[2.43,-10.05,-.48,1,'woman',3],
  [-2.33,-15.22,.36,1.02,'official',1],[2.39,-15.25,-.42,.95,'woman',2],
  [-1.16,-7.82,1.36,1.01,'porter',2],[1.36,-9.26,-1.74,.96,'woman',3],
  [-1.42,-11.27,2.74,.98,'woman',0],[-1.17,-12.4,-.09,1,'official',1],
  [1.18,-14.93,-.56,.94,'bearer',1],[1.13,-18.03,-2.3,1.04,'porter',0],
  [-.92,-19.72,.8,1.01,'official',2]
 ],ao,block,pick)
 limits=[-3.55,3.55,-23,-1];riverGate()
 box('sand',0,-.16,-14,240,.32,240)
 shape(new T.ConeGeometry(40,40,4).rotateY(PI/4),'stone',-2,19,-88)
 for(let s of [-1,1]){
 for(let i=0;i<7;i++){
 let z=-i*5,h=3+rand()*3
 box('plaster',6*s,h/2,z,4,h,4.95)
 box('red',3.99*s,.28,z,.1,.55,5)
 box('wood',3.94*s,1,z, .15,2,1.07)
 for(let j=0;j<5;j++)box('wood',3.9*s,h-.46,z-2+j,.58,.17,.17)
 }
 for(let i=0;i<4;i++){
 let z=-4-i*5.25
 for(let a of [-1,1]){
 rod('wood',1.75*s,1.52,z+a*1.78,.074,3.04);block(1.75*s,z+a*1.78,.14,.14)
 }
 canopy(s,i,z)
 table(2.4*s,z,1.7)
 if(i===0&&s===1)for(let j=0;j<5;j++)box(j%2?'linen':'stone',2.5,.9+j*.1,z,.83,.096,.54,j*.08)
 else if(!i){
  treasures.vessel(-2.94,.85,z-.145,.54,'honey',1)
  treasures.vessel(-2.46,.85,z-.169,.519,'glaze',1)
  treasures.ewer(-1.981,.85,z-.182)
  treasures.vessel(-1.917,.85,z+.16,.149,'bronze',2)
  treasures.vessel(-2.32,.85,z+.16,.244)
  treasures.vessel(-2.643,.85,z+.16,.213,'lapis',1)
  for(let n=0;n<3;n++)treasures.vessel(-3.112+.145*n,.85,z+.186,.107,'honey',3)
 }
 else if(i%2)food(2.42*s,.85,z,s===1)
 else for(let j=0;j<3;j++)pot(2.4*s-.56+j*.55,.85,z+.083,.4+rand()*.36,j)
 pot(s*2.6,0,z+1,.79,i)
 if(i===2)chest(s*2.58,z-1.05)
 }
 palm(3*s,-25);palm(7*s,-28)
 }
 streetDetails()
 pick(2.5,1.13,-4,1,.54,.67,'Folded linen','Linen came in different grades. Fine cloth could be given as a reward for work.')
 food(-1.09,0,-5.13,true);food(1.14,0,-4.85,false)
 pot(-1.28,0,-5.8,1.09,1);pot(1.38,0,-5.52,.94,3)
 food(1.8,0,-7.2,true);food(-1.75,0,-6.5,false)
}
function panelText(text,x,y,z,w,h,sign=false){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=224;let ctx=cv.getContext('2d')
 ctx.fillStyle='#14222a';ctx.fillRect(0,0,1024,224);ctx.strokeStyle='#d9ac56';ctx.lineWidth=6;ctx.strokeRect(8,8,1008,208)
 ctx.fillStyle='#ffdb94';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=sign?'125px Glyph':'600 60px Sans';ctx.fillText(text,512,112,949)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));obj.position.set(x,y,z);scene.add(obj);return obj
}
function station(end){
 limits=[-2.6,2.6,-5.6,-.42]
 for(let s of [-1,1]){
 box('wood',3*s,1.95,-3,.3,4,7);box('black',0,1.95,-3+s*3.2,6,4,.3)
 for(let j=0;j<7;j++)box('gold',s*2.68,1.98,-j,.07,4,.06)
 for(let j=0;j<3;j++){
 box('cedar',2.55*s,.68+j*.9,-4,.63,.08,3.6)
 for(let i=0;i<5;i++)pot(2.53*s,.72+j*.9,-2.64-i*.67,.37+rand()*.4,(j+i)%6)
 }
 block(s*2.6,-4,.75,3.6);light(s*2,2.8,-3.3,9)
 }
 box('floor',0,-.1,-3,6,.2,7);box('wood',0,4,-3,6,.2,7)
 ring('gold',0,2,-5.81,1.77,.11,true);ring('sky',0,2,-5.8,1.62,.021,true)
 const disk=new T.CircleGeometry(1.6,96),uv=disk.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,.40+.56*uv.getX(i))
 portal=new T.Mesh(disk,new T.MeshBasicMaterial({map:texture('market.webp')}));portal.position.set(0,2,-5.83);scene.add(portal)
 table(0,-3.13,3.2);chest(1.52,-4.7)
 for(let i=0;i<3;i++)ring(i===1?'blue':'gold',0,1.17,-3.06,.27+i*.057,.047,true)
 oval('fire',0,1.17,-3.06,.22,.22,.09)
 for(let j=0;j<12;j++){let a=j*PI/6;oval('sky',Math.sin(a)*.39,1.17+Math.cos(a)*.39,-3,.023,.023,.023)}
 light(0,1.48,-2.45,5,4);light(0,2.46,-5,12,5,0x66deff)
 if(end){food(.98,.85,-3.17,false);oval('cedar',.68,.965,-2.85,.22,.1,.18)}else pot(1,.85,-3.18,.68,2)
 pot(-1.21,.85,-3.18,.71,5);pot(-.82,.85,-3,.39)
 if(end&&found.size===3){
  const map=new T.CanvasTexture(medallion());map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const medal=new T.Mesh(new T.CircleGeometry(.363,80),new T.MeshBasicMaterial({map}))
  medal.position.set(0,1.225,-2.908);scene.add(medal)
  pick(0,1.23,-2.9,.84,.85,.112,'Sophie’s Nile medal','You found the crocodile, the grain boat and the river plants. Your time machine made this medal to remember all three.')
 }else if(!end)pick(0,1.25,-3,1,1,.3,'Sun dial','',advance)
 panelText(end?'MAKER STATION':'GIZA   /   2500 BCE',0,.67,-2.68,1.15,.25)
}
// Grounded shortcuts for touch explorers. Positive yaw looks left.
let river=null,riverTime=0,paused=false,lastDraw=-Infinity,manualLook=false
export function sailCommand(command){
 if(stop!==12||!river)return
 if(command==='crocodile'){riverTime=11.55;paused=true;manualLook=false;yaw=0;pitch=-.115}
 if(command==='dock')riverTime=duration
 if(command==='forward'||command==='dock'){manualLook=false;yaw=0;pitch=-.115}
 if(command==='go'||command==='dock')paused=false
 if(command==='pause')paused=true
 dirty=true
}
export function rideControls(label,destination,message){
 xrMenu?.sailing(label,destination)
 if(message)xrMenu?.message(message)
}
export function pauseRiver(value){paused=value;dirty=true}
const angles={
 7:[[0,2.42,0,-.116],[0,2.42,0,-.254],[0,2.42,0,-.159],[.01,3.932,-.525,-.337]],
 8:[[0,-2.16,0,.065],[.21,-3.72,-.675,-.695],[-1.63,-2.88,.62,-.458],[0,-15.78,0,.204]],
 6:[[0,-8.36,0,.035],[-3.16,-6.72,0,-.57],[1.72,-10.49,-.49,-.385],[0,-3.98,PI,-.037],[0,12.19,PI-.72,-.14]],
 5:[[0,-26.05,0,-.184],[.14,-26.82,.119,-.224],[1.14,-26.84,.749,-.225]],
 3:[[1.92,.15,1.54,-.06],[2.36,1.52,-.046,-.144],[-1.06,1.02,0,.033]]
}
let stop=0
export function lookAtStop(n,i){
 if(n!==stop)return
 const [x,z,a,b]=angles[n][i]
 viewIndex=i;yaw=a;pitch=b;rig.position.set(x,floorY(z),z);rig.rotation.y=inVR()?a:0
 walk=0;keys.clear();drag=null;lens();dirty=true
}
function lens(){
 const portrait=cam.aspect<.85
 cam.fov=mode==='sphinx'?(viewIndex===0?(portrait?41:30):viewIndex===-1?(portrait?45:39):viewIndex===1?(portrait?63:52):viewIndex===3?(portrait?83:65):portrait?79:66):(portrait?79:66)
 if(stop===5)cam.fov=(viewIndex===1?32:viewIndex===2?51:54)*(portrait?1:.74)
 if(stop===7)cam.fov=portrait?[72,64,83,72][viewIndex]:[57,46,72,62][viewIndex]
 if(stop===12)cam.fov=portrait?85:67
 if(stop===8)cam.fov=viewIndex===0?(portrait?78:65):viewIndex===2?(portrait?87:48):65
 if(stop===6)cam.fov=viewIndex===0?(portrait?76:62):viewIndex===1?(portrait?87:45):viewIndex===3&&portrait?91:69
 if(stop===3&&viewIndex)cam.fov=portrait?84:68
 cam.updateProjectionMatrix()
}
function resize(){
 cam.aspect=innerWidth/innerHeight;lens()
 renderer.setSize(innerWidth,innerHeight);dirty=true
}
function choose(){
 if(document.body.classList.contains('changing'))return
 if(inVR()&&xrMenu?.select(ray))return
 const hit=ray.intersectObjects(items,false)[0]
 if(hit){
  const {fn,title,desc}=hit.object.userData
  if(fn&&!(fn===advance&&stop===5))fn()
  else if(inVR()){
   if(stop===7)collect(title)
   xrMenu?.message(stop===7?title+'   '+found.size+' / 3':title)
  }else inspect(title,desc,'Artifact guide')
  return
 }
 // A missed pick should never skip a stop. Aim down for a single short step.
 if(inVR()&&mode!=='photo'&&ray.ray.direction.y<-.42){
  const d=ray.ray.direction
  const height=Math.max(0,ray.ray.origin.y-rig.position.y)
  const length=Math.min(height/-d.y,1.3/Math.max(.001,Math.hypot(d.x,d.z)))
  travel(d.x*length,d.z*length)
 }
}
function clearXR(){
 xrMenu?.dispose();xrMenu=null
}
function setupXR(n,options){
 const views={3:['Coffer','Gifts','Mummies'],4:viewpoints.map(v=>v[0]),
  5:['King','Collar','Side'],6:['Courtyard','Treasures','Scribe','Garden','Fountains'],8:['Street','Bread','Pottery','Gate']}
 const changeView=views[n]&&(()=>{
  const i=(viewIndex+1)%views[n].length
  if(n===4)sphinxView(i)
  else lookAtStop(n,i)
  xrMenu.message(views[n][i])
 })
 xrMenu=createNavigation(rig,{...options,next:advance,changeView:n===12?options.ride.toggle:changeView})
}
function init(){
 renderer=new T.WebGLRenderer({antialias:true,alpha:false})
 renderer.xr.enabled=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.55))
 const canvas=renderer.domElement;document.getElementById('stage').append(canvas)
 cam=new T.PerspectiveCamera(65,1,.025,400);rig=new T.Group();rig.add(cam)
 resize();window.addEventListener('resize',resize)
 let tap=null
 canvas.onpointerdown=e=>{tap=null;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 canvas.onpointermove=e=>{
 if(!drag)return
 if(stop===12&&!manualLook&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>6){
  drag[2]+=river.follow();drag[3]+=river.dip()
  manualLook=true
 }
 yaw=drag[2]-(e.clientX-drag[0])*.005;pitch=T.MathUtils.clamp(drag[3]-(e.clientY-drag[1])*.005,-1.35,1.35);dirty=true
 }
 // A touch can synthesize a second click over a newly opened dialog.
 // Select on click, once all pointer events for this tap have finished.
 canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7){
   tap={x:2*e.clientX/innerWidth-1,y:1-e.clientY/innerHeight*2}
  }
  drag=null
 }
 canvas.onclick=()=>{
  if(!tap||inVR())return
  ray.setFromCamera(tap,cam);tap=null;choose()
 }
 canvas.onlostpointercapture=()=>drag=null
 window.addEventListener('keydown',e=>{if(!document.querySelector('dialog[open]'))keys.add(e.code)});window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{keys.clear();walk=0})
 for(let i=0;i<2;i++){
 controller=renderer.xr.getController(i);rig.add(controller);controllers.push(controller)
 const beam=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-3)]),new T.LineBasicMaterial({color:0xffd685}));controller.add(beam)
 controller.addEventListener('select',e=>{if(xrMenu){ray.setFromXRController(e.target);choose()}})
 controller.addEventListener('squeeze',()=>{if(xrMenu)advance()})
 }
 renderer.xr.addEventListener('sessionstart',()=>{rig.rotation.y=yaw});renderer.xr.addEventListener('sessionend',()=>{clearXR();rig.rotation.y=0;cam.position.set(0,1.58,0);resize()})
 renderer.setAnimationLoop(frame)
}
function travel(dx,dz){
 if(stop===12)return
 if(mode==='sphinx'&&viewIndex===0){sphinxView(2);return}
 if(stop===7&&(viewIndex===1||viewIndex===2))return
 if(stop===5&&viewIndex===1){viewIndex=0;lens()}
 let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1)),p=rig.position
 const valid=(x,z)=>x>=limits[0]&&x<=limits[1]&&z>=limits[2]&&z<=limits[3]&&!blocked.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
 for(let i=0;i<n;i++){if(valid(p.x+dx/n,p.z))p.x+=dx/n;if(valid(p.x,p.z+dz/n))p.z+=dz/n}
 p.y=floorY(p.z);dirty=true
 if(exitZone?.(p)){exitZone=null;walk=0;keys.clear();advance()}
}
function frame(t){
 const elapsed=Math.max(0,(t-then)/1000),dt=Math.min(.1,elapsed);then=t
 if(!scene||mode==='photo'&&!inVR())return
 if(courtMotion&&!document.hidden&&(dirty||inVR()||!still.matches&&t-lastDraw>=40&&!document.querySelector('dialog[open]'))){
  if(!still.matches)courtTime+=dt
  courtMotion(courtTime,rig.position);lastDraw=t;dirty=true
 }
 if(stop===12&&(dirty||!paused&&t-lastShadow>230)){
  renderer.shadowMap.needsUpdate=true;lastShadow=t
 }
 const moving=river&&!paused&&!document.hidden&&!document.querySelector('dialog[open]')
 if(moving)riverTime+=stop===12?Math.min(.65,elapsed):dt
 if(river&&(dirty||inVR()||moving&&t-lastDraw>=33)){
  river.step(riverTime);lastDraw=t
 }
 if(!inVR()&&!document.querySelector('dialog[open]')){
 const key=k=>Number(keys.has(k)),turn=key('ArrowLeft')-key('ArrowRight')
 if(turn){yaw+=turn*dt*1.8;dirty=true}
 let f=walk+key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown'),s=key('KeyD')-key('KeyA')
 if(f||s)travel((s*Math.cos(yaw)-f*Math.sin(yaw))*dt*2.6,(-s*Math.sin(yaw)-f*Math.cos(yaw))*dt*2.6)
 const track=river&&!manualLook?river.follow(viewIndex,rig):0
 cam.rotation.set(pitch+(river&&!manualLook&&river.dip?river.dip():0),yaw+track,0,'YXZ')
 }
 if(river&&(dirty||lastDraw===t||inVR())){
  river.reflect(renderer,cam,dirty,riverTime);dirty=true
 }
 if(inVR())xrMenu?.update(renderer.xr.getCamera(),performance.now(),controllers,hoverRay)
 if(dirty||inVR()){renderer.render(scene,cam);dirty=false}
}
export function move(d){walk=d}
export function inVR(){return !!renderer?.xr.isPresenting}
export function exitVR(){return renderer?.xr.getSession()?.end()}
export async function enterVR(){
 if(!await navigator.xr?.isSessionSupported('immersive-vr'))throw Error('No XR')
 if(!renderer)init()
 const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']})
 renderer.xr.setReferenceSpaceType('local-floor');await renderer.xr.setSession(session)
}
export async function show(n,img,next,note,options){
 clearXR()
 if(!renderer&&img)return
 if(!renderer)init()
 if(n===3)await document.fonts.load('125px Glyph')
 // The close encounter takes place inside the same hall. Keep its meshes and
 // shadow map when walking up to the king instead of rebuilding them.
 if(stop===6&&n===5&&!inVR()&&scene){
  stop=5;exitZone=null;lookAtStop(5,0);return
 }
 advance=next;inspect=note;stop=n;viewIndex=0
 sunset=null;courtMotion=null;kingMotion=null;lastDraw=-Infinity
 if(river){river.dispose();river=null}
 manualLook=false
 if(scene){scene.remove(rig);scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.shadow?.dispose();if(o.material&&!Object.values(cache).includes(o.material)){if(!Object.values(cache).includes(o.material.map))o.material.map?.dispose();o.material.dispose()}})}
 exitZone=null;scene=new T.Scene();scene.add(rig);seed=16;blocked=[];items=[];limits=[-1,1,-1,1];floorY=()=>0;portal=null;drag=null;walk=0;keys.clear()
 const lit=[3,5,6,8,12].includes(n)
 renderer.toneMapping=lit?T.ACESFilmicToneMapping:T.NoToneMapping
 renderer.toneMappingExposure=n===3?1.24:.91
 if(lit)reflections(scene)
 mode=img?'photo':'walk';yaw=0;pitch=-.09
 let [x,z]=({1:[0,-.66],2:[0,-1.55],3:[1.92,.15],6:[0,-4.22],8:[0,-1.8],10:[0,-.66]})[n]||[0,0]
 if(img){
 const picture=new T.Mesh(new T.PlaneGeometry(10,5.625),new T.MeshBasicMaterial({map:texture(img+'.webp')}))
 picture.position.set(0,1.65,-4.7);scene.add(picture)

 }else{
 scene.add(new T.HemisphereLight(0xffe4c4,0xe5a46e,n===2?.54:.4))
 if(n===1||n===10)station(n===10)
 if(n===2)gallery()
 if(n===3){king();yaw=1.54;pitch=-.06}
 if(n===4){plateau();x=15.8;z=34.5;yaw=.483;pitch=.209;viewIndex=-1}
 if(n===6||n===5)court(n===5)
 if(n===7){
  limits=[-4.6,4.6,2.24,8.1];floorY=()=>.21
  riverTime=0;lastDraw=-Infinity
  river=buildNile(scene,{texture,rand,box,shape,palm,block,pick,rod,pot,desertSky})
 }
 if(n===12){
  riverTime=options.ride.moored?duration:0;lastDraw=-Infinity
  paused=options.ride.waiting
  pitch=-.115
  river=buildVoyage(scene,{bake,texture,rand,box,shape,palm,rod,pot,oval,painting,ring,pick,desertSky},rig,options.ride)
 }
 if(n===8){market();pitch=.004}
 bake()
 }
 lens();rig.position.set(x,floorY(z),z);rig.rotation.y=inVR()?yaw:0
 if(angles[n])lookAtStop(n,0)
 if(!inVR())cam.position.set(0,1.58,0)
 else setupXR(n,options)
 renderer.shadowMap.needsUpdate=true;dirty=true
}
