// Moonveil's resident axolotl. The broad external gills are feathered
// fronds. All six fronds move, as do the toes, eyelids and tail ribbon.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {rig} from './little-friends.js?v=pipkin39';

const {sin,cos,PI,abs}=Math,{smoothstep:s}=T.MathUtils;
const mint=C(0x58e8f9),violet=C(0x9149dc),tide=C(0x559deb),petal=C(0xff6eb1),cream=C(0xffefdc);
const ink=C(0x271050),night=C(0x241743),pupil=C(0x120920),pearl=C(0xecfffa);
const signs=[-1,1];

function frond(b,side,index,low){
  const length=1.091-.107*index,lift=.948-index*.613;
  const mid=t=>V(side*length*(t*(.882+.079*index)-.118*sin(PI*t)),lift*t+.149*sin(PI*t),-.11*t-.079*t*t);
  const stem=t=>.111-.094*t+.031*sin(PI*t);
  b.tube(mid,stem,violet,petal,low?6:9,11);
  // Soft pairs of tapered gill filaments, following the bend of the arch.
  for(let i=0;i<9;i++)for(const k of signs){
    const u=.168+i*.095;
    const base=mid(u);
    const size=.047+.088*sin(PI*u);
    const end=V(side*(.157-k*lift*.14),.143*k+.131*lift,.097+.089*sin(i*.932)).multiplyScalar(.56+.62*sin(PI*u));
    b.sheet(low?5:7,low?5:7,(u,v)=>{
      const a=TAU*u,h=size*(.044+sin(v*PI)**.68);
      const p=base.clone().addScaledVector(end,v);
      p.x+=h*cos(a)*.487;p.z+=h*sin(a)*.571;
      p.y+=h*cos(a)*side*.453;
      const hue=petal.clone().lerp(violet,.59*(1-v)).lerp(cream,s(v,.57,1)*(.317+.473*(i%2)));
      return [p,hue];
    },true);
  }
  b.ellipse(mid(1),V(.053,.052,.06),cream,8,6);
}

