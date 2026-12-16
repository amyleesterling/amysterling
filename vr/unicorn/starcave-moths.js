// The three pairs of glowcaps shelter different silk moths. The wing
// margins, false eyes and veins are sampled on the same curved surface.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {rig} from './little-friends.js?v=forest45';

const {sin,cos,PI,abs,max,exp}=Math,{smoothstep:s}=T.MathUtils;
const shell=C(0xffefd2),ink=C(0x1e163d),night=C(0x292456);
const kinds=[
  ['Tiger moth',0xe65331,0xffb934,0x6b244e],
  ['Luna moth',0x26c3ab,0xc6ff95,0x286178],
  ['Comet moth',0xba6af0,0xff8cbb,0x49248e]
];

function wing(b,sign,id,front,low,coat,glow,edge){
  const antenna=front?0:[.127,.717,.454][id];
  function face(u,v){
    const f=u-.5,q=max(0,cos(PI*f));
    const fan=front?1.211:.861;
    const tail=exp(-((u-.374)**2)*87);
    const tip=front?0:antenna*tail;
    const radius=(.223+fan*q**.594+.041*cos(12*PI*u)*q)*v;
    const x=radius*(front?1.12-.26*f:1.08+.411*f)-.191*tip*v;
    const y=(front?.224:-.12)+radius*(front?1.191*f+.415:1.51*f-.467)-tip*v*v;
    const z=.14*sin(PI*v)+.036*cos(u*PI*12)*v+.119*v*v+(front?.071:0);
    return V(x*sign,y,z);
  }
  const n=low?26:37;
  b.sheet(n,low?13:17,(u,v)=>{
    const band=s(v,.69,.86)-s(v,.828,.96),d=sin(PI*u);
    const vein=.143*max(0,cos(TAU*6*u))**8;
    let tint=edge.clone().lerp(coat,s(v,.046,.377)).lerp(glow,.84*d*s(v,.221,.766));
    tint.lerp(edge,max(0,band*.89)+vein).lerp(edge,s(v,.936,.991));
    return [face(u,v),tint];
  });
  // Silvery crescent spots, striped rims and ocelli.
  for(let i=0;i<5;i++){
    const q=.225+i*.136;
    const h=.018+.011*sin(PI*q);
    b.ellipse(face(q,.889).add(V(0,0,.016)),V(h,h*1.521,.017),shell,6,4);
  }
  for(const u of [.17,.33,.63,.83]){
    b.tube(t=>face(u,.077+t*.902).add(V(0,0,.004)),.007,edge,night,4,8);
  }
  const u=front?.608:.463,v=front?.61:.58;
  for(const [r,h,tint] of [[.167,.024,edge],[.132,.031,shell],[.106,.039,coat],[.073,.055,ink]]){
    b.ellipse(face(u,v).add(V(0,0,h)),V(r,r*1.131,.041),tint,low?8:12,7);
  }
  b.ellipse(face(u,v).add(V(-.027,.058,.094)),V(.023,.032,.021),shell,6,4);
}

export function silkMoth(parent,id,low,mat){
  const [name,a,b,c]=kinds[id],coat=C(a),light=C(b),edge=C(c);
  const {shape,joint,trunk,finish}=rig(name,mat);
  const body=shape();
  body.ellipse(V(0,-.18,0),V(.173,.492,.163),(u,v)=>edge.clone().lerp(coat,.61+.29*cos(34*v)),12,16);
  body.ellipse(V(0,.188,.051),V(.244,.311,.19),shell,14,8);
  const head=joint('Moth head',trunk,0,.481,.111);
  const face=shape(head);
  face.ellipse(V(),V(.244,.236,.211),light,13,9);
  const eyes=joint('Sleeping eyes',head,0,.012,.189),pair=shape(eyes);
  const wings=[];
  for(const side of [-1,1]){
    pair.ellipse(V(.117*side,0,0),V(.085,.104,.067),ink,9,7);
    pair.ellipse(V(.117*side-.019,.032,.066),V(.027,.039,.017),shell,6,5);
    pair.ellipse(V(.117*side+.032,-.046,.059),V(.014,.016,.012),shell,6,4);
    const curve=t=>V(side*(.039+.294*t),.123+.373*sin(1.81*t),-.037+.031*t);
    face.tube(curve,t=>.018+.017*t,edge,light,6,9);
    face.ellipse(curve(1),V(.053,.064,.044),shell,7,4);
    for(let j=0;j<3;j++){
      const end=V(.316*side,-.176*j,.146);
      body.tube(t=>end.clone().multiplyScalar(t).add(V(0,.182*sin(t*PI),0)),.014,light,coat,4,6);
      body.ellipse(end,V(.037,.047,.04),shell,6,4);
    }
    const root=joint('Silk wing',trunk,side*.11,0,0);
    const panel=shape(root);
    wing(panel,side,id,true,low,coat,light,edge);
    wing(panel,side,id,false,low,coat,light,edge);
    wings.push({side,root});
  }
  const mesh=finish(parent);
  function pose(t,fly){
    const phase=TAU*(2.471+.11*id)*t+.714*id;
    eyes.scale.y=.054+.946*s(abs(sin(t*1.02+id)),.017,.151);
    head.rotation.set(-.08+.171*sin(1.61*t+id),.179*cos(1.17*t),.23*cos(t*2.354+id));
    for(const {side,root} of wings){
      const flap=fly*(.729*sin(phase)+.16);
      root.rotation.set(.062*cos(.7*phase),side*(.11+flap+.199*sin(2.8*t+id)),
        side*(.094+.09*sin(phase)), 'ZYX');
    }
  }
  return {mesh,pose,name};
}
