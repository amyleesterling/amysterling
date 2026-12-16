// A silk carp from the Kite Festival. The pleated fins, embossed scales
// and forked tail bend with the fish along five shared spine sections.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {rig} from './little-friends.js?v=forest45';

const {sin,cos,PI,abs}=Math,{smoothstep:s}=T.MathUtils;
const vermilion=C(0xef422c),persimmon=C(0xff9131),cream=C(0xffefd0);
const silk=C(0xffc454),claret=C(0xaa1b42),gold=C(0xffaf21),navy=C(0x311437);
const sides=[-1,1];

function fin(b,side,low){
  b.sheet(low?13:19,low?7:11,(u,v)=>{
    const q=u*PI,w=sin(q)**.58;
    const r=v*(.314+.331*w+.031*cos(q*10));
    const p=V(side*r*(1-.566*u),r*(.317-.773*u)-.061*sin(PI*v),-r*(.55+.894*u));
    p.y+=.021*sin(q*10)*v;
    const tint=claret.clone().lerp(vermilion,v).lerp(silk,s(v,.33,.83)).lerp(cream,s(v,.847,.991));
    return [p,tint.multiplyScalar(.811+.256*sin(5*q)**2)];
  });
  for(let j=0;j<=5;j++){
    const u=j/5,r=.314+.331*sin(u*PI)**.58+.031;
    b.tube(v=>V(side*r*v*(1-.566*u),r*v*(.317-.773*u)-.061*sin(PI*v),-r*v*(.55+.894*u)),.012,gold,cream,4,6);
  }
}

export function carp(parent,low){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.44,metalness:.068});
  const {joint,trunk,shape,finish}=rig('Koi kite',mat);
  const parts=[],flippers=[];
  const length=2.214;
  let bone=trunk;
  for(let j=0;j<5;j++){
    const step=length/5;
    if(j){
      bone=joint('Silk spine '+j,bone,0,0,j===1?.691-step:-step);
      parts.push(bone);
    }
    const b=shape(bone,j?point=>1+point.z/step:undefined);
    b.sheet(low?24:37,low?9:15,(u,v)=>{
      const a=TAU*u,q=(j+v)/5;
      const r=.089+sin(q*PI)**.673*.557*(1.418-1.252*q);
      const x=cos(a),h=sin(a),z=(j===0?.691:0)-step*v;
      const p=V(r*x,r*1.137*h+.133*sin(PI*q),z);
      const patch=sin(q*17+.771*cos(3*a))+cos(q*12.137+a);
      const c=cream.clone().lerp(vermilion,s(patch,-.181,.279)*s(h,-.63,-.221));
      c.lerp(persimmon,.461*s(q,.691,.881));c.lerp(cream,.631*(1-s(h,-.89,-.411)));
      return [p,c.multiplyScalar(.824+.173*h+.069*cos(42*a))];
    },true);
    // Crescent scales sit just clear of the textile, staggered by row.
    if(j>0&&j<4)for(let k=0;k<12;k++){
      const a=k*TAU/12;
      for(let row=0;row<3;row++){
        const phase=row*.293+.193;
        b.tube(t=>{
          const angle=a+(t-.5)*.439+(row%2?.239:0);
          const v=phase+.147*sin(PI*t),q=(j+v)/5;
          const r=.092+sin(q*PI)**.673*.557*(1.418-1.252*q);
          return V(r*cos(angle),r*1.137*sin(angle)+.133*sin(PI*q),-v*step);
        },t=>.003+.007*sin(PI*t),gold,cream,4,low?4:7);
      }
    }
    if(j>0&&j<4)b.sheet(7,8,(u,v)=>{
      const q=(j+v)/5;
      const r=.089+sin(q*PI)**.673*.557*(1.418-1.252*q);
      const h=.276*abs(sin(PI*(q-.2)/.6))**.67;
      return [V(.014*sin(61*q),1.137*r+.133*sin(PI*q)+h*u,-step*v),
        claret.clone().lerp(silk,s(u,.261,.887))];
    });
  }
  const tail=joint('Twin streamers',bone,0,0,-length/5);parts.push(tail);
  const b=shape(tail);
  for(const side of sides){
    b.sheet(low?13:23,low?9:14,(u,v)=>{
      const h=sin(PI*u)**.71;
      const w=.391+.426*u+.121*h;
      const p=V(.046*sin(2*TAU*u)*v,side*(.054+v*(.661*u-.043)), -w*v+.078*v*cos(TAU*u));
      const tint=claret.clone().lerp(persimmon,v).lerp(cream,s(v,.756,.947));
      return [p,tint.multiplyScalar(.799+.226*sin(TAU*4*u)**2)];
    });
    for(let i=0;i<6;i++){
      const u=i/5,w=.391+.426*u+.121*sin(PI*u)**.71;
      b.tube(v=>V(.046*sin(2*TAU*u)*v,side*(.054+v*(.661*u-.043)), -w*v+.078*v*cos(TAU*u)),
        t=>.019-.011*t,gold,cream,5,7);
    }
  }
  const head=shape();
  head.ellipse(V(0,.089,.341),V(.436,.443,.461),(u,v)=>cream.clone().lerp(vermilion,s(v,.31,.69)),22,16);
  head.tube(t=>V(.156*sin(TAU*t),.041+.093*cos(TAU*t),.784),.047,vermilion,persimmon,8,21);
  head.ellipse(V(0,.041,.779),V(.133,.076,.036),claret,12,8);
  for(const side of sides){
    const eye=V(side*.311,.211,.586);
    head.ellipse(eye,V(.137,.153,.131),gold,14,11);
    head.ellipse(eye.clone().add(V(.017*side,.013,.027)),V(.119,.131,.12),navy,15,12);
    head.ellipse(eye.clone().add(V(.016*side,.074,.133)),V(.041,.043,.037),cream,9,6);
    head.ellipse(eye.clone().add(V(.089*side,-.034,.111)),V(.019,.019,.016),cream,7,4);
    head.tube(t=>V(side*(.119+.34*sin(2.53*t)),.077-.237*t+.031*sin(7*t),.733-.52*t*t),
      t=>.027-.014*t,gold,cream,6,13);
    const root=joint('Silk fin',trunk,.347*side,-.031,.117);
    flippers.push({root,side});fin(shape(root),side,low);
  }
  const mesh=finish(parent);
  function pose(t,speed){
    for(const [j,b] of parts.entries()){
      b.rotation.set(.054*sin(t*3+j*.7),(.097+.147*speed)*sin(t*4.891-.891*j),.031*cos(3*t+.711*j));
    }
    for(const {root,side} of flippers)root.rotation.z=side*(.177+.239*sin(t*4.686));
  }
  return {mesh,pose};
}
