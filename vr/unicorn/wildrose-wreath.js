import * as T from 'three';
import {V,C,group,shadow,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';
import {fawn} from './wildrose-fawn.js?v=forest45';

const {sin,cos,PI,max,min,abs,atan2,sqrt}=Math;
const {lerp,smoothstep:s}=T.MathUtils;
const cream=C(0xfffad4),gold=C(0xffbb27),pollen=C(0xd4740b),pine=C(0x1d6a38),leaf=C(0x98d04d);
const plants=[
  ['Wild rose',C(0xb40840),C(0xff7e9b)],
  ['Daisy',C(0xffdb5a),C(0xfffff3)],
  ['Cornflower',C(0x2921b4),C(0x789fff)]
];
const menu=[plants.map(q=>q[0]),['Happy leap','Butterfly','New crown']];
const first='Choose five flowers. Dapple will help you gather them for her crown.';
export const rosePoint=V(35.361,5.31,-30.236);
const yaw=atan2(37-rosePoint.x,-25-rosePoint.z);
const samples=[V(-.556,.543,2.118),V(0,.562,2.329),V(.556,.543,2.118)];
export const baskets=samples.map(q=>q.clone().applyAxisAngle(V(0,1,0),yaw).add(rosePoint));
function blossom(i,low){
  const b=new Bed(),[,mid,edge]=plants[i];
  const n=i===0?6:i===1?13:9,r=i===0?.181:.168;
  for(let row=0;row<(i===0?3:2);row++){
    for(let j=0;j<n;j++){
      const a=TAU*(j+.5*row)/n;
      const length=r*(1-.191*row+.034*sin(j*7.131));
      const w=[.691,.196,.337][i]*length;
      b.sheet(low?4:6,low?4:6,(u,v)=>{
        const cross=2*u-1;
        const width=w*cross*(.107+.91*sin(PI*(i===2?.667:1)*v)**.633);
        const k=(i===2?.031*length*cos(u*TAU*3):i===0?-.114*length*cos(u*TAU):0)*v*v;
        const d=.019+length*v+k;
        const h=length*(.41*v-(.18-.149*row)*v*v)+.26*abs(width)+.016*row+.009*sin(j*3.17);
        const p=V(d*sin(a)+width*cos(a),d*cos(a)-width*sin(a),h);
        const color=mid.clone().lerp(edge,s(v,.041,.952)).multiplyScalar(.943+.211*cos(PI*cross));
        return [p,color];
      });
    }
  }
  b.ellipse(V(0,0,.054),V(.061,.061,.048),pollen,10,6);
  for(let j=0;j<(low?13:23);j++){
    const a=j*2.39,k=.053*sqrt(j/(low?13:23));
    b.ellipse(V(k*cos(a),k*sin(a),.097-.021*(k/.056)**2),V(.013,.013,.013),j%3?gold:cream,5,3);
  }
  for(let j=0;j<5;j++){
    const a=TAU*j/5;
    b.sheet(4,6,(u,v)=>{
      const w=.051*(2*u-1)*sin(PI*v),d=.243*v;
      return [V(d*cos(a)-w*sin(a),d*sin(a)+w*cos(a),-.03*v+.5*abs(w)),pine.clone().lerp(leaf,v)];
    });
  }
  return b.geometry();
}
function woven(b,p,i){
  const willow=C(0x9c4d24),honey=C(0xeab16c);
  const foot=p.clone().setY(0);
  const ring=(a,v,extra=0)=>{
    const r=.171+.117*v+.014*sin(PI*v)+extra;
    return foot.clone().add(V(r*cos(a),.012+.238*v,r*sin(a)));
  };
  b.sheet(29,9,(u,v)=>[ring(TAU*u,v),willow.clone().lerp(honey,.19+.579*v)],true);
  for(let j=0;j<5;j++){
    b.tube(t=>ring(TAU*t,j/4,.008+.009*sin(12*TAU*t+PI*j)),.019,willow,honey,5,35);
  }
  for(let j=0;j<12;j++){
    b.tube(t=>ring(j*TAU/12,t,.012),.014,honey,willow,4,5);
  }
  const start=foot.clone().add(V(0,.179,0));
  b.ellipse(start,V(.276,.131,.242),pine,11,6);
  for(let j=0;j<11;j++){
    const a=j*2.39+i,r=.247+.064*sin(a*6.321);
    b.leaf(start,a,r,.167+.103*cos(j*11.6),.052,pine,leaf);
  }
  const bend=t=>start.clone().lerp(p,t).add(V(.02*sin(PI*t),0,-.033*sin(PI*t)));
  b.tube(bend,.017,pine,leaf,6,9);
  for(let j=0;j<4;j++){
    const a=j*2.41+i;
    const q=bend(.23),bud=q.clone().add(V(.197*cos(a),.096,.198*sin(a)));
    b.tube(t=>q.clone().lerp(bud,t),.011,pine,leaf,4,3);
    b.ellipse(bud,V(.041,.053,.042),plants[i][2],7,5);
  }
}

function butterfly(stage,mat){
  const parent=group(stage);
  parent.name='Dapple’s butterfly';
  const wings=[];
  for(const d of [-1,1]){
    const b=new Bed();
    for(const k of [-1,1]){
      const shape=(u,v)=>{
        const a=TAU*u;
        const h=k===1?.114:.09;
        const r=.083+v*h*cos(a)+.026*k*sin(a);
        return V(d*r,(k===1?.019:0)+.066*v*v,.066*k+.104*v*sin(a));
      };
      b.sheet(21,7,(u,v)=>{
        const p=shape(u,v);
        const c=C(0x473276).lerp(C(k===1?0x22e6f2:0xfb78ac),.811+.181*cos(u*TAU*7));
        return [p,c.lerp(C(0x14132a),s(v,.791,.96))];
      },true);
      for(let j=0;j<5;j++){
        const p=shape((j+.401)/5,.83);p.y+=.007;
        b.ellipse(p,V(.008,.006,.009),cream,5,4);
      }
    }
    if(d===1){
      b.ellipse(V(),V(.016,.023,.119),C(0x191322),7,6);
    }
    wings.push(b.build(parent,'Silk wing '+d,mat));
  }
  return (t,age,nose)=>{
    parent.visible=age>=0&&age<8.247;
    if(!parent.visible)return;
    const perch=s(age,0,3.712)*(1-s(age,5.961,8.137));
    const p=V(1.085*cos(age*2.348),1.824+.427*sin(age*4.528),2.211+.409*sin(age*1.466));
    parent.position.copy(p).lerp(stage.worldToLocal(nose.clone()).add(V(0,.142,.116)),perch);
    parent.rotation.y=.71*sin(2.88*age);
    parent.rotation.x=.241+.268*perch;
    parent.scale.setScalar(.72*s(age,0,.616)*(1-s(age,7.44,8.13)));
    const beats=age*22.724-16.893*max(0,min(age,5.961)-3.712);
    for(const [j,w] of wings.entries())w.rotation.z=(j?1:-1)*(.713+.544*cos(beats));
  };
}
export function wreath(parent,{low},state,perform){
  const stage=group(parent,...rosePoint.toArray());
  stage.name='Fawn’s flower garden';stage.rotation.y=yaw;
  const animal=fawn(stage,low);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.648});
  const shade=shadow(stage,0,.023,0,1.787,2.46,.533);
  const garden=new Bed(),stems=samples.map((p,i)=>{
    woven(garden,p,i);
    const flower=new T.Mesh(blossom(i,low),mat);
    flower.name=plants[i][0]+' basket';flower.position.copy(p);stage.add(flower);
    shadow(stage,p.x,.021,p.z,.914,.714,.531);
    return {p,flower,at:V()};
  });
  garden.build(stage,'Willow baskets',mat);
  const garland=group(animal.head,0,.262,.069);
  garland.name='Dapple’s crown';garland.rotation.x=.157;
  const braid=new Bed();
  for(const d of [-1,1]){
    braid.tube(t=>V(.226*cos(TAU*t),d*.015*sin(7*TAU*t),.149*sin(TAU*t)),.016,pine,leaf,7,48);
  }
  braid.build(garland,'Vine circlet',mat);
  const picks=[];
  for(let j=0;j<5;j++){
    const a=(j-2)*.713;
    const petals=group(stage);petals.name='Picked flower '+j;
    const ring=group(garland,.23*sin(a),.008+.013*cos(j*3.44),.161*cos(a));ring.rotation.y=a*.869;
    const set=stems.map(({flower},i)=>{
      const m=new T.Mesh(flower.geometry,mat);m.name=plants[i][0]+' '+j;petals.add(m);return m;
    });
    picks.push({petals,set,ring,kind:-1,time:0});
  }
  const moth=butterfly(stage,mat);
  const start=V(),end=V(),q=new T.Quaternion(),inv=new T.Quaternion(),rest=new T.Quaternion();
  let count=0,called=-100,pet=-100,leap=-100,visitor=-100,next=-100,hint=first;
  function tick(t,eye){
    stage.visible=eye.distanceToSquared(rosePoint)<(low?22:29)**2;
    if(!stage.visible)return;
    const travel=called<0?0:s(t-called,0,2.739);
    const smile=s(t-pet,0,.429)*(1-s(t-pet,1.331,2.082));
    const takeoff=t-leap;
    const hop=sin(PI*s(takeoff,.437,1.14))**.82;
    const crouch=.146*s(takeoff,0,.383)*(1-s(takeoff,.36,.516))+
      .127*s(takeoff,1.041,1.19)*(1-s(takeoff,1.212,1.634));
    let nod=0,side=0,sniff=0,pleased=smile;
    for(const q of picks){
      if(q.kind<0)continue;
      const u=t-q.time,amount=s(u,0,.721)*(1-s(u,.974,1.691));
      nod+=amount;side+=(q.kind-1)*amount;
      sniff=max(sniff,s(u,.621,.836)*(1-s(u,1.166,1.791)));
      pleased=max(pleased,s(u,1.046,1.412)*(1-s(u,1.877,2.318)));
    }
    const wait=t-visitor,hover=s(wait,1.682,3.648)*(1-s(wait,6.077,7.226));
    animal.animate(t,{travel,nod,side,pleased,pet:smile,hop,crouch,sniff,hover});
    moth(t,wait,animal.muzzle);
    shade.position.x=animal.mesh.position.x;shade.position.z=animal.mesh.position.z;shade.rotation.z=animal.mesh.rotation.y;shade.material.opacity=.557-.296*hop;
    for(const [i,flower] of stems.entries()){
      flower.flower.rotation.x=-.517+.039*sin(t*1.972+i);
      flower.flower.rotation.z=.092*sin(t*1.632+i);
      const event=picks.find(p=>p.kind===i&&t-p.time>.826&&t-p.time<1.631);
      flower.flower.scale.setScalar(event?s(t-event.time,1.19,1.631):1);
      flower.flower.getWorldPosition(flower.at);
    }
    garland.visible=count>0&&t>picks[0].time+.793;
    stage.getWorldQuaternion(inv).invert();
    for(const {petals,set,ring,kind,time} of picks){
      const age=t-time;
      petals.visible=kind>=0&&age>=.826;
      if(!petals.visible)continue;
      for(const [i,m] of set.entries())m.visible=i===kind;
      const take=s(age,.826,1.072),weave=s(age,1.197,1.917);
      start.copy(stems[kind].p).lerp(stage.worldToLocal(end.copy(animal.muzzle)),take);
      ring.getWorldPosition(end);
      petals.position.copy(start).lerp(stage.worldToLocal(end),weave);
      petals.position.z+=.106*take*(1-weave)+.196*sin(PI*weave);
      petals.position.y+=.354*sin(PI*weave);
      ring.getWorldQuaternion(q).premultiply(inv);
      petals.quaternion.copy(rest).slerp(q,weave);
      petals.scale.setScalar(lerp(1,.427,weave));
    }
  }
  const respond=(hz,text=hint)=>({at:animal.muzzle.clone(),hz,notes:[1,1.251,1.498],text});
  function choose(i,t){
    if(!Number.isInteger(i)||i<0||i>2)return;
    if(count<5){
      if(called<0)called=t;
      const p=picks[count++];
      p.time=max(t,next,called+2.492);p.kind=i;next=p.time+1.861;
      hint=count===5?'A crown for Dapple! Watch her finish the last bloom.':
        plants[i][0]+'! '+count+' of 5. Pick the next flower.';
      return respond([523,659,784][i]);
    }
    if(t<next-.17)return {text:'Dapple is still weaving. Watch her nose each bloom into place.'};
    if(t-leap<1.79||t-visitor<7.87)return {text:'Watch her ears! Tap Dapple to give her a pat.'};
    if(i===0){
      leap=t;perform('arbor',t);
      hint='Dapple is leaping in the falling petals!';
    }else if(i===1){
      visitor=t;hint='Can a butterfly balance on her nose?';
    }else{
      count=0;for(const q of picks)q.kind=-1;
      next=-100;hint=first;
    }
    return respond([440,582,392][i]);
  }
  function touch({ray},t){
    if(!stage.visible)return;
    const i=picked(ray,stems.map(q=>[q.at,.269]));
    if(i>=0){
      if(count<5)return choose(i,t);
      if(t>next&&t-leap>1.79&&t-visitor>7.87){choose(2,t);return choose(i,t)}
      return {text:hint};
    }
    const cheek=animal.head.getWorldPosition(V());
    if(picked(ray,[[cheek,.379],[animal.muzzle,.209],[animal.mesh.localToWorld(V(0,.969,0)),.553]])>=0){
      if(called<0)called=t;
      pet=t;return respond(521,'A soft pat for Dapple. Her little tail is wagging!');
    }
  }
  return {tick,touch,gamePlay:{title:'Meet Dapple',get prompt(){return hint},get choices(){return menu[count===5?1:0]},choose}};
}
