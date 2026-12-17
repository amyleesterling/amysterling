// Treasure moulds. All face +Z, with the seating surface at z=0. The
// game, inventory portraits and the portable models share these meshes.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {Jeweller,amber,foil,gilt,frost,cuts,jewel} from './goldsmith.js?v=harp59';

const {sin,cos,PI,max,min,abs,exp,sqrt}=Math;
const pearl=C(0xfff4df),blush=C(0xffb6a3),peach=C(0xff894b),scarlet=C(0xef3657);
const berry=C(0xb31362),coral=C(0xff567c),plum=C(0x761273),midnight=C(0x22102f);
const lagoon=C(0x00adbd),mint=C(0x59ffd9),sea=C(0x105476),leaf=C(0x1f995c);
const iris=C(0x7050d1),blue=C(0x35bffd),pink=C(0xf13e9d),lilac=C(0xcb90ff);
const mix=(a,b,t)=>a.clone().lerp(b,t);
const radial=(a,r,z=0)=>V(sin(a)*r,cos(a)*r,z);
function paint(b,fn){b.surface(1,fn)}
function outline(b,path,size=.022,color=foil,n=32){b.wire(path,size,color,n,5)}
function dot(b,p,r,tint=pearl){b.pearl(p,r,tint,7,5)}
function eye(b,p,r){
  b.pearl(p,V(r*1.16,r*1.2,r*.72),frost,10,7);
  b.pearl(p.clone().add(V(0,0,r*.49)),V(.9*r,r,.69*r),midnight,11,8);
  dot(b,p.clone().addScaledVector(V(-.274,.316,1.093),r),r*.289,frost);
}
function flipper(b,p,ang,r,h,color,tip=pearl,sweep=0){
  const l=radial(ang,1),w=radial(ang+PI/2,1);
  paint(b,()=>b.sheet(9,8,(u,v)=>{
    const width=sin(v*PI)**.71*r,a=TAU*u;
    const pos=p.clone().addScaledVector(l,h*v).addScaledVector(w,width*(cos(a)+sweep*v));
    pos.z+=.533*width*sin(a)+.047*sin(v*PI);
    return [pos,mix(color,tip,v*v).multiplyScalar(.83+.16*sin(a))];
  },true));
}

function scallop(b){
  const at=(a,t,inset=0)=>{
    const phi=(a-.5)*2.46,reeds=cos(TAU*11*a);
    const r=(.141+1.316*t)*(1+.028*reeds+.075*cos(phi*1.93));
    return V(sin(phi)*.804*r,-.775+r*cos(phi),
      .09+t*(1-t)*(.985+.211*reeds)+.035*reeds*t+.011*sin(42*t)-inset);
  };
  for(const dir of [0,1])paint(b,()=>b.sheet(66,dir?4:13,(u,v)=>{
    const c=.5+.5*cos(TAU*11*u),pink=mix(berry,coral,.334+.666*c);
    const ink=mix(pink,pearl,min(1,.096+.623*v+.138*c+.093*sin(17*v)));
    return [at(u,v,dir*.114),dir?blush:ink];
  },false,!!dir));
  for(const end of [0,1]){
    outline(b,t=>at(end,t,.057),.058,peach,14);
    paint(b,()=>b.sheet(66,1,(u,v)=>[at(u,end,v*.115),blush]));
    outline(b,t=>at(t,end),.023,foil,66);
  }
  for(let j=1;j<=10;j++){
    const u=j/11;
    outline(b,t=>at(u,t),.009,pearl,15);
    dot(b,at(u,.921),.038);
  }
  for(const k of [-1,1])flipper(b,V(0,-.651,.084),k*2.293,.116,.428,peach,blush);
  b.pearl(V(0,-.651,.139),.146,frost);
}

