// A working balloon atelier next to Carousel Court. The silk pattern,
// carved silhouette and miniature passenger belong to the player's balloon.
import * as T from 'three';
import {V,C,group,TAU,shadow} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';

const {sin,cos,abs,PI,atan2,max}=Math,{smoothstep:s}=T.MathUtils;
const gold=C(0xf8a42a),ivory=C(0xfff3d5),teal=C(0x036483),ink=C(0x30132e);
const coats=[C(0xec8444),C(0x96603b),C(0xffcb42)];
const dyes=[C(0xed316b),C(0x018f9b),C(0x963cc4)];
const choices=[['Round','Tulip','Heart'],['Rose silk','Lagoon silk','Lilac silk'],['Kitten','Cub','Chick'],
  ['Launch','Change look','Start over']];
const cues=['Choose a balloon shape. Tap a little sample or pick one below.',
  'Which silk should cover the balloon?','Who is taking the trip? Choose a tiny passenger.'];
export const dock=V(2.29,10.2,40.811);

function canopy(shape,low){
  const b=new Bed(),gores=12;
  function face(u,v){
    const q=u*TAU;
    const seam=.951-.049*cos(q*gores);
    let w=(.234+.996*sin(PI*v)**.746)*(1-.927*v**12);
    let y=1.574+2.519*v;
    if(shape===1){
      w=(.207+1.124*sin(PI*v)**.833)*(1-.95*v**9)*(.71+.53*v);
      y+=.563*cos(6*q)*s(v,.41,.829)*sin(PI*v)**.667;
    }
    if(shape===2){
      w=(.207+1.284*sin(PI*v)**.682)*(.614+.811*v)*(1-.914*v**10);
      const x=abs(w*sin(q));
      y+=(.473*x**.69-.631*Math.exp(-19*x*x))*s(v,.453,.897);
      w*=.736+.264*abs(sin(q));
    }
    return V(w*seam*sin(q),y,w*seam*cos(q));
  }
  for(let j=0;j<gores;j++){
    const panel=(u,v)=>face((u+j)/gores,v);
    b.sheet(low?4:7,low?13:22,(u,v)=>{
      const stripe=j%2===0;
      const ornament=(abs(v-.427-.037*sin(u*PI))<.04||v<.113)&&!stripe;
      const c=ornament?gold:ivory.clone().multiplyScalar(.794+.182*sin(PI*u));
      return [panel(u,v),c,stripe?1:0];
    });
    b.tube(t=>panel(0,t),.014,gold,ivory,4,low?12:19);
    for(let i=0;i<3;i++){
      const p=panel(.5,.418+.066*i);
      b.ellipse(p,V(.047,.057,.047),i%2?ivory:gold,6,4);
    }
    const cord=t=>panel(t,.397-.077*sin(PI*t));
    b.tube(cord,.014,gold,ivory,4,10);
    b.ellipse(panel(0,.394),V(.047,.071,.047),gold,7,4);
  }
  b.ellipse(face(0,1),V(.139,.117,.137),gold,9,6);
  b.tube(t=>V(.224*cos(t*TAU),1.567,.224*sin(t*TAU)),.034,ivory,gold,6,15);
  return b.geometry();
}
function tint(){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.563});
  const dye={value:dyes[0].clone()};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.silkDye=dye;
    shader.vertexShader='uniform vec3 silkDye; attribute float growth;\n'+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      vColor.rgb*=mix(vec3(1.),silkDye,growth);
    `);
  };
  return {mat,dye};
}

function friend(id,low,stand,mat){
  const b=new Bed(),coat=coats[id],tip=C(0xff9983);
  const n=low?13:18;
  b.ellipse(V(0,-.246,0),V(.224,.271,.176),coat,n,9);
  b.ellipse(V(),V(.331,.297,.266),(u,v)=>coat.clone().lerp(ivory,.349*(1-v)),n,12);
  if(id===2){
    b.ellipse(V(0,.246,0),V(.073,.137,.036),C(0xff842e),9,6);
    b.ellipse(V(0,-.053,.247),V(.101,.061,.076),C(0xf46c20),10,6);
  }else{
    b.ellipse(V(0,-.093,.202),V(.157,.113,.069),ivory,11,7);
    b.ellipse(V(0,-.06,.261),V(.057,.036,.026),ink,9,6);
  }
  for(const side of [-1,1]){
    if(id===0){
      for(const inset of [false,true])b.sheet(10,7,(u,v)=>{
        const a=TAU*u,r=(inset?.069:.117)*(.012+1-v);
        const p=V(side*(.197+.083*v)+r*cos(a),.137+.277*v,.031+(inset?.046:0)+r*sin(a));
        return [p,inset?tip:coat];
      },true);
      for(const j of [-1,0,1])b.tube(t=>V(side*(.084+.297*t),-.093+.038*j*(1+t),.244-.089*t),.006,ivory,coat,4,3);
    }
    if(id===1){
      b.ellipse(V(side*.254,.211,0),V(.144,.129,.094),coat,10,7);
      b.ellipse(V(side*.254,.226,.05),V(.091,.079,.064),tip,9,6);
    }
    const x=side*.133;
    b.ellipse(V(x,.034,.233),V(.064,.081,.051),ink,10,7);
    b.ellipse(V(x-.023,.061,.284),V(.021,.027,.019),ivory,7,4);
    b.ellipse(V(side*.194,-.067,.21),V(.044,.027,.017),tip,7,5);
    b.ellipse(V(.206*side,-.224,.106),V(.091,.083,.129),ivory,9,6);
  }
  return b.build(stand,choices[2][id],mat);
}
function basket(root,mat){
  const b=new Bed();
  const rim=(a,w,y)=>V(w*sin(a),y,w*cos(a));
  b.sheet(36,9,(u,v)=>{
    const a=TAU*u,w=.374+.143*v+.009*sin(23*a+v*7);
    return [rim(a,w,.031+.534*v),teal.clone().lerp(gold,.194+.111*cos(13*a))];
  },true);
  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    b.tube(t=>rim(a,.369+.143*t,.04+.531*t),.021,gold,ivory,5,4);
    b.ellipse(rim(a,.497,.327),V(.041,.043,.041),gold,6,4);
    if(j%3===0){
      const q=a+.719;
      b.tube(t=>rim(q,.497-.301*t,.561+1.011*t),.019,gold,ivory,5,5);
      b.ellipse(rim(q,.496,.591),V(.081,.087,.081),gold,9,5);
    }
  }
  for(const [r,y] of [[.376,.043],[.508,.536],[.514,.581]]){
    b.tube(t=>rim(t*TAU,r,y),.036,gold,ivory,6,19);
  }
  b.ellipse(V(0,.061,0),V(.396,.107,.396),teal,12,7);
  b.build(root,'Woven nacelle',mat);
}
function table(root,mat){
  const b=new Bed();
  b.ellipse(V(0,.044,0),V(.861,.13,.823),teal,17,8);
  b.tube(t=>V(.73*cos(TAU*t),.116,.73*sin(TAU*t)),.033,gold,ivory,6,21);
  for(let i=-1;i<=1;i++){
    const x=.879*i;
    b.tube(t=>V(x,.324*t,.987),t=>.099+.166*cos(t*PI)**2,teal,gold,9,8);
    b.ellipse(V(x,.34,.987),V(.366,.053,.367),gold,11,7);
  }
  b.build(root,'Atelier stands',mat);
  shadow(root,0,.031,.531,3.56,3.181,.49);
}
export function atelier(parent,{low}){
  const workshop=group(parent,...dock.toArray());
  workshop.rotation.y=atan2(-1-dock.x,35.5-dock.z);
  workshop.name='Balloon atelier';
  const balloon=group(workshop);balloon.name='Cloud carriage';
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.451,metalness:.114});
  const covers=[0,1,2].map(i=>canopy(i,low));
  const {mat:fabric,dye}=tint();
  const envelope=new T.Mesh(covers[0],fabric);
  envelope.name='Custom silk';balloon.add(envelope);
  table(workshop,mat);basket(balloon,mat);
  const guests=[0,1,2].map(i=>friend(i,low,balloon,mat));
  const models=[0,1,2].map(i=>{
    const stand=group(workshop,.879*(i-1),.416,.987);
    const kit=tint();
    const samples=covers.map(geometry=>{
      const m=new T.Mesh(geometry,kit.mat);m.name='Silk sample '+i;
      stand.add(m);m.scale.setScalar(.238);m.position.y=-.343;return m;
    });
    const pet=guests[i].clone();pet.name='Passenger '+i;
    stand.add(pet);pet.scale.setScalar(.764);pet.position.y=.251;
    return {stand,samples,pet,center:V(),dye:kit.dye};
  });
  const at=V(),child=V();
  let stage=0,shape=0,silk=0,guest=0,sent=-100,change=-100,touched=-100;
  let hint=cues[0];
  function tick(t,eye){
    workshop.visible=eye.distanceToSquared(dock)<(low?27:35)**2;
    if(!workshop.visible)return;
    const age=t-sent,travel=s(age,0,5.78)*(1-s(age,6.671,12.451));
    const rise=s(age,0,4.983)*(1-s(age,7.437,12.451));
    balloon.position.set(.073*sin(t*1.37)+4.231*travel,.963+.083*sin(1.837*t)+2.556*rise,
      -.142+.791*travel);
    balloon.rotation.set(.037*sin(1.79*t),.171*cos(1.137*t)-.589*travel,.043*sin(1.47*t)+.137*rise*sin(age*1.39));
    balloon.scale.setScalar(.873-.074*travel+.043*sin(PI*s(t-change,0,.667)));
    balloon.localToWorld(at.set(0,2.761,0));
    envelope.geometry=covers[shape];dye.value.copy(dyes[silk]);
    for(const [i,pet] of guests.entries()){
      pet.visible=i===guest;
      pet.position.set(0,.769+.011*sin(t*2.371)+.127*rise,.263);
      pet.rotation.set(-.087,.217*sin(t*1.44),.123*cos(t*1.71)+.351*sin(t*6.11)*(1-s(t-touched,1,2.56)));
      if(i===guest)pet.getWorldPosition(child);
    }
    for(const [i,q] of models.entries()){
      q.pet.visible=stage===2;
      for(const [j,m] of q.samples.entries()){
        m.visible=!q.pet.visible&&j===(stage===1?shape:i);
        m.rotation.y=.207*sin(t*1.36+i);
      }
      q.pet.rotation.z=.143*cos(t*1.711+i);
      q.dye.value.copy(dyes[i]);
      q.stand.localToWorld(q.center.set(0,.263,0));
    }
  }
  function reply(text,hz=523,notes=[1,1.25,1.5]){
    return {text,at:child.clone(),hz,notes};
  }
  function choose(i,t){
    if(i<0||i>2)return;
    if(t-sent<12.43)return {text:'Wave to the little passenger. Your balloon is coming back!'};
    if(stage===3){
      if(i===0){
        sent=t;hint='Up and away! '+choices[2][guest]+' has a view of the carousel.';
        return reply(hint,440,[1,1.25,1.5,2,2.5,3]);
      }
      stage=0;
      if(i===2)shape=silk=guest=0;
    }else{
      if(stage===0)shape=i;
      if(stage===1)silk=i;
      if(stage===2)guest=i;
      change=t;stage++;
    }
    hint=stage===3?choices[0][shape]+' balloon, '+choices[1][silk].toLowerCase()+', '+choices[2][guest].toLowerCase()+' aboard! Ready to fly?':cues[stage];
    return reply(hint,[392,493.88,587.33][i]);
  }
  function touch({ray},t){
    if(!workshop.visible)return;
    const i=picked(ray,models.map(m=>[m.center,.369]));
    if(i!==-1){
      if(stage===3&&t-sent>=12.43)stage=0;
      return choose(i,t);
    }
    if(picked(ray,[[child,.433]])===0){
      touched=t;
      return reply(choices[2][guest]+' tips a little head your way!',659,[1,1.5,1.25]);
    }
    if(picked(ray,[[at,1.174]])===0){
      if(stage===3)return choose(0,t);
      return reply(hint);
    }
  }
  return {tick,touch,gamePlay:{title:'Balloon maker',get choices(){return choices[stage]},get prompt(){return hint},choose}};
}
