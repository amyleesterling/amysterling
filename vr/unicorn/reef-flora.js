import * as T from 'three';
import {hall,gates,court,grotto,ridges,stream,reefClear,reefFloor,sandHeight} from './reef-layout.js?v=pearl7';
import {Surface,V,C,TAU,PI,sin,cos,max,sunlit,clusters} from './reef-surfaces.js?v=ripple52';

const {smoothstep:s}=T.MathUtils;
const fanColors=[0xef7fca,0xff7b7a,0xb28bee,0xf195dc,0x60aaf8];
const grassColors=[0x42d8ab,0x2cbdc8,0x63dbae,0x7ad39d,0x5a99e8];
const cups=[0xf0a6ef,0xa89dfd,0x78c3ff,0xffcca4,0xf788ab];
const tideMotion=`
  vec3 base=instanceMatrix[3].xyz;
  float current=tide*1.25+.41*base.x+.23*base.z;
  transformed.x+=flow*(.128*sin(current+position.y*.8)+.047*cos(2.84*current));
  transformed.z+=flow*(.068*cos(.92*current+position.x*2.));
`;

function outcrop(low,far=false){
  const g=new Surface();
  const foot=C(0x29416d),face=C(0x296083),top=C(0x349c98),garden=C(0x7f78ac);
  function rock(x,z,r,h,f){
    g.grid(low?9:14,low?5:7,(u,v)=>{
      const a=u*TAU;
      const n=sin(a*5+f+.74*v)*.052+.034*sin(3*a)+.021*cos(8*a-5*v);
      const crag=1-.117*s(v,.36,.63)+.112*s(v,.67,.79);
      const w=r*(1+n)*crag*(1-s(v,.68,1))**.47;
      const y=h*(-.29+1.32*v+.067*cos(a*3+f)*v+.023*sin(a*8+v*2)+n*.6);
      const p=V(x+w*cos(a),y,z+w*sin(a));
      const color=foot.clone().lerp(face,s(v,.14,.54)).lerp(top,s(v,.61,.95));
      const patch=.36+.34*sin(5*a-3*v)+.15*cos(a*11+f);
      color.lerp(garden,s(v,.31,.8)*max(0,patch)).multiplyScalar(.89+1.32*n+.098*sin(34*v+f));
      return [p,color];
    },true);
  }
  rock(0,0,.853,1,0);
  rock(.53,.28,.443,.628,1.41);
  if(!far)rock(-.42,-.45,.412,.77,3.1);
  if(!low)rock(-.44,.46,.412,.48,.62);
  return g.geometry();
}

function shelf(low){
  const g=new Surface();
  const foot=C(0x325083),rim=C(0xf3edff),pink=C(0xf3a3d8);
  for(let i=0;i<(low?3:4);i++){
    const wobble=i*2.28;
    g.grid(low?12:32,low?2:5,(u,v)=>{
      const a=u*TAU,r=(1+.083*sin(5*a+wobble)+.058*cos(3*a))*(.12+.88*v)*(.88-i*.105);
      const p=V(r*cos(a)+.13*cos(wobble),.19*i+.07*r*cos(a+i)+.04*sin(a*6-i)+.174*v*v+.014*cos(14*a)*v,r*sin(a)+.17*sin(wobble));
      const body=foot.clone().lerp(pink,.38+.58*v);
      body.lerp(rim,s(v,.75,1)*.93).multiplyScalar(.91+.09*cos(10*a));
      return [p,body,.082*v];
    },true);
  }
  return g.geometry();
}

