import * as T from 'three';
import {V,C,TAU,PI,sin,cos,s,sqrt,abs,min,atan2,picnicStools,buttonCaps} from './hollow-plan.js?v=honey43';
import {cafe} from './snail-cafe.js?v=forest45';
import {Bed} from './hollow-botany.js?v=forest45';

const cap=C(0xd93821),edge=C(0xff7a31),white=C(0xfff6db),cream=C(0xffdda5),veil=C(0xe2a567);
const gold=C(0xfba51e),pink=C(0xff8aa7),teal=C(0x3ebaa3),berry=C(0xc91d3c),green=C(0x639349);
const biscuit=C(0xd88823),honey=C(0xa94207),jam=C(0x7c1939),ink=C(0x303266);
const radial=(a,y,r)=>V(cos(a)*r,y,sin(a)*r);

function profile(b,p,rows,n=26){
  b.sheet(n,rows.length-1,(u,v)=>{
    const [y,r,color]=rows[Math.round(v*(rows.length-1))];
    return [radial(u*TAU,y,r).add(p),color];
  },true);
}
function porcelain(b,p,handle,tint){
  profile(b,p,[[.05,.001,white],[.05,.129,white],[.076,.148,cream],[.085,.148,gold],[.099,.134,tint],
    [.137,.209,white],[.173,.234,white],[.228,.262,tint],[.267,.273,tint],[.303,.277,white],
    [.337,.282,tint],[.382,.291,white],[.403,.3,cream],[.411,.3,gold],[.411,.278,gold],
    [.4,.278,white],[.33,.265,white],[.154,.184,white],[.141,.121,white],[.138,.001,white]],42);
  b.tube(t=>p.clone().add(V(handle*(.217+.219*sin(t*PI)),.244+.119*cos(PI*t),0)),.031,gold,tint,11,23);
  for(let i=0;i<11;i++){
    const a=i*TAU/11;
    for(let j=0;j<6;j++){
      const k=TAU*j/6;
      b.ellipse(p.clone().add(radial(a+.102*cos(k),.255+.032*sin(k),.269+.011*sin(k))),
        V(.018,.022,.018),white,7,4);
    }
    b.ellipse(p.clone().add(radial(a,.255,.281)),V(.02,.022,.02),gold,8,5);
  }
}
function marmalade(){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.539});
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 capPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncapPos=position;');
    shader.fragmentShader='varying vec3 capPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=capPos*vec3(15.1,3.44,13.71);
      float veins=sin(1.57*p.x+1.9*p.z+.61*sin(p.y*2.4+1.73*p.z));
      float dapples=sin(p.x+.91*sin(3.*p.z))*sin(p.z+.97*cos(p.x-p.y*1.39));
      vec3 g=fract(floor(capPos*367.)*.137);
      g+=dot(g,g.yzx+17.97);
      float strength=1.-smoothstep(.003,.023,length(fwidth(capPos)));
      float spots=fract((g.x+g.z)*g.y);
      float blush=smoothstep(.068,.51,diffuseColor.r-diffuseColor.g);
      diffuseColor.rgb*=.96+veins*.069+dapples*.068+.34*strength*(spots-.49);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.49,.08),.21*blush*smoothstep(.21,.687,dapples+.4*veins));
    `);
  };
  return m;
}
function mushroom(b,pos,R,h,low){
  const curve=t=>V(.127*R*sin(t*TAU),-.12+h*.89*t,0).add(pos);
  b.tube(curve,t=>R*(.28+.089*cos(t*TAU)),veil,cream,low?18:32,low?17:29);
  const center=pos.clone().add(V(0,h-.16,0));
  const petal=t=>R*(.204+.787*t);
  b.sheet(low?72:155,6,(u,v)=>{
    const r=petal(v),g=.5-.5*cos(u*TAU*31);
    const y=-.063*R*(2-v)+R*(.042*g-.06*sin(v*PI));
    return [radial(u*TAU,y,r).add(center),veil.clone().lerp(white,.13+.39*g+.48*v)];
  },true);
  const color=(u,v)=>cap.clone().lerp(edge,.33+.21*cos(u*TAU*6)+.36*(1-v));
  b.sheet(low?34:61,low?11:17,(u,v)=>{
    const a=u*TAU,t=v*PI*.614-.358;
    return [radial(a,.156*R*sin(t),R*cos(t)).add(center),color(u,v)];
  },true);
  for(let i=0;i<32;i++){
    const a=i*2.39996,d=R*(.274+.657*(i/32)**.51);
    const size=R*(.041+.029*cos(i*5.421)+.023*abs(sin(5*a)));
    const y=R*.156*sqrt(1-(d/R)**2);
    b.ellipse(radial(a,y,d).add(center),V(size,.019*R,size),white,low?8:12,low?4:6);
  }
}
function sweets(b,p,a){
  const ruby=p.clone().add(radial(a,.074,.265));
  b.ellipse(ruby,V(.077,.09,.074),(u,v)=>berry.clone().lerp(pink,.31*v),10,7);
  for(let j=0;j<9;j++){
    const t=j*2.4,h=.044*sin(t*2.7);
    b.ellipse(ruby.clone().add(radial(t,h,.075*sqrt(1-(h/.09)**2))),V(.006,.012,.005),gold,4,3);
  }
  for(let i=0;i<5;i++)b.leaf(ruby.clone().add(V(0,.083,0)),i*TAU/5,.067,-.021,.023,green,green,0,2);
  b.ellipse(p.clone().add(radial(a+.44,.043,.266)),V(.054,.054,.054),ink,7,4);
}
function teaSet(){
  const b=new Bed(),wheel=V(.509,0,-.621);
  profile(b,wheel,[[0,.001,gold],[.012,.35,cream],[.049,.316,teal],[.111,.12,white],[.22,.104,white],[.274,.53,teal],[.301,.556,gold],[.331,.553,white],[.31,0,white]]);
  profile(b,wheel,[[.31,.403,biscuit],[.41,.42,biscuit],[.44,.41,white],[.48,.422,jam],[.51,.419,white],[.62,.412,biscuit],[.659,.423,cream],[.69,.402,white],[.692,0,white]]);
  // Little ribbons of poured honey run over the cake's edge.
  b.sheet(72,4,(u,v)=>{
    const a=TAU*u;
    const drips=.144*(.5+.5*sin(a*13+.7*sin(a*4)))**6*(.44+.56*abs(cos(a*3)));
    return [wheel.clone().add(radial(a,.709-v*(.08+drips),.433*s(v,0,.33))),gold.clone().lerp(biscuit,v)];
  },true);
  const crown=wheel.clone().add(V(0,.72,0));
  for(let j=0;j<7;j++)sweets(b,crown,TAU*j/7);
  for(let j=0;j<5;j++){
    const a=TAU*j/5,p=crown.clone().add(radial(a,.039,.117));
    b.ellipse(p,V(.067,.06,.07),white,8,5);
  }
  for(const [x,z,handle,tint] of [[.523,.423,1,pink],[-1.038,-.347,-1,teal]]){
    const p=V(x,0,z);
    profile(b,p,[[.005,0,white],[.013,.381,white],[.053,.437,gold],[.068,.441,white],
      [.078,.438,gold],[.078,.416,white],[.049,.24,tint],[.049,.159,cream],[.049,0,white]],39);
    if(handle<0){
      porcelain(b,p,handle,tint);
      profile(b,p,[[.329,.268,honey],[.325,.239,biscuit],[.323,0,honey]]);
    }
  }
  // Two jam sandwiches, each cut from a single pair of golden rounds.
  for(let j=0;j<2;j++){
    const p=V(-.295,.014+j*.257,-.56+.041*j);
    profile(b,p,[[0,0,cream],[0,.209,biscuit],[.064,.23,gold],[.096,.23,biscuit],[.115,.198,jam],[.141,.221,jam],[.177,.232,biscuit],[.208,.23,gold],[.251,.181,biscuit],[.259,0,cream]],13);
  }
  return b;
}

function teapot(){
  const b=new Bed();
  profile(b,V(),[[0,.001,cream],[.009,.242,gold],[.069,.235,teal],[.102,.268,white],[.22,.386,teal],[.38,.414,teal],[.493,.363,white],[.584,.262,cream],[.594,.258,gold],[.621,.283,white],[.688,.209,teal],[.714,0,teal]]);
  b.ellipse(V(0,.753,0),V(.089,.089,.089),gold,11,7);
  b.tube(t=>V(-.282-.302*sin(PI*t),.339+.211*cos(PI*t),0),.048,gold,teal,8,19);
  for(let i=0;i<17;i++){
    const p=radial(TAU*i/17,.321,.412);
    b.ellipse(p,V(.034,.053,.034),white,6,4);
  }
  const spout=t=>V(.267+.563*t,.23+.41*s(t,0,1)+.085*sin(PI*t*2),0);
  b.tube(spout,t=>.167-.111*sin(t*.73*PI),teal,white,11,21);
  b.tube(t=>spout(.93+t*.07),t=>.081+.018*t,gold,gold,21,5);
  const top=spout(1);
  b.sheet(23,3,(u,v)=>{
    const a=TAU*u,r=.083*(1-v);
    return [V(-.676*cos(a)*r,.736*cos(a)*r,sin(a)*r).add(top),v<.2?gold:jam];
  },true);
  return {b,lip:spout(1)};
}
export function tea(parent,{low},state){
  const picnic=new T.Group();parent.add(picnic);picnic.name='Toadstool tea';
  picnic.position.set(-39,1.73,26);
  const stems=new Bed();
  mushroom(stems,V(),2.071,1,low);
  for(const [x,z,yaw] of picnicStools)mushroom(stems,V(x+39,0,z-26),.794,.62+.061*cos(yaw*3),low);
  for(const [x,z,h] of buttonCaps){
    mushroom(stems,V(x,0,z),h*.58,h,low);
  }
  stems.build(picnic,'Fairy ring',marmalade());
  const table=new T.Group();table.position.y=1.194;table.rotation.y=atan2(4,-5);picnic.add(table);
  const linen=new Bed();
  linen.sheet(68,62,(u,v)=>{
    const x=(u-.5)*3.83,z=(v-.5)*3.37,d=Math.hypot(x,z);
    // Follow the curve of the cap, then hang vertically beyond its rim.
    const fold=s(d,1.64,2.553),r=d-.512*fold*(d-1.794);
    const wave=sin(17*x-9*z)+.307*sin(31*z-26*x);
    const gather=d<.001?1:(r+.029*fold*wave)/d;
    const p=V(x*gather,-.207*s(r,1.54,2.139)-.36*s(r,2.094,2.22)+.017*fold*wave,z*gather);
    return [p,white];
  });
  const cotton=new T.MeshStandardMaterial({color:0xfffae1,roughness:.87,side:T.DoubleSide});
  cotton.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 checks;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nchecks=uv;');
    shader.fragmentShader='varying vec2 checks;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 cells=checks*vec2(21.,19.);
        vec2 fw=max(fwidth(cells),vec2(.014));
        vec2 q=smoothstep(-fw,fw,vec2(.251)-abs(fract(cells)-.5));
        vec2 piping=1.-smoothstep(vec2(.013),vec2(.013)+fw,abs(fract(cells)-.5));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.76,.085,.196),.45*(q.x+q.y)+.10*q.x*q.y);
        diffuseColor.rgb*=1.-.106*(piping.x+piping.y);
        vec2 threads=cos(cells*56.549);
        float weave=1.-smoothstep(.017,.166,max(fw.x,fw.y));
        diffuseColor.rgb*=.971+weave*.105*(threads.x+threads.y);
        float hem=min(min(cells.x,21.-cells.x),min(cells.y,19.-cells.y));
        float lace=abs(hem-.27+.083*cos(12.566*(cells.x+cells.y)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.887,.733),1.-smoothstep(.072,.091,lace));
        vec2 p=(checks-.5)*vec2(3.83,3.37);
        float contact=min(length(p-vec2(.523,.423)),length(p-vec2(-1.038,-.347)));
        contact=min(contact,length(p-vec2(.509,-.621)));
        contact=min(contact,length(p-vec2(-.295,-.56))+.092);
        contact=min(contact,length(p-vec2(1.284,-.072))+.057);
        diffuseColor.rgb*=.27+.73*smoothstep(.14,.49,contact);`);
  };
  linen.build(table,'Gingham cloth',cotton);
  const china=new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.031,side:T.DoubleSide});
  teaSet().build(table,'Strawberry sponge and porcelain',china);
  const {b,lip}=teapot(),pot=b.build(table,'Teapot',china);
  const stream=new T.Mesh(new T.CylinderGeometry(.023,.029,1,8),new T.MeshStandardMaterial({
    color:0xd5760f,emissive:0x5a2712,roughness:.17
  }));
  stream.name='Pouring tea';stream.visible=false;table.add(stream);
  const cupBed=new Bed();porcelain(cupBed,V(),1,pink);
  const cup=cupBed.build(table,'Rose teacup',china);
  const party=cafe(table,low,china,cup);
  const spout=V(),up=V(0,1,0),end=V(.523,.33,.423),fall=V();
  function tick(t,eye){
    picnic.visible=eye.distanceToSquared(picnic.position)<(low?32:47)**2;
    if(!picnic.visible)return;
    const age=state.ages[3];
    const {lift,pour,color,level}=party.tick(t,state.pulses[3].value,age);
    pot.position.set(-.861+.404*lift,.014+lift*(.749+.059*sin(t*2.134)),.424);
    pot.rotation.z=-.377*lift-.394*pour;
    spout.copy(lip).applyQuaternion(pot.quaternion).add(pot.position);
    stream.visible=lift>.827;
    if(!stream.visible)return;
    end.y=level;
    stream.material.color.copy(color);
    fall.copy(spout).sub(end);
    stream.position.copy(spout).lerp(end,.5);
    stream.scale.y=fall.length();
    stream.quaternion.setFromUnitVectors(up,fall.normalize());
  }
  return {tick,gamePlay:party.gamePlay,touch:(hit,t)=>picnic.visible&&party.touch(hit,t)};
}
