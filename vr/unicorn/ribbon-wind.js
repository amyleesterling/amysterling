import * as T from 'three';
import {Inlay,gold,champagne,pearl,teal} from './ornaments.js?v=opal5';
import {V,C,sin,cos,PI,TAU,hypot,abs,isles,lawn,sequence} from './ribbon-layout.js?v=silk8';
import {silk} from './ribbon-bridges.js?v=stereo16';

const enamel=0x258f9e,cream=0xffe6bf,azure=0x729adf;
const flat=[PI/2,0,0],up=V(0,1,0);
function flutedShard(b,x,y,z,h,r,tone){
  b.turn('enamel',tone,x,y,z,[[0,-.18],[r,-.18],[r,.15],[r*.71,.31],[r*.39,.38],
    [r*.15,h*.81],[r*.19,h-.21],[r*.25,h],[0,h+.11]],15);
  for(const [w,delta] of [[r,.051],[r*.65,.32],[r*.24,h]]){
    b.ring('gilt',gold,x,y+delta,z,w,.041,flat,null,16);
  }
}
function tassel(b,x,y,z,shade){
  b.bead('nacre',pearl,x,y,z,.093,.118,.093,null,8);
  b.turn('silk',shade,x,y,z,[[.047,-.073],[.118,-.29],[.142,-.46],[0,-.46]],9);
  b.ring('gilt',gold,x,y-.144,z,.076,.031,flat,null,9);
}

// Curved silk petals twist out from the hub. Both their pitch and their
// folded leading edge vary with distance from the axle.
function flower(low){
  const rotor=new Inlay(low);
  const lace=C(pearl);
  for(let k=0;k<12;k++){
    const theta=k*TAU/12,shade=C(silk[Math.floor(k*7/12)]);
    const shape=(u,v)=>{
      const w=sin(PI*v)**.68;
      const a=theta+.54*v+.32*(2*u-1)*w;
      const r=.31+3.91*v+.44*(u-.5)*w;
      const z=.31*(1-v)+.57*(u-.5)*w+.228*sin(PI*u)*w;
      return V(r*cos(a),r*sin(a),z);
    };
    rotor.cloth('silk',(u,v)=>shade.clone().lerp(lace,.039+.32*u*u+.079*sin(v*PI)),shape,low?4:8,low?12:21);
    for(const u of [0,1])rotor.strand('gilt',u?champagne:gold,.029,v=>shape(u,v),17,4);
    rotor.strand('gilt',champagne,.018,v=>shape(.31,v*.88+.062).add(V(0,0,.022)),13,4);
    for(const f of [.52,.69,.82]){
      const p=shape(.57,f);
      rotor.bead('nacre',pearl,p.x,p.y,p.z,.064,.064,.064,null,7);
    }
    const p=shape(.5,1);
    rotor.bead('gilt',gold,p.x,p.y,p.z,.083,.083,.083,null,8);
  }
  rotor.bead('gilt',gold,0,0,.29,.691,.691,.39);
  rotor.ring('gilt',champagne,0,0,.633,.49,.047);
  rotor.bead('nacre',pearl,0,0,.63,.448,.448,.261);
  rotor.gem(teal,0,0,.857,.18,.208,.196);
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    rotor.bead('nacre',i%2?pearl:azure,.58*cos(a),.58*sin(a),.56,.062,.062,.062,null,8);
  }
  return rotor;
}

export function turbine(parent,{low},state){
  const field=new T.Group();
  field.name='Sunbeam Mill';parent.add(field);
  const stator=new Inlay(low);
  const foot=lawn(isles[3],-49,-36),hub=foot+6.24;
  stator.turn('stone',cream,-49,foot,-36,[[0,-.49],[3.12,-.49],[3.11,.22],[2.73,.36],
    [2.19,.416],[1.91,.83],[1.49,1.06],[1.31,1.31],[0,1.36]],39);
  for(const [h,r] of [[.219,3.12],[.46,2.17],[1.08,1.51]])stator.ring('gilt',gold,-49,foot+h,-36,r,.071,flat);
  flutedShard(stator,-49,foot+1.31,-36,4.94,1.27,enamel);
  for(let i=0;i<9;i++){
    const a=i*TAU/9;
    const stem=t=>{
      const r=2.43*(1-t)**2+.289;
      return V(-49+r*cos(a+t*.89),foot+.39+5.64*t,-36+r*sin(a+t*.89));
    };
    stator.strand('gilt',champagne,.057,stem,14,6);
    stator.cloth('nacre',(u,v)=>C(enamel).lerp(C(0x83f1b8),v),(u,v)=>{
      const p=stem(v*.41);
      const w=.39*(u-.5)*sin(PI*v);
      return p.add(V(.371*cos(a)*sin(PI*v)-w*sin(a),-.11*sin(PI*u),.371*sin(a)*sin(PI*v)+w*cos(a)));
    },4,8);
  }
  const shapes=flower(low),rotors=[];
  const guide=shapes.finish(field,false);guide.name='Silk flower rotor';
  for(const [i,[x,z,yaw,k]] of [[-49,-36,.991,1],[-54,-40,1.11,.47],[-47,-46,.47,.41]].entries()){
    const tower=new T.Group();
    field.add(tower);
    const y=i?lawn(isles[3],x,z)+6.21*k:hub;
    tower.position.set(x,y,z);tower.rotation.y=yaw;
    const petals=i?guide.clone():guide;tower.add(petals);
    petals.position.z=k*.82;petals.scale.setScalar(k);rotors.push(petals);
    if(i)flutedShard(stator,x,y-6.21*k,z,6.21*k,.73,azure);
    stator.rod('gilt',champagne,V(x,y,z),V(x+.97*k*sin(yaw),y,z+.97*k*cos(yaw)),.29*k);
  }
  // A striped windsock with a rigid open mouth and a free fabric tail.
  const p=V(-46,lawn(isles[3],-46,-27),-27);
  stator.rod('gilt',champagne,p,p.clone().add(V(0,4.63,0)),.058,.032,8);
  stator.ring('gilt',gold,p.x,p.y+4.39,p.z,.355,.031,[0,PI/2,0],null,20);
  stator.finish(field,false);
  const cloth=new Inlay(low);
  cloth.cloth('silk',(u,v)=>v>.992?pearl:silk[Math.floor(v*7)],(u,v)=>{
    const a=TAU*u,r=.35-.23*v;
    return V(-3.24*v,r*cos(a)-.68*v,r*sin(a));
  },13,35,true);
  const sock=cloth.finish(field,false);sock.position.copy(p).add(V(0,4.39,0));
  for(const piece of sock.children){
    const mat=piece.material,base=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=>'streaming pennant';
    mat.onBeforeCompile=shader=>{
      base.call(mat,shader);
      Object.assign(shader.uniforms,{clock:state.clock,breeze:state.pulses[3]});
      shader.vertexShader='uniform float clock,breeze;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',`
          transformed.y+=uv.y*(.49*breeze+.17*sin(7.*uv.y-5.39*clock));
          transformed.z+=uv.y*.36*sin(8.7*uv.y-3.61*clock);
          #include <project_vertex>`);
    };
  }
  return (t,eye)=>{
    for(const [i,rotor] of rotors.entries()){
      rotor.rotation.z=-t*(.54+.111*i)-state.progress[3]*TAU*(5+i);
    }
  };
}

