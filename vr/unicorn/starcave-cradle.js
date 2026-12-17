// The brass flower bowls double as the three touch controls. Each one
// carries a miniature of the decoration or action it offers.
import * as T from 'three';
import {Inlay,champagne,pearl,gold} from './ornaments.js?v=opal5';
import {cavernY,sequence} from './starcave-layout.js?v=harp59';
import {globeMaterial,charm,accessories,worldling} from './starcave-planet.js?v=orbit53';
const {PI,sin,cos,atan2,max,min,abs,hypot}=Math,tau=2*PI;
const {smoothstep:s,lerp}=T.MathUtils;
const V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x);
const axis=V(0,1,0),origin=V(37.78,cavernY(37.78,14.5),14.5),look=atan2(33-origin.x,14-origin.z);
const hub=V(42,cavernY(42,21)+4.41,21);
const violet=0x7165d7,ink=0x282055,aqua=0x5dd9ed,pink=0xff7eb1;
const onset=V(origin.x,origin.y+2.296,origin.z);
const start=atan2(onset.x-hub.x,onset.z-hub.z),radial=onset.distanceTo(hub.clone().setY(onset.y));
const lids=['Ocean','Garden','Ember'];
const menus=[lids,['Twin moons','Pearl rings','Flower crown'],['Cuddle','Lullaby','Fly up'],['Call home','Comet dance','New planet']];
const hints=[
  'A baby planet is dreaming. Which little world would you like to wake?',
  'Pick something special for your little world to wear.',
  'A cuddle, a lullaby, or a trip around the golden sun?',
  'Look up! Your little world can dance around the sun or come home.'
];
// Keep each world's home note as the seed for its cradle songs.
const songs=[
  [[1,1.5,1.25,1.5],[1,1.25,1.5,2],[1,1.667,2]],
  [[1.25,1.5],[1.5,2,1.5],[1.25,1.5,1.667]],
  [[1.25,1.5,1.25],[1.5,1.25,1.125,1],[1,1.125,1.25,1.5,2]],
  [[2,1.5,1.25,1],[1.5,2,1.667,1.5,1.25,1.5],[1.5,1,.75]]
];
const turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t;

function crescent(parent,low){
  const b=new Inlay(low);
  const pearlTone=0xffe5a8,flat=[1.571,0,0];
  b.turn('enamel',ink,0,0,0,[[.038,-.43],[1.079,-.34],[1.081,.039],[1.007,.148],[.91,.247],
    [.61,.291],[.42,.49],[.494,.629],[.279,.716],[.314,.873],[.241,.963],[.491,1.21],[.101,1.254],[0,1.381]],34);
  for(const [h,r] of [[.059,1.079],[.219,.934],[.337,.569],[.623,.451],[.781,.287],[1.129,.431]]){
    b.ring('gilt',gold,0,h,0,r,.031,flat);
  }
  for(let j=0;j<12;j++){
    const a=j*tau/12;
    b.bead('nacre',j%3?0x4dbad2:0xd988f2,.617*cos(a),.359,.617*sin(a),.151,.081,.081,[0,-a,0],8);
    b.strand('gilt',champagne,.024,t=>{
      const d=.309+.079*sin(t*PI)+.419*(1-t)**2;
      return V(d*cos(a+.91*t),.352+.529*t,d*sin(a+.91*t));
    },8);
  }
  // Two crescent ribs carry inlaid moonstones. Rear struts clear the
  // ecliptic so a ringed planet can launch without clipping the brass.
  const arc=(t,r,z)=>V(r*sin(t),2.376-r*cos(t),z);
  const path=t=>4.231*(t-.5);
  b.strand('gilt',gold,.097,t=>arc(path(t),1.461,-.501),low?36:56,9);
  b.strand('nacre',violet,.061,t=>arc(path(t),1.451,-.424),low?36:56,8);
  b.strand('gilt',champagne,.019,t=>arc(path(t),1.617,-.509),low?36:56,5);
  for(let i=0;i<=24;i++){
    const a=path(i/24),p=arc(a,1.56,-.566);
    b.rod('gilt',gold,arc(a,1.441,-.487),arc(a,1.636,-.487),.019);
    b.bead('nacre',i%4?pearl:pink,p.x,p.y,p.z,i%4?.041:.083);
  }
  for(const k of [-1,1]){
    const tip=arc(k*2.124,1.46,-.514);
    b.gem(k<0?pink:aqua,tip.x,tip.y,tip.z,.107,.231,.107,[0,0,.56*k]);
    b.strand('gilt',gold,.024,[V(0,1.188,0),V(k*.516,1.162,-.314),arc(k*.78,1.439,-.441)],9);
    const other=arc(k*1.29,1.637,-.568);
    const stop=other.clone().add(V(0,-.637,0));
    b.rod('gilt',champagne,other,stop,.009);
    b.gem(k<0?aqua:violet,stop.x,stop.y,stop.z,.069,.169);
    b.bead('light',pearl,other.x,other.y,other.z,.061);
    for(let j=0;j<4;j++){
      const p=arc(k*(.728+.287*j),1.454,-.338);
      charm(b,2,p.x,p.y,p.z,.058+j*.009,pearlTone);
    }
  }
  for(const k of [-1,1]){
    const loop=(t,w)=>V(k*(.083+.94*t),.467+.243*t-.153*sin(t*PI)+w,.548+.139*sin(t*PI));
    b.strand('gilt',gold,.029,t=>loop(t,0),14);
    b.strand('nacre',violet,.014,t=>loop(t,-.047),14);
    for(let j=0;j<4;j++){
      const p=loop(.141+.218*j,-.047);b.bead('nacre',pearl,p.x,p.y,p.z,.033,.041,.033,null,7);
    }
  }
  const centers=[];
  for(let i=0;i<3;i++){
    const x=(i-1)*1.041,h=.837+.118*abs(i-1),z=.749-.151*abs(i-1);
    centers.push(V(x,h+.237,z));
    b.turn('enamel',ink,x,h,z,[[.013,-.464],[.131,-.341],[.081,-.214],[.267,-.109],[.387,-.027],[.374,.021],[0,.044]],18);
    b.ring('gilt',champagne,x,h,z,.376,.031,flat,null,18);
    b.ring('nacre',[aqua,pink,gold][i],x,h+.03,z,.301,.021,flat,null,18);
    b.bead('gilt',gold,x,h-.219,z,.124,.033,.124);
    b.rod('gilt',gold,V(x*.5,.538,.191),V(x,h-.256,z),.043,.067);
  }
  b.finish(parent,false);
  return centers;
}

