// Maribel's pearl coach. The interior, brass fretwork and outer shell use
// the same curved rim. Model space is in metres with the horses toward -Z.
import * as T from 'three';
import {V,TAU,group} from '../cretaceous/field.js';
import {Inlay,pendant,gold,champagne,pearl} from './ornaments.js?v=opal5';
import {cream,petal,sapphire,sides,honey,scroll,acanthus,glassLamp} from './coach-detail.js?v=team6';
import {salon} from './coach-salon.js?v=team6';
import {chassis} from './coach-chassis.js?v=nacre30';
import {garlands} from './rosettes.js?v=glass26';

const {sin,cos,abs,PI,max,pow}=Math;
const {smoothstep:s,lerp}=T.MathUtils;
const joint=[-1.41,-.533,.533,1.41];
const sideAt=z=>1.031-.085*pow(max(0,abs(z)-.41),1.91);
const hinge=V(sideAt(joint[2]),0,joint[2]);
// Walk the rim clockwise. Faces 0/4 are the front and back half ellipses,
// 1/7 flank the dashboard, 2/6 are doors, and 3/5 support the nautilus.
function rim(j,u){
  if(j===0||j===4){
    const k=j===0?-1:1,a=(u-.5)*PI;
    return V(-k*sideAt(1.41)*sin(a),0,k*(1.41+(k<0?.408:.551)*cos(a)));
  }
  const k=j<4?1:-1,i=k>0?j:8-j,z=lerp(joint[i-1],joint[i],k>0?u:1-u);
  return V(k*sideAt(z),0,z);
}
function contour(j,u,w,y){
  const p=rim(j,u);
  p.x*=w;p.z*=1+.58*(w-1);p.y=y;return p;
}
function sill(j,u){
  const x=2*u-1;
  if(j===0)return 1.515-.227*pow(1-x*x,.72)+.026*cos(x*TAU);
  if(j===2||j===6)return 1.477+.053*cos(2*x*PI)+.031*x*x;
  if(j===1||j===7)return 1.535-.139*sin(PI*u)**.65;
  return 1.527;
}
function panel(j,u,v){
  const w=.964+.075*s(v,0,.94)+.036*sin(v*PI);
  return contour(j,u,w,.682+(sill(j,u)-.682)*v);
}
function windowEdge(j,u){
  const q=j===2||j===6?1:0;
  const y=2.397+(.452+.125*q+(j===0?.131:0))*pow(sin(PI*u),.56);
  const w=1.059-.121*s(y,2.11,3.29);
  return contour(j,u,w,y);
}
function rail(j,u,h){
  const w=1.047+.045*sin((h-1.47)*PI/1.51)-.091*s(h,2.24,3.12);
  return contour(j,u,w,h);
}
function eaves(j,u){
  return contour(j,u,.966,3.031+(j===0||j===2||j===6?.164:.08)*sin(PI*u));
}
function bottom(b){
  const floor=(j,u,v)=>{
    const w=.16+.705*pow(sin(v*PI*.5),.65);
    const p=rim(j,u);
    return V(p.x*w,.438+.287*v,p.z*w*1.11);
  };
  for(let j=0;j<8;j++){
    const n=j%4===0?28:12;
    b.cloth('nacre',cream,(u,v)=>floor(j,u,v),n,7);
    b.cloth('wood',0x623042,(u,v)=>{
      const p=panel(j,u,0);p.y=.71;return p.lerp(V(0,.71,0),v);
    },n,1);
    b.cloth('gilt',gold,(u,v)=>floor(j,u,.951).lerp(panel(j,u,.082),v),n,2);
    for(const v of [.726,.92])b.strand('gilt',v>.8?gold:champagne,.019,t=>floor(j,t,v),n);
    b.strand('gilt',honey,.026,t=>panel(j,t,.004),n);
  }
  b.block('wood',0x4e2f31,0,.616,0,1.51,.156,2.38);
  b.block('velvet',0x6e1b3d,0,.721,-.172,1.53,.016,2.155);
  for(const k of sides){
    b.strand('gilt',gold,.022,[V(k*.849,.721,-1.36),V(k*.882,.719,0),V(k*.849,.721,1.39)]);
    b.strand('gilt',champagne,.009,[V(k*.716,.731,-1.24),V(k*.716,.731,.84)]);
  }
  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    b.strand('silk',0xffac73,.008,t=>{
      const r=.164+.376*sin(PI*t);
      return V(r*cos(a+.54*t),.733,r*sin(a+.54*t)-.291);
    },13,4);
  }
}

