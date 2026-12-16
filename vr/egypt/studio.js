import * as T from './three.module.min.js'
import {HDRLoader} from './HDRLoader.js'
import {artisan} from './workshop.js?v=14'
import {studyModel} from './models.js?v=14'
import {sculptures} from './relics.js?v=14'

const views={
 senet:[-.44,.71],mehen:[.25,.91],hounds:[-.4,.82],register:[.33,1.14],palette:[.26,1],
 diadem:[.36,.47],scales:[.33,.35],loom:[-.44,.52],mould:[-.47,.73],
 bracelet:[.33,.57],basket:[.38,.5],anklet:[.34,.69],basin:[.47,.55],tray:[.46,.59],
 ear:[.32,.13],harp:[.37,.2],headrest:[.45,.19],bulla:[.58,.37]
}
export async function studio(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=.99
 const scene=new T.Scene(),lens=new T.PerspectiveCamera(28,1,.1,12)
 lens.position.z=4.6
 const [env,swatches]=await Promise.all([
   new HDRLoader().loadAsync('studio.hdr').catch(()=>null),
   new T.TextureLoader().loadAsync('estate/materials.webp')
 ])
 if(env){
  env.mapping=T.EquirectangularReflectionMapping
  scene.environment=env
  scene.environmentIntensity=.46
 }
 swatches.colorSpace=T.SRGBColorSpace;swatches.anisotropy=4
 const craft=artisan(()=>swatches)
 scene.add(new T.HemisphereLight(0xffefce,0xffc49d,.61))
 function sun(c,f,x,y,z){
  const l=new T.DirectionalLight(c,f)
  l.position.set(x,y,z)
  scene.add(l)
 }
 sun(0xffe4bf,3.06,-2.6,4.2,2.5)
 sun(0xd2e6ff,.95,3,1.27,2.2)
 sun(0xffdaa1,2.88,1.2,2,-3)
 const support=new T.Group()
 scene.add(support)
 let obj,turn,tilt,loupe,initial,aspect=1,revision=0
 function clear(){
  revision++
  support.clear()
  if(obj?.isMesh)obj.geometry.dispose()
  obj=null
 }
 // Fit the projected silhouette, including long, thin objects and flat boards.
 function frame(){
  if(!obj)return
  const p=new T.Vector3(),m=new T.Matrix4()
  let extent=.001
  lens.zoom=1
  support.rotation.set(initial[1],initial[0],0,'XYZ')
  support.updateMatrixWorld(true)
  obj.traverse(mesh=>{
   if(!mesh.isMesh)return
   m.copy(mesh.matrixWorld)
   const positions=mesh.geometry.attributes.position
   for(let i=0;i<positions.count;i++){
    p.fromBufferAttribute(positions,i).applyMatrix4(m)
    extent=Math.max(extent,Math.max(Math.abs(p.x)/aspect,Math.abs(p.y))/(4.6-p.z))
   }
  })
  initial[2]=Math.tan(14*Math.PI/180)*.834/extent
 }
 function draw(){
  if(!obj)return
  support.rotation.set(tilt,turn,0,'XYZ')
  lens.zoom=initial[2]*loupe
  lens.updateProjectionMatrix()
  renderer.render(scene,lens)
 }
 function resize(width,height,pixelRatio=1){
  if(!width||!height)return
  renderer.setPixelRatio(pixelRatio)
  renderer.setSize(width,height,false)
  aspect=lens.aspect=width/height
  frame();draw()
 }
 function reset(){
  if(!obj)return
  ;[turn,tilt]=initial
  loupe=1;draw()
 }
 function rotate(dx,dy=0,zoom=1){
  if(!obj)return
  turn+=dx;tilt+=dy
  loupe=T.MathUtils.clamp(loupe*zoom,.52,3.25)
  draw()
 }
 async function inspect(item){
  clear()
  const ticket=revision
  if(sculptures.has(item.id))await studyModel(item.id)
  if(ticket!==revision)return false
  obj=craft(item,true)
  if(!obj)throw Error('Missing object '+item.id)
  const r=1.65/Math.hypot(...obj.extent)
  obj.scale.setScalar(r)
  obj.position.y=-obj.extent[1]*.5*r
  support.add(obj)
  const flat=obj.extent[1]/Math.max(...obj.extent)<.34
  initial=[...(views[item.id]??(flat?[.42,.69]:[.47,.25]))]
  frame();reset()
  return true
 }
 return {inspect,draw,resize,rotate,reset,clear}
}
