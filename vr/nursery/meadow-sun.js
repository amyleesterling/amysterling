// The cinema and the headset use the same low sun. Work in world and
// view space so light on scales follows the skeleton in either eye.
import * as T from 'three';
import {V,smooth,add,TAU} from '../cretaceous/field.js';
import {seed,economical} from './landscape.js?v=ginkgo1';
import {irises} from './irises.js?v=crest1';
import {margin,banks} from './meadow-basin.js?v=roost1';

const lit=new WeakSet();
// A continuous map of creases between small polygonal scales. The
// neighbourhood wraps so the first row shares the last row's creases.
// Pack height, colour variation and clustered folds in one mip chain.
export function hideRelief(){
 const n=economical?256:512,repeat=32,random=seed(22733);
 const points=Float32Array.from({length:3*repeat*repeat},()=>random());
 const data=new Uint8Array(n*n*4);
 const {sin,cos,floor,min,max,sqrt}=Math;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const u=(i+.5)/n,v=(j+.5)/n,k=(i+n*j)*4;
   const bend=sin(TAU*(v*4+u*2)+cos(TAU*5*u));
   const wrinkle=sin(TAU*(u*3+v)+.57*sin(TAU*3*v));
   const f=TAU*(u*8-v)+1.28*bend+.38*wrinkle;
   const fold=.39+.16*bend+.11*wrinkle+.15*cos(f)+.08*cos(f*2)+.065*cos(3*f+v*TAU*2);
   const x=repeat*u+.28*bend+.07*cos(2*f),y=repeat*v+.31*wrinkle+.12*sin(f);
   const ix=floor(x),iy=floor(y);
   let a=12,b=12,value=0;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
     const p=((ix+dx&31)+repeat*(iy+dy&31))*3;
     const s=x-ix-dx-.14-.72*points[p],t=y-iy-dy-.14-.72*points[p+1];
     const d=s*s+t*t;
     if(d<a){b=a;a=d;value=points[p+2]}else if(d<b)b=d;
   }
   const groove=sqrt(b)-sqrt(a),bump=smooth(groove,.006,.216);
   const rough=random();
   data[k]=min(255,21+bump*(146+62*value-49*a)+21*rough);
   data[k+1]=min(255,24+.61*data[k]+57*value+31*rough);
   data[k+2]=min(255,max(0,fold*232+21*value));
   data[k+3]=255;
 }
 const t=new T.DataTexture(data,n,n);
 t.name='Pebble scales and folds';
 t.wrapT=t.wrapS=T.RepeatWrapping;
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;
 t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return t;
}

// Project on the animal before skinning. Hide stays in the same place
// when a neck swings or a leg lifts, even where the original UVs stretch.
function pebbleSkin(s,relief,name){
 s.uniforms.pebbles=relief;
 const [x,y,z,r]=irises[name];
 s.uniforms.giantOrbit={value:new T.Vector4(x,y,z,r)};
 const vars='varying vec3 hidePoint,hideWeight;\n';
 s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   hidePoint=position;
   hideWeight=normal*normal;
   hideWeight*=hideWeight;
 `);
 s.fragmentShader=vars+`
   uniform sampler2D pebbles;
   uniform vec4 giantOrbit;
   vec3 scalesAt(vec3 p,vec3 w){
     return texture2D(pebbles,p.zy*vec2(1.,1.21)).rgb*w.x+
       texture2D(pebbles,p.zx).rgb*w.y+texture2D(pebbles,p.xy).rgb*w.z;
   }
 `+s.fragmentShader
   .replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 wHide=hideWeight/max(dot(hideWeight,vec3(1.)),.001);
     vec3 socketDelta=(vec3(abs(hidePoint.x),hidePoint.yz)-giantOrbit.xyz)/giantOrbit.w;
     float orbitDistance=length(socketDelta*vec3(.65,1.22,1.));
     float face=1.-smoothstep(.067,.22,giantOrbit.z-hidePoint.z);
     float orbital=smoothstep(.89,1.77,orbitDistance);
     vec3 grainHide=scalesAt(hidePoint*6.12,wHide);
     if(face>0.)grainHide=mix(grainHide,scalesAt(hidePoint*15.81,wHide),face);
     float strength=1.-smoothstep(16.,72.,length(vViewPosition));
     float hideFold=grainHide.b-.39;
     float relief=((grainHide.r-.68)*.0068+hideFold*.011)*(1.-.67*face)*orbital;
     // Two creases around the corner of the lid taper out at the brow.
     float rimBand=(1.-smoothstep(1.19,2.65,orbitDistance))*smoothstep(.86,1.17,orbitDistance);
     float lidLine=cos((orbitDistance-1.34)*11.+.42*socketDelta.z)*rimBand;
     relief+=lidLine*.0029;
     vec3 pigment=diffuseColor.rgb;
     float luma=dot(pigment,vec3(.25,.62,.13));
     vec3 bark=mix(pigment,vec3(luma),.23);
     diffuseColor.rgb=bark*(.91+((grainHide.g-.62)*.68+hideFold*.54+.24*lidLine)*strength*orbital);
   `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec3 duH=dFdx(-vViewPosition),dvH=dFdy(-vViewPosition);
     vec3 U=cross(dvH,normal),V=cross(normal,duH);
     float areaH=dot(duH,U);
     vec3 slope=(U*dFdx(relief)+V*dFdy(relief))*sign(areaH);
     normal=normalize(max(abs(areaH),1.e-9)*normal-strength*slope);
   `);
}

export function lateLight(actor,relief){
 const giant=['patago','argentino','dread'].includes(actor.name);
 actor.traverse(object=>{
   const m=object.material;
   if(!object.isSkinnedMesh||!m?.isMeshStandardMaterial||object.userData.palate||m.roughness<.25||lit.has(m))return;
   lit.add(m);
   // Preserve wet eyes, display colours and all existing material hooks.
   const prior=m.onBeforeCompile,cache=m.customProgramCacheKey();
   const detailed=giant&&relief&&object.geometry.attributes.normal;
   if(detailed){
     m.uniforms={...m.uniforms,pebbles:{value:relief}};
     m.roughness=.719;
     m.normalScale?.multiplyScalar(.76);
   }
   m.customProgramCacheKey=()=>cache+(detailed?'-meadow-pebbled':'-meadow');
   m.onBeforeCompile=function(s,r){
     prior.call(this,s,r);
     if(detailed)pebbleSkin(s,m.uniforms.pebbles,actor.name);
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
       float edge=grazing*grazing*(.043+.55*sky+.81*shoulder)*(.25+1.43*horizon)*(.51+.49*sky);
       float under=.39+.61*smoothstep(.014,.48,valleyPoint.y);
       float air=1.-exp(-length(vViewPosition)*(.00078+.00108*horizon));
       outgoingLight*=mix(vec3(.67,.763,.88),vec3(1.02,1.02,1.07),sky)*under;
       outgoingLight+=vec3(1.,.776,.421)*edge*(.19+diffuseColor.g)*under;
       outgoingLight=mix(outgoingLight,mix(vec3(.39,.506,.558),vec3(1.,.75,.46),horizon),air);
       #include <opaque_fragment>
     `);
   };
 });
}

