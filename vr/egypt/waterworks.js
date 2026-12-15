import * as T from './three.module.min.js'
import {seedRandom,TAU,vec} from './masonry.js?v=12'
import {exhibit} from './models.js?v=12'
import {riverSurface} from './current.js?v=12'
const {sin,cos,sqrt}=Math

// All streams follow ballistic arcs in metres. The pressurized jets are
// a time-machine invention inspired by the user's hanging garden.
export function waterworks(scene,m,tools,level){
 const surface=riverSurface(scene,null,level)
 const rnd=seedRandom(33198),fountains=[],clock={value:0}
 const vertices=[],indices=[],normals=[],coords=[],spray=[],params=[]
 function arc(x,y,z,ex,ey,ez,r,speed,scatter){
  const dx=ex-x,dz=ez-z,flight=(speed+sqrt(speed*speed+19.62*(y-ey)))/9.81
  const phase=rnd()*31,base=vertices.length/3
  const n=22,k=5
  for(let i=0;i<=n;i++){
   const v=i/n,t=v*flight
   const p=vec(x+dx*v,y+speed*t-4.905*t*t,z+dz*v)
   const a=vec(dx/flight,speed-9.81*t,dz/flight).normalize()
   const b=vec(-dz,0,dx).normalize(),c=b.clone().cross(a)
   for(let j=0;j<k;j++){
    const angle=TAU*j/k
    const u=c.clone().multiplyScalar(cos(angle)).addScaledVector(b,sin(angle))
    normals.push(u.x,u.y,u.z)
    const f=r*(1.-.32*v)
    vertices.push(p.x+u.x*f,p.y+u.y*f,p.z+u.z*f)
    coords.push(t,phase+v*.34)
    if(i>0){
     const s=base+i*k+j,next=base+i*k+(j+1)%k
     indices.push(s-k,s,next,next,next-k,s-k)
    }
   }
  }
  for(let j=0;j<scatter;j++){
   spray.push(ex,ey,ez)
   params.push(rnd()*TAU,rnd(),.35+rnd()*.73,2+rnd()*4)
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<2;i++){
   const x=side*(i?15.8:10.5),z=i?53:26,h=i?2.645:2.071,d=i?4.8:3.7
   const vase=exhibit(scene,'lotus',x,level-.076,z,h,i?0:.37)
   if(vase)fountains.push(vase)
   m.shaft('malachite',x,level+h-.136,z,h*.657,.056,h*.658,56)
   for(let j=0;j<14;j++){
    const a=j*TAU/14
    const run=(from,to,start,finish,r,s,n)=>arc(x+sin(a)*from,level+start,z+cos(a)*from,x+sin(a)*to,level+finish,z+cos(a)*to,r,s,n)
    run(.16,d,h-.095,0,.027,4.39+.31*(j%2)+i*.67,50)
    run(h*.694,h*.772,h-.059,0,.025,.26,9)
    if(j%2===0)run(.06,.41,h-.105,h-.11,.039,5.23+rnd()*.84,13)
   }
   tools.pick(x,level+1.74,z,h*1.48,3.68,h*1.48,'Lotus fountain','Real Egyptian palace gardens had trees and pools. We imagined these leaping fountains and the high terraces. The blue bowl opens like a water lily.')
  }
 }
 m.finish('Lily bowls',false)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 g.setIndex(indices)
 const jets=new T.Mesh(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,uniforms:{t:clock},
  vertexShader:`
   uniform float t; varying vec3 n,w; varying float r;
   void main(){
    r=uv.y+uv.x-t;
    n=normal;
    w=position+normal*.011*(.61*sin(37.*r)+sin(128.*r));
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
   }`,
  fragmentShader:`
   varying vec3 n,w;varying float r;
   void main(){
    vec3 eye=normalize(cameraPosition-w);
    vec3 m=normalize(n+.23*vec3(sin(r*71.),sin(r*43.),sin(r*131.)));
    float h=abs(dot(m,eye)),s=.5+.5*cos(r*113.);
    float spec=pow(max(0.,dot(reflect(-eye,m),normalize(vec3(.7,.79,.85)))),13.);
    vec3 color=mix(vec3(.22,.56,.65),vec3(1.,.99,.92),.43+.41*s)+spec;
    gl_FragColor=vec4(color,.61-.28*h+.2*s);
    #include <colorspace_fragment>
   }`
 }))
 jets.renderOrder=2
 scene.add(jets)
 const p=new T.BufferGeometry()
 p.setAttribute('position',new T.Float32BufferAttribute(spray,3))
 p.setAttribute('spray',new T.Float32BufferAttribute(params,4))
 const mist=new T.Points(p,new T.ShaderMaterial({
  uniforms:{t:clock},depthWrite:false,transparent:true,
  vertexShader:`
   uniform float t;attribute vec4 spray;varying float alpha;
   void main(){
    float u=fract(t*(2.48-spray.z)+spray.y);
    vec3 head=position+vec3(sin(spray.x)*u,.97*u*(1.-u),cos(spray.x)*u)*spray.z;
    gl_Position=projectionMatrix*viewMatrix*vec4(head,1.);
    gl_PointSize=clamp(spray.w*10./gl_Position.w,1.,7.);
    alpha=.72*(1.-u);
   }`,
  fragmentShader:`varying float alpha; void main(){
   gl_FragColor=vec4(.92,.968,.98,alpha*(1.-smoothstep(.16,.49,length(gl_PointCoord-.5))));
  }`
 }))
 mist.renderOrder=3;scene.add(mist)
 const lastCam=new T.Matrix4(),lastEye=vec()
 function reflect(renderer,cam,t,pos){
  if(pos.z<-18)return
  if(Math.cos(cam.rotation.y)>.67&&pos.z<8&&!renderer.xr.isPresenting)return
  cam.updateWorldMatrix(true,false)
  const moved=!cam.matrixWorld.equals(lastCam)||!pos.equals(lastEye)
  surface.reflect(renderer,cam,moved,t)
  lastCam.copy(cam.matrixWorld);lastEye.copy(pos)
 }
 return {reflect,dispose:surface.dispose,update(t,pos){
  clock.value=t;surface.update(t)
  for(const f of fountains)f.setDetail(f.position.distanceTo(pos)<19)
 }}
}
