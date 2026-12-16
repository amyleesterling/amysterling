// Local CC0 scan derivatives. Full and pocket editions share metre scales.
import * as T from './three.module.min.js'
import {compact} from './models.js?v=14'
const {cos,sin,PI}=Math
export const sunMap=(texture,k,srgb=true)=>texture('estate/sun/'+k+(compact?'-s':'')+'.webp',srgb)

// A second albedo + normal set in the same tangent frame. Keep the extra
// textures on the material so the stop's texture cache can release them.
function paired(texture,key,a,b,color,head,fragment){
 const surface=new T.MeshStandardMaterial({
  map:sunMap(texture,a),normalMap:sunMap(texture,a+'-n',false),
  color,vertexColors:true,roughness:.92
 })
 surface.alternate=sunMap(texture,b);surface.alternateN=sunMap(texture,b+'-n',false)
 surface.customProgramCacheKey=()=>key
 surface.onBeforeCompile=shader=>{
  shader.uniforms.dry={value:surface.alternate}
  shader.uniforms.dryN={value:surface.alternateN}
  if(surface.tracks)shader.uniforms.tracks={value:surface.tracks}
  shader.vertexShader='varying vec3 sitePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sitePoint=position;')
  shader.fragmentShader='varying vec3 sitePoint; uniform sampler2D dry, dryN; '+head+'\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <map_fragment>',fragment)
   .replace('#include <normal_fragment_maps>',`
    vec3 texel=mix(texture2D(normalMap,vNormalMapUv).xyz,texture2D(dryN,otherUV).xyz,blend)*2.-1.;
    texel.xy*=normalScale;
    normal=normalize(tbn*texel);
   `)
 }
 return surface
}
export function road(scene,texture){
 // The footprint/traffic map is unique from the potter to the gate. Two
 // scans provide fine relief. The geometry bends UVs without changing the
 // floor height, so walking, ray selection and all pot bases stay aligned.
 const surface=paired(texture,'market-road','dust','grit',0xfbe5c6,'uniform sampler2D tracks;',`
  vec2 uv=clamp((sitePoint.xz+vec2(4.,25.))/vec2(8.,28.),vec2(.002),vec2(.998));
  vec3 lane=texture2D(tracks,vec2(uv.x,1.-uv.y)).rgb;
  vec2 otherUV=vMapUv*vec2(1.407,1.316);
  vec3 compacted=texture2D(map,vMapUv).rgb,gravel=texture2D(dry,otherUV).rgb;
  float blend=smoothstep(.02,.96,lane.r+.45*(gravel.g-compacted.g));
  float damp=smoothstep(.74,1.,lane.b);
  vec3 loam=mix(compacted,gravel,blend);
  diffuseColor.rgb*=loam*(lane.g*1.39)*mix(vec3(1.),vec3(.73,.61,.51),damp);
 `)
 surface.normalScale.setScalar(.64)
 surface.tracks=sunMap(texture,'lane',false)
 surface.tracks.wrapS=surface.tracks.wrapT=T.ClampToEdgeWrapping
 const sheet=new T.PlaneGeometry(8.24,28.5,27,85).rotateX(-PI/2).translate(0,0,-10.93)
 const {position:p,uv}=sheet.attributes,c=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  uv.setXY(i,x/2.49+.093*cos(.8*z+.46*x)+.036*sin(1.8*x+z),-z/2.49+.073*sin(z*.67-.26*x)+.05*cos(1.66*x+z*1.13))
  c.push(1,1,1)
 }
 sheet.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const mesh=new T.Mesh(sheet,surface)
 mesh.receiveShadow=true;mesh.name='Pressed earth and footprints';scene.add(mesh)
}
export function houseSkin(texture){
 const m=paired(texture,'market-adobe','lime','mud',0xffecd3,'',`
  vec3 lime=texture2D(map,vMapUv).rgb;
  vec2 otherUV=vMapUv*vec2(1.353,1.45)+.31;
  vec3 clay=texture2D(dry,otherUV).rgb;
  float y=sitePoint.y;
  float crease=.113*(lime.g-.42)+.15*(clay.g-.22);
  float peeled=1.-smoothstep(.11,.30,lime.g+crease);
  float blend=clamp(peeled+.88*(1.-smoothstep(.02,.57,y+crease*3.8)),0.,1.);
  float line=y+.022*sin(1.08*sitePoint.z)+crease*.15;
  float stripe=1.-smoothstep(.481,.536,line)+smoothstep(.574,.593,line)*(1.-smoothstep(.621,.631,line));
  float stain=(1.-smoothstep(.038,.91,y))*.37;
  vec3 base=mix(lime,clay,blend);
  base*=mix(vec3(1.),vec3(.68,.215,.125),stripe*(1.-blend*.64));
  diffuseColor.rgb*=base*(1.-stain);
 `)
 m.normalScale.setScalar(.55)
 return m
}

