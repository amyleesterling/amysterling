// The eight window boxes answer the seven notes in the greeting.
// Each lily has two whorls of petals. Every petal rotates about its
// own base so that the outline and the vein down its spine stay intact.
import * as T from 'three';
import {V,TAU,group} from '../cretaceous/field.js';
import {Inlay,gold,champagne,teal} from './ornaments.js?v=opal5';
import {noteStep} from './chimes.js?v=lilybells32';
import {bays} from './wish-glass.js?v=lilybells32';

const {sin,cos,PI,abs}=Math;
const {smoothstep:s,lerp}=T.MathUtils;
const up=V(0,1,0);

function petal(low){
  const rows=low?7:12,cols=low?4:8;
  const g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position;
  const tint=new T.BufferAttribute(new Float32Array(3*p.count),3);
  const heart=new T.Color(0xffd275),white=new T.Color(0xfff8fc),outer=new T.Color(0xffa5c9),c=new T.Color();
  for(let i=0;i<p.count;i++){
    const u=2*p.getX(i),v=p.getY(i)+.5;
    const a=sin(PI*v),w=sin(PI*v**1.21)**.68;
    const x=(.018+.32*w)*u;
    const y=v+.084*v**4*u*u;
    const z=.161*v**4-.09*a-.126*w*u*u+.029*cos(PI*u)*a;
    p.setXYZ(i,x,y,z);
    c.copy(heart).lerp(outer,s(v,.03,.56));
    c.lerp(white,.12+.68*s(v,.61,1)+.19*(1-s(abs(u),.01,.14)));
    c.multiplyScalar(1-.22*a*u*u);
    tint.setXYZ(i,c.r,c.g,c.b);
  }
  g.setAttribute('color',tint);g.computeVertexNormals();
  return g;
}

function leaves(b,base,side,facing){
  // Curved enamel leaves and a raised central vein.
  for(let i=0;i<5;i++){
    const dir=i%2?1:-1,span=i<2?.55:.39,tilt=(i<2?.23:.67)+.065*i;
    const point=(u,v)=>{
      const w=(u-.5)*sin(PI*v)**.8;
      return V(base.x-side*(.146*v+.149*sin(v*PI)+.14*w),
        base.y+v*tilt+.13*sin(PI*v)+w*.216,
        base.z+span*v*dir+.091*facing*v-.23*w*dir);
    };
    b.cloth('enamel',[teal,0x1ba598,0x54cba2,0x39b7c9,0x6ed09d][i],point,3,b.low?6:11);
    b.strand('gilt',champagne,.009,t=>point(.5,t),9,4);
  }
}
function lily(b,side,z,index){
  const {low}=b;
  const centre=index===0,r=centre?.395:.252,h=centre?2.14:1.69;
  const base=V(side*4.86,.887,z),p=V(side*4.816,h,z+index*.087);
  const axis=V(-side,.413,.127-.175*index).normalize();
  const front=new T.Quaternion().setFromUnitVectors(up,axis);
  const stem=t=>base.clone().lerp(p,t).add(V(-side*.153*sin(t*PI),0,.113*sin(t*TAU+PI)*side));
  b.strand('gilt',gold,.031,stem,low?9:14,low?5:7);
  b.turn('gilt',gold,base.x,.769,z,[[.154,0],[.134,.091],[.069,.142],[.114,.232],[.024,.27]],low?9:14);
  leaves(b,base,side,index);
  for(let k=0;k<9;k++){
    const a=k*TAU/9;
    const tip=V(.162*sin(a),.446+.086*sin(5*a),.162*cos(a))
      .applyQuaternion(front).multiplyScalar(r).add(p);
    b.rod('gilt',gold,p,tip,r*.018,r*.012,5);
    b.bead('light',0xffe5a8,...tip.toArray(),r*.06,undefined,undefined,null,low?6:8);
  }
  b.bead('gilt',champagne,...p.toArray(),r*.186,undefined,undefined,null,9);
  return {p,r,front};
}

export function bellLilies(parent,low){
  const root=group(parent),b=new Inlay(low),buds=[];
  root.name='The bell lilies';
  for(const [i,z] of bays.entries())for(const k of [-1,1]){
    const beat=2*i+(k>0?1:0);
    const color=[0xff93c1,0xffcfeb,0xffa377,0xfed6fd,0xe0a4ff,0xffc088,0xff99b9,0xffdeef][beat];
    for(const j of [-1,0,1]){
      const bud=lily(b,k,z+j*1.075,j);
      const delay=noteStep*Math.min(beat,6)+.095*abs(j);
      const phase=i*.873+j*.176;
      buds.push({...bud,color,delay,phase,start:0,open:0});
    }
  }
  b.finish(root,false);
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,
    roughness:.378,metalness:.05,emissive:0xff9e59,emissiveIntensity:.046});
  const petals=new T.InstancedMesh(petal(low),material,buds.length*10);
  petals.name='Opening petals';petals.receiveShadow=true;
  petals.frustumCulled=false;
  petals.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(petals);
  const turn=new T.Quaternion(),rot=new T.Quaternion(),m=new T.Matrix4(),c=new T.Color();
  const white=new T.Color(0xfff8ff),axis=V(1,0,0);
  let last=-1,quiet=false,strike=-Infinity;
  function update(t,age,visible=true){
    root.visible=visible;
    if(!visible||last===t)return;
    last=t;
    const asleep=age<0||age>6;
    if(asleep&&quiet)return;
    quiet=asleep;
    // A second peal can arrive halfway through a bloom. Keep the
    // current angle until this particular bud hears its next note.
    if(age>=0&&abs(t-age-strike)>.001){
      strike=t-age;
      for(const bud of buds)bud.start=bud.open;
    }
    let id=0;
    for(const bud of buds){
      const {p,r,front,color,delay,phase}=bud;
      const q=age-delay;
      const open=bud.open=asleep?0:lerp(bud.start,1,s(q,0,.66))*(1-s(q,2.82,4.95));
      const flash=s(q,0,.42)*(1-s(q,.55,2.18));
      const nod=.056*open*s(q,0,.46)*sin(4.63*q+phase);
      for(let j=0;j<10;j++){
        const inner=j>=5;
        const a=j*TAU/5+phase+(inner?PI/5:0);
        const angle=lerp(inner?.23:.39,inner?.82:1.264,open)+.055*cos(3*a)+nod;
        rot.copy(front).multiply(turn.setFromAxisAngle(up,a))
          .multiply(turn.setFromAxisAngle(axis,angle));
        const length=r*(inner?.766:1)*(1+.038*sin(2*a));
        m.compose(p,rot,scale.setScalar(length));
        petals.setMatrixAt(id,m);
        c.setHex(color).lerp(white,(inner?.29:.02)+.16*open).multiplyScalar(.876+.26*open+.61*flash);
        petals.setColorAt(id++,c);
      }
    }
    petals.instanceMatrix.needsUpdate=true;petals.instanceColor.needsUpdate=true;
  }
  const scale=V();
  update(0,-1);
  return update;
}
