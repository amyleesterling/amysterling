// A seven-course lap harp at Singing Stones. Lengths are in metres, with
// the foot on the origin and the audience looking towards -Z. The neck,
// pin rail and strings are derived from the same two curves, so a player
// can pluck the actual strings from either side of the instrument.
import * as T from 'three';
import {V,C,TAU,group} from '../cretaceous/field.js';
import {Jeweller,cuts,foil,gilt,amber,frost,lustre,jewel} from './goldsmith.js?v=harp59';

const {sin,cos,PI,exp,min,max,abs}=Math;
const lapis=C(0x30175d),violet=C(0x8e38ca),pool=C(0x42ebfc);
const opal=C(0xe1f9ff),rose=C(0xff7aca),plum=C(0x552282);
const neck=u=>V(-.747+1.489*u,1.851-.264*u+.179*cos(TAU*u-.396),0);
const rail=u=>V(-.506+1.034*u,.287+.202*u-.109*sin(PI*u),0);
const spine=(side,t)=>rail((side+1)/2).lerp(neck((side+1)/2),t)
  .add(V(side*(.163*sin(PI*t)+.055*sin(TAU*t+.048)),0,0));
const stringTint=i=>C(cuts[i][1]).lerp(frost,.21);
const blend=(a,b,t)=>a.clone().lerp(b,t);
const map=(f,n)=>Array.from({length:n},(_,i)=>f(i));

function inPlane(path,t){
  const d=path(min(1,t+.0005)).sub(path(max(0,t-.0005))).normalize();
  return V(-d.y,d.x,0);
}
function pose(path,t,side,depth){
  const at=path(t).addScaledVector(inPlane(path,t),side);
  at.z+=depth;
  return at;
}

// Profiled wood with a slightly flattened face. The gold ribs follow the
// local normal of the curve and remain seated at the changes of curvature.
function carve(b,path,width,depth,start,end,segments,low,braid){
  const surface=(v,a,k=1)=>pose(path,v,width(v)*k*cos(a),depth(v)*k*sin(a));
  b.surface(1,()=>b.sheet(low?12:22,segments,(u,v)=>{
    const a=TAU*u;
    const ink=blend(start,end,v).multiplyScalar(.63+.38*abs(sin(a))+.067*cos(12*a));
    return [surface(v,a,1+.028*cos(12*a)),ink];
  },true));
  for(const side of [-1,1]){
    b.wire(t=>surface(t,side===1?0:PI),.020,gilt,segments,low?5:9);
    for(const face of [-1,1]){
      const a=face*PI/2+side*.951;
      b.wire(t=>surface(t,a),.012,foil,segments,low?5:8);
    }
  }
  if(braid){
    for(const phase of [0,PI]){
      const thread=t=>surface(t,.7+phase+5*PI*t,1.026);
      b.wire(thread,.011,gilt,low?40:77,low?5:7);
    }
  }
}

// A chased leaf made of overlapping pearly vanes, trimmed with fine wire.
function quill(b,p,q,bend,width,hue,low){
  const path=t=>p.clone().lerp(q,t).addScaledVector(bend,sin(PI*t));
  const size=t=>width*(.012+sin(PI*t)**.739*(1.23-.54*t));
  const surface=(u,v,z=0)=>pose(path,v,size(v)*u,z);
  b.surface(1,()=>b.sheet(low?7:12,low?10:18,(u,v)=>{
    const a=TAU*u;
    const relief=size(v)*(.369*sin(a)+.083*cos(a*4));
    const c=blend(hue,opal,.823*v).multiplyScalar(.79+.264*sin(a)**2);
    return [surface(cos(a),v,relief),c];
  },true));
  for(const k of [-1,1]){
    b.wire(v=>surface(k,v),v=>.0039+.0038*(1-v),gilt,low?9:17,5);
  }
  b.wire(t=>surface(0,t,size(t)*.44),t=>.002+.006*(1-t),foil,low?8:17,5);
}

