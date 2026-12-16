// Nib measures the flour, Tansy watches for the first crumb.
// Each pair of hands closes around a roll with its own timing.
import {V,C,TAU} from '../cretaceous/field.js';
import {rig} from './little-friends.js?v=forest45';
import {envelope,eye,iris} from './wildrose-eyes.js?v=fawn44';

const {PI,sin,cos,abs,max,exp}=Math;
const soft=(q,w)=>exp(-q*q/(w*w));
const ivory=C(0xffebd1),blush=C(0xfd9da1),vanilla=C(0xfffaf4),rose=C(0xe96581),sable=C(0x422337);
const honey=C(0xffb118),scarlet=C(0x981739),blue=C(0x137188),teal=C(0x52c7d8);
function face(kin,head,small,low,cream,coat,paw,earTip){
  const face=kin.shape(head);
  const widths=low?41:56;
  function profile(a,b){
    const x=sin(a)*cos(b),y=sin(b),z=cos(a)*cos(b);
    const mask=soft(y+.329,.382)*soft(x,.48)*max(0,z);
    return V(.342*x*(1+.147*soft(y+.381,.28)),.301*y-.032*mask,.294*z+.146*mask);
  }
  face.sheet(widths,low?26:38,(u,v)=>{
    const p=profile(TAU*u,(v-.5)*PI*.99999);
    const x=abs(p.x),y=p.y,z=p.z;
    const shade=coat.clone().lerp(cream,.27*soft(x,.076)*max(0,cos(2*TAU*y)));
    shade.lerp(cream,(.941*soft(y+.171,.091)+.413*soft(y+.213,.117))*max(0,cos(x*2)));
    shade.lerp(blush,.796*soft(x-.224,.066)*soft(y+.074,.048)*max(0,sin(z*5)));
    return [p,shade];
  },true,true);
  const tip=V(0,-.083,.412);
  face.ellipse(tip,V(.062,.049,.046),(_,v)=>rose.clone().lerp(blush,v),13,8);
  face.ellipse(tip.clone().add(V(-.021,.021,.036)),V(.011,.008,.009),vanilla,7,5);
  face.tube(t=>V(0,-.116-.057*t,.43-.043*t),.005,sable,sable,4,4);
  const jaw=kin.joint('Nibble',head,0,-.163,.347),mouth=kin.shape(jaw);
  mouth.ellipse(V(0,-.025,.019),V(.086,.054,.048),cream,12,7);
  mouth.ellipse(V(0,-.012,.049),V(.067,.027,.023),sable,11,5);
  mouth.ellipse(V(0,-.026,.062),V(.037,.016,.012),rose,9,5);
  const lens=small?iris('#206c6e','#9ce9c7'):iris('#754797','#f59f81');
  const lids=[],ears=[];
  for(const d of [-1,1]){
    const settings={x:.174,y:.029,z:.253,yaw:.387,scale:.973,shade:coat,liner:sable,lowerShade:cream,lashes:!small};
    lids.push(eye(kin,head,d,lens,low,settings));
    face.ellipse(V(d*.019,-.163,.42),V(.016,.027,.012),vanilla,7,5);
    for(let j=0;j<3;j++){
      const base=profile(d*(.532+.166*j),-.366-.074*j);
      base.z+=.001;
      face.tube(t=>base.clone().add(V(d*.291*t,.077*t*(1-j)-.034*t*t,.063*t)),t=>.0029-.0026*t,cream,vanilla,4,7);
      face.ellipse(base,V(.009,.011,.009),paw,6,3);
    }
    face.tube(t=>profile(d*(.43+.411*t),.582+.063*sin(t*PI)).add(V(d*.011,0,.003)),
      t=>.003+.009*sin(PI*t),sable,coat,6,8);
    const ear=kin.joint('Ear '+d,head,d*.273,.17,-.039),pin=kin.shape(ear);
    const dome=(u,v)=>{
      const h=(v-.5)*PI*.999,r=.192*cos(h),a=u*TAU;
      const q=V(r*cos(a),.064+r*sin(a)*1.129,.087*sin(h));
      q.z-=v>.5?.108*(1-r/.192)**1.861:0;
      return q;
    };
    pin.sheet(low?22:32,low?16:22,(u,v)=>{
      const shade=v<.5?coat.clone().lerp(cream,v):paw.clone().lerp(earTip,.226+.691*sin(v*PI)**2);
      return [dome(u,v),shade];
    },true);
    pin.tube(t=>dome(t,.503),.017,cream,coat,6,24);
    ears.push(ear);
    if(!small&&d===-1){
      const center=V(.073,-.013,.086);
      for(let j=0;j<8;j++){
        const angle=TAU*j/8;
        pin.ellipse(center.clone().add(V(.058*cos(angle),.061*sin(angle),.013)),V(.035,.035,.024),vanilla,7,4);
      }
      pin.ellipse(center.clone().add(V(0,0,.029)),V(.046,.046,.037),honey,8,6);
    }
  }
  for(let i=0;i<3;i++){
    const x=.056*i-.05;
    face.tube(t=>V(x-.067*t*t,.242+.059*t+.041*sin(PI*t),.077+.081*t),t=>.045*(1-.961*t*t),coat,cream,6,7);
  }
  return (t,closed,eat,wave)=>{
    for(const lid of lids)lid(closed);
    jaw.rotation.x=.073+.37*eat;
    for(const [i,ear] of ears.entries()){
      const d=i?1:-1;
      ear.rotation.set(-.213+.14*sin(t*3.648+i)+.21*eat,d*.141,-d*(.263+.117*sin(t*2.1+i)+.223*wave));
    }
  };
}
function apron(b,small){
  // Gathered hem with a checked cotton facing.
  const a=small?blue:scarlet,c=small?teal:rose;
  const profile=(t,v,delta=0)=>{
    const angle=t*TAU;
    const r=delta+.256+.071*v+.029*cos(PI*12*t)*v*v;
    return V(r*sin(angle),.098-.283*v-.018*v*cos(t*12*PI),.016+1.117*r*cos(angle));
  };
  b.sheet(36,8,(u,v)=>{
    const p=Math.floor(u*24.181)%2+Math.floor(v*7.761)%2;
    return [profile(u,v),a.clone().lerp(c,.231+.32*p)];
  },true);
  b.tube(t=>profile(t,1),.018,c,ivory,5,36);
  b.ellipse(V(0,.198,.201),V(.166,.13,.093),vanilla,12,6);
  b.tube(t=>profile(t,.091,.018),.022,a,c,6,24);
  for(const d of [-1,1]){
    b.ellipse(V(d*.079,.156,.279),V(.079,.051,.026),c,10,5);
  }
  b.ellipse(V(0,.153,.31),V(.046,.047,.034),honey,9,6);
}

