// The main limbs, fine shoots, leaves and flowers all share the same
// branching points. Even the silhouette crown covers every primary fork.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {branch} from './wildreal-surfaces.js';
import {sprig,lace} from './botanic-shoots.js?v=rooted57';
import {cuticle} from './wildreal-botany.js';
import {V,C,sin,cos,PI,TAU,s,sequence,trees,reach} from './hollow-plan.js?v=honey43';

const axis=V(0,1,0),ivory=C(0xfff3da),raspberry=C(0xca647e),gold=C(0xffbc51);
const wet=C(0x858752),dry=C(0xf4e2ba);

function blossom(b,p,a,r,level){
  const reach=level===2?8:level?5:3;
  const outward=V(.491*cos(a),.831,.491*sin(a)).normalize();
  const side=axis.clone().cross(outward).normalize();
  const up=side.clone().cross(outward).normalize();
  for(let j=0;j<reach;j++){
    const angle=j*2.3999+a,f=.247+.361*(j/reach)+.083*sin(j*11.271+a);
    const dx=cos(angle),dy=sin(angle);
    b.sheet(level===2?4:level?2:1,level===2?4:level?3:2,(u,v)=>{
      const sideX=u*2-1;
      const d=v*(1.147-f)+.17*sin(PI*v);
      const w=sideX*(.046+.469*sin(PI*v*.961)**.637);
      const h=(f+.179)*v+.191*sin(PI*v)+.121*sideX*sideX*v+.081*sideX*v;
      const q=p.clone().addScaledVector(side,r*(dx*d-dy*w)).addScaledVector(up,r*(dy*d+dx*w)).addScaledVector(outward,r*h);
      const tone=raspberry.clone().lerp(ivory,.267+.743*s(v,.036,.671));
      return [q,tone,.029*v,2.003+.991*u,.011+.973*v];
    });
  }
  if(level===2)b.ellipse(p.clone().addScaledVector(outward,.287*r),V(.14,.31,.14).multiplyScalar(r),gold,5,4);
}

function magnolia(level){
  const wood=new Bed(),leaves=new Bed(),buds=new Bed();
  const shade=(u,v,p)=>wet.clone().lerp(dry,s(p.y,-.03,.337)).multiplyScalar(.547+1.067*s(p.y,-.06,.314));
  const trunk=t=>V(.037*sin(4.419*t)-.021*t,.577*t-.139,-.031*cos(4.73*t)+.013*sin(14*t));
  branch(wood,trunk,t=>.089-.064*t+.071*(1-s(t,.071,.361))+.014*sin(4*t),
    {rough:.173,seed:31,tone:shade,k:[6,11,19][level],n:[6,11,21][level],span:.24,scale:.391});
  if(level){
    for(let j=0;j<8;j++){
      const a=2.39996*j,d=.147+.041*cos(11*a),rise=.157+.071*sin(7*a);
      const p=t=>V((.034+d*t)*cos(a+.271*t),rise*(1-t)**2-.139*t,(.029+d*t)*sin(a+.271*t));
      branch(wood,p,t=>.038*(1-.91*t),{k:level===2?9:4,n:level===2?7:4,rough:.21,seed:j,span:.176,tone:shade});
    }
  }
  for(let j=0;j<9;j++){
    const theta=2.39997*j;
    const from=trunk(.661+j*.039);
    const d=.317-.017*j+.068*sin(8.13*theta);
    const rise=.214+.031*j+.031*cos(3.741*j);
    const curve=t=>{
      const k=d*(t**1.14+.076*sin(2*t*PI));
      const a=theta+.347*sin(4.13*t+j*7.31);
      return from.clone().add(V(k*cos(a),rise*t+.031*sin(5*t+j)*sin(t*PI),k*sin(a)));
    };
    const r=.031-.0014*j;
    branch(wood,curve,t=>r*(1-.926*t),{n:[4,5,8][level],k:[3,5,9][level],rough:.097,seed:theta,span:.293});
    for(let i=0;i<4;i++){
      const u=.447+.168*i;
      const a=theta+(i%2?1:-1)*(.791+.311*cos(i*7+j*3.81));
      const w=.137+.034*sin(11.3*a);
      const twist=t=>curve(u).add(V(w*t*cos(a),.084*t+.036*sin(7.17*t)*t,w*t*sin(a)));
      if(level)branch(wood,twist,t=>.009*(1-.81*t),{n:level===2?5:3,k:level===2?4:2,span:.179});
      const count=level===2?5:level?4:2;
      for(let k=0;k<count;k++){
        const alpha=a+k*2.3999;
        const advance=level?.29+.169*k:.061+.16*k;
        const length=level?.164+.076*sin(7.19*alpha):.244;
        const height=.061+.081*sin(5.137*a+3.741*k)+(i>=2?.074:0);
        const breadth=level?.271:.391;
        const volume=.947+.231*sin(7.371*alpha)+.211*i/3;
        sprig(leaves,twist(advance),alpha,length,height,breadth,k%3===0?1:0,
          {level:level===2?1:0,light:volume,tint:k%2?0xb7e59b:0xe1ecac,wind:.123,
            curl:.157,roll:.817*sin(3.61*alpha),turn:.13*sin(17*a)});
      }
      if(i>0||level>0){
        const tip=twist(level?1:.77);
        blossom(buds,tip,a,.051+.009*cos(a*7.19),level);
        if(level&&i%2===0)blossom(buds,twist(.67),theta,.039,level-1);
      }
    }
  }
  return [wood.geometry(),leaves.geometry(),buds.geometry()];
}
export function magnoliaGrove(batch,art,state){
  const maps=art.riverArt||{};
  const bark=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:maps.oak||null,
    normalMap:maps.ridges||null,roughness:.887,color:C(0xffefd3).multiplyScalar(1.464)});
  bark.normalScale.setScalar(.867);
  const leaves=lace(art,state),bloom=cuticle(art,state.clock,.691);
  const r=sequence(9973),low=art.low;
  const poses=[];
  for(const [x,z,h] of trees){
    const width=r(.731,1.113),round=r(.841,1.09);
    const pose=[x,art.yAt(x,z)-.017,z,[h*width,h,h*round],r(0,TAU),
      [0xfffef4,0xfbf4ea,0xe7e4c1,0xf5fdeb][Math.floor(r(0,4))]];
    poses.push(pose);art.press(x,z,h*.283,.773);
  }
  for(let j=0;j<73;j++){
    const a=j*2.399,dx=cos(a),dz=sin(a);
    const radius=reach(dx*81,dz*81-5)+r(4,9.13);
    const x=radius*dx,z=radius*dz-5;
    const k=r(4.39,8.91);
    poses.push([x,art.yAt(x,z)-.69,z,k,r(0,TAU),0xe0efcb]);art.press(x,z,k*.439,.611);
  }
  const cutoffs=low?[0,9,23,63]:[0,13,29,81];
  for(let j=0;j<3;j++){
    const [trunk,crown,flowers]=magnolia(2-j);
    const near=cutoffs[j],far=cutoffs[j+1];
    batch.add('Magnolia wood',trunk,bark,poses,far,near);
    batch.add('Magnolia grove',crown,leaves,poses,far,near);
    batch.add('Magnolia petals',flowers,bloom,poses,far,near);
  }
}
