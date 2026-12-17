// Three little nocturnal species. Units are metres, faces point along
// +Z. Each surface belongs to one moving part and has a local UV chart.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
const V=(...p)=>new T.Vector3(...p),C=v=>new T.Color(v),TAU=2*Math.PI;

const {PI,sin,cos,abs,max,sqrt}=Math;
const navy=C(0x211640),ink=C(0x0b0928),plum=C(0x4b265f),snow=C(0xfffbed),ice=C(0xadffff);
const gold=C(0xffb247),peach=C(0xfc927e),shell=C(0xffecd3),orchid=C(0xee85e6);
const violet=C(0x665dcb),blue=C(0x2196cc),aqua=C(0x54f4fc),sky=C(0xb8bbff);
const sideways=[-1,1];

class Model extends Bed {
  parts=[];
  // y selects a surface pattern. z specifies the bioluminescence.
  part(joint,pattern=0,glow=0){
    this.end();
    this.partID=[joint,pattern,glow];
  }
  end(){
    while(this.parts.length<3*this.growth.length)this.parts.push(...this.partID);
  }
  finish(){
    this.end();
    const geo=this.geometry();
    geo.setAttribute('part',new T.Float32BufferAttribute(this.parts,3));
    geo.deleteAttribute('growth');
    return geo;
  }
}

// Ellipsoidal corneas carry a radial iris chart. The far hemisphere
// stays dark, even in profile, and the pupils bend with the eye.
function eye(b,center,size,yaw,n,k){
  b.sheet(n,k,(u,v)=>{
    const a=TAU*u,e=PI*.999*(v-.5);
    const x=cos(a)*cos(e),y=sin(e),z=sin(a)*cos(e);
    const r=1+max(0,-z)*3;
    const p=V(size.x*x*cos(yaw)+size.z*z*sin(yaw),size.y*y,
      size.z*z*cos(yaw)-size.x*x*sin(yaw)).add(center);
    return [p,ink,0,r*x,r*y];
  },true);
}

function feather(b,start,end,w,curve,base,tip,n,k){
  b.sheet(n,k,(u,v)=>{
    const a=u*TAU;
    const h=sin(v*PI)**.67;
    const p=start.clone().lerp(end,v).addScaledVector(curve,h);
    p.x+=w*cos(a)*h;p.z+=w*sin(a)*h*.49;
    const c=base.clone().lerp(tip,.17*v+.82*v**3);
    return [p,c];
  },true);
}

function nest(b,full){
  const bark=C(0x422a68),dusk=C(0x253675),bronze=C(0xaa6855);
  b.part(0,2,.03);
  const arm=t=>V((t-.5)*.923,.056+.069*sin(2.1*PI*t)**2-.067*sin(PI*t)**4,-.061*cos(2*PI*t));
  b.tube(arm,t=>.026+.043*sin(PI*t),bronze,bark,full?9:5,full?18:10);
  b.tube(t=>V(-.11*sin(PI*t),.069*t-.421*(1-t),.042*(2*t-1)),t=>.118-.031*t,bark,bronze,full?9:5,6);
  for(const side of sideways){
    const twig=t=>V(side*(.213+.364*t),.083+.097*t*t,-.021-.374*t+.047*sin(PI*t));
    b.tube(twig,t=>.033-.027*t,bark,dusk,full?6:4,6);
    b.part(0,3,.18);
    for(let j=0;j<(full?6:3);j++){
      const a=side*.471+2.39997*j;
      const root=twig(.28+.119*j);
      b.leaf(root,a,.213+.057*sin(a),.148+.064*cos(a),.081,dusk,j%2?ice:orchid,0,full?4:2);
    }
    for(let i=0;i<(full?4:2);i++){
      const root=twig(.867+.037*i);
      const p=root.clone().add(V(.053*cos(i*2.4),.031+.063*sin(i*2.4),.043));
      b.part(0,2,.087);
      b.tube(t=>root.clone().lerp(p,t),.01,bark,bronze,4,2);
      b.part(0,0,.641);
      b.ellipse(p,V(.033,.037,.036),(u,v)=>gold.clone().lerp(i%2?peach:shell,v),full?8:5,full?6:4);
    }
    b.part(0,2,.03);
  }
}

