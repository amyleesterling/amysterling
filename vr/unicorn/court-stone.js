import * as T from 'three';
import {Bed,plots} from './hollow-botany.js?v=forest45';
import {layers,relief} from './botanic-ground.js?v=pomelo49';
import {sprig,lace} from './botanic-shoots.js?v=rooted57';
import {V,C,TAU,PI,sin,cos,abs,s,max,min,seed,karst} from './court-plan.js?v=rooted57';

function coat(mat,maps,shaderText,id){
  Object.assign(mat,maps);
  mat.customProgramCacheKey=()=>id;
  const desc=Object.keys(maps).map(k=>'uniform sampler2D '+k+';').join('\n')+'\n';
  mat.onBeforeCompile=q=>{
    for(const [k,t] of Object.entries(maps))q.uniforms[k]={value:t};
    const decl='varying vec3 cliff,localN;varying vec2 marks;\n';
    q.vertexShader=decl+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       cliff=position;localN=normal;marks=uv;
       #ifdef USE_INSTANCING
         mat3 axes=mat3(instanceMatrix);
         vec3 scale=vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
         localN=normalize(axes*(normal/scale));
         cliff=(instanceMatrix*vec4(position,1.)).xyz;
       #endif
    `);
    q.fragmentShader=decl+desc+layers+q.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\nvec3 axis=angles(normalize(localN));\n'+shaderText).replace('#include <normal_fragment_maps>',relief);
  };
  return mat;
}

export function naturalStone(art){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.878,side:T.DoubleSide});
  const tex=art.riverArt;if(!tex)return mat;
  return coat(mat,{marble:tex.cliff,lichen:tex.granite},`
    vec3 cut=overlap(marble,cliff*.141,axis);
    vec3 stain=overlap(lichen,cliff*.436,axis);
    float wet=smoothstep(.273,.35,cliff.y+.13*stain.r);
    float rim=smoothstep(.557,.921,localN.y+.719*stain.r);
    float moss=smoothstep(.104,.373,stain.g+rim*.17+.091*marks.y-.076*cut.r);
    vec3 face=vec3(.761,.871,.963)*cut*(.579+2.47*stain.r);
    vec3 lichenColor=vec3(.391,.779,.287)*stain*(.871+cut.g);
    vec3 hue=mix(face,lichenColor,moss*max(.33,rim));
    hue*=.537+.463*wet;
    diffuseColor.rgb*=hue;
    float tooth=.069*dot(hue,vec3(.41,.39,.2));
  `,'karst');
}

// Preserve the detailed inlaid ornament, metal and glass. The pale
// structural solids use separate finishes for fitted block and sculpture.
export function dressStone(group,art,block=false){
  const tex=art.riverArt;if(!tex)return;
  group.traverse(o=>{
    if(!o.isMesh||!o.material?.userData.masonry)return;
    const mat=o.material;
    mat.roughness=block?.789:.671;
    if(block){
      coat(mat,{pieces:tex.ashlar,flag:tex.slate},`
        vec3 ash=overlap(pieces,cliff*.486,axis);
        vec3 top=texture2D(flag,cliff.xz*.393).rgb;
        float up=smoothstep(.871,.946,abs(localN.y));
        vec3 paint=mix(ash*2.016,top*3.87,up);
        diffuseColor.rgb*=paint;
        float tooth=.0067*paint.r;
      `,'ashlar');
    }else{
      coat(mat,{vein:tex.marble},`
        vec3 pattern=overlap(vein,cliff*.823,axis);
        float luma=dot(pattern,vec3(.261,.517,.222));
        float wet=.64+.36*smoothstep(.092,.817,cliff.y+luma*.19);
        diffuseColor.rgb*=vec3(.657,.749,.819)*(.267+1.76*luma)*wet;
        float tooth=.0086*luma;
      `,'white-marble');
    }
  });
}

// Each limestone stack is a cluster of eroded split strata, with an
// undercut at the water line, fluting and a separate broken cap.
function escarpment(level){
  const r=seed(379118),b=new Bed(),ivy=new Bed();
  for(let j=0;j<5;j++){
    const theta=2.39996*j,extent=j?r(.493,.671):0;
    const rx=j?r(.247,.411):.574,rz=rx*r(.816,1.061);
    const high=j?r(.671,1.481):2.187;
    const slots=r(.731,1.761),offset=r(0,TAU);
    const face=(u,t)=>{
      const a=TAU*u,ca=cos(a),sa=sin(a);
      const round=1/Math.pow(ca**4+sa**4,.197);
      const stratum=.067*sin(18.11*t-.316*ca)+.081*sin(27.61*t+.513*sa);
      const flutes=.071*cos(8*a+4.41*t)+.147*sin(5*a+.963*t);
      const crack=.253*max(0,cos(3*a+.57*t+offset))**9;
      const top=1-s(t,.871,.999);
      const radius=round*top*(.961+stratum+flutes-crack)*(1-.129*t);
      const lean=.116*sin(5.17*t+offset)+.081*t;
      const flake=.061*sin(3*a+slots)+.039*cos(6*a);
      const y=(high+.43)*min(.961,t)-.43+.091*ca*top*(1-t)+(.131*ca-.097*sa+flake)*top*(.17+t);
      const x=extent*cos(theta)+rx*(radius*ca+lean);
      const z=extent*sin(theta)+rz*(radius*sa-.447*t+.131*cos(7.73*t));
      const shade=(.451+.611*s(t,.061,.876))*(.949+.81*stratum-1.27*crack);
      return [V(x,y,z),C(j%2?0xfce4cf:0xf6ece2).multiplyScalar(shade),0,u,t];
    };
    b.sheet(level?(j?15:24):(j?8:11),level?(j?17:26):(j?8:12),face,true);
    const count=level?(j?13:31):j?4:9;
    for(let k=0;k<count;k++){
      const u=(k+offset)*.618034,v=.791+.119*r(),a=u*TAU;
      const q=face(u,v-.033)[0];
      q.add(V(.011*cos(a),.043,.011*sin(a)));
      const drop=r(.131,.317);
      sprig(ivy,q,a,.147,-drop,.296,k%2,{level,roll:.319*sin(a),curl:.14,tint:0x8ebe61,wind:.137});
    }
  }
  return [b.geometry(),ivy.geometry()];
}
export function gardens(root,art,state){
  const batch=plots(root),dry=naturalStone(art),living=lace(art,state),r=seed(932816);
  const poses=karst.map(([x,z,k])=>{
    art.press(x,z,k*1.614,.781);
    const h=k*r(1.161,2.317);
    return [x,art.yAt(x,z),z,[k,h,k],r(0,TAU),r()<.393?0xe0e4dd:0xfff7eb];
  });
  const split=art.low?13:21;
  for(const level of [0,1]){
    const [stone,ivy]=escarpment(level);
    const far=level?split:art.low?71:99,near=level?0:split;
    batch.add('Scholar stones',stone,dry,poses,far,near);
    batch.add('Stonecrop',ivy,living,poses,far,near);
  }
  return batch.update;
}
