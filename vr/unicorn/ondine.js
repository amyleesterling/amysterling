import * as T from 'three';
import {swimmer} from './rig/ondine-motion.js?v=pearl7';
import {eyelids} from './rig/lids.js?v=pearl1';
import {manner} from './rig/manners.js?v=pearl7';

// The eyes share the original sculpture's asymmetric socket projections.
// Colour the iris before applying the two lids, so both glints disappear
// under the upper lash when Ondine blinks.
const face=`
  vec3 l=(uLeft*vec4(vSculpt,1.)).xyz;
  vec3 r=(uRight*vec4(vSculpt,1.)).xyz;
  bool first=dot(l,l)<dot(r,r);
  vec3 orb=first?l:r;
  if(abs(orb.z)<1.1&&length(orb.xy)<1.31){
    vec2 p=orb.xy*vec2(first?1.37:1.43,.92)+vec2(.025,.02);
    float iris=length(p);
    float window=length(vec2(orb.x,orb.y+.09*orb.x*orb.x));
    float lid=(1.-smoothstep(.83,1.04,window))*(1.-smoothstep(.71,1.08,abs(orb.z)));
    float angle=atan(p.y,p.x);
    vec3 ocean=mix(vec3(.008,.061,.21),vec3(.026,.394,.657),smoothstep(-.46,.64,-p.y));
    ocean*=.89+.12*cos(39.*angle)+.042*sin(73.*angle+iris*9.);
    ocean*=1.-.84*smoothstep(.71,.91,iris);
    vec3 colour=mix(vec3(.002,.009,.036),ocean,smoothstep(.516,.584,iris));
    colour=mix(colour,vec3(.014,.007,.019),smoothstep(.81,.957,iris));
    colour*=.64+.36*smoothstep(-.4,.11,-p.y);
    colour=mix(colour,vec3(.025,.012,.03),.94*smoothstep(.34,.67,p.y+.3*p.x*p.x));
    colour=mix(colour,vec3(.142,.099,.134),.57*smoothstep(.875,1.13,iris));
    vec2 eye=vec2(first?p.x:-p.x,p.y);
    float light=1.-smoothstep(.134,.202,length(eye-vec2(.29,.32)));
    light+=1.-smoothstep(.045,.08,length(eye-vec2(-.256,-.31)));
    colour=mix(colour,vec3(1.45,1.58,1.66),light);
    diffuseColor.rgb=mix(diffuseColor.rgb,colour,lid);
    totalEmissiveRadiance=mix(totalEmissiveRadiance,colour*.173,lid);
    roughnessFactor=mix(roughnessFactor,.29,lid);
    normal=normalize(mix(normal,normalize(vLidNormal),.71*lid));
  }
`;

// The skin is welded by position and weight across the UV split. Bring
// its two PBR materials to the same pearl colour, finish and brightness
// in a shallow band across the join, using bind positions as the frame.
const pearl=`
  float transition=1.-smoothstep(.0,.062,abs(vJoin.z+.052));
  vec3 glaze=mix(vec3(.724,.537,.49),vec3(.8,.524,.603),smoothstep(.425,.649,vJoin.y));
  diffuseColor.rgb=mix(diffuseColor.rgb,glaze,transition);
  metalnessFactor=mix(metalnessFactor,.087,transition);
  roughnessFactor=mix(roughnessFactor,.38,transition);
  totalEmissiveRadiance=mix(totalEmissiveRadiance,glaze*.111,transition);
`;
function surface(mat){
  const compile=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=> 'ondine-pearl-2-'+mat.name;
  mat.onBeforeCompile=shader=>{
    compile(shader);
    const varying='varying vec3 vJoin;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vJoin=position;');
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <lights_physical_fragment>',
      pearl+'\n#include <lights_physical_fragment>');
  };
}

function expression(body){
  const m=body.material,blink=eyelids(m,'nereid');
  const compile=m.onBeforeCompile;
  m.customProgramCacheKey=()=> 'ondine-eyes-1';
  m.onBeforeCompile=shader=>{
    compile(shader);
    shader.uniforms.uLid.value.set(0xf6d4dc);
    shader.vertexShader=shader.vertexShader.replace('if(uClose>.001){','{');
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      float lift=smoothstep(.13,.51,dot(diffuseColor.rgb,vec3(.24,.57,.19)));
      float colour=smoothstep(.17,.47,diffuseColor.r-diffuseColor.g);
      float foam=lift*(1.-colour)*smoothstep(-52.,124.,vSculpt.z);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.923,.934),.35*foam);
      ${face}
    `);
  };
  const geo=body.geometry,p=geo.attributes.position;
  const jaw=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const lip=T.MathUtils.smoothstep(p.getZ(i),.438,.501)*(1-T.MathUtils.smoothstep(p.getY(i),.728,.761));
    jaw[3*i+1]=-.006*lip;jaw[3*i+2]=-.003*lip;
  }
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[new T.Float32BufferAttribute(jaw,3)];
  body.updateMorphTargets();
  return (eyes,chew)=>{blink.value=eyes;body.morphTargetInfluences[0]=chew};
}

export async function ondine(loader){
  const {scene:root}=await loader.loadAsync('assets/ondine.glb?v=pearl1');
  const meshes=[];
  root.traverse(m=>{
    if(!m.isSkinnedMesh)return;
    meshes.push(m);
    m.boundingSphere=new T.Sphere(new T.Vector3(0,.52,-.39),1.52);
    m.receiveShadow=true;
    const mat=m.material,fin=mat.name==='Opal fins';
    m.castShadow=!fin;
    if(fin)mat.opacity=.91;
    if(mat.map){
      mat.map.anisotropy=4;
      mat.emissiveMap=mat.map;mat.emissive.set(0xffffff);
      mat.emissiveIntensity=fin?.31:.112;
    }
  });
  const body=meshes.find(m=>m.material.name==='Sea foam');
  const b=Object.fromEntries(body.skeleton.bones.map(bone=>[bone.name,bone]));
  const head=b.Poll,mouth=new T.Object3D(),height=2.14;
  mouth.name='Muzzle';mouth.position.set(-.01,-.162,.183);head.add(mouth);
  root.scale.setScalar(height);
  const swim=swimmer(b),respond=expression(body);
  surface(body.material);
  surface(meshes.find(m=>m.material.name==='Moonlit scales').material);
  function update(t,state={}){
    const {turn=0,pet=0}=state;
    const gesture=manner('ondine',t,{...state,swim:1,walk:0});
    const phase=t*2.36+.24*Math.sin(.91*t);
    swim(phase,state);
    const {eyes,chew,neck,head:nod,yaw,roll}=gesture;
    b.Neck.rotation.set(neck-.076+.021*Math.cos(phase-.27),.69*yaw,.24*roll,'YXZ');
    head.rotation.set(nod,.31*yaw,.76*roll+.04*turn,'YXZ');
    respond(eyes,chew);
    body.material.emissiveIntensity=.112+.018*Math.sin(phase)+.115*pet;
  }
  update(0);
  return {root,meshes,mouth,update,head,height,stride:.58,pace:.93};
}