export function moonPup(parent,low){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.27});
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      outgoingLight=outgoingLight*.68+diffuseColor.rgb*(.16+.41*rim*rim);
      #include <opaque_fragment>
    `);
  };
  const {shape,joint,finish,trunk}=rig('Lumina',mat);
  const trunkShape=shape();
  trunkShape.sheet(26,23,(u,v)=>{
    const a=u*TAU,z=.62-2.511*v,r=.019+.887*sin(v*PI)**.644*(1.16-v*.906);
    const p=V(r*cos(a),r*.93*sin(a)+.271-.301*v,z);
    const tint=pearl.clone().lerp(mint,.29+.69*s(sin(a),-.67,.23)).lerp(tide,s(sin(a),.19,.96));
    return [p,tint];
  },true);
  // The living tail membrane and flank share one centreline. Blend the
  // ends of every span into the previous hinge to keep a continuous edge.
  const tail=[];
  let spine=trunk;
  for(let j=0;j<5;j++){
    const seg=.449;
    spine=joint('Tail '+(j+1),spine,0,j===0?.027:0,j===0?-1.272:-seg);tail.push(spine);
    const b=shape(spine,(_,u,v)=>1-v);
    const point=(v,c)=>V(0,.064*sin(c*4.31),-v*seg);
    b.sheet(13,5,(u,v)=>{
      const a=u*TAU,c=(v+j)/5,r=.014+.317*(1-c);
      const p=point(v,c).add(V(r*cos(a),r*sin(a),0));
      return [p,mint.clone().lerp(tide,.6+.397*sin(a))];
    },true);
    for(const side of signs)b.sheet(7,6,(u,v)=>{
      const c=(v+j)/5;
      const r=.283*(1-c)+.522*sin(PI*c)**.681;
      const p=point(v,c);
      p.y+=side*r*u*(.81+.119*sin(27*c));p.x=.039*u*sin(17*c);
      const color=violet.clone().lerp(petal,u).lerp(pearl,s(u,.71,.993));
      color.multiplyScalar(.881+.167*cos(97*c));
      return [p,color];
    });
  }

  const neck=joint('Broad smile',trunk,0,.939,.227),face=shape(neck);
  face.sheet(low?29:41,low?18:24,(u,v)=>{
    const a=u*TAU,b=PI*(v-.5)*.999,r=cos(b)**.841,y=.721*sin(b);
    const p=V(1.137*r*sin(a)*(1-.081*sin(b)),y,.917*r*cos(a));
    return [p,pearl.clone().lerp(mint,.193+s(y,.078,.632)*.619).lerp(tide,.53*s(-p.z,.03,.684))];
  },true);
  const eyes=joint('Moon blink',neck,0,.027,.691),gaze=shape(eyes);
  for(const sign of signs){
    const x=.509*sign;
    gaze.ellipse(V(x,.027,0),V(.259,.294,.146),night,19,13);
    gaze.ellipse(V(x,.031,.043),V(.239,.263,.136),(u,v)=>mint.clone().lerp(tide,s(v,.01,.371)).lerp(ink,s(v,.12,.65)),18,13);
    gaze.ellipse(V(x,.078,.093),V(.183,.202,.099),pupil,16,11);
    gaze.ellipse(V(x-.056,.143,.184),V(.074,.081,.043),pearl,10,7);
    gaze.ellipse(V(x+.103,-.081,.171),V(.032,.033,.029),cream,8,6);
    face.ellipse(V(sign*.723,-.224,.649),V(.149,.071,.042),C(0xff97a3),12,7);
    face.ellipse(V(sign*.108,-.039,.913),V(.023,.019,.014),violet,7,5);
    for(let j=0;j<5;j++){
      const p=V(sign*(.114+.122*j),.418+.072*sin(j*1.561),.783);
      p.z=.917*Math.sqrt(1-(p.x/1.132)**2)*Math.max(.41,1-.51*(p.y/.693)**2)-.022*j;
      face.ellipse(p,V(.047,.041,.049),j%2?pearl:C(0xffc866),8,6);
    }
  }
  face.tube(t=>V((t-.5)*.677,-.174-.094*sin(PI*t),.868-.024*cos(TAU*t)),t=>.027+.011*sin(PI*t),ink,ink,8,19);
  const gills=[];
  for(const sign of signs)for(let j=0;j<3;j++){
    const stem=joint('Coral '+gills.length,neck,.917*sign,.241-.231*j,-.042);
    frond(shape(stem),sign,j,low);gills.push(stem);
  }
  const arms=[];
  for(const side of signs)for(let j=0;j<2;j++){
    const arm=joint(j?'Paddle':'Paw',trunk,.48*side,j?.111:.473,j?-.893:.193);
    const b=shape(arm),hand=V(side*.579,-.19,.217);
    b.tube(t=>V(side*.579*t,-.19*t-.026*sin(t*PI),.217*t),t=>.194-.056*sin(PI*t),
      j?tide:mint,pearl,11,7);
    b.ellipse(hand,V(.209,.148,.19),pearl,11,8);
    for(let i=-1;i<=1;i++){
      const p=hand.clone().add(V(.218*side,-.054,i*.134));
      b.ellipse(p,V(.138,.069,.077),i===0?petal:C(0xffafc9),9,6);
    }
    arms.push({arm,side,j});
  }
  const mesh=finish(parent);
  function pose(t,{twirl,leap,splash,hello}){
    const beat=3.161*t;
    neck.rotation.set(-.084+.084*cos(t*2.41)-.133*leap,.116*sin(t*1.64),.079*cos(1.49*t)+.076*splash);
    neck.position.y=.969+.043*sin(t*2.173)+.073*hello;
    eyes.scale.y=.041+.959*s(abs(sin(1.036*t)),.018,.136)*(1-.91*splash)*(1-.877*hello);
    for(const [i,stem] of gills.entries()){
      const side=i>2?1:-1;
      stem.rotation.set(.071*cos(beat+i),side*(.09+.11*sin(beat+i*.441)),
        side*(.116*sin(beat*1.43+i*.889)+.197*leap+.087*hello));
    }
    for(const {arm,side,j} of arms){
      arm.rotation.set(.276*sin(beat+j),side*(.126+.261*cos(beat+j)+.419*splash),
        side*((j?-.24:.04)+.149*sin(beat+j)+(j?.418:.779)*leap+1.013*splash+.38*twirl+.521*hello));
    }
    for(const [j,fin] of tail.entries()){
      fin.rotation.set(.058+.097*sin(2.616*t+j*.63)+(.15*leap-.104*splash)*(1-.18*j),
        (.273+.201*twirl)*sin(beat-.49*j)+.131+.094*splash,0);
    }
  }
  return {mesh,pose};
}
