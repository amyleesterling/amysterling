// Spells stay in the 3D scene. Origin and facing are captured on the first
// frame so a rainbow stays in the meadow when its maker turns to leave.
import * as T from 'three';
import {V,TAU,group,add,halo} from '../cretaceous/field.js';
import {Inlay,champagne,lake,teal,rose} from './ornaments.js?v=opal5';

const {sin,cos,PI}=Math,{smoothstep:s}=T.MathUtils;
const spectrum=[0xc676fa,0x7967ff,0x5bc2ff,0x3cd79e,0xfbea69,0xff9252,0xff4871];
const sunrise=[0xffb65b,0xffdd72,0xff9d74,0xfb577e,0xd55fa0,0xff98b7,0xffefc0];

export function ribbon(root,path,palette=spectrum){
  const g=new T.PlaneGeometry(1,1,80,12),p=g.attributes.position,uv=g.attributes.uv;
  const ramp=palette.map(hex=>new T.Color(hex)),c=new T.Color(),rgb=[];
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i),pt=path(u,v);
    const f=v*(palette.length-1),j=Math.floor(f);
    p.setXYZ(i,pt.x,pt.y,pt.z);
    c.copy(ramp[j]).lerp(ramp[Math.min(j+1,ramp.length-1)],f-j);
    rgb.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeBoundingSphere();
  const uniforms={glow:{value:0},reveal:{value:0}};
  const mat=new T.ShaderMaterial({
    uniforms,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`varying vec3 tint;varying vec2 st;
      void main(){tint=color;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 tint;varying vec2 st;uniform float glow,reveal;
      void main(){
        float edge=smoothstep(0.,.11,st.y)*(1.-smoothstep(.86,1.,st.y));
        float ends=smoothstep(0.,.066,st.x)*(1.-smoothstep(.93,1.,st.x));
        float light=smoothstep(st.x,st.x+.11,reveal);
        float trace=exp(-abs(reveal-st.x-.067)*28.);
        gl_FragColor=vec4(tint*1.28+vec3(.057+trace),edge*ends*glow*light);
        #include <colorspace_fragment>
      }`
  });
  const bow=add(root,g,mat,false,false);bow.renderOrder=2;bow.visible=false;
  return (light,reach=1.12)=>{
    bow.visible=light>.006;
    uniforms.glow.value=light;uniforms.reveal.value=reach;
  };
}

export function magicArch(root,r,h,w,y,z,color){
  return ribbon(root,(u,v)=>{
    const a=PI*(1-u),b=w*(v-.5);
    return V((r+b)*cos(a),y+(h+b)*sin(a),z+.24*cos(2*a));
  },color);
}

function sunburst(root){
  const disc=group(root,0,0,-1.38),b=new Inlay(true);
  b.bead('light',champagne,0,0,0,.476,.476,.081,undefined,24);
  for(let i=0;i<16;i++){
    const a=i*PI/8,r=i%2?.78:.697;
    b.gem(i%2?0xffd271:0xff8e55,-r*sin(a),r*cos(a),0,.049,i%2?.202:.135,.043,[0,0,a]);
  }
  b.finish(disc,false);
  const light=add(disc,new T.PlaneGeometry(4.76,4.76),new T.MeshBasicMaterial({
    map:halo([[0,1],[.15,.87],[.31,.4],[.62,.11],[1,0]]),color:0xffb448,transparent:true,
    depthWrite:false,blending:T.AdditiveBlending
  }),false,false);
  return (age,k)=>{
    disc.position.y=1.55+1.56*s(age,0,1.75);
    disc.rotation.z=.174*age;disc.scale.setScalar(.05+.95*k);
    light.material.opacity=k*.86;
  };
}

