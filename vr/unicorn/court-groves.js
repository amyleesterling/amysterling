// Split culms at the nodes, pendant shoots on the river willows, and
// a few companion maples to break the repeated profiles of the sakura.
import {rootZones} from './rootstock.js?v=rooted57';
import * as T from 'three';
import {Bed,plots} from './hollow-botany.js?v=forest45';
import {blossomTrees} from './sakura.js?v=rooted57';
import {branch} from './wildreal-surfaces.js';
import {sprig,lace} from './botanic-shoots.js?v=rooted57';
import {banks} from './court-flowers.js?v=rooted57';
import {V,C,TAU,PI,sin,cos,seed,s,shore,height,orchard,bamboo} from './court-plan.js?v=rooted57';

function bambooBed(level){
  const b=new Bed(),sprays=new Bed(),r=seed(713);
  const dark=C(0x18311d),deep=C(0x4c6724),lime=C(0x8ca545),pith=C(0xc3b374);
  const skin=(a,v,phase)=>{
    const w=.419+.129*cos(17*a+phase)+.17*sin(6*a+.378*v)+.144*sin(2*a+phase);
    return deep.clone().lerp(lime,w).lerp(dark,.917*(1-s(v,0,.39)));
  };
  for(let j=0;j<5;j++){
    const a=2.399*j,d=.079*r(.39,1.241),h=r(.779,1.147);
    const lean=r(.041,.161),rad=r(.0087,.0133);
    const at=t=>V((d+lean*t*t)*cos(a),h*t-.113,(d+lean*t*t)*sin(a));
    const width=t=>rad*(1-.713*t**2);
    const n=level?7:4;
    const pts=level?[[0,1.02],[.721,.971],[.877,1.039],[.921,1.191],[.967,1.151]]:[[0,1]];
    const m=10*pts.length;
    b.sheet(n,m,(u,v)=>{
      const ix=Math.round(m*v),[k,f]=pts[ix%pts.length];
      const t=(Math.floor(ix/pts.length)+k)*.1;
      const angle=u*TAU,w=width(t)*f;
      const color=skin(angle,t,j);
      if(k===.877)color.multiplyScalar(.36);
      if(k===.921)color.lerp(pith,.68);
      if(k===0)color.multiplyScalar(.71);
      return [at(t).add(V(w*cos(angle),0,w*sin(angle))),color,0,u,t*3];
    },true);
    for(let k=4;k<=10;k++){
      const u=.1*k;
      const dir=a+k*2.411,g=r(.087,.153),rise=r(.047,.124);
      if(!level&&k%2&&k!==9)continue;
      const shoot=t=>V(g*t*cos(dir),rise*t-.034*t*t,g*t*sin(dir)).add(at(u));
      if(level)b.tube(shoot,v=>.0027-.0017*v,dark,lime,3,3);
      const count=level?3:1;
      for(let i=0;i<count;i++){
        const main=i===0,q=level?shoot(main?.71:.39):at(u);
        const theta=dir+(main?0:i===1?.87:-.87);
        const span=level?(main?.178:.124):.277;
        sprig(sprays,q,theta,span,main?.029:-.066,span*.973,(j+k+i)%2?3:4,
          {level,curl:.17,roll:sin(3.17*k+j+i)*.981,wind:.173,light:1.133+.291*sin(dir)});
      }
    }
  }
  return [b.geometry(),sprays.geometry()];
}
function willow(level,maple){
  const bark=new Bed(),leaves=new Bed(),rnd=seed(maple?23107:11739);
  const root=V(0,-.109,0),joint=V(.034,.216,-.027);
  const basal=C(0x8d955c),fog=C(0xffefe5);
  const tone=v=>basal.clone().lerp(fog,s(v,.217,.713)).multiplyScalar(.467+.817*v);
  const trunk=t=>root.clone().lerp(joint,t).add(V(.021*sin(t*PI),0,.014*sin(t*TAU)));
  branch(bark,trunk,t=>.037+.041*(1-t)**2,{k:level?9:4,n:level?13:7,rough:.161,span:.267,tone});
  for(let j=0;j<(level?7:3);j++){
    const a=j*2.3999;
    const bend=u=>V((.021+.137*u)*cos(a+.414*u),.119-.14*u**.413-.137*u*u,
      (.021+.137*u)*sin(a+.414*u));
    branch(bark,bend,u=>.034*(1-.91*u),{n:level?7:4,k:level?6:3,span:.137,rough:.137,seed:j+1});
  }
  for(let j=0;j<9;j++){
    const a=j*2.399+.241;
    const length=rnd(.29,.479)*(j>6?.317:1),rise=j>6?.637:rnd(.271,.49);
    const tilt=.219*sin(6.7*j);
    const p=t=>{
      const r=length*(t**1.361+.061*sin(t*TAU));
      const side=a+tilt*sin(4.1*t);
      return joint.clone().add(V(r*cos(side),rise*t+.103*sin(t*PI),r*sin(side)));
    };
    const thick=j<3?.0281:.018;
    branch(bark,p,t=>thick*(1-.91*t),{n:level?7:4,k:level?8:4,span:.233,rough:.153,seed:j});
    const count=level?5:3;
    for(let i=0;i<count;i++){
      const f=(i+.5)/count,theta=a+(i%2?1:-1)*.951+.611*sin(i*7.17);
      const q=.167+.051*sin(a*7+i*.441);
      const limb=t=>p(.403+.57*f).add(V(q*t*cos(theta),.093*t+.094*sin(PI*t),q*t*sin(theta)));
      if(level)branch(bark,limb,t=>.0087*(1-.83*t),{n:4,k:4,span:.186});
      const shade=.917+.219*cos(3*i+7.99*a);
      const span=level?.293:.461;
      sprig(leaves,limb(.11),theta,span,.067,span*1.31,maple?1:0,
        {level,curl:.21,roll:sin(j*7+i),wind:.14,light:shade});
      const t=.31+.177*cos(a+f*12.81);
      for(let k=0;k<(level?3:1);k++){
        const alpha=theta+(k-1)*.93;
        const droop=maple?.147+.077*cos(alpha):t+.047*sin(7*alpha);
        sprig(leaves,limb(.573+k*.197),alpha,.191,-droop,level?.263:.471,maple?1:3,
          {level,curl:.109,turn:.21*cos(theta*1.81+k),roll:sin(k*4.71+theta),wind:.297,
            tint:maple?0xfbef8b:0xcafda6,light:shade*1.11});
      }
    }
  }
  return [bark.geometry(),leaves.geometry()];
}
function stalkMaterial(art){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.641,side:T.DoubleSide});
  if(!art.riverArt)return mat;
  mat.map=art.riverArt.marble;
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      float film=texture2D(map,vMapUv*vec2(1.,.31)).r;
      float rib=texture2D(map,vec2(vMapUv.x*2.,vMapUv.y*.071)).g;
      diffuseColor.rgb*=.451+.611*film+.67*rib;
    `);
  };
  return mat;
}
export function grove(root,art,state){
  const {low}=art;
  const bunch=plots(root),r=seed(693);
  const cherry=[],willows=[],maples=[];
  const bark=new T.MeshStandardMaterial({side:T.DoubleSide,map:art.props.sakura,bumpMap:art.props.sakura,
    bumpScale:.017,vertexColors:true,color:C(0xfff2cf).multiplyScalar(1.426),roughness:.847});
  const stalk=stalkMaterial(art),leaves=lace(art,state);
  const shades=[0xd4edb9,0xd4e5c4,0xf5e3b2,0xbfc581];
  for(const [x,z,h] of [...orchard,...banks]){
    const value=height(x,z),k=r(),yaw=r(0,TAU);
    if(x<-25&&shore(x,z)<10&&k>.347){
      const f=h*r(.946,1.197);
      willows.push([x,value,z,[f*.814,f,f*.814],yaw,shades[Math.floor(r(0,4))]]);
    }else if(k<.177&&Math.hypot(x-7,z-60)>10||k<.347&&z>62&&x<16){
      maples.push([x,value,z,h*r(.846,1.197),yaw,k<.081?0xffae73:0xefffc1]);
    }else cherry.push([x,value-.169,z,h,yaw,null,Math.floor(r(0,3))]);
    art.press(x,z,h*.26,.731);
  }
  art.inWood=rootZones(cherry);
  const blossom=blossomTrees(root,art.props.sakura,cherry,low,false,art.yAt,art.press);
  const stems=bamboo.map(([x,z,h])=>{
    art.press(x,z,.187*h,.741);
    return [x,art.yAt(x,z)-.074,z,h,r(0,TAU),shades[Math.floor(r(0,4))]];
  });
  function plant(poses,label,make,wood,limit,edge){
    for(const [n,near,far] of [[1,0,limit],[0,limit,edge]]){
      const [trunk,foliage]=make(n);
      bunch.add(label,trunk,wood,poses,far,near);
      bunch.add(label+' · sprays',foliage,leaves,poses,far,near);
    }
  }
  plant(stems,'Bamboo groves',bambooBed,stalk,low?11:16,low?51:69);
  plant(willows,'River willows',n=>willow(n,false),bark,low?15:21,low?73:92);
  plant(maples,'Copper maples',n=>willow(n,true),bark,low?13:19,low?68:87);
  return (t,eye,camera)=>{blossom(t,eye,camera);bunch.update(eye,camera)};
}
