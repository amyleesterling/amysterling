import * as T from './three.module.min.js'
import {masonry,patch,seedRandom} from './masonry.js?v=13'
import {orchard} from './orchard.js?v=13'
import {lilyGarden} from './lilies.js?v=13'
import {visitor} from './attendants.js?v=13'
import {personHit} from './roles.js?v=13'

const {sin,cos,abs,PI}=Math
const ease=T.MathUtils.smoothstep
// Windblown sand and dark soil run into one another at the waterline.
// Continuously bent UVs and two nonaligned detail scales break up tiling.
function ground(scene,texture,near){
 const g=patch(154,68,(u,v)=>{
  const w=(u-.5)*2,x=18*w+158*w**3,d=v*13+115*v**3
  const z=near?d-.48:-46.9-d
  const edge=near?1.21+.17*sin(x*1.74)+.38*sin(x*.31):1.79+sin(x*.551)+.66*sin(.073*x)
  const laid=near?ease(d,edge,2.82):ease(d,edge,6.83)
  const wave=.51*sin(x*.25+d*.23)+.297*cos(x*.674-d*.38)+.204*cos(.083*x+.66*d)
  const dune=near?.008+.261*ease(abs(x),9.32,49)+.197*ease(d,11,21):.249
  const y=(near?.175:.676)*laid-.381*(1-laid)**2+wave*dune*laid
  return [x,y,z,x*.389+.13*cos(.54*z)+.17*sin(x*.8),z*.389+.103*cos(.38*x+.18*d),(.52+.48*laid)*(.932+.107*wave)]
 })
 const mat=new T.MeshStandardMaterial({map:texture('sand_01_diff.jpg'),normalMap:texture('sand_01_nor_gl.jpg',false),
  color:0xffedd1,side:T.DoubleSide,vertexColors:true,roughness:.913})
 mat.normalScale.setScalar(.343)
 mat.field=texture('estate/meadow.webp')
 mat.earth=texture('estate/path.webp')
 mat.onBeforeCompile=shader=>{
  shader.uniforms.meadow={value:mat.field}
  shader.uniforms.earth={value:mat.earth}
  shader.vertexShader='varying vec3 bankPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n bankPoint=position;')
  shader.fragmentShader='varying vec3 bankPoint;uniform sampler2D meadow;uniform sampler2D earth;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=bankPoint.xz,uv=vMapUv;
   vec4 fine=texture2D(map,uv*1.31);
   vec4 pale=texture2D(map,mat2(.251,.32,-.32,.251)*uv);
   vec4 silt=texture2D(earth,mat2(.513,-.3,.3,.513)*uv);
   vec4 grass=texture2D(meadow,uv*.271+.14*pale.rg);
   float wet=1.-smoothstep(.01,.17,bankPoint.y);
   float patches=.77*sin(.47*p.x+p.y*.119)+.216*cos(p.y*1.7+p.x*.4)+.137*sin(p.x*4.17+p.y*2.731)+.82*pale.r;
   float byPath=smoothstep(.77,4.85,abs(p.x+sin(p.y*.59)))*smoothstep(.49,2.82,abs(p.y-5.28+sin(.69*p.x)));
   float green=smoothstep(.06,.73,patches+grass.g+.53*silt.r)*byPath;
   vec4 soil=mix(fine,pale,.45);
   soil=mix(soil,silt*1.21,clamp(.35+patches*.192+wet*.29,0.,.85));
   soil=mix(soil,grass*vec4(1.19,1.46,1.,1.),green);
   diffuseColor.rgb*=soil.rgb*(1.-.51*wet);
  `)
 }
 const mesh=new T.Mesh(g,mat)
 mesh.name=near?'Shore of sand and silt':'Fields across the river'
 mesh.receiveShadow=true;scene.add(mesh)
}

export function riverbank(scene,tools){
 const {texture,block,pick,ao}=tools,rnd=seedRandom(887)
 const front=orchard(scene,tools,276),beyond=orchard(scene,tools,291)
 const m=masonry(scene,texture,rnd)
 ground(scene,texture,true)
 ground(scene,texture,false)
 // Flat-roofed houses sit in groups, interrupted by strips of cultivated land.
 function house(x,y,z,width,h,s){
  const deep=4+rnd()*1.88,door=x+(.5-rnd())*width*.511
  const paint=rnd()<.2?'plaster':'wall'
  m.box(paint,x,h*.5+y,z,width,h,deep)
  m.box(paint,x,h+y+.099,z,width+.09,.264,deep+.11)
  const edge=z+s*deep*.5
  m.box('ebony',door,y+.976,edge,1.07,2.01,.15)
  m.box('teak',door,y+2.054,edge,1.418,.143,.241)
  if(rnd()<.43)m.box('carmine',x,y+.235,edge,width-.055,.44,.031)
  for(let i=-1;i<2;i++){
   const u=x+i*width*.328
   if(h>3.15||abs(u-door)>1.451){
    m.box('dark',u,h+y-.883,edge,.541,.667,.138)
    m.box('teak',u,h+y-.513,edge,.692,.094,.197)
   }
  }
  for(let i=0;i<5;i++)m.box('ebony',x+width*((i+.5)/5-.5),h+y-.178,edge,.131,.126,.529)
  if(rnd()<.457){
   for(const a of [-1,1])m.shaft('teak',door+a*1.256,y+1.121,edge+s*1.771,.068,2.26,.058,8)
   m.box(rnd()<.27?'wine':'textile',door,y+2.22,edge+s*.877,2.756,.066,1.876)
  }
  if(rnd()<.29){
   m.shaft('wall',x+width*.201,y+h+.243,z,1.081,.626,.971,13)
   m.oval('wall',x+width*.201,y+h+.558,z,.97,.271,.97,0,0,0,12)
  }
 }
 for(let j=-15;j<=15;j++){
  const x=6.34*j
  if(j%7!==3)house(x,.09,-62-rnd()*6,3.67+rnd()*2.58,2.4+rnd()*2.41,1)
  if(j%4!==0)house(x+1.823,.34,-75-rnd()*7,4.5+rnd()*2.36,3.24+rnd()*3.41,1)
  if(j%6!==1)house(x-.146,0,14.6+rnd()*4,4.59+rnd()*1.3,2.68+rnd()*2.76,-1)
  if(j%3!==1)beyond.palm(x,0,-56-rnd()*3.268,5.151+rnd()*3.311,.938,false)
  if(j%3===0)beyond.palm(x+2.31,.1,-57,3.832+rnd()*3.854,.761,false)
  if(abs(j)>1)beyond.palm(x,.07,8+rnd()*2.53,3.8+4.3*rnd(),.893,false)
 }
 // Date palms and low trees are kept back from the jetty and the flute player.
 for(const [x,z,h] of [[-7.51,3.14,7.45],[-3.812,6.928,7.336],[-10.769,7.39,5.55],[4.91,4.636,6.93],[9.152,2.91,7.921],[9.44,9.18,6.24],[1.92,9.84,6.128]]){
  front.palm(x,.169,z,h,.84)
 }
 for(const [x,z,h] of [[-9.34,10.22,5.73],[6.27,8.83,4.855],[-.664,12.471,6.7]])front.fig(m,x,.17,z,h)
 for(let i=0;i<129;i++){
  const x=1.81+rnd()**1.186*54,s=i%2?1:-1
  const y=.081,z=1.79+rnd()*.381
  const w=.21+rnd()*.529
  if(x<14){
   front.grass(x*s,y,z,w*.871,10)
   if(i%3===0)front.bush(x*s,y,z+.267,w,i%6===0)
  }else beyond.grass(x*s,0,z,w*1.15,7)
  beyond.grass(174*rnd()-87,.223,-51-rnd()*4,1.46,6)
  if(i%3===0)beyond.bush(140*rnd()-70,.43,-53-rnd()*3,1.25+rnd())
 }
 for(let i=0;i<53;i++){
  const x=(rnd()-.5)*24,z=7.1+rnd()*5
  const r=.321+rnd()*.836
  if(i%3===0)front.bush(x,.14,z,r,i%2===0)
  else front.grass(x,.16,z,r*.432,7)
 }
 // Pebbles, dried rushes, a reed mat and vessels mark a place to sit.
 for(let i=0;i<163;i++){
  const x=(i%2?1:-1)*(1.62+rnd()**2*9.31),z=1.62+rnd()*1.545
  const r=.021+.067*rnd()**2
  m.oval(i%4?'wall':'black',x,.168,z,r,r*.482,r*.687,PI*rnd(),.163,.31,6)
  if(i%8===0)m.bar('teak',[x,.179,z],[x+r*6,.186,z+.151*rnd()],.008,.006,5)
 }
 const mx=-4.62,mz=4.36
 m.box('textile',mx,.18,mz,2.495,.026,1.768)
 for(const side of [-1,1]){
  for(let j=0;j<4;j++)m.box(j%2?'wine':'teal',mx+side*(.873+j*.077),.196,mz,.044,.008,1.782)
  for(let j=0;j<37;j++)m.box('linenwhite',mx+side*1.284,.181,mz+.046*j-.832,.173,.019,.013)
 }
 const flutist=visitor(texture,'flutist',.273,1)
 flutist.position.set(mx,.201,mz);flutist.rotation.y=2.29
 scene.add(flutist);block(mx,mz,.63,.52)
 ao(mx,.202,mz,1.283,1.086)
 personHit(pick,flutist,mx,1.146,mz,.772,1.88,.761)
 const clays=[[-6.14,3.94],[-6.211,4.644],[3.286,3.911],[3.738,3.267],[4.016,4.24],[6.972,6.131]]
 for(const [i,[x,z]] of clays.entries()){
  const r=.222+.103*rnd()
  tools.pot(x,.165,z,.462+.46*rnd(),[3,0,4,0,1,2][i])
  ao(x,.169,z,r*3,r*3);block(x,z,r*2,r*2)
 }
 m.finish('Nile homes and shade')
 const nearby=front.finish(),distant=beyond.finish()
 const flowers=lilyGarden(scene,tools,0,[
  [-1.751,-1.14,1.321],[1.753,-1.295,1.56],[3.69,-.432,.932],[-5.11,-1.825,1.65],[5.021,-2.822,1.33]
 ])
 const remote=new T.Vector3(0,3,76)
 return {
  update(t,cast,pos){
   nearby(t,pos);distant(t,remote);flowers(t,pos)
   flutist.wave(cast);flutist.setDetail(flutist.position.distanceTo(pos)<9.6)
  },
  dispose(){nearby.dispose();distant.dispose()}
 }
}
