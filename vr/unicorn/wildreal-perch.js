// Coppiced willow bound with hemp. The two level footrests and the
// landing fork coincide with the three existing bird pivots.
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,TAU,PI,s,cos,sin,seed} from './wildrose-plan.js?v=falls11';
import {branch,spline,Joinery,colour} from './wildreal-surfaces.js?v=falls48';
import {cuticle,blade,flower} from './wildreal-botany.js?v=falls48';

export function perches(parent,art,state){
  const {low}=art,b=new Joinery(art),green=new Bed();
  const rand=seed(891),rich=C(0xffe7cd);
  function support(nodes,k,left){
    const path=spline(nodes);
    const hue=colour(0xffebd2,1.62);
    const tint=(v,u,p)=>{
      const light=.641+.412*s(p.y,-.631,.031);
      const moss=.61*s(cos(u*13+v*4)*.47+sin(17*u+22*v)*.486,.098,.91);
      return hue.clone().lerp(C(0x95bb59),moss).multiplyScalar(light);
    };
    const radius=t=>{
      const p=path(t);
      const socket=1-s(p.y,-.56,-.149);
      const taper=left?s(p.x,-.161,.036):s(p.x,1.179,1.643);
      const knot=left?.011*(1-s(Math.abs(p.x+.683),.021,.113)):.006*socket;
      return .078+.034*socket+knot-.037*taper;
    };
    branch(b.bark,path,radius,{seed:rand(0,6.23),n:low?13:19,
      k,tone:tint,span:.761,scale:.53,rough:.036,cap:b.end});
    return path;
  }
  function twig(nodes,r=.021){
    const path=spline(nodes);
    branch(b.bark,path,t=>r*(1-.821*t),{seed:rand(0,6.23),n:8,k:11,span:.68,tone:rich});
    return path;
  }
  const p0=V(-1.729,-.638,.714),p1=V(.796,-.543,.714);
  support([p0,[-1.681,-.391,.537],[-1.54,-.27,.437],[-1.561,-.154,.217],
    [-1.457,-.111,.106],[-1.337,-.078,.046],[-1.221,-.078,.046],
    [-1.074,-.078,.046],[-.93,-.078,.046],[-.827,-.078,.046],
    [-.746,-.116,.014],[-.677,-.107,-.089],[-.579,-.12,-.139],
    [-.527,-.125,-.163],[-.457,-.125,-.163],[-.338,-.125,-.163],
    [-.217,-.125,-.163],[-.141,-.125,-.163],[-.064,-.104,-.169],
    [-.017,-.127,-.211],[.031,-.114,-.261]],low?53:87,true);
  support([p1,[.817,-.379,.52],[.728,-.216,.231],[.762,-.131,.11],
    [.809,-.091,.064],[.867,-.078,.044],[.941,-.078,.044],
    [1.027,-.078,.044],[1.143,-.078,.044],[1.213,-.078,.044],
    [1.309,-.097,.069],[1.396,-.131,.087],[1.516,-.137,.118],
    [1.638,-.126,.084]],low?37:57,false);

  // Crossed frapping turns pinch the load-bearing wraps between post
  // and branch. The free tail runs through the hitch and curls downward.
  for(const p of [p0,p1]){
    const sign=Math.sign(p.x);
    const center=p.clone();center.y=-.383;
    const wrap=(angle,h)=>{
      const c=cos(angle),q=sin(angle);
      return center.clone().add(V(.163*c-.014*q*sign,h-.037*q,.157*q-.046*(1-q)**2));
    };
    const turns=6;
    b.cable(t=>wrap(t*TAU*turns,-.113+.217*t),.018,low?7:10,turns*(low?12:22),C(0xe8c699));
    for(const d of [-1,1])b.cable(t=>wrap((-PI*.371+TAU*t)*d,-.112+.216*t)
      .add(V(.031*cos((-.371*PI+TAU*t)*d),0,.031*sin((-.371*PI+TAU*t)*d))),
      .013,8,34,C(0xebd8ad));
    const path=spline([wrap(.743,.111),wrap(.771,.044).add(V(.029,.014,.026)),
      wrap(1.479,-.021).add(V(.019,.014,.038)),wrap(1.673,.021).add(V(0,0,.041)),
      wrap(1.29,.019).add(V(.01,.011,.062)),wrap(1.04,-.134).add(V(.046,.043,.036)),
      wrap(1.14,-.231).add(V(.014,.021,.081))]);
    b.cable(path,.016,9,27,C(0xf2d9a9));
    const end=path(1);
    for(let j=0;j<6;j++){
      const theta=TAU*j/6;
      const loose=t=>end.clone().add(V(.017*cos(theta)*(1+t),-.047*t,.016*sin(theta)*(1+t*t)));
      b.cable(loose,.004,4,4,rich);
    }
  }
  function spray(nodes,r,pale){
    const path=twig(nodes,.019);
    const k=low?7:11;
    for(let i=0;i<k;i++){
      const t=.111+i/k*.817;
      blade(green,path(t),i*2.399+nodes[0][0],rand(.103,.204),rand(-.107,.091)-.059*t,rand(.034,.051),
        low?1:2,.19,t,i%3===0?C(0x81a843):C(0x76934d));
    }
    const p=path(1);
    const f=rand(.493,.761),normal=V(.319*rand(-1,1),f,.897).normalize();
    flower(green,p,r,normal,{seed:rand(0,6.21),pale,level:low?1:2,w:.137});
    const bud=t=>path(.661).add(V(-.159*t,.041*t+.071*sin(PI*t*.67),.037*t));
    green.tube(bud,.006,C(0x384820),C(0x718339),5,7,.119);
    green.ellipse(bud(1),V(.027,.044,.028),(u,v)=>C(0x67722e).lerp(C(0xf498ab),s(v,.33,.71)),9,7,.119);
    for(let k=0;k<5;k++){
      const angle=TAU*k/5;
      const point=bud(1).add(V(0,-.029,0));
      blade(green,point,angle,.031,.047,.009,0,.119,.831,C(0x96ad51));
    }
  }
  spray([[-1.527,-.233,.371],[-1.57,-.197,.389],[-1.721,-.11,.454],[-1.75,-.021,.416]],.134,false);
  spray([[1.303,-.099,.074],[1.436,-.079,.151],[1.593,-.027,.181],[1.62,.037,.171]],.109,true);
  spray([[-.069,-.125,-.21],[-.037,-.076,-.361],[.126,-.017,-.451],[.201,.127,-.527]],.118,true);
  for(let i=0;i<2;i++){
    const p=i?p1:p0;
    const stem=twig([[p.x,-.433,.535],[p.x+.117,-.47,.61],[p.x+.137,-.492,.8],[p.x+.167,-.46,.931]]);
    for(let j=0;j<8;j++)blade(green,stem(.147+.1*j),j*2.4,.168,.092*cos(3.9*j),.043,low?1:2,.11);
    flower(green,stem(1),.122,V(-.281,.544,.942),{pale:!!i,level:low?1:2,w:.067});
  }
  b.finish(parent,'Bent willow perches');
  green.build(parent,'Sweetbrier sprays',cuticle(art,state.clock,.4));
}
