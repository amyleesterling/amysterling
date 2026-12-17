// Two small encounters off the main games. The bronze guardian cubs wake
// for tea, and the little cranes try to keep up with their parents.
import * as T from 'three';
import {V,C,PI,TAU,sin,cos,s,max,height} from './court-plan.js?v=rooted57';
import {rig,picked,velvet} from './little-friends.js?v=honey43';
import {shadow} from '../cretaceous/field.js';

const silk=C(0xfff4cd),honey=C(0xf49739),cream=C(0xffdf87),ochre=C(0xb76a2a);
const white=C(0xffffff),ink=C(0x2a1124),jet=C(0x11142a),wax=C(0x7a2949),blush=C(0xff8f75);
const red=C(0xdb182e),gilt=C(0xffc351),gold=C(0xb45e20),teal=C(0x17887c);
const indigo=C(0x192357),wine=C(0x881635),jade=C(0x009e8f),ivory=C(0xffeac9);
const wave=(age,a,b,c,d)=>s(age,a,b)*(1-s(age,c,d));
export const seats=[
  [49.961,25.136,.597],[45.136,29.961,.597],
  [-51.261,55.839,.341],[-52.191,55.773,.351]
];
function shade(hue,light){return (u,v)=>hue.clone().lerp(light,s(v,0,1))}
function chick(parent,i,low,material){
  const kin=rig(i?'Biscuit':'Pollen',material);
  const {trunk,joint,shape}=kin,feet=shape();
  const frame=joint('Fluff',trunk,0,.453,0);
  const torso=shape(frame);
  torso.ellipse(V(0,.019,-.031),V(.204,.194,.273),shade(cream,i?ochre:honey),16,11);
  const wings=[],eyes=[];
  const head=joint('Little bow',frame,0,.114,.123);
  const face=shape(head);
  face.ellipse(V(.003,.077,.014),V(.104,.191,.101),cream,12,7);
  face.ellipse(V(0,.223,.056),V(.219,.224,.201),shade(silk,i?ochre:honey),low?15:23,low?11:17);
  for(let j=0;j<19;j++){
    const a=j*TAU/19;
    const x=.153*cos(a),y=.223+.153*sin(a);
    const d=.087+.026*sin(4.091*j);
    face.tube(t=>V(x*(1+.49*t),y+(y-.161)*.451*t-.017*t*t,.074-d*t*t),
      t=>.047-.046*t,cream,j%2?silk:honey,5,4);
  }
  for(let j=-2;j<=2;j++){
    const y=.159-.013*j*j;
    torso.tube(t=>V(.041*j*(1+t*.36),y-.117*t,.137+.101*t-.066*t*t),
      t=>.036-.033*t,cream,silk,6,4);
  }
  const jaw=joint('Peep',head,0,.176,.201);
  const bill=shape(jaw);
  for(const d of [-1,1]){
    const foot=V(d*.087,.017,d*.046),hock=V(d*.087,.223,.049*d-.057);
    feet.tube(t=>foot.clone().lerp(hock,t),.022,ochre,wax,6,3);
    feet.tube(t=>hock.clone().lerp(V(d*.087,.391,0),t),t=>.021+.031*t,wax,honey,6,3);
    for(let j=-1;j<=1;j++){
      feet.tube(t=>foot.clone().add(V(.056*j*t,.009*sin(PI*t),.114*t-.023*j*j*t)),
        t=>.016-.013*t,honey,ochre,5,3);
    }
    const wing=joint('Little wing '+d,frame,.136*d,.083,0),b=shape(wing);
    b.ellipse(V(.041*d,-.038,-.091),V(.063,.114,.194),shade(honey,cream),11,7);
    for(let j=0;j<5;j++){
      const p=V(.046*d,-.051+.026*j,-.084);
      b.tube(t=>p.clone().add(V(.074*d*sin(PI*t),-.066*t-.019*j*t,-.178*t-.022*j*t)),
        t=>.009+.041*sin(PI*t),honey,j===4?ochre:cream,5,4);
    }
    wings.push(wing);
    const eye=joint('Pip '+d,head,d*.101,.239,.209);
    eye.rotation.y=d*.543;const iris=shape(eye);
    iris.ellipse(V(),V(.052,.064,.044),shade(honey,ink),16,11);
    iris.ellipse(V(0,.001,.012),V(.043,.053,.042),jet,16,12);
    iris.ellipse(V(-.013,.023,.052),V(.011,.013,.008),white,8,6);
    iris.ellipse(V(.013,-.019,.052),V(.006,.006,.004),cream,7,5);
    iris.tube(t=>V((t-.5)*.106,.023+.039*sin(PI*t),.016+.017*sin(PI*t)),
      t=>.004+.004*sin(PI*t),ink,wax,5,11);
    eyes.push(eye);
    face.ellipse(V(.131*d,.183,.201),V(.037,.019,.017),blush,10,6);
  }
  for(let j=-2;j<=2;j++){
    face.tube(t=>V(.034*j+.027*t,.39+.093*t-.013*j*j,-.043-.057*t),
      t=>.037-.034*t,cream,honey,6,5);
  }
  for(const d of [-1,1]){
    const b=d===1?face:bill;
    const base=d===1?V(0,.204,.216):V();
    b.tube(t=>base.clone().add(V(0,d*.007-.014*t*t,.181*t)),
      t=>(d===1?.041:.029)*(1-.911*t),honey,d===1?ink:gold,11,9);
  }
  for(const d of [-1,1]){
    face.ellipse(V(d*.021,.231,.252),V(.008,.006,.018),ink,8,5);
    face.tube(t=>V(.059*d*(1+t),.283+.019*sin(PI*t),.251-.046*t),.011,honey,cream,6,7);
  }
  const body=kin.finish(parent),[x,z]=seats[i+2];
  body.boundingSphere=new T.Sphere(V(0,.503,0),.811);body.frustumCulled=true;
  body.scale.setScalar(i?.837:1.081);body.position.set(x,height(x,z),z);
  body.rotation.y=Math.atan2(-50-x,48-z)+(i?-.321:.254);
  const base=body.position.y;
  const dark=shadow(parent,x,base+.021,z,.634,.577,.473),at=V();
  let start=-101;
  function tick(t,call){
    const a=t+1.773*i;
    const play=max(call,wave(t-start,0,.391,2.36,3.71));
    const jump=play*s(sin(4.628*a),.311,1);
    const flap=play*(.5+.5*sin(17.313*a));
    const bow=(.5+.5*sin(1.711*a))*(.11+.71*play)*(1-jump);
    body.position.y=base+.143*jump;
    dark.material.opacity=.471-.314*jump;
    frame.position.y=.453+.014*sin(3.41*a)-.051*bow;
    frame.rotation.x=.214*bow-.111*jump;
    head.rotation.set(.631*bow+.11*cos(2.73*a),.261*sin(1.29*a),.16*sin(2.114*a));
    jaw.rotation.x=.263*flap+.044;
    for(let j=0;j<2;j++){
      eyes[j].scale.y=1-.971*s(cos(2.61*a),.974,.994);
      wings[j].rotation.z=(2*j-1)*(.074+1.031*flap);
      wings[j].rotation.y=(1-2*j)*.761*flap;
    }
    head.localToWorld(at.set(0,.204,.071));
  }
  return {tick,at,wake(t){start=t}};
}

