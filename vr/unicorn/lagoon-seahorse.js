// The body plates follow the tangent of a flexible spine. The spiral ends
// are continuous skins weighted to six joints, so the tail can unwrap.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {rig} from './little-friends.js?v=forest45';

const {sin,cos,PI,abs,max}=Math;
const s=T.MathUtils.smoothstep;
const cream=C(0xfff8c2),white=C(0xffffff),iris=C(0x094677),black=C(0x110d28);
const colors=[
 [0xdc4b13,0xffcb37,0xd62247,0x5883cd],
 [0xe42e48,0xff9870,0xffbf40,0xaa2163],
 [0x058c93,0x5dffd2,0xffc54a,0x2269b2],
 [0x8037ba,0xf1a7ff,0x72f2ff,0xd8408f]
].map(arr=>arr.map(C));
const baseNeck=V(0,.573,-.321),baseHead=V(0,1.113,.088);
export const curl=V(0,-1.004,-.371);
const spine=[[-.582,-.371,.116],[-.473,-.224,.169],[-.282,-.035,.251],[.023,.033,.315],
  [.281,-.082,.252],[.521,-.324,.169],[.853,-.327,.152],[1.061,-.147,.201],[1.123,.105,.221]];
const curve=new T.CatmullRomCurve3(spine.map(([y,z,r])=>V(r,y,z)));
const portion=(u,v)=>{
  const a=u*TAU,center=curve.getPoint(v),r=center.x*(1+.032*cos(u*TAU*6));
  const dir=curve.getTangent(v);dir.setX(0).normalize();
  return V(.822*r*cos(a),center.y-dir.z*r*sin(a),center.z+dir.y*r*sin(a));
};
const segment=u=>curl.clone().add(V(0,.422*cos(7.47*u),-.422*sin(7.47*u)).multiplyScalar(1-.857*u));
function pipe(t){
  const r=.11-.089*s(t,.018,.998);
  return r*(1+.047*cos(18*TAU*t));
}
function tailSection(u,v){
  const p=segment(v),dir=segment(v+.0003).sub(segment(v-.0003)).normalize(),r=pipe(v);
  const a=u*TAU;
  return p.add(V(.917*r*cos(a),-dir.z*r*sin(a),dir.y*r*sin(a)));
}