export function owlet(level,low){
  const b=new Model(),full=level&&!low;
  const n=level?low?18:26:10,k=level?low?11:16:6;
  nest(b,full);
  // The three front toes curl over the same bough, even at rest.
  for(const side of sideways){
    const x=side*.106;
    b.part(0);
    b.ellipse(V(x,.173,.072),V(.069,.086,.087),gold,level?9:6,5);
    for(let i=-1;i<=1;i++){
      b.tube(t=>V(x+.037*i*(.71+.45*t),.153-.088*t*t,.059+.096*sin(1.736*t)),
        t=>.024-.013*t,gold,peach,level?5:3,level?6:3);
    }
  }
  // Curved mantle, bleached bib and a row of scalloped throat feathers.
  b.part(5,1,.069);
  b.ellipse(V(0,.412,-.018),V(.292,.309,.255),(u,v)=>violet.clone().lerp(plum,v),n,k);
  b.part(5,3,.037);
  b.ellipse(V(0,.408,.08),V(.232,.251,.18),(u,v)=>shell.clone().lerp(sky,v**4*.42),n,k);
  if(level)for(let row=0;row<3;row++){
    const count=3+row%2;
    for(let j=0;j<count;j++){
      const x=(j-(count-1)*.5)*.077,y=.297+.076*row+.13*x*x;
      const z=.08+.18*sqrt(max(0,1-(x/.232)**2-((y-.408)/.251)**2));
      b.part(5,1,.117);
      b.tube(t=>{
        const f=x+.061*(t-.5),h=y-.024*sin(PI*t);
        return V(f,h,.086+.18*sqrt(max(0,1-(f/.232)**2-((h-.408)/.251)**2)));
      },t=>.005+.009*sin(PI*t),blue,sky,4,6);
      b.part(5,0,.487);
      b.ellipse(V(x,y+.009,z+.004),V(.007,.013,.006),gold,5,4);
    }
  }
  b.part(6,2,.116);
  for(let i=-1;i<=1;i++){
    feather(b,V(.067*i,.429,-.193),V(.137*i,.047,-.581+.054*abs(i)),.083,V(0,.003,-.077),
      navy,i?sky:ice,level?8:4,level?8:4);
  }
  for(const side of sideways){
    const joint=side*3;
    b.part(joint,1,.091);
    b.ellipse(V(side*.246,.438,-.04),V(.106,.189,.207),violet,level?14:7,level?9:5);
    // Each layer narrows to a separate tapered primary.
    for(let j=0;j<(level?6:4);j++){
      const f=j/(level?5:3);
      const base=V(side*(.204+.074*f),.554-.021*f,.118-.133*f);
      const end=V(side*(.282+.022*f),.224-.087*f,.076-.341*f);
      b.part(joint,2,.124);
      feather(b,base,end,level?.057:.083,V(.071*side,.013,-.036),
        violet,f>.72?orchid:ice,level?8:5,level?9:4);
      if(level){
        const p=base.clone().lerp(end,.589).add(V(.114*side,-.014,-.038));
        // A smaller overlapping layer of spotted coverts.
        b.part(joint,2,.071);
        feather(b,base.clone().add(V(.032*side,.018,0)),base.clone().lerp(end,.509).add(V(.122*side,0,0)),
          .039,V(.041*side,.017,.004),sky,violet,6,7);
        b.part(joint,0,.47);
        b.ellipse(p,V(.014,.018,.013),snow,6,4);
      }
    }
  }
  b.part(1,1,.067);
  b.ellipse(V(0,.748,.006),V(.377,.306,.297),(u,v)=>violet.clone().lerp(blue,.43*sin(PI*v)),n,k);
  for(const side of sideways){
    // Ear tufts, soft rounded cheeks and pearl eyebrows.
    b.part(1,2,.112);
    for(let j=0;j<(level?3:2);j++){
      feather(b,V(.211*side,.899,.016),V(side*(.34+.041*j),1.174-.079*j,-.074),
        .082,V(.024*side,.009,-.011),violet,j?orchid:shell,level?9:5,level?8:4);
    }
    const x=.153*side;
    b.part(1,3,.053);
    b.ellipse(V(x,.742,.186),V(.184,.204,.115),(u,v)=>shell.clone().lerp(snow,.673*v),n,k);
    b.part(1,2,.081);
    const brow=t=>V(side*(.053+.241*t),.887+.047*sin(PI*t)+.047*t,.258-.111*t*t);
    b.tube(brow,t=>.004+.027*sin(t*PI)**.843,shell,snow,level?8:4,level?14:5);
    if(level)for(const j of [0,1]){
      const tuft=t=>V(side*(.226+.133*t),.698+j*.063+.093*t-.03*sin(PI*t),.202-.119*t);
      b.tube(tuft,t=>.042*(1-t)**.53+.001,shell,snow,6,7);
    }
    if(level){
      b.part(1,0,.097);
      b.ellipse(V(.224*side,.654,.281),V(.048,.024,.016),peach,10,5);
      for(let j=0;j<3;j++){
        b.part(1,0,.47);
        b.ellipse(V((.202+.022*j)*side,.651+.014*(j%2),.292),V(.005,.006,.006),snow,5,4);
      }
    }
    b.part(2,4);
    eye(b,V(x,.759,.279),V(.107,.121,.079),side*.083,n+2,k+2);
  }
  b.part(1,0,.137);
  b.sheet(level?13:7,level?9:5,(u,v)=>{
    const r=.069*(.014+sin(PI*v)**.746*(.48+.667*v));
    return [V(r*cos(TAU*u),.613+.129*v,.346-.051*v+.059*sin(PI*v)+r*sin(TAU*u)),peach.clone().lerp(gold,v)];
  },true);
  // A small waxing crescent and its crown of stars follow the skull.
  const forehead=(x,y)=>V(x,y,.01+.297*sqrt(max(0,1-(x/.377)**2-((y-.748)/.306)**2)));
  b.part(1,0,.529);
  b.sheet(level?5:3,level?22:10,(u,v)=>{
    const x=(v-.5)*.132,y=.984-(.027+.028*u)*sin(PI*v)**.817;
    return [forehead(x,y),gold.clone().lerp(snow,.671*u)];
  });
  if(level)for(let j=-2;j<=2;j++){
    const p=forehead(.039*j,.985+.031*cos(j*1.07));
    b.ellipse(p,V(.006,.01,j===0?.014:.008),j===0?snow:gold,7,4);
  }
  return b.finish();
}

