// Three enchanted drops hide Rill's colours. Each one is also a playable
// note. Complete the picture patterns to turn the drops into flying hoops.
import * as T from 'three';
import {V,C,group,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked,charm} from './little-friends.js?v=forest45';
import {sprite,tints} from './wildrose-sprite.js?v=forest45';

const {sin,cos,PI,min,max}=Math;
const {smoothstep:s,lerp}=T.MathUtils;
const copper=C(0xc26913),sun=C(0xffc137),cream=C(0xffedd4),gold=C(0xfff799),navy=C(0x081c44);
const iris=C(0x582aad),aqua=C(0x18ddea),jade=C(0x028d99),white=C(0xfaffff);
const names=['Heart','Leaf','Star'],dyes=['Rose','Jade','Violet'],notes=[523.25,659.25,784];
const finale=['Loop the loop','Nose boop','New egg'];
const patterns=[[0,1,0,1,0],[2,2,1,2,2,1],[0,1,2,0,1,2]];
const wave=(age,a,b,c,d)=>s(age,a,b)*(1-s(age,c,d));
const ring=(r,z=0)=>t=>V(r*cos(TAU*t),r*sin(TAU*t),z);

function shell(parent,d,mat,low){
  const b=new Bed();
  function egg(u,v){
    const a=TAU*u;
    const jag=(.048*cos(11*a)+.027*sin(8*a))*(1-v);
    const e=d*v*PI*.4999+jag;
    const r=.514*cos(e)*(1-.18*sin(e));
    return V(r*sin(a),.623*sin(e),r*cos(a));
  }
  b.sheet(low?48:77,low?12:21,(u,v)=>{
    const p=egg(u,v),a=u*TAU;
    const c=iris.clone().lerp(aqua,.351+.296*sin(a*3+d*3*v)+.117*cos(a*17-7*v));
    c.lerp(white,.086+.936*v**3);
    if(v<.002)c.lerp(cream,.61);
    return [p,c];
  },true,d===1);
  b.tube(t=>egg(t,0),.013,copper,gold,6,55);
  for(let j=0;j<9;j++){
    const u=j/9;
    const trim=t=>egg(u+t/9,.038+.312*sin(PI*t)**.926).multiplyScalar(1.012);
    b.tube(trim,.016,sun,gold,5,14);
    const p=egg(u+.5/9,.347).multiplyScalar(1.027);
    b.ellipse(p,V(.064,.071,.066),C(tints[j%3]),8,5);
    for(let k=0;k<3;k++){
      const p=egg(u+.5/9,.144+.057*k).multiplyScalar(1.013);
      b.ellipse(p,V(.017,.023,.019),white,6,4);
    }
  }
  return b.build(parent,d<0?'Opal nest':'Heart of the falls',mat);
}
function coins(parent,metal){
  const base=new Bed();
  base.ellipse(V(),V(.354,.354,.126),navy,24,9);
  base.tube(ring(.342,.021),.043,sun,cream,7,32);
  base.tube(ring(.276,.086),.012,copper,sun,5,24);
  for(let j=0;j<8;j++){
    const q=ring(.351,.064)(j/8);
    base.ellipse(q,V(.021,.021,.021),gold,7,4);
  }
  const disk=base.geometry();
  return names.map((name,i)=>{
    const button=group(parent);
    button.name=name+' drop';
    button.add(new T.Mesh(disk,metal));
    const b=new Bed();
    charm(b,[0,2,1][i],.243,C(tints[i]));
    if(i===1)b.tube(t=>V(.097*(t-.5),.359*(t-.5),.079-.125*(t-.5)**2),.011,white,gold,5,7);
    const shape=b.geometry();
    const lit=new T.MeshStandardMaterial({vertexColors:true,roughness:.217,emissive:tints[i],emissiveIntensity:.55,side:T.DoubleSide});
    const gem=new T.Mesh(shape,lit);
    gem.position.z=.142;
    button.add(gem);
    return {button,shape,lit,point:V()};
  });
}
function hoop(parent,metal){
  const b=new Bed();
  b.tube(ring(.978),.047,copper,sun,8,56);
  b.tube(ring(.924),.029,cream,gold,6,47);
  for(let j=0;j<12;j++){
    const a=TAU*j/12;
    for(const d of [-1,1]){
      b.tube(t=>{
        const h=1.021+.103*sin(PI*t),theta=a+d*PI*t/12;
        return V(h*cos(theta),h*sin(theta),.079*sin(TAU*t));
      },t=>.031-.024*t,sun,gold,6,10);
    }
    const p=ring(1.021)(j/12);
    b.ellipse(p,V(.063,.064,.062),cream,9,5);
  }
  return b.build(parent,'Sunlit hoop',metal);
}
function scroll(parent,metal){
  const spots=[];
  const b=new Bed(),holder=group(parent,0,1.511,-.179);
  holder.name='River riddle';
  const panel=new Bed();
  panel.ellipse(V(),V(.243,.239,.062),navy,15,8);
  panel.tube(ring(.231),.025,sun,gold,6,21);
  const disc=panel.geometry();
  for(let j=0;j<=5;j++){
    const circle=new T.Mesh(disc,metal);
    const mark=group(holder);
    mark.add(circle);
    spots.push(mark);
  }
  b.tube(t=>V(.078*cos(PI*(-.13+1.17*t)),.046+.067*sin(PI*(-.13+1.17*t)),.074),
    .023,gold,gold,7,13);
  b.tube(t=>V(.071*(1-t),.018-.062*t,.074),.023,gold,gold,7,5);
  b.ellipse(V(0,-.111,.074),V(.031,.031,.028),gold,8,5);
  const question=b.build(holder,'Next drop',metal);
  return {holder,spots,question};
}