export function kites(parent,{low},state){
  const meadow=new T.Group();meadow.name='Kite Festival';parent.add(meadow);
  const ornament=new Inlay(low),stick=new Inlay(low);
  const actors=[];
  for(const [index,[x,z,h,k]] of [[66,-40,6.37,1.36],[58,-30,5.87,.71],[64,-28,7.3,.87],
      [69,-36,8.63,.67],[61,-45,6.91,.76]].entries()){
    const tone=C(silk[(index*3+1)%7]),two=C(silk[(index*3+4)%7]);
    const rope=new Inlay(low);
    const pendulum=new T.Group();
    const y=lawn(isles[7],x,z);
    pendulum.position.set(x,y+.268,z);
    meadow.add(pendulum);
    stick.bead('stone',cream,x,y+.11,z,.39,.31,.39);
    stick.ring('gilt',gold,x,y+.28,z,.32,.051,flat,null,14);
    rope.strand('gilt',champagne,.013,t=>V(.54*sin(PI*t),t*h,-.21*sin(PI*t)),12,4);
    rope.finish(pendulum,false);
    const butterfly=new T.Group();
    butterfly.position.y=h;butterfly.scale.setScalar(k);pendulum.add(butterfly);
    for(const side of [-1,1]){
      const flank=new Inlay(low);
      for(const upper of [false,true]){
        const color=upper?tone:two;
        const patch=(u,v)=>{
          const a=(upper?.091:-.99)+u*(upper?1.083:1.044);
          const w=sin(PI*u)**.46;
          const radius=(.03+v)*(.36+(upper?1.97:1.29)*w+.068*cos(u*23));
          return V(side*radius*cos(a),radius*sin(a),-.129*radius+.093*sin(v*PI)*w);
        };
        flank.cloth('silk',(u,v)=>color.clone().lerp(upper?two:tone,sin(u*PI)*.63).lerp(C(cream),.47*(1-v)**3),patch,low?11:25,low?5:10);
        flank.strand('gilt',gold,.039,u=>patch(u,1),28,5);
        for(let j=1;j<9;j++){
          const p=patch(j/9,.886);
          flank.bead('nacre',pearl,p.x,p.y,p.z,.071,.071,.071,null,7);
          flank.strand('gilt',champagne,.014,t=>patch(j/9,t),6,4);
        }
      }
      const wing=flank.finish(butterfly,false);
      actors.push({index,side,wing,pendulum,butterfly});
      ornament.strand('gilt',gold,.024,t=>V(side*.316*t,.59+.61*t,.132*t),7,4);
      const trail=(t,u)=>V(side*(.085+.371*t+u*.089+.196*sin(t*11)),-.53-1.72*t,.24*sin(7*t));
      ornament.cloth('silk',tone,(u,v)=>trail(v,u-.5),2,13);
    }
    ornament.bead('gilt',gold,0,.046,0,.162,.961,.124);
    ornament.bead('nacre',pearl,0,.835,0,.19,.193,.193);
    ornament.finish(butterfly,false);
  }
  stick.finish(meadow,false);
  return (t,eye)=>{
    const wind=state.pulses[7].value;
    for(const {index,side,wing,pendulum,butterfly} of actors){
      const phase=t*.58+index*1.47;
      pendulum.rotation.z=.16+.18*sin(phase);
      pendulum.rotation.x=.07+.13*cos(phase*.82);
      butterfly.rotation.y=-1.26+.31*sin(phase)+TAU*state.progress[7];
      butterfly.rotation.z=.29*cos(phase+.91);
      wing.rotation.y=side*(.26+(.163+.33*wind)*sin(4.84*t+index*1.23));
    }
  };
}
