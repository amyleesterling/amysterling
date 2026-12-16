// Puff is a cloud rabbit with a soft double coat, long bendable ears,
// working eyelids, a twitching nose, paws and a pair of feather fans.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {rig,velvet} from './little-friends.js?v=forest45';
import {Bed} from './hollow-botany.js?v=forest45';

const {sin,cos,abs,PI}=Math,{smoothstep:s}=T.MathUtils;
const sides=[-1,1],milk=C(0xfff4dc),pearl=C(0xfffcee),shadow=C(0xe9bbaa),ink=C(0x2b0d25);
const blue=C(0x1d8da0),iris=C(0x533260),peach=C(0xffb186),pink=C(0xee6385),gilt=C(0xf8ac38);

function ears(ear,side,low){
  const point=(u,v,lining=false)=>{
    const t=lining?v*.901+.049:v;
    const q=PI*t,a=TAU*u;
    const w=.033+.226*sin(q)**.614;
    const h=t*1.071;
    const z=.121*sin(q)-t*t*.167;
    const r=lining?.74:1;
    return V(side*(.261*t-.039*sin(q))+r*w*cos(a),h,z+(lining?.061:0)+.42*w*sin(a));
  };
  ear.sheet(low?12:19,low?11:18,(u,v)=>{
    const z=.5+.5*sin(TAU*u);
    return [point(u,v),shadow.clone().lerp(pearl,.52+z*.474)];
  },true);
  ear.sheet(low?9:13,13,(u,v)=>{
    const k=abs(cos(TAU*u));
    return [point(u,v,true),pink.clone().lerp(peach,s(v,.231,.783)).lerp(milk,.51*s(k,.63,.964))];
  },true);
}
function feathers(b,side,low){
  for(let layer=0;layer<2;layer++){
    const n=layer===0?7:5;
    for(let i=0;i<n;i++){
      const a=i*1.41/n-.19;
      const length=(1.038-.18*layer-.38*i/n);
      const width=.107+.044*sin(i*PI/n);
      b.sheet(low?6:9,low?6:9,(u,v)=>{
        const r=(.019+sin(PI*v)**.616)*width,d=length*v;
        const x=cos(a)*d-sin(a)*r*cos(u*TAU);
        const y=sin(a)*d+cos(a)*r*cos(u*TAU);
        const p=V(side*x,y-.092*sin(PI*v),r*.32*sin(TAU*u)+.081*layer-.21*v*v);
        return [p,layer?milk.clone().lerp(pearl,v):C(0xbebcf4).lerp(pearl,s(v,.21,.866))];
      },true);
    }
  }
  b.ellipse(V(side*.199,.097,.014),V(.26,.211,.113),pearl,10,7);
}
function faces(b,eyes,nose,low){
  const wide=low?13:17;
  for(const side of sides){
    const x=.266*side;
    eyes.ellipse(V(x,.014,0),V(.126,.162,.109),ink,wide,11);
    eyes.ellipse(V(x,.003,.021),V(.117,.131,.107),(u,v)=>blue.clone().lerp(iris,s(v,.14,.633)),wide,10);
    eyes.ellipse(V(x,.041,.051),V(.099,.099,.092),C(0x230e25),wide,10);
    eyes.ellipse(V(x-.03,.073,.141),V(.036,.046,.023),pearl,8,6);
    eyes.ellipse(V(x+.044,-.051,.111),V(.016,.019,.017),milk,7,5);
    b.ellipse(V(side*.406,-.143,.404),V(.119,.056,.042),C(0xffaba4),13,7);
    b.ellipse(V(side*.117,-.161,.521),V(.171,.136,.11),pearl,16,10);
    b.tube(t=>V(side*(.143+.139*t),.226+.021*sin(PI*t),.421-.064*t),t=>.004+.013*sin(PI*t),shadow,iris,6,7);
    for(let j=-1;j<=1;j++){
      const y=-.151+.052*j;
      b.tube(t=>V(side*(.233+.361*t),y+.054*t*j-.039*t*t,.567-.131*t),
        t=>.004+.003*(1-t),shadow,milk,4,7);
      b.ellipse(V(side*(.164-.083*j),y+.031,.627),V(.009,.011,.007),shadow,6,4);
    }
    b.tube(t=>V(.103*t*side,-.153-.057*sin(PI*t*.874),.606+.026*t),t=>.013-.007*t,ink,ink,6,7);
  }
  nose.ellipse(V(),V(.073,.047,.043),pink,13,9);
  nose.ellipse(V(-.016,.023,.041),V(.021,.011,.007),milk,7,5);
}
function wardrobe(node){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.361});
  return ['Wild rose','Sky bow','Coronet'].map((name,i)=>{
    const b=new Bed(),base=i===2?V(0,.577,.017):V(-.354,.431,.211);
    if(i===0){
      for(let j=0;j<11;j++){
        const angle=j*2.4,d=.146-.009*j;
        b.sheet(8,8,(u,v)=>{
          const a=angle+2.647*(u-.5)*sin(PI*v)**.72;
          const r=d*v;
          return [base.clone().add(V(r*sin(a),r*cos(a),.213-.079*v+.067*sin(PI*u)*v+.022*j)),
            pink.clone().lerp(C(0xffc0cd),v)];
        });
      }
      for(const side of sides){
        const a=side*.963+.816;
        b.ellipse(base.clone().add(V(.131*cos(a),.141*sin(a),.143)),V(.117,.076,.04),C(0x2ba47c),9,6);
      }
    }else if(i===1){
      for(const side of sides){
        b.sheet(9,12,(u,v)=>{
          const a=u*TAU,w=.037+.101*sin(PI*v)**.629;
          return [base.clone().add(V(.266*v*side,w*cos(a)+.053*v,.226+.047*v+w*.51*sin(a))),
            blue.clone().lerp(C(0x52e8ff),s(v,.331,.99))];
        },true);
        b.tube(t=>base.clone().add(V(.174*t*side,.181*t,.189+.043*sin(PI*t))),.032,blue,gilt);
      }
      b.ellipse(base.clone().add(V(0,0,.271)),V(.086,.077,.073),gilt,9,6);
    }else{
      b.sheet(42,4,(u,v)=>{
        const a=TAU*u,r=.251+.024*v;
        return [base.clone().add(V(r*sin(a),-.047+v*(.227+.113*cos(a*7)),r*cos(a))),C(0xd57f16).lerp(gilt,.143+.69*v)];
      },true);
      for(let j=0;j<7;j++){
        const a=j*TAU/7;
        b.ellipse(base.clone().add(V(.271*sin(a),.297,.271*cos(a))),V(.046,.057,.046),j%2?milk:pink,10,6);
      }
    }
    const m=b.build(node,name,mat);m.visible=false;return m;
  });
}

