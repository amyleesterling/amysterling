import {Vector4} from '../three.module.min.js'

// Position of the lip seam in each original, unposed GLB, in normalized
// mesh coordinates. The fourth value reduces the excursion for open smiles.
// Full and pocket GLBs have the same vertices, including at distance.
const lips={
 menkaure:[0,.78222,.13319,1],steward:[.01222,.77889,.12685,.72],
 lady:[.00333,.77778,.13163,.59],sailor:[0,.79556,.09364,.43],
 grainseller:[.02333,.77111,.09795,.59],baker:[-.00778,.76556,.11835,.30],
 captain:[.02,.78556,.11661,.39],dockworker:[.00667,.79778,.11427,.73]
}

// Each speaking actor gets a private material. Both geometry levels and the
// other people wearing the same costume can keep sharing all their buffers.
export function speakerFace(actor){
 const model=actor.children.find(o=>Object.hasOwn(lips,o.name))
 const mesh=model?.getObjectByProperty('isSkinnedMesh',true)
 if(!mesh||!mesh.material?.isMeshStandardMaterial)return null
 const original=mesh.material,m=mesh.material=original.clone()
 const center={value:new Vector4(...lips[model.name])},mouth={value:0}
 m.customProgramCacheKey=()=>'egypt-speech-1'
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{lipCenter:center,opening:mouth})
  const uniforms='uniform vec4 lipCenter; uniform float opening; varying vec3 speechLocal;\n'
  shader.vertexShader=uniforms+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   speechLocal=position-lipCenter.xyz;
   if(opening>0.001&&abs(speechLocal.x)<0.09&&abs(speechLocal.y)<0.11&&speechLocal.z>-.08){
    float x=abs(speechLocal.x),z=speechLocal.z;
    float h=speechLocal.y-4.0*x*x;
    float edge=(1.-smoothstep(.018,.054,x))*smoothstep(-.057,-.016,z);
    float jaw=(1.-smoothstep(.023,.088,x))*smoothstep(-.079,-.021,z);
    float lower=1.-smoothstep(-.009,.011,h);
    float fall=smoothstep(-.109,-.05,h);
    float move=opening*lipCenter.w;
    float down=lower*(.0045*edge*smoothstep(-.048,-.008,h)+.005*jaw);
    transformed.y-=move*(down*fall-.001*edge*(1.-lower)*(1.-smoothstep(.004,.024,h)));
    transformed.z-=move*.002*edge*fall*lower;
    transformed.x-=speechLocal.x*move*.051*edge*(1.-smoothstep(.008,.03,abs(h)));
   }
  `)
  shader.fragmentShader=uniforms+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   if(opening>0.001&&speechLocal.z>-.02&&lipCenter.w>.5){
    float y=speechLocal.y-4.0*speechLocal.x*speechLocal.x;
    vec2 aperture=vec2(speechLocal.x/.022,y/(.001+.0026*opening));
    float shade=(1.-smoothstep(.55,1.,dot(aperture,aperture)))*smoothstep(-.02,-.008,speechLocal.z);
    diffuseColor.rgb*=1.-vec3(.76,.87,.82)*shade*opening;
   }
  `)
 }
 return {set(v){mouth.value=v},dispose(){mesh.material=original;m.dispose()}}
}

// Extract a soft syllable envelope once, on decoding. Using the AudioContext
// clock for playback avoids drift with a low frame rate or a paused tab.
export function syllables(buffer){
 const hz=60,samples=buffer.getChannelData(0)
 const levels=new Float32Array(Math.ceil(buffer.duration*hz)+2)
 let top=.001
 for(let i=0;i<levels.length-2;i++){
  let energy=0
  const a=Math.floor(i*buffer.sampleRate/hz),b=Math.min(samples.length,a+Math.round(buffer.sampleRate/hz))
  for(let k=a;k<b;k++)energy+=samples[k]*samples[k]
  levels[i+1]=Math.sqrt(energy/Math.max(1,b-a))
  top=Math.max(top,levels[i+1])
 }
 const soft=levels.map((v,i)=>Math.min(1,(v*2+(levels[i-1]||0)+(levels[i+1]||0))/(top*3))**.7)
 return sec=>{
  if(sec<0||sec>=buffer.duration)return 0
  const t=sec*hz+1,i=Math.floor(t)
  return soft[i]+(soft[i+1]-soft[i])*(t-i)
 }
}