function veil(b,point,n,k,base,tip){
  b.sheet(n,k,(u,v)=>{
    const rib=.081*cos(TAU*7*u);
    const c=base.clone().lerp(tip,.043+.763*v+rib).lerp(ice,v**7*.727);
    return [point(u,v),c];
  });
}

export function starKoi(level,low){
  const b=new Model(),n=level?low?17:25:10,k=level?low?18:26:11;
  // Both engraved gill covers and the smile follow this same profile.
  const width=v=>.238*sin(v*PI)**.547*(1.41-1.037*v)+.054*v*(1-v**24);
  const shape=(v,a)=>{
    const r=width(v);
    return V(r*cos(a)*.773,r*sin(a)+.027*sin(PI*v),.584-1.13*v);
  };
  const muzzle=(x,y)=>{
    let lo=0,hi=.24;
    for(let j=0;j<13;j++){
      const v=(hi+lo)*.5;
      if((x/.773)**2+(y-.027*sin(PI*v))**2>width(v)**2)lo=v;else hi=v;
    }
    return V(x,y,.585-1.13*hi);
  };
  b.part(0,5,.117);
  b.sheet(n+2,k+3,(u,t)=>{
    const v=.5-.5*cos(t*PI);
    return [shape(v,u*TAU),blue,0,u,v];
  },true);
  for(const side of sideways){
    b.part(0,4);
    eye(b,V(side*.134,.077,.392),V(.068,.073,.054),side*1.04,level?16:8,level?11:6);
    b.part(0,0,.277);
    const corner=muzzle(.071,-.033);
    const barbel=t=>V(side*(corner.x+.143*t+.032*sin(3.35*t)),-.034-.113*t+.037*sin(7*t),corner.z-.344*t*t);
    b.tube(barbel,t=>.013-.007*t,peach,ice,level?5:3,level?13:6);
    b.ellipse(barbel(1),V(.017,.019,.016),shell,5,4);
    b.part(0,0,.144);
    if(level)b.tube(t=>{
      const p=shape(.309+.071*sin(PI*t),.983-1.964*t);
      p.x=side*(p.x+.001);return p;
    },t=>.001+.006*sin(PI*t)**.41,ice,gold,5,19);
    // Long split tail and ribbon rays, with independent pectoral fans.
    const fluke=(u,v)=>{
      const d=v*(.274+.346*sin(PI*.914*u)**1.181);
      return V(.022*sin(u*TAU*2.61)*v,side*(.033+d*(.12+.568*u)+.056*sin(PI*v)),
        -.462-d+.147*sin(PI*u)*v);
    };
    b.part(0,6,.173);
    veil(b,fluke,level?16:7,level?10:4,violet,aqua);
    if(level)for(const u of [.14,.39,.64,.867]){
      b.tube(t=>fluke(u,t),t=>.008-.005*t,blue,ice,4,7);
    }
    const ribbon=t=>fluke(.687,1).lerp(V(0,side*.19,-1.347),t).add(V(.072*sin(t*5),side*.117*sin(t*PI),0));
    b.tube(ribbon,t=>.019-.012*t,violet,ice,level?5:3,level?13:6);
    b.part(0,0,.79);
    b.ellipse(ribbon(1),V(.018,.019,.031),ice,6,4);
    const fin=(u,v)=>{
      const d=v*(.143+.251*sin(PI*u)**.727);
      return V(side*(.151+d*(.553+.447*u)),-.031-d*(.69-.848*u)+.071*sin(v*PI),.139-d*(1.041-.29*u)-.079*u);
    };
    b.part(side,6,.156);
    veil(b,fin,level?13:6,level?7:4,violet,shell);
    if(level)for(let j=0;j<4;j++)b.tube(t=>fin(j*.233+.117,t),.005,peach,ice,4,6);
  }
  const sail=(u,v)=>{
    const p=shape(.287+.612*u,PI*.5);
    return p.add(V(.014*sin(29*u)*v,-.031+v*(.19*sin(PI*u)+.041),-.113*v));
  };
  b.part(0,6,.189);
  veil(b,sail,level?19:9,level?8:3,violet,peach);
  b.part(0);
  b.tube(t=>muzzle((t-.5)*.143,-.032-.019*sin(PI*t)),t=>.003+.004*sin(t*PI),plum,plum,5,12);
  b.part(0,0,.69);
  if(level)for(let i=-1;i<2;i++){
    const p=shape(.148+.038*i,.5*PI);
    b.ellipse(p,V(i?.012:.023,.009,i?.017:.024),i?ice:gold,8,5);
  }
  return b.finish();
}