function notes(root){
  const chords=[0x7be2fb,0xde8ae7,0x5dd4e9,0x9b99ff,0xff9cba,0x62fed1,0x94caff];
  const chimes=chords.map((col,i)=>{
    const b=new Inlay(true),m=group(root);
    b.gem(col,0,0,0,.12,.39,.12);
    b.ring('gilt',champagne,0,0,0,.145,.011,[PI/2,0,.3]);
    b.bead('light',col,0,.433,0,.033);
    b.finish(m,false);
    return m;
  });
  return (age,k)=>{
    chimes.forEach((obj,i)=>{
      const u=i/6,a=u*PI,delay=age-i*.122;
      const pulse=s(delay,0,.23)*(1-s(delay,.28,1.01));
      obj.position.set(-2.08*cos(a),1.22+1.61*sin(a)+.41*pulse,-.35-.32*sin(a));
      obj.scale.setScalar(k*(.31+.69*s(delay,0,.28)+.22*pulse));
      obj.rotation.set(.13*sin(age*4),age+i,.41*cos(a));
    });
  };
}

function bees(root){
  const b=new Inlay(true);
  b.bead('enamel',0xf8ae23,0,0,0,.086,.074,.125);
  b.bead('silk',0x442534,0,.012,.089,.078,.062,.068);
  for(const z of [-.066,.003])b.ring('silk',0x432339,0,0,z,z?.068:.073,.014,null,null,12);
  for(const side of [-1,1]){
    b.bead('enamel',0xfdfbff,side*.094,.055,-.046,.11,.019,.069,[.034,side*.49,side*.42]);
    b.bead('light',0xfff3ae,side*.031,.049,.144,.009);
  }
  const first=b.finish(root,false),swarm=[first,first.clone(),first.clone()];root.add(...swarm.slice(1));
  return (age,k)=>{
    swarm.forEach((bee,i)=>{
      const a=age*2.14+i*2.4;
      bee.position.set(1.54*sin(a),1.76+.54*cos(2*a)+.16*i+.054*sin(age*26),.92*cos(a));
      bee.rotation.set(.26*sin(a*2),a+PI*.5,.18*sin(27*age));
      bee.scale.setScalar(k);
    });
  };
}

export function wonder(parent,id){
  const kinds=['sprout','raspberry','lark','prism','honeybee','solstice'];
  if(!kinds.includes(id))return null;
  const pivot=group(parent),bands=[];
  pivot.visible=false;
  let animate,last=Infinity;
  if(id==='sprout'){
    bands.push(magicArch(pivot,2.43,2.75,.31,.54,-1.14),
               magicArch(pivot,2.86,3.21,.25,.54,-1.28));
  }else if(id==='raspberry'){
    bands.push(magicArch(pivot,2.38,1.67,.72,.69,-1.9,sunrise));
    animate=sunburst(pivot);
  }else if(id==='lark'){
    bands.push(ribbon(pivot,(u,v)=>{
      const a=u*TAU*1.43;
      return V(-2.34*cos(a),.22+u*3.73+(v-.5)*.284,1.46*sin(a));
    }));
  }else if(id==='prism')animate=notes(pivot);
  else if(id==='honeybee')animate=bees(pivot);
  else if(id==='solstice'){
    bands.push(ribbon(pivot,(u,v)=>V(8*(u-.5),2+sin(6*u+.65)+v*(1.26+.42*sin(u*16)),-1.9+.74*sin(u*9)),
      [0x8f63fb,teal,0x62fee8,0xa1feb4,0x6cd9d1,lake,rose]));
  }
  return (age,pos,eye)=>{
    pivot.visible=age>=0&&age<3;
    if(pivot.visible){
      if(last<0||age<last){
        pivot.position.copy(pos);
        pivot.rotation.y=eye?Math.atan2(eye.x-pos.x,eye.z-pos.z):0;
      }
      const k=s(age,0,.52)*(1-s(age,2.06,3));
      for(const [i,band] of bands.entries())band(k*(i?.7:.91),s(age,.043+.19*i,1.04+.19*i)*1.12);
      animate?.(age,k);
    }
    last=age;
  };
}
