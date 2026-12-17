import * as T from 'three';
import {gardenFriends} from './garden-friends.js?v=rose62';
import {bellBunny} from './bell-bunny.js?v=forest45';
import {plinth} from './garden-steps.js?v=silhouette28';
import {V,TAU,group,add,texture,halo,batch} from '../cretaceous/field.js';
import {Inlay,pendant,repeat,gold,champagne,pearl,teal,lake,rose,iris} from './ornaments.js?v=opal5';
import {driftingPetals,butterflies} from './gardens.js?v=rose62';
import {sites,gardenRandom,hedgerows,plantings} from './estate-plan.js?v=vista25';
import {cherryFork} from './sakura.js?v=rose62';
import {magicArch} from './wonders.js?v=opal5';
import {garlands} from './rosettes.js?v=gate63';
import {bouquets,leafTile} from './estate-plants.js?v=rooted57';

const {PI,cos,sin,hypot,abs,min,max}=Math;
const {smoothstep:s}=T.MathUtils;
const sides=[-1,1];
const ruby=0xb82563,verdigris=0x196453;
function fit(root,x,y,z,site,targets){
  root.position.set(x,y,z);
  root.traverse(m=>{
    if(m.isMesh&&!m.isInstancedMesh){m.userData.estate=site;targets.push(m)}
  });
  return root;
}
function post(b,x,z,h,r=.17){
  const profile=[[1.82,-.16],[1.8,.14],[1.29,.29],[1.47,.36],[1.19,.45],[.93,.57],[.81,h-.39],[1.47,h-.16],[1.59,h]];
  b.turn('stone',pearl,x,0,z,profile.map(([w,y])=>[w*r,y]),14);
  for(const [y,w] of [[.125,1.81],[.426,1.35],[h-.446,.979],[h-.084,1.6]]){
    b.ring('gilt',gold,x,y,z,w*r,.035,[PI/2,0,0]);
  }
}
function roseArc(root,low){
  const b=new Inlay(low),buds=garlands(root,true,1928);
  function at(u){return V(2.72*cos(PI*u),2.86+2.38*sin(u*PI),0)}
  const bays=Array.from({length:7},(_,i)=>[0,0,12-i*4]);
  for(const k of sides){
    post(b,2.72*k,0,2.92,.19);
    const helix=t=>V(2.72*k+.251*cos(13*t),.29+t*2.66,.251*sin(13*t));
    b.strand('enamel',verdigris,.034,helix,38);
    b.strand('gilt',gold,.054,t=>at(t).add(V(0,0,k*.115)),42,8);
    for(const [,,z] of bays){
      buds.strand(19,t=>helix(t).add(V(0,0,z)),t=>V(cos(13*t),.246,sin(13*t)),.207);
      buds.strand(k===1?37:24,t=>at(t).add(V(0,0,z+.127*k)),
        t=>V(-.49*cos(PI*t),-.64*sin(PI*t),k*.83),t=>.267+.073*cos(4*PI*t));
    }
  }
  b.strand('enamel',verdigris,.113,at,42);
  repeat(root,b.finish(root,false),bays);
  const rails=new Inlay(true);
  for(const k of sides){
    for(const y of [2.97,3.26])rails.strand('enamel',0x4e7650,.036,t=>V(k*(y===2.97?2.72:2.62),y+.087*sin(24*t),12-24*t),48);
    for(let j=0;j<6;j++){
      const vine=t=>V(k*(2.67+.12*sin(5*t)),3.23-.73*sin(PI*t),12-4*j-4*t);
      rails.strand('enamel',verdigris,.029,vine,22);
      buds.strand(15,vine,t=>V(-k,-.377,.63*cos(t*PI)),t=>.162+.091*sin(PI*t)**4);
    }
  }
  rails.finish(root,false);
  buds.finish(true);
  const drift=group(root),rain=driftingPetals(drift,low?170:380,5.22,V());
  drift.scale.z=2.33;
  return (t,age)=>{
    drift.visible=age>=0&&age<7;
    if(drift.visible)rain(t+age*.85);
  };
}