function fitting(b,p,r,tint,low){
  b.ellipse(p,V(r,r,.73*r),amber,low?11:22,low?7:10);
  for(const dir of [-1,1]){
    const at=(a,scale=1,h=.604)=>p.clone().addScaledVector(V(scale*sin(a),scale*cos(a),dir*h),r);
    b.wire(u=>at(TAU*u,.887),r*.125,foil,low?17:32);
    b.wire(u=>at(TAU*u,.644,.683),r*.10,gilt,low?15:26);
    b.pearl(at(0,0,.728),V(.595,.595,.496).multiplyScalar(r),tint,low?10:17,low?6:11);
    for(let i=0;i<8;i++)b.pearl(at(TAU*i/8,.788,.748),r*.105,frost,6,4);
  }
}
function carving(low){
  const b=new Jeweller(),n=low?31:58;
  // A hollow, ridged conch forms the resonator, seated on a stepped
  // turned foot. Two mirrored rosettes cover its front and rear ports.
  const foot=[[.0,.01],[.0,.47],[.024,.562],[.059,.572],[.084,.559],[.095,.465],
              [.125,.511],[.172,.501],[.208,.422],[.236,.349],[.236,.008]];
  b.sheet(low?28:60,foot.length-1,(u,t)=>{
    const j=Math.round(t*(foot.length-1)),[y,r]=foot[j],a=TAU*u;
    const w=r*(1+.019*sin(23*a));
    return [V(w*cos(a),y,.5*w*sin(a)),[gilt,amber,foil,foil,gilt,amber,lapis,plum,gilt,foil,gilt][j]];
  },true);
  for(const [y,r] of [[.035,.576],[.083,.556],[.161,.506],[.203,.43]]){
    b.wire(t=>V(r*sin(TAU*t),y,r*.5*cos(TAU*t)),.012,foil,n);
  }
  for(let i=0;i<(low?22:38);i++){
    const a=TAU*i/(low?22:38);
    b.pearl(V(.507*sin(a),.122,.259*cos(a)),.019,i%2?frost:pool,7,4);
  }
  const back=t=>rail(t).add(V(0,-.033,0));
  carve(b,back,t=>.106+.062*sin(t*PI),t=>.106+.112*sin(t*PI),plum,lapis,n,low,false);
  for(const face of [-1,1]){
    for(const side of [-1,1])for(let j=0;j<4;j++){
      const p=V(.129*side,.19,.224*face);
      const q=V((.526-.057*j)*side,.208+.077*j+side*.059,.135*face);
      quill(b,p,q,V(.019*side,-.042,.063*face),.048,[rose,violet,pool,pool][j],low);
    }
    const mount=V(0,.22,.282*face);
    b.ellipse(mount,V(.231,.21,.073),gilt,low?15:24,11);
    const start=b.positions.length;
    const gem=V(0,.22,.348);
    jewel(b,5,gem,.176,C(0xf4378b));
    for(let i=0;i<11;i++){
      const a=(-.45+.09*i)*PI;
      b.pearl(V(.218*sin(a),.233+.185*cos(a),.309),i===5?.021:.014,frost,7,5);
    }
    if(face<0)for(let i=start+2;i<b.positions.length;i+=3)b.positions[i]*=-1;
  }
  // End caps and wing-shaped swept ears. The socket on each end of the
  // neck is also the centre of a cloisonné flower.
  for(const i of [0,1]){
    const sign=i*2-1,path=t=>spine(sign,t);
    const w=t=>.071+.065*cos(PI*t)**6+.016*sin(PI*t)**2;
    carve(b,path,w,w,i?lapis:violet,i?violet:lapis,n,low,true);
    for(const t of [.077,.103,.888,.914]){
      const size=w(t)+.014;
      b.wire(u=>pose(path,t,cos(TAU*u)*size,sin(TAU*u)*size),.014,foil,low?14:24);
    }
    // Raised scallop pattern over luminous deep-blue enamel.
    for(const face of [-1,1]){
      const stem=(t,k=0)=>{
        const u=.125+.744*t;
        const a=face*PI/2+k+.499*sin(t*TAU*3);
        return pose(path,u,cos(a)*w(u),sin(a)*w(u));
      };
      b.wire(t=>stem(t),.007,foil,n,5);
      for(let j=0;j<7;j++){
        const at=stem(j/6,j%2===0?.442:-.442);
        b.pearl(at,.019,j%2?pool:opal,low?6:9,low?4:6);
      }
    }
    const crest=neck(i);
    for(let j=0;j<4;j++){
      const p=crest.clone().add(V(.017*sign,0,-.089));
      const q=crest.clone().add(V(sign*(.466-.117*j),.187+.105*j,-.063));
      quill(b,p,q,V(.041*sign,-.055,.037),.074,[violet,C(0x827ae3),pool,opal][j],low);
    }
    const scroll=t=>{
      const a=PI*(1.063-2.36*t),r=.236*(1-.858*t);
      return crest.clone().add(V(sign*(.183+cos(a)*r),-.169+r*sin(a),.006));
    };
    b.wire(scroll,t=>.028*(1.23-.66*t),gilt,low?31:56);
    b.pearl(scroll(1),.047,rose,11,7);
    fitting(b,crest,.167,i?rose:pool,low);
    fitting(b,rail(i),.123,i?pool:rose,low);
  }
  carve(b,neck,t=>.1+.023*cos(PI*t*2),()=>.093,plum,C(0x197bb0),n,low,false);
  const ribbon=t=>pose(neck,t,.129+.032*sin(t*TAU*3),0);
  b.wire(ribbon,.019,foil,n,low?6:8);
  for(let i=0;i<17;i++){
    const u=.093+i*.05;
    b.pearl(ribbon(u),i%4?.012:.024,i%4?frost:pool,low?7:10,low?4:6);
  }
  // Both ends of every string are socketed into the bridge and neck.
  const strings=[];
  for(let i=0;i<7;i++){
    const u=.13+.74*i/6,v=.143+.714*i/6;
    const p=rail(v),q=neck(u);
    const top=q.clone().add(V(0,-.058,0)),foot=p.clone().add(V(0,.037,0));
    const tint=stringTint(i);
    strings.push({foot,top,tint});
    for(const [base,direction] of [[q,-1],[p,1]]){
      const d=direction===1?.142:.098;
      b.wire(t=>base.clone().add(V(0,direction*t*d*1.387,0)),.028,gilt,2);
      b.pearl(base.clone().add(V(0,direction*d*1.28,0)),V(.041,.057,.041),tint,9,6);
    }
    b.wire(t=>q.clone().add(V(0,0,(t-.5)*.314)),.046,amber,2,10);
    for(const dir of [-1,1]){
      b.ellipse(q.clone().add(V(0,0,.128*dir)),V(.066,.066,.033),foil,low?9:15,7);
      b.pearl(q.clone().add(V(0,0,.162*dir)),V(.047,.047,.033),C(cuts[i][1]),low?8:13,low?6:8);
    }
  }
  return {b,strings};
}