// Small contact shadows travel with the soles rather than the pelvis.
// Without a directional shadow map (VR) also project the long neck
// and torso in the same batch. The shadow stops at the water's edge.
export function giantShade(scene,giants){
 const capacity=giants.length*13;
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
   vertexShader:`
     varying vec2 pupil;varying float shade;
     void main(){
       pupil=uv*2.-1.;
       shade=instanceColor.r;
       gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 pupil;varying float shade;
     void main(){
       float core=max(0.,1.-dot(pupil,pupil));
       gl_FragColor=vec4(.003,.006,.008,shade*core*core);
       #include <colorspace_fragment>
     }`
 }),capacity);
 const at=new T.Object3D(),color=new T.Color(),p=V(),q=V();
 mesh.name='Giants · moving shadows';mesh.frustumCulled=false;mesh.renderOrder=1;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 mesh.setColorAt(0,color);mesh.instanceColor.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 const soles=['HindL','HindR','ForeL','ForeR'];
 const line=['TailTip','Tail','Pelvis','Neck','Cervical3','Cervical5','Cervical7','Skull'];
 let count=0;
 function cast(x,z,width,depth,angle,density){
   if(density<.008)return;
   at.position.set(x,.011,z);at.rotation.y=angle;
   at.scale.set(width,1,depth);at.updateMatrix();
   mesh.setMatrixAt(count,at.matrix);mesh.setColorAt(count++,color.setRGB(density,0,0));
 }
 return (project,eye)=>{
   count=0;
   for(const {bones,actor} of giants){
     if(!actor.visible||eye.distanceToSquared(actor.position)>118**2)continue;
     actor.updateMatrixWorld(true);
     const m=actor.rotation.y;
     for(const foot of soles){
       const pad=bones[foot+'Foot'],toe=bones[foot+'Toes'];
       if(!pad||!toe)continue;
       p.setFromMatrixPosition(pad.matrixWorld);
       p.lerp(q.setFromMatrixPosition(toe.matrixWorld),.39);
       const lift=smooth(p.y-actor.position.y,.43,.73);
       cast(p.x,p.z,3.17,3.43,m,.76-.51*lift);
     }
     if(!project)continue;
     let start=true;
     for(const name of line){
       if(!bones[name])continue;
       p.setFromMatrixPosition(bones[name].matrixWorld);
       p.x+=1.128*p.y;p.z+=2.128*p.y;
       if(!start){
         const x=(p.x+q.x)*.5,z=(p.z+q.z)*.5;
         const across=name==='Neck'?9.1:name==='Pelvis'?7.52:4.03;
         const width=Math.min(across,Math.max(0,margin(z,banks(x))*1.72));
         if(width>.45)cast(x,z,width,Math.hypot(p.x-q.x,p.z-q.z)*1.57+across*.69,
            Math.atan2(p.x-q.x,p.z-q.z),(.45-.026*p.y)*width/across);
       }
       q.copy(p);start=false;
     }
   }
   mesh.count=count;mesh.visible=count>0;
   if(count)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
 };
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
