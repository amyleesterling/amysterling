// A physical postcard flies with Pico. The same piece of paper and die
// impressions wait at the chosen island after the courier returns home.
import * as T from 'three';
import {V,TAU,s,lerp,clamp,islesFloor,islesSites} from './ribbon-layout.js?v=silk8';
import {detailRange} from './fur-light.js?v=cove50';
import {hummingbird} from './hummingbird.js?v=post51';
import {Inlay,bloom,gold,champagne,pearl,plum,teal} from './ornaments.js?v=opal5';
import {stationery} from './ribbon-letter.js?v=post51';
const {PI,atan2,sin,cos,min,max}=Math;
const harbor=0x097b82,pink=0xdb4478;
const office=V(-42.18,islesFloor(-42.18,-30.02),-30.02);
const front=atan2(4.18,2.02);
const drop=(x,y,z)=>V(x,y,z).applyAxisAngle(V(0,1,0),front).add(office);
const facing=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t;
const choices=[
  ['Rainbow','Sunrise','Moon garden'],['Star seal','Heart seal','Daisy seal'],
  ['Cloudberry','Cherry Blossom','Rose Pavilion'],['Follow Pico','Gold stars','Pink hearts'],
  ['See my card','Call Pico','New postcard']
];
const prompts=[
  'Pico delivers little letters. Choose a picture for your postcard.',
  'Now press a seal into the warm wax.',
  'Where should Pico take your card? Pick a stamp.',
  'Off he goes! Shower him with stars or hearts, or meet him at the other end.',
  'Special delivery! You can visit your card or send a new one.'
];

function desk(parent,low,art){
  const root=new T.Group();
  root.name='Sky Post';parent.add(root);root.position.copy(office);root.rotation.y=front;
  const b=new Inlay(low);
  b.block('enamel',plum,0,.761,0,2.49,.196,.758);
  b.block('gilt',gold,0,.854,0,2.58,.043,.81);
  b.block('enamel',harbor,0,.882,0,2.62,.057,.844);
  b.block('gilt',champagne,0,.913,0,2.46,.021,.751);
  b.block('enamel',harbor,0,.926,0,2.41,.027,.727);
  for(const k of [-1,1]){
    for(const f of [-1,1]){
      const x=k*1.03,z=f*.24;
      b.turn('enamel',harbor,x,0,z,[[.104,-.23],[.114,.081],[.065,.138],[.054,.256],[.089,.489],[.11,.522],[.071,.631],[.105,.707]]);
      for(const y of [.114,.531,.663])b.bead('gilt',gold,x,y,z,.111,.033,.111,null,9);
    }
    b.strand('gilt',gold,.014,[V(k*1.09,.59,.253),V(k*.86,.41,.254),V(k*.33,.54,.263),V(k*.08,.71,.27)],13);
    b.strand('enamel',teal,.021,[V(k*1.07,.627,.236),V(k*.86,.491,.245),V(k*.41,.541,.252),V(k*.22,.71,.26)],11);
    b.strand('gilt',gold,.019,[V(k*.91,1.023,-.221),V(k*.94,1.76,-.217),V(k*.974,2.41,-.21),V(k*.718,2.601,-.21)]);
    b.turn('gilt',champagne,k*.927,0,-.21,[[.144,.94],[.058,1.11],[.044,1.31],[.072,1.469],[.052,1.54]]);
    b.rod('enamel',harbor,V(k*.91,.946,-.271),V(k*.91,2.379,-.271),.068,.039);
    b.bead('gilt',gold,k*.91,2.416,-.27,.072);
    b.bead('enamel',teal,k*.91,2.501,-.27,.064,.11,.064);
    b.strand('gilt',champagne,.017,t=>V(k*(.316+.54*t),.769+.041*sin(t*TAU),.388),10);
    for(const f of [-1,1])b.bead('gilt',champagne,k*(f*.086+.182),.769,.389,.039,.017,.022,[0,0,.51*f*k],8);
    b.turn('enamel',plum,1.152*k,0,.016,[[.064,.941],[.08,.961],[.056,.987],[.112,1.089],[.053,1.167],[.078,1.222]]);
    b.bead('gilt',gold,1.152*k,1.213,.016,.08,.019,.08);
    for(let j=0;j<(low?2:3);j++){
      const x=k*(1.19-.049*j),y=1.319+.116*j,z=.019-.071*j;
      b.rod('enamel',harbor,V(k*1.154,1.22,0),V(x,y,z),.007,.009);
      b.bead('enamel',0x52be88,x+.047*k,y-.056,z,.082,.032,.033,[0,0,k*.547],7);
      bloom(b,x,y,z,.138,j%2?pearl:0xff6e90,1.122);
    }
  }
  b.block('enamel',harbor,0,1.996,-.19,1.823,1.142,.055);
  b.block('gilt',gold,0,1.996,-.15,1.798,1.112,.034);
  b.block('enamel',0x06616f,0,1.996,-.113,1.749,1.063,.051);
  for(const k of [-1,1]){
    b.strand('gilt',gold,.018,[V(k*.776,2.394,-.076),V(k*.371,2.067,-.072),V(0,1.833,-.067)],10);
    b.rod('gilt',gold,V(k*.776,1.533,-.072),V(k*.205,1.948,-.071),.015);
    b.block('enamel',harbor,k*.621,1.457,-.032,.061,.058,.207);
  }
  b.bead('enamel',pink,0,1.891,-.058,.148,.144,.019);
  b.bead('gilt',champagne,0,.776,.41,.071,.071,.054);
  const controls=[];
  for(let i=0;i<3;i++){
    const x=(i-1)*.734;
    const socket=V(x,1.219,.291);
    b.rod('enamel',harbor,V(x,.931,.058),socket,.127,.048);
    b.rod('gilt',gold,V(x,1.1969,.21),socket,.27,.306,low?24:36);
    const badge=art.badge(.277);
    badge.position.copy(socket).add(V(0,.011,.042));
    badge.rotation.x=-.266;badge.name='Postage die '+i;
    root.add(badge);controls.push(badge);
  }
  b.finish(root,false);
  return {root,controls};
}

