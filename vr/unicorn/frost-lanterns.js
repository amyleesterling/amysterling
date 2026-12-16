import * as T from 'three';
import {halo} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,sin,cos,TAU,seed,height,birches} from './frost-plan.js?v=forest45';
import {reindeer} from './frost-reindeer.js?v=forest45';

const frost=C(0xe0ebfa),chalk=C(0xfffbfe),azure=C(0x86bdd7);
const base=C(0x965439),gilt=C(0xffe29c),glass=C(0xffe3a3);
function trunks(group,low,lights){
  const rand=seed(31779),body=new Bed(),branches=new Bed(),lamp=new Bed();
  for(const [x,z,h] of birches){
    const y=height(x,z),slant=rand(-.737,.737),angle=rand(0,TAU),size=.029*h;
    const trunk=t=>V(x+slant*t+.097*sin(t*4.7),y-.213+t*h,z+.39*sin(t*3.11+angle)*t);
    body.tube(trunk,t=>size*(1.181-.91*t+.63*(1-t)**11),frost,chalk,low?7:10,9);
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
        if(!low)branches.tube(t=>V(.311*t*cos(a),.61*t,.311*t*sin(a)).add(twig(.541)),t=>.018-.017*t,azure,frost,3,3);
      }
      if(j!==1&&j!==3&&j!==6)continue;
      const hanging=stem(.89),drop=rand(.36,1.31);
      const p=hanging.clone().add(V(0,-drop,0));
      const cord=t=>p.clone().lerp(hanging,t);
      lamp.tube(cord,.011,base,gilt,4,1);
      lamp.tube(t=>p.clone().add(V(0,.079*t,0)),t=>.214-.144*t,base,gilt,6,1);
      const tip=p.clone().add(V(0,-.364,0));
      lamp.tube(t=>tip.clone().add(V(0,-.103*t,0)),t=>.167-.136*t,gilt,base,6,1);
      lights.push(V(p.x,p.y-.181,p.z));
    }
  }
  const wood=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.69});
  wood.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float row=floor(vStrip.y*43.);
      float angle=vStrip.x*6.283+row*1.713;
      float notch=cos(angle)*.62+sin(2.*angle)*.28+.11*cos(18.*angle);
      float edge=fract(vStrip.y*43.+.087*sin(angle*3.71));
      float grain=step(.36,notch)*step(.91-.39*notch,edge)*step(.41,sin(row*7.14));
      diffuseColor.rgb*=1.-.89*grain;`);
    shader.fragmentShader='varying vec2 vStrip;\n'+shader.fragmentShader;
    shader.vertexShader='varying vec2 vStrip;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStrip=uv;');
  };
  body.build(group,'Silver birch bark',wood);
  branches.build(group,'Snow boughs',new T.MeshStandardMaterial({vertexColors:true,roughness:.43,side:T.DoubleSide}));
  lamp.build(group,'Lantern crowns',new T.MeshStandardMaterial({vertexColors:true,metalness:.41,roughness:.26,side:T.DoubleSide}));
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
  trunks(group,art.low,lamps);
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
