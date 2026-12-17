// The owlets’ nests and two little nocturnal species. Units are metres, faces point along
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

// A single elliptical saddle under both feet. In the middle 44 cm its
// section is fixed, matching the curled toes of the bind pose. The lower
// stem penetrates the quartz even on the steepest of the tilted spires.
export function moonBough(level,low){
  const b=new Model(),full=level&&!low,n=full?32:level?18:9;
  const bark=C(0x512d43),umber=C(0xb16c65),cream=C(0xffcf8b),moss=C(0x23717a);
  const crown=C(0x9be6d2);
  b.part(0,1,.02);
  const stem=v=>V(-.046*sin(PI*v),-.399+.458*v,.027*v);
  b.tube(stem,v=>.111-.046*sin(PI*v)+.043*v**6,bark,umber,n,full?14:7);
  // Leave a level grip under each foot, then follow a lopsided fork.
  // The gold tendrils use the same cross sections as the wood below them.
  const limb=(x,a,lift=0)=>{
    const w=T.MathUtils.smoothstep(abs(x),.204,.563);
    const flute=.027*sin(6*a-5*x)+.02*sin(13*a+17*x);
    const r=(1-.971*w)*(1+flute*(1-.8*T.MathUtils.smoothstep(sin(a),0,.8)));
    const k=w*(.12+.039*x)+.018*w*sin(15*x);
    return V(x,.048+k+(.106*r+lift)*sin(a),.032-.096*w+(.16*r+lift)*cos(a));
  };
  b.part(0,2,.014);
  b.sheet(n,full?32:16,(u,v)=>{
    const x=1.106*(v-.5),a=TAU*u;
    const c=bark.clone().lerp(umber,.39+.27*sin(a)+.105*sin(11*a+2*PI*v));
    return [limb(x,a),c];
  },true);
  // Two small collars of electrum follow the grain into the quartz.
  b.part(0,0,.119);
  for(const v of [.413,.46]){
    const p=stem(v);
    b.tube(t=>p.clone().add(V(.071*cos(TAU*t),.006*sin(2*TAU*t),.071*sin(TAU*t))),.0055,cream,gold,5,n);
  }
  for(const sign of sideways){
    const twig=t=>V(sign*(.331+.242*t),.098+.131*t-.052*sin(PI*t),-.017-.332*t);
    b.part(0,1,.015);
    b.tube(twig,t=>.043-.036*t,umber,bark,full?10:6,7);
    for(let i=0;i<(full?7:4);i++){
      const v=.092+.844*i/(full?6:3),base=twig(v);
      const angle=sign*(i%2?1.644:3.83);
      b.part(0,3,.166);
      b.leaf(base,angle,.145+.033*sin(i),.109+.043*v,.068,moss,i%3?crown:ice,0,full?6:3);
    }
    if(level){
      // Twining stems, one bright bud at the tip of each turn.
      const vine=(t,offset=0)=>limb(sign*(.275+t*.167),t*TAU*1.78+offset+.38,.002);
      b.part(0,0,.093);
      b.tube(v=>vine(v),v=>.0065-.003*v,gold,cream,full?6:4,full?42:23);
      for(const t of [0,.467,1]){
        const q=vine(t);
        b.ellipse(q,V(.012,.014,.014),cream,7,4);
      }
    }
    const tip=limb(.55*sign,0);
    b.part(0,0,.173);
    b.ellipse(tip,V(.026,.029,.025),cream,10,5);
    for(let i=0;i<(full?5:3);i++){
      const a=2.4*i,p=twig(.833+.039*i),q=p.clone().add(V(.064*cos(a),.033+.076*sin(a),.069));
      b.tube(t=>p.clone().lerp(q,t),.0053,gold,cream,4,2);
      b.part(0,0,.51);
      b.ellipse(q,V(.022,.026,.022),i%2?ice:orchid,full?9:5,full?6:4);
      b.part(0,0,.105);
    }
    // Snowdrops follow the tips of the bough, away from the wings.
    const base=tip.clone().add(V(.055*sign,-.151,.124));
    b.tube(v=>tip.clone().lerp(base,v).add(V(.028*sign*sin(PI*v),0,.079*sin(PI*v))),.005,cream,gold,5,full?10:5);
    b.part(0,0,.319);
    b.ellipse(base,V(.026,.03,.026),gold,9,5);
    b.part(0,0,.733);
    b.ellipse(base.clone().add(V(0,-.078,0)),V(.024,.044,.024),cream,9,6);
    b.part(0,3,.176);
    for(let i=0;i<5;i++){
      const a=TAU*i/5;
      b.sheet(full?6:3,full?7:4,(u,v)=>{
        const k=a+(u-.5)*1.58*Math.pow(sin(v*PI),.54);
        const d=.009+.059*v+.024*v**4+.009*sin(PI*u)*sin(PI*v);
        const fall=.007-.139*v+.047*v**5;
        return [base.clone().add(V(d*cos(k),fall,d*sin(k))),violet.clone().lerp(ice,v**.67)];
      });
    }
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
