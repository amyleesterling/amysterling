import * as T from 'three';
import {blossomTrees} from './sakura.js?v=petals36';
import {Bed,plots,softPetals} from './hollow-botany.js?v=honey43';
import {V,C,sin,cos,PI,TAU,hypot,min,max,abs,s,lerp,seed,ground,pathGap,bank,cherries,firs,course} from './wildrose-plan.js?v=falls11';

const dark=C(0x113f39),fern=C(0x599644),lime=C(0xaace62),fir=C(0x2b6855),gold=C(0xfeb74a);
const white=C(0xfff2ea),pink=C(0xff8db6),red=C(0xd52869),heart=C(0x96184b),wood=C(0x684235);
export function rose(b,p,r,normal,pale=false,detail=0){
  const axis=V(0,1,0);
  if(abs(normal.y)>.84)axis.set(1,0,0);
  const east=normal.clone().cross(axis).normalize(),up=east.clone().cross(normal).normalize();
  for(let layer=0;layer<=(detail?1:0);layer++){
    for(let j=0;j<5;j++){
      const a=TAU*j/5+.71*layer;
      const out=east.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a));
      const across=east.clone().multiplyScalar(-sin(a)).addScaledVector(up,cos(a));
      b.sheet(detail?5:2,detail?5:3,(u,v)=>{
        const d=r*(.037+v*(.91-.231*layer))*(1-.071*(1-abs(u-.5)*2)**7*v**3);
        const width=r*(u-.5)*(1.073-.316*layer)*(.067+sin(PI*v)**.553);
        const height=r*v*(.217+.37*layer)+.37*abs(width)+.067*r*sin(v*PI);
        const pt=p.clone().addScaledVector(out,d).addScaledVector(across,width).addScaledVector(normal,height);
        const col=(pale?pink:red).clone().lerp(pale?white:pink,.17+.83*s(v,.031,.86));
        return [pt,col,.41];
      });
    }
  }
  const stamen=p.clone().addScaledVector(normal,r*.269);
  b.ellipse(stamen,V(.183,.183,.183).multiplyScalar(r),gold,detail?8:5,detail?5:3,.41);
  if(detail)for(let i=0;i<9;i++){
    const a=i*TAU/9;
    const pt=stamen.clone().addScaledVector(east,.168*r*cos(a)).addScaledVector(up,.168*r*sin(a)).addScaledVector(normal,.137*r);
    b.ellipse(pt,V(.037,.043,.036).multiplyScalar(r),white,5,3,.41);
  }
}

