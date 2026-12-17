// Snow banks, pressed trails and sky-facing crystal grains. The shared
// marks map is terrain-anchored, so shadows stay put in stereo and turns.
import * as T from 'three';
import {canopyLight,trail} from './ranges.js?v=rooted57';
import {gardenHeight,layers} from './botanic-ground.js';
import {V,C,sin,cos,hypot,abs,min,max,s,lerp,height,pathGap,obstacles} from './frost-plan.js?v=rooted57';

function shadows(art){
  const n=art.low?768:1024;
  const scale=n/224,pixels=new Uint8Array(n*n).fill(255);
  const tex=new T.DataTexture(pixels,n,n,T.RedFormat);
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  art.stamp=(x,z,width,strength)=>{
    const cx=(x+112)*scale-.5,cz=(z+117)*scale-.5,r=max(1.32,width*scale);
    const first=max(0,Math.ceil(cx-r)),last=min(n-1,Math.floor(cx+r));
    for(let j=max(0,Math.ceil(cz-r));j<=min(n-1,cz+r);j++)for(let k=first;k<=last;k++){
      const f=max(0,1-((k-cx)**2+(j-cz)**2)/(r*r)),i=j*n+k;
      pixels[i]=min(pixels[i],255*(1-strength*f*f));
    }
  };
  return tex;
}

function snow(art,state){
  const mat=new T.MeshStandardMaterial({roughness:.834});
  const source=art.grass,slate=art.riverArt?.granite||source,prints=shadows(art);
  Object.assign(mat,{source,slate,prints});
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{snow:{value:source},rock:{value:slate},
      shade:{value:prints},clock:state.clock,starlight:state.night});
    const prefix='varying vec3 bank,groundPoint,slope;\n';
    shader.vertexShader=prefix+'attribute vec3 drift;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nbank=drift;groundPoint=position;slope=normal;');
    shader.fragmentShader=prefix+'uniform float clock,starlight;\nuniform sampler2D snow,rock,shade;\n'+layers+
      shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=groundPoint.xz;
        vec3 n=normalize(slope),w=angles(n);
        float cloud=texture2D(snow,turn(p)*.067).g;
        vec2 rippleUV=.241*p+.011*cloud;
        float fold=texture2D(snow,rippleUV).g;
        float dust=texture2D(snow,.627*turn(p)+vec2(.004,.011)*fold).r;
        float grain=texture2D(snow,p*2.137+.0031*dust).r;
        vec3 stone=overlap(rock,groundPoint*.234,w);
        float bed=dot(stone,vec3(.297,.594,.109));
        float trail=clamp(bank.y+.731*(fold-.69)+.407*(dust-.76),0.,1.);
        float raised=smoothstep(.121,.389,trail)*(1.-smoothstep(.439,.693,trail));
        float worn=smoothstep(.346,.719,trail);
        float road=smoothstep(.51,.711,trail);
        float slopeSnow=n.y+.51*(bed-.09)+.211*(fold-.731);
        float bare=1.-smoothstep(.701,.861,slopeSnow);
        float deep=clamp(.5*bank.z+.791*cloud+.131*(fold-.7),0.,1.);
        vec3 shadeIce=mix(vec3(.283,.486,.813),vec3(.941,.992,1.071),deep);
        vec3 powder=shadeIce*(.571+.419*fold+.171*grain+.171*(dust-.841));
        vec3 granite=vec3(.317,.537,.857)*(.133+2.683*bed);
        vec3 wind=mix(powder,granite,bare*.911);
        vec3 lane=mix(vec3(.28,.511,.78),vec3(.431,.737,.841),.791*cloud);
        lane*=.68+fold*.317+.234*min(.327,bed)+grain*.074;
        vec3 color=mix(wind,lane,worn*.831);
        color+=raised*vec3(.171,.164,.119);
        float mark=texture2D(shade,(p+vec2(112.,117.))/224.).r;
        diffuseColor.rgb=color*(.203+.791*bank.x)*mark;

      `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        // Use filtered neighbouring texels instead of a two-by-two
        // fragment derivative for the fine, high-contrast snow surface.
        vec2 grainSlope=vec2(textureOffset(snow,rippleUV,ivec2(2,0)).g,
          textureOffset(snow,rippleUV,ivec2(0,2)).g)-fold;
        float nearRipple=1.-smoothstep(9.,25.,length(vViewPosition));
        vec3 tilt=vec3(grainSlope.x,0.,grainSlope.y)*nearRipple*mix(1.09,.683,road);
        normal=normalize(normal-mat3(viewMatrix)*tilt);`)
      .replace('#include <opaque_fragment>',`
        vec2 scale=p*103.;
        float micro=1.-smoothstep(.371,1.657,length(fwidth(scale))*.71);
        float cell=fract(sin(dot(floor(scale),vec2(.811,171.261)))*531.471);
        float lens=1.-smoothstep(.13,.51,length(fract(scale)-.5));
        float glow=lens*pow(cell,31.)*pow(.5+.5*sin(clock*1.531+scale.y*.41),3.);
        outgoingLight+=micro*glow*vec3(.731,.871,1.);
        float sheen=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),4.);
        outgoingLight+=.063*sheen*worn*vec3(.467,.847,1.)+.057*color*(1.-starlight*.77);
        #include <opaque_fragment>`);
  };
  return mat;
}

export function powder(parent,art,state){
  const {grass,low}=art,n=low?198:262;
  // Keep the dense sample interval on the old bridge. Distribute a
  // second band evenly over the skating pond, trails and palace garden.
  const field=new T.PlaneGeometry(2,2,n,n);
  const p=field.attributes.position;
  const stretch=u=>{
    const t=abs(u);
    return Math.sign(u)*(t<.213?t*73.7:t<.829?15.6981+(t-.213)*112.3:84.8749+(t-.829)*159);
  };
  const attr=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const x=stretch(p.getX(i)),z=-5-stretch(p.getY(i)),r=hypot(x,z+5);
    p.setXYZ(i,x,height(x,z),z);
    const old=r<25?trail(x,z):0;
    let shade=r<32?canopyLight(x,z,true):1;
    if(r>19){
      for(const [tx,tz,w] of obstacles){
        const d=(x-tx-.271*w)**2+(z-tz+.28*w)**2;
        if(d>17*w*w)continue;
        shade=min(shade,.391+.609*s(d,.14,16*w*w));
      }
    }
    const wave=.171*cos(x*.631-z*.327)+.191*sin(z*.917+x*.419);
    const path=1-s(pathGap(x,z),.63,2.381+wave);
    const ridge=max(old,s(r,8.71,21.17)*path);
    const frost=.571+.131*sin(x*.39+.477*z)+.181*cos(x*.437-z*.191)+.067*sin(x*1.131+z*1.546);
    attr[i*3]=shade;attr[i*3+1]=ridge;attr[i*3+2]=frost;
  }
  field.deleteAttribute('uv');
  field.setAttribute('drift',new T.BufferAttribute(attr,3));field.computeVertexNormals();
  art.at=gardenHeight(field,n);
  grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.setScalar(1);
  grass.anisotropy=low?3:7;grass.needsUpdate=true;
  const m=new T.Mesh(field,snow(art,state));m.name='Rime and powder';m.receiveShadow=true;parent.add(m);
}
