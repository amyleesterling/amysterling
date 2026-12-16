import * as T from 'three';
import {V,TAU,Garden,batch,group,add,halo} from '../cretaceous/field.js';
import {Inlay,gold,champagne,pearl,bloom,teal,rose,repeat} from './ornaments.js?v=opal5';
import {lakes,gardenRandom} from './estate-plan.js?v=peacock15';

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
        ${!small&&!dusk?'ring=sin(length((basin-vec2(.174,-.612))*vec2(1.,.698))*121.-t*6.32)*.61;':''}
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
        diffuseColor=vec4(tint,min(1.,${small?'.76':'.49'}+.33*fresnel+flash*.4));
      `);
  };
  return {mat,update(t,strength=0){time.value=t;wish.value=strength}};
}

function pads(root,rx,rz,dusk,low){
  const g=new Garden(),r=gardenRandom(93+(dusk?18:0));
  for(let j=0;j<3;j++){
    const x=.4*sin(j*2.4),z=.4*cos(j*2.4),radius=(.38-.029*j);
    g.grid(low?12:19,3,(u,v)=>{
      const a=u*6.02+j*2.4;
      const w=radius*v*(1+.037*sin(7*a));
      return [V(x+w*cos(a),.022*j+.05*v**3+.014*cos(a*4)*v,z+w*sin(a)),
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
  batch(root,source.geometry,source.material,poses);
  const lily=new Inlay(low);
  for(let j=0;j<13;j++){
    const a=j*2.4,h=.15+.12*j/13;
    lily.cloth('silk',(u,v)=>new T.Color(dusk?0x96d9ff:0xf378a4).lerp(new T.Color(0xfff9f5),v),(u,v)=>{
      const l=v*h*(1.05-.63*j/13),w=(u-.5)*.137*sin(PI*v);
      return V(l*cos(a)+w*sin(a),.05*sin(v*PI)+v*(.1+j*.008),l*sin(a)-w*cos(a));
    },3,5);
  }
  lily.bead('light',0xffc953,0,.119,0,.052,.073,.052);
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
function shoal(root,low){
  const groupFish=group(root);
  const body=new Garden(),goldfish=new T.Color(0xff6621),white=new T.Color(0xffefd0);
  body.grid(14,22,(u,v)=>{
    const a=u*TAU,w=.184*sin(v*PI)**.509*(.194+v*.957);
    const x=w*cos(a),y=w*.83*sin(a),z=v-.44;
    const spot=sin(17*z+2*a+2*cos(a))+sin(13*z-2*a);
    const tone=spot>.14?white.clone():spot< -1.16?new T.Color(0x352533):goldfish.clone();
    return [V(x,y,z),tone];
  });
  for(const side of [-1,1]){
    body.grid(6,6,(u,v)=>{
      const spread=(.036+.147*(1-u))*v;
      return [V(side*spread,.047*sin(PI*v),-.379-v*(.149+.163*sin(PI*u))),
        new T.Color(0xff9b29).lerp(white,.75*v)];
    });
    body.grid(8,5,(u,v)=>[V(side*.096+cos(u*TAU)*sin(v*PI)*.019,.047+cos(v*PI)*.021,.367+.023*sin(u*TAU)*sin(v*PI)),new T.Color(0x2b1239)]);
    body.grid(5,5,(u,v)=>[V(side*(.083+.187*v),.045*v,.22-.17*v-.12*u*sin(PI*v)),goldfish]);
  }
  const fish=body.build(new T.Group());
  const n=low?16:32,o=new T.Object3D(),time={value:0};
  fish.material.customProgramCacheKey=()=>'koi';
  fish.material.onBeforeCompile=shader=>{
    shader.uniforms.koiTime=time;
    shader.vertexShader='uniform float koiTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float kick=sin(koiTime*6.71+position.z*5.79+instanceMatrix[3].x);
      transformed.x+=kick*.182*pow(1.-smoothstep(-.775,.36,position.z),2.);
    `);
  };
  const school=new T.InstancedMesh(fish.geometry,fish.material,n);school.frustumCulled=false;groupFish.add(school);
  for(let i=0;i<n;i++)school.setColorAt(i,new T.Color(i%3?0xffffff:0xffc566));
  return (t,call)=>{
    time.value=t;
    for(let i=0;i<n;i++){
      const band=Math.floor(i/8),side=band%2?-1:1,lane=band<2?1:-1;
      const angle=(i%8)*TAU/8+.231*t*lane+band*.86;
      const rad=band<2?4.03:4.64;
      const x=side*((band<2?8:13)+rad*sin(angle)),z=9.19*cos(angle)+(band<2?1.22:-1.92);
      // Two groups come to the bridge. Stagger their swimming circles to
      // leave a body length between fish and keep the flukes moving freely.
      const u=band<2?call:0;
      const dx=rad+(2.32-rad)*u,dz=9.19-6.45*u;
      const b=side*(5.43+2.32*sin(angle)),c=11.47+2.74*cos(angle);
      o.position.set(x+(b-x)*u,-.241+.058*sin(angle*3.87+i),z+(c-z)*u);
      o.rotation.y=Math.atan2(side*lane*dx*cos(angle),-lane*dz*sin(angle))+.042*sin(6*t+i);
      o.scale.setScalar(.79+.47*cos(i*3.71)**2);o.updateMatrix();school.setMatrixAt(i,o.matrix);
    }
    school.instanceMatrix.needsUpdate=true;
  };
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
      if(ripple.visible)move(t,dusk?age:strength);
    };
  });
  return {targets,update(t,eye,moment){for(const patch of patches)patch(t,eye,moment)}};
}
