// Match a seal's wish to a snack on the little ice saucers. The moving
// end of each throw is the mouth on that seal's actual animated head.
import * as T from 'three';
import {V,C,group,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';

const {sin,cos,PI,max,min}=Math,{smoothstep:s}=T.MathUtils;
const gold=C(0xffb047),cream=C(0xffefd6),pearl=C(0xfffefa),ink=C(0x101537),pink=C(0xff5163);
const names=['Mum','Pebble','Pearl'],menu=['Herring','Prawn','Mussel'];
const lagoon=C(0x007582),azure=C(0x479ade);
function herring(){
  const b=new Bed(),steel=C(0x2365a8);
  b.sheet(14,20,(u,v)=>{
    const a=TAU*u,r=.011+.147*sin(v*PI)**.741*(1.319-.637*v);
    const p=V(v*.672-.401,r*cos(a)+.033*sin(PI*v),r*.611*sin(a));
    return [p,cream.clone().lerp(steel,s(cos(a),-.421,.697))];
  },true);
  for(const sign of [-1,1]){
    b.ellipse(V(-.282,.066,.064*sign),V(.042,.04,.022),gold,9,6);
    b.ellipse(V(-.285,.066,.083*sign),V(.026,.026,.012),ink,9,6);
    b.tube(t=>V(.261+.169*t,sign*.176*t,.003),t=>.016+.043*sin(PI*t)**.86,steel,azure,7,6);
    for(let i=0;i<6;i++){
      b.tube(t=>V(-.121+.047*i+.014*sin(t*PI),.027+.053*t,.092*sign*(1-i*.063)),.007,ice,pearl,4,4);
    }
  }
  return b;
}
const ice=C(0xb8f3ff);
function prawn(){
  const b=new Bed(),shrimp=C(0xff6441);
  for(let i=0;i<9;i++){
    const a=.536-i*.487,r=.154-i*.0097;
    const p=V(.236*cos(a),.207*sin(a),0);
    b.ellipse(p,V(r,r,r*.781),i%2?shrimp:C(0xff9974),10,7);
    if(i>5||i<1)continue;
    for(const k of [-1,1])b.tube(t=>V(-.026*t,-.137*t*t,k*(.056+.079*t)).add(p),t=>.014-.01*t,shrimp,pink,4,5);
  }
  for(const k of [-1,1]){
    b.ellipse(V(-.261,.137,.031*k),V(.083,.113,.041),shrimp,9,6);
    b.ellipse(V(.278,.141,k*.106),V(.044,.038,.036),ink,9,5);
    b.tube(t=>V(.301+.129*sin(PI*t),.132+.157*t,.068*k),.007,shrimp,cream,4,10);
  }
  return b;
}
function mussel(){
  const b=new Bed();
  for(const side of [-1,1])b.sheet(29,9,(u,v)=>{
    const a=TAU*u,flute=.051*cos(13*a);
    const x=.387*cos(a)*v,y=.178*v*sin(a);
    const p=V(x,.123*side*(1-v**2)+y+.081*cos(a),.264*v*sin(a)+side*(.118+.122*cos(a)));
    return [p,ink.clone().lerp(lagoon,.27+.72*v).lerp(ice,.07+flute+.46*s(v,.82,.992))];
  },true);
  b.ellipse(V(.062,0,.023),V(.263,.18,.194),C(0xed8443),16,11);
  return b;
}
function prize(parent,material){
  const b=new Bed(),colors=[C(0xed557d),C(0x0878ad),C(0xffbd43),cream];
  b.sheet(36,16,(u,v)=>{
    const a=TAU*u,b=PI*(v-.5),r=.386;
    const p=V(r*cos(a)*cos(b),r*sin(b),r*sin(a)*cos(b));
    return [p,colors[Math.min(7,Math.floor(u*8))%4].clone().lerp(cream,s(Math.abs(p.y),.306,.346))];
  },true);
  const m=b.build(parent,'Rainbow beach ball',material);m.visible=false;return m;
}

export function supper(parent,family,low){
  const root=group(parent);root.name='Tidepool kitchen';
  const trays=group(root),food=group(root),wish=group(root);
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.414,metalness:.127});
  const ball=prize(root,mat);
  const glaze=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.32});
  const bases=new Bed(),sets=[herring(),prawn(),mussel()];
  const snacks=sets.map((shape,j)=>{
    const p=V(-51.584-.493*(j-1),0,18.137-1.197*(j-1));
    const plate=(r,h,k)=>V(p.x+r*cos(k),h,p.z+r*sin(k));
    bases.sheet(20,6,(u,v)=>{
      const a=u*TAU,[r,h,c]=[[.168,-.301,azure],[.361,.061,ice],[.577,.18,azure],[.589,.241,ice],
        [.566,.276,pearl],[.538,.339,azure],[.006,.291,ice]][Math.round(v*6)];
      return [plate(r,h,a),c];
    },true);
    for(const [r,h] of [[.589,.219],[.537,.336]])bases.tube(t=>plate(r,h,TAU*t),.024,gold,cream,6,23);
    for(let i=0;i<15;i++)bases.ellipse(plate(.556,.298,i*TAU/15),V(.039,.043,.041),i%2?pearl:gold,6,4);
    const mesh=shape.build(food,menu[j],glaze);
    mesh.frustumCulled=false;
    return {base:p,mesh,clone:mesh.clone(),point:V()};
  });
  bases.build(trays,'Three saucers',mat);
  const bubbles=new Bed();
  bubbles.tube(t=>V(.583*cos(TAU*t),.583*sin(TAU*t),0),.043,ice,cream,7,36);
  bubbles.tube(t=>V(.437*cos(t*1.47+.82),.437*sin(t*1.47+.82),.041),t=>.041*sin(PI*t),pearl,ice,5,14);
  for(let j=0;j<3;j++){
    bubbles.ellipse(V(.35-.041*j,-.589-.151*j,0),V(.097-.019*j,.097-.019*j,.091-.019*j),ice,9,6);
  }
  bubbles.build(wish,'A hungry thought',glaze);
  for(const obj of snacks)wish.add(obj.clone);
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,9,6),
    new T.MeshStandardMaterial({color:0x8bdfee,emissive:0x225075,roughness:.173,transparent:true,opacity:.54,depthWrite:false}),low?35:87);
  drops.name='Bubbles for the seals';drops.frustumCulled=false;root.add(drops);
  const matrix=new T.Matrix4();
  const order=[0,2,1,1,0,2,2,1,0],sequence=[1,0,2,0,2,1,2,1,0];
  let count=0,game=0,last=-100,selected=-1,recipient=-1,right=false,joined=-100,throwAt=-100;
  let info='Who is hungry? Match the treat in the bubble to one on the ice.';
  const guest=()=>order[(game*3+count)%order.length];
  const meal=()=>sequence[(game*3+count)%sequence.length];
  function tick(t,eye){
    root.visible=eye.distanceToSquared(snacks[1].base)<(low?26:39)**2;
    if(!root.visible)return;
    const age=t-last;
    const motion=age>=0&&age<1.69;
    trays.position.y=.063+.032*sin(t*1.681);
    for(const [i,item] of snacks.entries()){
      const {mesh,point,base}=item;
      point.copy(base);point.y=.711+.041*sin(t*1.73+i);
      mesh.position.copy(point);
      mesh.rotation.set(-.161+.081*sin(t*1.4+i),2.044+.386*cos(t*1.29+i*.54),.06*sin(t*2+i),'YXZ');
      let scale=count<3?1:1-s(age,1.21,1.72);
      if(motion&&selected===i){
        const u=s(age,0,1.123);
        if(right){
          mesh.position.lerp(family[recipient].mouth,u);
          mesh.position.y+=1.24*4*u*(1-u);
          mesh.rotation.z+=PI*2*u;
          scale=1-s(age,.97,1.18)+s(age,1.26,1.64)*(count<3?1:0);
          if(age>1.21)mesh.position.copy(point);
        }else{
          mesh.position.y+=.221*sin(PI*u);
          mesh.rotation.z+=.61*sin(PI*4*u);
        }
      }
      mesh.scale.setScalar(scale);mesh.visible=scale>.001;
      item.clone.visible=i===meal();item.clone.position.set(0,0,.053);item.clone.rotation.set(-.1,.11,.03*sin(t*2));
    }
    trays.visible=count<3||age<1.75;
    trays.scale.y=count<3?1:max(.002,1-s(age,1.31,1.75));
    const actor=family[guest()];
    wish.visible=count<3&&actor.nose.y>.184;
    if(wish.visible){
      wish.position.copy(actor.nose);wish.position.y+=1.26+.133*sin(t*1.671);
      wish.rotation.y=Math.atan2(eye.x-wish.position.x,eye.z-wish.position.z);
      const k=right?s(age,1.31,1.84):1;
      wish.scale.setScalar(max(.001,k));
    }
    const fun=t-joined;
    drops.visible=fun>=0&&fun<6.24;
    if(drops.visible){
      for(let i=0;i<drops.count;i++){
        const a=2.4*i,u=(i*.611+fun*.53)%1;
        const r=max(.001,.18*sin(PI*u)*s(fun,0,.42)*(1-s(fun,5.54,6.24)));
        const m=family[i%3].mouth;
        matrix.makeScale(r,r,r).setPosition(m.x+u*cos(a)*1.61,m.y+3.71*u,m.z+u*sin(a)*1.53);
        drops.setMatrixAt(i,matrix);
      }
      drops.instanceMatrix.needsUpdate=true;
    }
    const toss=t-throwAt;
    ball.visible=toss>=0&&toss<6;
    if(ball.visible){
      const hop=toss%1;
      ball.position.copy(family[0].mouth);
      ball.position.y+=.683+6.03*hop*(1-hop);
      ball.rotation.set(toss*.3,1.76*toss,toss*3.562);
      ball.scale.setScalar(max(.003,s(toss,0,.373)*(1-s(toss,5.673,6))));
    }
  }
  function choose(i,t){
    if(i<0||i>2)return;
    if(t-last<1.69)return {game:true,text:'Watch the little toss first.'};
    if(count===3){
      const mum=family[0];mum.touch(t);
      if(i===0){joined=t;info='A cloud of bubbles for three happy seals!'}
      if(i===1){throwAt=t;info='Mum can bounce her ball six times. Can you count the bounces?'}
      if(i===2){
        game=(game+1)%3;count=0;right=false;joined=throwAt=-100;
        info='A fresh tray! Find the treat in the bubble.';
      }
      return {game:true,text:info,at:mum.nose.clone(),hz:587,notes:i===1?[1,1.25,1,1.5,1,2]:[1,1.5,2]};
    }
    const who=guest(),actor=family[who];
    if(actor.nose.y<.326||actor.diving)return {game:true,text:names[who]+' is diving. Wait for the little nose to pop up.'};
    last=t;recipient=who;selected=i;right=i===meal();
    if(right){
      count++;actor.eat(t);
      info=count===3?'Three happy seals! Would they like bubbles or a ball?':
        names[who]+' loved that snack! '+count+' of 3. Who is next?';
    }else info='Look at '+names[who]+'’s bubble. Can you find the same shape?';
    return {game:true,text:info,at:actor.nose.clone(),hz:right?523:330,notes:right?[1,1.25,1.5,2]:[1,.89,1]};
  }
  function touch({ray},t){
    if(!root.visible)return;
    if(count===3){
      if(ball.visible&&picked(ray,[[ball.position,.491]],16)===0)return choose(1,t);
      return;
    }
    const i=picked(ray,snacks.map(q=>[q.point,.524]),11);
    return choose(i,t);
  }
  const gamePlay={title:'Seal supper',get prompt(){return info},get choices(){return count===3?['Bubbles','Bounce a ball','More snacks']:menu},choose};
  return {tick,touch,gamePlay};
}
