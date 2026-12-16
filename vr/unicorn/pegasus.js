import * as T from 'three';
import {wingPlan,rigWing} from './rig/pegasus-flight.js?v=team6';
import {locomotion,stride} from './gait.js?v=photo24';
import {eyelids} from './rig/lids.js?v=blossom3';
import {manner,paceOf} from './rig/manners.js?v=pearl7';

const {sin,cos,PI}=Math;
const cast={
  dawn:{height:2.41,id:'solstice',lip:[-.008,-.175,.184],lid:0xf7d2b5,ocean:0x38b8fa},
  dusk:{height:2.47,id:'vesper',lip:[.013,-.151,.173],lid:0xc1bce5,ocean:0x43e6f1}
};

// The baked eyes in the texture double as a fallback outside the game.
// On the live face, reproject them and the glints at the headset resolution.
const face=`
  vec3 l=(uLeft*vec4(vSculpt,1.)).xyz;
  vec3 r=(uRight*vec4(vSculpt,1.)).xyz;
  bool first=dot(l,l)<dot(r,r);
  vec3 orb=first?l:r;
  if(abs(orb.z)<1.1&&length(orb.xy)<1.31){
    vec2 p=orb.xy*vec2(1.29,.88)+vec2(.025,.02);
    float iris=length(p);
    float window=length(vec2(orb.x,orb.y+.09*orb.x*orb.x));
    float lid=(1.-smoothstep(.83,1.04,window))*(1.-smoothstep(.71,1.08,abs(orb.z)));
    float angle=atan(p.y,p.x);
    vec3 ocean=mix(vec3(.008,.061,.21),oceanColor,smoothstep(-.46,.64,-p.y));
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


function expression(material,fit){
  const blink=eyelids(material,fit.id),compile=material.onBeforeCompile;
  material.customProgramCacheKey=()=> 'sky-coach-eyes-v1';
  material.onBeforeCompile=shader=>{
    compile(shader);
    shader.uniforms.uLid.value.set(fit.lid);
    shader.uniforms.oceanColor={value:new T.Color(fit.ocean)};
    shader.vertexShader=shader.vertexShader.replace('if(uClose>.001){','{');
    shader.fragmentShader='uniform vec3 oceanColor;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+face);
  };
  return blink;
}

export async function pegasus(loader,id){
  const fit=cast[id],{height}=fit;
  const {scene:root}=await loader.loadAsync('assets/coach/'+id+'.glb?v=team1');
  const meshes=[];
  root.traverse(m=>{
    if(!m.isSkinnedMesh)return;
    m.castShadow=m.receiveShadow=true;
    // A bind-pose estimate misses the raised wrist and the ends of
    // the primaries. These local bounds contain the whole motion,
    // including the tail in flight. The test samples every wing vertex.
    const wing=m.name==='FlightPlumage';
    m.boundingSphere=wing
      ?new T.Sphere(new T.Vector3(0,.62,-.13),1.49)
      :new T.Sphere(new T.Vector3(0,.5,0),m.name==='Tresses'?1.14:1.03);
    m.frustumCulled=true;
    if(m.material.map)m.material.map.anisotropy=4;
    meshes.push(m);
  });
  const body=meshes[0],blink=expression(body.material,fit);
  const bones=Object.fromEntries(body.skeleton.bones.map(b=>[b.name,b]));
  const {Neck:neck,Poll:head,Dock:tail,Tail:tip,Ribcage:ribs,Crest:mane}=bones;
  const lock=root.getObjectByName('Fringe');
  const pose=locomotion(bones,height);
  const mouth=new T.Object3D();mouth.position.fromArray(fit.lip);head.add(mouth);
  root.scale.setScalar(height);
  function update(t,state){
    const {walk=0,cycle=0,tuck=0,air=0}=state;
    const c=manner(fit.id,t,state);
    const {time}=c;
    pose({...state,paw:c.paw,stepHeight:c.stepHeight,time});
    blink.value=c.eyes;
    ribs.scale.set(1+.019*c.body,1+.011*c.body,1);
    neck.rotation.set(c.neck,.67*c.yaw,.23*c.roll,'YXZ');
    head.rotation.set(c.head,.33*c.yaw,.77*c.roll+c.lean,'YXZ');
    mane.rotation.set(.026*sin(2.7*time)+.047*tuck,0,c.flutter);
    lock.rotation.set(-.061*air,.082*c.flutter+.08*air*cos(time*4.28),.044*sin(time*3.14));
    tail.rotation.y=c.tail;
    tail.rotation.x=.12*tuck+.096*air+.04*sin(cycle*2*PI)*walk;
    tip.rotation.y=.093*sin(1.63*time-.68);
    tip.rotation.x=.035*cos(2*PI*cycle-.8)*walk+.059*air*sin(time*2.7-.5);
  }
  return {root,meshes,mouth,update,head,height,stride:height*stride(0),pace:paceOf(fit.id)};
}

export function flightFeathers(root,{phase=0,low=false}={}){
  const wings=root.getObjectByName('FlightPlumage');
  const joints=Object.fromEntries(wings.skeleton.bones.map(b=>[b.name,b]));
  const drive=rigWing(wingPlan(),(side,key)=>joints['Wing'+side+'_'+key]);
  const m=wings.material;
  m.emissiveMap=m.map;m.emissive.set(0xffffff);m.emissiveIntensity=.14;
  m.map.anisotropy=low?2:8;m.normalMap.anisotropy=low?2:4;
  return (time,spread,flight)=>{
    if(flight){
      drive(flight.phase,spread,flight.glide,0);return;
    }
    const k=T.MathUtils.smoothstep(cos(time*.91+.48*phase),.44,.98);
    drive(time*4.28+phase,spread,k,sin(time*2.06+phase));
  };
}