function coral(low,far=false){
  const g=new Surface(),rand=stream(707);
  const trunk=C(0x655989),bark=C(0xf3aced),tip=C(0xffeff8);
  const fingers=far?4:low?5:7;
  g.tube([V(0,-.31,0),V(0,-.11,.01),V(0,.064,.029),V(.014,.19,.037)],
    [.013,.13,.138,.021],trunk,bark,far?4:7,.1);
  for(let i=0;i<fingers;i++){
    const a=i/(fingers-1)*2-1;
    const h=rand(.92,1.13)-a*a*.37,x=.61*a;
    const z=rand(-.19,.22);
    const abc=f=>V(x*f*(1.46-.46*f)+.046*sin(f*5),h*f,z*f+.049*cos(4*f+x*5));
    const branch=[abc(-.037),abc(.26),abc(.56),abc(.81),abc(1),abc(1.034)];
    g.tube(branch,[.056,.044,.037,.029,.016,.001],trunk,tip,low?4:5,.45);
    for(let j=0;j<(far?1:low?2:4);j++){
      const t=.29+j*.158,c=abc(t),side=(j+i)%2?1:-1,r=rand(.114,.216);
      const end=c.clone().add(V(side*r,rand(.134,.231),.107*sin(i+j*3)));
      const elbow=c.clone().lerp(end,.62).add(V(.051*side,-.025,.027));
      g.tube([c,elbow,end,end.clone().add(V(0,.013,0))],[.028,.021,.013,.001],bark,tip,4,.45);
      if(!low&&j%2){
        const sprout=elbow.clone().add(V(-side*.063,.108,.062));
        g.tube([elbow,sprout,sprout.clone().add(V(0,.01,0))],[.015,.011,.001],bark,tip,4,.45);
      }
    }
  }
  return g.geometry();
}

// Venus sea fan. New ribs fork between older ones and the smallest
// twigs fuse back into their neighbours. All the junctions sway together
// because the current depends on each vertex's position on the fan.
function lace(low,far=false){
  const g=new Surface(),random=stream(902);
  const base=C(0x5b164e),outer=C(0xffe395),core=C(0xff6a58);
  const tiers=far?[1,4,8,13]:low?[1,4,7,11,17,25]:[1,4,7,12,19,26,37,49];
  function nail(u,v){
    const a=u*(1.38-.103*v);
    const h=v*(.857+.148*cos(5*a)+.091*sin(9*a)*v+.045*sin(16*a)*v);
    const x=h*sin(a)*.972+.05*sin(4*v)*v;
    const y=.04+.94*h*cos(a)+.104*v;
    const z=.219*x*x+.093*v*sin(6*a+2.13*y)+.072*sin(x*4);
    return V(x,y,z);
  }
  const thickness=far?1.34:low?1.14:1;
  const rib=(p,q,a,b,r,tip)=>{
    const sway=random(-r,r);
    const middle=p.clone().lerp(q,.49).add(V(sway,random(-.009,.009),sway*.93));
    const line=far?[p,q]:[p,middle,q];
    const taper=far?[r,tip]:[r,(r+tip)*.472,tip];
    g.tube(line,taper.map(v=>v*thickness),a,b,far||low?3:4,.419);
  };
  let prev=[nail(0,0)],first=base;
  g.tube([V(.016,-.16,.01),V(0,-.018,0),prev[0],V(0,.096,.011)],[.136,.096,.06,.001],base,core,low?5:7,.419);
  for(let i=1;i<tiers.length;i++){
    const n=tiers[i],level=[],v=i/(tiers.length-1);
    const last=i===tiers.length-1;
    const next=core.clone().lerp(outer,v*v);
    const radius=.0043+.021*(1-v)**2;
    for(let j=0;j<n;j++){
      const k=j/(n-1);
      const from=prev[Math.round((prev.length-1)*k)],p=nail(2*k-1+random(-.29,.29)/n,v*random(.956,1.039));
      const end=last?.002:radius;
      rib(from,p,first,next,radius*1.28,end);
      if(!far&&j&&i>1&&(random()<.69||last)){
        const offset=level[j-1].clone().lerp(p,.33+random(-.11,.11));
        offset.y+=random(-.046,.047);
        const r=.0036+.006*(1-v);
        g.tube([level[j-1],offset,p],[r,r*.71,r],next,core,3,.419);
      }
      if(!far&&last){
        const bud=p.clone().sub(from).normalize().multiplyScalar(random(.04,.101)).add(p);
        rib(p,bud,next,outer,radius*1.28,.0014);
        if(j%3===0&&!low)g.bead(bud,V(.01,.014,.01),outer,4,3,.419*max(0,bud.y)**1.48);
      }
      level.push(p);
    }
    prev=level;first=next;
  }
  return g.geometry();
}

