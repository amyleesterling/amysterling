// The west and east entries have different embroidery. Their emblems
// are repeated on the turquoise clock visible from the bell tower.
import * as T from 'three';
import {V,half,tau,bay,pearl,gold,champagne,alabaster,rose,brass,sea,ink,teal,swirl} from './waterfall-stone.js?v=falls48';
const {sin,cos,PI,abs,pow}=Math;
const magenta=0xac2356,night=0x162753;

function tapestry(b,x,y,z,size,color,yaw=0){
  const pt=bay(x,y,z,yaw);
  const dot=(d,v,out=0)=>{
    const ripple=.046*cos(6.37*d+v*.61)+.044*cos(d*16.86+.264);
    return pt(size*d,size*(-v*3.07-.575*(1-abs(d))*v*v*v),size*(ripple+out+.071*v));
  };
  function spin(mat,tint,point,w,h,d){
    b.bead(mat,tint,point.x,point.y,point.z,w*size,h*size,d*size,[0,yaw,0],9);
  }
  b.rod('gilt',gold,pt(-1.199*size,0),pt(1.199*size,0),.052*size,.052*size,8);
  for(const side of [-1,1]){
    spin('gilt',gold,pt(side*1.199*size,0),.096,.096,.096);
    for(const [d,r]of [[.868,.011],[.957,.023]])b.strand('gilt',champagne,r*size,u=>dot(d*side,u,.021),14,4);
    for(const v of [.903,.948,.982])b.strand('gilt',gold,.017*size,u=>dot(side*u,v,.021),24,4);
  }
  b.cloth('velvet',color,(u,v)=>dot(2*u-1,v),32,9);
  for(const i of [-.74,-.368,0,.368,.74])b.rod('gilt',champagne,dot(i,0,.089),dot(i,.062,.089),.06*size,.06*size,7);
  const flower=(a,r=.474)=>dot(r*cos(a),.463+r*sin(a)/3.11,.091);
  for(let i=0;i<5;i++){
    const a=i*tau/5-PI/2;
    b.strand('gilt',champagne,.022*size,u=>flower(a+.404*sin(u*tau),.374-.292*cos(u*tau)),17,4);
    spin('silk',pearl,flower(a,.729),.041,.041,.041);
  }
  spin('gilt',champagne,flower(0,0),.153,.153,.122);
  spin('enamel',teal,dot(0,.463,.181),.113,.113,.121);
  const tip=dot(0,1);
  b.rod('gilt',gold,tip,tip.clone().add(V(0,-.266*size,0)),.038*size,.067*size,9);
  spin('gilt',champagne,tip,.121,.126,.093);
}

export function trim(root,atelier){
  const b=atelier.make();
  for(const s of [-1,1]){
    const c=s<0?magenta:0x095486;
    tapestry(b,s*7.12,9.079,-18.57,1.192,c);
    tapestry(b,s*11.94,11.103,-12.829,1.506,c);
    tapestry(b,s*17.425,12.61,-18.57,1.039,c);
    // A narrower fall of cloth above the two stair landings.
    tapestry(b,s*8.975,15.62,-44.431,.822,c,PI);
    tapestry(b,9.557*s,10.562,-36.44,1.57,c,-s*half);
    for(const X of [10.27,13.63])for(const level of [3.918,8.161]){
      const p=bay(X*s,level,-12.876);
      b.block('pane',ink,s*X,level+1.212,-12.862,.803,2.424,.091);
      b.bead('pane',ink,s*X,level+2.393,-12.876,.398,.556,.048,undefined,10);
      for(const d of [-1,0,1])b.rod('gilt',gold,p(d*.403,0,.096),p(d*.403,d?2.437:2.909,.096),.027,.029,5);
      b.strand('gilt',gold,.032,u=>p(-.408*cos(PI*u),2.39+.556*sin(PI*u),.097),11,5);
      b.block('stone',pearl,s*X,level,-12.764,1.034,.177,.382);
    }
    for(const [x,z,h] of [[7.21,-18.96,9.88],[11.94,-13.022,11.705]]){
      b.block('gilt',gold,s*x,h,z,5.891,.088,.75);
      b.block('stone',alabaster,s*x,h-.259,z,5.893,.328,.67);
    }
  }
  const cloth=atelier.finish(root,b,'Banners of Brook and Briar');
  const dial=atelier.make();
  const c=V(0,16.252,-44.73);
  const at=(a,r,d=.05)=>c.clone().add(V(sin(a)*r,cos(a)*r,-d));
  dial.block('stone',alabaster,0,11.763,-44.323,17.21,12.312,.507);
  for(const s of [-1,1]){
    dial.cloth('stone',alabaster,(u,v)=>V(s*u*8.587,17.84+v*(1-u)*6.282,-44.723),2,3);
    dial.rod('gilt',gold,V(s*8.716,17.872,-44.749),V(0,24.377,-44.749),.116,.153,7);
    dial.block('gilt',champagne,s*5.892,16.608,-44.639,3.933,.112,.105);
  }
  dial.bead('pane',night,c.x,c.y,c.z,3.22,3.22,.157,undefined,48);
  for(const [r,w,t] of [[3.36,.149,pearl],[3.22,.087,gold],[3.028,.026,champagne],[2.132,.048,gold],[1.585,.029,gold],[.53,.077,gold]]){
    dial.ring(t===pearl?'stone':'gilt',t,0,c.y,c.z-.168,r,w,undefined,undefined,50);
  }
  for(let i=0;i<48;i++){
    const a=i*tau/48,big=i%4===0;
    dial.rod('gilt',big?gold:champagne,at(a,big?2.349:2.866,.19),at(a,2.977,.19),big?.032:.012,big?.084:.033,6);
    if(!big)continue;
    const p=at(a,2.618,.238);
    dial.gem(i%3===0?rose:swirl,p.x,p.y,p.z,.119,.184,.098,[0,0,-a]);
    dial.strand('gilt',gold,.029,u=>at(a+.171*sin(tau*u),1.264+.681*cos(tau*u),.218),17,4);
    const q=at(a,1.063,.214);
    dial.bead('enamel',sea,q.x,q.y,q.z,.148,.323,.041,[0,0,-a],9);
  }
  const face=atelier.finish(root,dial,'Briar’s clock');
  const orbit=atelier.make();
  for(const d of [-1,1]){
    const x=d*1.647;
    orbit.rod('gilt',gold,V(),V(x,0,0),.072,.043,9);
    orbit.bead('gilt',d>0?gold:pearl,x,0,0,.361,.361,.142,undefined,18);
    if(d<0)orbit.bead('enamel',night,x+.113,.112,-.114,.306,.306,.063,undefined,17);
    else for(let k=0;k<12;k++){
      const a=k*tau/12;
      orbit.rod('gilt',gold,V(x+cos(a)*.33,.33*sin(a),0),V(x+.557*cos(a),.557*sin(a),0),.067,.008,6);
    }
  }
  orbit.bead('gilt',champagne,0,0,0,.338,.338,.133);
  orbit.gem(0x00ebee,0,0,-.091,.231,.217,.214);
  const hand=atelier.finish(root,orbit,'Sun and moon',false);hand.position.copy(c);hand.position.z-=.591;
  return {cloth,face,tick(t,moon){hand.rotation.z=half+moon*PI+sin(t*.036)*.327}};
}