function icons(desk,art,clock){
  const {low}=art,centers=crescent(desk,low);
  const keys=centers.map((p,i)=>{
    const base=new T.Group();base.position.copy(p);desk.add(base);
    base.name='Nursery key '+i;
    const fruit=new T.Mesh(new T.SphereGeometry(.253,low?17:23,low?11:15),globeMaterial(art,i,clock));
    base.add(fruit);
    return {base,items:[fruit]};
  });
  const hats=accessories(desk,low);
  for(const [i,{base,items}] of keys.entries()){
    const b=hats[i];b.visible=true;
    if(i===0){
      const c=new Inlay(low);
      c.ring('nacre',champagne,0,0,0,.97,.048,null,null,21);
      c.bead('nacre',0x7fc9f9,0,0,0,.506,.506,.506,null,12);
      c.finish(b,false);
    }
    b.scale.setScalar(.336);b.position.y=i===2?-.116:0;
    base.add(b);items.push(b);
    for(const j of [2,3]){
      const c=new Inlay(low);
      if(j===2)charm(c,i,0,0,0,.292,[pink,aqua,gold][i]);
      else if(i===0){
        c.rod('nacre',aqua,V(.181,-.19,0),V(.181,.093,0),.031);
        c.rod('nacre',aqua,V(-.181,-.19,0),V(-.181,.093,0),.031);
        for(const k of [-1,1])c.rod('nacre',pearl,V(0,.247,0),V(k*.263,.037,0),.036);
        charm(c,0,0,-.043,.015,.107,pink);
      }else if(i===1){
        charm(c,2,.084,.087,0,.203,gold);
        for(let j=0;j<3;j++){
          const u=j*.058;
          c.strand('nacre',j===1?pink:champagne,.017,t=>V(-.017-.217*t+u,-.074-.181*t-u,0),5);
        }
      }else{
        c.bead('nacre',violet,0,0,0,.237,.237,.237);
        c.ring('nacre',champagne,0,0,0,.312,.026,[1.317,0,.33],null,22);
        charm(c,2,.217,.194,.241,.083,pearl);
      }
      items.push(c.finish(base,false));
    }
  }
  return keys;
}

