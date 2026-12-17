// The eight window boxes answer the seven notes in the greeting.
// Each lily has two whorls of petals. Every petal rotates about its
// own base so that the outline and the vein down its spine stay intact.
import * as T from 'three';
import {V,TAU,group} from '../cretaceous/field.js';
import {Inlay,gold,champagne,teal} from './ornaments.js?v=opal5';
import {noteStep} from './chimes.js?v=rose62';
import {bays,sill} from './wish-plan.js?v=rose62';

const {sin,cos,PI,abs}=Math;
const {smoothstep:s,lerp}=T.MathUtils;
const up=V(0,1,0);

function petal(low,inner){
  const rows=low?8:14,cols=low?6:10;
  const g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position;
  const tint=new T.BufferAttribute(new Float32Array(3*p.count),3);
  const heart=new T.Color(0xffd275),white=new T.Color(0xfff8fc),outer=new T.Color(0xffa5c9),c=new T.Color();
  for(let i=0;i<p.count;i++){
    const u=2*p.getX(i),v=p.getY(i)+.5;
    const a=sin(PI*v),w=sin(PI*v**1.2)**.65;
    // Leave room for the adjacent sepal even at the tightest point
    // in the closed bud. The outer five cup around the inner five.
    const y=v+.018*a*u*u;
    const z=(inner?.073:.095)+(inner?.057:.097)*a+.071*v**4-.041*w*u*u+.012*cos(PI*u)*a;
    const minimum=inner?.317:.592;
    const clearance=.694*(y*sin(minimum)+z*cos(minimum));
    const x=Math.min(clearance,.003+(inner?.222:.327)*w)*u;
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
  // Five folded blades in a small chased cup. The raised veins share
  // the vertices of the folded leaf, including the tip and the margins.
  const light=new T.Color(0x97fbe0),dark=new T.Color(0x075657),golden=new T.Color(0xffdc8e);
  const facets=b.low?8:12,rows=b.low?9:15;
  for(let i=0;i<5;i++){
    const dir=i%2?1:-1,wide=i<2,front=i===4;
    const height=[.21,.257,.665,.722,.511][i],span=wide?.443:front?.039:.305;
    const offset=front?.434:wide?.223:.134,drift=facing*(wide?.038:.02);
    const jade=new T.Color([0x147976,0x19a590,0x359d86,0x21afa5,0x60bf86][i]);
    const blade=(u,v)=>{
      const a=u*2-1,sweep=sin(PI*v),w=sin(PI*v**1.14)**.715;
      const half=(front?.124:wide?.093:.101)*(.016+w);
      const flip=(i%2?1:-1)*(.15+.84*v);
      const roll=front?1.45-.21*v:flip;
      const rib=(.021*(1-abs(a))+.016*a*a)*w;
      const heightCurve=v*height+sweep*(wide?.115:.092)-.045*v**5;
      const breadth=half*a;
      return V(base.x-side*(.016+offset*v+.111*sweep+breadth*cos(roll)+rib),
        base.y+heightCurve+breadth*(front?.09:wide?.714:.27)-.028*w*a*a,
        base.z+span*dir*v+drift*v+breadth*(front?1:sin(roll))+.027*sin(v*PI*2)*dir);
    };
    const paint=(u,v)=>{
      const edge=abs(u*2-1),stripe=.07*cos(21*u+3*v);
      const c=dark.clone().lerp(jade,s(v,.01,.48));
      c.lerp(light,.32*v+.14*edge+stripe);
      return edge===1?c.lerp(golden,.59):c.multiplyScalar(1-.19*edge);
    };
    b.cloth('enamel',paint,blade,facets,rows);
    // The fine gold line follows the centre row at each station. Taper
    // to the same point as the green rather than overhanging it.
    b.cloth('gilt',champagne,(u,v)=>{
      const centre=blade(.5,v);
      const neighbour=blade(.5+(u<.5?-1:1)/facets,v);
      const p=centre.lerp(neighbour,.245*(1-.81*v));
      p.x-=side*.0025*sin(v*PI);
      return p;
    },1,rows);
  }
}
function lily(b,side,z,index){
  const {low}=b;
  const centre=index===0,r=centre?.395:.252,h=centre?2.14:1.69;
  const base=V(side*4.86,sill+.078,z),p=V(side*4.772,h,z+index*.058);
  const axis=V(-side,.413,.127-.175*index).normalize();
  const front=new T.Quaternion().setFromUnitVectors(up,axis);
  const stem=t=>base.clone().lerp(p,t).add(V(-side*.153*sin(t*PI),0,.113*sin(t*TAU+PI)*side));
  b.strand('gilt',gold,.031,stem,low?9:14,low?5:7);
  b.turn('gilt',gold,base.x,sill,z,[[.149,-.016],[.155,.014],[.144,.032],[.121,.038],
    [.086,.068],[.076,.117],[.109,.151],[.113,.168],[.078,.183],[.031,.195]],low?12:20);
  b.turn('enamel',teal,base.x,sill,z,[[.121,.037],[.115,.047],[.094,.065],[.079,.096],[.077,.118]],low?12:20);
  leaves(b,base,side,index);
  for(let k=0;k<9;k++){
    const a=k*TAU/9;
    const tip=V(.162*sin(a),.446+.086*sin(5*a),.162*cos(a))
      .applyQuaternion(front).multiplyScalar(r).add(p);
    b.rod('gilt',gold,p,tip,r*.018,r*.012,5);
    b.bead('nacre',0xffcf73,...tip.toArray(),r*.049,r*.064,r*.049,front,low?8:12);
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
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 petalUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npetalUV=uv;');
    shader.fragmentShader='varying vec2 petalUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 f=vec2(abs(petalUV.x-.5)*2.,petalUV.y);
      float ripple=(f.x*6.+.27*sin(f.y*4.+.8*f.x)+.12*sin(f.x*5.+.9))*6.283;
      float ridge=pow(.5+.5*cos(ripple),9.)*sin(f.y*3.14159);
      float middle=1.-smoothstep(.005,.038,f.x);
      float lightEdge=smoothstep(.88,.998,f.x);
      float focus=1.-smoothstep(.20,2.,fwidth(ripple));
      diffuseColor.rgb*=1.+focus*(.18*ridge+.25*middle);
      diffuseColor.rgb+=vec3(.19,.13,.07)*lightEdge*(.28+.72*f.y);
    `);
  };
  const layers=[false,true].map(inner=>{
    const petals=new T.InstancedMesh(petal(low,inner),material,buds.length*5);
    petals.name=inner?'Bell hearts':'Opening petals';petals.receiveShadow=true;
    petals.frustumCulled=false;
    petals.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(petals);
    return petals;
  });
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
        const inner=j>=5,petals=layers[inner?1:0];
        const a=j*TAU/5+phase+(inner?PI/5:0);
        const angle=lerp(inner?.379:.653,inner?.836:1.237,open)+.041*cos(3*a)+nod;
        rot.copy(front).multiply(turn.setFromAxisAngle(up,a))
          .multiply(turn.setFromAxisAngle(axis,angle));
        const length=r*(inner?.766:1)*(1+.038*sin(2*a));
        m.compose(p,rot,scale.setScalar(length));
        petals.setMatrixAt(id+j%5,m);
        c.setHex(color).lerp(white,(inner?.29:.02)+.16*open).multiplyScalar(.876+.26*open+.61*flash);
        petals.setColorAt(id+j%5,c);
      }
      id+=5;
    }
    for(const petals of layers){petals.instanceMatrix.needsUpdate=true;petals.instanceColor.needsUpdate=true}
  }
  const scale=V();
  update(0,-1);
  return update;
}