function orchard(root,low){
  const basket=new Inlay(low);
  for(const k of sides){
    const x=k*3.12;
    for(let j=0;j<4;j++)basket.block('silk',j%2?0xb37145:0xbd795a,x+.16*j*k,.56,0,.147,.071,2.65);
    for(let j=0;j<3;j++)basket.block('silk',0xb46647,x+.58*k,.71+j*.153,0,.077,.135,2.65);
    for(const z of [-1.12,1.12]){
      basket.strand('gilt',gold,.06,t=>V(x+k*.526*t,.52-.51*sin(PI*t),z),14);
      basket.rod('gilt',gold,V(x+.5*k,0,z),V(x+.61*k,1.21,z),.064);
      basket.bead('gilt',champagne,x+.608*k,1.215,z,.094);
    }
  }
  basket.finish(root,false);
  // A short woody spur below each crown bears a folded leaf and two
  // cherries. Keep the branch sockets in the same frame as blossomTrees.
  const fruit=new Inlay(low),r=gardenRandom(39),{x,z,reach}=sites[2];
  const profile=[[0,-.91],[.62,-.75],[.97,-.23],[1,.26],[.79,.75],[.38,.9],[0,.59]];
  const blush=new T.Color(0xff7356),ink=new T.Color();
  for(const [i,pose] of plantings.filter(p=>p[5]==='cherry').entries()){
    const [tx,ty,tz,h]=pose;
    if(hypot(tx-x,tz-z)>reach)continue;
    const start=cherryFork(pose,i,x).sub(root.position),side=Math.sign(x-tx);
    const node=V(start.x+side*r(.11,.18),ty+.377*h,start.z+r(-.08,.08));
    fruit.rod('enamel',0x865231,start,node,.022,.013,6);
    fruit.bead('enamel',0x779133,...node.toArray(),.021,.023,.021,null,6);
    const flip=r()<.5?-1:1;
    fruit.cloth('enamel',(u,v)=>v===.5?0x91b841:0x357533,(u,v)=>{
      const fold=(v-.5)*(.012+.988*sin(PI*u));
      return node.clone().add(V(side*(.17*u-.068*fold),.024*sin(PI*u)-.08*u*u+.033*abs(fold),flip*(.136*u+.09*fold)));
    },6,2);
    const a=r(.34,.93),drop=r(.287,.328);
    for(const k of sides){
      const size=r(.074,.088),dx=k*.107*sin(a),dz=k*.107*cos(a);
      const p=node.clone().add(V(dx,-drop+k*.024,dz)),skin=new T.Color(r()<.5?0xc50b32:0xde1d38);
      fruit.strand('enamel',0x659039,.0085,[node,node.clone().add(V(.66*dx,-drop*.41,.66*dz)),
        p.clone().add(V(0,size*.35,0))],low?3:5,low?4:5);
      // A shallow stem dimple and a warmer sun-facing cheek.
      fruit.turn('enamel',(u,v)=>ink.copy(skin).lerp(blush,.38*sin(PI*u)**4*v).multiplyScalar(.57+.55*sin(PI*v)),
        ...p.toArray(),profile,low?8:13,V(size,size,size));
    }
  }
  const bunches=fruit.finish(root,false);
  bunches.name='Orchard cherries';
  const petals=driftingPetals(root,low?166:338,12,V());
  const scatter=group(root),burst=driftingPetals(scatter,low?301:645,7,V());
  return (t,age,eye)=>{
    bunches.visible=eye.lengthSq()<42*42;
    petals(t);
    scatter.visible=age>=0&&age<6.2;
    if(scatter.visible){
      burst(t+age*.7);
      scatter.position.x=1.61*sin(age*1.3);
      scatter.rotation.y=.285*age;
    }
  };
}

