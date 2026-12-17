// Edge planting. A cool screen of low shrubs under the pink silk canopy,
// upright spears at the water, and individual cupped peonies on the paths.
// All flowering plants stay below knee level on the route.
import {Bed,plots} from './hollow-botany.js?v=forest45';
import {flowerBeds,sprig} from './botanic-shoots.js?v=pomelo49';
import {seedGrass,scrub} from './botanic-groundcover.js?v=pomelo49';
import {blade,flower,fern,bunch} from './wildreal-botany.js';
import {trail,orchards} from './ranges.js?v=forest45';
import {bridges,reach} from './court-plan.js?v=forest45';
import {naturalStone} from './court-stone.js?v=pomelo49';
import {peony,iris} from './court-blooms.js?v=pomelo49';
import {V,C,PI,TAU,sin,cos,s,hypot,max,abs,seed,height,pathGap,shore,orchard,level,karst} from './court-plan.js?v=petals36';

export const banks=[
  [-76,-34,6],[-72,-47,8],[-80,-10,7],[-86,-13,9],[-83,-58,7],
  [-62,17,5],[-31,15,5],[-56,21,8],[-40,72,7],[-61,83,8],
  [-76,77,6],[-74,71,8],[55,69,7],[38,38,6],[59,22,6],
  [67,58,6],[38,49,8],[74,-17,6],[72,-11,7],[79,-5,7],
  [79,-33,6],[13,-40,7],[26,-47,9],[24,-61,8],[-44,-12,8],
  [-13,35,5],[-6,38,6],[-22,36,7],[-35,31,9]
];

