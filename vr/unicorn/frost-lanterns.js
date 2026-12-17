import * as T from 'three';
import {halo} from '../cretaceous/field.js';
import {relief} from './botanic-ground.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,sin,cos,TAU,seed,height,birches} from './frost-plan.js?v=rooted57';
import {reindeer} from './frost-reindeer.js?v=rooted57';

const frost=C(0xe0ebfa),chalk=C(0xfffbfe),azure=C(0x86bdd7);
const base=C(0x965439),gilt=C(0xffe29c),glass=C(0xffe3a3);
function trunks(group,art,lights){
  const {low}=art;
  const rand=seed(31779),body=new Bed(),branches=new Bed(),lamp=new Bed();
  for(const [x,z,h] of birches){
    const y=height(x,z),slant=rand(-.737,.737),angle=rand(0,TAU),size=.029*h;
    const trunk=t=>V(x+slant*t+.097*sin(t*4.7),y-.213+t*h,z+.39*sin(t*3.11+angle)*t);
    body.tube(trunk,t=>size*(1.097-.939*t+.961*(1-t)**19),frost,chalk,low?8:13,low?12:19);
    for(let k=0;k<3;k++){
      const a=angle+k*2.399;
      const toe=t=>V(.551*t*cos(a),-.561*t**.661,.551*t*sin(a)).add(trunk(.081));
      body.tube(toe,t=>size*(.824-.657*t),frost,azure,low?4:6,low?3:4);
    }
    for(let j=0;j<(low?6:9);j++){
      const v=.381+.063*j,a=angle+j*2.399,w=h*rand(.274,.481)*(1.31-v);
      const b=trunk(v),lift=rand(.167,.396)*h;
      const stem=t=>{
        const d=w*t+.114*sin(t*9.21);
        return V(d*cos(a),lift*(.431*t+.569*t*t)+.061*sin(t*7.41),d*sin(a)).add(b);
      };
      branches.tube(stem,t=>(.39-.341*t)*size,azure,chalk,5,7);
      for(const k of [-1,1]){
        const p=stem(k===1?.316:.61),b=a+k*.791;
        const twig=t=>V(w*.553*t*cos(b),.671*t*t+.53*t,w*.553*t*sin(b)).add(p);
        branches.tube(twig,t=>.033-.031*t,frost,chalk,4,4);
        if(low&&j%2)continue;
        for(let n=0;n<(low?1:3);n++){
          const angle=b+1.081*cos(n*7.51+j*4.341);
          const bough=t=>V(.441*t*cos(angle),.643*t-.39*t*t,.441*t*sin(angle)).add(twig(.317+.246*n));
          branches.tube(bough,t=>.019-.018*t,azure,frost,3,2);
        }
      }
      if(j!==1&&j!==3&&j!==6)continue;
      const hanging=stem(.89),drop=rand(.36,1.31);
      const p=hanging.clone().add(V(0,-drop,0));
      const cord=t=>p.clone().lerp(hanging,t);
      lamp.tube(cord,.011,base,gilt,4,1);
      lamp.tube(t=>p.clone().add(V(0,.079*t,0)),t=>.214-.144*t,base,gilt,6,1);
      const tip=p.clone().add(V(0,-.364,0));
      lamp.tube(t=>tip.clone().add(V(0,-.103*t,0)),t=>.167-.136*t,gilt,base,6,1);
      for(let i=0;i<(low?3:5);i++){
        const a=angle+TAU*i/(low?3:5);
        const handle=t=>V(.169*cos(a),-.37*t,.169*sin(a)).add(p);
        lamp.tube(handle,.011,base,gilt,4,1);
      }
      lamp.tube(t=>tip.clone().add(V(.009*sin(7*t),-.241*t,.003*t)),t=>.013+.016*t,C(0xce4367),C(0xffaf8e),5,3);
      lights.push(V(p.x,p.y-.181,p.z));
    }
  }
  const bark=art.props.fir.bark||art.grass;
  const wood=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83});
  wood.onBeforeCompile=shader=>{
    shader.uniforms.bark={value:bark};
    shader.uniforms.snow={value:art.grass};
    shader.fragmentShader='uniform sampler2D bark,snow;\nvarying vec2 vStrip;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 uv=vStrip;
        float foot=1.-smoothstep(.021,.319,uv.y);
        vec3 barkLight=texture2D(bark,uv*vec2(1.,5.3)).rgb;
        float d=texture2D(snow,uv*vec2(1.,3.17)).r;
        float grey=dot(barkLight,vec3(.39,.51,.1));
        float wave=sin(uv.x*6.283)+.31*sin(uv.x*18.85)+.14*sin(uv.x*43.98);
        float bands=uv.y*(51.+.719*sin(uv.x*6.283))+.207*wave+.117*d+.127*grey;
        float row=floor(bands);
        float k=fract(bands);
        float angle=uv.x*6.283+row*1.713;
        float notch=cos(angle)*.73+sin(2.*angle)*.291+.19*cos(9.*angle);
        notch*=.713+.513*sin(row*7.14);
        float line=1.-smoothstep(.031,.089,abs(k-.513));
        float cut=smoothstep(.19,.681,notch)*min(1.,line+.77*smoothstep(.113,.281,notch*.54-abs(k-.53)));
        float peel=1.-smoothstep(.011,.041,grey-.041*foot);
        vec3 paper=mix(vec3(.637,.597,.663),vec3(.928,.944,1.),clamp(d*.83+grey,0.,1.));
        vec3 seam=vec3(.071,.063,.121)+barkLight*.791;
        diffuseColor.rgb*=mix(paper,seam,clamp(.713*cut+peel*(.237+.741*foot),0.,.934));
        float tooth=grey*.006+.0017*cut-.004*peel;
      `).replace('#include <normal_fragment_maps>',relief);
    shader.vertexShader='varying vec2 vStrip;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStrip=uv;');
  };
  body.build(group,'Silver birch bark',wood);
  const rimed=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,side:T.DoubleSide});
  rimed.onBeforeCompile=shader=>{
    shader.uniforms.bark={value:bark};shader.uniforms.dust={value:art.grass};
    const decl='varying vec3 tip,top;\n';
    shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      tip=position;top=normal;`);
    shader.fragmentShader=decl+'uniform sampler2D bark,dust;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      vec2 q=vec2(tip.x+.391*tip.z,tip.y+.471*tip.z);
      float grain=texture2D(bark,q).g;
      float fold=texture2D(dust,q*1.13).r;
      float cap=smoothstep(-.131,.511,top.y+fold*.291+grain*.291);
      vec3 birch=vec3(.233,.217,.273)+grain*1.41;
      diffuseColor.rgb=mix(birch,diffuseColor.rgb*(.69+.43*fold),cap);`);
  };
  branches.build(group,'Snow boughs',rimed);
  lamp.build(group,'Lantern crowns',new T.MeshStandardMaterial({vertexColors:true,metalness:.37,roughness:.26,side:T.DoubleSide}));
}
function shimmer(group,lights,low){
  const bulbs=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial(),lights.length);
  bulbs.name='Treasures in the branches';group.add(bulbs);
  const matrix=new T.Matrix4();
  for(const [i,p] of lights.entries()){
    matrix.makeScale(.153,.236,.153).setPosition(p);
    bulbs.setMatrixAt(i,matrix);bulbs.setColorAt(i,glass);
  }
  const n=lights.length+(low?45:113),g=new T.BufferGeometry();
  const pos=new T.Float32BufferAttribute(new Float32Array(n*3),3),color=pos.clone();
  g.setAttribute('position',pos);g.setAttribute('color',color);
  const stars=new T.Points(g,new T.PointsMaterial({transparent:true,size:1.317,depthWrite:false,vertexColors:true,
    blending:T.AdditiveBlending,map:halo([[0,1],[.211,.51],[.413,.16],[1,0]])}));
  stars.name='Pool of lantern light';stars.frustumCulled=false;group.add(stars);
  const magic=[C(0xff9a67),C(0x8affdb),C(0xff84b7),C(0xffdc77)],tone=C(0x000000);
  return (t,light)=>{
    for(let i=0;i<n;i++){
      const a=i*2.399;
      if(i<lights.length){
        const p=lights[i];
        pos.setXYZ(i,p.x,p.y,p.z);
        const wave=.5+.5*cos(t*2.317-(p.x-7)*.61-(p.z-44)*.33);
        tone.copy(glass).lerp(magic[i%4],light*.887);
        bulbs.setColorAt(i,tone);
        tone.multiplyScalar(.31+.196*wave+.54*light*wave);
      }else{
        const d=2.3+8.641*(.5+.5*cos(4*a));
        pos.setXYZ(i,10+d*sin(a+t*.161),3.681+((t*.439+i*1.117)%6.413),56+d*cos(a+t*.161));
        tone.copy(magic[i%4]).multiplyScalar((.25+.25*cos(a+t*2.11))*light);
      }
      color.setXYZ(i,tone.r,tone.g,tone.b);
    }
    pos.needsUpdate=color.needsUpdate=bulbs.instanceColor.needsUpdate=true;
  };
}
export function lanterns(parent,art,state){
  const group=new T.Group();group.name='The Lantern Wood';parent.add(group);
  const lamps=[];
  trunks(group,art,lamps);
  const glow=shimmer(group,lamps,art.low),deer=reindeer(group);
  return {
    tick(t,eye){
      group.visible=(eye.x-10)**2+(eye.z-56)**2<(art.low?39:59)**2;
      if(!group.visible)return;
      const light=state.pulses[4].value;
      deer.tick(t,light);glow(t,light);
    },
    touch(ray,t){if(group.visible)return deer.touch(ray,t)}
  };
}
