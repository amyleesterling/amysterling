// The head, flight feathers and toes share one continuous sculpt. Far and
// near draw different triangles from the same skin and bind matrices.
import * as T from 'three';
import {MeshoptDecoder} from '../egypt/meshopt.js';
import {animal,distanceSets} from './fur-light.js?v=cove50';

export async function moonSculpt(loader){
  loader.setMeshoptDecoder(MeshoptDecoder);
  const [file,indices]=await Promise.all([
    loader.loadAsync('assets/moonowlet.glb'),
    new T.FileLoader().setResponseType('arraybuffer').loadAsync('assets/owl-distance.bin?v=c90fd6db').catch(()=>null)
  ]);
  const model=file.scene.getObjectByProperty('isSkinnedMesh',true);
  distanceSets({moonowlet:model},indices,['moonowlet']);
  const high=model.geometry,ranges=high.userData.distances;
  let far=high;
  if(ranges){
    far=new T.BufferGeometry();
    for(const [key,attr] of Object.entries(high.attributes))far.setAttribute(key,attr);
    far.setIndex(high.index);far.setDrawRange(ranges.near,ranges.count);
  }
  // The five actions are authored in Blender. Share each interpolant
  // across the colony, copying its value to a bird before the next sample.
  const clips={};
  for(const clip of file.animations){
    clips[clip.name]={duration:clip.duration,tracks:clip.tracks.map(track=>{
      const [joint,key]=track.name.split('.');
      return {joint,key,channel:track.createInterpolant()};
    })};
  }
  return {model,high,far,clips};
}

const {sin,exp}=Math;
const {clamp,smoothstep}=T.MathUtils;
const bump=(t,at,width)=>exp(-(((t-at)/width)**2));
const crown=`
  varying vec4 owlet;
  uniform vec3 featherTint;
  uniform vec2 blink;
`;

function down(material,signals,tone){
  const tint=new T.Color(0xffffff).lerp(tone,.24);
  material.roughness=.88;
  material.customProgramCacheKey=()=> 'owlet-silk-1';
  material.onBeforeCompile=shader=>{
    shader.uniforms.blink={value:signals};
    shader.uniforms.featherTint={value:tint};
    shader.vertexShader='attribute vec4 _zone; varying vec4 owlet;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nowlet=_zone;');
    shader.fragmentShader=crown+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 socket=(owlet.xy-.5)*vec2(3.19,3.28);
        float rr=length(socket);
        float ring=owlet.z*(1.-smoothstep(.89,1.22,rr));
        float pupil=ring*(1.-smoothstep(.065,.28,diffuseColor.g));
        // Both lids meet in a smile. Cover the eye in the local tangent
        // space of the socket, keeping the orb and the skull rigid.
        float arc=.06-.234*socket.x*socket.x;
        float lid=blink.x*1.41;
        float closed=smoothstep(.0,.09,lid);
        float roll=smoothstep(1.21-lid,1.26-lid,abs(socket.y-arc));
        float lash=(1.-smoothstep(.013,.071,abs(socket.y-arc)))*(1.-smoothstep(.61,.911,abs(socket.x)));
        float stroke=smoothstep(1.186,1.39,lid);
        vec3 ivory=mix(vec3(1.,.826,.821),vec3(.925,.683,.659),smoothstep(-.48,.59,socket.y));
        float fibre=socket.x*(1.-.22*socket.y)+.02*cos(socket.y*6.+socket.x*2.);
        ivory*=.97+.041*cos(133.*fibre+2.*sin(48.*fibre))+.029*cos(93.*fibre);
        vec3 veil=mix(ivory,vec3(.042,.009,.02),lash*stroke);
        float cover=owlet.z*(1.-smoothstep(.953,1.408,rr))*roll*closed;
        diffuseColor.rgb=mix(diffuseColor.rgb,veil,cover);
        pupil*=1.-cover;
        float cloak=smoothstep(.006,.161,diffuseColor.b-diffuseColor.r);
        diffuseColor.rgb*=mix(vec3(1.),featherTint,cloak);
        `)
      .replace('#include <normal_fragment_maps>',`
        vec3 featherNormal=normal;
        #include <normal_fragment_maps>
        normal=normalize(mix(normal,featherNormal,.86*cover));`)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(max(.52,roughnessFactor),.21,pupil);`)
      .replace('#include <opaque_fragment>',`
        vec3 viewDir=normalize(vViewPosition);
        float fuzz=pow(1.-clamp(dot(normal,viewDir),0.,1.),3.);
        float light=.08+.17*blink.y;
        vec3 wing=owlet.w*cloak*vec3(.31,.58,1.)*light;
        outgoingLight=mix(outgoingLight,diffuseColor.rgb,.168+.145*pupil);
        // The crystal rim stays luminous, but the pupil needs a black
        // core so that its two small highlights read as reflections.
        float black=pupil*(1.-smoothstep(.051,.185,diffuseColor.r));
        outgoingLight=mix(outgoingLight,vec3(.012,.005,.026)+.62*diffuseColor.rgb,.84*black);
        outgoingLight+=(.019+.024*blink.y)*(pupil-black)*vec3(1.,.56,.135);
        outgoingLight+=(1.-pupil)*(.15*fuzz*(diffuseColor.rgb+.16*featherTint)+wing);
        outgoingLight=mix(outgoingLight,veil*vec3(.714,.671,.949),.39*cover);
        outgoingLight=min(outgoingLight,diffuseColor.rgb*2.36+vec3(.268+.28*pupil));
        #include <opaque_fragment>`);
  };
}

