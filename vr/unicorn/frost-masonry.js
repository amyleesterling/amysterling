// Snow is packed in courses. Rolled lips catch the blue sky and soften
// the join between blocks. Every block here goes into one draw call.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {layers} from './botanic-ground.js';
import {V,C,sin,cos,PI,TAU,seed} from './frost-plan.js?v=rooted57';

const gold=0xffc25f,wine=0x862a4e,powder=0xfff7fc,rose=0xf64d6f,aqua=0x298783;
function snowPack(art){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.81,vertexColors:true});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.frost={value:art.grass};
    const prefix='varying vec3 stone,slope;\n';
    shader.vertexShader=prefix+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nstone=position;slope=normal;');
    shader.fragmentShader=prefix+'uniform sampler2D frost;\n'+layers+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec3 p=stone*.714;
        vec3 w=angles(normalize(slope));
        float grain=overlap(frost,p,w).g;
        float snow=overlap(frost,p*.351,w).r;
        diffuseColor.rgb*=.361+.571*grain+.313*snow;
        diffuseColor.rgb+=vec3(.071,.143,.19)*(grain-.741);
      `).replace('#include <opaque_fragment>',`
        float ice=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
        outgoingLight+=diffuseColor.rgb*vec3(.071,.083,.101)*ice;
        #include <opaque_fragment>`);
  };
  return mat;
}
export function masonry(art){
  const b=new Bed(),rand=seed(27311),{low}=art;
  const profile=[[-1,.004,.67],[-1,.937,.711],[-.879,1,.891],[.831,1,.991],[1,.941,1.13],[1,.004,1.19]];
  function block(color,x,y,z,w,h,d,a){
    const hw=w*.501,hd=d*.501,q=rand(.119,.227),offset=rand(-.011,.011);
    const rim=[[1,-1+q],[1,1-q],[1-q*hd/hw,1],[-1+q*hd/hw,1],[-1,1-q],[-1,-1+q],
      [-1+q*hd/hw,-1],[1-q*hd/hw,-1]];
    const top=color.isColor?color:C(color);
    b.sheet(8,5,(u,v)=>{
      const [dx,dz]=rim[Math.round(8*u)%8];
      const [height,scale,tint]=profile[Math.round(5*v)];
      const l=dx*hw*scale,r=dz*hd*scale;
      const p=V(x+cos(a)*l+sin(a)*r,y+h*.49*height+offset*dx*dz,z+cos(a)*r-sin(a)*l);
      return [p,top.clone().multiplyScalar(tint)];
    },true);
  }
  return {
    block,
    finish(parent){
      const m=b.build(parent,'Packed snow',snowPack(art));m.receiveShadow=true;
    }
  };
}

export function frostWindows(b,x,z,side,low){
  // Tall arched honey-coloured lanterns in the inward-facing facets.
  for(const j of [-1,0,1]){
    const a=side*(-.524+j*1.561);
    const point=(u,v,d=0)=>V(x+(2.061+d)*sin(a)+u*cos(a),v,z+(2.061+d)*cos(a)-u*sin(a));
    const h=2.76+.117*j;
    const arch=t=>point(.417*cos(Math.PI*t),h+.434*sin(Math.PI*t),.009);
    b.strand('gilt',gold,.077,arch,low?7:12,6);
    for(const k of [-1,0,1])b.rod('gilt',gold,point(.417*k,h-1.107,.013),
      point(.417*k,h+(k?.01:.391),.013),k?.061:.027);
    for(const d of [-1.107,-.48])b.rod('gilt',gold,point(-.434,h+d,.013),point(.434,h+d,.013),d===-.48?.024:.077);
    const pane=point(0,h-.557);
    b.block('light',0xffe3b1,pane.x,pane.y,pane.z,.827,1.096,.031,[0,a,0]);
    b.bead('light',0xffe3b1,...point(0,h).toArray(),.391,.391,.021,[0,a,0],low?10:15);
    b.bead('stone',powder,...point(0,h-1.107,.016).toArray(),.66,.161,.296,[0,a,0],low?8:14);
    const jewel=point(0,h+.381,.076);
    b.gem(side===1?aqua:rose,jewel.x,jewel.y,jewel.z,.127,.163,.071,[0,a,0]);
    for(const j of [-1,1])b.rod('stone',0xacf1ff,point(.271*j,h-1.114,.097),point(.271*j,h-1.47,.097),.071,.003,5);
  }
  const band=t=>{
    const a=t*TAU;
    return V(x+2.141*sin(a),4.161+.224*cos(a*8),z+2.141*cos(a));
  };
  b.strand('gilt',gold,.031,band,low?41:64,5);
  for(let j=0;j<8;j++){
    const p=band((j+.5)/8);
    b.gem(j%2?aqua:rose,p.x,p.y-.079,p.z,.116,.196,.116);
    b.bead('light',0xffce59,p.x,p.y-.287,p.z,.063,.067,.063,null,6);
    // Icicles taper just short of a visitor's head.
    for(let k=0;k<(low?2:4);k++){
      const a=TAU*(j+.219+k*.193)/8;
      const root=V(x+2.124*sin(a),4.701,z+2.124*cos(a));
      const tip=root.clone();tip.y-=.223+.36*(.5+.5*sin(7.31*j+k));
      b.rod('stone',0x91cde7,root,tip,.056,.006,5);
    }
  }
}

export function finishSnowman(model,art){
  // This changes only the snow and button batch on the keeper. The bell
  // bearings and the attached songbirds stay at their original sockets.
  const packed=snowPack(art);
  for(const m of model.children)if(m.material?.userData.masonry){
    m.material.dispose();m.material=packed;
  }
}