function lion(parent,i,low,material){
  const hue=i?jade:red,edge=i?indigo:wine;
  const kin=rig(i?'Rain lion':'Sun lion',material);
  const {trunk,joint,shape}=kin;
  const b=shape();
  // Stone base with the same foot height as the pavilion.
  const bands=[[.537,-.213,wine],[.541,.041,wine],[.547,.071,gilt],[.492,.117,red],
    [.421,.541,edge],[.534,.611,gilt],[.546,.681,wine],[.496,.697,gilt],[.01,.699,gilt]];
  b.sheet(10,bands.length-1,(u,v)=>{
    const [r,y,color]=bands[Math.round(v*(bands.length-1))];
    return [V(r*cos(TAU*u),y,r*sin(TAU*u)),color];
  },true);
  for(let j=0;j<10;j++){
    const a=TAU*j/10;
    b.ellipse(V(.463*cos(a),.311,.463*sin(a)),V(.059,.117,.06),gilt,7,5);
  }
  const forward=V(0,1.056,-.117);
  b.ellipse(forward,V(.337,.371,.361),shade(edge,hue),14,11);
  for(let j=0;j<3;j++)b.ellipse(V(0,1.136+.087*j,-.431),V(.126,.177,.144),hue,8,6);
  const paws=[];
  for(const d of [-1,1]){
    b.ellipse(V(d*.27,.904,-.177),V(.151,.221,.206),hue,11,7);
    const arm=joint('Guardian foot '+d,trunk,d*.163,1.163,.107),p=shape(arm);
    p.ellipse(V(0,-.201,.079),V(.121,.221,.127),shade(hue,edge),11,7);
    for(let j=-1;j<=1;j++){
      p.ellipse(V(j*.067,-.373,.191),V(.059,.081,.107),gilt,8,6);
    }
    paws.push(arm);
  }
  const pivot=joint('Nod',trunk,0,1.257,.081),face=shape(pivot),eyes=[];
  face.ellipse(V(0,.263,0),V(.438,.449,.359),shade(hue,edge),low?16:23,14);
  for(let j=0;j<17;j++){
    const a=j*TAU/17,p=V(.431*cos(a),.263+.447*sin(a),-.041);
    const r=.088+.054*sin(j*1.67)**2;
    face.ellipse(p,V(r,r,.141),shade(edge,hue),8,6);
    face.tube(t=>p.clone().add(V(r*.761*t*cos(t*8),r*.761*t*sin(t*8),.146-.036*t*t)),
      .017,gold,gilt,4,10);
  }
  for(const d of [-1,1]){
    face.ellipse(V(.356*d,.583,-.011),V(.143,.149,.089),gilt,10,8);
    face.ellipse(V(.351*d,.581,.063),V(.103,.113,.058),hue,9,6);
    const axis=joint('Lion eye '+d,pivot,d*.191,.336,.327),iris=shape(axis);
    iris.ellipse(V(),V(.166,.169,.071),gilt,low?12:17,9);
    iris.ellipse(V(0,.001,.029),V(.143,.139,.071),ivory,12,8);
    iris.ellipse(V(-.011*d,0,.063),V(.106,.112,.096),jet,14,10);
    iris.ellipse(V(-.03,.037,.151),V(.034,.034,.021),white,8,6);
    iris.ellipse(V(.011,-.036,.154),V(.017,.013,.014),cream,6,4);
    eyes.push(axis);
    face.tube(t=>V(d*(.016+.367*t),.487+.101*sin(PI*t),.361-.124*t*t),
      t=>.043+.021*sin(PI*t),hue,gilt,8,7);
    face.ellipse(V(.124*d,.117,.311),V(.136,.093,.114),ivory,11,7);
    for(let j=0;j<3;j++){
      face.tube(t=>V(d*(.173+.16*t),.103+.043*j+.061*t*t,.384-.053*t),
        t=>.017-.013*t,cream,gilt,5,5);
    }
  }
  face.ellipse(V(0,.179,.391),V(.104,.071,.083),edge,13,7);
  face.ellipse(V(0,.641,.191),V(.133,.177,.124),gilt,12,8);
  face.ellipse(V(0,.634,.24),V(.097,.11,.103),i?red:jade,12,8);
  face.tube(t=>V(.416*(t-.5),.079-.044*sin(t*PI),.356+.061*sin(t*PI)),.017,ink,edge,6,12);
  const bell=joint('Tea bell',pivot,0,.047,.297),chime=shape(bell);
  for(let j=-2;j<=2;j++){
    chime.tube(t=>V(.061*j*(1+t*.347),-.119*t+.041*t*t,.049*t+.037*sin(PI*t)),
      t=>.033-.013*t,cream,silk,7,7);
  }
  chime.tube(t=>V(0,-.194*t,.06),.023,red,gold,6,5);
  chime.ellipse(V(0,-.213,.061),V(.106,.107,.103),gold,12,8);
  chime.tube(t=>V(.111*cos(TAU*t),-.231,.061+.106*sin(TAU*t)),.021,gold,gilt,5,16);
  chime.ellipse(V(0,-.273,.143),V(.027,.017,.014),ink,8,5);
  chime.ellipse(V(-.024,-.183,.161),V(.026,.011,.01),cream,8,5);
  const body=kin.finish(parent),[x,z]=seats[i];
  body.position.set(x,height(x,z),z);
  body.boundingSphere=new T.Sphere(V(0,.943,0),1.507);body.frustumCulled=true;
  body.rotation.y=-.75*PI+(i?-.271:.271);
  const at=V();
  let start=-101;
  function tick(t,call){
    const a=t+i*.517,hello=max(call,wave(t-start,0,.614,3.961,5.31));
    const smile=(.5+.5*sin(4.71*a))*hello;
    pivot.rotation.set(.276*smile+.041*sin(2.031*a),.179*hello*sin(1.941*a),.176*hello*cos(3.211*a));
    bell.rotation.x=.51*smile;bell.rotation.z=.263*hello*sin(7.431*a);
    for(let j=0;j<2;j++){
      eyes[j].scale.y=1-.914*s(cos(2.014*a),.963,.992);
      paws[j].rotation.x=j===i?-1.098*smile:0;
    }
    pivot.localToWorld(at.set(0,.271,.076));
  }
  return {tick,at,wake(t){start=t}};
}
export function company(root,{low},state){
  const make=(fn,name,finish)=>{
    const group=new T.Group();
    group.name=name;root.add(group);
    const mat=finish>.6?velvet():new T.MeshStandardMaterial({vertexColors:true,roughness:finish,
      side:T.DoubleSide,metalness:finish<.6?.211:0});
    return {group,actors:[fn(group,0,low,mat),fn(group,1,low,mat)]};
  };
  const island=make(chick,'Learning the crane dance',.844);
  const house=make(lion,'Two small guardians',.431);
  const pairs=[island,house],views=[V(-51,1,56),V(47,3,27)];
  function tick(t,eye){
    for(const [i,{group,actors}] of pairs.entries()){
      group.visible=eye.distanceToSquared(views[i])<(low?18:29)**2;
      if(!group.visible)continue;
      for(const friend of actors)friend.tick(t,state.pulses[i+4].value);
    }
  }
  function touch({ray},t){
    for(const [i,{group,actors}] of pairs.entries()){
      if(!group.visible)continue;
      const j=picked(ray,actors.map(q=>[q.at,i?.534:.317]));
      if(j<0)continue;
      const who=actors[j];who.wake(t);
      const text=i?'The little guardian rings a bell for tea.':'A baby crane tries a tiny bow.';
      return {text,at:who.at.clone(),hz:i?493.88:783.99,notes:i?[1,1.5,1.25]:[1,1.25,1.5,1.25]};
    }
  }
  return {tick,touch};
}
