// Ice has a silvered back surface, embedded fissures and narrow rainbow
// highlights. The sky and snow maps are shared with the rest of the scene.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,abs,sin,cos} from './frost-plan.js?v=forest45';

export const blue=C(0x387bc1),frozen=C(0x7ecbea),snow=C(0xf3fbff),deep=C(0x244083),teal=C(0x66e5da);
export function iceMaterial({sky,grass},state,power){
  const mat=new T.MeshStandardMaterial({
    vertexColors:true,roughness:.196,metalness:.19,side:T.DoubleSide,flatShading:true
  });
  mat.onBeforeCompile=shader=>{
    shader.uniforms.iceSky={value:sky};shader.uniforms.iceSnow={value:grass};
    shader.uniforms.clock=state.clock;shader.uniforms.moon=state.night;
    shader.uniforms.power=power||{value:0};
    const prefix='varying vec3 glacier;\n';
    shader.vertexShader=prefix+shader.vertexShader.replace(
      '#include <project_vertex>',`vec4 g=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          g=instanceMatrix*g;
        #endif
        glacier=(modelMatrix*g).xyz;
        #include <project_vertex>`);
    shader.fragmentShader=prefix+`
      uniform sampler2D iceSky,iceSnow;
      uniform float clock,moon,power;
      vec3 reflectionInIce(vec3 ray){
        float a=atan(ray.x,-ray.z);
        return texture2D(iceSky,vec2(.5+.151*a,clamp(.46+.451*ray.y,.04,.97))).rgb;
      }
      float layers(vec3 p){
        vec2 q=p.xz+p.y*vec2(.43,.66);
        float slope=texture2D(iceSnow,q*.163).g;
        return .5+.5*sin(6.*q.x+5.43*q.y+2.017*p.y+2.43*slope+.61*sin(p.z*8.));
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 sight=normalize(glacier-cameraPosition);
      vec3 norm=normalize(inverseTransformDirection(normal,viewMatrix));
      vec3 refracted=refract(sight,norm,.746);
      vec3 reflected=reflect(sight,norm);
      vec3 back=glacier+refracted*(.94+.34*cos(glacier.y*1.74));
      vec3 glow=reflectionInIce(refracted);
      float rim=pow(1.-min(1.,abs(dot(sight,norm))),3.);
      float fault=pow(layers(back),19.);
      float fine=1.-smoothstep(.19,.94,length(fwidth(glacier)));
      float cloud=layers(glacier*.37);
      vec3 body=diffuseColor.rgb*(.27+.216*cloud+.161*glow);
      vec3 sky=reflectionInIce(reflected);
      float flash=pow(max(0.,dot(reflected,normalize(vec3(.24,.27,-.91)))),37.);
      vec3 glint=.16+.124*cos(glacier.y*.361+clock*.64+vec3(.12,2.31,4.1));
      outgoingLight=body+outgoingLight*.287+diffuseColor.rgb*(.27+.071*fault*fine);
      outgoingLight+=sky*(.16+.63*rim)+vec3(.828,.914,1.)*(flash*.91+rim*.341);
      outgoingLight+=glint*(.41*rim+.71*fault*fine+.126*cloud);
      outgoingLight+=power*glint*(1.3+.81*sin(glacier.y*.61-clock*2.61));
      outgoingLight*=1.-moon*.133;
      #include <opaque_fragment>`);
  };
  return mat;
}
// Rows make explicit facets at the shoulder and point of each crystal.
export function crystal(b,p,r,h,start=blue,end=frozen,n=6,lean=0){
  const rings=[[.03,.801],[-.01,.937],[.081,1],[.754,.817],[.867,.69],[1,.009]];
  b.sheet(n,rings.length-1,(u,v)=>{
    const [t,k]=rings[Math.round(v*(rings.length-1))];
    const a=TAU*u;
    const q=V(r*k*cos(a)+lean*t,h*t,r*k*sin(a)).add(p);
    return [q,start.clone().lerp(end,t).multiplyScalar(.69+.221*sin(3*a+.17)+.166*t)];
  },true);
}
export function snowflake(radius=1){
  const b=new Bed();
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    const branch=(t,d=0)=>V(cos(a)*t-sin(a)*d,sin(a)*t+cos(a)*d,0).multiplyScalar(radius);
    b.tube(t=>branch(t),t=>(.063-.029*t)*radius,frozen,snow,6,4);
    for(const k of [-1,1]){
      for(const r of [.34,.61]){
        b.tube(t=>branch(r+.157*t,.207*k*t),t=>(.039-.017*t)*radius,frozen,snow,5,3);
      }
    }
    b.ellipse(branch(.944),V(.069,.071,.057).multiplyScalar(radius),snow,6,4);
  }
  b.ellipse(V(),V(.19,.19,.116).multiplyScalar(radius),frozen,11,6);
  return b.geometry();
}