function fireworks(parent,low){
  const inks=[0xffc04b,0xff6891],shapes=inks.map((tint,i)=>{
    const p=new T.Shape();
    if(i===1){
      p.moveTo(0,-1);
      p.bezierCurveTo(.527,-.476,1.011,-.048,.91,.26);
      p.bezierCurveTo(.811,.92,.26,.911,0,.563);
      p.bezierCurveTo(-.26,.911,-.811,.92,-.91,.26);
      p.bezierCurveTo(-1.011,-.048,-.527,-.476,0,-1);
    }else for(let k=0;k<10;k++){
      const a=k*PI/5,d=k%2?.421:1;
      if(k===0)p.moveTo(0,1);else p.lineTo(d*sin(a),d*cos(a));
    }
    p.closePath();
    const g=new T.ShapeGeometry(p,4),m=new T.MeshBasicMaterial({color:tint,side:T.DoubleSide});
    const o=new T.InstancedMesh(g,m,low?17:34);
    o.name=i?'Heart confetti':'Gold confetti';o.frustumCulled=false;o.visible=false;
    parent.add(o);return o;
  });
  const unit=new T.Object3D(),start=V();
  let since=-124,k=0;
  function pulse(t,i,p){since=t;k=i;start.copy(p)}
  function tick(t,eye){
    const age=t-since,m=shapes[k];
    shapes[1-k].visible=false;
    m.visible=age>=0&&age<1.714&&eye.distanceToSquared(start)<34**2;
    if(!m.visible)return;
    for(let j=0;j<m.count;j++){
      const u=clamp((age-.032*(j%7))/1.496,0,1),a=j*2.4,r=(.986+.42*sin(.75*j))*Math.sqrt(u);
      unit.position.copy(start);unit.position.x+=r*cos(a);unit.position.z+=r*sin(a);
      unit.position.y+=u*(2.3+1.464*cos(.951*j))-2.73*u*u;
      unit.rotation.set(.631*sin(a),atan2(eye.x-start.x,eye.z-start.z)+sin(a+t),cos(3*u+a)*1.114,'YXZ');
      unit.scale.setScalar(.0001+.098*sin(PI*u)**.61);
      unit.updateMatrix();m.setMatrixAt(j,unit.matrix);
    }
    m.instanceMatrix.needsUpdate=true;
  }
  return {tick,pulse};
}