function briar(detail){
  const b=new Bed();
  b.tube(t=>V(.127*t*t,.981*t-.061,.103*sin(PI*t)),t=>.029-.018*t,dark,fern,5,6,.41);
  for(let j=0;j<6;j++){
    const a=j*2.4,t=.159+j*.101;
    b.leaf(V(.127*t*t,t-.07,.103*sin(t*PI)),a,.296,.198,.113,dark,fern,.41,detail?4:2);
  }
  rose(b,V(.124,.931,0),.263,V(.151,.721,.681).normalize(),false,detail);
  return b.geometry();
}
function grass(){
  const b=new Bed();
  for(let i=0;i<11;i++){
    const a=2.399*i,r=.417+.28*cos(a*5),h=.86+.286*sin(a*3.4);
    b.sheet(1,3,(u,v)=>{
      const w=(u-.5)*.123*(1-.971*v**3),d=r*(.17+.81*v**1.71);
      return [V(d*cos(a)-w*sin(a),v*h-.11,d*sin(a)+w*cos(a)),dark.clone().lerp(lime,.19+.71*v),v*v*.62];
    });
  }
  return b.geometry();
}
function frond(low){
  const b=new Bed();
  for(let k=0;k<(low?4:6);k++){
    const a=2.399*k,dx=cos(a),dz=sin(a),w=.63+.27*sin(4*a),h=.5+.39*cos(5*a);
    const stalk=t=>V(t*w*dx,t*h+.257*sin(t*PI)-.067,t*w*dz);
    b.tube(stalk,t=>.017-.011*t,dark,lime,3,5,.31);
    for(let j=0;j<7;j++){
      const t=.19+.103*j;
      for(const sign of [-1,1]){
        const r=.096+.137*cos(t*1.57);
        b.sheet(1,2,(u,v)=>{
          const q=v*r*.63+(u-.5)*.064*sin(PI*v);
          const p=stalk(t).add(V(dx*q-dz*r*v*sign,.077*v,dz*q+dx*r*v*sign));
          return [p,fern.clone().lerp(lime,v*.51+.21*t),.31*t];
        });
      }
    }
  }
  return b.geometry();
}
export function foxglove(low){
  const b=new Bed(),violet=C(0x853587);
  b.tube(t=>V(.067*sin(t*PI),-.065+t,0),t=>.026-.016*t,dark,fern,5,7,.42);
  for(let j=0;j<4;j++)b.leaf(V(0,.031+j*.049,0),j*2.4,.29,.13,.054,dark,lime,.23,4);
  for(let j=0;j<13;j++){
    const a=j*2.399,h=.38+j*.042;
    b.sheet(low?5:7,4,(u,v)=>{
      const t=u*TAU,w=.059*(.58+sin(PI*v*.76)*.46)*(1-.033*j);
      const r=.151*v;
      const p=V(.067*sin(h*PI)+r*cos(a)-w*sin(a)*sin(t),h-.115*v*v+w*cos(t),r*sin(a)+w*cos(a)*sin(t));
      return [p,violet.clone().lerp(pink,.52*v).lerp(white,v**8),h*.42];
    },true);
  }
  return b.geometry();
}
function distantFir(low){
  const b=new Bed(),r=seed(864312);
  b.tube(t=>V(0,t,0),t=>.033-.031*t,wood,wood,6,3);
  const layers=low?7:10;
  for(let j=0;j<layers;j++){
    const y=.251+.731*j/layers,w=.21*(1-.67*j/layers);
    b.sheet(low?19:31,low?1:2,(u,v)=>{
      const a=TAU*(u+.071*j);
      const d=w*(1-.847*v)*(.832+.253*cos(u*PI*(low?16:28))+.176*sin(8*a));
      const pt=V(d*cos(a),y+.091*v-.36*d+.021*cos(a*11),d*sin(a));
      return [pt,dark.clone().lerp(fir,(.31+.5*v)*r(.81,1.317)).lerp(lime,.184*y)];
    },true);
  }
  return b.geometry();
}
function curtains(parent,art,state,batch,rand){
  const b=new Bed();
  const strand=t=>V(.074*sin(t*7),-t,.052*sin(t*11));
  b.tube(strand,t=>.023-.018*t,dark,fern,4,7,.29);
  for(let j=0;j<21;j++){
    const t=.038+j*.043,a=2.4*j,r=.041+.061*(1-t);
    const p=strand(t).add(V(r*.84*cos(a),-.016,r*.84*sin(a)));
    const color=j<5?fern:C(0xad65c9).lerp(pink,.031*j);
    b.ellipse(p,V(r*.62,r*.923,r*.593),color,5,3,.29*t);
  }
  const poses=[];
  for(const [x,y,z,w] of [[-5.91,6.31,-18.03,5.21],[-53,16.18,-29.87,10.7],[course(-57),13.43,-60.38,17.61]]){
    const count=Math.round(w*2.3);
    for(let i=0;i<count;i++)poses.push([x+(i/count-.5)*w,y,z+rand(-.317,.21),rand(1.21,3.24),rand(0,TAU),i%2?0xffd9ff:0xbcceff]);
  }
  const crown=new Bed();
  for(const [x,y,z,w] of [[-5.91,6.31,-18.03,5.21],[-53,16.18,-29.87,10.7],[course(-57),13.43,-60.38,17.61]]){
    const path=t=>V(x+w*(t-.5),y+.094*sin(t*14),z-.126+.162*cos(t*8));
    crown.tube(path,t=>.119+.041*sin(31*t),wood,fern,7,19);
    for(let j=0;j<Math.round(w*5);j++){
      const p=path(rand()),h=rand(.17,.741);
      crown.leaf(p,j*2.4,.697,h,.21,dark,lime,.19,5);
      if(j%4===0)rose(crown,p,.217,V(.133,.797,.59),j%3===0,0);
    }
  }
  crown.build(parent,'Ferns over the spray',softPetals(state.clock));
  batch.add('Wisteria at the falls',b.geometry(),softPetals(state.clock),poses,art.low?24:37);
}

