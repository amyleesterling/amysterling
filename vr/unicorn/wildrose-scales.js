// A flour scale for the millers. The weights, measuring cups, pointer
// and moving pans all use the same count, including animated overshoots.
import * as T from 'three';
import {V,C,group,shadow,TAU} from '../cretaceous/field.js';
import {Bed} from './hollow-botany.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';
import {fur} from './wildrose-eyes.js?v=fawn44';
import {mouse} from './wildrose-mice.js?v=forest45';

const {PI,cos,sin,sqrt,abs,atan2,min,max,tanh}=Math;
const {smoothstep:s,lerp}=T.MathUtils;
const copper=C(0xb45519),gold=C(0xf5a42d),butter=C(0xffe697),oak=C(0x67312d),warm=C(0xa95a2c);
const cream=C(0xfff4db),flour=C(0xfffaf2),peach=C(0xe65254),sea=C(0x086668),night=C(0x172248);
const colors=[C(0xd81848),C(0x2297b9),C(0xea8118)],sides=[-1,1];
const seats=side=>V(1.861*side,.836,side===1?.083:-.143);
export const table=V(36.827,1.833,21.067),tableAngle=atan2(32-table.x,21-table.z);
const prompts=[['1 cup','2 cups','3 cups'],['Share rolls','Mill dance','Bake again']];
const goal=[4,6,7];

