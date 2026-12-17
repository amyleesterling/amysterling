import * as T from 'three';
import {shadow} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,cos,sin,abs,s,height} from './frost-plan.js?v=rooted57';

const cinnamon=C(0xb06237),nut=C(0x784133),saddle=C(0x452733),ivory=C(0xffecd2),peach=C(0xe9877c);
const ink=C(0x201625),amber=C(0xb55819),gold=C(0xffbc55),white=C(0xfffdf8),red=C(0xbb2544);
function legs(body,fur,calf){
  // Each foot has separate toes. Rear hocks and pasterns fold in
  // opposite directions, with a different weight shift on each side.
  for(const j of [-1,1])for(const k of [-1,1]){
    const x=k*.244,z=j*.49+k*(j>0?.093:-.14);
    const profile=j>0?
      [[.119,.073,.017],[.219,.086,-.033],[.451,.078,-.051],[.576,.109,-.071],[.891,.137,-.057],[1.161,.211,-.039],[1.349,.184,-.033],[1.481,.136,-.023],[1.571,.027,-.019]]:
      [[.119,.076,.061],[.231,.079,.023],[.514,.103,-.107],[.617,.111,-.121],[.864,.141,.047],[1.136,.224,.033],[1.361,.194,.071],[1.511,.133,.091],[1.547,.014,.113]];
    body.sheet(11,profile.length-1,(u,t)=>{
      const [h,r,offset]=profile[Math.round(t*(profile.length-1))],a=TAU*u;
      const c=nut.clone().lerp(fur,t).lerp(ivory,(1-s(t,.16,.37))*.87);
      return [V(x*(1-.287*s(h,1.21,1.57))+r*cos(a),h,z+offset+r*sin(a)),c];
    },true);
    for(const d of [-1,1]){
      body.ellipse(V(x+.049*d,.077,z+.071+(j<0?.061:0)),V(.061,.091,.141),ink,9,6);
    }
  }
  body.sheet(18,18,(u,t)=>{
    const a=u*TAU,w=.408*sin(t*PI)**.371*(.949+.071*cos(2*TAU*t));
    const sheen=ivory.clone().lerp(fur,s(sin(a),-.83,-.12)).lerp(nut,s(sin(a),.41,.91)*.41);
    return [V(w*cos(a),1.194+.13*t+w*1.24*sin(a),-.849+t*1.675),sheen];
  },true);
  if(calf)for(let j=0;j<15;j++)for(const k of [-1,1]){
    const t=.191+.622*(.51+.49*sin(j*1.732)),a=.061+.511*(.5+.5*cos(j*2.4));
    const w=.408*sin(t*PI)**.371*(.949+.071*cos(2*TAU*t));
    body.ellipse(V(k*(w-.007)*cos(a),1.194+.13*t+w*1.24*sin(a),-.849+t*1.675),V(.019,.039,.049),ivory,5,4);
  }
}
function throat(fur){
  const b=new Bed();
  b.sheet(18,11,(u,t)=>{
    const a=TAU*u,w=.071+.224*sin(PI*t)**.637+.141*t;
    const c=fur.clone().lerp(ivory,s(sin(a),-.23,.261)*s(t,.037,.343));
    return [V(cos(a)*w,1.164*t-.173,.391*t+w*1.104*sin(a)),c];
  },true);
  b.sheet(16,4,(u,v)=>{
    const a=u*TAU,y=.46+.103*v,r=.392-.021*v;
    return [V(r*cos(a),y,.389*y+r*1.093*sin(a)),v===0||v===1?gold:red];
  },true);
  for(let i=-2;i<=2;i++){
    const a=.45*i;
    b.ellipse(V(.387*sin(a),.417,.194+.423*cos(a)),V(.077,.079,.077),gold,8,5);
  }
  return b;
}
function face(fur){
  const b=new Bed();
  b.ellipse(V(),V(.319,.329,.391),(u,v)=>ivory.clone().lerp(fur,s(v,.133,.53)),18,13);
  b.ellipse(V(0,-.096,.294),V(.221,.207,.327),(u,v)=>ivory.clone().lerp(fur,s(v,.29,.814)),15,11);
  b.ellipse(V(0,-.129,.514),V(.196,.139,.161),ivory,14,9);
  b.ellipse(V(0,-.054,.623),V(.16,.094,.078),ink,15,8);
  b.ellipse(V(-.039,-.014,.689),V(.037,.019,.009),white,7,4);
  for(const k of [-1,1]){
    b.tube(t=>V(k*.143*t,-.169-.019*sin(PI*t),.673-.071*t*t),.009,saddle,nut,4,7);
    b.ellipse(V(.219*k,.019,.208),V(.097,.119,.117),ivory,11,7);
    b.tube(t=>V(k*(.136+.139*t),.145+.033*sin(PI*t),.287-.173*t),t=>.004+.017*sin(PI*t),nut,nut,5,6);
    b.ellipse(V(.183*k,.131,-.241),V(.129,.166,.173),fur,11,7);
  }
  return b;
}
function eyes(){
  const b=new Bed();
  for(const k of [-1,1]){
    const p=V(k*.225,0,.231);
    b.ellipse(p,V(.094,.109,.097),ink,14,8);
    b.ellipse(p.clone().add(V(k*.019,-.009,.023)),V(.079,.088,.082),(u,v)=>amber.clone().lerp(ink,v),12,8);
    b.ellipse(p.clone().add(V(k*.023,.004,.04)),V(.067,.077,.074),ink,12,7);
    b.ellipse(p.clone().add(V(k*.041,.041,.102)),V(.022,.023,.016),white,8,5);
    b.ellipse(p.clone().add(V(k*.014,-.021,.11)),V(.009,.011,.009),white,7,4);
    for(let j=0;j<3;j++){
      b.tube(t=>V(k*(.073+.043*t),.056+.018*j+.053*t*t,.011+.011*j-.038*t).add(p),t=>.009-.007*t,ink,ink,4,4);
    }
  }
  return b;
}
function ear(k,fur){
  const b=new Bed();
  b.sheet(11,9,(u,t)=>{
    const a=TAU*u,w=.139*sin(PI*t)**.81;
    const tint=fur.clone().lerp(peach,s(sin(a),.177,.613));
    return [V(k*(.34*t-.561*w*cos(a)),.257*t+.871*w*cos(a),-.021*t+w*.381*sin(a)),tint];
  },true);
  return b;
}
function crown(calf){
  const b=new Bed();
  for(const k of [-1,1]){
    const stem=t=>V(k*(.159+.521*sin(t*2.361)),.213+.673*t+.47*t*t,-.109-.466*sin(t*PI*.931)+.133*t);
    const color=calf?nut:gold;
    b.tube(stem,t=>.069-.057*t,nut,color,8,14);
    for(const i of [0,1,2]){
      const a=.214+.241*i;
      b.tube(t=>stem(a).add(V(k*(i===2?-.183:.217)*t,.391*t*t+.194*t,.11*t)),t=>.047-.043*t,nut,color,6,6);
    }
    const tine=t=>stem(.22).add(V(.131*t*k,.09*t+.137*t*t,.517*t));
    b.tube(tine,t=>.041-.036*t,nut,color,7,9);
    b.tube(t=>tine(.61).add(V(.013*k*t,.221*t,.043*t)),t=>.031-.026*t,nut,color,6,5);
  }
  return b;
}
function stag(group,calf,mat,shine){
  const fur=calf?cinnamon:C(0x8e5439);
  const root=new T.Group();group.add(root);
  root.name=calf?'Reindeer calf':'Lantern reindeer';
  const x=calf?7.28:12.41,z=calf?53.681:56.174;
  root.position.set(x,height(x,z),z);root.rotation.y=calf?2.31:-2.231;
  root.scale.setScalar(calf?.733:1.101);
  shadow(root,0,.016,0,1.87,2.941,.467);
  const body=new Bed();
  legs(body,fur,calf);
  body.build(root,'Velvet coat',mat);
  const tail=new Bed();
  tail.tube(t=>V(0,.319*t-.154*t*t,-.34*t),t=>.094+.026*sin(t*PI)-.054*t,fur,ivory,8,6);
  const tuft=tail.build(root,'Flag tail',mat);tuft.position.set(0,1.386,-.657);
  const neck=throat(fur).build(root,'Winter ruff',mat);neck.position.set(0,1.221,.433);
  const head=face(fur).build(neck,'Reindeer head',mat);head.position.set(0,.986,.437);
  if(calf)head.scale.setScalar(1.133);
  const gaze=eyes().build(head,'Reindeer eyes',shine);gaze.position.y=.034;
  const ears=[-1,1].map(k=>{
    const m=ear(k,fur).build(head,'Reindeer ear',mat);m.position.set(.214*k,.183,-.078);return m;
  });
  const antlers=crown(calf).build(head,'Velvet antlers',shine);
  if(calf){antlers.scale.set(.421,.367,.414);antlers.position.y=.161}
  let tapped=-100;
  const nose=V();
  function tick(t,light){
    const a=t*(calf?1.411:.976)+(calf?1.17:0);
    const tap=s(t-tapped,0,.31)*(1-s(t-tapped,1.491,2.243));
    const nuzzle=.5+.5*sin(.971*a);
    const graze=s(nuzzle,.619,.997)*(1-.791*light)*(1-tap);
    neck.rotation.x=.013+.061*sin(a*1.617)+graze*.473-.117*tap-.147*light;
    head.rotation.set(.157+.091*cos(a)+.417*graze+.123*tap*sin(t*7.34),
      (calf?.567:-.36)+.25*sin(.677*a),.074*sin(a)+.146*tap,'YXZ');
    gaze.scale.y=.091+.909*s(abs(sin(a*.887+.111)),.041,.16);
    for(let j=0;j<2;j++){
      ears[j].rotation.x=.194*sin(2.113*a+j)+.237*sin(7*a+j)*tap;
      ears[j].rotation.z=(2*j-1)*(.074+.16*sin(a+.61*j)+.26*light);
    }
    tuft.rotation.y=.433*sin(2.81*a);
    nose.set(0,-.036,.636);head.localToWorld(nose);
  }
  return {tick,nose,tap:t=>{tapped=t}};
}
export function reindeer(group){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.681,side:T.DoubleSide});
  const shine=new T.MeshStandardMaterial({vertexColors:true,roughness:.214,side:T.DoubleSide});
  const family=[true,false].map(calf=>stag(group,calf,mat,shine));
  return {
    tick(t,light){for(const q of family)q.tick(t,light)},
    touch(ray,t){
      for(const q of family){
        if(ray.ray.origin.distanceTo(q.nose)>17||ray.ray.distanceSqToPoint(q.nose)>.813**2)continue;
        q.tap(t);
        return {at:q.nose.clone(),hz:392,notes:[1,1.5,1.25],text:'The reindeer nods hello.'};
      }
    }
  };
}