function pavilion(root,glass,low){
  const b=new Inlay(low),p=new Inlay(low);
  const r=glass?10.15:6.1,n=glass?16:10,y=glass?5.41:3.81,h=glass?9.06:5.44;
  const ring=(a,w,height)=>V(w*sin(a),height,w*cos(a));
  const pole=new Inlay(low);post(pole,0,0,y,glass?.205:.184);
  const posts=[];
  for(let j=0;j<n;j++){
    const a=TAU*(j+.5)/n,next=a+TAU/n;
    posts.push([...ring(a,r,0).toArray(),a]);
    const roof=(u,v)=>ring(a+TAU*u/n,r*(.113+.91*cos(PI*v*.5))+.196*sin(PI*u)*sin(PI*v),
      y+.72+h*(.84*sin(PI*.5*v)+.16*v**5));
    p.cloth('enamel',glass?j%2?0x7ad1df:0x8fefd8:j%2?0x1384a8:0x135584,roof,6,16);
    b.strand('gilt',gold,.067,t=>roof(.005,t),24);
    const arch=t=>ring(a+t*(next-a),r,y-.04+1.164*sin(PI*t)-1.21);
    b.strand('enamel',glass?verdigris:lake,.136,arch,26,8);
    b.strand('gilt',champagne,.039,t=>arch(t).add(V(.036*sin(a),-.164,.036*cos(a))),26);
    const loc=ring(a+PI/n,r,y+.28);
    b.ring('gilt',gold,...loc.toArray(),.41,.036,[0,a+PI/n,0]);
    for(let petal=0;petal<5;petal++){
      const c=petal*TAU/5;
      const q=ring(a+PI/n+.2*sin(c)/r,r,y+.297+.197*cos(c));
      b.bead('enamel',glass?pearl:rose,...q.toArray(),.085,.179,.097,[0,a+PI/n,-c],8);
    }
    b.bead('gilt',gold,...loc.toArray(),.088);
    if(!glass||j%2)pendant(b,loc.x,y-.24,loc.z,.39,glass?teal:rose);
    if(glass&&j%4!==3){
      for(let k=1;k<4;k++){
        const x=ring(a+TAU*k/(4*n),r,.04);
        b.rod('enamel',verdigris,x,x.clone().add(V(0,y-.216,0)),.032);
      }
      p.cloth('enamel',0x95e8e0,(u,v)=>ring(a+u*TAU/n,r,.021+v*(y-.03)),4,1);
    }
  }
  repeat(root,pole.finish(root,false),posts);
  for(const [w,e] of [[r,y],[r,y+.66],[r*1.03,y+.81],[r*.141,y+h+.72],[r*.79,y+h*.57+.68]]){
    b.ring('gilt',gold,0,e,0,w,.091,[PI/2,0,0],null,112);
  }
  b.turn('gilt',champagne,0,y+h+.58,0,[[1.24,0],[1.33,.23],[.68,.51],[.46,.67],[.21,1.33],[.031,2.51],[0,2.6]],28);
  b.bead('enamel',teal,0,y+h+2.69,0,.218,.432,.218);
  b.turn('stone',pearl,0,0,0,[[0,-.24],[r+.592+plinth,-.24],[r+.592+plinth,-.038],[r+.592,.019],[0,.019]],76);
  for(const radius of [.51,.86,r-.96,r-.56,r+.36])
    b.ring('gilt',gold,0,.027,0,radius,.035,[PI/2,0,0],V(1,1,.16),84);
  for(let j=0;j<n;j++){
    const a=TAU*j/n;
    for(const k of sides)b.strand('gilt',j%2?gold:0xb4783a,.026,t=>ring(a+k*.161*sin(PI*t),.85+(r-1.82)*t,.035),18);
  }
  b.finish(root,false);
  const skins=p.finish(root,false);
  if(glass)for(const {material} of skins.children){
    material.transparent=true;material.opacity=.31;material.depthWrite=false;
    material.roughness=.135;material.metalness=.24;material.forceSinglePass=true;
  }
}

function conservatory(root,low){
  pavilion(root,true,low);
  const r=gardenRandom(3068),beds=[];
  for(let j=0;j<98;j++){
    const a=j*2.4,d=r(5.3,9.58);
    if(abs(sin(a))<.31)continue;
    beds.push([sin(a)*d,0,cos(a)*d,r(1.07,2.38),a,j%6]);
  }
  const blooms=bouquets(root,beds,low);
  const flare=group(root),flutter=butterflies(root,low?12:20,V(0,1.81,3.73),2.43,2.03);
  const awake=butterflies(flare,low?19:31,V(0,1.42,2.78),3.51,2.25);
  return (t,age,eye,camera)=>{
    blooms(t,eye,camera);flutter(t);
    flare.visible=age>=0&&age<11;
    if(flare.visible){flare.position.y=2.6*s(age,0,5.1);awake(1.33*t)}
  };
}