export function puff(parent,low){
  const {shape,joint,trunk,finish}=rig('Puff the cloud bunny',velvet());
  const coat=shape();
  coat.ellipse(V(0,.387,0),V(.531,.613,.479),(u,v)=>shadow.clone().lerp(milk,.263+.527*v),21,16);
  coat.ellipse(V(0,.396,.228),V(.401,.474,.316),pearl,15,11);
  coat.ellipse(V(0,.271,-.471),V(.227,.237,.236),pearl,13,8);
  const head=joint('Head',trunk,0,1.173,.032),b=shape(head);
  b.sheet(low?22:29,low?14:19,(u,v)=>{
    const a=u*TAU,q=(v-.5)*PI*.999,r=cos(q)**.84;
    const w=.677-.073*sin(q);
    return [V(r*w*sin(a),.587*sin(q),.546*r*cos(a)),
      milk.clone().lerp(shadow,(1-s(v,.023,.676))*.31).lerp(pearl,s(cos(a),.24,.911)*.816)];
  },true);
  const eyes=joint('Blink',head,0,.016,.459),nose=joint('Twitch',head,0,-.112,.617);
  faces(b,shape(eyes),shape(nose),low);
  const parts=[];
  for(const side of sides){
    const ear=joint('Velvet ear',head,.238*side,.437,-.146);
    ears(shape(ear),side,low);
    const wing=joint('Cloud wing',trunk,side*.281,.606,-.342);
    feathers(shape(wing),side,low);
    const paw=joint('Forepaw',trunk,side*.391,.687,.154);
    const hand=shape(paw);
    hand.ellipse(V(0,-.111,.19),V(.178,.157,.334),milk,14,10);
    hand.ellipse(V(0,-.161,.423),V(.163,.148,.141),pearl,13,9);
    for(let j=-1;j<=1;j++){
      hand.ellipse(V(.087*j,-.207,.519-.029*abs(j)),V(.049,.077,.05),pearl,9,7);
      hand.ellipse(V(.087*j,-.207,.562-.03*abs(j)),V(.027,.044,.019),C(0xffbbb0),7,5);
    }
    parts.push({side,ear,wing,paw});
  }
  const tuft=joint('Down',head,0,.379,.237),silk=shape(tuft);
  for(let j=-2;j<=2;j++){
    silk.ellipse(V(j*.083,.111-.021*abs(j),.036*cos(j)),V(.104,.143,.119),j%2?pearl:milk,11,8);
  }
  const mesh=finish(parent);
  const wardrobeItems=wardrobe(head);
  function animate(t,{foam,rinse,dry,pet,style}){
    const beat=2.151*t;
    const joy=pet+.667*dry,wet=rinse;
    head.position.y=1.183+.029*sin(beat)+.069*pet-.087*rinse;
    head.rotation.set(-.103+.086*sin(.741*beat)-.077*joy+.23*rinse,.207*sin(.61*beat)+.093*dry*cos(beat*4),
      .079*cos(beat)+.143*foam+.127*pet);
    eyes.scale.y=.041+.959*s(abs(sin(t*1.01)),.021,.167)*(1-.938*pet)*(1-.91*rinse);
    nose.position.y=-.106+.014*sin(beat*6.021)*(.41+.59*cos(.873*beat));
    tuft.rotation.x=-.19-.517*wet-.354*dry;
    tuft.scale.setScalar(1+.227*dry);
    for(const {side,ear,wing,paw} of parts){
      ear.rotation.set(-.107+.148*sin(beat+side)-.421*dry+.253*rinse,
        .089*sin(.67*beat+side),side*(-.139+.077*cos(beat+side)+.26*pet-.727*rinse-.163*foam+.081*dry*sin(beat*5.12)));
      wing.rotation.set(.093*cos(.771*beat),side*(.134+.191*sin(beat*2.173)),
        side*(.089+.122*sin(beat*1.867)+.371*joy+.227*dry*sin(beat*5.726)));
      paw.rotation.set(-.16+.141*sin(beat+side)-.624*foam-.35*pet,-side*(.091+.238*foam),-.141*side);
    }
    for(let j=0;j<3;j++)wardrobeItems[j].visible=style===j;
  }
  return {mesh,animate,head};
}
