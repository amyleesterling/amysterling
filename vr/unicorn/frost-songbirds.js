// The bell keeper's choir. Each bird launches when its own bell swings,
// then settles onto a moving mitten or the pom-pom on the keeper's hat.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {rig,velvet,picked} from './little-friends.js?v=forest45';

const {PI,sin,cos,min,max,abs,atan2}=Math,{smoothstep:s,lerp}=T.MathUtils;
const gold=C(0xffae1d),amber=C(0xd46b25),cream=C(0xffeadb),ink=C(0x20132d),white=C(0xfff9ee);
const names=['Robin','Goldfinch','Blue jay'];
const palette=[
  [0xef3945,0x88294a,0xff9655,0x27c5b4],
  [0xffb717,0x754428,0xffdd42,0xd41f66],
  [0x3074cb,0x24366e,0x68eaff,0xf54161]
].map(row=>row.map(C));

function feather(b,from,to,w,a,z,colors){
  const direction=to.clone().sub(from),side=V(-direction.y,direction.x,0).normalize();
  b.sheet(6,7,(u,v)=>{
    const r=(.023+sin(PI*v)**.61)*w;
    const p=from.clone().addScaledVector(direction,v).addScaledVector(side,r*cos(TAU*u));
    p.z+=r*.39*sin(TAU*u)+z*sin(PI*v);
    return [p,colors[0].clone().lerp(colors[1],s(v,.11,.891)).lerp(cream,s(v,.761,.91)*a)];
  },true);
}
function bird(parent,i,material){
  const [coat,wing,breast,scarf]=palette[i];
  const {joint,shape,finish,trunk}=rig(names[i],material);
  const body=shape();
  body.sheet(18,13,(u,v)=>{
    const a=TAU*u,b=PI*.999*(v-.5);
    const r=cos(b)*(.479-.047*sin(b));
    const p=V(r*sin(a),.681+.494*sin(b),r*cos(a)*.96);
    const face=s(cos(a),.178,.78);
    return [p,coat.clone().lerp(wing,.41).lerp(breast.clone().lerp(cream,1-s(v,.27,.81)),face)];
  },true);
  for(const side of [-1,1]){
    body.tube(t=>V(side*.158,.291*t+.009,-.02),.047,gold,amber,7,2);
    for(let k=-1;k<=1;k++)body.tube(t=>V(side*.158+.097*t*k,.031+.011*sin(t*PI),.171*t),
      t=>.034-.016*t,amber,gold,6,3);
    body.tube(t=>V(side*.158,.021,-.12*t),.024,amber,gold,6,2);
  }
  for(let i=0;i<2;i++)body.tube(t=>V(.456*sin(TAU*t),.85+.071*i,.416*cos(TAU*t)),
    .064,i===0?scarf:cream,i===0?scarf:cream,7,22);
  body.ellipse(V(.157,.841,.446),V(.091,.101,.071),gold,11,7);
  const tail=joint('Tail',trunk,0,.556,-.26);
  const fan=shape(tail);
  for(let j=-1;j<=1;j++)feather(fan,V(j*.053,0,0),V(j*.217,.187,-.689+.071*abs(j)),.127,.88,.012,[coat,wing]);
  const neck=joint('Songbird head',trunk,0,1.214,.067);
  const head=shape(neck);
  head.ellipse(V(),V(.447,.419,.428),(u,v)=>breast.clone().lerp(coat,s(v,.39,.87)),19,14);
  for(const sign of [-1,1]){
    head.ellipse(V(.184*sign,-.029,.289),V(.228,.231,.131),cream,12,9);
    head.ellipse(V(.304*sign,-.111,.382),V(.071,.037,.039),C(0xf68b82),8,6);
  }
  const eyes=joint('Blink',neck,0,.03,.381),gaze=shape(eyes);
  for(const sign of [-1,1]){
    const p=V(.174*sign,0,0);
    gaze.ellipse(p,V(.101,.127,.09),ink,12,8);
    gaze.ellipse(p.clone().add(V(-.039,.051,.069)),V(.034,.037,.022),white,7,5);
    gaze.ellipse(p.clone().add(V(.029,-.046,.079)),V(.014,.021,.015),white,6,4);
  }
  const beak=joint('Song',neck,0,-.091,.398);
  for(const side of [-1,1]){
    const b=side>0?head:shape(beak);
    b.sheet(12,5,(u,v)=>{
      const a=TAU*u,r=.132*(1.047-v)**.76;
      const p=V(r*cos(a),side*(r*.54*(.94+sin(a))),v*.197);
      if(side>0)p.add(beak.position);
      return [p,side===1?gold:amber];
    },true);
  }
  for(let j=-1;j<=1;j++){
    const crest=i===2?.687:i===1?.604:.557;
    feather(head,V(.091*j,.298,.057),V(.156*j,crest-.052*abs(j),-.126-.097*i),.089,0,.041,[coat,i===2?wing:breast]);
  }
  const wings=[-1,1].map(side=>{
    const part=joint('Wing',trunk,side*.347,.799,-.033),b=shape(part);
    for(let j=0;j<6;j++){
      const a=PI*j/18;
      feather(b,V(0,-.044,.069),V(side*.244,-.362-.411*cos(a),-.753*sin(a)),.133,.89,.037,[coat,wing]);
    }
    b.ellipse(V(side*.109,-.179,-.069),V(.132,.257,.289),coat,13,9);
    return part;
  });
  const mesh=finish(parent);
  const chest=V();
  function pose(t,air,song){
    const phase=t*2.4+i*3.37;
    const talk=.5+.5*sin(phase*6.7);
    neck.position.y=1.202+.031*cos(phase)+song*.049*talk;
    neck.rotation.set(-.236*song+.096*cos(1.162*phase),.279*sin(.6*phase),.14*cos(.77*phase));
    beak.rotation.x=.035+.772*talk*song;
    eyes.scale.y=.061+.939*s(abs(sin(.461*phase)),.023,.109);
    tail.rotation.x=.13+.17*sin(phase)+.229*air;
    for(let j=0;j<2;j++){
      const sign=j?1:-1;
      wings[j].rotation.set(-.363*air,sign*.176,sign*(.119+(.096+.278*song)*talk+air*(1.331+.931*sin(phase*5.91))),'YXZ');
    }
    chest.set(0,.937,.061);mesh.localToWorld(chest);
  }
  return {mesh,pose,chest};
}

