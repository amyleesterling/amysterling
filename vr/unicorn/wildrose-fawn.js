// Dapple, a spotted fawn. Author the body, hocks, ears and brow in one
// skin, then place the two lacquered eyes under articulated eyelids.
import * as T from 'three';
import {V,C,TAU} from '../cretaceous/field.js';
import {envelope,eye,iris,fur} from './wildrose-eyes.js?v=fawn44';
import {rig} from './little-friends.js?v=forest45';

const {PI,sin,cos,abs,sqrt,max,min,exp,hypot,atan2,acos}=Math;
const {clamp,lerp,smoothstep:s}=T.MathUtils;
const milk=C(0xffefcd),cream=C(0xffead2),chestnut=C(0x823728),tawny=C(0xd47438);
const cheek=C(0xff9e79),cinnamon=C(0xa64923),mink=C(0x4c2826),dark=C(0x2c1921);
const hoof=C(0x351e2a),peach=C(0xffb7b9),berry=C(0x83324e);
const soft=(v,w)=>exp(-(v*v)/(w*w));

function face(kin,head,low){
  const b=kin.shape(head),orb=iris(),lids=[],ears=[];
  const points=[
    [-.324,.003,.228,.004],[-.302,.071,.211,.147],[-.258,.117,.179,.23],
    [-.214,.147,.144,.28],[-.14,.197,.121,.305],[-.081,.244,.061,.287],
    [.008,.307,.003,.272],[.117,.309,-.018,.274],[.233,.266,-.034,.243],
    [.29,.193,-.047,.174],[.337,.099,-.051,.096],[.346,.001,-.053,.002]
  ];
  const curve=new T.CatmullRomCurve3(points.map(([y,x,z])=>V(x,y,z)));
  const radii=new T.CatmullRomCurve3(points.map(([y,x,z,r])=>V(r,y,0)));
  const skull=(a,v)=>{
    const q=curve.getPoint(v),x=q.x*sin(a);
    const radius=radii.getPoint(v).x;
    const eye=soft(q.y-.041,.137)*soft(abs(x)-.162,.123)*s(cos(a),.25,.81);
    return V(x,q.y,q.z+radius*cos(a)-.016*eye);
  };
  b.sheet(low?52:76,low?37:56,(u,v)=>{
    const p=skull(TAU*u,v),x=abs(p.x),y=p.y,z=p.z;
    const c=cinnamon.clone().lerp(tawny,.917-.373*s(y,.18,.346));
    const side=s(x,.054,.187);
    const lip=1-s(y,-.272+.144*side,-.147+.11*side);
    c.lerp(chestnut,.731*soft(x,.058)*s(z,.11,.219));
    c.lerp(milk,.96*lip*s(z,-.052,.113));
    c.lerp(milk,.773*soft(x-.203,.091)*soft(y-.031,.159)*s(z,.052,.181));
    c.lerp(cheek,.573*soft(x-.206,.036)*soft(y+.081,.031)*s(z,.014,.147));
    return [p,c];
  },true);
  // The lip line follows the pad of the muzzle on either side.
  const chin=kin.joint('Chin',head,0,-.213,.354);
  const lip=kin.shape(chin);

  lip.tube(t=>{
    const x=t*2-1;
    return V(.099*x,-.018+.029*x*x,.073-.069*x*x);
  },t=>.003+.004*sin(PI*t),mink,dark,6,15);
  const nose=V(0,-.125,.413);
  b.sheet(24,15,(u,v)=>{
    const a=TAU*u,t=(v-.5)*PI*.999,h=sin(t),x=sin(a)*cos(t);
    const p=nose.clone().add(V(.086*x*(1+.312*h),.059*h+.013*x*x,.058*cos(a)*cos(t)));
    return [p,dark.clone().lerp(C(0x9d6b6c),.599*s(h,.277,.924))];
  },true,true);
  b.ellipse(V(-.027,-.091,.455),V(.018,.006,.009),milk,8,5);
  for(const d of [-1,1]){
    b.ellipse(V(.054*d,-.131,.457),V(.013,.011,.009),C(0x190f19),7,5);
    b.tube(t=>skull(d*(.426+.481*t),.669+.017*sin(PI*t)-.037*t*t).add(V(.007*d,0,.008)),
      t=>.002+.01*sin(PI*t),chestnut,mink,6,12);
    for(let j=0;j<4;j++){
      const a=.619+j*.193;
      const p=skull(a*d,.708+.019*sin(j*2.321));
      p.z+=.006;
      b.ellipse(p,V(.016,.013,.013),milk,7,5);
    }
    lids.push(eye(kin,head,d,orb,low));
    const ear=kin.joint('Ear '+d,head,d*.166,.182,-.062),m=kin.shape(ear);
    const outer=(u,v)=>{
      const a=TAU*u,r=(.117*sin(PI*v)**.73+.006)*(1.34-.771*v);
      return V(d*(.047*v*v+r*cos(a)),.482*v-.046,
        (.471*r*sin(a)-.323*r*sin(a)**4)-.056*v*v);
    };
    m.sheet(22,low?14:19,(u,v)=>{
      const q=outer(u,v),a=TAU*u;
      let color=tawny.clone().lerp(mink,.827*s(v,.77,.961));
      color.lerp(milk,.91*s(sin(a),.16,.347)*(1-s(v,.816,.969)));
      color.lerp(cheek,.811*s(sin(a),.514,.817)*s(v,.141,.366)*(1-s(v,.609,.926)));
      return [q,color];
    },true);
    for(let j=0;j<5;j++){
      const p=outer(j<3?.079:.414,.152+j*.073);
      m.tube(t=>p.clone().add(V((j<3?-.027:.027)*d*t,.067*t,.014*t)),t=>.008*(1-.94*t),cream,milk,4,4);
    }
    ears.push({d,ear});
  }
  for(let j=0;j<5;j++){
    const a=j*.43;
    const start=V(-.096+.046*j,.283,-.088+.014*j);
    b.tube(t=>start.clone().add(V(.082*t+.059*sin(t*PI),(.094+.027*cos(a*3))*sin(t*PI)+.028*t-.026*t*t,.036*t*t+.141*t)),
      t=>.047*(1-.99*t**1.38),tawny,j%2===0?tawny:cinnamon,7,9);
  }
  function animate(t,blink,eat,alert,nod){
    for(const close of lids)close(blink);
    for(const {d,ear} of ears){
      ear.rotation.set(-.161+.147*cos(t*1.72+d)+.272*nod,
        -.147*d+.091*sin(t*1.913+d),-d*(.717+.146*cos(t*2.116+d)-.229*alert+.326*nod),'ZXY');
    }
    chin.rotation.x=.094*eat;
  }
  return {animate,nose};
}