function lowerPanel(b,j,origin){
  const n=j%4===0?36:16;
  const at=(u,v,d=0)=>{
    const p=panel(j,u,v);
    if(j%4===0)p.z+=d*(j===0?-1:1);else p.x+=d*(j<4?1:-1);
    return p.sub(origin);
  };
  b.cloth('panel',sapphire,at,n,12);
  b.cloth('nacre',cream,(u,v)=>at(u,v,-.073),n,9);
  b.cloth('nacre',cream,(u,v)=>at(u,1,-.073*v),n,2);
  for(const u of [0,1])b.cloth('nacre',cream,(t,v)=>at(u,t,-.073*v),12,2);
  for(const [v,w] of [[.036,.021],[.106,.011],[.911,.014],[.991,.033]])
    b.strand('gilt',v<.5?gold:champagne,w,t=>at(t,v,.006),n,7);
  b.strand('gilt',honey,.036,t=>at(t,.985,-.057),n,8);
  for(const u of [0,1]){
    b.strand('gilt',gold,.035,t=>at(u,t),16,7);
    b.strand('gilt',champagne,.01,t=>at(.047+.906*u,t,.011),14);
  }
  const door=j===2||j===6;
  // Scroll ends and acanthus are raised slightly off the lacquer.
  for(const k of sides){
    const x=k<0?.142:.858;
    for(const end of sides){
      const v=end<0?.29:.724;
      scroll(b,(u,w)=>at(x+.115*u,v+end*k*.168*w,.022),.011,honey,1.024);
      for(let i=0;i<3;i++){
        const u0=x+.079*k;
        acanthus(b,(u,t,h)=>at(u0-k*((door?.21:.358)*t+.064*i*sin(PI*t)),
          v+end*(.149-.059*i+.055*sin(t*PI)-.082*t)+u*.03,.023+.027*h),1,champagne);
      }
    }
    b.strand('gilt',gold,.011,t=>at(x+.074*k+.037*k*cos(t*TAU),.273+.438*t,.019),16);
  }
  if(j===0||j===4){
    for(const d of [-1,1]){
      const z=(j===0?-1:1)*(j===0?1.838:1.994)+d*.074;
      b.bead('gilt',gold,0,1.039,z,.214,.208,.048,null,22);
      b.bead('nacre',pearl,0,1.039,z+d*.047,.188,.181,.023,null,22);
      b.ring('gilt',honey,0,1.039,z+d*.063,.152,.011);
      for(let i=0;i<7;i++){
        const a=i*TAU/7;
        b.bead('gilt',gold,-.082*sin(a),1.039+.082*cos(a),z+d*.079,.026,.059,.011,[0,0,a],9);
      }
      b.gem(petal,0,1.039,z+d*.092,.054,.066,.038);
    }
  }
}