function ring(p,r,d=r){
  return t=>p.clone().add(V(r*cos(t*TAU),0,d*sin(t*TAU)));
}
function ringZ(p,r,d=r){
  return t=>p.clone().add(V(r*cos(t*TAU),d*sin(t*TAU),0));
}
function turn(b,p,stages,n=16){
  b.sheet(n,stages.length-1,(u,v)=>{
    const [r,h,color,d=r]=stages[Math.round((stages.length-1)*v)];
    return [p.clone().add(V(r*cos(u*TAU),h,d*sin(u*TAU))),color];
  },true);
}
function workbench(root,mat,low){
  const b=new Bed();
  for(const d of sides){
    for(const z of [-.467,.489]){
      const p=V(d*1.946,0,z);
      turn(b,p,[[.132,-.456,oak],[.134,.144,oak],[.168,.179,copper],[.149,.219,butter],[.108,.361,sea],
        [.161,.479,sea],[.151,.583,gold],[.182,.641,butter]],12);
      b.tube(t=>p.clone().add(V(-d*1.957*t,.271,0)),.07,oak,warm,6,6);
    }
  }
  function top(t,w){
    const a=t*TAU,r=cos(a),q=sin(a);
    return V(2.376*Math.sign(r)*abs(r)**.429,.737,.873*Math.sign(q)*abs(q)**.568).multiplyScalar(w);
  }
  b.sheet(48,6,(u,v)=>{
    const [w,y,tint]=[[0,.559,oak],[.987,.551,oak],[.987,.607,sea],[.993,.68,sea],[1.012,.731,gold],
      [.979,.806,butter],[0,.806,warm]][Math.round(v*6)];
    return [top(u,w).setY(y),tint];
  },true);
  for(let j=0;j<30;j++){
    const p=top(j/30,.999).setY(.647);
    b.ellipse(p,V(.031,.031,.031),butter,6,4);
  }
  for(const d of sides){
    const p=seats(d);
    b.ellipse(p,V(.432,.057,.399),sea,15,6);
    b.tube(ring(p,.418,.407),.02,gold,butter,5,19);
    const pos=V(d*1.258,.811,.472);
    b.ellipse(pos,V(.216,.162,.217),copper,10,6);
    for(let j=0;j<13;j++){
      const angle=j*2.399;
      const seed=pos.clone().add(V(.183*cos(angle),.126+.113*sin(angle),.151*sin(angle)));
      b.tube(t=>pos.clone().lerp(seed,t),.023,gold,butter,5,4);
      b.ellipse(seed,V(.041,.043,.037),cream,7,5);
    }
  }
  // Brass column, fluted base and a sunburst pointer.
  const pivot=V(0,.811,-.223);
  turn(b,pivot,[[.374,0,oak],[.364,.073,gold],[.232,.098,butter],[.178,.216,sea],[.092,.344,gold],
    [.083,1.492,butter],[.126,1.538,copper],[.167,1.771,sea],[.098,1.881,copper],[.091,1.94,butter],[.004,2.09,gold]]);
  b.ellipse(V(0,2.916,-.223),V(.132,.131,.126),gold,13,8);
  for(let j=0;j<8;j++){
    const a=TAU*j/8;
    b.tube(t=>V((.096+.11*t)*sin(a),2.916+(.096+.11*t)*cos(a),-.234),t=>.037-.034*t,gold,butter,5,4);
  }
  const center=V(0,2.346,.032);
  b.ellipse(center,V(.246,.244,.103),night,16,9);
  b.tube(ringZ(V(0,2.346,.117),.249),.037,copper,butter,7,24);
  for(let j=-3;j<=3;j++){
    const a=j*.302;
    b.tube(t=>V((.19+.041*t)*sin(a),2.346+(.19+.041*t)*cos(a),.136),
      j===0?.026:.011,j===0?peach:gold,cream,5,3);
  }
  b.build(root,'Millwright’s table',mat);
  shadow(root,0,-.013,.18,5.377,2.977,.471);
}
const digits=[
  [[.36,.416],[0,.568],[-.346,.36],[-.346,-.326],[0,-.587],[.36,-.33],[.36,.416]],
  [[-.263,.326],[.023,.542],[.023,-.546]],
  [[-.321,.331],[0,.568],[.326,.367],[.183,.01],[-.331,-.537],[.351,-.537]],
  [[-.324,.37],[0,.563],[.341,.327],[.198,.087],[-.013,.021],[.229,-.071],[.342,-.323],[0,-.554],[-.334,-.359]],
  [[.153,-.562],[.153,.573],[-.402,-.146],[.373,-.146]],
  [[.311,.531],[-.296,.531],[-.296,.063],[.189,.052],[.324,-.214],[.203,-.477],[-.107,-.56],[-.334,-.39]],
  [[.263,.412],[.039,.549],[-.263,.313],[-.319,-.327],[-.037,-.551],[.306,-.374],[.233,-.031],[-.046,.046],[-.283,-.081]],
  [[-.36,.536],[.369,.536],[-.193,-.537]],
  [[0,.031],[-.334,.268],[0,.553],[.313,.311],[0,.031],[-.343,-.237],[0,-.55],[.346,-.294],[0,.031]],
  [[-.277,-.39],[-.001,-.542],[.29,-.294],[.309,.286],[.016,.56],[-.305,.35],[-.211,.02],[.048,-.06],[.311,.067]]
];
function numerals(){
  return digits.map((d,i)=>{
    const b=new Bed();
    const path=new T.CatmullRomCurve3(d.map(([x,y])=>V(x,y,0)),false,'catmullrom',[1,2,4,5,7].includes(i)?.01:.573);
    b.tube(t=>path.getPoint(t),.104,cream,flour,6,i===1?8:26);
    for(const u of [0,1])b.ellipse(path.getPoint(u),V(.103,.101,.094),cream,7,5);
    return b.geometry();
  });
}
function scale(root,mat,glyphs){
  const beams=group(root,0,2.346,-.041),lever=new Bed();
  beams.name='Working scale';
  const point=t=>V((t-.5)*1.816,.048*sin(PI*t),0);
  lever.tube(point,.066,copper,butter,10,21);
  for(const d of sides){
    lever.tube(t=>V(d*(.092+.803*t),.196*sin(PI*t)+.096-.097*t,0),.022,gold,butter,7,11);
    lever.ellipse(V(d*.91,0,0),V(.099,.101,.101),gold,10,7);
  }
  lever.build(beams,'Brass lever',mat);
  const needle=new Bed();
  needle.tube(t=>V(0,-.098+.324*t,0),t=>.031-.027*t,peach,butter,7,6);
  needle.ellipse(V(),V(.057,.056,.028),peach,8,5);
  const pointer=needle.build(root,'Weight needle',mat);pointer.position.set(0,2.346,.167);
  const pans=sides.map(d=>{
    const pan=group(beams,.914*d);
    pan.name=d===1?'Flour pan':'Weight pan';
    const b=new Bed(),center=V(0,-.699,0);
    turn(b,center,[[.017,-.159,oak],[.279,-.144,copper],[.378,-.037,gold],[.397,.023,butter],
      [.39,.046,gold],[.331,.037,copper],[.076,-.057,oak]]);
    b.tube(ring(center,.39),.025,copper,butter,6,23);
    for(let j=0;j<3;j++){
      const a=TAU*j/3-PI*.5;
      b.tube(t=>V(.399*t*cos(a),-.667*t,.399*t*sin(a)),.012,gold,butter,5,4);
    }
    if(d<0){
      turn(b,center,[[.221,-.061,sea],[.237,.033,sea],[.231,.106,gold],[.166,.191,sea],
        [.062,.261,sea],[.06,.302,butter],[.003,.327,copper]]);
      b.tube(ringZ(center.clone().add(V(0,.381,0)),.077),.021,gold,butter,6,16);
    }
    const label=V(0,-.675,.416);
    b.ellipse(label,V(.176,.192,.056),night,15,8);
    b.tube(ringZ(label,.186,.193),.019,gold,butter,6,19);
    b.build(pan,d===1?'Measuring bowl':'Target weight',mat);
    const number=new T.Mesh(glyphs[0],mat);
    number.name=d===1?'Cups added':'Cups needed';
    number.position.copy(label).add(V(0,0,.061));number.scale.setScalar(.214);pan.add(number);
    return {pan,number};
  });
  const b=new Bed();
  b.ellipse(V(),V(.343,.147,.343),(_,v)=>cream.clone().lerp(flour,v),16,10);
  const heap=b.build(pans[1].pan,'Measured flour',mat);heap.position.set(0,-.681,0);
  return {pans,beams,pointer,heap};
}
function utensils(root,mat,glyphs){
  return colors.map((color,i)=>{
    const p=V(.719*(i-1),.917,.678);
    const b=new Bed();
    const stages=[[.073,-.098,oak],[.182,-.078,color],[.21,.161,color],[.197,.186,butter],[.159,.17,gold]];
    turn(b,V(),stages);
    b.tube(t=>V(.167+.126*sin(PI*t),.06+.113*cos(t*PI),0),.029,color,butter,6,14);
    b.ellipse(V(0,.151,0),V(.201,.091,.201),flour,14,7);
    b.tube(ring(V(0,-.047,0),.193),.013,gold,cream,5,17);
    b.ellipse(V(0,.04,.194),V(.113,.123,.036),night,10,6);
    const cup=b.build(root,'Cup '+(i+1),mat);cup.position.copy(p);
    const sign=new T.Mesh(glyphs[i+1],mat);
    sign.scale.setScalar(.156);sign.position.set(0,.043,.236);cup.add(sign);
    return {p,cup,at:V()};
  });
}
function rolls(root,mat){
  const bread=new Bed();
  bread.ellipse(V(),V(.183,.134,.161),(_,v)=>butter.clone().lerp(C(0xad461d),v**1.68),18,10);
  for(let j=-1;j<=1;j++){
    bread.tube(t=>{
      const a=(t-.5)*1.981;
      return V(.083*j+.016*sin(a),.138*cos(a)*(1-.097*j*j),.159*sin(a));
    },.014,butter,cream,6,9);
  }
  const g=bread.geometry();
  return [0,1,2].map(i=>{
    const roll=new T.Mesh(g,mat);roll.name='Honey roll '+i;root.add(roll);return roll;
  });
}
const pause=(t,start,up,stop,end)=>s(t,start,up)*(1-s(t,stop,end));
export function scales(parent,{low},state,perform){
  const root=group(parent,...table.toArray());root.rotation.y=tableAngle;root.name='The mill mice';
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.412}),coat=fur();
  const glyphs=numerals();
  // Keep every display shape reachable by the realm's teardown pass,
  // even the digits that were only shown for a fraction of a second.
  const library=group(root);library.visible=false;
  for(const g of glyphs)library.add(new T.Mesh(g,mat));
  workbench(root,mat,low);
  const {pans,beams,pointer,heap}=scale(root,mat,glyphs);
  const bowls=utensils(root,mat,glyphs);
  const mice=sides.map(d=>{
    const q=mouse(root,d,low,coat);q.mesh.position.copy(seats(d));q.mesh.rotation.y=-d*.267;
    shadow(root,q.mesh.position.x,.816,q.mesh.position.z,.917,.756,.427);
    return {...q,face:V(),snout:V(),touched:-100};
  });
  const loaves=rolls(root,mat);
  const clouds=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xfff8e6}),43);
  clouds.name='Puffs of flour';clouds.frustumCulled=false;root.add(clouds);
  const matrix=new T.Matrix4(),target=V(),loaf=V(),panWorld=V();
  let baked=0,count=0,spoon=-1,last=-100,old=0,over=0,matched=-100,share=-100,dance=-100,next=0;
  let hint='Balance the pans. Start with four cups of flour on the right.';
  function tick(t,eye){
    root.visible=table.distanceToSquared(eye)<(low?24:35)**2;
    if(!root.visible)return;
    const age=t-last,roll=t-matched;
    const pouring=pause(age,.013,.691,1.081,1.741);
    const excess=over>0?s(age,1.383,1.871):0;
    const delivery=last>0?s(age,.726,1.066):1;
    const round=matched===last&&roll<2.69?baked-1:baked;
    const balance=round>=goal.length;
    const targetNum=goal[min(2,max(0,round))];
    const value=balance?targetNum:round!==baked?lerp(old,targetNum,delivery):
      matched===last?count:lerp(old,count+over,delivery)-over*excess;
    const skew=tanh((targetNum-value)*.421)*.169;
    const bounce=.023*sin(age*18.71)*pause(age,.75,.89,1.412,1.781);
    beams.rotation.z=skew+bounce;
    pointer.rotation.z=-4.374*beams.rotation.z;
    for(const [i,q] of pans.entries()){
      q.pan.rotation.z=-beams.rotation.z+.026*sin(age*13.46)*pause(age,.724,1.027,1.312,1.931);
      q.number.geometry=glyphs[i?min(9,Math.round(value)):targetNum];
    }
    heap.visible=value>.082;heap.scale.y=.456+.203*value;
    pans[1].pan.getWorldPosition(panWorld);
    target.copy(panWorld);root.worldToLocal(target);
    target.add(V(-.236,-.196,.18));
    for(const [i,q] of bowls.entries()){
      const f=spoon===i?pouring:0;
      q.cup.position.copy(q.p).lerp(target,f);
      q.cup.position.y+=.537*sin(PI*f);
      q.cup.position.z+=.366*sin(PI*f);
      q.cup.rotation.z=-1.943*(spoon===i?pause(age,.532,.876,1.041,1.27):0);
      q.cup.getWorldPosition(q.at);
    }
    let particles=0;
    if(age<1.836&&age>.612)for(let j=0;j<43;j++){
      const u=(age-.651-.393*j/43)/.614;
      if(u<=0||u>=1)continue;
      const size=.033*sin(u*PI)**.71;
      matrix.makeScale(size,size,size);
      matrix.setPosition(target.x+.181+.206*u*cos(j*7.132),target.y-.504*u*u,target.z+.076*u*sin(6.419*j));
      clouds.setMatrixAt(particles++,matrix);
    }
    clouds.count=particles;clouds.visible=particles>0;clouds.instanceMatrix.needsUpdate=true;
    const danceAge=t-dance,sharing=t-share;
    const applause=pause(roll,1.091,1.43,2.517,3.334);
    for(const [i,q] of mice.entries()){
      const d=i*2-1,a=t+d*.311;
      const bop=pause(danceAge,0,.274,5.847,6.438);
      const take=pause(sharing,.866+.173*i,1.514,3.426,4.497);
      const hello=pause(t-q.touched,0,.363,1.411,2.219);
      const action=pause(age,.376,.896,1.614,2.251);
      q.pose(a,{turn:-.137*d-.194*d*action,nod:.164*action+.126*sin(t*8.13)*bop,
        cheer:max(applause,bop),wave:hello,eat:take,peek:action*(over?1:.423),
        blink:max(hello*.74,take*.934,s(cos(a*1.467+.407*sin(a*2.64)),.977,.999))});
      q.mesh.position.y=.836+.211*bop*max(0,sin(7.61*a));
      q.head.getWorldPosition(q.face);
      q.snout.set(0,-.207,.531);q.head.localToWorld(q.snout);
    }
    for(const [i,bun] of loaves.entries()){
      const fresh=i===baked-1;
      bun.visible=i<baked&&(!fresh||roll>1.117);
      if(!bun.visible)continue;
      const drift=fresh?1-s(roll,1.088,2.681):0;
      const eat=i===1?0:pause(sharing,.164,1.087,3.652,4.812);
      const q=mice[i===0?0:1];
      loaf.copy(q.snout);root.worldToLocal(loaf);
      bun.position.set((i-1)*.404,1.196+.043*cos(t*2.67+i),.378);
      if(drift){
        bun.position.lerp(target,drift);
        bun.position.y+=sin(PI*drift)*.341;
      }
      bun.position.lerp(loaf,eat);
      bun.rotation.set(-.131,.217*cos(t*2.83+i),.13*sin(4.731*t)*eat);
      bun.scale.setScalar((1-drift*.77)*(1-.371*eat));
    }
  }
  const reply=(hz,text=hint)=>({at:table.clone().add(V(0,1.81,0)),text,hz,notes:[1,1.5,1.26]});
  function choose(i,t){
    if(!Number.isInteger(i)||i<0||i>2)return;
    if(t<next)return {text:'Watch the needle while the flour settles.'};
    if(baked===3){
      if(i===0){share=t;next=t+4.887;hint='One for Nib, one for Tansy, and one for you!'}
      if(i===1){perform('mill',t);dance=t;next=t+6.34;hint='The wheel is turning. The mice are dancing!'}
      if(i===2){
        baked=count=old=over=0;spoon=-1;last=matched=-100;
        hint='Ready for a new batch? Weigh out four cups.';
      }
      return reply(i===1?440:523);
    }
    if(last<0)perform('mill',t);
    const cups=i+1,left=goal[baked]-count;
    old=count;last=t;spoon=i;over=0;next=t+1.687;
    if(cups>left){
      over=cups;next=t+2.116;
      hint='Too much! The mice scooped it back. Add '+left+(left===1?' cup.':' cups.');
    }else if(cups===left){
      matched=t;next=t+2.747;baked++;count=0;
      hint=baked===3?'Three warm rolls! Who gets the first bite?':
        'Balanced! Now weigh out '+goal[baked]+' cups for the next roll.';
      return reply(731);
    }else{
      count+=cups;
      const need=left-cups;
      hint=count+' of '+goal[baked]+'. Add '+need+' more '+(need===1?'cup.':'cups.');
    }
    return reply(over>0?293:392+72*i);
  }
  function touch({ray},t){
    if(!root.visible)return;
    const m=picked(ray,mice.map(q=>[q.face,.39]));
    if(m>=0){
      mice[m].touched=t;
      return reply(m?659:523,mice[m].mesh.name+' waves a floury paw!');
    }
    const n=picked(ray,bowls.map(q=>[q.at,.261]));
    if(n>=0&&baked<3)return choose(n,t);
    if(baked===3&&picked(ray,loaves.map(b=>[b.getWorldPosition(V()),.211]))>=0)return choose(0,t);
  }
  return {tick,touch,gamePlay:{title:'Mill mice',choose,get choices(){return prompts[baked===3?1:0]},get prompt(){return hint}}};
}