function starfish(b){
  // Five tapered arms with flattened sides and a central ambulacral ridge.
  for(let j=0;j<5;j++){
    const a=TAU*j/5,p=(t,side=0)=>{
      const r=.141+.827*t,w=(1-t)**.57;
      return radial(a,r,.106+.136*w).add(radial(a+PI/2,.062*sin(PI*t)+side*.167*w));
    };
    paint(b,()=>b.sheet(12,12,(u,v)=>{
      const a=TAU*u,width=(1-v)**.693;
      const pos=p(v,1.343*cos(a));pos.z=.066+.069*width+.133*sin(a)*width;
      return [pos,mix(scarlet,peach,.203+.553*v+.24*sin(a))];
    },true));
    for(let k=1;k<=5;k++){
      const t=k/6.5;
      dot(b,p(t),(.068-.041*t),k%2?pearl:blush);
    }
    for(const side of [-1,1])for(let k=0;k<5;k++){
      const t=.084+k*.16;
      dot(b,p(t,side).sub(V(0,0,.039)),.029,peach);
    }
  }
  b.pearl(V(0,0,.15),V(.32,.332,.14),mix(scarlet,peach,.411));
  outline(b,t=>radial(t*TAU,.131,.295),.019,foil,19);
  dot(b,V(0,0,.29),.107,pearl);
}
function pearls(b){
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const theta=side*(.629+.529*i),p=V(.12*side,-.118,.042);
    flipper(b,p,theta,.18,.873,sea,mint,.433*side);
    outline(b,t=>p.clone().add(radial(theta,.166+.612*t,.117*sin(t*PI)+.02)),.015,foil,9);
  }
  for(const [x,y,r,tint] of [[-.421,-.147,.268,blush],[.397,-.181,.31,C(0xc6fcff)],[0,.166,.419,pearl]]){
    outline(b,t=>radial(TAU*t,r*1.022,.102).add(V(x,y,0)),.039,gilt,23);
    b.pearl(V(x,y,.176),V(r,r,.879*r),tint,16,11);
    dot(b,V(x-.312*r,y+.482*r,.174+.693*r),r*.122,frost);
  }
}
function nautilus(b){
  // A flaring aperture turning out of the spiral towards the viewer.
  const rim=t=>.053+.415*t**2;
  const axis=t=>{
    const a=5*PI*(1-t)+.57;
    return radial(a,.057+.689*t**2,.207+.05*t-.121*t**2+.273*t**14);
  };
  function shell(t,u,k=1){
    const a=5*PI*(1-t)+.57;
    const phi=u*TAU,w=rim(t)*(1+.033*sin(98*t))*k;
    const across=radial(a,w*cos(phi));
    const tilted=radial(a+PI/2,w*sin(phi)*sin(t**9*.932),w*sin(phi)*cos(t**9*.932));
    return axis(t).add(across).add(tilted);
  }
  paint(b,()=>b.sheet(18,112,(u,t)=>{
    const bands=sin(92*t+2.83*cos(TAU*u));
    return [shell(t,u),mix(mix(berry,peach,t),pearl,.297+.552*(.5+.5*bands))];
  },true));
  paint(b,()=>b.sheet(24,7,(u,v)=>{
    const p=shell(1,u,.982*v);p.z-=.266*(1-v);
    return [p,mix(berry,blush,v*v)];
  },true));
  outline(b,t=>shell(t,.166),.017,gilt,66);
  outline(b,u=>shell(1,u),.049,foil,30);
  b.pearl(V(-.021,0,.341),.136,pearl);
  for(let i=1;i<12;i++)dot(b,shell(.431+.047*i,.18),.031);
}
function dollar(b){
  b.pearl(V(0,0,.084),V(.883,.864,.162),C(0xffd9ad),28,12);
  outline(b,t=>radial(t*TAU,.817,.155),.029,gilt,38);
  for(let i=0;i<5;i++){
    const a=i*TAU/5,p=radial(a,.061,.225);
    flipper(b,p,a,.142,.63,peach,blush);
    for(const side of [1,-1])for(let j=0;j<5;j++){
      const t=(j+1)/6;
      dot(b,p.clone().add(radial(a,.598*t,.096)).add(radial(a+PI/2,side*.113*sin(PI*t))),.029,pearl);
    }
    b.pearl(radial(a+PI/5,.56,.205),V(.046,.067,.019),amber,8,4);
  }
  dot(b,V(0,0,.278),.111,gilt);
}