function stardust(parent,low){
  const model=new Inlay(low);charm(model,2,0,0,0,1,pearl);
  const group=model.finish(parent,false),piece=group.children[0];group.removeFromParent();
  const dust=new T.InstancedMesh(piece.geometry,piece.material,low?24:42);
  dust.instanceMatrix.setUsage(T.DynamicDrawUsage);dust.frustumCulled=false;
  dust.name='Nursery stardust';parent.add(dust);
  const turn=new T.Object3D(),r=sequence(281);
  const points=Array.from({length:dust.count},(_,i)=>{
    dust.setColorAt(i,C([gold,pink,aqua,pearl][i%4]));
    return [r(.771,1.32),i*2.399,r(-.991,.991),r(.047,.108)];
  });
  return (t,part,center,yaw,energy)=>{
    dust.visible=energy>.01;
    if(!dust.visible)return;
    for(const [j,[radius,angle,h,size]] of points.entries()){
      const a=angle+t*(.624+.623*part),span=radius*(.917+part*.489);
      turn.position.set(span*cos(a),h*1.061+sin(a*2)*.144,span*sin(a)).add(center);
      turn.rotation.set(.117*sin(angle),yaw,1.441*t+angle,'YXZ');
      turn.scale.setScalar(size*(.616+.357*sin(4.39*t+angle))*Math.sqrt(energy));
      turn.updateMatrix();dust.setMatrixAt(j,turn.matrix);
    }
    dust.instanceMatrix.needsUpdate=true;
  };
}

// With motion reduction the game uses a single, wide camera for the
// entire orbit. Only an untouched desktop or phone follows the takeoff.
export const cradleView={
  aim:[42,17.41],pitch:-.179,lens:.596,portraitLens:.369,playZoom:[.607,.714]
};
function frame(aspect){
  const mobile=aspect<.68;
  const base=(mobile?cradleView.portraitLens:cradleView.lens)*cradleView.playZoom[aspect<.78?1:0];
  const opening=aspect<.82?min(.721,aspect*.939):min(.844,aspect*.611);
  return opening/base;
}