// The spiral shell is part of the rear quarter. Twenty flutes spiral
// from the umbilicus to the lip. Each is edged with a brass wire.
function nautilus(b,k){
  const count=16;
  function shell(u,v){
    const a=TAU*u+2.377*pow(1-v,1.381);
    const r=sin(PI*v*.5),w=cos(PI*v*.5);
    const z=1.23+.694*r*cos(a),h=2.106+.864*r*sin(a);
    const lobe=pow(.5-.5*cos(u*TAU*count),.438);
    const width=.858+.358*w+.057*lobe*pow(r,.63)-.456*s(z,1.315,1.954);
    return V(k*width,h,z);
  }
  const tint=new T.Color(),shade=new T.Color(0xc38586),opalescent=new T.Color(0xffefd6);
  b.cloth('nacre',(u,v)=>tint.copy(shade).lerp(opalescent,.712-.281*cos(TAU*u*count)-.184*(1-v)**3),
    shell,count*(b.low?6:10),b.low?14:24,true);
  for(let i=0;i<count;i++){
    b.strand('gilt',i%4?gold:champagne,i%4?.0124:.017,t=>shell(i/count,t),b.low?16:29,6);
  }
  for(const v of [.988,.895]){
    b.strand('gilt',gold,v>.9?.037:.014,t=>shell(t,v),88);
  }
  b.strand('gilt',gold,.023,t=>{
    const v=.019+.577*t,a=TAU*t*1.524+.36;
    const p=shell(a/TAU,v);p.x+=k*.026;return p;
  },61,7);
  b.bead('gilt',honey,k*1.235,2.106,1.23,.053,.126,.117);
  b.bead('nacre',pearl,k*1.274,2.106,1.23,.056,.086,.086);
}


function upper(b,flowers,low){
  const zero=V();
  bottom(b);
  for(let j=0;j<8;j++){
    const rear=j===3||j===4||j===5,n=j%4===0?32:14;
    if(j!==2)lowerPanel(b,j,zero);
    if(rear){
      b.cloth('nacre',j===4?pearl:0xffdfce,(u,v)=>{
        const p=contour(j,u,.961-.113*v+.081*sin(PI*v),1.407+1.731*v);
        return p;
      },n,14);
    }
    b.cloth('nacre',cream,(u,v)=>windowEdge(j,u).lerp(eaves(j,u),v),n,6);
    for(const [v,r] of [[0,.036],[.31,.012],[.99,.026]]){
      b.strand('gilt',v===0?gold:champagne,r,t=>windowEdge(j,t).lerp(eaves(j,t),v),n+8,7);
    }
    // A lily at the apex of each window.
    const p=windowEdge(j,.5),k=j<4?1:-1;
    for(const m of [-1,0,1]){
      const x=j%4===0;
      b.bead('gilt',gold,p.x+(x?m*.074:.009*k),p.y+.048,p.z+(x?0:m*.074),x?.037:.041,m?.081:.123,x?.041:.037,[x?0:m*.58,0,x?-m*.58:0],10);
    }
    if(j!==0&&j!==4)pendant(b,p.x,p.y-.027,p.z,.084,petal);
    if(j===0){
      for(const k of sides){
        b.strand('gilt',honey,.023,t=>V(k*(.204+.57*t),1.01+.118*sin(t*TAU),-1.756+.226*t*t),19);
      }
    }
    if(j===4||j===5)continue;
    const A=panel(j,0,1),B=windowEdge(j,0);
    // Rounded corner posts carry the front cornice. The door jambs
    // are slimmer to leave shoulder room as the guest steps inside.
    const front=j===0||j===1;
    const path=t=>{
      const y=lerp(A.y-.043,B.y+.138,t);
      return rail(j,0,y);
    };
    b.strand('nacre',pearl,front?.091:.061,path,23,10);
    for(const d of sides)b.strand('gilt',d<0?gold:champagne,front?.021:.017,t=>{
      const p=path(t);
      p.x+=.043*Math.sign(p.x);p.z+=d*(front?.082:.054);
      return p;
    },19,6);
    if(front){
      const side=Math.sign(A.x);
      const stem=[V(side*1.094,1.587,-1.393),V(side*1.126,2.238,-1.502),
        V(side*1.209,2.266,-1.731),V(side*1.214,2.127,-1.742)];
      b.strand('gilt',gold,.018,stem,18);
      glassLamp(b,1.214*side,1.839,-1.741,.316);
      b.ring('gilt',gold,side*1.215,2.117,-1.741,.038,.009,[0,PI/2,0]);
      flowers.strand(9,t=>V(side*(.747+.326*t),1.427+.175*sin(PI*t),-1.77+.451*t),
        t=>V(side*(.79+.1*t),.56,-1+t*.67),.109);
    }
  }
  for(const side of sides){
    const inward=t=>V(side*(.91+.027*sin(t*PI)),2.395+.27*t,-1.397+.031*t);
    b.strand('gilt',gold,.034,inward,12);
    b.ring('gilt',gold,side*1.012,2.476,-1.432,.118,.025,[PI/2,0,0]);
    for(const d of [-1,1]){
      b.strand('gilt',d<0?gold:champagne,.014,t=>{
        const x=.915+.022*sin(2*t*PI);
        return V(side*(x+d*.029),1.498+.96*t,-1.436+.013*d);
      },18);
    }
    nautilus(b,side);
    // Rose garlands frame the shell and trail towards the front wheel.
    const normal=t=>V(side,.086,-.221*sin(PI*t));
    const rear=t=>V(side*(1.077+.119*sin(PI*t)),3.036-1.679*t,.531+.367*t+.074*sin(TAU*t));
    const front=t=>V(side*(1.057+.06*sin(t*PI)),3.069-.833*t,-.575-.831*t**3);
    for(const line of [front,rear]){
      b.strand('gilt',gold,.024,line,22);
      flowers.strand(low?10:16,line,normal,t=>.088+.035*sin(t*PI));
    }
    flowers.strand(14,t=>V(side*1.084,1.574-.452*t-.208*sin(PI*t),-1.493+.899*t),normal,t=>.088+.036*t);
    flowers.strand(7,t=>V(side*1.128,1.021+.424*t,.607+.341*t),normal,.085);
    const curl=t=>V(side*(1.076+.121*t),2.374-.087*t+.178*sin(t*PI),-.597-.167*t);
    b.strand('gilt',gold,.016,curl,16);
    glassLamp(b,1.197*side,2.012,-.764,.307);
    for(let j=0;j<4;j++){
      const z=joint[j];
      b.bead('gilt',honey,side*sideAt(z)*1.007,2.413,z,.091,.137,.079,null,11);
    }
  }
}

