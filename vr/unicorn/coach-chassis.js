import * as T from 'three';
import {V,TAU} from '../cretaceous/field.js';
import {Inlay,gold,champagne,pearl} from './ornaments.js?v=opal5';
import {cream,sides,sapphire,petal,scroll,acanthus} from './coach-detail.js?v=team6';

const {sin,cos,PI,abs}=Math;
// Radius, axle station and distance to the outer face.
const axles=[[.582,-1.583,1.251],[.77,1.559,1.341]];
const upright=[0,PI/2,0],out=[0,0,-PI/2];

function wheel(parent,low){
  const b=new Inlay(low);
  const turn=(kind,shade,profile)=>b.turn(kind,shade,0,0,0,profile,low?40:72,null,out);
  turn('wood',0x653534,[[.908,-.086],[.955,-.084],[.994,-.044],[1,-.022],[1,.024],[.994,.047],[.955,.084],[.911,.086],[.898,.08],[.898,-.073],[.909,-.086]]);
  turn('nacre',0xffeecb,[[.916,-.078],[.951,-.084],[.943,.096],[.912,.125],[.847,.124],[.807,.089],[.816,-.08],[.916,-.078]]);
  for(const [r,w,x] of [[.951,.018,.081],[.922,.012,.122],[.845,.019,.116],[.816,.017,.076],[.96,.024,-.057],[.822,.024,-.053]])
    b.ring('gilt',gold,x,0,0,r,w,upright,null,low?40:72);
  for(let i=0;i<12;i++){
    const a=TAU*i/12;
    const point=(x,r,v)=>V(x,r*cos(a)-v*sin(a),r*sin(a)+v*cos(a));
    // Cream scroll-edged spokes, hollow heart tracery and a cut ruby at each tip.
    const spoke=(u,t)=>{
      const r=.16+t*.68,w=.025+.053*(1-t)**2+.067*t**6+.012*cos(TAU*t*2.3);
      return point(.064+.034*sin(u*TAU)+.04*(1-t),r,w*cos(u*TAU));
    };
    b.cloth('nacre',pearl,spoke,low?5:8,low?6:10,true);
    for(const k of sides){
      const edge=t=>point(.087,.147+.695*t,k*(.027+.053*(1-t)**2+.057*t**6+.011*cos(TAU*t*2.3)));
      b.strand('gilt',gold,.008,edge,12,4);
      const heart=t=>point(.049,.247+.556*t,k*(.036+.096*sin(PI*t*.823)**2+.048*t));
      b.strand('gilt',champagne,.016,heart,13,5);
      if(!low)scroll(b,(u,v)=>point(.064,.749+.043*v,k*(.132+.046*u)),.009,honeyGold,.83);
    }
    b.gem(0xf24e7e,...point(.127,.881,0).toArray(),.038,.063,.032,[a,0,0]);
    b.gem(0xe75a7c,...point(.118,.543,0).toArray(),.027,.052,.027,[a,0,0]);
    acanthus(b,(u,t,h)=>point(.121+h*.043,.166+.316*t,u*.047),1,gold);
  }
  turn('gilt',gold,[[0,-.24],[.189,-.178],[.203,-.104],[.162,.044],[.23,.127],[.213,.177],[.181,.182],[.198,.23],[.151,.271],[.03,.262],[0,.239]]);
  for(let k=0;k<12;k++){
    const a=k*TAU/12;
    b.bead('enamel',pearl,.251,.164*sin(a),.164*cos(a),.021,undefined,undefined,null,7);
  }
  b.gem(0xd32c71,.259,0,0,.139,.111,.139,out);
  const rim=b.finish(parent,false);
  rim.name='Wild rose wheel';
  return rim;
}
const honeyGold=0xe7a044;
function suspension(b,low){
  for(const [r,z,cx] of axles){
    b.rod('wood',0x533037,V(-cx,r,z),V(cx,r,z),.064);
    for(const k of sides){
      const x=k*1.024;
      // A nested leaf spring carries each end of the cabin.
      b.rod('gilt',gold,V(k*.624,r,z),V(k*cx,r,z),.084,.078,12);
      for(const u of [-1,0,1]){
        b.strand(u?'gilt':'enamel',u?gold:sapphire,u?.016:.019,t=>{
          return V(x+k*.141*sin(PI*t),.676+.037*u-(.702-r+.086)*sin(PI*t),z+.643*cos(PI*t));
        },low?12:21);
      }
      const lip=(v,t)=>{
        const a=.76+1.913*t,h=r+.083+.031*sin(v*PI);
        return V(k*(cx+.197*(v-.5)),r+h*sin(a),z+h*cos(a));
      };
      b.cloth('nacre',cream,lip,6,low?16:32);
      for(const v of [.015,.975])b.strand('gilt',gold,.019,t=>lip(v,t),26);
      for(const t of [0,1])b.bead('gilt',gold,...lip(.51,t).toArray(),.109,.044,.043,[.784-t*1.94,0,0],12);
    }
  }
  for(const k of sides){
    b.strand('gilt',gold,.042,t=>V(k*(.681+.067*sin(PI*t)),.636+.064*cos(TAU*t),-1.807+t*3.61),32);
  }
}