function trunk(kin,low){
  const body=kin.shape(),offset=V(0,1.077,.323);
  const flank=(u,v,w=0)=>{
    const a=TAU*u,t=cos(PI*v),r=sin(PI*v)**.763;
    const z=.671*t-.04;
    const k=r*(.932+.111*sin(PI*(v+.207))+.176*soft(v-.746,.213));
    const y=.982+.083*t-.089*soft(.34-v,.141);
    const width=.283*k+w,height=.332*k+w;
    return V(width*cos(a),y+height*sin(a),z);
  };
  body.sheet(low?22:34,low?23:36,(u,v)=>{
    const a=TAU*u,y=sin(a);
    const c=cinnamon.clone().lerp(tawny,.564+.412*cos(a*3.86)**2);
    c.lerp(milk,1-s(y,-.742,-.241));
    c.lerp(chestnut,.843*s(y,.717,.985));
    c.lerp(cream,.791*s(v,.76,.982));
    c.lerp(milk,.971*(1-s(v,.041,.337)));
    return [flank(u,v),c];
  },true);
  // Ivory rosettes lie on the curve of the back instead of hovering
  // above the flank when the light grazes it.
  for(const d of [-1,1]){
    for(let row=0;row<3;row++){
      for(let j=0;j<7-row;j++){
        const center=.431+j*.064+.027*row;
        const u0=.118-.053*row+.011*sin(j*1.817+row*3.7);
        const h=.012+.007*sin(row*2.913+j*5)**2;
        body.sheet(9,2,(a,r)=>{
          const u=u0+r*h*sin(TAU*a),v=center+.014*r*cos(TAU*a);
          return [flank(d<0?.5-u:u,v,.006),milk.clone().lerp(tawny,.16*r)];
        },true);
      }
    }
  }
  const neck=kin.joint('Neck',kin.trunk,...offset.toArray());
  const n=kin.shape(neck,(q,u,v)=>1-s(v,.033,.848));
  n.sheet(17,17,(u,v)=>{
    const a=TAU*u,r=.141+.094*(1-v)**1.717;
    const q=V(r*cos(a),-.084+.604*v-.029*sin(a),.288*v+r*1.074*sin(a));
    const c=tawny.clone().lerp(chestnut,s(-sin(a),.311,1));
    c.lerp(milk,.931*s(sin(a),.263,.816));
    return [q,c];
  },true);
  const brush=kin.joint('Tail',kin.trunk,0,.992,-.557),tuft=kin.shape(brush);
  tuft.sheet(13,10,(u,v)=>{
    const a=TAU*u,r=(.093*sin(PI*v)**.612+.004)*(1.517-.963*v);
    const p=V(r*cos(a),.047*sin(PI*v)-.157*v+r*sin(a),-.274*v);
    return [p,sin(a)>.421?tawny:cream];
  },true);
  const head=kin.joint('Head',neck,0,.501,.304);
  return {neck,head,brush};
}
const ankleY=.119;
function pose(distance,out,x=0,z=0){
  const u=distance/1.312,v=1-u;
  const a=atan2(-.987*v,1)-.284*v*v;
  out.set(.643*v*v+x*cos(a)+z*sin(a),0,distance-x*sin(a)+z*cos(a));
  return a;
}
function limb(kin,fore,d){
  const side=fore?'Fore':'Hind',ankleZ=fore?.341:-.391;
  const top=kin.joint(side+' shoulder '+d,kin.trunk,d*(fore?.176:.179),fore?.934:.918,ankleZ);
  const upper=fore?.429:.432,lower=fore?.405:.419;
  const knee=kin.joint(side+' joint '+d,top,0,-upper,0);
  const distal=kin.joint(side+' hoof '+d,knee,0,-lower,0);
  const leg=kin.shape(top);
  const r=fore?.113:.141;
  leg.sheet(13,14,(u,v)=>{
    const a=u*TAU,w=(.047+(r-.047)*(1-s(v,.173,.863)))*(.17+.83*s(v,0,.281));
    const p=V(w*cos(a)-d*.083*(1-s(v,.066,.547)),.143-(upper+.143)*v,1.228*w*sin(a));
    const c=tawny.clone().lerp(cream,.844*s(v,.61,.996));
    c.lerp(cinnamon,.431*s(sin(a),-.351,1));
    if(fore)c.lerp(milk,.916*s(sin(a),-.441,.794)*(1-s(v,.213,.651)));
    return [p,c];
  },true);
  const shin=kin.shape(knee,(_p,_u,v)=>1-s(v,0,.18));
  shin.sheet(12,11,(u,v)=>{
    const a=u*TAU,w=.047-.015*sin(PI*v);
    return [V(w*cos(a),-lower*v,w*(1.33-.311*v)*sin(a)),cream.clone().lerp(tawny,.317+.231*sin(a))];
  },true);
  const foot=kin.shape(distal);
  foot.ellipse(V(0,.007,0),V(.048,.051,.049),milk,10,7);
  foot.ellipse(V(0,-.027,.011),V(.049,.043,.061),mink,10,5);
  for(const sign of [-1,1])foot.sheet(10,5,(u,v)=>{
    const a=TAU*u,k=.327+.673*s(v,0,.762);
    return [V(sign*.029+.028*k*cos(a),-.026-(ankleY-.026)*v,.036*k+.084*k*sin(a)),hoof.clone().lerp(mink,.59*v)];
  },true);
  // Each hoof plant is fixed in the world through the contact interval.
  // The short initial and final steps match the animal's resting pose.
  const parity=(fore?(d===1?1:3):(d===1?2:0));
  const rests=[0];
  for(let x=.069+parity*.045;x<1.289;x+=.218)rests.push(x);
  rests.push(1.312);
  const poi=V(),a0=V(),a1=V(),st=V();
  function solve(travel,hop,crouch){
    const x=travel*1.312;
    let i=1;
    while(i<rests.length-1&&x>rests[i])i++;
    const high=rests[i],low=rests[i-1],phase=s(x,lerp(low,high,.269),lerp(low,high,.731));
    const angle=pose(x,st,top.position.x,ankleZ);
    pose(low,a0,top.position.x,ankleZ);pose(high,a1,top.position.x,ankleZ);
    poi.copy(a0).lerp(a1,phase).sub(st);
    const lift=.073*sin(PI*phase)*min(1,(high-low)/.198)+hop*(fore?.244:.163);
    const vertical=top.position.y-ankleY-lift-crouch;
    const dx=poi.x*cos(angle)-poi.z*sin(angle),roll=atan2(dx,vertical);
    const y=hypot(vertical,dx);
    const z=poi.x*sin(angle)+poi.z*cos(angle)+(fore?-.122:.148)*hop;
    const D=hypot(y,z),a=atan2(-z,y)+(fore?-1:1)*acos(clamp((upper*upper+D*D-lower*lower)/(2*upper*D),-1,1));
    const b=atan2(-z-upper*sin(a),y-upper*cos(a));
    top.rotation.set(a,0,roll,'ZXY');
    knee.rotation.x=b-a;
    distal.rotation.set(-b+.463*lift,0,-roll,'XZY');
    return lift;
  }
  return solve;
}