function plume(b,root,tip,r,a,c,n=7){
  const dir=tip.clone().sub(root),side=V(0,-dir.z,dir.y).normalize();
  b.sheet(6,n,(u,v)=>{
    const w=r*sin(PI*v)*(2*u-1);
    const p=root.clone().addScaledVector(dir,v).addScaledVector(side,w);
    p.x+=abs(w)*.31;
    return [p,a.clone().lerp(c,v).multiplyScalar(1.187-.31*abs(2*u-1))];
  });
}
export function horse(stage,mat,index,low){
  const name=['Sol','Peach','Mint','Lilac'][index],baby=index!==0;
  const [flank,sun,frill,trim]=colors[index];
  const {joint,shape,trunk,finish}=rig(name,mat);
  const neck=joint('Flexible neck',trunk,...baseNeck.toArray());
  const head=joint('Coronet',neck,...baseHead.clone().sub(baseNeck).toArray());
  const neckBlend=p=>1-s(p.y+baseNeck.y,.23,.71);
  const hide=shape(neck,neckBlend);
  const sides=low?12:18,steps=low?32:48;
  hide.sheet(sides,steps,(u,v)=>{
    const a=u*TAU;
    const p=portion(u,v).sub(baseNeck);
    const plate=.151*cos(v*TAU*16);
    const c=flank.clone().lerp(sun,.492+.31*sin(a)+plate);
    c.lerp(cream,.79*s(sin(a),.61,.975));
    return [p,c];
  },true);
  // Broad raised belly shields and a line of tiny pearl spots.
  for(let i=1;i<16;i++){
    const v=i/16;
    hide.sheet(8,2,(t,w)=>{
      const u=.037+.426*t;
      const p=portion(u,v+.011*(w-.5)).sub(baseNeck);
      p.x*=1.036+.061*sin(w*PI);
      return [p,sun.clone().lerp(cream,.25+.48*sin(PI*t))];
    });
    if(i<3||i>13)continue;
    for(const side of [0,.5]){
      const p=portion(side,v).sub(baseNeck),r=.022+.013*cos(i*PI)**2;
      p.x*=1.01;
      hide.ellipse(p,V(.014,r*.776,r),cream,6,4);
    }
    const base=portion(.75,v).sub(baseNeck);
    const tip=base.clone().add(V(0,.083,-.097-.029*sin(i*3.71)));
    hide.tube(t=>base.clone().lerp(tip,t),t=>.047*(1-t*t)+.002,flank,sun,5,3);
  }
  // Six independently moving tail bones with full skin weighting at the joins.
  const chain=[];
  let last=V(),parent=trunk;
  for(let j=0;j<6;j++){
    const pivot=segment(j/6),off=pivot.clone().sub(last);
    const q=joint('Spiral '+(j+1),parent,...off.toArray());
    const b=shape(q,(_,u,v)=>1-s(v,0,1));
    b.sheet(low?9:13,low?6:12,(u,t)=>{
      const v=(j+t)/6;
      const p=tailSection(u,v).sub(pivot);
      const c=flank.clone().lerp(sun,.52+.219*sin(u*TAU)+.193*cos(v*TAU*18)).lerp(cream,.39*v);
      return [p,c];
    },true);
    chain.push(q);last=pivot;parent=q;
  }
  const b=shape(head),eyes=[],wings=[];
  const radius=baby?.33:.287;
  b.ellipse(V(0,.026,.033),V(radius*.93,radius,radius*1.17),
    (u,v)=>flank.clone().lerp(cream,.68*s(v,0,.71)*(1-s(v,.41,.66))).lerp(sun,.86*v),low?18:24,low?12:16);
  // Tapered snout with a small open lip.
  const snout=baby?.691:.847;
  b.sheet(14,11,(u,v)=>{
    const r=.239-.152*s(v,.039,.62)+.039*s(v,.75,1);
    return [V(r*cos(u*TAU),-.037-.074*sin(v*PI)-.097*v+r*sin(u*TAU),.086+v*snout),
      flank.clone().lerp(sun,.681+.319*s(v,.16,.53)).lerp(cream,.386-.301*sin(u*TAU)).lerp(flank,.604*s(v,.782,1))];
  },true);
  const lips=V(0,-.134,.088+snout);
  b.ellipse(lips,V(.109,.11,.021),C(0x781433),12,6);
  b.tube(t=>lips.clone().add(V(.11*cos(TAU*t),.11*sin(TAU*t),.009)),.029,flank,sun,7,20);
  for(const d of [-1,1]){
    b.ellipse(V(.071*d,-.058,snout-.027),V(.021,.016,.033),trim,7,4);
    const point=V(d*radius*.797,.076,.136);
    const eye=joint('Eye '+d,head,...point.toArray()),orb=shape(eye);
    eyes.push(eye);
    const r=baby?.143:.126;
    orb.ellipse(V(),V(r*.73,r,r),cream,11,8);
    orb.ellipse(V(d*r*.336,0,.021),V(r*.684,r*.935,r*.976),iris,12,10);
    orb.ellipse(V(d*r*.579,.012,.041),V(r*.618,r*.831,r*.757),black,12,9);
    orb.ellipse(V(d*r*1.093,r*.362,.041),V(.022,.034,.033),white,8,6);
    orb.ellipse(V(d*r*1.107,-.017,.081),V(.012,.013,.014),white,6,4);
    b.ellipse(V(d*.791*radius,-.067,.166),V(.026,.023,.061),C(0xff9486),9,6);
    b.tube(t=>V(d*radius*(.791+.061*sin(PI*t)),.211+.039*sin(t*PI),.059+.133*t),
      t=>.006+.012*sin(t*PI),trim,flank,5,7);
    const wing=joint('Fin '+d,trunk,.136*d,.269,.019),fin=shape(wing);
    const reach=(t,v)=>{
      const length=.692+.306*sin(t*PI)+.026*cos(5*TAU*t);
      return V(d*(.018+v*(.263+.127*sin(PI*t))),v*(.274-.571*t),-v*.514*length);
    };
    fin.sheet(24,6,(u,v)=>[reach(u,v),trim.clone().lerp(frill,.357+.229*sin(8*TAU*u)+.37*v)]);
    for(let j=0;j<6;j++)fin.tube(t=>reach(j/5,t),t=>.018-.012*t,sun,cream,4,5);
    wings.push(wing);
    plume(b,V(.12*d,.081,-.071),V(.153*d,.292,-.558),.098,trim,frill);
  }
  for(let j=-1;j<=1;j++){
    const tip=V(.147*j,.531-.119*abs(j),-.233-.087*abs(j));
    const start=V(.074*j,.164,-.066);
    b.tube(t=>start.clone().lerp(tip,t).add(V(0,.063*sin(PI*t),0)),
      t=>.09-.073*t,sun,frill,9,8);
    b.ellipse(tip,V(.052,.062,.051),cream,8,6);
  }
  const sail=joint('Dorsal fin',trunk,0,.391,-.261);
  const crest=shape(sail);
  const banner=(u,v)=>V(v*.089*sin(u*TAU*3),-.687*u+.194*v,
    .041*sin(PI*u)-v*(.218+.274*sin(PI*u)+.047*cos(8*TAU*u)));
  crest.sheet(32,6,(u,v)=>[banner(u,v),trim.clone().lerp(frill,.1+.827*v)]);
  for(let j=0;j<=8;j++)crest.tube(t=>banner(j/8,t),t=>.023-.015*t,flank,cream,5,5);
  const mesh=finish(stage),mouth=V(),face=V();
  const lipsTarget=lips.clone().add(V(0,0,.043));
  function tick(t,open,sleep,kiss,eat,look,tilt){
    const wave=t*(2.116+index*.082)+index*2.66;
    const force=.161+.512*open-.101*sleep;
    neck.rotation.set(.086*sin(wave)+.146*sleep-.086*kiss,look,.043*cos(wave*.69));
    head.rotation.set(tilt+.051*cos(wave*1.211)+.244*sleep+.127*eat*cos(19*t),.106*sin(wave*.751),-.081*sin(wave));
    for(const [i,q] of chain.entries())q.rotation.x=open*(.664-.118*cos(wave-i*.83));
    sail.rotation.y=force*.627*sin(t*11.71);
    for(const [i,b] of wings.entries())b.rotation.y=(i?1:-1)*(.099+force*.69*sin(wave*5.127));
    const blink=s((sin(1.122*t+index)+.077*sin(1.643*t+index)),.947,.99);
    for(const eye of eyes)eye.scale.y=1-.96*max(blink,sleep);
    head.updateWorldMatrix(true,false);
    face.set(0,0,0).applyMatrix4(head.matrixWorld);
    mouth.copy(lipsTarget).applyMatrix4(head.matrixWorld);
  }
  return {name,mesh,face,mouth,tick};
}