export function songbirds(group,chimes,host,launch){
  const mat=velvet(),birds=names.map((_,i)=>bird(group,i,mat));
  const perch=chimes.map(q=>q.bell.position.clone().add(V(0,.191,0)));
  const glove=[V(),V(-.811,5.194,-.041),V()];
  const called=[-100,-100,-100],voice=called.slice();
  let sent=-100,solo=-1,chorus=-100,nextThrow=-100;
  // Leave time for each shot to hit its bell even when all three
  // choices are pressed together. A delayed frame can cross two hits.
  const queued=[];
  function advance(t){
    while(queued.length&&queued[0].when<=t){
      const {i,when}=queued.shift();
      launch(i,when);
    }
  }
  let hint='Three songbirds are waiting. Ring a bell to call its bird down.';
  const count=()=>called.filter(t=>t>sent).length;
  function tick(t,active,impact){
    for(let j=0;j<2;j++){
      glove[j*2].set(j?1.387:-1.387,.269,.116).applyQuaternion(host[j].quaternion).add(host[j].position);
      glove[j*2].y+=.217+.039*sin(host[j].rotation.z)**2;
      glove[j*2].z-=.039;
    }
    for(const [i,bird] of birds.entries()){
      const settled=called[i]>sent;
      const age=t-(settled?called[i]+1.347:sent+i*.34);
      const u=s(age,0,2.84);
      const f=settled?u:1-u,air=sin(PI*u)**.52;
      const home=perch[i],hand=glove[i];
      const p=bird.mesh.position;
      p.copy(home).lerp(hand,f);
      p.y+=(i===1?1.19:2.31)*4*u*(1-u);
      p.x+=(i===1?1.37:i===0?-.61:.61)*4*u*(1-u);
      const heading=settled?atan2(hand.x-home.x,hand.z-home.z):atan2(home.x-hand.x,home.z-hand.z);
      bird.mesh.rotation.set(-.13*sin(TAU*u),lerp((1-i)*.23,heading,air),.116*air*sin(PI*2*u),'YXZ');
      const call=t-voice[i];
      const reply=active===i&&impact>=0?1-s(impact,.031,.774):0;
      const phrase=t-chorus-i*.27;
      const sings=phrase>=0&&(solo===-1||solo===i)?s(phrase,0,.171)*(1-s(phrase,2.11,2.73)):0;
      bird.pose(t,air,max(sings,reply,s(call,0,.079)*(1-s(call,.316,1.23))));
    }
  }
  function event(i,text,notes){
    return {game:true,text,at:birds[i].chest.clone(),hz:chimes[i].hz,notes};
  }
  function call(i,t){
    const q=chimes[i];
    if(t-sent<3.53)return {game:true,text:'Watch the birds settle on their bells first.'};
    if(queued.length>=3||queued.some(r=>r.i===i))return {game:true,text:'That snowball is on the way!'};
    const when=max(t,nextThrow);
    nextThrow=when+1.731;
    queued.push({i,when});voice[i]=t;
    advance(t);
    if(called[i]<=sent){
      called[i]=when;
      hint=count()===3?'Three friends for the bell keeper! Would you like a song?':
        count()+' of 3. Ring another bell to bring the other birds down.';
    }
    return {game:true,at:q.at.clone(),hz:q.hz,notes:[1,1.5,2],text:'A snowball for '+names[i]+'’s bell!'};
  }
  function choose(i,t){
    if(i<0||i>2)return;
    if(count()<3)return call(i,t);
    if(t-Math.max(...called)<4.23)return {game:true,text:'Let the songbirds land on the snowman first.'};
    if(i===2){
      sent=t;solo=-1;
      hint='Back to the bells! Which bird should visit first?';
      return event(0,hint,[2,1.5,1.25,1]);
    }
    chorus=t;solo=i===0?0:-1;
    hint=i===0?'Robin sings a little solo.':'Three voices in harmony!';
    return event(0,hint,i===0?[1,1.25,1.125,1.5,1.25,1]:[1,1.25,1.5,2,1.5,1.25,1,2]);
  }
  function touch(ray,t){
    const i=picked(ray,birds.map(q=>[q.chest,1.08]),27);
    if(i<0)return;
    if(called[i]<=sent)return call(i,t);
    voice[i]=t;
    return event(i,names[i]+' chirps back!',[1,1.188,1.5]);
  }
  const gamePlay={title:'Snow choir',musical:true,get prompt(){return hint},
    get choices(){return count()<3?names:['Robin solo','Sing together','Fly back']},choose};
  return {tick,advance,touch,call,gamePlay};
}