function turtle(b){
  for(const k of [-1,1]){
    flipper(b,V(.278*k,.153,.115),k*.939,.211,.786,lagoon,mint,.452*k);
    flipper(b,V(.217*k,-.285,.091),k*2.339,.18,.594,sea,mint,.311*k);
  }
  b.pearl(V(0,.609,.205),V(.322,.316,.239),mint,15,9);
  for(const k of [-1,1])eye(b,V(.161*k,.676,.419),.082);
  b.pearl(V(0,-.078,.172),V(.55,.627,.311),sea,18,10);
  const surface=(a,r)=>V(.54*r*sin(a),-.08+.62*r*cos(a),.175+.322*sqrt(max(0,1-r*r)));
  for(let j=0;j<8;j++){
    const a=(j+.5)*TAU/8;
    paint(b,()=>b.sheet(5,7,(u,v)=>{
      const p=surface(a+.746*(u-.5),.391+.564*v);
      p.z+=.033*sin(PI*v)*sin(PI*u);
      return [p,mix(j%2?lagoon:sea,mint,.19+.767*v)];
    }));
  }
  outline(b,t=>surface(TAU*t,.984),.034,gilt,34);
  jewel(b,4,V(0,-.06,.531),.237,C(0x2ce4ba),true);
}
function rayfish(b){
  for(const k of [-1,1])paint(b,()=>b.sheet(9,15,(u,v)=>{
    const a=TAU*u,w=.504*(1-v)**1.39;
    return [V(.978*k*v,.254*v+.099*sin(v*PI)+w*cos(a),.117+.17*sin(a)*(1-v)+.026*sin(v*TAU)),
      mix(sea,lilac,.185+.684*v+.09*sin(a))];
  },true));
  const tail=t=>V(.271*sin(5.241*t)*t,-.259-.696*t,.085);
  paint(b,()=>b.tube(tail,t=>.08*(1-t)+.011,sea,lilac,7,20));
  b.pearl(V(0,0,.176),V(.347,.522,.183),iris,13,8);
  for(const side of [-1,1]){
    eye(b,V(side*.159,.278,.326),.096);
    for(let j=0;j<5;j++)dot(b,V(side*(.295+.105*j),.126+.026*j,.301-.024*j),.041-.004*j,mint);
  }
}
function jellyfish(b){
  for(let i=-2;i<=2;i++){
    const arm=t=>V(.233*i+.111*sin(8.65*t-1.62*i),.081-t*(1-.084*abs(i)),.117+.081*cos(8.65*t-1.62*i));
    paint(b,()=>b.tube(arm,t=>.065-.034*t,lilac,i%2?pink:blue,7,21));
    dot(b,arm(1),.061,i%2?blush:mint);
  }
  const bell=(u,v)=>{
    const theta=TAU*u;
    return radial(theta,.629*sin(.5*PI*v)*(1+.043*cos(9*theta)),0)
      .applyAxisAngle(V(1,0,0),.5*PI).multiply(V(1,1,.585))
      .add(V(0,.127+.733*cos(.5*PI*v)+.054*sin(9*theta)*v**3,.116));
  };
  paint(b,()=>b.sheet(45,11,(u,v)=>[bell(u,v),mix(lilac,berry,.37-.19*sin(u*TAU*9)+.35*v)],true));
  outline(b,t=>bell(t,1),.031,foil,54);
  for(const k of [-1,1])eye(b,V(k*.228,.363,.441),.109);
  for(let i=0;i<6;i++)dot(b,bell(.115+.052*i,.34),.044,blush);
}
function fish(b){
  for(const sign of [1,-1])flipper(b,V(-.436,0,.136),-PI/2+sign*.568,.216,.646,scarlet,peach,.33*sign);
  flipper(b,V(-.112,.234,.144),-.436,.221,.471,scarlet,peach);
  paint(b,()=>b.sheet(16,36,(u,v)=>{
    const a=TAU*u,w=sin(v*PI)**.66;
    const band=abs(cos(PI*3*(v+.027*sin(a)+.015*cos(4*a))));
    return [V(1.407*v-.521,.431*cos(a)*w,.066+.267*sin(a)*w),band<.356?pearl:band<.452?sea:mix(scarlet,peach,v)];
  },true));
  flipper(b,V(.067,0,.307),-2.12,.137,.457,scarlet,peach);
  eye(b,V(.547,.055,.306),.146);
}
function seahorse(b){
  const spline=new T.CatmullRomCurve3([[.128,-.549],[.029,-.699],[-.18,-.646],[-.166,-.469],
    [.074,-.414],[.339,-.594],[.265,-.856],[-.163,-.916],[-.511,-.61],[-.423,-.235],
    [.036,.089],[-.096,.34],[-.307,.381],[-.42,.613],[-.237,.761],[.181,.68],[.485,.483],[.789,.425]].map(([x,y])=>V(x,y,.173)));
  const path=t=>spline.getPoint(t);
  const width=t=>.043+.157*exp(-((t-.588)**2)*44)+.15*exp(-((t-.853)**2)*186)+.051*t;
  for(let i=0;i<7;i++){
    const t=.596+i*.048;
    flipper(b,path(t),-.926+i*.15,.111,.389,berry,i%2?coral:peach);
  }
  paint(b,()=>b.tube(path,t=>width(t)*(1+.04*cos(t*95)),peach,C(0xffcb4c),11,70));
  for(let i=0;i<10;i++){
    const t=.272+.046*i;
    dot(b,path(t).add(V(0,0,width(t))),.031+i*.0019,pearl);
  }
  dot(b,path(1),.106,peach);
  eye(b,path(.873).add(V(0,0,.217)),.11);
}