function dispatch(id){
  const {entry:[x,z],aim:[a,b]}=islesSites.find(q=>q.id===id);
  const yaw=atan2(x-a,z-b),h=islesFloor(x,z);
  const distance=id==='rose'?4.57:3.72,lift=id==='rose'?3.48:2.777;
  const finish=V(x-.763*cos(yaw)-distance*sin(yaw),h+lift,z+.763*sin(yaw)-distance*cos(yaw));
  const perch=finish.clone().add(V(1.681,.293,-.306).applyAxisAngle(V(0,1,0),yaw));
  const take=drop(.133,2.966,.783),up=drop(.651,5.52,1.538);
  const miles=take.distanceTo(perch);
  const flight=new T.CatmullRomCurve3([take,up,
    take.clone().lerp(perch,.222).setY(office.y+8.77),
    take.clone().lerp(perch,.66).setY(office.y+10.17),
    perch.clone().add(V(-1.51,3.61,.72)),perch]);
  const seconds=flight.getLength()/min(13.24,5.61+.088*miles)+1.422;
  return {id,yaw,finish,perch,course:atan2(perch.x-up.x,perch.z-up.z),flight,seconds};
}

export function skyPost(parent,{low,postbird,sound}){
  const art=stationery(low),{root,controls}=desk(parent,low,art);
  const bird=hummingbird(parent,postbird),{mesh,beak}=bird;
  const confetti=fireworks(parent,low),routes=['berry','petal','rose'].map(dispatch);
  const card=new T.Group();parent.add(card);
  const seal=art.badge(.162),stamp=art.badge(.141);
  card.add(art.picture,seal,stamp);
  card.name='Pico’s postcard';seal.name='Wax seal';stamp.name='Island postmark';mesh.name='Pico';
  seal.position.set(.588,-.259,.038);seal.rotation.z=.18;
  stamp.position.set(.621,.313,.031);stamp.rotation.z=-.123;
  const rim=new Inlay(low);
  rim.turn('enamel',pink,0,0,-.013,[[.084,-.01],[.173,-.008],[.18,.004],[.157,.013]],26,null,[PI*.5,0,0]);
  for(const k of [-1,1])rim.block('enamel',0xcc2053,k*.069,-.143,-.016,.081,.202,.014,[0,0,k*.267]);
  rim.finish(seal,false);
  const string=new T.Mesh(new T.CylinderGeometry(.008,.005,1,7),new T.MeshStandardMaterial({color:champagne,emissive:0x442900}));
  string.name='Pico’s carrier ribbon';parent.add(string);
  const knot=V(),tip=V(),up=V(0,1,0),here=drop(0,1.996,.031),idle=drop(1.349,2.22,.692);
  let phase=-1,route,sent=0,stamped=-100,imprinted=-100,pressed=-100,key=0,chirp=-100,hello=-100,recalled=-100;
  const approach=V();
  const cue=(kind,at)=>sound?.pico?.(kind,at);
  let pickup=false;
  function stage(s){
    if(s===phase)return;
    phase=s;controls.forEach((q,j)=>q.select(phase*3+j));
    if(s===0)art.illustrate(0);
  }
  stage(0);
  function choose(i,t){
    const hz=[440,523,659][i],notes=[1,1.25,1.5,2],at=here.clone();
    let text;
    key=i;pressed=t;
    if(phase===0){cue('sheet',here);art.illustrate(i);imprinted=t;chirp=t;stage(1)}
    else if(phase===1){
      cue('wax',here);seal.select(i+3);stamped=t;stage(2);confetti.pulse(t,i===1?1:0,here);
    }else if(phase===2){
      cue('stamp',here);pickup=true;stamp.select(i+6);sent=t;hello=-100;recalled=-100;route=routes[i];stage(3);
    }else if(i===0){
      // A site jump is an explicit cut. Resume the last two seconds of
      // a long journey in front of the visitor, at normal wing speed.
      if(phase===3)sent=min(sent,t-route.seconds-.416);
      return {goTo:route.id};
    }else if(phase===3){
      confetti.pulse(t,i-1,here);
      text=i===1?'Golden stardust for Pico!':'A sky full of pink hearts!';
    }else{
      if(t-sent<6.271+2*route.seconds&&recalled<sent){
        // A visitor can walk home before Pico. His return becomes a
        // short, glittering entrance from just above the cabinet.
        recalled=t;approach.copy(mesh.position);
        if(approach.distanceTo(idle)>4.37)approach.copy(drop(.84,5.47,1.214));
        confetti.pulse(t,1,idle);
      }
      if(i===1){
        cue('voice',idle);hello=t;confetti.pulse(t,1,idle);text='Pico sings a thank you!';
      }else{
        cue('sheet',here);route=null;stage(0);imprinted=t;
      }
    }
    return {text:text||prompts[phase],hz,notes,at};
  }
  const temp=V(),track=V(),start=V();
  function tick(t,eye){
    root.visible=eye.distanceToSquared(office)<(low?27:46)**2;
    const distance=route?.seconds,age=t-sent,arrived=route?age-1.761-distance:-200;
    if(arrived>=.773&&phase===3){
      if(eye.distanceToSquared(route.finish)<15**2)cue('voice',route.finish);
      stage(4);confetti.pulse(t,0,route.finish);
    }
    confetti.tick(t,eye);
    if(root.visible)for(let i=0;i<3;i++){
      const d=i===key?1-s(t-pressed,0,.251):0;
      controls[i].scale.setScalar(1-.094*d);
    }
    if(pickup&&age>=.721){
      if(age<1.561&&root.visible)cue('flight',idle);
      pickup=false;
    }
    const energy=route?s(age,.377,1.38)*(1-s(arrived,-1.28,0)):0;
    const talk=(1-s(t-chirp,0,1.43)),p=mesh.position;
    p.copy(idle).add(temp.set(.181*sin(t*1.83),.109*cos(t*3.31)+.143*sin(t*.862),.12*sin(t*1.31)));
    let heading=front-.981+.213*sin(t*1.127),bank=0,rush=0;
    const out=!!route&&recalled<sent&&arrived<4.51+distance;
    if(out){
      const going=arrived<1.61;
      const u=going?age-1.761:distance-(arrived-3.17);
      const travel=clamp(u/distance,0,1);
      const ease=travel*travel*(3-2*travel);
      const q=route.flight.getPointAt(ease);

      const alpha=going?s(age,.324,1.61):s(u,-1.334,0);
      const turn=s(travel,0,.274),arrive=s(travel,.72,1);
      const trackYaw=route.course+(going?0:PI);
      const end=route.yaw-1.196;
      const take=going?front-.49:front-1.09;
      rush=turn*(1-arrive);
      q.y+=arrive*.061*cos(t*3.282);
      p.lerp(q,alpha);
      const cruise=facing(take,trackYaw,turn);
      const yaw=arrive>0?facing(trackYaw,end,arrive):cruise;
      heading=facing(heading,yaw,alpha);
      bank=rush*.18*sin(7.3*ease);
    }
    const call=s(t-hello,0,.513)*(1-s(t-hello,1.04,1.78));
    if(call>0){
      p.lerp(drop(.329,2.122,1.031),call);
      heading=facing(heading,front-.186,call);
    }
    if(t-recalled<.724&&(!route||sent<=recalled))p.lerp(approach,1-s(t-recalled,0,.724));
    mesh.rotation.set(.123*rush-.092*energy,heading,bank+.064*cos(3.61*t),'YXZ');
    const range=eye.distanceToSquared(p);
    mesh.visible=range<(low?32:47)**2;
    if(mesh.visible)detailRange(mesh.geometry,range>(low?8.82:13.53)**2);
    const carry=route?s(age,.514,1.402)*(1-s(arrived,-.074,.78)):0;
    const distant=route&&arrived>.78;
    if(mesh.visible||carry>0){
      bird.pose(t,max(energy,rush,.13+.35*talk,.49*call),.218*cos(2.197*t)*(1-.87*carry),
        (.192*sin(2.073*t)+.052*sin(7.08*t))*(1-.7*carry)+.11*carry);
      mesh.updateWorldMatrix(true,true);
      parent.worldToLocal(beak.getWorldPosition(tip));
    }
    const pulse=1-s(t-imprinted,0,.54);
    const letterScale=route?lerp(lerp(1,.257,s(age,.481,1.218)),.673,s(arrived,-.074,.78)):1;
    card.scale.setScalar(letterScale*(1-.17*pulse));
    if(!route)card.position.copy(here);
    else if(distant)card.position.copy(route.finish);
    else{
      track.copy(tip).y-=.719;
      track.add(temp.set(.079*sin(heading),0,.079*cos(heading)));
      card.position.copy(here).lerp(track,s(age,.947,1.614)).lerp(route.finish,s(arrived,-.074,.78));
    }
    card.visible=eye.distanceToSquared(card.position)<(low?36:53)**2;
    if(distant)card.position.y+=.044*sin(t*2.715)*s(arrived,.814,1.651);
    const drift=distant?.054*sin(1.231*t)*s(arrived,.814,1.651):0;
    card.rotation.set(.094*carry+.037*pulse,route?facing(front,route.yaw,s(age,1.82,1.761+distance)):front,
      .091*carry*cos(t*4.54)+.037*pulse+drift,'YXZ');
    seal.visible=phase>=2;stamp.visible=phase>=3;
    seal.scale.setScalar(1+.288*(1-s(t-stamped,0,.338)));
    stamp.scale.setScalar(1+.341*(1-s(age,0,.293)));
    string.visible=carry>.027&&card.visible;
    if(string.visible){
      knot.set(0,.501,0).multiplyScalar(card.scale.x).applyQuaternion(card.quaternion).add(card.position);
      string.position.copy(knot).lerp(tip,.5);
      temp.subVectors(tip,knot);string.scale.set(carry,temp.length(),carry);
      string.quaternion.setFromUnitVectors(up,temp.normalize());
    }
  }
  function touch({ray},t){
    const hit=(q,r)=>ray.origin.distanceToSquared(q)<12**2&&ray.distanceSqToPoint(q)<r*r&&ray.direction.dot(temp.copy(q).sub(ray.origin))>0;
    if(root.visible)for(const [i,key] of controls.entries()){
      if(hit(start.copy(key.position).applyQuaternion(root.quaternion).add(office),.324))return choose(i,t);
    }
    if(mesh.visible&&hit(mesh.position,.397)){
      cue('voice',mesh.position);chirp=t;confetti.pulse(t,1,mesh.position);
      return {text:'A happy hum from Pico!',at:mesh.position.clone(),hz:784,notes:[1,1.26,1.5,1]};
    }
    if(card.visible&&hit(card.position,card.scale.x*.892)){
      confetti.pulse(t,1,card.position);
      const message=phase===4?'A little love from the sky!':prompts[phase];
      return {text:message,at:card.position.clone(),hz:523,notes:[1,1.26,1.5,2]};
    }
  }
  function clear(x,z,r){
    const a=(x-office.x)*cos(front)-(z-office.z)*sin(front),b=(x-office.x)*sin(front)+(z-office.z)*cos(front);
    return max(0,Math.abs(a)-1.33)**2+max(0,Math.abs(b)-.431)**2>r*r;
  }
  const gamePlay={
    title:'Sky Post',get choices(){return choices[phase]},get prompt(){return prompts[phase]},choose,
    framing(t,aspect){
      const k=phase===3?s(t-sent,.312,1.594)*(1-s(t-sent,2.44,4.41)):0;
      return {turn:.127*k,zoom:(1-.213*k)*(aspect>=.82?min(1,aspect/1.029):1)};
    }
  };
  return {tick,touch,clear,gamePlay};
}
