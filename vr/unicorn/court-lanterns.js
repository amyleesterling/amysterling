// Riddle lanterns hang from the first Moon Gate. Their bases clear the
// mounted route. A right answer turns the paper cut into a color picture.
import * as T from 'three';
import {texture} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=honey43';
import {picked} from './little-friends.js?v=honey43';
import {V,C,PI,TAU,sin,cos,max,min,s} from './court-plan.js?v=petals36';

const berry=C(0x7f1123),peach=C(0xfc3955),gold=C(0xf9a426),lemon=C(0xffdd87);
const jade=C(0x086c61),peacock=C(0x11897f);
const animals=['Butterfly','Rabbit','Koi','Panda','Crane','Squirrel'];
const questions=[
  'I had to be a caterpillar before I earned my wings. Who am I?',
  'Two long ears and a little puff of a tail. Who am I?',
  'I can swim in a coat of golden scales. Who am I?',
  'I have black patches around my eyes and love bamboo. Who am I?',
  'I have a red crown. I can stand on one long leg. Who am I?',
  'I hide acorns for the winter and carry my own fluffy umbrella. Who am I?'
];
const rounds=[
  [[0,1,2],[1,2,0]],[[3,4,5],[2,0,1]],[[2,5,1],[0,2,1]],[[4,0,3],[2,1,0]],
  [[1,4,0],[1,0,2]],[[3,2,5],[0,1,2]]
];
const ink='#351636',white='#fffdf1',blush='#f45060',leaf='#30ac79',marigold='#ff9824';
const centers=[V(-30.14,4.586,9.789),V(-30.14,5.379,8),V(-30.14,4.586,6.211)];
const w=448,h=256;
function draw(canvas,id,lit){
  const c=canvas.getContext('2d');
  const oval=(x,y,a,b,t=0,col=ink)=>{
    c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);c.fillStyle=col;c.fill();
  };
  const mark=(col,r,x,y,...more)=>{
    c.beginPath();c.moveTo(x,y);
    for(let i=0;i<more.length;i+=6)c.bezierCurveTo(...more.slice(i,i+6));
    if(r){c.strokeStyle=col;c.lineWidth=r;c.lineCap='round';c.stroke()}
    else{c.closePath();c.fillStyle=col;c.fill()}
  };
  const sky=c.createRadialGradient(w/2,h/2,38,w/2,h/2,189);
  sky.addColorStop(0,lit?'#ffd270':'#ffe293');
  sky.addColorStop(.52,lit?'#ffb250':'#ffb44b');
  sky.addColorStop(.81,lit?'#fa9840':'#d83921');sky.addColorStop(1,'#ae1934');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=8){c.fillStyle='#a331251c';c.fillRect(0,y,w,1)}
  c.save();c.translate(w*.5,h*.5);
  for(let k=-1;k<=1;k+=2){
    for(let j=-4;j<=4;j++){
      oval(146*k,25*j,17,7,.811*k,'#a6142d');
      oval(146*k,25*j,12,5,.811*k,'#ffcb4d');
    }
    for(let j=-4;j<=4;j++){
      oval(j*29,k*112,11,4,.11,'#e34717');oval(j*29,k*112,4,4,0,'#ffe99f');
    }
  }
  c.scale(1.063,1);
  const dye=col=>lit?col:ink;
  const eye=(x,y)=>{
    oval(x,y,9,11,0,lit?'#482644':'#ffe258');oval(x+2,y-3,3.4,3.4,0,lit?white:ink);
  };
  if(lit){c.shadowColor='#b43218';c.shadowBlur=2.883;c.shadowOffsetY=1.133}
  if(id===0){
    for(const k of [-1,1]){
      c.save();c.scale(k,1);
      oval(53,-32,38,72,.917);oval(41,38,34,51,-.709);
      oval(51,-36,31,57,.964,dye('#0cdaca'));oval(43,33,24,39,-.682,dye('#2776df'));
      oval(72,-51,13,23,1,dye(white));oval(52,47,11,14,0,dye('#ff9a12'));
      for(let j=0;j<3;j++)mark(ink,4,14,-2,21,-11,33,-23,74+14*j,-65+j*23);
      mark(ink,5,0,-33,0,-53,7,-81,25,-87);
      oval(27,-88,6,6);c.restore();
    }
    oval(0,-28,17,16);oval(0,14,11,49);
  }
  if(id===1){
    oval(-69,47,22,24,0,dye(white));
    oval(-22,38,54,47,-.633,dye('#ff975e'));
    oval(-33,55,31,31,0,dye('#ff7757'));
    oval(-20,76,43,13,0,dye(white));oval(39,75,24,13,0,dye(white));
    for(const d of [-1,1]){
      oval(26*d+14,-54,17,48,d*.314,dye(white));
      oval(26*d+14,-54,8,38,d*.314,dye('#ff8d99'));
    }
    oval(26,1,54,45,0,dye(white));
    eye(41,0);oval(76,7,8,6,0,dye(blush));oval(28,19,10,7,0,dye('#ff9aab'));
  }
  if(id===2){
    for(const d of [-1,1]){
      oval(-87,d*27,16,47,d*.689,dye(blush));
      oval(8,d*39,26,36,d*.703,dye(blush));
    }
    oval(15,0,82,52,0,dye(marigold));
    oval(12,27,62,23,0,dye('#ffd767'));
    for(let i=-2;i<=2;i++)for(let j=-2;j<2;j++)
      mark(dye('#c42622'),3,-3+17*j,15*i,-19+17*j,15*i,-17+17*j,15*i+16,-3+17*j,15*i+16);
    eye(66,-8);oval(95,6,9,6,0,dye(blush));
    for(let i=0;i<3;i++)oval(84+10*i,-43-14*i,8-i,8-i,0,dye('#37a9d5'));
  }
  if(id===3){
    oval(0,33,58,59);
    oval(0,38,39,45,0,dye(white));
    for(const d of [-1,1]){
      oval(d*52,-64,26,26);oval(d*51,37,25,39,d*.381);oval(d*39,71,29,23);
    }
    oval(0,-16,73,64,0,dye(white));
    for(const d of [-1,1]){
      oval(d*33,-13,19,24,-d*.427);
      oval(d*29,-16,10,12,0,lit?'#855041':'#ffe258');
      oval(d*29+2,-18,6,8);oval(d*30,-20,3,3,0,white);
    }
    oval(0,8,13,8);mark(ink,3,-12,19,-2,29,2,29,12,19);
    if(lit){oval(53,41,6,69,.27,leaf);oval(83,-6,29,9,-.731,leaf)}
  }
  if(id===4){
    mark(ink,6,-11,12,-13,42,-12,61,-11,89,-9,91,4,91,19,90);
    mark(ink,6,-14,14,-7,23,6,38,27,45,13,48,-13,48,-53,64);
    oval(-18,1,74,31,-.216);
    oval(-3,2,56,32,-.216,dye(white));
    mark(dye(white),23,23,7,78,-24,0,-69,50,-69);
    mark(ink,9,34,-4,76,-31,9,-67,47,-74);
    oval(49,-68,22,16);oval(51,-81,14,7,0,dye(blush));
    mark(dye(marigold),0,62,-71,84,-69,87,-67,114,-63,92,-57,80,-57,61,-61);
    oval(57,-70,4,4,0,lit?white:'#ffd284');
  }
  if(id===5){
    mark(dye(marigold),0,-14,58,-121,84,-132,-79,-59,-78,2,-84,14,-8,-47,-11,
      -81,-10,-62,38,-14,37);
    oval(11,38,47,49,0,dye('#bd4c28'));
    oval(36,32,27,44,0,dye('#ffe9ad'));
    oval(11,74,51,14);
    oval(16,-57,13,29,-.181);oval(61,-53,13,28,.279);
    oval(40,-26,45,39,0,dye(marigold));eye(56,-29);
    oval(84,-21,9,7);oval(71,18,18,24,0,dye('#873633'));oval(68,7,23,11,-.24);
  }
  c.restore();
}
function hanging(parent,low,i){
  const center=centers[i];
  const pivot=new T.Group();parent.add(pivot);pivot.position.copy(center);pivot.rotation.y=PI*.5;
  const silk=texture(w,h,()=>{});
  const paper=new Bed();
  for(const turn of [0,PI]){
    paper.sheet(low?18:28,10,(u,v)=>{
      const a=PI*(u-.5)+turn,r=.514+.191*sin(PI*v)+.008*cos(10*v*TAU);
      return [V(r*sin(a),1.12*(v-.5),r*cos(a)),gold];
    },false,true);
  }
  const light=new T.MeshBasicMaterial({map:silk,side:T.DoubleSide});
  const lamp=paper.build(pivot,'Riddle '+i,light);
  const seam=new Bed();
  const hook=3.491+Math.sqrt(3.211**2-(center.z-8)**2)-center.y;
  if(i!==1)seam.tube(t=>V(0,.57+(hook-.57)*t,0),.025,berry,gold,6,3);
  for(const d of [-1,1]){
    seam.tube(t=>V(.526*cos(TAU*t),.557*d,.526*sin(TAU*t)),.026,gold,lemon,7,25);
    seam.ellipse(V(0,d*.579,0),V(.546,.082,.539),berry,low?16:24,7);
    seam.ellipse(V(0,d*.643,0),V(.272,.061,.261),gold,low?14:21,6);
    seam.tube(t=>V(d*(.521+.193*sin(PI*t)),-.55+1.1*t,0),.016,gold,lemon,5,12);
  }
  seam.ellipse(V(0,-.729,0),V(.081,.095,.078),jade,9,6);
  for(let j=0;j<13;j++){
    const a=TAU*j/13;
    seam.tube(t=>V(.084*(1+t)*cos(a),-.778-.218*t,.079*(1+t)*sin(a)),
      t=>.013+.024*t*t,peacock,j%2?peach:gold,5,5);
  }
  seam.build(pivot,'Silk tassels',new T.MeshStandardMaterial({
    vertexColors:true,roughness:.383,metalness:.164,side:T.DoubleSide
  }));
  return {pivot,lit:false,silk,light,solved:-100,missed:-100};
}
function parade(parent,low){
  const count=low?99:177;
  const bulbs=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),count);
  parent.add(bulbs);bulbs.name='Glow worm parade';bulbs.frustumCulled=false;
  for(let j=0;j<count;j++)bulbs.setColorAt(j,C([0xfffbcc,0xffe474,0xa3fff8,0xff9955][j%4]));
  const m=new T.Matrix4();
  return (t,lamps,age)=>{
    bulbs.visible=lamps.some(q=>q.lit);
    if(!bulbs.visible)return;
    const tour=s(age,0,1.6)*(1-s(age,9.17,13.41));
    const chain=1-s(age,8.37,12.617);
    const end=min(1,age*.164);
    let n=0;
    for(let j=0;j<count;j++){
      const lamp=lamps[j%3];if(!lamp.lit)continue;
      const time=t-lamp.solved,shimmer=sin(4.817*t+j*2.131);
      const a=j*2.399+.81*t;
      const r=(.751+.28*shimmer)*s(time,0,1);
      const p=lamp.pivot.position;
      const v=(j/count+.131*t)%1;
      const arch=2*PI*(v-.5);
      const x=p.x+.313+.551*sin(1.219*a),y=p.y+r*cos(a),z=p.z+r*sin(a);
      const targetX=-30.14-(25.413*chain*end)*v+.71*cos(5*arch+2*t);
      const targetY=5.22+1.161*sin(3.11*arch+1.13*t)+.121*shimmer;
      const targetZ=8+2.317*sin(2*arch+t)-.173*shimmer;
      const k=tour*s(v,0,.081)*(1-s(v,.921,1));
      const size=(.027+.016*shimmer)*(1+tour)*s(time,0,.94);
      if(size<.008)continue;
      m.makeScale(size,size,size).setPosition(x+k*(targetX-x),y+k*(targetY-y),z+k*(targetZ-z));
      bulbs.setMatrixAt(n++,m);
    }
    bulbs.count=n;bulbs.instanceMatrix.needsUpdate=true;
  };
}
export function riddles(parent,{low},perform){
  const frame=new T.Group();parent.add(frame);frame.name='The riddle gate';
  const lamps=centers.map((p,i)=>hanging(frame,low,i)),fireflies=parade(frame,low);
  const tether=new T.Mesh(new T.CylinderGeometry(.023,.023,1,7),
    new T.MeshStandardMaterial({color:0xb65d1a,metalness:.36,roughness:.41}));
  tether.name='Swaying hook';frame.add(tether);
  const pin=V(-30.14,6.702,8),end=V(),axis=V(0,1,0),dir=V();
  let round=0,next=0,show=-150,ids,order;
  function reset(){
    [ids,order]=rounds[round];
    next=0;show=-150;
    for(const [i,q] of lamps.entries()){
      q.lit=false;q.solved=q.missed=-150;
      draw(q.silk.image,ids[i],false);q.silk.needsUpdate=true;
    }
  }
  reset();
  function tick(t,eye){
    frame.visible=eye.distanceToSquared(centers[1])<(low?33:51)**2;
    if(!frame.visible)return;
    for(const [i,q] of lamps.entries()){
      const mood=t-q.missed,happy=t-q.solved;
      const shine=s(happy,0,.441)*(1-s(happy,.641,1.491));
      const wiggle=sin(23*mood)*(1-s(mood,.061,.914));
      const turn=sin(t*1.11+i*2.312);
      q.pivot.rotation.set(.041*turn,PI*.5+.131*turn+.41*wiggle,.026*cos(t+i)+.064*wiggle,'YXZ');
      q.light.color.setScalar(1+.267*shine+.06*turn);
      q.pivot.scale.setScalar(1+.076*shine);
    }
    // The middle light swings out and up to make headroom for a
    // mounted visitor. Keep the tether at the keystone as it swings.
    const lift=s(eye.y,3.091,4.181)*(1-s(Math.abs(eye.x-pin.x),2.646,7.243));
    const a=lift*1.903;
    const center=lamps[1].pivot;
    center.position.set(pin.x+1.323*sin(a),pin.y-1.323*cos(a),pin.z);
    end.copy(center.position);end.y+=.561;
    dir.subVectors(end,pin);
    tether.scale.y=dir.length();tether.quaternion.setFromUnitVectors(axis,dir.normalize());
    tether.position.lerpVectors(pin,end,.5);
    fireflies(t,lamps,t-show);
  }
  function festival(t){
    show=t;return {...perform('moon',t),text:'The fireflies are leading a parade across the bridge!'};
  }
  function choose(i,t){
    const lamp=lamps[i];if(!lamp)return;
    const at=lamp.pivot.position.clone(),hz=392*[1,1.25,1.5][i];
    if(next===3){
      if(i===1)return festival(t);
      if(i===0)round=(round+1)%rounds.length;
      reset();return {at,hz,notes:[1,1.5],text:questions[ids[order[0]]]};
    }
    if(i!==order[next]){
      lamp.missed=t;
      return {at,hz:293.66,notes:[1,.889],text:lamp.lit?'That lantern is already lit.':'Try one of the other shadows.'};
    }
    next++;lamp.lit=true;lamp.solved=t;
    draw(lamp.silk.image,ids[i],true);lamp.silk.needsUpdate=true;
    if(next===3)return festival(t);
    return {at,hz,notes:[1,1.25,1.5,2],text:'You found the '+animals[ids[i]].toLowerCase()+'! A lantern lights up.'};
  }
  function touch({ray},t){
    if(!frame.visible)return;
    const i=picked(ray,lamps.map(q=>[q.pivot.position,.719]));
    if(i>=0)return choose(next===3?1:i,t);
  }
  return {tick,touch,gamePlay:{title:'Lantern riddles',choose,
    get choices(){return next===3?['More riddles','Firefly parade','Play again']:ids.map(i=>animals[i])},
    get prompt(){return next===3?'All three lanterns glow. Shall we meet more animals?':questions[ids[order[next]]]}
  }};
}