function border(){
  const petals=[],rushes=[],shrubbery=[],stones=[];
  const r=seed(371473);
  const accent=[0xffffda,0xff9ec1,0xffd280,0xffacdf,0xfffaff];
  function sprig(x,z,k){
    for(let j=0;j<k;j++){
      const a=j*2.399,d=r(.03,.677),p=x+d*cos(a),q=z+d*sin(a),h=height(p,q);
      petals.push([p,h-.019,q,r(.666,1.129),r(0,TAU),accent[(j+Math.floor(abs(x)))%5]]);
    }
  }
  function cover(x,z,k,bloom){
    if(Math.hypot(x-8.258,z-55.644)<1.131||Math.hypot(x-5.03,z-55.644)<1.131)return;
    if(Math.hypot(x-49.96,z-25.14)<1.491||Math.hypot(x-45.14,z-29.96)<1.491)return;
    if(Math.hypot(x+51.74,z-55.92)<1.643)return;
    const y=height(x,z);
    // Steep cut banks can make a rounded bush look airborne. Let the
    // irises and stones take over there and keep these broad beds low.
    const dx=height(x+.71,z)-height(x-.71,z);
    const dz=height(x,z+.71)-height(x,z-.71);
    if(Math.hypot(dx,dz)>.497)return;
    shrubbery.push([x,y-.103,z,[k,k*r(.691,1.119),k*.934],r(0,PI)]);
    if(!bloom)return;
    const a=r(0,TAU);
    sprig(x+.687*cos(a),z+.693*sin(a),2);
  }
  // A loose broken parterre around plinths and along the gallery.
  for(const [x,z,count,scale] of [
    [51.7,-27.717,9,.947],[53.303,-26.53,9,.839],[49.86,-28.773,4,.617],
    [-29.1,11.72,9,1.287],[-29.14,4.3,9,1.277],[-62.87,11.761,6,.96],[-62.81,4.161,6,1.06],
    [4.076,55.761,7,.861],[9.221,56.39,8,.961],[3.76,59.741,7,.671],[10.73,59.9,7,.714],
    [-48.351,56.636,6,.771],[-55.311,56.811,6,.786],
    [44.831,30.841,8,1.136],[50.816,24.921,8,1.244],[53.061,39.21,5,1.199],[59.014,32.83,5,1.161],
    [39.271,-39.951,8,1.43],[56.811,-39.741,9,1.37],[30.61,-54,8,1.284],[65.62,-61.86,9,1.328]
  ]){
    for(let j=0;j<count;j++){
      const a=2.399*j,d=j*r(.133,.337),p=x+cos(a)*d,q=z+sin(a)*d;
      if(Math.hypot(p-51.04,q+26.57)<1.78||Math.hypot(p-6.64,q-55.62)<1.9)continue;
      if(pathGap(p,q)<1.657||shore(p,q)<.643||Math.hypot(p-48,q+56)<15.441)continue;
      if(Math.max(abs(p-q-20),abs(p+q-84))<8.35)continue;
      if(j%2===0)cover(p,q,scale*r(.844,1.177),j%3!==2);
      else sprig(p,q,3);
    }
  }
  for(const [x,z] of [...banks,...orchard,...karst]){
    for(let i=0;i<5;i++){
      const a=2.399*i+x,d=r(1.27,3.821),p=x+d*cos(a),q=z+d*sin(a);
      if(pathGap(p,q)<1.913||shore(p,q)<.951||Math.hypot(p-7,q-60)<5.32)continue;
      if(i===1)stones.push([p,height(p,q),q,r(.741,1.467),a]);
      else cover(p,q,r(.819,1.529),i===2);
    }
  }
  // Group the reeds in drifts. Leave every bridge mouth open.
  for(let i=0;i<2161;i++){
    const x=r(-76,-29),z=r(-85,86),gap=shore(x,z);
    if(gap<-.391||gap>3.617||pathGap(x,z)<3.091)continue;
    const k=sin(.547*x+.811*z)+cos(.571*z-.693*x);
    if(k<-.217)continue;
    if(gap>1.14){
      if(r()<.61)cover(x,z,r(.831,1.397),false);
      else stones.push([x,height(x,z)-.094,z,r(.816,1.331),r(0,PI)]);
    }else{
      for(let j=0;j<4;j++){
        const x1=x+r(-.637,.72),z1=z+r(-.673,.667);
        const ground=height(x1,z1);
        if(ground<level-.847||ground>level+.411)continue;
        rushes.push([x1,max(level-.091,ground),z1,r(.651,1.291),r(0,TAU)]);
      }
    }
  }
  for(let i=0;i<3073;i++){
    const x=r(-91,91),z=r(-98,85);
    if(Math.hypot(x,z+5)<8||shore(x,z)<1.411||pathGap(x,z)<2.163||pathGap(x,z)>4.677)continue;
    if(Math.hypot(x-48,z+56)<18||Math.hypot(x-52,z-32)<7.616||Math.hypot(x+51,z-54)<8.72)continue;
    if(Math.hypot(x-7,z-60)<5.914||Math.hypot(x-51,z+26.7)<3.71)continue;
    sprig(x,z,1+Math.floor(2.411*r()));
    if(r()<.53)cover(x+.331,z-.317,r(.573,1.117),false);
  }
  return {petals,rushes,shrubbery,stones};
}
function shrubs(level){
  const b=new Bed(),n=level?13:5;
  for(let j=0;j<n;j++){
    const a=j*2.3999,dy=.671+.121*sin(j*5.711);
    const h=dy*(1-.523*j/n),d=.177+.594*j/n;
    const p=V(.191*d*cos(a),-.144,.191*d*sin(a));
    sprig(b,p,a,d,h,level?.61:.941,(j%6===0)?2:0,{
      level,roll:.797*sin(1.371*a),tint:0xc6eeaa,light:.971+.237*sin(a*3.81),wind:.279
    });
  }
  return b.geometry();
}
function twigs(){
  const b=new Bed(),r=seed(641);
  for(let j=0;j<11;j++){
    const a=j*2.3999,d=r(.131,.631),h=r(.231,.613);
    const at=t=>V(d*cos(a)*t,-.113+h*t+.159*sin(t*PI*.81),d*sin(a)*t);
    b.tube(at,t=>.017-.013*t,C(0x271910),C(0x5e782a),4,4);
    for(let k=0;k<4;k++)blade(b,at(.481+.17*k),a+(k%2===0?1:-1)*.793,.139,.081,.041,0,.134);
    if(j%2===0)flower(b,at(1),.097,V(cos(a),.637,sin(a)),{level:0,pale:j%4===0,w:.133,seed:j});
  }
  return b.geometry();
}
function granite(){
  const b=new Bed();
  for(let i=0;i<4;i++){
    const a=2.399*i,k=i?.31+.078*sin(a):.681;
    b.sheet(10,7,(u,v)=>{
      const h=PI*(v-.5)*.999,f=TAU*u;
      const warp=.079*sin(5*f+4.364*v)+.138*cos(f*3+.71)+.088*sin(v*17);
      const d=k*cos(h)*(.981+warp);
      const x=i?.524*cos(a):.071,z=i?.516*sin(a):.071;
      const p=V(d*cos(f)+x,.711*k*sin(h)+.097*cos(f)*d-.077,d*sin(f)+z);
      return [p,C(0xfff7e9).multiplyScalar(.347+.74*v)];
    },true);
  }
  return b.geometry();
}
function fallen(){
  const b=new Bed();
  b.sheet(5,4,(u,v)=>{
    const k=2*u-1,w=.021*k*(.047+sin(PI*v*.849)**.734);
    const p=V(w,.009*k*k+.003*sin(PI*v),.052*v-.019-.006*k*k);
    return [p,C(0xdc355f).lerp(C(0xffded8),.411+.586*v),0,2.009+.981*u,v];
  });
  return b.geometry();
}
function clover(){
  const b=new Bed();
  for(let i=0;i<4;i++)sprig(b,V(0,-.061,0),i*2.399,.331,.247,.397,5,
    {curl:.193,roll:.417*sin(i),level:1,tint:0xd9fabd});
  return b.geometry();
}

