// Kingfisher study. Each feather is a shallow, cupped vane. Fold the
// whole fan back alongside the tail when a bird settles on its perch.
import {V,C,TAU} from '../cretaceous/field.js';
import {rig} from './little-friends.js?v=forest45';
import {envelope,eye,iris} from './wildrose-eyes.js?v=fawn44';
import {MathUtils} from 'three';

const {smoothstep:s,lerp}=MathUtils;
const {PI,sin,cos,abs,exp}=Math;
const royal=C(0x094599),aqua=C(0x07cde3),cap=C(0x043953),mist=C(0x6de7e7),ink=C(0x142237);
const russet=C(0xa33324),blush=C(0xf57943),gold=C(0xffa53d),butter=C(0xffe699),milk=C(0xfffaed);
const bell=(x,w)=>exp(-(x*x)/(w*w));
function vane(b,from,tip,width,base,end){
  const line=tip.clone().sub(from),side=V(line.z,0,-line.x).normalize();
  b.sheet(4,7,(u,v)=>{
    const w=(u*2-1)*width*(.018+sin(PI*v)**.659);
    const p=from.clone().addScaledVector(line,v).addScaledVector(side,w);
    p.y+=.012*sin(PI*v)-abs(w)*.31;
    const c=base.clone().lerp(end,.722*v+.211*s(v,.812,1));
    c.multiplyScalar(u===.5?1.227:.91-.159*abs(2*u-1));
    return [p,c];
  });
}
function wing(kin,chick,d){
  const root=kin.joint('Shoulder '+d,kin.trunk,d*.128,.007,.026);
  const b=kin.shape(root);
  const cover=chick?mist:aqua;
  b.ellipse(V(d*.126,0,-.055),V(.283,.054,.144),royal,12,6);
  for(let i=0;i<11;i++){
    const u=i/10,a=1.39*u;
    const tip=V(d*(.108+(.623-.183*u)*cos(a)),.037*cos(a)-.053*u,-.039-.379*sin(a));
    const from=V(d*(.121+.109*cos(a)),.011,-.067*sin(a));
    vane(b,from,tip,.074,cap,i<4?royal:cover);
    const middle=from.clone().lerp(tip,.721);
    middle.y+=.027;
    vane(b,V(d*.081,.021,0),middle,.067,royal,cover);
    if(i%2===0)b.ellipse(middle,V(.016,.007,.017),milk,7,4);
  }
  for(let i=0;i<6;i++){
    const q=V(d*(.103+.039*i),.048-.006*i,.028-.041*i);
    b.ellipse(q,V(.069,.02,.048),cover,8,5);
    b.ellipse(q.clone().add(V(.016*d,.013,-.011)),V(.014,.012,.013),milk,6,4);
  }
  return (t,span,stroke)=>{
    root.rotation.set(-1.081*(1-span),
      d*(1.364*(1-span)+.194*span),
      d*lerp(-.167+.011*sin(3*t),.173+stroke,span),'ZYX');
  };
}
function bill(kin,head,chick){
  const length=chick?.167:.342,base=.147;
  const jaw=kin.joint('Lower bill',head,0,-.06,base);
  for(const lower of [false,true]){
    const b=kin.shape(lower?jaw:head);
    b.sheet(16,11,(u,v)=>{
      const a=TAU*u,w=(1.004-v)**.856;
      const x=.067*sin(a)*w;
      const h=(lower?-.031:.047)*(.5+.5*cos(a))*w;
      const y=h-.027*v*v+(lower?-.003:.003);
      const p=V(x,y,length*v);
      if(!lower)p.add(jaw.position);
      const c=lower?blush.clone().lerp(ink,v*v):cap.clone().lerp(ink,v);
      if(!lower&&cos(a)>.49)c.lerp(aqua,.213);
      if(!lower&&chick)c.lerp(russet,.62);
      return [p,c];
    },true);
  }
  return amount=>{jaw.rotation.x=amount*.37};
}
function face(kin,chick,low){
  const head=kin.joint('Head',kin.trunk,0,.186,.11);
  const b=kin.shape(head),lids=[],lens=iris('#983517','#ffc96c',.836);
  const crayon=chick?C(0x327cb5):cap;
  const r=chick?.213:.194;
  function dome(a,h){
    const x=sin(a)*cos(h),y=sin(h),z=cos(a)*cos(h);
    return V(r*x*(1+.086*bell(y+.286,.213)),r*.951*y,r*z*(1.04+.31*s(-z,.381,1)));
  }
  b.sheet(low?36:56,low?22:32,(u,v)=>{
    const a=TAU*u,h=(v-.5)*PI*.999;
    const p=dome(a,h),x=abs(p.x);
    const c=crayon.clone().lerp(aqua,.713*s(p.y,.037,.169));
    c.lerp(royal,.761*bell(p.y-.031,.056)*s(p.z,-.21,.024));
    const mask=p.y-.097*x;
    c.lerp(chick?gold:blush,(1-s(mask,-.072,.007))*s(p.z,-.184,.018));
    c.lerp(milk,(1-s(p.y,-.101,-.048))*bell(x,.167)*s(p.z,.048,.132));
    c.lerp(milk,bell(p.z+.091,.033)*bell(p.y+.061,.086));
    return [p,c];
  },true);
  const speak=bill(kin,head,chick);
  for(const d of [-1,1]){
    const k=r/.194;
    lids.push(eye(kin,head,d,lens,low,{x:.116*k,y:.008*k,z:.154*k,yaw:.64,scale:chick?.548:.461,
      gaze:.104,shade:aqua,liner:cap,lowerShade:gold,lashes:!chick}));
    const brow=t=>dome((.437+.587*t)*d,.338+.113*sin(PI*t)).multiplyScalar(1.013);
    b.tube(brow,t=>.004+.009*sin(PI*t),milk,chick?mist:butter,6,10);
    for(let j=0;j<10;j++){
      const p=dome((.316+.281*j)*d,.794+.128*sin(j*3.436));
      b.ellipse(p,V(.013,.008,.012),chick?milk:mist,6,4);
    }
    b.tube(t=>dome((1.091+.666*t)*d,-.011+.061*t).multiplyScalar(1.033),
      t=>.003+.014*sin(PI*t),ink,cap,6,9);
  }
  const crown=kin.joint('Crest',head,0,.149,-.027),comb=kin.shape(crown);
  for(let j=-3;j<=3;j++){
    const h=.123-.024*abs(j),length=(chick?.109:.257)*(1-.087*abs(j));
    comb.tube(t=>V(j*(.019+.021*t),h*t+.049*sin(PI*t),-.036-t*length),
      t=>.035*(1-.951*t**2),chick?aqua:royal,chick?butter:mist,7,7);
  }
  return {head,move(t,blink,chirp,dip,look,lean,kiss){
    head.rotation.set(dip+.034*(1-kiss)*cos(t*3.134),look,lean,'YXZ');
    for(const close of lids)close(blink);
    speak(chirp);
    crown.rotation.x=.129*sin(3.137*t)+.397*chirp-.253*dip;
  }};
}
export function fisher(parent,name,chick,low,mat){
  const kin=rig(name,mat),body=kin.shape();
  const pulp=chick?gold:blush;
  body.sheet(low?21:30,low?19:27,(u,v)=>{
    const a=TAU*u,b=(v-.5)*PI*.999,y=sin(b),r=cos(b)*(chick?1.103:1);
    const p=V(.167*r*sin(a),.227*y,.216*r*cos(a)+.106*y-.024);
    const c=cap.clone().lerp(aqua,.87*s(-cos(a),.31,.87));
    c.lerp(pulp,s(cos(a),-.189,.45));
    c.lerp(milk,s(cos(a),.317,.936)*(.281+.71*s(.063-p.y,-.051,.073)));
    return [p,c];
  },true);
  const tail=kin.joint('Tail',kin.trunk,0,-.073,-.159),fan=kin.shape(tail);
  for(let i=-3;i<=3;i++){
    const length=(chick?.209:.327)*(1-.064*abs(i));
    vane(fan,V(.014*i,.013-.003*abs(i),.034),V(.047*i,-.034,-length),.047,royal,aqua);
  }
  const eyes=face(kin,chick,low);
  const wings=[],feet=[];
  for(const d of [-1,1]){
    wings.push(wing(kin,chick,d));
    const ankle=kin.joint('Tarsus '+d,kin.trunk,d*.081,-.134,.011);
    const leg=kin.shape(ankle);
    leg.tube(t=>V(0,-.162*t,-.045*sin(PI*t)),.017,russet,blush,6,7);
    for(let k=-1;k<=1;k++){
      leg.tube(t=>V(k*.049*t,-.163-.023*t**3,.094*t),
        t=>.016-.007*t,blush,russet,6,6);
    }
    leg.tube(t=>V(.013*d*t,-.161-.021*t*t,-.069*t),t=>.017-.009*t,blush,russet,6,5);
    feet.push(ankle);
  }
  const mesh=kin.finish(parent);
  envelope(mesh,0,1.07);
  function pose(t,{flap,spread,chirp,look,lean,dip,tuck,kiss}){
    for(const move of wings)move(t,spread,flap);
    const blink=s(cos(t*2.239+.448*sin(t*1.921)),.971,.999);
    eyes.move(t,Math.max(kiss,blink),chirp,dip,look,lean,kiss);
    for(const ankle of feet)ankle.rotation.x=.943*tuck;
    tail.rotation.x=.093*sin(5.163*t)-.274*spread;
    tail.rotation.y=.116*cos(2.323*t)+.043*chirp;
    kin.trunk.scale.y=1+.013*(1-kiss)*sin(t*4.801)+.056*chirp;
    kin.trunk.position.y=(kin.trunk.scale.y-1)*.303;
  }
  return {mesh,head:eyes.head,pose};
}
