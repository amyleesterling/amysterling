import * as T from './three.module.min.js'
import {seedRandom} from './masonry.js?v=14'
import {sunMap} from './surfaces.js?v=16'

// Surface coordinates, in metres. The joints continue past the column
// bases. Darker edges and buffed lanes follow foot traffic through the hall.
export function paving(scene,texture){
 const mat=new T.MeshStandardMaterial({
  map:sunMap(texture,'paving'),normalMap:sunMap(texture,'paving-n',false),
  roughnessMap:sunMap(texture,'paving-r',false),color:0xffeacd,
  normalScale:new T.Vector2(.51,.51),vertexColors:true,roughness:.833
 })
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 flagPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n flagPoint=position.xz;')
  shader.fragmentShader='varying vec2 flagPoint;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec2 floorAt=flagPoint;
   float run=abs(floorAt.x);
   float wear=1.-smoothstep(.37,1.42,min(abs(run-2.75),abs(run-10.34)));
   float occlude=1.-.326*smoothstep(20.4,24.,run);
   float clouds=texture2D(map,vMapUv*.234+.53).r;
   diffuseColor.rgb*=occlude*(.924+.252*clouds);
   roughnessFactor=clamp(roughnessFactor-.123*wear+.04*clouds,.316,.955);
  `)
 }
 mat.customProgramCacheKey=()=> 'court-flagstones'
 for(const [z,y,l,h] of [[-16.9,-.31,38.6,.62],[-47.24,.48,14.52,1.28]]){
  const geom=new T.BoxGeometry(48,h,l,24,1,17).translate(0,y,z)
  const {position:p,uv,normal:n}=geom.attributes,colors=[]
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   const u=Math.abs(n.getX(i))>.5?z:x,v=Math.abs(n.getY(i))>.5?-z:p.getY(i)
   uv.setXY(i,u/5.08+.014*Math.sin(v*.66),v/5.08+.016*Math.sin(u*.6))
   const k=.942+.051*Math.cos(x*.68+.42*z)+.044*Math.sin(x*.327-z*.71)
   colors.push(k,k,k)
  }
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const part=new T.Mesh(geom,mat)
  part.name='Burnished sandstone pavement'
  part.receiveShadow=true;scene.add(part)
 }
}

// The high roof has one aperture every 7.68 m. The integral below counts
// the lit metres of a sight line, clipped to the colonnade and its ceiling.
// It ends at the actual surface in each eye. No billboards or depth pass.
const beams=`
float aperture(float x){
 float count=floor(x/7.68);
 float v=x-count*7.68;
 return count*1.874+clamp(v,0.,1.874);
}
vec3 highWindows(vec3 rgb,vec3 eye,vec3 view){
 vec3 d=-view*mat3(viewMatrix);
 vec3 slant=vec3(.285,1.,.47);
 vec3 p=eye+slant*(13.91-eye.y);
 p.y=eye.y;
 vec3 w=d-slant*d.y;
 w.y=d.y;
 vec3 q=mix(vec3(-.00025),vec3(.00025),step(vec3(0.),w))+w;
 vec3 a=(vec3(-7.65,.01,-46.21)-p)/q,b=(vec3(7.65,13.75,-4.34)-p)/q;
 vec3 entry=min(a,b),exitPoint=max(a,b);
 float start=max(0.,max(entry.x,max(entry.y,entry.z)));
 float end=min(1.,min(exitPoint.x,min(exitPoint.y,exitPoint.z)));
 float span=max(end-start,0.);
 float sample0=-p.z-4.58;
 float t0=aperture(sample0-q.z*start),t1=aperture(sample0-q.z*end);
 float sun=min(span,abs((t0-t1)/q.z));
 float depth=length(d);
 float air=.00042*min(depth*span,25.)+.0036*min(depth*sun,8.);
 float attenuation=exp(-air);
 return rgb*attenuation+vec3(.72,.521,.338)*(1.-attenuation);
}
`
export function sunlight(scene){
 // Restore shared materials when leaving. A boat or a held replica may
 // later reuse the same GLB and should not inherit the palace windows.
 const touched=new Map()
 scene.traverse(o=>{
  const m=o.material
  if(!m?.isMeshStandardMaterial||m.transparent||touched.has(m))return
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey
  const saved=key.call(m)
  touched.set(m,{compile,key})
  m.customProgramCacheKey=()=>saved+' court air'
  m.onBeforeCompile=(shader,renderer)=>{
   compile.call(m,shader,renderer)
   shader.fragmentShader=shader.fragmentShader.replace('void main() {',beams+'\nvoid main() {')
    .replace('#include <opaque_fragment>','outgoingLight=highWindows(outgoingLight,cameraPosition,vViewPosition);\n#include <opaque_fragment>')
  }
  m.needsUpdate=true
 })
 // Small airborne flecks in the bright bands. Their motion follows the
 // ambient clock, which stops for reduced motion and when a sheet is open.
 const rand=seedRandom(18304),positions=[]
 for(let i=0;i<864;i++){
  const y=.28+rand()**1.64*10.9
  positions.push((rand()-.5)*14.94-.285*(13.91-y),y,-4.6-7.68*(i%6)-rand()*1.716-.47*(13.91-y))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const time={value:0}
 const mat=new T.ShaderMaterial({
  uniforms:{time},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`uniform float time; varying float strength;
   void main(){
    float phase=position.x*2.91+position.z*.81;
    vec3 drift=vec3(.197*sin(time*.24+phase),.183*cos(time*.36+phase),.095*sin(time*.54+phase));
    vec4 p=modelViewMatrix*vec4(position+drift,1.);
    strength=(.149+.109*sin(phase*6.+time*.906))*(1.-smoothstep(2.,15.,-p.z));
    gl_PointSize=clamp(4.8/max(.4,-p.z),1.14,3.6);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying float strength;
   void main(){
    float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(1.,.88,.66,strength*(1.-smoothstep(.12,.5,d)));
   }`
 })
 const dust=new T.Points(geo,mat)
 dust.name='Dust in the high windows'
 scene.add(dust)
 return {
  update(t,pos){time.value=t;dust.visible=pos.z<3.6},
  dispose(){
   for(const [m,original] of touched){
    m.onBeforeCompile=original.compile;m.customProgramCacheKey=original.key;m.needsUpdate=true
   }
   touched.clear()
  }
 }
}
