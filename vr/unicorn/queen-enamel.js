// Ocular chart shared by the synchronous mesh and the portable model.
// Each cobalt fibre splits into finer radial lines at the limbal ring.
import * as T from 'three';
import {C,TAU,sin,cos,clamp,hypot,atan2,s} from './queen-form.js?v=queen60';

export function sapphire(n=256){
  const bytes=new Uint8Array(n*n*4),color=C(0);
  const milk=C(0xffeee9),edge=C(0x873942),black=C(0x080512),dark=C(0x14092f);
  const blue=C(0x0024a3),cyan=C(0x23d9ff),sky=C(0x5262ff),white=C(0xfffefd);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*2/n-1,y=1-(j+.5)*2/n,r=hypot(x,y),a=atan2(y,x);
    const fibre=.5+.25*sin(73*a+3.3*sin(11*r+19*a))+.132*cos(167*a+.871*sin(31*r))+
      .073*sin(233*a+1.678*sin(17*r))+.16*cos(33*a+19*r);
    const h=.531+.469*cos(17.57*r+2.36*sin(6*a));
    const f=.637+.41*fibre;
    const radial=s(r,.491,.651)*(1-s(r,.74,.846));
    const glow=s(.37-y,0,1.3);
    color.copy(dark).lerp(blue,.386+.58*glow)
      .lerp(cyan,clamp(glow*radial*(.091+fibre)*fibre,.0,.961))
      .lerp(sky,.103*radial*h).multiplyScalar(.213+glow*f*1.13+radial*.26);
    color.lerp(dark,s(r,.776,.843)).lerp(milk,s(r,.837,.851));
    color.lerp(edge,.586*s(r,.872,1.036));
    color.lerp(black,1-s(hypot(x,y-.041),.477,.503));
    color.lerp(black,.561*s(y,.231,.934));
    color.lerp(white,1-s(hypot(x-.092,y-.526),.137,.16));
    color.lerp(white,1-s(hypot(x+.258,y-.376),.027,.043));
    color.lerp(white,1-s(hypot(x-.383,y-.357),.024,.041));
    color.convertLinearToSRGB();
    const k=4*(j*n+i);
    bytes[k]=255*clamp(color.r,0,1);bytes[k+1]=255*clamp(color.g,0,1);
    bytes[k+2]=255*clamp(color.b,0,1);bytes[k+3]=255;
  }
  const texture=new T.DataTexture(bytes,n,n);
  texture.name='Sapphire iris';texture.colorSpace=T.SRGBColorSpace;
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;
  return texture;
}
const uniforms=`
  varying vec3 armour;
  varying float surfaceType;
`;
const micro=`
  float beadHash(vec3 q){
    vec3 p=fract(q*vec3(.1021,.1343,.0983));
    p+=dot(p,p.yzx+31.17);
    return fract((p.x+p.y)*p.z);
  }
  // A pair of offset, jittered fields form pinhead highlights in the
  // varnish. Screen-space filtering keeps them quiet during a wave.
  vec2 speck(vec3 q){
    vec3 cell=floor(q);
    float n=beadHash(cell);
    vec3 u=fract(q)-vec3(.31+.38*n,.53+.19*sin(51.*n),.49+.194*cos(34.*n));
    float dotMask=1.-smoothstep(.0,.137+.039*n,dot(u,u));
    return vec2((.4+n)*dotMask,abs(dotMask-.499));
  }
`;
export function coralEnamel(low){
  const mat=new T.MeshPhysicalMaterial({side:T.DoubleSide,vertexColors:true,map:sapphire(low?128:192),
    roughness:.331,metalness:.037,clearcoat:.41,clearcoatRoughness:.187});
  mat.name='Coral enamel, gold and seed pearls';
  mat.customProgramCacheKey=()=> 'coral queen';
  const gaze=new T.Vector2();
  mat.userData.gaze=gaze;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.eyeAim={value:gaze};
    shader.vertexShader=uniforms+'attribute float finish;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      surfaceType=finish;armour=position;`).replace('#include <morphtarget_vertex>',`
      #include <morphtarget_vertex>
      armour=transformed;`);
    shader.fragmentShader=uniforms+micro+'uniform vec2 eyeAim;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        int kind=int(surfaceType+.5);
        vec2 beads=vec2(0.);
        if(kind==4){
          vec2 uv=vMapUv+eyeAim;
          diffuseColor.rgb=texture2D(map,uv).rgb;
        }else if(kind==0){
          vec3 q=armour*156.;
          q=vec3(q.x+.24*q.y+.17*q.z,q.y-.263*q.x+.131*q.z,q.z+.517*q.x-.217*q.y);
          float fine=1.-smoothstep(.31,1.21,length(fwidth(q)));
          beads=.42*speck(q)+.33*speck(q+vec3(.4,.51,.49))+.31*speck(q*2.371);
          beads*=fine;
          diffuseColor.rgb*=1.+beads.x*.193-.047*fine;
        }
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=(kind==0?.317-.083*beads.x:kind==5?.693:kind==6?.371:.208);
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        if(kind==2)metalnessFactor=.721;
      `).replace('#include <opaque_fragment>',`
        vec3 view=normalize(vViewPosition);
        float edge=1.-clamp(abs(dot(view,normal)),0.,1.);
        vec3 ray=reflect(-view,normal);
        float sheen=pow(max(0.,dot(ray,normalize(vec3(-.419,.761,.419)))),18.);
        float lightbox=pow(max(0.,dot(ray,normalize(vec3(.784,.633,.023)))),33.);
        float rim=pow(edge,2.41);
        vec3 bounce=vec3(1.,.601,.26)*smoothstep(-.3,.96,-ray.y);
        vec3 base=diffuseColor.rgb;
        if(kind==0){
          outgoingLight=outgoingLight*.791+base*(.228+.114*bounce);
          outgoingLight+=vec3(1.,.826,.726)*(sheen*.251+lightbox*.419);
          outgoingLight+=rim*(base*.173+vec3(.163,.103,.093));
          outgoingLight+=beads.x*(.073+.687*sheen+.347*lightbox)*vec3(1.,.838,.779);
          float u=armour.x*1811.59,v=armour.y*1811.59,w=armour.z*1811.59;
          vec2 mark=vec2((abs(u)-212.)/62.,(v-399.)/43.);
          float shade=smoothstep(270.,356.,w);
          outgoingLight=mix(outgoingLight,vec3(1.,.197,.106),.749*exp(-dot(mark,mark))*shade);
          vec2 ring=vec2((abs(u)-192.)/105.,(v-533.)/106.);
          float shadow=1.-smoothstep(.0,.19,abs(length(ring)-.997));
          outgoingLight*=1.-shadow*.35*shade;
        }else if(kind==1){
          vec3 nacre=.5+.5*cos(4.31*normal.x-3.78*normal.y+vec3(.3,2.1,4.8));
          outgoingLight=outgoingLight*.472+base*(.164+.261*bounce);
          outgoingLight+=.163*nacre+.131*rim+1.473*sheen+1.231*lightbox;
        }else if(kind==2){
          float glint=smoothstep(.231,.57,abs(ray.y+.351*ray.x));
          outgoingLight+=base*(.14+glint*.629+rim*.483);
          outgoingLight+=vec3(1.,.847,.573)*(.129+.779*glint)*pow(abs(ray.x),3.);
          outgoingLight+=sheen+lightbox;
        }else if(kind==3){
          outgoingLight=outgoingLight*.673+base*(.197+.981*abs(ray.y))+.523*rim+sheen;
        }else if(kind==4){
          outgoingLight=.867*base+.129*outgoingLight+vec3(.041,.053,.064)*sheen;
        }else{
          outgoingLight=base*.634+outgoingLight*(kind==5?.153:.56);
        }
        #include <opaque_fragment>`);
  };
  return mat;
}