export function fawn(parent,low){
  const kin=rig('Dapple',fur());
  const {neck,head,brush}=trunk(kin,low);
  const faceRig=face(kin,head,low);
  const legs=[];
  for(const fore of [true,false])for(const d of [-1,1])legs.push(limb(kin,fore,d));
  const mesh=kin.finish(parent);
  envelope(mesh,1.13,2.224);
  const muzzle=V(),temple=V();
  function animate(t,{travel,nod,side,pleased,pet,hop,crouch,sniff,hover}){
    const phase=t*2.463,breath=.013*sin(phase*.741);
    kin.trunk.position.y=.377*hop-crouch;
    mesh.rotation.y=pose(travel*1.312,mesh.position);
    let raised=0;
    for(const solve of legs)raised+=solve(travel,hop,crouch);
    const listen=s(cos(t*1.073),.733,.996)*.413+hover*.43;
    neck.rotation.set((.021*sin(phase)+breath)*(1-nod)+1.244*nod-.063*hop+.197*raised,
      -.521*mesh.rotation.y+.083*cos(t*.931)*(1-nod)+side*.414,-.247*side,'YXZ');
    head.rotation.set((.071+.071*cos(phase*.723))*(1-nod)-.304*nod-.064*hover-.047*sniff,
      -.241*mesh.rotation.y+.183*sin(1.384*t)*(1-nod)+side*.292,.083*sin(1.16*t)*(1-nod)+.176*pet,'YXZ');
    const blink=max(s(cos(1.961*t+.301*sin(t*2.4)),.981,.999),pet*.943,nod*.431);
    faceRig.animate(t,blink,min(1,.28*sniff+.782*pleased+.13*pet),listen,nod);
    brush.rotation.set(-.19-.26*pleased,.426*sin(t*3.712)+.45*pleased*sin(12.277*t),.21*pet);
    head.updateWorldMatrix(true,false);
    muzzle.copy(faceRig.nose).applyMatrix4(head.matrixWorld);
    temple.set(0,.249,.085).applyMatrix4(head.matrixWorld);
  }
  return {mesh,head,muzzle,temple,animate};
}