// Fine pores, oxidation in the recesses, a broken specular highlight on
// hammered copper. All lights still follow the vessel when it's lifted.
export function vesselSurface(m,k,texture){
 const stone=k==='honey',metal=['electrum','bronze','bright'].includes(k)
 if(stone){
  m.map=sunMap(texture,'calcite');m.color.set(0xfff5dc)
  m.roughness=.34;m.envMapIntensity=1.32
 }else if(!metal){
  m.roughness=.32
 }
 const noise=texture('clay_plaster_nor_gl.jpg',false)
 m.normalMap=noise;m.normalScale.setScalar(stone?.052:metal?.139:.12)
 m.customProgramCacheKey=()=>stone?'vessel-stone':metal?'vessel-foil':'vessel-glaze'
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec2 pits=texture2D(normalMap,vNormalMapUv*vec2(1.66,.74)).xy-.5;
   vec2 grain=texture2D(normalMap,vNormalMapUv*vec2(4.6,2.4)).xy-.5;
   float wear=clamp(length(pits)*3.8+length(grain)*1.64,0.,1.);
   roughnessFactor=clamp(roughnessFactor+wear*${metal?'.32':'.21'}-.065,.13,.83);
   diffuseColor.rgb*=1.-wear*${stone?'.18':metal?'.35':'.45'};
   ${metal?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.101,.164,.109),smoothstep(.57,.86,wear)*.58);':''}
  `)
 }
}

// Lathed clay and stone turn dark inside. Vertex occlusion remains in
// object space even when the visitor turns a piece upside down.
export function hollowShade(g){
 const {position:p,normal:n,color}=g.attributes
 if(!color||!n)return
 g.computeBoundingBox()
 const height=Math.max(.001,g.boundingBox.max.y-g.boundingBox.min.y)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=(p.getY(i)-g.boundingBox.min.y)/height
  const inward=-(n.getX(i)*x+n.getZ(i)*z)/(Math.hypot(x,z)+.00001)
  const inside=T.MathUtils.smoothstep(inward,.06,.57)
  const v=(1-.38*(1-T.MathUtils.smoothstep(y,.01,.16)))*(1-.86*inside*T.MathUtils.smoothstep(1-y,.01,.27))
  color.setXYZ(i,color.getX(i)*v,color.getY(i)*v,color.getZ(i)*v)
 }
}

// Small creases across the cloth, linen warp and two dyed borders.
// Keep the thread detail out of the distance to prevent moiré in XR.
export function tableLinen(m){
 m.normalScale.setScalar(.61)
 m.roughness=.96
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 uv=vMapUv;
   vec2 weave=uv*vec2(2.06,1.);
   vec3 flax=texture2D(map,weave).rgb;
   float x=uv.x+.0011*sin(uv.y*23.)+.0013*sin(uv.y*11.);
   float edge=min(x,1.-x);
   float hem=min(uv.y,1.-uv.y);
   float seams=min(abs(edge-.032),abs(edge-.047));
   float red=1.-smoothstep(.0016,.0034,seams);
   red+=.62*(1.-smoothstep(.002,.005,abs(hem-.018)));
   float line=1.-smoothstep(.003,.006,abs(edge-.016));
   float thread=sin(weave.x*1787.+flax.r*.74)*sin(weave.y*1700.+flax.g*.38);
   float folds=sin(weave.x*55.+sin(uv.y*11.)+flax.g*.77)+.71*cos(weave.y*74.+uv.x*7.);
   float mask=1.-smoothstep(.0008,.0032,max(fwidth(weave.x),fwidth(weave.y)));
   vec3 dye=mix(vec3(1.),vec3(.382,.069,.022),clamp(red,0.,1.));
   dye=mix(dye,vec3(.055,.16,.19),line);
   diffuseColor.rgb*=dye*(.85+.047*folds+.114*thread*mask)*(.234+flax*1.143);
  `)
 }
}