function hibiscus(b){
  for(let j=0;j<5;j++){
    const a=TAU*j/5;
    flipper(b,V(0,0,.02),a+.598,.211,.916,leaf,C(0x7fec8e));
    const petal=(u,v)=>{
      const w=2*u-1;
      const r=v*(.916-.108*w*w+.031*cos(22*u));
      const side=(sin(v*2.58)**.764)*.414*w*(1+.19*v);
      return radial(a,r,.105+.143*v+.147*abs(side)+.056*sin(w*PI*3)*v**3+.085*w*v)
        .add(radial(a+PI/2,side+.081*v));
    };
    paint(b,()=>b.sheet(16,9,(u,v)=>[petal(u,v),mix(berry,coral,.127+.762*v).lerp(blush,v**2*.421)]));
    for(let k=-1;k<=1;k++)outline(b,t=>petal(.5+.138*k,.552*t).add(V(0,0,.007)),.008,peach,9);
  }
  const tube=t=>V(.26*t*t,.287*t,.152+.334*t);
  paint(b,()=>b.tube(tube,.054,coral,peach,8,14));
  for(let i=0;i<9;i++)dot(b,tube(.651+.041*i).add(radial(i*2.41,.079,.041)),.061,foil);
}
function bow(b){
  for(const side of [-1,1]){
    const silk=(u,v)=>{
      const a=TAU*v,r=.39*sin(PI*v);
      return V(side*(.076+.823*sin(PI*v)+.051*(u-.5)),.224*sin(a)+.091*sin(PI*v)+(u*2-1)*r,
        .161+.159*sin(a)+.043*cos(u*4*PI)*sin(PI*v));
    };
    const tail=(u,v)=>V(side*(.059+.556*v+.182*(u-.5)+.1*sin(TAU*v)),
      -.852*v+.173*(.5-abs(u-.5))*v**4,.085+.032*cos(TAU*v)+.026*cos(2*PI*u));
    for(const path of [tail,silk]){
      paint(b,()=>b.sheet(9,18,(u,v)=>[path(u,v),mix(berry,coral,.357+.256*sin(TAU*v)+.147*cos(4*PI*u))]));
      for(const edge of [.02,.98])outline(b,t=>path(edge,t),.021,foil,19);
    }
  }
  jewel(b,5,V(0,0,.369),.268,C(0x37d9ef),true);
}
function crown(b){
  const wall=(u,v)=>{
    const x=(u-.5)*1.636;
    return V(x*(.779+.221*v),-.548+v*(.586+.579*abs(cos(PI*u*4))**6*(.81+.25*cos(2*PI*(u-.5)))),
      .065+.341*(1-x*x)+.057*v);
  };
  b.sheet(56,6,(u,v)=>[wall(u,v),mix(amber,foil,.276+.557*v)]);
  for(const h of [0,.272,1])outline(b,t=>wall(t,h),h?.031:.057,foil,h?64:19);
  for(let i=0;i<=4;i++){
    const p=wall(i/4,1);
    dot(b,p,i===2?.123:.09,i===2?C(0x60fcff):pearl);
    if(i>0&&i<4)jewel(b,i===2?5:4,wall(i/4,.562).add(V(0,0,.033)),i===2?.219:.141,i===2?pink:blue,true);
  }
  for(let i=0;i<8;i++)dot(b,wall((i+.5)/8,.14).add(V(0,0,.039)),.045,pearl);
}
function arch(b){
  const dyes=[scarlet,peach,foil,mint,blue,iris];
  for(let i=0;i<6;i++){
    const path=u=>radial((u-.5)*PI,.806-.082*i,.096).add(V(0,-.242,0));
    paint(b,()=>b.tube(path,.057,dyes[i],mix(dyes[i],pearl,.141),7,21));
  }
  for(const side of [-1,1]){
    const p=V(.603*side,-.294,.182);
    b.pearl(p,V(.403,.146,.097),opal,11,6);
    for(let j=0;j<3;j++){
      const q=p.clone().add(V((j-1)*.196,.039-(j%2?-.052:0),.006));
      b.pearl(q,j%2?.21:.16,frost,9,6);
    }
    jewel(b,0,V(side*.606,-.693,.185),.132,blue,true);
  }
  jewel(b,1,V(0,.569,.204),.196,foil,true);
}
function coralSpray(b){
  function sprig(p,theta,r,h,depth,phase){
    const q=radial(theta,h);
    const path=t=>p.clone().addScaledVector(q,t).add(V(.067*sin(phase*t)*t,.026*sin(t*PI),.038*sin(PI*t)));
    paint(b,()=>b.tube(path,t=>r*(1-.465*t),depth?berry:coral,depth?coral:blush,7,8));
    const end=path(1);
    dot(b,end,r*.568,depth?coral:blush);
    if(!depth){
      b.pearl(end.clone().add(V(0,.044,0)),h*.184,peach,8,5);
      dot(b,end.clone().add(V(.047,.034,.024)),h*.107,blush);
      return;
    }
    for(const k of [-1,1])sprig(path(k===1?.69:.982),.69*theta+k*.728,h*.169,h*.694,depth-1,phase+1.39*k);
  }
  for(let j=-1;j<2;j++)sprig(V(j*.076,-.626,.108),j*1.149,.127,j?.461:.692,2,2.04*j);
  for(let i=0;i<5;i++)dot(b,V(.149*(i-2),-.696+.038*cos(4*i),.169),.125,i%2?blush:pearl);
}

