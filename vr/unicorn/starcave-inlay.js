// Fired cobalt, brass thread and small pearls. The same visual language
// identifies objects a visitor can play from across the cave.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
const gold=C(0xffbe53),champagne=C(0xffe8a3),snow=C(0xfffaf4);

export function starglass(){
  const mat=new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.249,metalness:.227
  });
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 inlay;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n inlay=position;');
    shader.fragmentShader='varying vec3 inlay;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 gaze=normalize(vViewPosition);
      vec3 gloss=normalize(inverseTransformDirection(reflect(-gaze,normal),viewMatrix));
      float edge=pow(1.-clamp(dot(normal,gaze),0.,1.),2.7);
      float window=exp(-abs(gloss.y-.133+.117*sin(gloss.z*3.28))*19.);
      float sun=pow(max(0.,dot(gloss,normalize(vec3(-.73,.46,.512)))),18.);
      float band=.5+.5*cos(63.*inlay.y+3.19*sin(13.*inlay.x+2.93*gloss.z));
      vec3 pearl=.67+.33*cos(4.6*gloss.y+vec3(1.31,3.02,4.93)+1.4*band);
      float brightness=dot(diffuseColor.rgb,vec3(.33,.61,.06));
      float ink=1.-smoothstep(.025,.121,brightness);
      float gleam=.321*edge+.423*window+.581*sun;
      outgoingLight*=.704-.233*ink+.114*band;
      outgoingLight+=diffuseColor.rgb*(.373-.257*ink);
      outgoingLight+=pearl*gleam*mix(.411,.157,ink);
      #include <opaque_fragment>`);
  };
  return mat;
}

export function bezel(b,r,z,hue,low){
  const xy=(angle,width,depth=z)=>V(width*Math.sin(angle),width*Math.cos(angle),depth);
  const count=low?8:12;
  for(let i=0;i<count;i++){
    const angle=TAU*i/count;
    const bead=xy(angle,.976*r,z+.026*r);
    b.ellipse(bead,V(.049,.049,.056).multiplyScalar(r),i%2?hue:snow,low?5:7,low?3:5);
  }
  b.tube(t=>xy(TAU*t,(.906+.042*Math.sin(t*TAU*count))*r),.018*r,gold,champagne,
    low?4:6,low?32:72);
}
