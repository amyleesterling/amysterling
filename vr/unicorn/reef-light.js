// Local light wells are finite volumes, so a swimmer can look across
// the bank of shafts and pass through gaps between them in stereo.
import * as T from 'three';
import {stream,sandHeight,ridges,hall,gates,court,grotto} from './reef-layout.js?v=pearl7';
import {TAU} from './reef-surfaces.js?v=ripple52';

const lightFragment=`
  varying vec3 surface,base;
  varying float width;
  uniform float t;
  void main(){
    vec3 view=normalize(surface-cameraPosition);
    vec3 normal=cross(view,normalize(vec3(.326,1.,-.203)));
    float lengthN=length(normal);
    vec3 delta=cameraPosition-base;
    float d=dot(delta,normal)/(max(.01,lengthN)*width);
    float wave=.75+.25*sin(3.*d+base.x+t*.61+surface.y*.12);
    float veil=pow(max(0.,1.-abs(d)),1.36);
    float streak=pow(.5+.5*cos(26.*d+base.z+sin(t*.73)),2.);
    float a=veil*wave*(.75+.25*streak);
    a*=smoothstep(.14,3.5,surface.y-base.y)*(1.-smoothstep(9.,17.,surface.y-base.y));
    a*=smoothstep(.19,.74,lengthN)*(1.-smoothstep(13.,36.,length(delta)));
    a*=smoothstep(1.1,3.2,length(surface-cameraPosition));
    gl_FragColor=vec4(.43,.914,1.,a*.139);
    #include <colorspace_fragment>
  }`;
export function waterLight(parent,tide,low){
  const rand=stream(8347);
  const sources=[[-6,-13],[5,-11],[11,-22],[12,-33],[3,-57],[-31,-28],[-31,17],
    [-24,22],[-6,32],[28,27],[38,-9],[29,-35],[3,6],[56,14],[-46,-2]];
  const poses=[];
  for(const [x,z] of sources)for(let i=0;i<(low?3:5);i++){
    const dx=x+rand(-4.,4.),dz=z+rand(-3.5,3.5);
    poses.push([dx,sandHeight(dx,dz)-.51,dz,i===0?2.61:rand(.39,1.86)]);
  }
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{t:tide.time},
    vertexShader:`
      varying vec3 surface,base;
      varying float width;
      void main(){
        vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
        base=instanceMatrix[3].xyz;
        width=instanceMatrix[0].x;
        p.xz+=position.y*vec2(.326,-.203);
        surface=(modelMatrix*vec4(p,1.)).xyz;
        base=(modelMatrix*vec4(base,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(surface,1.);
        if(length(base-cameraPosition)>36.)gl_Position=vec4(2.,0.,0.,1.);
      }`,
    fragmentShader:lightFragment
  });
  const tube=new T.CylinderGeometry(1.02,1.02,17,10,1,true);tube.translate(0,8.5,0);
  const beams=new T.InstancedMesh(tube,material,poses.length);
  poses.forEach(([x,y,z,r],i)=>beams.setMatrixAt(i,new T.Matrix4().makeScale(r,1,r).setPosition(x,y,z)));
  beams.frustumCulled=false;beams.renderOrder=3;beams.name='Filtered sunlight';parent.add(beams);

  // Subpixel motes and larger hollow bubbles share a single point draw.
  const p=[],details=[];
  function plume(x,z,h=0){
    const y=sandHeight(x,z)+h;
    for(let j=0;j<(low?12:23);j++){
      p.push(x+rand(-.34,.34),y,z+rand(-.38,.38));
      details.push(rand(),rand(.43,.93),rand(.3,1.12),rand(0,6.28));
    }
  }
  for(const [x,z] of sources)plume(x,z);
  for(const [i,r] of ridges.entries())if(!(i%3))plume(r.x+r.r,r.z,r.h*.22);
  for(const z of hall)plume(15.3,z-31);
  for(const [x,z] of gates)plume(x-2.8,z);
  for(const [x,z] of court)plume(x+.85,z);
  for(const x of grotto)plume(x,25.1);
  for(let j=0;j<(low?650:1410);j++){
    p.push(rand(-72,72),-1.12,rand(-76,68));
    details.push(rand(),rand(.07,.18),-.163,rand(0,TAU));
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setAttribute('drift',new T.Float32BufferAttribute(details,4));
  const gas=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:tide.time},
    vertexShader:`
      attribute vec4 drift;
      varying float strength,large;
      uniform float t;
      void main(){
        vec3 p=position;
        float v=fract(drift.x+t*drift.y*.083);
        p.y+=12.*v;
        p.x+=sin(t*.58+drift.w+p.y*.8)*(.079+.26*v);
        p.z+=.16*cos(t*.71+drift.w+p.y*1.12);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float d=length(mv.xyz);
        gl_PointSize=clamp(36.*abs(drift.z)*(1.+v*.52)/max(.07,d),1.,46.);
        large=step(0.,drift.z);
        strength=(1.-smoothstep(12.,30.,d))*smoothstep(.39,1.85,d);
        strength*=smoothstep(.0,.061,v)*(1.-smoothstep(.6,1.,v));
      }`,
    fragmentShader:`
      varying float strength,large;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float r=length(q);
        if(r>1.)discard;
        float rim=(.5+.44*smoothstep(-.92,.18,-q.x-q.y))*smoothstep(.55,.879,r);
        float glint=1.-smoothstep(.06,.271,length(q-vec2(-.27,-.48)));
        float body=.048+rim*.85+glint;
        float a=mix((1.-r*r)*.65,body,large)*strength;
        gl_FragColor=vec4(.6+.4*glint,.946-.27*q.x,1.,a*.79*(1.-smoothstep(.92,1.,r)));
        #include <colorspace_fragment>
      }`
  });
  const bubbles=new T.Points(geometry,gas);bubbles.frustumCulled=false;bubbles.renderOrder=4;
  bubbles.name='Rising pearls';parent.add(bubbles);
}
