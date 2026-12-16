import * as T from 'three';
import {woodland} from './living-forest.js?v=forest45';
import {Bed,plots} from './hollow-botany.js?v=forest45';
import {canopyLight,trail} from './ranges.js?v=forest45';
import {V,C,sin,cos,hypot,abs,PI,TAU,min,max,s,lerp,seed,height,pathGap,trees,crags,obstacles,rink,cove} from './frost-plan.js?v=forest45';
import {crystal,iceMaterial,snow,frozen,deep,blue,teal} from './frost-ice.js?v=forest45';

function powder(parent,{grass,low},state){
  const n=low?176:236;
  const field=new T.PlaneGeometry(2,2,n,n);
  const p=field.attributes.position,uv=field.attributes.uv;
  const stretch=u=>Math.sign(u)*(abs(u)<.411?abs(u)*63:25.893+(abs(u)-.411)*155);
  const attr=[];
  for(let i=0;i<p.count;i++){
    const x=stretch(p.getX(i)),z=-5-stretch(p.getY(i)),r=hypot(x,z+5);
    const y=height(x,z);
    p.setXYZ(i,x,y,z);uv.setXY(i,.324*x,.324*z);
    const old=r<25?trail(x,z):0;
    let shade=r<32?canopyLight(x,z,true):1;
    if(r>19){
      for(const [tx,tz,w] of obstacles){
        const d=(x-tx-.471*w)**2+(z-tz+.38*w)**2;
        if(d>17*w*w)continue;
        shade=min(shade,.391+.609*s(d,.14,16*w*w));
      }
    }
    const wave=.17*cos(x*.631-z*.327)+.19*sin(z*.917+x*.419);
    const path=1-s(pathGap(x,z),.671,2.13+wave);
    const ridge=max(old,s(r,12.1,22.3)*path);
    const frost=.567+.13*sin(x*.39+.477*z)+.18*cos(x*.437-z*.191)+.061*sin(x*1.131+z*1.546);
    attr.push(shade,ridge,frost);
  }
  field.setAttribute('drift',new T.Float32BufferAttribute(attr,3));
  field.computeVertexNormals();
  grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.setScalar(1);
  grass.anisotropy=low?3:7;grass.needsUpdate=true;
  const material=new T.MeshStandardMaterial({map:grass,bumpMap:grass,bumpScale:.071,roughness:.79});
  material.onBeforeCompile=shader=>{
    shader.uniforms.clock=state.clock;shader.uniforms.starlight=state.night;
    const prefix='varying vec3 bank,groundPoint;\n';
    shader.vertexShader=prefix+'attribute vec3 drift;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nbank=drift;groundPoint=position;');
    shader.fragmentShader=prefix+'uniform float clock,starlight;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec3 hue=mix(vec3(.54,.638,.79),vec3(1.01,1.01,1.12),bank.z);
        hue=mix(hue,vec3(.329,.68,.911),bank.y*.541);
        float trace=smoothstep(.61,.88,bank.y)*(1.-smoothstep(.88,.94,bank.y));
        diffuseColor.rgb*=hue*bank.x;
        diffuseColor.rgb+=vec3(.041,.051,.09)*bank.x+.081*trace;
      `).replace('#include <opaque_fragment>',`
        vec2 grain=groundPoint.xz*91.;
        float micro=1.-smoothstep(.46,2.3,length(fwidth(grain)));
        float speck=fract(sin(dot(floor(grain),vec2(.81,171.261)))*531.471);
        float glint=pow(speck,49.)*pow(.5+.5*sin(clock*1.89+grain.y*.21),2.);
        outgoingLight+=micro*glint*vec3(.83,.957,1.);
        float sheen=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
        outgoingLight+=.096*sheen*bank.y*vec3(.421,.79,1.);
        #include <opaque_fragment>`);
  };
  const m=new T.Mesh(field,material);m.name='Rime and powder';m.receiveShadow=true;parent.add(m);
}

function needles(){
  const b=new Bed(),r=seed(813);
  for(let j=0;j<7;j++){
    const a=2.39*j;
    const d=r(.21,.68),h=r(.231,.893);
    b.sheet(1,3,(u,v)=>{
      const w=(u-.5)*.071*(1-.99*v*v),l=v*v*d;
      return [V(cos(a)*l-sin(a)*w,v*h-.113,sin(a)*l+cos(a)*w),deep.clone().lerp(frozen,v*.91)];
    });
  }
  for(let j=0;j<3;j++){
    const a=j*TAU/3;
    b.ellipse(V(.191*cos(a),.311,.191*sin(a)),V(.081,.087,.081),C(j?0xca3568:0xffcf8e),6,4);
  }
  return b.geometry();
}
function cliff(){
  const b=new Bed();
  const rows=[[-.417,1,deep],[.18,.93,blue],[.591,.81,frozen],[.711,.821,snow],[.83,.627,snow],[.931,.009,snow]];
  b.sheet(11,rows.length-1,(u,v)=>{
    const a=TAU*u,[y,width,color]=rows[Math.round(v*(rows.length-1))];
    const d=width*(.88+.113*sin(4*a)+.143*cos(3*a-.41));
    return [V(d*cos(a),y+.069*cos(2*a)*width,d*sin(a)),color];
  },true);
  for(let j=0;j<5;j++){
    const a=j*2.4;
    crystal(b,V(.71*cos(a),.069,.71*sin(a)),.18,.64+.391*sin(a*3+.21),deep,j%2?teal:frozen,5,.093*cos(a));
  }
  return b.geometry();
}

export function forest(parent,art,state){
  powder(parent,art,state);
  const {props,low}=art,r=seed(9782281);
  const batch=plots(parent);
  const positions=trees.map(([x,z,h])=>[x,height(x,z)-.18,z,h,r(-PI,PI),0xf3fbff]);
  woodland(batch,props.fir,positions,state.clock,low,{snow:true});
  const leaves=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.791});
  const poses=crags.map(([x,z,w])=>[x,height(x,z)-.23,z,[w,w*r(.76,1.61),w],r(0,TAU)]);
  batch.add('Rime pinnacles',cliff(),iceMaterial(art,state),poses,low?49:77);
  const berries=[];
  for(let i=0;i<5161;i++){
    const x=r(-87,87),z=r(-94,84);
    if(hypot(x,z+5)<22||pathGap(x,z)<1.69||rink(x,z)<1.07||cove(x,z)<1.66)continue;
    if(abs(x-48)<12&&abs(z+54)<17||abs(x-56)<8&&abs(z-26)<8)continue;
    const d=height(x,z);
    berries.push([x,d-.04,z,r(.21,.61),r(0,TAU)]);
  }
  batch.add('Winter cherries',needles(),leaves,berries,low?13:21);
  return batch.update;
}