export function rainwing(parent,{low},state,perform){
  const root=group(parent,-13,7.536,-59.729);
  root.rotation.y=PI;root.name='Rill’s spring';
  const stage=group(root);
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.236,roughness:.318,side:T.DoubleSide});
  const egg=group(stage),pieces=[-1,1].map(d=>shell(egg,d,metal,low));
  const buttons=coins(stage,metal);
  const strip=scroll(stage,metal),portal=hoop(stage,metal);
  const slots=strip.spots.map(mark=>{
    const gem=new T.Mesh(buttons[0].shape,buttons[0].lit);
    gem.scale.setScalar(.717);gem.position.z=.095;
    mark.add(gem);return gem;
  });
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),low?39:68);
  sparks.name='Sprays of stars';sparks.frustumCulled=false;
  const pose=new T.Matrix4(),head=V(),heart=V(),where=V(-13,7.54,-59.73);
  for(let i=0;i<sparks.count;i++)sparks.setColorAt(i,[white,aqua,gold,C(tints[0])][i%4]);
  stage.add(sparks);
  const rill=sprite(stage,low);
  let active=false,opened=-100,closed=-100,keep=0;
  let ready=-100,hatch=-100,loop=-100,kiss=-100,gate=-100,miss=-100;
  let tint=-1,round=0,flavor=0,key=-1;
  const cycle=n=>patterns[n].map(i=>(i+tint+flavor)%3);
  const hint=()=>{
    if(tint===-1)return 'Pick a color to hatch a baby river dragon.';
    if(round===3)return 'Three hoops! Rill wants to play again.';
    const phrase=cycle(round).slice(0,-1).map(i=>names[i].toLowerCase()).join(', ');
    return 'Which drop comes next? '+phrase+'…';
  };
  function focus(on,t){
    if(active===on)return;
    active=on;
    if(on){if(t>=keep)opened=t}
    else{closed=t;keep=t}
  }
  function tick(t,eye){
    root.visible=(eye.x+13)**2+(eye.z+59.729)**2<(low?26:42)**2;
    if(!root.visible)return;
    const age=t-hatch,jump=t-gate,flight=t-loop,pet=t-kiss;
    const game=active?1:s(max(keep,closed+1.12)-t,0,1.12);
    const open=game*s(t-opened,0,1.118);
    stage.position.set(-.751*(1-open),-.137*(1-open),0);
    stage.scale.setScalar(.79+.21*open);
    if(tint>=0)state.pulses[1].value=max(state.pulses[1].value,open*s(age,.076,1.53));
    const eggTime=tint===-1?0:age;
    const crack=s(eggTime,.127,1.726);
    egg.position.set(0,.307+.064*sin(3.117*t),.098);
    egg.rotation.set(.088*cos(t*2.813),.345*sin(t*1.857),.111*cos(t*3.161)+.141*sin(21*eggTime)*(1-crack));
    egg.visible=crack<1;
    for(const [i,q] of pieces.entries()){
      q.position.y=(2*i-1)*crack*.983;
      q.rotation.z=(1-2*i)*crack*1.57;
      q.scale.setScalar(1-crack);
    }
    egg.getWorldPosition(heart);
    const begin=tint===-1?1:s(age,.536,1.861);
    const span=wave(jump,.02,.582,1.882,2.66);
    const roll=wave(flight,0,.337,3.483,4.12);
    const purr=wave(pet,.193,1.087,2.133,3.231);
    const swell=wave(jump,0,.43,.54,1.184);
    const direction=key-1;
    const show=round===3?1-s(jump,2.41,3.069):1;
    for(const [i,q] of buttons.entries()){
      const bounce=i===key?wave(t-miss,0,.218,.363,.847):0;
      q.button.visible=show>.01;
      q.button.position.set((i-1)*1.121,-.711+.048*sin(3.641*t+i*2.53)-.331*span,.133+.19*bounce+.133*swell);
      q.button.scale.setScalar(show*(1+.21*bounce-.349*span));
      q.button.rotation.set(-.043,.096*cos(t*1.957+i),bounce*.337*sin(13.57*t));
      q.lit.emissiveIntensity=.742+.27*cos(2.53*t+i)+.311*bounce;
      q.button.getWorldPosition(q.point);
    }
    const grow=begin*show*open*(1-roll)*(1-s(jump,.077,.72)*(1-s(jump,2.499,3.153)));
    strip.holder.visible=tint>=0&&grow>.005;
    if(strip.holder.visible){
      const track=cycle(jump<2.779||round===3?round-1:round);
      const solved=jump<2.779||round===3;
      const gap=track.length===5?.641:.558;
      strip.holder.scale.setScalar(grow);
      for(let j=0;j<slots.length;j++){
        const mark=strip.spots[j],gem=slots[j];
        mark.visible=j<track.length;if(!mark.visible)continue;
        mark.position.x=(j-(track.length-1)/2)*gap;
        gem.visible=solved||j<track.length-1;
        const item=buttons[track[j]];
        gem.geometry=item.shape;gem.material=item.lit;
      }
      strip.question.visible=!solved;
      strip.question.position.x=(track.length-1)*.5*gap;
    }
    const aim=V(.387*direction,.298,.81-2.843*s(jump,.654,2.178));
    portal.visible=span>.014;
    portal.position.copy(aim);portal.scale.setScalar(1.32*span);
    portal.rotation.set(0,.037*sin(3*t),.62*t);

    const sparkAge=min(eggTime,flight+.18,pet+.014,jump-.57);
    sparks.visible=tint>=0&&sparkAge>.004&&sparkAge<2.627;
    if(sparks.visible){
      for(let j=0;j<sparks.count;j++){
        const u=s(sparkAge,.42*(j%7)/7,2.106+.519*(j%9)/9);
        const a=j*2.399+.3*u,r=(.931+1.447*(j%11)/11)*u;
        const size=.0001+.023*sin(PI*u);
        pose.makeScale(size,2.073*size,size);
        pose.setPosition(r*sin(a),.214+r*cos(a)-u*u*.623,.647+.842*sin(j*2.11)*u);
        sparks.setMatrixAt(j,pose);
      }
      sparks.instanceMatrix.needsUpdate=true;
    }
    const {mesh}=rill;
    mesh.visible=tint>=0&&age>.283;
    if(!mesh.visible)return;
    const birth=s(age,.283,1.713);
    const bob=sin(t*2.927),angle=TAU*s(flight,.237,3.783);
    const soar=wave(jump,.666,1.712,1.923,3.274);
    const lean=wave(jump,.017,.626,1.946,3.107);
    const fold=wave(jump,.181,.743,1.461,2.188);
    const side=.286*sin(1.433*t),bank=.094*bob+.267*direction*(lean-soar);
    const level=1-span;
    mesh.position.set(lerp(side,aim.x,lean)+1.132*sin(angle),
      .163+.107*bob*level-.843*(1-birth)+.644*(1-cos(angle))-.318*roll,
      -.219+.079*bob*level+1.683*soar-.37*lean+1.736*purr);
    mesh.rotation.set(-.071+.077*sin(t*2.443)+.036*soar,
      (.376+.183*cos(t*1.87))*(1-purr)*level,bank+angle,'YXZ');
    mesh.scale.setScalar((.917-.146*span)*birth);
    rill.tick(t,{tint,fold:max(fold,.567*(1-birth),.522*roll),peek:soar,
      bank,smile:max(purr,span,roll),affection:purr});
    rill.head.getWorldPosition(head);
  }
  function reply(text,hz,melody=[1,1.5]){
    return {text,hz,notes:melody,at:where};
  }
  function choose(i,t){
    if(!Number.isInteger(i)||i<0||i>2)return;
    if(t<ready)return {text:hint()};
    if(!active){if(t>keep)opened=t;keep=t+26}
    key=i;miss=-100;
    if(tint===-1){
      perform('veil',t);tint=i;hatch=t;ready=t+1.913;
      return reply('Meet Rill! Find the missing drop to make a magic hoop.',notes[i],[1,1.25,1.5,2,1.5]);
    }
    if(round===3){
      if(i===0){loop=t;ready=t+4.156;return reply('A cartwheel in the mist!',587,[1,1.5,2,1.5,1])}
      if(i===1){kiss=t;ready=t+3.33;return reply('A cool, wet nose against your fingers!',659)}
      tint=-1;flavor=(flavor+1)%3;round=0;gate=hatch=kiss=loop=-100;
      return reply(hint(),439);
    }
    const expected=cycle(round).at(-1);
    if(i!==expected){
      miss=t;ready=t+.693;
      return reply('A little splash. Try the pattern again!',notes[i],[1,.75]);
    }
    round++;gate=t;ready=t+3.337;
    return reply(names[i]+'! '+(round===3?hint():'Through hoop '+round+'!'),notes[i],[1,1.25,1.5,2]);
  }
  function touch({ray},t){
    if(!root.visible)return;
    if(round<3){
      const i=picked(ray,buttons.map(q=>[q.point,.367*stage.scale.x]));
      if(i>=0)return choose(i,t);
    }
    if(tint===-1&&picked(ray,[[heart,.552*stage.scale.x]])>=0)return choose(flavor,t);
    if(rill.mesh.visible&&picked(ray,[[head,.39*stage.scale.x]])>=0){
      if(t>=ready){kiss=t;ready=t+3.33}
      return reply('Rill chirps a little hello.',659);
    }
  }
  return {tick,touch,gamePlay:{title:'Rainwing',choose,focus,
    get choices(){return tint===-1?dyes:round<3?names:finale},get prompt(){return hint()}}};
}