function door(body,low,relief){
  const mount=group(body,hinge.x,hinge.y,hinge.z);
  mount.name='Royal door hinge';
  const b=new Inlay(low);
  lowerPanel(b,2,hinge);
  const place=(y,z,d=0)=>V(1.083-hinge.x+d,y,z-hinge.z);
  for(const z of [-.533,.533]){
    b.strand('gilt',gold,.029,t=>place(.721+.879*t,z),15);
    b.bead('nacre',cream,...place(1.568,z).toArray(),.054);
  }
  b.strand('gilt',honey,.021,t=>place(1.323+.046*sin(PI*t),-.462+.185*t,.014+.051*sin(PI*t)),16);
  // Radiating gold lines behind a carved seal.
  for(let i=0;i<32;i++){
    const a=i*TAU/32,w=1+.126*sin(a*9);
    const location=t=>place(1.115+.256*t*sin(a),.309*t*cos(a),.024);
    b.rod('gilt',i%2?champagne:gold,location(.4),location(w),.009,.003,5);
  }
  if(relief){
    relief.computeVertexNormals();
    b.piece(relief,'nacre',0xffdfaf,place(1.121,0,.052),[0,PI,0]);
  }else b.gem(petal,...place(1.121,0,.038).toArray(),.062,.182,.135);
  b.finish(mount,false);
  return mount;
}