export function mouse(parent,side,low,mat){
  const small=side===1,kin=rig(small?'Nib':'Tansy',mat);
  const coat=C(small?0x8e7a85:0xb7652e),cream=C(small?0xffedde:0xffe7b9),paw=C(small?0xf68b94:0xf9ac8b);
  const spine=kin.joint('Waist',kin.trunk,0,.397,-.033),head=kin.joint('Head',spine,0,.428,.043);
  const body=kin.shape(spine,p=>1- Math.max(0,Math.min(1,(p.y+.213)/.193)));
  body.ellipse(V(),V(.289,.341,.283),(u,v)=>coat.clone().lerp(cream,.273+.541*v),low?14:24,low?10:16);
  const cloth=kin.shape(spine);apron(cloth,small);
  const poseFace=face(kin,head,small,low,cream,coat,paw,small?rose:blush);
  const base=kin.shape(),arms=[];
  const tail=kin.joint('Tail',kin.trunk,.074*side,.138,-.212),skin=kin.shape(tail);
  skin.tube(t=>V(side*t*.433-.163*side*sin(TAU*t),-.031+.11*cos(1.46*PI*t),-.274*sin(t*PI)),t=>.029-.023*t,coat,paw,7,19);
  for(const d of [-1,1]){
    base.ellipse(V(d*.163,.187,-.067),V(.169,.167,.174),coat,12,7);
    base.ellipse(V(d*.161,.067,.111),V(.134,.069,.187),cream,12,7);
    for(let j=-1;j<=1;j++)base.ellipse(V(d*(.167+.053*j),.063,.257-.016*j*j),V(.041,.05,.055),paw,8,5);
    const elbow=kin.joint('Arm '+d,spine,.216*d,.134,.08);
    const joint=kin.joint('Hand '+d,elbow,0,-.191,.186);
    const sleeve=kin.shape(joint,(_p,_u,v)=>v);
    sleeve.tube(t=>V(d*.051*sin(PI*t),.191*t,-.186*t),t=>.061+.03*t,cream,coat,9,8);
    const fingers=kin.shape(joint);
    fingers.ellipse(V(0,0,.029),V(.081,.071,.061),paw,9,6);
    for(let k=-1;k<=1;k++){
      fingers.ellipse(V(.039*k,-.003,.076-.019*k*k),V(.027,.05,.031),paw,7,5);
    }
    arms.push({d,elbow,joint,axis:joint.position.clone().normalize()});
  }
  const mesh=kin.finish(parent);
  envelope(mesh,.78,1.86);
  mesh.scale.setScalar(small?.876:1);
  function pose(t,{turn,nod,cheer,wave,eat,blink,peek}){
    const pulse=sin(t*12.813),a=t*(small?1.674:1.213)+side;
    spine.rotation.x=.053*sin(a)-.063*wave+.127*eat+.221*peek;
    spine.rotation.z=.027*cos(a*1.166)+.093*wave*side;
    head.rotation.set(.043*sin(1.682*a)+nod+.151*eat+.147*cheer*pulse,
      turn+.093*cos(a),.061*sin(a)-.227*peek*side,'YXZ');
    poseFace(t+side,blink,eat*(.5+.5*sin(t*11)),wave);
    for(const {d,axis,elbow,joint} of arms){
      const aim=V(-d*.072,-.133,.218);
      aim.lerp(V(-d*.08,.017,.228),eat);
      aim.lerp(V(d*(-.133+.071*pulse),.073,.19),cheer);
      if(d===side)aim.lerp(V(d*.183,.157,.087),wave);
      elbow.quaternion.setFromUnitVectors(axis,aim.normalize());
      joint.rotation.z=d*(.173*cheer+.773*wave*sin(11.672*t));
      joint.rotation.x=.451*eat;
    }
    tail.rotation.y=side*(.173*sin(a)+.217*cheer);
  }
  return {mesh,pose,head};
}