function fanBanks(rocks){
  const rand=stream(1137),banks=[];
  const colors=[0xffeadc,0xff99f5,0xffbf7c,0xff7dc9,0xffc86a];
  for(const [x,y,z,size] of rocks){
    if(size.x>1.4&&rand()<.59)continue;
    const angle=rand(-1.51,1.51);
    const height=rand(1.02,1.96)+size.x*.229;
    const tint=colors[Math.floor(rand()*colors.length)];
    banks.push([x,y+.556*size.y,z,height,angle,tint,rand(-.31,.31)]);
  }
  return banks;
}

function eelgrass(low){
  const g=new Surface(),rand=stream(272),n=low?7:11;
  const base=C(0x2a4170),tip=C(0x9af8ee);
  for(let i=0;i<n;i++){
    const theta=i*2.41;
    const h=rand(.49,1.31),bias=rand(.08,.37),width=rand(.023,.056);
    g.grid(2,low?4:6,(u,v)=>{
      const a=theta+.46*v*v;
      const r=bias*(.31+v)+.084*sin(v*5+theta);
      const w=(u-.5)*2*width*(1-v**3)*(.76+.24*sin(v*PI));
      const p=V(r*sin(a)+w*cos(a),v*h-.069+.007*sin(PI*u),r*cos(a)-w*sin(a));
      const c=base.clone().lerp(tip,.11+.87*v).multiplyScalar(.8+.31*sin(PI*u));
      return [p,c,v*v];
    });
  }
  return g.geometry();
}

function anemone(low){
  const g=new Surface();
  const body=C(0xff9071),pearl=C(0xfffadb),stem=C(0xac6098);
  g.bead(V(0,.16,0),V(.38,.21,.38),body,8,4,.19);
  const n=low?13:23;
  for(let i=0;i<n;i++){
    const a=i*2.3999,k=(i+.4)/n,h=.71-.26*k+.052*sin(i*27);
    const ray=(r,y)=>V(r*cos(a),y,r*sin(a));
    const p=ray(.21+.41*k,h);
    g.tube([ray(.14*k,.089),ray(.31*k+.11,.32),p,p.clone().add(V(0,.031,0))],
      [.046,.036,.023,.001],stem,pearl,4,.78);
    if(!low&&i%3===0)g.bead(p,V(.038,.043,.038),pearl,5,3,.78*h**1.48);
  }
  return g.geometry();
}

// A bed of fluted, trumpet-shaped corals beneath the nearest rays of light.
function goblet(low){
  const g=new Surface();
  const ink=C(0x3556a2),flute=C(0xefedff),inside=C(0xffdfde);
  g.grid(low?18:42,7,(u,f)=>{
    const a=u*TAU,v=f<.86?f/.86:1;
    const rim=.82+.104*sin(a*5)+.046*cos(a*10);
    const r=(.13+.68*v**3.32+.068*cos(9*a)*v)*rim*(f>.91?.6:1);
    const point=V(r*cos(a),v*(1+.06*sin(a*5)*v*v)-.03-(f>.91?.053:0),r*sin(a));
    const c=ink.clone().lerp(flute,v).lerp(inside,s(f,.72,1)).multiplyScalar(.77+.25*cos(9*a));
    return [point,c,.103*f];
  },true);
  g.bead(V(0,.899,0),V(.45,.17,.45),inside,10,4,.091);
  return g.geometry();
}

function seaStar(){
  const g=new Surface(),dark=C(0xd05e56),light=C(0xffdf8e);
  for(let i=0;i<5;i++){
    const a=i*TAU/5,d=V(cos(a),0,sin(a)),n=V(-sin(a),0,cos(a));
    g.grid(5,5,(u,v)=>{
      const w=.345*(1-.96*v),t=PI*u;
      const p=d.clone().multiplyScalar(.024+.941*v).addScaledVector(n,w*cos(t)+.096*sin(4*v));
      p.y=.104*(1-v)+.023+w*.41*sin(t);
      return [p,dark.clone().lerp(light,.21+.69*sin(t)**3)];
    });
  }
  return g.geometry();
}

