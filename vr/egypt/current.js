// The floodplain. A small mirrored view captures the boats, shore and sky.
// World-space ripples distort this projection, with separate wakes for each hull.
import * as T from './three.module.min.js'
function ripples(){
 const w=256,field=new Float32Array(w*w),bytes=new Uint8Array(w*w*4)
 let seed=78
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let f=4;f<=128;f*=2){
  const values=Float32Array.from({length:f*f},random)
  const mix=(x,y,t)=>x+t*t*(3-2*t)*(y-x)
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){
   const x=i*f/w,y=j*f/w,u=Math.floor(x),v=Math.floor(y)
   const row=k=>mix(values[k*f+u],values[k*f+(u+1)%f],x-u)
   field[j*w+i]+=mix(row(v),row((v+1)%f),y-v)/Math.pow(f,.86)
  }
 }
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
  const k=j*w+i
  bytes[k*4]=T.MathUtils.clamp(128+4000*(field[j*w+(i+1)%w]-field[k]),0,255)
  bytes[k*4+1]=T.MathUtils.clamp(128+4000*(field[((j+1)%w)*w+i]-field[k]),0,255)
  bytes[k*4+2]=field[k]*380;bytes[k*4+3]=255
 }
 const m=new T.DataTexture(bytes,w,w)
 m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter
 m.generateMipmaps=true;m.needsUpdate=true
 return m
}
export function riverSurface(scene,fleet=null,level=0,gardens=level!==0){
 const mirror=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(gardens?576:400,gardens?384:400)
 const u={traffic:{value:Array.from({length:3},()=>new T.Vector4())},clock:{value:0},waves:{value:ripples()},image:{value:target.texture},vp:{value:new T.Matrix4()},
    animal:{value:new T.Vector4()},craft:{value:new T.Vector4()},reflecting:{value:0}}
 if(gardens){u.animal.value.set(999,999,1,0);u.craft.value.set(999,999,1,0)}
 const mesh=new T.Mesh(new T.PlaneGeometry(gardens?500:420,gardens?180:fleet?540:240).rotateX(-Math.PI/2),new T.ShaderMaterial({
 defines:fleet?{VOYAGE:1}:gardens?{POOLS:1}:{},uniforms:u,vertexShader:`
 varying vec3 p;
 void main(){
   p=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:`
 uniform float clock,reflecting;
 uniform vec4 animal,craft;
 uniform vec4 traffic[3];
 uniform mat4 vp;
 uniform sampler2D waves,image;
 varying vec3 p;
 // Coordinates relative to a bow, with the wake trailing along positive x.
 vec2 trail(vec4 frame){
   vec2 v=p.xz-frame.xy;
   return vec2(dot(v,frame.zw),dot(v,vec2(-frame.w,frame.z)));
 }
 float ridge(vec2 q,float w){
   float z=abs(q.y)-.285*q.x-w;
   return exp(-abs(z)*5.)*smoothstep(-.05,.3,q.x)*(1.-smoothstep(.4,5.,q.x));
 }
 void main(){
   vec3 eye=cameraPosition-p;
   float d=length(eye);eye/=d;
   vec2 q=trail(animal);
   vec2 b=trail(craft);
   float wake=ridge(q,.135)+.55*ridge(q-vec2(.5,0.),.22)+.38*ridge(b*.43,.15);
   float boatShade=1.;
   #ifdef VOYAGE
   for(int i=0;i<3;i++){
    vec2 s=trail(traffic[i]);
    wake+=.65*ridge(s*.4,.17);
    boatShade*=1.-.7*exp(-pow(abs(s.x-5.)*.26,2.)-s.y*s.y*.52);
   }
   #endif
   vec2 t=vec2(clock*.039,clock*.023);
   vec3 a=texture2D(waves,p.xz*vec2(.083,.173)+t).xyz;
   vec3 c=texture2D(waves,p.zx*vec2(.393,.155)+vec2(-t.y,t.x)).xyz;
   vec2 r=(a.xy-.5)+.59*(c.yx-.5);
   r+=.62*(texture2D(waves,p.xz*.8-t*.7).xy-.5);
   r+=vec2(.062,.082)*sin(p.z*7.+clock*1.36+a.z*9.);
   r.y+=wake*sign(q.y)*.53;
   #ifdef POOLS
   // Circular waves spread out from the four falling rings of droplets.
   float row=step(39.,p.z);
   vec2 delta=vec2(abs(p.x),p.z)-mix(vec2(10.5,26.),vec2(15.8,53.),row);
   float ring=length(delta)-mix(3.7,4.8,row);
   float spray=exp(-abs(ring)*1.56);
   r*=.58;
   r+=delta/max(.1,length(delta))*sin(14.*abs(ring)-6.*clock)*(.36*spray+.1*exp(-abs(ring)*.29));
   #endif
   vec3 normal=normalize(vec3(.37*r.x,1.,.54*r.y));
   vec3 refl=reflect(-eye,normal);
   float incidence=clamp(dot(eye,normal),0.,1.);
   float fac=.116+.781*pow(1.-incidence,3.62);
   vec4 mm=vp*vec4(p,1.);
   vec2 v=.5+.5*mm.xy/max(.01,mm.w);
   v+=r*vec2(.046,.176)*min(1.,19./d);
   vec3 reflected=mix(vec3(1.,.69,.39),vec3(.2,.49,.79),smoothstep(.07,.64,refl.y));
   if(reflecting>.5)reflected=texture2D(image,clamp(v,.002,.998)).rgb;
   vec3 body=mix(vec3(.007,.054,.079),vec3(.073,.27,.219),a.z*.93+r.y*.7);
   #if !defined(VOYAGE) && !defined(POOLS)
   float shallows=smoothstep(-3.,1.95,p.z+.36*sin(p.x*2.11)+.32*cos(p.x));
   float caustics=pow(max(0.,1.-abs(sin(a.z*1.84+c.z*1.63+5.21*r.y))),4.);
   body=mix(body,vec3(.194,.195,.071)*(.81+caustics*.41),.83*shallows);
   float fringe=smoothstep(1.28,2.67,abs(p.x))*smoothstep(-.88,.75,p.z);
   body*=1.-.46*fringe;
   #endif
   #ifdef POOLS
   vec2 pool=vec2(abs(abs(p.x)-13.375)-9.725,abs(delta.y)-mix(10.,11.,row));
   float edge=smoothstep(-2.7,0.,max(pool.x,pool.y));
   float caustic=pow(1.-abs(sin(1.5*a.z+1.48*c.z+5.5*r.y)),4.);
   body=mix(vec3(.012,.113,.106),vec3(.05,.31,.278),a.z+.26*caustic);
   body=mix(body,vec3(.253,.426,.273)+caustic*.13,edge*.61);
   body*=1.-.78*exp(-dot(delta,delta)*.44);
   fac=clamp(.16+.81*pow(1.-incidence,2.9),.08,.97);
   if(p.z>100.)body=vec3(.092,.23,.222)+.068*a.z;
   #endif
   vec3 col=mix(body,reflected,fac)*boatShade;
   col*=.92+.43*r.y+.25*r.x;
   float bow=length((q-vec2(.12,0.))*vec2(.84,1.));
   col+=vec3(.66,.72,.57)*exp(-abs(bow-.216-.06*sin(clock*4.))*33.)*.77;
   #ifdef POOLS
   col+=vec3(.68,.72,.7)*spray*(.26+.4*a.z+abs(r.x));
   float glint=max(dot(refl,normalize(vec3(.285,1.,.47))),0.);
   #else
   float glint=max(dot(refl,normalize(vec3(-.196,.234,-1.))),0.);
   #endif
   col+=vec3(1.,.74,.37)*(.25*pow(glint,45.)+3.5*pow(glint,610.)+6.*pow(glint,3450.));
   float shadow=exp(-pow(abs(q.x-1.47)*.61,2.)-q.y*q.y*5.);
   col*=1.-.78*shadow;
   col*=1.-.67*exp(-pow(abs(b.x-4.6)*.24,2.)-b.y*b.y*.43);
   col+=vec3(.47,.57,.48)*wake*(.33+1.9*abs(r.x));
   col=mix(col,vec3(.91,.75,.55),smoothstep(47.,159.,d)*.94);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`}))
 mesh.position.set(0,level,gardens?94:fleet?102:-37);scene.add(mesh)
 const up=new T.Vector3(0,1,0),dir=new T.Vector3(),plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4()
 let last=-Infinity
 function update(t,croc,ship){
  u.clock.value=t
  if(gardens)return
  if(!croc)u.animal.value.set(900.,900.,1.,0.)
  function frame(obj,v,bow){
   const x=Math.cos(obj.rotation.y),z=-Math.sin(obj.rotation.y)
   v.set(obj.position.x+bow*x,obj.position.z+bow*z,x,z)
  }
  if(croc)frame(croc,u.animal.value,-1.54)
  frame(ship,u.craft.value,-4.6)
  fleet?.forEach((boat,i)=>frame(boat,u.traffic.value[i],-4.65))
 }
 function reflect(renderer,cam,force,t){
  if(renderer.xr.isPresenting){u.reflecting.value=0;return}
  // Reflections can run at a lower refresh rate while the water moves at full speed.
  if(!force&&t-last<(gardens?.137:.09))return
  last=t
  cam.updateWorldMatrix(true,false)
  mirror.position.copy(cam.position).applyMatrix4(cam.parent.matrixWorld);mirror.position.y=2*level-mirror.position.y
  cam.getWorldDirection(dir);dir.y*=-1
  mirror.up.set(0,1,0);mirror.lookAt(dir.add(mirror.position))
  mirror.updateMatrixWorld()
  const proj=mirror.projectionMatrix.copy(cam.projectionMatrix),e=proj.elements
  u.vp.value.multiplyMatrices(proj,mirror.matrixWorldInverse)
  // Oblique near clipping plane at the waterline, so submerged surfaces never
  // block the mirror camera below the river.
  plane.set(up,.008-level).applyMatrix4(mirror.matrixWorldInverse)
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
  corner.set(Math.sign(clip.x)/e[0],Math.sign(clip.y)/e[5],-1,(1+e[10])/e[14])
  clip.multiplyScalar(2/clip.dot(corner))
  e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
  mirror.projectionMatrixInverse.copy(proj).invert()
  mesh.visible=false
  const prev=renderer.getRenderTarget()
  renderer.setRenderTarget(target)
  try{renderer.render(scene,mirror)}finally{renderer.setRenderTarget(prev);mesh.visible=true}
  u.reflecting.value=1
 }
 return {reflect,update,dispose(){target.dispose();u.waves.value.dispose()}}
}