const calls=['Bow','Whistle','Twitch'];
const move=new T.Vector3(),turn=new T.Quaternion(),gaze=new T.Euler(0,0,0,'YXZ');
export function actionPose(b,clip,seconds,mix=1){
  for(const {joint,key,channel} of clip.tracks){
    const target=b[joint][key],values=channel.evaluate(seconds);
    if(mix===1)target.fromArray(values);
    else if(key==='position')target.lerp(move.fromArray(values),mix);
    else target.slerp(turn.fromArray(values),mix);
  }
}

export function featheredFriend(parent,source,f){
  const {mesh,b}=animal(parent,source.model,'Moon owlet');
  const signals=new T.Vector2(),{clips}=source;
  down(mesh.material,signals,f.tone);
  mesh.position.copy(f.home);mesh.scale.setScalar(f.size);mesh.rotation.y=f.yaw;
  mesh.visible=false;
  const pose=(t,distant)=>{
    mesh.geometry=distant?source.far:source.high;
    const {phase:a,awake:w,look,tilt}=f;
    const time=t-(f.called??-20),greeting=t-f.greet;
    const reply=bump(time,.23,.15)+.71*bump(time,.698,.178);
    const blink=1-smoothstep(Math.abs(sin(.357*a)),.019,.122);
    signals.set(Math.max(blink,bump(time,.32,.061)),Math.min(1,w*.56+reply*.44));
    actionPose(b,clips.Moonlight,(t+.37*f.seed)%clips.Moonlight.duration);
    if(greeting>=0&&greeting<clips.Notice.duration){
      actionPose(b,clips.Notice,greeting,smoothstep(greeting,0,.15)*smoothstep(clips.Notice.duration-greeting,0,.26));
    }
    if(time>=0&&f.count){
      const clip=clips[calls[(f.count-1)%3]];
      if(time<clip.duration)actionPose(b,clip,time,smoothstep(time,0,.099)*smoothstep(clip.duration-time,0,.19));
    }
    // Live gaze is relative to each authored pose. Share the turn through
    // the breast and ruff so a sudden head turn never pulls on the wing.
    const yaw=.359*look,nod=.403*clamp(tilt,-.56,.56);
    b.Breast.quaternion.premultiply(turn.setFromEuler(gaze.set(.036*nod,.228*yaw,0)));
    b.Crop.quaternion.premultiply(turn.setFromEuler(gaze.set(.23*nod,.27*yaw,0)));
    b.Ruff.quaternion.premultiply(turn.setFromEuler(gaze.set(.418*nod,.315*yaw,0)));
    b.Head.quaternion.premultiply(turn.setFromEuler(gaze.set(.316*nod,.187*yaw,0)));
    mesh.visible=true;
  };
  return {mesh,pose};
}
