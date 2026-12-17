// A pearl rally across the water. Wait as long as you wish before each
// return. A whole rally earns two choreographies from the river dragon.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=honey43';
import {picked} from './little-friends.js?v=honey43';
import {V,C,PI,TAU,sin,cos,s,clamp,max} from './court-plan.js?v=petals36';

const menu=['Three beats','Five beats','Seven beats'];
const patterns=['Peony','Sun','Wave'];
const show=['Pearl dance','Dragon giggle','Play again'];
const serve=['#e21f3a','#ed830b','#165eb3'].map(C);
const rims=['#930d38','#a63408','#0e307c'].map(C);
const flashes=['#ff7190','#ffed56','#4bf5fa'].map(C);
const calls=[196,246.94,329.63];
const bases=[V(-38.664,1.903,-37.611),V(-38.727,1.886,-39),V(-38.664,1.903,-40.389)];
const wood=C(0x551124),dark=C(0x3c1423),gold=C(0xffb521),lemon=C(0xffffa1),
  cream=C(0xffefbc),raw=C(0xb5683f),jade=C(0x074632),lime=C(0x75a638);
const pulse=(age,a,b,c,d)=>s(age,a,b)*(1-s(age,c,d));
const loop=(y,r)=>u=>V(r*sin(TAU*u),y,r*cos(TAU*u));
function design(b,i){
  const tint=serve[i],shade=rims[i];
  if(i===0){
    for(let j=0;j<15;j++){
      const a=2.398*j,k=.911-.041*j;
      b.leaf(V(0,.007+.003*j,0),a,k*.381,.016,k*.127,j>8?shade:tint,flashes[i],0,6);
    }
    b.ellipse(V(0,.08,0),V(.067,.021,.067),gold,9,5);
  }else if(i===1){
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      b.leaf(V(.141*cos(a),.021,.141*sin(a)),a,.191,.048,.059,shade,tint,0,4);
    }
    b.ellipse(V(0,.047,0),V(.141,.037,.141),tint,14,7);
  }else{
    for(let j=-1;j<=1;j++){
      b.tube(t=>V((t-.5)*.46,.036,.113*j+.056*sin(7*t+2*j)),
        .039,shade,tint,7,14);
    }
  }
}
function barrel(parent,i,low,mat){
  const root=new T.Group();parent.add(root);
  root.position.copy(bases[i]);root.rotation.y=PI/2+.141*(i-1);
  const b=new Bed(),post=new Bed(),h=.676;
  for(let j=0;j<4;j++){
    const a=TAU*j/4+.781,p=V(.193*cos(a),-.519,.193*sin(a)-.17);
    post.tube(t=>p.clone().add(V(cos(a)*.124*t,-1.91*t,.17*t+sin(a)*.124*t)),.134,dark,raw,9,5);
  }
  post.ellipse(V(0,-.713,-.17),V(.43,.137,.426),wood,19,7);
  post.tube(loop(-.854,.377),.027,raw,gold,7,21);
  for(const y of [-1.123,-1.216,-1.641]){
    post.tube(t=>loop(y,.374)(t).add(V(0,0,-.059)),.041,raw,gold,6,19);
  }
  for(let j=0;j<15;j++){
    post.leaf(V(0,-1.594,0),j*2.399,.611+.104*cos(j),.103+.231*sin(j)**2,.213,jade,lime,0,5);
  }
  post.tube(t=>V(.376*sin(10*PI*t),-.813-.88*t,.377*cos(10*PI*t)-.084),.023,raw,gold,5,67);
  post.build(root,'Bamboo drum stand',mat);
  const rows=[[.001,-h,dark],[.446,-h,wood],[.471,-h+.036,gold]];
  for(let j=0;j<8;j++){
    const t=j/7;
    rows.push([.464+.087*sin(PI*t),-.627+.597*t,rims[i].clone().lerp(serve[i],sin(PI*t))]);
  }
  rows.push([.471,-.021,gold],[.431,0,gold],[.386,.009,raw],[.337,.014,cream],[.001,.021,cream]);
  b.sheet(low?22:32,rows.length-1,(u,v)=>{
    const [r,y,c]=rows[Math.round(v*(rows.length-1))];
    return [loop(y,r)(u),c];
  },true);
  design(b,i);
  for(const [y,r] of [[-.014,.46],[-.123,.51],[-.543,.499]]){
    b.tube(loop(y,r),.017,raw,gold,6,26);
  }
  for(let j=0;j<18;j++){
    const u=j/18;
    for(const y of [-.071,-.572]){
      b.ellipse(loop(y,.49)(u),V(.029,.033,.032),gold,6,4);
    }
    b.tube(t=>loop(-.135-.393*t,.511+.047*sin(PI*t))(u+.056*t),.009,gold,lemon,4,7);
    b.tube(t=>loop(-.135-.393*t,.511+.047*sin(PI*t))(u-.056*t),.009,gold,lemon,4,7);
  }
  const drum=b.build(root,patterns[i]+' drum',mat);
  drum.rotation.x=.791;
  const line=new T.Mesh(new T.TorusGeometry(.439,.023,6,26),new T.MeshBasicMaterial({color:flashes[i]}));
  line.name='Pulse '+i;drum.add(line);line.rotation.x=-PI/2;line.position.y=.031;
  const mallet=new Bed(),p=V(-.187,.138,.13);
  mallet.tube(t=>p.clone().add(V(.179*t,.09*t,.541*t)),.027,raw,gold,8,7);
  mallet.ellipse(p,V(.083,.086,.088),rims[i],11,7);
  mallet.tube(t=>p.clone().add(V(.084*sin(TAU*t),.071*cos(TAU*t),.024)),.011,gold,lemon,5,11);
  const stick=mallet.build(drum,'Mallet '+i,mat);
  return {drum,stick,line,hit:-100,miss:-100,at:V()};
}
function sparks(group,low){
  const n=low?53:91;
  const flakes=new T.InstancedMesh(new T.IcosahedronGeometry(),new T.MeshBasicMaterial(),n);
  group.add(flakes);flakes.name='Pearl spray';flakes.frustumCulled=false;
  for(let j=0;j<n;j++)flakes.setColorAt(j,[...flashes,lemon,gold][j%5]);
  const m=new T.Matrix4(),size=V();
  return (t,age,finale,p)=>{
    flakes.visible=age<1.53||finale>.001;
    if(!flakes.visible)return;
    for(let j=0;j<n;j++){
      const rain=age>1.53,v=rain?(.641*t+.51*j)%1:clamp((age-j%9*.02)*.871,0,1);
      const a=j*2.399+.717*t;
      const k=max(.001,(rain?finale*.071:.041)*sin(PI*v));
      const r=.81+.27*sin(j*.41);
      const x=rain?-46+3.19*sin(a):p.x+r*cos(a)*v;
      const y=rain?.31+3.41*sin(PI*v)*r:p.y+1.737*v-1.317*v*v;
      const z=rain?-39+4.71*cos(a):p.z+r*sin(a)*v;
      m.makeRotationX(5*t+j).scale(size.set(k,k*1.911,k));
      m.setPosition(x,y,z);flakes.setMatrixAt(j,m);
    }
    flakes.instanceMatrix.needsUpdate=true;
  };
}
export function rally(parent,{low},cue,perform){
  const group=new T.Group();parent.add(group);
  group.name='Dragon drums';
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.131,roughness:.451});
  const drums=bases.map((p,i)=>barrel(group,i,low,mat));
  const spray=sparks(group,low);
  const turns=[[1,0,2],[2,0,1,2,1],[0,1,2,0,2,1,0]];
  let mode=0,order=[],turn=0,toss=-101,hit=-101,release=0,goal=0,won=-101,dance=-101,giggle=-101;
  function focus(on,t){
    if(!on&&mode===1){
      // Continue the return to the dragon rather than dropping the pearl.
      mode=0;release=cue.hand;hit=t;
    }
  }
  function tick(t,eye){
    group.visible=bases[1].distanceToSquared(eye)<(low?27:44)**2;
    const active=mode===1;
    const serveTime=t-toss,age=t-hit;
    const high=pulse(t-won,.316,1.321,4.91,7.34);
    const gig=pulse(t-giggle,0,.701,2.921,4.38);
    const sweep=pulse(t-dance,0,1.47,6.171,8.1);
    if(!group.visible&&!active&&age>2.321&&cue.hand===0&&!sweep&&!high&&!gig){
      cue.bow=cue.lean=cue.lift=cue.grin=0;
      return;
    }
    if(active&&goal!==order[turn]&&serveTime>=0)goal=order[turn];
    const waiting=active&&serveTime>=0;
    const hand=waiting?s(serveTime,.211,1.341):release*(1-s(age,0,.811));
    cue.target.copy(bases[goal]);cue.target.y+=.623+.097*sin(5.131*t);
    cue.target.x+=.091;cue.tint.copy(flashes[goal]);
    cue.hand=hand;cue.back=!waiting;
    const tossBow=active?pulse(serveTime,0,.317,.381,.873):0;
    const catchWave=pulse(age,.19,.84,1.027,1.498);
    cue.bow=tossBow*.781+gig*(.471+.414*sin(t*6.731));
    cue.lean=(1-goal)*hand*.827+sweep*sin(1.716*t);
    cue.lift=catchWave*.876+high*(.581+.271*cos(3.761*t))+sweep*(.673+.321*sin(t*3.131));
    cue.grin=max(gig*(.641+.331*sin(t*11.41)),catchWave,tossBow);
    if(!group.visible)return;
    for(const [i,q] of drums.entries()){
      const struck=pulse(t-q.hit,0,.071,.127,.394);
      const wrong=sin(25*(t-q.miss))*(1-s(t-q.miss,0,.61));
      const pulseScale=waiting&&i===goal?hand*(.5+.5*sin(5.131*t)):0;
      q.drum.rotation.z=wrong*.083;
      q.drum.position.y=-.071*struck;
      q.stick.rotation.x=-.267*(1-struck)+.03*sin(4.751*t+i);
      q.line.scale.setScalar(1+.127*pulseScale+.143*struck);
      q.line.material.color.copy(flashes[i]).multiplyScalar(.731+1.643*pulseScale+.53*struck);
      q.drum.localToWorld(q.at.set(0,-.23,0));
    }
    spray(t,age,max(sweep,high,gig),bases[goal]);
  }
  function start(i,t,opening){
    mode=1;order=turns[i];turn=0;
    if(opening!==undefined)order=[opening,(opening+1)%3,(opening+2)%3];
    goal=order[0];toss=t;release=0;dance=giggle=won=-101;
    return {at:bases[goal].clone(),hz:calls[goal],notes:[1,1.25,1.5],text:'Here comes the sun pearl!'};
  }
  function choose(i,t){
    const drum=drums[i];if(!drum)return;
    if(mode===0)return start(i,t);
    if(mode===2){
      if(t-hit<.96)return {text:'Watch the dragon catch the pearl.'};
      if(i===0){dance=t;return {...perform('dragon',t),text:'A dance on the Jade River!'}}
      if(i===1){
        giggle=t;return {at:bases[i].clone(),hz:493.88,notes:[1.25,1,1.25,1,1.5],text:'That tickles her whiskers!'};
      }
      mode=0;return {text:'Shall we play a longer rally?'};
    }
    if(t-toss<1.276)return {text:'Wait until the pearl hovers over a drum.'};
    if(i!==order[turn]){
      drum.miss=t;
      return {at:drum.at.clone(),hz:146.83,notes:[1,.889],text:'The pearl is waiting at another drum.'};
    }
    release=cue.hand;drum.hit=hit=t;turn++;
    if(turn<order.length)toss=t+1.401;
    else{won=t;mode=2;perform('dragon',t)}
    const text=mode===2?'A perfect finish! The dragon wants to dance.':
      'You sent it back! '+(order.length-turn)+' more to go.';
    return {at:drum.at.clone(),hz:calls[i],notes:mode===2?[1,1.5,2,2.5,3]:[1,1.5,2],text};
  }
  function touch({ray},t){
    if(!group.visible)return;
    const i=picked(ray,drums.map(q=>[q.at,.594]));
    if(i>=0)return mode===0?start(0,t,i):mode===2?choose(i%2,t):choose(i,t);
    if(mode===1&&cue.hand>.961&&picked(ray,[[cue.target,.311]])>=0)return choose(goal,t);
  }
  return {tick,touch,gamePlay:{title:'Dragon rally',choose,focus,
    get choices(){return [menu,patterns,show][mode]},
    get prompt(){
      if(mode===0)return 'How many times can you bounce the pearl back to the dragon?';
      if(mode===2)return 'Your rally is complete. Ask for a trick, or play another round.';
      return 'Tap the drum under the pearl to send it back. Beat '+(turn+1)+' of '+order.length+'.';
    }
  }};
}