function bellGlade(root,low){
  const rack=new Inlay(low),notes=[];
  for(let i=0;i<7;i++){
    const a=(i-3)*.491,h=2.56+.85*cos(1.16*a),x=4.7*sin(a),z=1.43-4.81*cos(a);
    const start=V(x,0,z);
    rack.strand('enamel',verdigris,.089,u=>V(x+.17*sin(u*TAU),h*sin(PI*u*.675),z+1.03*u*u),21,8);
    for(let k=0;k<5;k++){
      const c=k*2.4;
      rack.bead('silk',0x60a568,x+.29*sin(c),.46+.29*k,z+.29*cos(c),.21,.58,.085,[.62,c,.18]);
    }
    rack.bead('gilt',champagne,...start.toArray(),.331,.249,.317);
    const bell=new Inlay(low),pitch=i/7;
    const shape=[[.035,0],[.26,-.061],[.38,-.255],[.43,-.55],[.52,-.77],[.67,-.86],[.655,-.91],[.59,-.884],[.381,-.745],[.261,-.15],[0,-.092]];
    bell.turn('enamel',new T.Color(0xa88bff).lerp(new T.Color(0x07bfde),pitch),0,0,0,shape,36);
    for(const [y,w] of [[-.856,.652],[-.799,.568],[-.218,.371],[-.102,.292]])bell.ring('gilt',gold,0,y,0,w,.024,[PI/2,0,0]);
    for(let j=0;j<8;j++){
      const c=j*PI/4;
      bell.strand('gilt',champagne,.016,u=>V((.358+.134*u)*sin(c+u*.27),-.225-.52*u,(.358+.134*u)*cos(c+u*.27)),11);
    }
    bell.rod('gilt',gold,V(0,0,0),V(0,-.937,0),.024);
    bell.bead('gilt',gold,0,-.933,0,.124);
    const b=bell.finish(root,false);b.position.set(x+.17*sin(TAU),h*sin(.675*PI),z+1.03);
    b.scale.setScalar(1.22-.47*pitch);notes.push(b);
    b.userData.last=-10;
    b.traverse(m=>{if(m.isMesh)m.userData.ringBell=t=>{b.userData.last=t;return i}});
  }
  rack.finish(root,false);
  return (t,age)=>notes.forEach((m,i)=>{
    const sweep=age-.26*i,tap=t-m.userData.last,k=sweep>=0?Math.min(sweep,tap):tap;
    m.rotation.z=.032*sin(t+i)+.52*sin(k*10)*s(k,0,.07)*(1-s(k,.24,2.78));
  });
}
function maze(root,low){
  const leaves=leafTile(false);
  const m=new T.MeshStandardMaterial({map:leaves,bumpMap:leaves,bumpScale:.026,roughness:.83,vertexColors:true});
  const r=gardenRandom(310),borders=[];
  // Keep lavender along the walls, with a clear route on both sides.
  for(const [a,b,w,d] of hedgerows){
    const x=a+86,z=b+249;
    const g=new T.BoxGeometry(w,1.64,d,Math.ceil(4*w),7,Math.ceil(4*d));
    const {position:p,uv}=g.attributes;
    const shades=new T.Float32BufferAttribute(new Float32Array(3*p.count),3);
    g.setAttribute('color',shades);
    const length=Math.max(w,d);
    for(const side of sides)for(let off=-length*.5+.74;off<length*.5-.47;off+=r(.42,.724)){
      const amount=side*r(.717,.896);
      borders.push([x+(w>d?off:amount),-.03,z+(w>d?amount:off),r(.671,1.26),r(0,TAU),1]);
    }
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),t=p.getZ(i);
      const round=s(v,.515,.847)*.179;
      const edge=(v>.79?1:0)*(s(abs(u),.5*w-.34,.5*w)+s(abs(t),.5*d-.34,.5*d));
      p.setXYZ(i,u-.036*sin(t*4)*v-Math.sign(u)*s(abs(u),.5*w-.2,.5*w)*round,
        v+r(-.035,.035)-.123*edge,t+sin(u*4)*.043-Math.sign(t)*s(abs(t),.5*d-.2,.5*d)*round);
      const vertical=Math.abs(g.attributes.normal.getY(i))<.1;
      uv.setXY(i,(vertical?u+t+x+z:u+x)*.55,(vertical?v:t+z)*.55);
      const light=.244+.779*s(v,-.964,.92)+.088*sin((u+t)*2.34);
      shades.setXYZ(i,light,light+.021,light+.055);
    }
    g.computeVertexNormals();
    const hedge=add(root,g,m);hedge.position.set(x,.729,z);
  }
  const lavender=bouquets(root,borders,low);
  const glow=new Inlay(low);
  const zGate=16.8;
  const gate=garlands(root,low,677);
  const arch=t=>V(2.24*cos(t*PI),2.22+1.48*sin(t*PI),zGate);
  for(const k of sides){
    post(glow,k*2.24,zGate,2.26,.172);
    glow.strand('gilt',gold,.052,t=>arch(t).add(V(0,.077,k*.084)),42,8);
    const curl=t=>V(k*(2.23-1.13*t+.083*sin(TAU*t)),2.255+.581*sin(PI*t)+.598*t,zGate);
    glow.strand('gilt',gold,.029,curl,28);
    glow.gem(iris,...curl(1).toArray(),.092,.152,.092);
    for(let j=0;j<23;j++){
      const t=(j+.51)/23;
      gate.blossom(arch(t).add(V(0,.106*sin(j*4.31),k*.14)),V(-.46*cos(t*PI),-.431,k),.204,j%2, [0xc2a9ff,0xb47edd,0xfff8ec][j%3]);
    }
  }
  glow.strand('enamel',0x462a75,.097,arch,48,10);
  const star=t=>{
    const a=t*TAU,r=.261+.13*cos(5*a);
    return V(r*sin(a),3.01+r*cos(a),zGate);
  };
  glow.strand('gilt',champagne,.031,star,74);
  glow.ring('gilt',gold,0,3.01,zGate,.433,.031);
  glow.rod('gilt',gold,V(0,3.45,zGate),V(0,3.72,zGate),.027);
  glow.gem(0xb88dfd,0,3.01,zGate,.134,.164,.104);
  gate.finish(true);
  glow.turn('stone',pearl,0,0,0,[[1.25,-.19],[1.27,.26],[.71,.38],[.42,1.52],[.31,1.77],[.81,1.94],[.818,2.1],[0,2.12]],28);
  for(let j=0;j<4;j++)glow.ring('gilt',gold,0,2.96,0,.959,.052,[.38,j*.74,.21]);
  glow.bead('light',0xffdd86,0,2.96,0,.49);
  glow.finish(root,false);
  // Dots lead through a real sequence of open entrances, including the
  // half-turns between the nested walls.
  const track=[[0,19],[0,14.77],[14.78,14.77],[14.78,0],[10.61,0],[10.61,-10.67],[0,-10.67],[0,-6.47],[-6.5,-6.47],[-6.5,0],[-1.41,0]];
  const dots=[];
  for(let i=1;i<track.length;i++){
    const [x,z]=track[i-1],[a,b]=track[i],length=hypot(a-x,b-z),n=Math.ceil(length/.62);
    for(let k=0;k<n;k++)dots.push([x+(a-x)*k/n,.16,z+(b-z)*k/n,.103,k]);
  }
  const gems=batch(root,new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffed79}),dots);
  gems.frustumCulled=false;
  const light=halo([[0,1],[.16,.48],[.49,.12],[1,0]]);
  const signals=new T.Points(new T.BufferGeometry().setFromPoints(dots.map(d=>V(d[0],d[1],d[2]))),
    new T.PointsMaterial({map:light,color:0xffc445,transparent:true,depthWrite:false,size:1.21,blending:T.AdditiveBlending}));
  root.add(signals);
  return (t,age,eye,camera)=>{
    lavender(t,eye,camera);
    gems.visible=signals.visible=age>=0;
    gems.count=Math.floor(s(age,0,5)*dots.length);
    signals.geometry.setDrawRange(0,gems.count);
    gems.position.y=signals.position.y=.076*sin(4*t);
  };
}
function bandstand(root,low){
  pavilion(root,false,low);
  const sculpture=new Inlay(low);
  for(let i=0;i<3;i++){
    const p=i*2.4,x=2.3*cos(p),z=2.3*sin(p);
    sculpture.strand('gilt',gold,.096,t=>V(x+sin(PI*t),.45+t*2.96,z),24);
    sculpture.strand('gilt',gold,.116,t=>V(x-.89*t,.45+2.96*t,z),16);
    sculpture.strand('gilt',gold,.131,t=>V(x-.89+.89*t,3.41-.36*sin(PI*t),z),12);
    for(let j=1;j<9;j++){
      const u=j*.1;
      sculpture.rod('gilt',champagne,V(x-.89*u,3.41-.36*sin(PI*u),z),V(x-.89*u,.45+2.96*u,z),.016);
    }
    sculpture.bead('gilt',gold,x,.398,z,.714,.319,.264);
  }
  const harps=sculpture.finish(root,false),chord=new Inlay(true);
  chord.bead('light',champagne,-.142,.112,0,.162,.124,.081,[0,0,.34]);
  chord.rod('gilt',gold,V(0,.112,0),V(0,.743,0),.028);
  chord.strand('gilt',gold,.049,t=>V(.21*sin(1.78*t),.743-.29*t,0),9);
  harps.traverse(m=>{if(m.isMesh)m.userData.music=true});
  const notes=chord.finish(new T.Group(),false);
  const music=Array.from({length:9},()=>{const note=notes.clone();root.add(note);return note});
  return (t,age)=>{
    const alpha=s(age,0,.8)*(1-s(age,6.1,8.5));
    harps.rotation.y=s(age,0,8)*TAU;
    for(const [i,note] of music.entries()){
      const a=i*2.4+t*.76;
      note.visible=alpha>.002;if(!note.visible)continue;
      note.position.set(cos(a)*3.6,1.43+1.04*sin(a*3+i*1.4)+alpha,sin(a)*3.6);
      note.scale.setScalar(alpha*.81);note.rotation.z=cos(a)*.37;
    }
  };
}
function lookout(root,low){
  const b=new Inlay(low);
  for(let j=0;j<28;j++){
    const a=PI*(.25+1.5*j/27);
    const x=8.65*sin(a),z=8.65*cos(a);
    post(b,x,z,1.19,.117);
    b.bead('enamel',j%2?rose:teal,x,1.33,z,.147,.219,.147);
    if(j%4===0)pendant(b,x,1.874,z,.31,champagne);
  }
  for(const h of [.41,.78,1.157]){
    b.strand('gilt',gold,h>1?.079:.036,t=>{
      const a=PI*(.25+1.5*t);return V(8.65*sin(a),h,8.65*cos(a));
    },96);
  }
  b.turn('stone',pearl,0,0,0,[[0,-.3],[8.8+plinth,-.3],[8.8+plinth,-.038],[8.8,.011],[0,.012]],76);
  for(let j=0;j<32;j++){
    const a=TAU*j/32;
    b.strand('gilt',gold,.027,t=>V(8*t*cos(a+.21*t),.028,8*t*sin(a+.21*t)),18);
    b.gem(j%2?rose:teal,7.4*sin(a),.029,7.4*cos(a),.19,.016,.41,[0,a,0]);
  }
  b.finish(root,false);
  const bow=magicArch(root,30,22.3,3,-2.7,-35);
  const second=magicArch(root,27.1,20,1.41,-3,-36);
  return (t,age,eye,camera,moment)=>{
    if(moment?.duet&&age>=0)age=Math.min(age,7)+Math.max(0,age-38);
    bow(.18+.64*s(age,0,1.76)*(1-s(age,8,12)),1.12);
    second(.44*s(age,.69,2.91)*(1-s(age,9,12)),s(age,.43,3.17)*1.14);
  };
}

export function landmarks(parent,assets,low){
  const targets=[],states=[],activities={};
  const local=V();
  for(const [id,make] of [[1,roseArc],[2,orchard],[4,conservatory],[5,bellGlade],[6,maze],[7,bandstand],[9,lookout]]){
    const {x,z}=sites[id],anchor=group(parent,x,0,z);
    const tick=make(anchor,low);
    const friend=id===7?bellBunny(anchor,low):gardenFriends(id,anchor,low);
    if(friend)activities[id]=friend.gamePlay;
    fit(anchor,x,0,z,id,targets);
    states.push((t,eye,camera,moment)=>{
      local.set(eye.x-x,eye.y,eye.z-z);
      const d=local.length();
      anchor.visible=d<(low?72:105)&&(id!==1||d<(low?52:70));
      if(anchor.visible){
        const age=moment?.site===id?moment.age:-1;
        tick(t,age,local,camera,moment);
        friend?.tick(t,local,age,camera);
      }
    });
  }
  return {targets,activities,update(t,eye,moment,camera){for(const state of states)state(t,eye,camera,moment)}};
}
