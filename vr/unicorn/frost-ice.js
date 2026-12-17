// Ice has a silvered back surface, embedded fissures and narrow rainbow
// highlights. The sky and snow maps are shared with the rest of the scene.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,abs,sin,cos} from './frost-plan.js?v=forest45';

export const blue=C(0x387bc1),frozen=C(0x7ecbea),snow=C(0xf3fbff),deep=C(0x244083),teal=C(0x66e5da);
export function iceMaterial({sky,grass,riverArt},state,power){
  const mat=new T.MeshStandardMaterial({
    vertexColors:true,roughness:.196,metalness:.19,side:T.DoubleSide,flatShading:true
  });
  mat.onBeforeCompile=shader=>{
    shader.uniforms.iceSky={value:sky};shader.uniforms.iceSnow={value:grass};
    shader.uniforms.stone={value:riverArt?.granite||grass};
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
      uniform sampler2D iceSky,iceSnow,stone;
      uniform float clock,moon,power;
      vec3 reflectionInIce(vec3 ray){
        float a=atan(ray.x,-ray.z);
        return texture2D(iceSky,vec2(.5+.151*a,clamp(.46+.451*ray.y,.04,.97))).rgb;
      }
      vec2 layers(vec3 p){
        vec2 q=vec2(p.x*.791+p.z*.537,p.y*.69+p.z*.199-p.x*.13);
        float cloud=texture2D(iceSnow,q*.381).g;
        vec3 stratum=texture2D(stone,q*.23+cloud*.031).rgb;
        vec3 shift=texture2D(stone,vec2(q.y,-q.x)*.57+stratum.g*.071).rgb;
        float vein=abs(stratum.g+.239*shift.r-.081);
        float line=1.-smoothstep(.001,.013+fwidth(vein)*.21,vein);
        return vec2(line,clamp(.67*cloud+stratum.r+shift.r*.37,0.,1.));
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 sight=normalize(glacier-cameraPosition);
      vec3 norm=normalize(inverseTransformDirection(normal,viewMatrix));
      vec3 refracted=refract(sight,norm,.746);
      vec3 reflected=reflect(sight,norm);
      vec3 back=glacier+refracted*(.94+.34*cos(glacier.y*1.74));
      vec3 glow=reflectionInIce(refracted);
      float rim=pow(1.-min(1.,abs(dot(sight,norm))),3.);
      vec2 crack=layers(back);
      float fault=crack.x;
      float fine=1.-smoothstep(.19,.94,length(fwidth(glacier)));
      float cloud=crack.y;
      vec3 body=diffuseColor.rgb*(.011+.677*cloud+.153*glow);
      vec3 sky=reflectionInIce(reflected);
      float flash=pow(max(0.,dot(reflected,normalize(vec3(.24,.27,-.91)))),37.);
      vec3 glint=.16+.124*cos(glacier.y*.361+clock*.64+vec3(.12,2.31,4.1));
      outgoingLight=body+outgoingLight*.287+diffuseColor.rgb*(.27+.071*fault*fine);
      outgoingLight+=sky*(.16+.63*rim)+vec3(.828,.914,1.)*(flash*.91+rim*.341);
      outgoingLight+=glint*(.47*rim+.413*fault*fine+.214*cloud);
      outgoingLight+=power*glint*(1.3+.81*sin(glacier.y*.61-clock*2.61));
      outgoingLight+=vec3(.131,.253,.267)*max(0.,cloud-.64)*fine;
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
