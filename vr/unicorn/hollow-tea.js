import * as T from 'three';
import {relief} from './botanic-ground.js?v=pomelo49';
import {V,C,TAU,PI,sin,cos,s,sqrt,abs,min,atan2,picnicStools,buttonCaps} from './hollow-plan.js?v=honey43';
import {cafe} from './snail-cafe.js?v=forest45';
import {Bed} from './hollow-botany.js?v=forest45';

const cap=C(0xcf231d),edge=C(0xfd6b21),white=C(0xfff6db),cream=C(0xffdda5),veil=C(0xe2a567);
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
function marmalade(art){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.529});
  const map=art.riverArt?.veins;
  if(!map)return mat;
  mat.map=map;
  mat.onBeforeCompile=q=>{
    const declaration='varying float tissue;\n';
    q.vertexShader=declaration+'attribute float growth;\n'+q.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ntissue=growth;');
    q.fragmentShader=declaration+q.fragmentShader.replace('#include <map_fragment>',`
      vec2 q=vMapUv;
      vec3 grain=texture2D(map,q*vec2(3.,2.)).rgb;
      vec3 fine=texture2D(map,q*vec2(11.,3.)).rgb;
      float line=31.*q.x*6.283185;
      float rib=cos(line+.57*sin(3.*line+q.y*1.97));
      float closeup=1.-smoothstep(.37,2.1,fwidth(line));
      float smoothness=.891;
      float tooth=grain.g*.004;
      if(tissue<.5){
        // Fibres run vertically along the stem and pleated ring.
        float p=q.x*331.+3.*sin(q.y*6.87+q.x*31.416);
        float ridges=cos(p)*(1.-smoothstep(.117,2.17,fwidth(p)));
        smoothness=.61+.439*grain.r+.103*grain.g+.037*ridges-.21*grain.b;
        tooth=grain.r*.0031+.00047*ridges;
      }else if(tissue<1.5){
        smoothness=.937+.223*rib*closeup-.119*grain.g;
        tooth=.0031*(1.+rib*closeup);
      }else if(tissue<2.5){
        // A velvet bloom in the raised centre, with radial wet streaks
        // near the thin translucent lip.
        vec2 p=vec2(cos(6.283185*q.x),sin(6.283185*q.x))*(1.-q.y);
        float vein=sin(26.17*p.x+.91*sin(41.*p.y))*sin(21.1*p.y+.81*cos(37.*p.x-3.1*p.y));
        float glow=.5+.5*sin(p.x*13.7+p.y*9.73+2.1*sin(9.71*p.x));
        float rim=smoothstep(.533,.977,1.-q.y);
        smoothness=.746+.171*grain.g+.211*fine.r+.091*vein+rim*(.051+.059*closeup*rib);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.391,.066),.119*glow+.071*grain.b);
        tooth=.0017*grain.r+.0019*grain.g+.0011*fine.r+.0009*vein;
      }else{
        smoothness=.81+.27*fine.r+.073*grain.g;
      }
      diffuseColor.rgb*=smoothness;
    `).replace('#include <normal_fragment_maps>',relief);
  };
  return mat;
}

