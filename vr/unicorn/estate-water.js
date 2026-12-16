import * as T from 'three';
import {ramp} from './garden-steps.js?v=silhouette28';
import {shoal} from './koi.js?v=fish19';
import {V,TAU,Garden,batch,group,add,halo} from '../cretaceous/field.js';
import {Inlay,gold,champagne,pearl,bloom,teal,rose,repeat} from './ornaments.js?v=opal5';
import {lakes,gardenRandom} from './estate-plan.js?v=vista25';

const {sin,cos,PI,abs,hypot}=Math;
const {smoothstep:s}=T.MathUtils;

// An opaque lower basin and a moving dielectric surface. Sample the game's
// own cloud light in reflection, so the nearest ripples reveal the koi.
export function waterSurface(sky,{small=false,dusk=false}={}){
  const time={value:0},wish={value:0};
  const mat=new T.MeshBasicMaterial({transparent:true,side:T.FrontSide,depthWrite:false});
  mat.customProgramCacheKey=()=>small?'spring-water':dusk?'violet-water':'lily-water';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.rippleTime=time;shader.uniforms.stir=wish;shader.uniforms.skyView={value:sky};
    shader.vertexShader='varying vec3 vWater; varying vec2 basin;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`
        #include <begin_vertex>
        vWater=(modelMatrix*vec4(position,1.)).xyz;basin=position.xy;
      `);
    shader.fragmentShader='uniform float rippleTime,stir;uniform sampler2D skyView;varying vec3 vWater;varying vec2 basin;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float t=rippleTime;
        vec2 p=vWater.xz*${small?'2.61':'1.05'};
        float a=sin(2.8*p.x+1.1*p.y+1.33*t)+.36*cos(5.36*p.y-t);
        float b=cos(1.12*p.x-2.68*p.y-1.19*t)+.52*sin(4.73*p.x+2.69*t);
        float c=sin(4.11*p.x+7.78*p.y+.44*a+2.13*t);
        float foam=sin(14.*p.y+.71*b+1.51*t+2.51*p.x)+sin(9.*p.x+2.*a-t);
        float ring=sin(length(basin)*${small?'32.':'96.'}-t*8.21);
        ${!small&&!dusk?'ring=sin(length((vec2(abs(basin.x),basin.y)-vec2(.197,-.599))*vec2(1.,.698))*121.-t*6.32)*.61;':''}
        float rippled=.071*a+.036*c+.057*ring*(.24+stir);
        vec3 n=normalize(vec3(rippled,1.,.077*b+.036*foam-.035*ring));
        vec3 v=normalize(cameraPosition-vWater);
        vec3 ref=reflect(-v,n);
        vec2 st=vec2(.5+.22*atan(ref.x,-ref.z),.36+ref.y*.46);
        vec3 horizon=texture2D(skyView,clamp(st,.01,.99)).rgb;
        float fresnel=pow(1.-max(0.,dot(n,v)),3.);
        vec3 tint=${dusk?'vec3(.019,.043,.184)':'vec3(.025,.494,.536)'};
        tint=mix(tint,horizon,${dusk?'.14+.18*fresnel':'.26+.56*fresnel'});
        float flash=pow(max(0.,dot(ref,normalize(vec3(.29,.63,-.6)))),98.);
        float caustic=pow(max(.0,1.-abs(.32*a-.34*b+.19*c)),9.);
        tint+=vec3(.16,.66,.66)*caustic*.26+vec3(.96,.85,.58)*flash*1.88;
        tint+=vec3(.75,.9,1.)*smoothstep(1.58,2.,foam)*.72;
        tint+=stir*(.5+.5*ring)*vec3(.179,.118,.132);
        diffuseColor=vec4(tint,min(1.,${small?'.76':dusk?'.49':'.39-.128*stir'}+.39*fresnel+flash*.4));
      `);
  };
  return {mat,update(t,strength=0){time.value=t;wish.value=strength}};
}