export function gardens(parent,tide,low){
  const {batch,update}=clusters(parent),rnd=stream(355);
  const choose=a=>a[Math.floor(rnd()*a.length)];
  const stone=sunlit(new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}),tide,'rock');
  const living=sunlit(new T.MeshStandardMaterial({vertexColors:true,roughness:.67,side:T.DoubleSide}),tide,'flora',tideMotion);
  const rocks=[],discs=[],fans=[],grass=[],jewels=[],lilies=[],stars=[];
  for(const {x,z,y,r,h} of ridges){
    rocks.push([x,y,z,V(r,h,r),rnd(0,TAU),choose([0xbff6ff,0xe1c4ff,0xf8e3ff,0xcdffff])]);
    fans.push([x,y+.83*h,z,rnd(.64,1.28)+.19*r,rnd(0,TAU),choose(fanColors),rnd(-.25,.25)]);
    const n=low?3:6;
    for(let i=0;i<n;i++){
      const a=rnd(0,TAU),dx=cos(a)*r,dz=sin(a)*r,dy=rnd(.3,.79)*h;
      const size=rnd(.46,1)+.11*r;
      discs.push([x+dx*.77,y+dy,z+dz*.77,size,a,choose(cups),rnd(-.26,.26)]);
      const t=rnd(.63,.97);
      if(i%2===0){
        jewels.push([x+dx*.91,y+dy+.17*size,z+dz*.91,size*.72,a,choose(cups)]);
        fans.push([x+dx*.76,y+t*h*.68,z+dz*.76,size*1.36,-a+PI/2,choose(fanColors)]);
      }else{
        lilies.push([x+.54*dx,y+h*.68,z+.54*dz,rnd(.52,1.25)+.19*r,a,choose(cups),rnd(-.29,.29)]);
      }
      const gx=x+dx*1.09,gz=z+dz*1.09;
      if(Math.hypot(gx,gz+5)>7.72)grass.push([gx,sandHeight(gx,gz),gz,size*rnd(.71,1.55),a,choose(grassColors)]);
    }
  }
  for(let i=0;i<1350;i++){
    const d=rnd(7.81,78),a=rnd(0,TAU),x=sin(a)*d,z=cos(a)*d-5;
    if(!reefClear(x,z,.03))continue;
    const y=reefFloor(x,z);
    if(i%4===0){
      stars.push([x,y+.012,z,rnd(.121,.353),a,choose([0xffac77,0xff9ccb,0xfbd0a3])]);
    }else if(i%3===0){
      grass.push([x,y,z,rnd(.16,.58),a,choose(grassColors)]);
    }
  }
  // Small reefs colonise the bases of columns, shaded tunnel entrances
  // and the sunlit face of each arch. Their tall stems turn outwards,
  // leaving the architectural centre lines open for a pair of swimmers.
  const bright=[0xff9497,0xffbf6b,0xff8bce,0x92e7ed,0xe7abf1];
  function reeflet(x,z,r,angle,hue,scale=1) {
    const y=sandHeight(x,z),h=r*rnd(.28,.65);
    rocks.push([x,y-.061,z,V(r,h,r),angle,0xb8dae6]);
    const at=(a,w,up,size,colors)=>[x+cos(a)*r*w,y+up*h,z+sin(a)*r*w,size*scale,-a+PI*.5,choose(colors),rnd(-.18,.18)];
    fans.push(at(angle,.39,.59,rnd(.83,1.84),hue));
    discs.push(at(angle+.78,.42,.68,rnd(.51,.95),hue));
    lilies.push(at(angle-.84,.51,.44,rnd(.71,1.38),hue));
    jewels.push(at(angle+2.4,.69,.39,rnd(.52,.93),bright));
    for(let i=0;i<(low?3:6);i++){
      const a=angle+2.39*i,g=at(a,rnd(.78,1.31),0,rnd(.42,1.33),grassColors);
      g[1]=sandHeight(g[0],g[2]);grass.push(g);
      if(i%3===1)jewels.push(at(a,.74,.18,rnd(.4,.64),hue));
    }
  }
  const sides=[-1,1];
  for(const [x,z,a] of court)reeflet(x+.46*sin(a),z+.46*cos(a),.92,a,bright,1.17);
  for(const side of sides){
    for(const k of hall){
      const x=12+side*4.47,z=k-31;
      reeflet(x+.86*side,z+.21,1.13,rnd(0,TAU),cups,1.16);
      if(k===-9||k===9)reeflet(x+.07*side,z+Math.sign(k)*1.22,.88,.26,bright,.8);
    }
    for(const x of grotto){
      const z=28+side*3.93;
      reeflet(x-.84,z,.93,PI*.5,cups,1.18);
      reeflet(x+1.11,z+.22*side,1.18,PI*.5,cups,1.47);
      for(let j=0;j<(low?2:4);j++){
        const dx=x+rnd(-1.21,1.21);
        const y=rnd(.28,2.48),size=rnd(.52,.94);
        discs.push([dx,y,z-.01*side,size,.18*j,choose(cups),rnd(-.14,.14)]);
        if(j%2)jewels.push([dx,y+.41*size,z-.39*side,.53,0,choose(cups)]);
      }
    }
    for(const [x,z,r,h] of gates){
      for(const facing of sides){
        reeflet(x+side*(r+.32),z+facing*1.27,1.22,0,bright,1.36);
        reeflet(x+side*(r-1.03),z+facing*1.38,.91,.45,cups,.94);
      }
      for(let j=1;j<(low?8:12);j++){
        const t=(j+rnd(-.28,.33))/(low?8:12);
        const u=PI*t,px=x-r*cos(u),pz=z+.51*sin(3*u)+side*rnd(.78,1.29);
        const y=h*sin(u)+.17*sin(3*u)+rnd(-.23,.58);
        const size=rnd(.58,1.13);
        const tint=choose(j%2?cups:bright);
        discs.push([px,y,pz,size,rnd(0,PI),tint,rnd(-.21,.21)]);
        if(j%3)fans.push([px,y+.13,pz,rnd(.68,1.82),rnd(-.84,.84),tint,.29*cos(u)]);
        else jewels.push([px,y+.48*size,pz+side*.21,size,0,choose(cups)]);
        if(j%2===0)lilies.push([px+.53,y+.04,pz-side*.32,rnd(1.02,1.41),u,choose(bright),.19]);
      }
    }
    for(let j=0;j<6;j++){
      const a=j*.47+1.73;
      reeflet(3+side*3.51*sin(a),-59+3.32*cos(a),1.08,a,bright,1.29);
    }
  }
  for(let j=0;j<96;j++){
    const a=j*2.4,r=rnd(7.76,11.76);
    const x=r*cos(a),z=r*sin(a)-5,y=sandHeight(x,z);
    if(!reefClear(x,z,.06))continue;
    if(j%3===0)jewels.push([x,y,z,rnd(.31,.68),a,choose(bright)]);
    else grass.push([x,y,z,rnd(.23,.71),a,choose(grassColors)]);
  }
  batch('Venus sea fans',lace(low),living,fanBanks(rocks),low?21:33,lace(true,true),low?8:13);
  batch('Coral limestone',outcrop(low),stone,rocks,low?45:57,outcrop(true,true),low?11:23);
  batch('Rose plate coral',shelf(low),living,discs,low?19:28,low?null:shelf(true),10);
  batch('Violet sea fans',coral(low),living,fans,low?21:32,coral(true,true),low?10:16);
  batch('Eelgrass',eelgrass(low),living,grass,low?15:22,low?null:eelgrass(true),9);
  batch('Anemones',anemone(low),living,jewels,low?11:19,low?null:anemone(true),9);
  batch('Trumpet corals',goblet(low),living,lilies,low?17:28,low?null:goblet(true),13);
  batch('Stars in the sand',seaStar(),living,stars,low?12:18);
  return update;
}