function canopy(b){
  const top=(j,u,v)=>{
    const p=eaves(j,u),a=(j%4===0?3:2);
    const r=cos(v*PI*.5)*(.986+.056*sin(PI*v)-.019*cos(TAU*u*a));
    const y=3.704-.507*(1-sin(v*PI*.5))-.153*cos(PI*u*2)*(1-v)**2;
    return V(p.x*r,y-.059*cos(TAU*u*a)*sin(v*PI),p.z*r);
  };
  for(let j=0;j<8;j++){
    const n=j%4===0?3:2;
    const mix=new T.Color(),base=new T.Color(0xe46089),tip=new T.Color(0xffded3);
    b.cloth('nacre',u=>mix.copy(base).lerp(tip,.48-.382*cos(TAU*n*u)),(u,v)=>top(j,u,v),n*12,14);
    b.cloth('nacre',pearl,(u,v)=>eaves(j,u).lerp(top(j,u,0),v),n*12,2);
    b.strand('gilt',gold,.034,t=>top(j,t,0),n*16);
    for(let i=0;i<n;i++){
      const p=t=>top(j,i/n,t);
      b.strand('gilt',gold,.018,p,20);
      const q=p(0);
      const lace=t=>{
        const a=top(j,(i+t)/n,0);
        a.x*=1.022;a.z*=1.022;a.y+=.104-.077*sin(t*PI);
        return a;
      };
      b.strand('gilt',gold,.011,lace,16);
      for(const h of sides){
        b.strand('gilt',honey,.009,t=>{
          const a=lace(.5+h*.381*sin(t*PI));
          a.y+=.126*t;
          return a;
        },10,5);
      }
      b.rod('gilt',gold,q,lace(0),.029,.012);
      b.bead('nacre',pearl,...lace(0).toArray(),.033,.033,.033,null,10);
      b.bead('gilt',champagne,...lace(.5).add(V(0,.133,0)).toArray(),.021,.029,.021,null,8);
    }
  }
  // The rear lamp is set into a stained-glass rose. Ahead of it the
  // continuous velvet liner covers the return of each carved shell.
  b.bead('gilt',gold,0,2.21,1.849,.502,.514,.115,null,30);
  b.bead('pane',sapphire,0,2.21,1.914,.449,.458,.066,null,26);
  b.ring('gilt',gold,0,2.21,1.921,.453,.018);
  for(let j=0;j<10;j++){
    const angle=j*TAU/10;
    const p=t=>{
      const a=angle+.304*sin(TAU*t);
      const r=.079+.344*sin(PI*t)**2;
      return V(r*sin(a),2.21+r*cos(a),1.985-.047*r*r);
    };
    b.strand('gilt',champagne,.011,p,22);
    b.gem(j%2?0xff99ae:0x62ebdf,...p(.5).toArray(),.042,.053,.033,[0,0,-angle]);
  }
  b.gem(petal,0,2.21,2.001,.117,.117,.067);
  b.turn('gilt',gold,0,3.669,0,[[.01,-.06],[.29,0],[.198,.021],[.223,.082],[.136,.093],[.01,.091]],32);
  for(let i=0;i<9;i++){
    const a=TAU*i/9;
    const rim=t=>{
      const r=.206+.091*sin(t*PI),theta=a+t*TAU/9;
      return V(r*sin(theta),3.748+.173*sin(PI*t)**2,r*cos(theta));
    };
    b.strand('gilt',honey,.016,rim,15);
    b.bead('nacre',pearl,...rim(.5).toArray(),.029);
  }
  b.gem(0x3edfe1,0,3.922,0,.113,.165);
}

export function carriage(parent,low=false,relief){
  const suspension=group(parent),body=group(suspension),inlay=new Inlay(low);
  body.scale.set(1.088,.983,1.216);
  body.name='The pearl coach';
  const wheel=chassis(parent,body,low,inlay);
  const flowers=garlands(body,true,381);
  upper(inlay,flowers,low);
  canopy(inlay);
  salon(body,inlay,low);
  const gate=door(suspension,low,relief);
  gate.position.multiply(body.scale);
  gate.scale.copy(body.scale);
  inlay.finish(body);
  flowers.finish();
  return (time,distance,air,open,ajar=open)=>{
    wheel(distance,open);
    gate.rotation.y=-1.394*ajar;
    suspension.position.y=.037*air*sin(time*2.13);
  };
}