function staircase(parent,low){
  const b=new Inlay(low);
  for(let j=0;j<4;j++){
    const x=.112+j*.213,y=.591-.183*j,w=.924+j*.074;
    const step=(u,t)=>V(x+.116*t+.052*sin(PI*u),y,w*(.5-u));
    b.cloth('nacre',pearl,(u,v)=>step(u,.86).add(V(0,-.157*(1-v),0)),16,2);
    b.cloth('velvet',0xb82056,(u,v)=>step(u,1.96*v-1.04).add(V(0,.003,0)),22,2);
    for(const k of [-.156,0])b.strand('gilt',gold,.018,t=>step(t,.867).add(V(0,k,0)),18);
    for(const side of sides){
      const foot=t=>step(.5+side*.492*t,1.021).add(V(0,-.085+.029*sin(6*t*PI),0));
      b.strand('gilt',champagne,.009,foot,low?18:30,5);
      for(let i=1;i<4;i++){
        const p=foot(i*.252);
        b.bead('gilt',gold,p.x,p.y,p.z,.012,.027,.017,[side*.812,0,0],6);
      }
    }
    b.gem(petal,...step(.5,1.047).add(V(0,-.078,0)).toArray(),.029,.061,.049);
  }
  for(const side of sides){
    const rail=(t,y)=>V(.032+t*.904,.657-.627*t+.086*cos(TAU*t)+y,side*(.476+.09*t));
    b.strand('nacre',cream,.064,t=>rail(t,0),23,10);
    for(const k of [-1,1])b.strand('gilt',gold,.014,t=>rail(t,.053*k),23,6);
    for(const k of [0,1]){
      const p=rail(k,.01);
      b.bead('gilt',gold,...p.toArray(),.093,.104,.046);
      scroll(b,(u,v)=>V(p.x+.115*u,p.y+.115*v,p.z+side*.05),.017,champagne,1.29);
    }
  }
  const steps=b.finish(parent,false);
  steps.name='Retractable steps';
  return steps;
}

export function chassis(parent,body,low){
  const first=wheel(parent,low),wheels=[];
  for(const [r,z,x] of axles)for(const side of sides){
    const wheel=wheels.length?first.clone():first;
    parent.add(wheel);wheel.position.set(side*x,r,z);wheel.scale.set(side*r,r,r);
    wheels.push([wheel,r]);
  }
  const frame=new Inlay(low);suspension(frame,low);
  frame.finish(parent,!low);
  const steps=staircase(body,low);
  return (distance,open)=>{
    for(const [wheel,r] of wheels)wheel.rotation.x=-distance/r;
    // Rotate the whole flight of treads up, then slide it into the belly
    // of the coach. Keep the top pivot fixed through the first motion.
    const close=1-open,s=T.MathUtils.smoothstep;
    const theta=.602*s(close,0,.58),slide=s(close,.39,1);
    steps.rotation.z=theta;
    steps.position.set(.964+.632*sin(theta)-1.747*slide,.632*(1-cos(theta))-.157*slide,0);
    steps.visible=open>.003;
  };
}