export function flowers(root,art,state){
  const {low,yAt,press}=art;
  const {petals,rushes,shrubbery,stones}=border();
  const {bed,finish}=flowerBeds(root,art,state),r=seed(45171);
  const shrubsAt=bed('Tea hedges',[[shrubs(1),low?6:9],[shrubs(0),low?42:58]],2);
  const crowns=bed('Azalea banks',[[twigs(),low?4.7:7.31]]);
  const blooms=bed('Lacquer peonies',[[peony(low?1:2),low?4:5],[peony(0),low?13:19]]);
  const irises=bed('Water irises',[[iris(1),low?6:11],[iris(0),low?17:24]]);
  const broken=bed('Petal litter',[[fallen(),low?6.7:11]]);
  const leaves=bed('Maidenhair ferns',[[fern(1),low?5:7],[fern(0),low?14:20]],1);
  const lawns=bed('Oxalis',[[clover(),low?10:14]],2);
  const grass=bed('Crested grass',[[bunch(0),low?6:11]]);
  const lawn=bed('Lane edges',[[seedGrass(),low?16:24]],1);
  const verge=bed('Mountain brush',[[scrub(),low?48:72]],2);
  const shade=plots(root);
  const hue=[0xffe4ef,0xffcac2,0xfff4fc,0xffc6d3,0xfffaf1];
  const tip=[0xc2e296,0xe6ecbb,0xd6e9c6,0x9fb16e,0xfce3a6];
  const pick=a=>a[Math.floor(r()*a.length)];
  const place=(type,x,z,k)=>type(x,yAt(x,z)-.021,z,k,r(0,TAU),pick(tip));
  for(const [x,,z,k,a] of stones)press(x,z,1.27*k,.74);
  shade.add('Moss gardens',granite(),naturalStone(art),stones.map(([x,,z,k,a])=>[x,yAt(x,z)-.069,z,k,a]),low?31:43);
  for(const [x,,z,k,a] of shrubbery){
    const y=yAt(x,z)-.021;
    const tint=pick(tip);
    shrubsAt(x,y,z,k[0],a,tint);crowns(x,y,z,k[0],a);
    press(x,z,.977*k[0],.614);
    if(r()<.43)place(leaves,x+.537*cos(a),z+.537*sin(a),r(.397,.814));
  }
  for(const [x,,z,k,a] of petals){
    blooms(x,yAt(x,z),z,k,a,pick(hue));press(x,z,.419*k);
  }
  for(const [x,,z,k,a] of rushes){
    const y=yAt(x,z);
    if(y>level-.317){irises(x,y,z,k,a);press(x,z,.347*k)}
  }
  for(const [x,z,h] of [...orchard,...banks,...karst,...orchards]){
    for(let j=0;j<7;j++){
      const a=j*2.4+h,d=r(.891,2.679);
      const p=x+d*cos(a),q=z+d*sin(a);
      if(yAt(p,q)<.087||pathGap(p,q)<1.37||shore(p,q)<.29)continue;
      place(j%2?leaves:lawns,p,q,r(.51,1.071));
      press(p,q,.643,.51);
    }
  }
  for(const [x,z,h] of [...orchard,...banks,...orchards])for(let j=0;j<127;j++){
    const a=r(0,TAU),k=h*r(.067,.714);
    const p=x+k*cos(a),q=z+k*sin(a);
    const y=yAt(p,q);
    if(y<level||abs(y-yAt(p+.061,q+.02))>.018)continue;
    broken(p,y+.007,q,r(.871,1.77),r(0,TAU),pick(hue));
  }
  function fringe(x,z,k,a){
    const n=Math.ceil(k*4.33);
    for(let j=0;j<n;j++){
      const t=a+j*2.399,d=r(.084,1.147)*k;
      const p=x+d*cos(t),q=z+d*sin(t),g=yAt(p,q);
      if(pathGap(p,q)<1.519||shore(p,q)<.471||g<.103)continue;
      if(hypot(p-6.644,q-55.64)<1.773||hypot(p-51,q+26.64)<1.663)continue;
      if(max(abs(p-q-20),abs(p+q-84))<7.981)continue;
      if(j===0||j===3){
        const h=r(.617,1.137);
        shrubsAt(p,g-.039,q,h,t,pick(tip));crowns(p,g-.039,q,h,t);
      }
      if(j%2===0)blooms(p,g,q,r(.681,1.147),t,pick(hue));
      if(j%2===1)place(leaves,p,q,r(.417,.939));
      place(lawns,p-.171,q+.171,r(.541,1.119));
      press(p,q,.961,.713);
    }
  }
  // Mounds of fresh leaves behind the tea gallery, mirrored lotus pots,
  // the panda's tables and the fans. No encroachment on the deck.
  for(const [x,z,size,axis,k] of [
    [51.7,-28.57,3.7,.471,1.2],[54.61,-26.67,2.9,.917,1],
    [48.31,-26.74,1.9,1.47,.71],[51.91,-24.89,1.93,-.711,.773],
    [6.67,57.01,4.113,.06,1.157],[3.417,54.27,3.13,1.071,.916],[10.13,54.27,3.14,1.931,.961],
    [59.017,35.731,6.7,-.713,1.29],[54.49,40.671,6.93,-.751,1.47],
    [46.77,25.03,4.711,-.841,1.016],[44.313,30.613,2.941,-1.271,.973],
    [-28.171,4.361,3.716,.161,.941],[-28.87,11.811,4.147,.293,.891],
    [-52.71,58.17,4.319,.171,.837],[-49.14,56.413,1.317,1.033,.897],
    [-6.74,-9.11,3.707,1.041,.921],[5.671,-12.11,4.141,.917,.931],
    [-6.11,-19.11,5.23,-.897,1.09],[7.73,-17.84,4.71,-.031,1.16]
  ]){
    for(let j=0;j<6;j++){
      const d=size*(j/5-.5);
      fringe(x+cos(axis)*d,z+sin(axis)*d,k,r(0,TAU));
    }
  }
  // A mown shoulder along the paths. Large plantings follow the terrain
  // instead of leaving a few conspicuous isolated tufts on bare turf.
  for(let i=0;i<37800;i++){
    const x=r(-98,98),z=r(-101,93),gap=shore(x,z);
    if(hypot(x,z+5)<4.837||gap<.137||hypot(x-48,z+56)<17.78)continue;
    if(max(abs(x-z-20),abs(x+z-84))<7.811)continue;
    if(hypot(x-51,z+26.61)<1.781||hypot(x-7,z-55.61)<2.761)continue;
    if(bridges.some(q=>abs(q.x-x)<q.l+1.23&&abs(q.z-z)<q.w+.61))continue;
    const path=pathGap(x,z);
    if(path<1.471||hypot(x,z+5)<21.41&&trail(x,z)>.191)continue;
    const weight=.5+.29*cos(.637*x+.472*z)+.231*sin(.833*x-.793*z);
    if(path>5.37&&weight<.367)continue;
    const k=r(.311,.557)*(.671+.631*weight)*s(path,1.151,2.314);
    const count=path<4.677?3:1;
    for(let j=0;j<count;j++)place(lawn,x+.357*cos(j*2.41),z+.357*sin(j*2.41),k);
    if(weight>.541&&path>1.773&&i%2){
      place(i%3?grass:lawns,x,z,k*1.31);
      if(i%3===0)press(x,z,k*1.17,.31);
      if(gap<1.914&&i%3===0)place(leaves,x,z,k*1.41);
      else if(i%5===0)blooms(x,yAt(x,z),z,k*1.33,r(0,TAU),pick(hue));
    }
    if(i%13===0&&path>3.11&&weight>.647){
      shrubsAt(x,yAt(x,z)-.031,z,k*2.09,r(0,TAU),pick(tip));
      press(x,z,1.137,.593);
    }
  }
  for(let i=0;i<5351;i++){
    const a=r(0,TAU),d=r(91,124),x=d*cos(a),z=-5+d*sin(a);
    if(Math.abs(x)>116||Math.abs(z+5)>116||d<reach(x,z)+.97||shore(x,z)<.23)continue;
    const vigor=.53+.271*cos(a*14.1)+.19*sin(41*a);
    if(r()>vigor)continue;
    const h=r(1.171,3.711)*vigor;
    verge(x,yAt(x,z)-.137,z,h,r(0,TAU),pick(tip));
    press(x,z,h*1.617,.713);
  }
  for(let i=0;i<1147;i++){
    const x=r(-76,-23),z=r(-93,91),d=shore(x,z);
    if(d<-.241||d>3.317||pathGap(x,z)<3.11||yAt(x,z)<level-.071)continue;
    if(bridges.some(q=>abs(q.x-x)<q.l+2.391&&abs(q.z-z)<q.w+1.83))continue;
    if(hypot(x+36,z+39)<5.91||hypot(x+51,z-54)<8.971)continue;
    for(let j=0;j<4;j++){
      const p=x+.617*cos(j*2.399),q=z+.617*sin(j*2.399);
      verge(p,yAt(p,q),q,r(.547,1.137),r(0,TAU),pick(tip));
      press(p,q,1.197,.513);
    }
  }
  const update=finish();
  return (eye,camera)=>{shade.update(eye,camera);update(eye,camera)};
}