export function woods(parent,art,state){
  const {bark,fir:pine,tree,low}=art,rand=seed(11267),batch=plots(parent);
  const orchard=cherries.map(([x,z,h])=>[x,ground(x,z)-.057,z,h,rand(0,TAU)]);
  const canopy=bark?blossomTrees(parent,bark,orchard,low):()=>{};
  const asset=(pine||tree).scene.getObjectByProperty('isMesh',true),g=asset.geometry.clone();
  g.computeBoundingBox();
  const center=g.boundingBox.getCenter(V()),k=1/g.boundingBox.getSize(V()).y;
  g.translate(-center.x,-g.boundingBox.min.y,-center.z);g.scale(k,k,k);
  const pines=firs.map(([x,z,h])=>[x,ground(x,z)-.297,z,h,rand(0,TAU),0xd9fffb]);
  const switchAt=low?17:25;
  const needles=asset.material.clone();
  // The same branch scan carries snow in Frost Hollow. Here each
  // bright patch is a spring bud and the sheltered fronds stay deep green.
  needles.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float bud=smoothstep(.19,.87,diffuseColor.b);
      vec3 spring=mix(vec3(.018,.104,.074),vec3(.161,.327,.126),bud);
      spring*=.72+.41*diffuseColor.r;
      diffuseColor.rgb=mix(diffuseColor.rgb*.731,spring,smoothstep(.067,.26,diffuseColor.b));`);
  };
  batch.add('River firs',g,needles,pines,switchAt);
  const far=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.93});
  batch.add('Pine ridges',distantFir(low),far,pines,low?49:68,switchAt);

  const grasses=[],ferns=[],roses=[],bells=[];
  const petals=softPetals(state.clock);
  function scatter(x,z,h,roll){
    const y=ground(x,z);
    const setup=[x,y-.018,z,h,rand(0,TAU)];
    if(roll<.12)ferns.push(setup);
    else if(roll<.263)roses.push(setup);
    else if(roll<.319)bells.push(setup);
    else grasses.push(setup);
  }
  for(let i=0;i<(low?18072:24671);i++){
    const x=rand(-78,78),z=rand(-83,73),d=hypot(x,z+5);
    if(d<5.84||bank(x,z)<.93||pathGap(x,z)<1.13)continue;
    if(abs(x+13)<9&&z<-60&&z>-71||hypot(x-44,z-20)<5.51||hypot(x+46,z-32)<4.03)continue;
    const weight=.31*cos(.63*x+.73*z)+.24*sin(.381*x-.33*z);
    scatter(x,z,max(.181,rand(.27,.671)+.39*weight),rand()-.19*weight);
  }
  for(let i=0;i<(low?439:861);i++){
    const a=2.399*i,r=rand(1,9.36),x=r*cos(a),z=r*sin(a)-5;
    if(bank(x,z)<.88)continue;
    const height=rand(.083,.217)+s(r,3.91,6.99)*rand(.11,.75);
    scatter(x,z,height,rand()-.072);
  }
  for(let i=0;i<(low?71:106);i++){
    const a=i*2.399,d=rand(3.83,5.54);
    const x=-46+d*cos(a),z=32+d*sin(a);
    if(z<31&&x>-49.63&&x<-41.73)continue;
    bells.push([x,ground(x,z)-.08,z,rand(.59,1.54),a,0xffceff]);
  }
  for(let i=0;i<93;i++){
    const x=rand(-49.4,-41),z=rand(26.1,29.4);
    scatter(x,z,rand(.171,.36),rand());
  }
  batch.add('Violet spires',foxglove(low),petals,bells,low?10:16);
  batch.add('Lady ferns',frond(low),petals,ferns,low?11:16);
  batch.add('Wild roses',briar(false),petals,roses,low?13:19);
  batch.add('Riverside rushes',grass(),petals,grasses,low?11:15);
  curtains(parent,art,state,batch,rand);
  // Keep Thistledown's ear tips above the flowers but let the whole
  // briar bed part and settle low as the foal trots out.
  const shield=new T.Group();shield.position.set(2.68,0,-6.639);
  shield.name='Thistledown’s hiding place';parent.add(shield);
  const hiding=new Bed();
  for(let i=0;i<(low?43:61);i++){
    const x=rand(-.917,1.071),z=rand(-.37,.451);
    const h=rand(.241,.406)+.269*s(abs(x),.314,.736);
    const point=V(x,h,z);
    hiding.leaf(V(x,-.031,z),i*2.4,.19,.236,.097,dark,fern,.17,4);
    hiding.tube(t=>V(x+.094*sin(t*PI),-.067+t*(h+.067),z),t=>.021-.009*t,dark,fern,4,4,.41);
    for(let j=0;j<4;j++)hiding.leaf(V(x,.061+j*.041,z),j*2.4+i,.291,.17,.081,dark,lime,.31,3);
    rose(hiding,point,rand(.111,.172),V(rand(-.37,.37),.63,.861).normalize(),i%3===0,low?0:i%4===0);
  }
  hiding.build(shield,'Pink flowers',petals);
  return function tick(t,eye,camera){
    canopy(t,eye,camera);batch.update(eye,camera);
    shield.visible=eye.distanceToSquared(shield.position)<(low?17:29)**2;
    shield.scale.y=1-.721*state.pulses[0].value;
  };
}