export function cradle(parent,art){
  const {low}=art,clock={value:0};
  const cabinet=new T.Group();cabinet.position.copy(origin);cabinet.rotation.y=look;parent.add(cabinet);
  cabinet.name='Crescent cradle';
  const controls=icons(cabinet,art,clock),friend=worldling(parent,art,clock);
  const dust=stardust(parent,low),planet=friend.actor;
  let born=-50,hat=-1,world=-1,stage=0,key=0,press=-50,reset=false;
  let pet=-50,sleep=-50,leave=-50,recall=-50,comet=-50,offset=start,reach=1;
  let pulse=-50,now=0;
  const at=new T.Vector3();
  function advance(k){
    stage=k;
    for(const {items} of controls)items.forEach((part,j)=>part.visible=j===stage);
    friend.style(world,hat);
  }
  advance(0);
  const away=t=>s(t-leave,0,3.27)*(recall<leave?1:1-s(t-recall,reach-2.91,reach));
  const onAir=()=>stage===3&&recall<leave;
  const flying=t=>start+.069*min(3.27,max(0,t-leave))**2+.451*max(0,t-leave-3.27);
  const room=V();
  function choose(i,t){
    key=i;press=pulse=t;
    const hz=[294,349,392][stage===0?i:world],notes=songs[stage][i];
    let text;
    const song=stage===2&&i===1;
    if(!song&&sleep>t-5.271)art.sound?.cradle?.();
    if(stage===0){world=i;hat=-1;born=t;advance(1)}
    else if(stage===1){hat=i;advance(2)}
    else if(stage===2){
      if(i===0){if(t-pet>2.281)pet=t;text='A little wiggle! That tickles.'}
      if(i===1){
        if(t-sleep>5.271||pet>sleep){
          sleep=t;art.sound?.cradle?.(avatar,world,hat);
        }
        text='Shhh. A little planet is asleep.';
      }
      if(i===2){leave=t;advance(3);text='Watch the little planet fly.'}
    }else if(!onAir()||t-leave<3.27){
      text='Watch the little planet fly.';
    }else if(i===1){
      if(t-comet>5.264)comet=t;
      text='Round and round like a comet!';
    }else{
      reset=i===2;recall=t;offset=flying(t);
      reach=2.91+1.317*abs(atan2(sin(offset-start),cos(offset-start)));
      text='Here comes your little world!';
    }
    return {text:text||hints[stage],at:planet.visible?planet.position.clone():onset.clone(),hz,notes,song};
  }
  const avatar=planet.position;
  function tick(t,eye){
    now=clock.value=t;
    if(stage===3&&recall>leave&&t-recall>=reach){
      if(reset){world=-1;hat=-1;born=-50}
      pulse=t;advance(reset?0:2);
    }
    cabinet.visible=eye.distanceToSquared(origin)<(low?27:43)**2;
    if(cabinet.visible)for(const [i,{base}] of controls.entries()){
      const q=i===key?1-s(t-press,0,.347):0;
      base.position.y=1.074+.118*abs(i-1)+.037*sin(t*1.717+i)-.049*q;
      base.scale.setScalar(1-.12*q);
      base.rotation.set(.073*cos(t+i),.134*sin(t*.927+i),.047*sin(t*1.75+i));
    }
    const u=stage===3?away(t):0;
    // Complete the turn around the orrery before arcing down to the
    // cabinet so the planet always comes home on the camera side.
    const arc=stage!==3?start:onAir()?flying(t):
      turn(start,offset,1-s(t-recall,0,reach-1.67));
    const orbit=4.914;
    const radius=lerp(radial,orbit,u);
    const cuddle=s(t-pet,0,.619)*(1-s(t-pet,1.577,2.281))*(1-s(u,0,.22));
    const wake=max(pet,leave);
    const nap=s(t-sleep,.093,.596)*(1-s(t-sleep,4.283,5.271))*(wake>sleep?1-s(t-wake,0,.433):1);
    const tuck=stage===3&&recall>leave&&reset?s(t-recall,reach-.721,reach):0;
    const resting=stage===0?1:max(tuck,nap,1-s(t-born,0,.514));
    const joy=(1-s(t-born,0,1.719))*(world<0?0:1);
    const dance=stage===3?s(t-comet,0,.621)*(1-s(t-comet,4.16,5.264))*(onAir()?1:1-s(t-recall,0,.516)):0;
    const bob=sin(t*2.354)*.068+.052*cos(1.893*t)+.101*joy*sin(9.3*(t-born));
    const pitch=1.441*dance*sin(3.811*(t-comet));
    const altitude=lerp(onset.y,hub.y-.781+4.467*(1-cos(arc-start))+.267*sin(2*(arc-start))+pitch,u);
    avatar.set(hub.x+radius*sin(arc),altitude+(.969-.587*resting)*bob+1.957*sin(u*PI)**.727+.613*sin(PI*min(1,u/.467))**1.213,
      hub.z+radius*cos(arc));
    avatar.add(room.set(0,-.063*cuddle,.833*cuddle).applyAxisAngle(axis,look));
    const yaw=atan2(33-avatar.x,14-avatar.z);
    const bank=.121*sin(t*1.214)+.133*cuddle*sin(t*7.72)+.401*dance*sin(t*3.81);
    planet.rotation.set(.112+.163*resting+.164*u+.106*sin(t*3.31)*cuddle,yaw+.178*sin(1.518*t),bank,'YXZ');
    planet.scale.setScalar(1+.061*joy+.053*cuddle-.147*u);
    planet.visible=eye.distanceToSquared(avatar)<(low?31:54)**2;
    const blink=1-s(abs(sin(t*.76)),.027,.133);
    const shut=stage===0?1:max(1-s(t-born,.095,.514),blink,resting);
    if(planet.visible)friend.tick(t,shut,sin(5*t)*joy);
    const flash=max(1-s(t-pulse,0,1.769),u*.411,dance);
    dust(t,u,avatar,yaw,planet.visible?flash:0);
  }
  function touch({ray},t){
    const hit=(q,r)=>ray.origin.distanceToSquared(q)<17**2&&ray.distanceSqToPoint(q)<r*r&&ray.direction.dot(room.copy(q).sub(ray.origin))>0;
    if(cabinet.visible)for(const [i,{base}] of controls.entries()){
      at.copy(base.position).applyQuaternion(cabinet.quaternion).add(cabinet.position);
      if(hit(at,.357))return choose(i,t);
    }
    if(planet.visible&&hit(avatar,.726)){
      if(stage===3)return choose(1,t);
      if(stage===2)return choose(0,t);
      pulse=t;
      return {at:avatar.clone(),text:hints[stage],hz:523,notes:[1,1.25,1.5]};
    }
  }
  function clear(x,z,r=.38){return hypot(x-origin.x,z-origin.z)>1.637+r}
  const gamePlay={
    title:'Planet nursery',get choices(){return menus[stage]},
    get prompt(){
      if(stage===3){
        if(recall>leave)return 'Here comes your little world!';
        if(now-leave<3.27)return 'Watch the little planet fly.';
      }
      return hints[stage];
    },
    choose,
    focus(active){if(!active)art.sound?.cradle?.()},
    framing(t,aspect){
      const flying=stage===3?s(away(t),.001,.24):0;
      return {turn:.141*flying,zoom:frame(aspect)*(1-.286*flying)};
    }
  };
  return {tick,gamePlay,touch,clear};
}