function pads(root,rx,rz,dusk,low){
  const g=new Garden(),r=gardenRandom(93+(dusk?18:0)),leaf=[];
  for(let j=0;j<3;j++){
    const x=.4*sin(j*2.4),z=.4*cos(j*2.4),radius=(.38-.029*j);
    g.grid(low?17:28,4,(u,v)=>{
      const a=u*6.02+j*2.4;
      leaf.push(u,v,j);
      const w=radius*v*(1+.032*sin(7*a)+.024*sin(12*a))*(1-.24*Math.exp(-24*Math.min(u,1-u)));
      return [V(x+w*cos(a),.022*j+.047*v**3+(.012*cos(a*4)+.007*cos(9*a))*v,z+w*sin(a)),
        new T.Color(0x6d9b42).lerp(new T.Color(dusk?0x259097:0x117864),v).multiplyScalar(.9+.11*cos(12*a))];
    });
  }
  const poses=[],lilies=[];
  for(let cl=0;cl<21;cl++){
    const a=cl*2.4;
    for(let j=0;j<11;j++){
      const x=sin(a)*rx*r(.59,.89)+r(-2.6,2.6),z=cos(a)*rz*r(.59,.89)+r(-2.6,2.6);
      if(abs(x)<2.81||(x/rx)**2+(z/rz)**2>.92)continue;
      const k=r(.54,1.28);
      poses.push([x,.024,z,k,j]);
      if(j%4===0)lilies.push([x,.083,z,j,k]);
    }
  }
  const source=g.build(new T.Group());
  source.geometry.setAttribute('leaf',new T.Float32BufferAttribute(leaf,3));
  source.material.roughness=.52;
  source.material.customProgramCacheKey=()=>'lily-leaf';
  source.material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 leaf;varying vec3 vLeaf;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvLeaf=leaf;');
    shader.fragmentShader='varying vec3 vLeaf;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float a=vLeaf.x,r=vLeaf.y;
        float q=a*21.+.11*sin(12.*r+23.*a)+.15*vLeaf.z;
        float border=abs(fract(q)-.5)*r;
        float lobe=cos(6.283185*q);
        float rib=1.-smoothstep(.006,.018,border);
        float veinCoord=17.*r-1.6*border+.1*lobe;
        float secondary=(1.-smoothstep(.021,.126,abs(fract(veinCoord)-.5)))
          *(1.-smoothstep(.13,.42,fwidth(veinCoord)));
        float sharp=1.-smoothstep(.11,.58,fwidth(q));
        vec3 vein=vec3(.44,.387,.12)*(.18*secondary+.55*rib);
        diffuseColor.rgb*=.837+.096*r+.082*lobe*sharp;
        diffuseColor.rgb+=vein*sharp*(1.-smoothstep(.64,.99,r));
        diffuseColor.rgb+=vec3(.34,.31,.027)*smoothstep(.963,1.,r);
        diffuseColor.rgb+=vec3(.012,.031,.018)*sin(151.*a+cos(39.*r))*sharp;
      `);
  };
  batch(root,source.geometry,source.material,poses);
  const lily=new Inlay(low);
  const heart=new T.Color(dusk?0x414cce:0xdc165e);
  const blush=new T.Color(dusk?0xb1b5ff:0xff87af),tip=new T.Color(0xfff7ee);
  for(let j=0;j<19;j++){
    const a=j*2.39996,warm=j/19;
    const tint=(u,v)=>heart.clone().lerp(blush,.46*v+.33*warm)
      .lerp(tip,.33*warm+.58*v*v+.17*cos(PI*(u-.5))*v);
    lily.cloth('silk',tint,(u,v)=>{
      const k=u*2-1;
      const l=.021+v*(.225-.175*warm)+.028*sin(PI*v),s=sin(PI*v)**.78;
      const w=k*(.081-.052*warm)*s;
      const h=.015+v*(.077+.111*warm)+v**3*.036+(.027*k*k-.019)*s;
      return V(l*cos(a)+w*sin(a),h,l*sin(a)-w*cos(a));
    },low?3:5,low?4:7);
  }
  lily.bead('light',0xffbb31,0,.147,0,.048,.047,.048);
  for(let i=0;i<13;i++){
    const a=TAU*i/13;
    lily.cloth('gilt',0xffcb34,(u,v)=>{
      const r=.028+.039*v,w=(u-.5)*.019*(1-.42*v);
      return V(r*cos(a)+w*sin(a),.082+.107*v,r*sin(a)-w*cos(a));
    },1,3);
  }
  repeat(root,lily.finish(root,false),lilies);
}
function crossing(root,dusk,low){
  const b=new Inlay(low),start=dusk?2:-20.25,end=dusk?18.08:20.25,w=dusk?2.29:2.01;
  const count=Math.ceil((end-start)/.31),depth=(end-start)/count;
  for(let i=0;i<count;i++){
    const z=start+(i+.5)*depth;
    b.block('wood',i%2?0xc58061:0xcd896d,0,.102,z,2*w,.14,depth-.008);
    if(i%3===0)for(const k of [-1,1])b.bead('gilt',gold,k*(w-.35),.175,z,.043,.012,.043);
  }
  // The short approach is flush with the bank at the outer end.
  for(const side of dusk?[1]:[-1,1]){
    const lip=side<0?start:end,tilt=side*Math.atan2(.138,ramp);
    const step=Math.hypot(.138,ramp)/5;
    for(let j=0;j<5;j++){
      const z=lip+side*(j+.5)*ramp/5-.06*sin(tilt);
      const y=.172-.138*(j+.5)/5-.06*cos(tilt);
      b.block('wood',j%2?0xc58061:0xcd896d,0,y,z,2*w,.12,step-.007,[tilt,0,0]);
    }
    for(const k of [-1,1]){
      b.rod('gilt',champagne,V(k*w,.177,lip),V(k*w,.039,lip+side*ramp),.037);
    }
  }
  const spans=dusk?6:14,width=(end-start)/spans;
  for(const side of [-1,1]){
    const x=side*w;
    b.block('gilt',champagne,x,.18,(end+start)/2,.15,.072,end-start);
    b.block('enamel',teal,x,.982,(end+start)/2,.117,.091,end-start);
    for(let i=0;i<=spans;i++){
      const z=start+i*width;
      b.rod('enamel',pearl,V(x,-.63,z),V(x,.98,z),.142,.088);
      b.ring('gilt',gold,x,.842,z,.105,.025,[PI/2,0,0]);
      b.bead('gilt',champagne,x,1.07,z,.126);
      b.bead('light',dusk?0xbfffff:0xffdc82,x,1.22,z,.092,.17,.092);
      if(i===spans)break;
      for(const sign of [-1,1]){
        b.strand('gilt',gold,.028,u=>V(x,.58+.337*sign*sin(u*PI),z+width*u),18);
      }
      b.ring('gilt',champagne,x,.58,z+.5*width,.18,.025,[0,PI/2,0]);
      b.gem(dusk?0x8baaff:rose,x,.58,z+.5*width,.08,.157,.08);
    }
  }
  b.finish(root,false);
}
function lanterns(root,low){
  const b=new Inlay(low);
  b.turn('light',0xffb247,0,0,0,[[.148,.035],[.219,.157],[.222,.344],[.152,.487],[.12,.52],[0,.52]],16);
  for(let i=0;i<6;i++)b.ring('gilt',champagne,0,.263,0,.233,.011,[0,PI*i/6,0],V(.96,1.03,1));
  for(const y of [.04,.48])b.ring('gilt',gold,0,y,0,.161,.021,[PI/2,0,0]);
  const shape=b.finish(new T.Group(),false),list=[];
  const glow=new T.SpriteMaterial({map:halo([[0,1],[.2,.5],[1,0]]),color:0xff9255,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.54});
  for(let i=0;i<(low?10:16);i++){
    const o=shape.clone();o.scale.setScalar(i?1.28:1.92);root.add(o);list.push(o);
    const sprite=new T.Sprite(glow);sprite.position.y=.267;sprite.scale.setScalar(2.3);o.add(sprite);
  }
  return (t,age)=>{
    const u=s(age,0,7);
    list.forEach((o,j)=>{
      const a=j*2.4,r=7+9*sin(j*1.27)**2;
      o.rotation.y=t*.25+j*.5;
      const lift=j===0?u:0;
      o.position.set(j?sin(a)*r:.46+.83*sin(u*4),.039+.067*sin(2*t+a)+lift*6.07,j?cos(a)*r*.79:.06-8*lift);
      o.visible=j!==0||age>=0&&age<8;
    });
  };
}
export function waterGardens(parent,assets,low){
  const targets=[];
  const patches=lakes.map(([x,z,rx,rz],i)=>{
    const root=group(parent,x,-.072,z),dusk=i===1,site=dusk?8:3;
    const surface=waterSurface(assets.sky,{dusk});
    const shore=add(root,new T.CircleGeometry(1,90),surface.mat);shore.rotation.x=-PI/2;
    shore.scale.set(rx,rz,1);shore.userData.estate=site;targets.push(shore);
    const bed=add(root,new T.CircleGeometry(1,64),new T.MeshBasicMaterial({color:dusk?0x182b63:0x168c85}));
    bed.rotation.x=-PI/2;bed.position.y=-.85;bed.scale.set(rx,rz,1);
    crossing(root,dusk,low);
    const ripple=group(root);pads(ripple,rx,rz,dusk,low);
    const move=dusk?lanterns(ripple,low):shoal(ripple,low);
    return (t,eye,moment)=>{
      const d=hypot(eye.x-x,eye.z-z);
      root.visible=d<(low?72:103);if(!root.visible)return;
      ripple.visible=d<(low?37:53);
      const age=moment?.site===site?moment.age:-1;
      const strength=s(age,0,2.7)*(1-s(age,6.2,9.2));
      surface.update(t,strength);
      if(ripple.visible)move(t,age);
    };
  });
  return {targets,update(t,eye,moment){for(const patch of patches)patch(t,eye,moment)}};
}