function mushroom(b,pos,R,h,low){
  const large=R>1.47;
  const side=2.17*(pos.x+pos.z),hue=.074*cos(side);
  const center=pos.clone().add(V(0,h-.16,0));
  const at=t=>pos.clone().add(V(.067*R*sin(5.73*t+side),-.153+t*(h-.047),.037*R*sin(4.19*t+side)));
  const width=(a,t)=>R*(.244+.125*(1-t)**4+.071*t**4+.021*cos(a*4.+side+t*4.)+.014*sin(a*7.-t*5.61));
  const amount=low?21:34;
  // Parallel horizontal rings keep the volva anchored, even for the broad
  // nearly flat table whose stem is wider than it is tall.
  b.sheet(amount,low?9:13,(u,v)=>{
    const a=TAU*u;
    const p=at(v).add(radial(a,0,width(a,v)));
    const c=veil.clone().lerp(cream,.15+.76*s(v,0,.49)).lerp(white,.71*v);
    c.multiplyScalar((.581+.439*sin(PI*v)**.74)*(.939+.119*sin(a*9.-3.*v)));
    return [p,c,0];
  },true);
  b.sheet(low?37:64,4,(u,v)=>{
    const a=TAU*u;
    const r=width(a,.617)*(.779+.731*v);
    const y=-.133*R*v*v+.119*R-.03*R*sin(17*a+side)*v;
    const shade=cream.clone().lerp(white,v).multiplyScalar(.673+.319*v+.107*sin(21*a));
    return [at(.617).add(radial(a,y,r)),shade,0];
  },true);
  const radius=(a,d)=>R*d*(1+.013*sin(5*a+side)+.0071*cos(11*a+1.3));
  const wave=(a,d)=>R*d**4*(.008*cos(8*a+side)+.0067*sin(3*a+2.71));
  const gills=low?17:24;
  const ribs=gills*3;
  b.sheet(ribs,low?4:6,(u,v)=>{
    const a=TAU*u,g=.5+.5*cos(a*gills),d=.211+.754*v;
    const y=R*(-.106-.053*sin(PI*v)+.033*g*(1-v**4))+wave(a,d);
    const c=veil.clone().lerp(white,.13+.39*g+.48*v);
    return [radial(a,y,radius(a,d)).add(center),c,1];
  },true);

  const crown=d=>R*(large?.157*sqrt(1-min(.99999,d**5)):.241*sqrt(1-min(.99999,d*d)));
  b.sheet(ribs,low?12:16,(u,v)=>{
    const a=u*TAU,t=(v-.25)*(v<.25?TAU:PI/1.5);
    const d=t<0?.965+.035*cos(t):cos(t),r=radius(a,d);
    const y=(t<0?.106*R*sin(t):crown(d))+wave(a,d);
    const c=cap.clone().lerp(edge,.081+hue+.563*(1-v)**3+.111*cos(6*a)*(1-v));
    return [radial(a,y,r).add(center),c,2];
  },true);

  // Flecks follow the slope and irregular rim of this particular cap.
  // Only their tiny convex tops are modelled.
  for(let i=0;i<31;i++){
    const a=i*2.399963+side,d=large?.701+.241*(i/31)**.641:.093+.814*(i/31)**.579;
    const size=large?.038+.013*sin(5*a):.057+.017*cos(i*5.421)+.023*abs(sin(5*a));
    const shade=white.clone().lerp(cream,.137+.241*cos(7.741*i));
    b.sheet(low?6:8,low?2:3,(u,v)=>{
      const k=TAU*u,swell=1.+.171*sin(k*3+i)+.079*cos(k*5.);
      const m=(1-v)*size*swell;
      const r=d+m*cos(k),theta=a+m*sin(k)*.79/d;
      const y=crown(r)+wave(theta,r)+R*(.001+.017*sqrt(v));
      const tone=shade.clone().multiplyScalar(.911+.311*v+.091*cos(k));
      return [radial(theta,y,radius(theta,r)).add(center),tone,3];
    },true);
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
export function tea(parent,art,state){
  const {low}=art;
  const picnic=new T.Group();parent.add(picnic);picnic.name='Toadstool tea';
  picnic.position.set(-39,1.73,26);
  const stems=new Bed();
  mushroom(stems,V(),2.071,1,low);
  for(const [x,z,yaw] of picnicStools)mushroom(stems,V(x+39,0,z-26),.794,.62+.061*cos(yaw*3),low);
  for(const [x,z,h] of buttonCaps){
    mushroom(stems,V(x,0,z),h*.58,h,low);
  }
  stems.build(picnic,'Fairy ring',marmalade(art));
  const table=new T.Group();table.position.y=1.194;table.rotation.y=atan2(4,-5);picnic.add(table);
  const linen=new Bed();
  linen.sheet(68,62,(u,v)=>{
    const x=(u-.5)*3.83,z=(v-.5)*3.37,d=Math.hypot(x,z);
    // Follow the curve of the cap, then hang vertically beyond its rim.
    const fold=s(d,1.61,2.217);
    const r=d<2.109?d:2.109+.093*Math.tanh((d-2.109)/.093);
    const wave=sin(17*x-9*z)+.307*sin(31*z-26*x);
    const gather=d<.001?1:(r+.021*fold*wave)/d;
    const p=V(x*gather,-.113*s(r,1.47,2.094)-.481*s(d,2.059,2.643)+.017*fold*wave,z*gather);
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
    picnic.visible=eye.distanceToSquared(picnic.position)<(low?26:37)**2;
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