const opal=C(0xb8ebff);
const makers=[scallop,starfish,pearls,nautilus,dollar,turtle,fish,jellyfish,rayfish,seahorse,hibiscus,bow,crown,arch,coralSpray];
export const names=['Scallop','Starfish','Pearls','Nautilus','Sand dollar','Turtle','Clownfish','Jellyfish','Manta','Seahorse',
  'Hibiscus','Bow','Crown','Rainbow','Coral',...cuts.map(([name])=>name)];
export const cases=['Beach finds','Reef friends','Royal treasures','Echo gems'];
export const prizeOffset=makers.length;
class SmallMould extends Jeweller{
  // Reduce only the curved sheets. Every hard-cut stone keeps its facets.
  sheet(n,k,fn,closed,flip){
    const along=n<=4?n:n<12?max(4,Math.round(n*.58)):n===66?44:Math.ceil(n*.73);
    const high=k<=3?k:k<=8?max(3,Math.ceil(k*.55)):Math.ceil(k*.694);
    super.sheet(along,high,fn,closed,flip);
  }
  // A tube needs one section at both ends to keep its orientation.
  tube(path,r,a,c,n,k){
    super.tube(path,r,a,c,max(4,Math.round(n*.764)),k);
  }
}
export function mould(i,low=false,pin=false){
  const b=low?new SmallMould():new Jeweller();
  if(i<prizeOffset)makers[i](b);
  else{
    const index=i-prizeOffset;
    jewel(b,index,V(0,0,.061),.845);
    // A shallow, hidden back sits flush against sand walls.
    for(let j=2;j<b.positions.length;j+=3)b.positions[j]=max(-.017,b.positions[j]);
  }
  const {min:from,max:to}=new T.Box3().setFromArray(b.positions);
  const size=1.96/max(to.x-from.x,to.y-from.y);
  const x=(from.x+to.x)/2,y=(from.y+to.y)/2;
  for(let j=0;j<b.positions.length;j+=3){
    b.positions[j]=(b.positions[j]-x)*size;
    b.positions[j+1]=(b.positions[j+1]-y)*size;
    b.positions[j+2]=(b.positions[j+2]-from.z)*size;
  }
  if(pin){
    // Scalloped backs sit proud of an arched window. Anchor their centre
    // through the sand, with the post hidden behind the solid enamel.
    const anchor=[.231,.109,.173,.261,.12,.19,.19,.19,.115,.119,.152,.396,.367,.114,.149];
    const high=anchor[i]??.125,at=i===7||i===13?.3:0;
    b.tube(t=>V(0,at,-.105+(.105+high)*t),t=>.046+.021*t,amber,foil,8,3);
  }
  const geometry=b.geometry();
  geometry.computeBoundingBox();
  geometry.name=names[i];
  return geometry;
}