export function echoHarp(parent,low=false){
  const body=group(parent);body.name='Echo harp';
  const {b,strings}=carving(low);
  const instrument=b.build(body,'Mother of pearl, gilded soundbox and tuning pins',lustre());
  const stringsMesh=new Jeweller(),segments=low?13:23;
  for(const [i,{foot,top,tint}] of strings.entries()){
    stringsMesh.sheet(6,segments,(u,v)=>{
      const p=foot.clone().lerp(top,v).add(V(.0106*cos(TAU*u),0,.0106*sin(TAU*u)));
      return [p,tint.clone().multiplyScalar(.743+.47*sin(TAU*u)),i];
    },true);
  }
  const stringsMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const wires=stringsMesh.build(body,'Seven plucked strings',stringsMat);
  const {position,color}=wires.geometry.attributes;
  const wave=map(i=>-40,7);
  position.setUsage(T.DynamicDrawUsage);color.setUsage(T.DynamicDrawUsage);
  const idle=Array(7).fill(true),from=V(),to=V(),closest=V();
  function pluck(i,t){wave[i]=t;idle[i]=false}
  function tick(t,reduced=false){
    for(let i=0;i<7;i++)if(!idle[i]){
      const age=t-wave[i];
      idle[i]=age>1.02;
      const e=idle[i]?0:exp(-3.7*age);
      for(let j=0;j<=segments;j++){
        const v=j/segments;
        const offset=reduced?0:.039*e*sin(PI*v)*sin(65*age-3.37*v);
        for(let k=0;k<7;k++){
          const n=7*(i*(segments+1)+j)+k;
          position.setX(n,stringsMesh.positions[n*3]+offset*(1+.23*cos(TAU*k/6)));
          const brightness=1+e*(1.38+.76*sin(5.9*v-9.4*age));
          for(let c=0;c<3;c++)color.array[n*3+c]=stringsMesh.colors[n*3+c]*brightness+.71*e;
        }
      }
      color.needsUpdate=position.needsUpdate=true;
    }
  }
  function pick(ray){
    let hit=-1,r2=.078**2;
    body.updateWorldMatrix(true,false);
    for(const [i,{foot,top}] of strings.entries()){
      body.localToWorld(from.copy(foot));body.localToWorld(to.copy(top));
      const d=ray.distanceSqToSegment(from,to,closest);
      if(d<r2&&closest.distanceToSquared(ray.origin)<22**2){r2=d;hit=i}
    }
    if(hit!==-1)return hit;
    // Only tapping the frame replays a tune. A tap through the clear space
    // between the harp and the upright stones should still reach the stone.
    instrument.updateWorldMatrix(true,false);
    const picker=new T.Raycaster(ray.origin,ray.direction,0,22);
    return picker.intersectObject(instrument,false).length?7:-1;
  }
  return {body,strings,tick,pluck,pick};
}