export function dragonfly(level,low){
  const b=new Model(),n=level?low?10:14:6;
  b.part(0,1,.153);
  b.ellipse(V(0,.005,.063),V(.059,.067,.106),blue,n,level?9:4);
  b.ellipse(V(0,.024,.172),V(.076,.057,.061),violet,n,level?9:4);
  for(const side of sideways){
    b.part(0,4);
    eye(b,V(.046*side,.041,.199),V(.044,.048,.046),side*.217,n,level?10:6);
    if(level){
      const antenna=t=>V(side*(.017+.053*t),.069+.097*t-.041*t*t,.19+.061*t*t);
      b.part(0,1,.197);
      b.tube(antenna,t=>.005-.003*t,navy,gold,4,7);
      b.part(0,0,.694);
      b.ellipse(antenna(1),V(.008,.011,.01),gold,7,4);
    }
    if(level)for(let j=0;j<3;j++){
      b.part(0);
      b.tube(t=>V(side*(.022+.046*sin(t*PI)),-.123*t,.013+.043*j+.023*t),.005,navy,peach,4,6);
    }
    for(let j=0;j<2;j++){
      const wing=(u,v)=>{
        const a=sin(v*PI)**.617;
        const f=(u-.5)*a;
        const w=(j?.372:.424)*v;
        return V(side*(.029+w+.032*f),.031+.024*sin(v*PI)+.023*f,
          (j?.037:.097)+(j?-.203:.135)*v+(j?.173:.119)*f);
      };
      b.part(side*(j+1),7,.117);
      veil(b,wing,level?5:2,level?15:6,orchid,aqua);
      if(level){
        for(const u of [.027,.993])b.tube(t=>wing(u,t),.003,navy,gold,4,13);
        const tip=wing(.473,.823);
        b.part(side*(j+1),0,.697);
        b.ellipse(tip,V(.039,.005,.016),gold,7,4);
      }
    }
  }
  b.part(0,1,.227);
  const plume=t=>V(0,.018+.069*t*t,-.019-.381*t);
  b.tube(plume,t=>.033-.016*t,navy,aqua,level?8:4,level?14:6);
  b.part(0,0,.656);
  for(let j=0;j<(level?7:3);j++){
    const t=j/(level?7:3);
    b.ellipse(plume(t),V(.033-.014*t,.038-.018*t,.012),j%2?gold:ice,level?7:4,level?4:3);
  }
  b.part(0,1,.969);
  b.ellipse(plume(1),V(.029,.029,.043),aqua,level?10:6,level?7:4);
  return b.finish();
}
