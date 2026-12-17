// The cinema and the headset use the same low sun. Work in world and
// view space so light on scales follows the skeleton in either eye.
import * as T from 'three';
import {V,smooth,add,TAU} from '../cretaceous/field.js';
import {seed,economical} from './landscape.js?v=roost1';

const lit=new WeakSet();
export function lateLight(actor){
 actor.traverse(object=>{
   const m=object.material;
   if(!object.isSkinnedMesh||!m?.isMeshStandardMaterial||object.userData.palate||lit.has(m))return;
   lit.add(m);
   // Preserve wet eyes, display colours and all existing material hooks.
   const prior=m.onBeforeCompile,cache=m.customProgramCacheKey();
   m.customProgramCacheKey=()=>cache+'-meadow';
   m.onBeforeCompile=function(s,r){
     prior.call(this,s,r);
     s.vertexShader='varying vec3 valleyPoint;\n'+s.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       valleyPoint=(modelMatrix*vec4(transformed,1.)).xyz;
     `);
     s.fragmentShader='varying vec3 valleyPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 eye=normalize(vViewPosition);
       vec3 sun=normalize(mat3(viewMatrix)*vec3(-.53,.47,-1.));
       float shoulder=max(dot(sun,normal),0.);
       float sky=smoothstep(-.36,.76,dot(normal,viewMatrix[1].xyz));
       float grazing=1.-clamp(dot(normal,eye),0.,1.);
       float horizon=pow(max(0.,dot(sun,-eye)),3.);
       float edge=grazing*grazing*(.12+.38*sky+.55*shoulder)*(.28+.92*horizon);
       float under=.63+.37*smoothstep(.015,.44,valleyPoint.y);
       float air=1.-exp(-length(vViewPosition)*(.00061+.00107*horizon));
       outgoingLight*=vec3(.93,.989,1.04)*under;
       outgoingLight+=vec3(1.,.731,.372)*edge*(.18+diffuseColor.g)*under;
       outgoingLight=mix(outgoingLight,mix(vec3(.39,.506,.558),vec3(1.,.75,.46),horizon),air);
       #include <opaque_fragment>
     `);
   };
 });
}

// Wisps of backlit water vapour in the tree gaps. Only the side of
// each volume facing the visitor contributes. No depth read or screen pass.
export function sunHaze(scene,time){
 const positions=[],uv=[],axis=[],indices=[],r=seed(45352);
 const v=V(),ray=V(-.53,.47,-1).normalize(),side=V(1,0,-.53).normalize();
 const u=V().crossVectors(side,ray);
 const cloud=(x,y,z,w,length,base)=>{
   for(let j=0;j<=5;j++){
     const h=j/5;
     for(let i=0;i<=9;i++){
       const a=i*TAU/9,p=positions.length/3;
       const d=w*(1-.47*h);
       v.set(x,y,z).addScaledVector(ray,length*h)
          .addScaledVector(side,d*Math.cos(a)).addScaledVector(u,d*Math.sin(a));
       positions.push(...v.toArray());uv.push(h,base);
       v.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a));
       axis.push(...v.toArray());
       if(i&&j)indices.push(p-11,p-10,p,p-11,p,p-1);
     }
   }
 };
 for(const [x,z,w] of [[-49,-53,19],[-32,-63,22],[-6,-38,6],[34,-93,12],[41,-101,9],[49,-47,8]]){
   for(let j=0;j<(economical?3:6);j++){
     const d=(j?.61+1.62*r():4.1);
     cloud(x+(r()-.5)*w,-d,z+r()*14,d,33+42*r(),j?.093:.072);
   }
 }
 const geo=new T.BufferGeometry();
 for(const [k,p,s] of [['position',positions,3],['uv',uv,2],['outward',axis,3]])
   geo.setAttribute(k,new T.Float32BufferAttribute(p,s));
 geo.setIndex(indices);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{clock:time},vertexShader:`
    varying vec3 v,p;varying vec2 local;
    attribute vec3 outward;uniform float clock;
    void main(){
      v=outward;p=position;local=uv;
      p.x+=.22*sin(clock*.15+p.z*.05);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,fragmentShader:`
    varying vec3 v,p;varying vec2 local;
    void main(){
      vec3 ray=normalize(cameraPosition-p);
      float incidence=max(0.,dot(ray,normalize(v)));
      float sun=max(0.,dot(ray,normalize(vec3(.53,-.47,1.))));
      float near=smoothstep(7.,24.,length(cameraPosition-p));
      float beam=smoothstep(.023,.284,local.x)*(1.-smoothstep(.46,1.,local.x));
      float fade=near*smoothstep(.17,2.2,p.y)*(.11+.89*pow(sun,3.));
      gl_FragColor=vec4(1.,.787,.425,fade*local.y*beam*incidence*incidence);
      #include <colorspace_fragment>
    }`});
 mat.forceSinglePass=true;
 const glow=add(scene,geo,mat,false,false);glow.name='Mist above the river';glow.renderOrder=3;
 return eye=>{glow.visible=eye.y<62&&Math.abs(eye.x)<213&&eye.z> -174&&eye.z<150};
}
