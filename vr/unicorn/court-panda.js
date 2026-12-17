// Pomelo, red panda cub. The coat is painted in the rest pose, including
// the ankle socks and tail rings. The paws can grasp the same moving fruit
// as the screen and headset layers, even during a bow or a chew.
import * as T from 'three';
import {V,C,PI,TAU,s,sin,cos,abs,max,min,sqrt,lerp} from './court-plan.js?v=petals36';
import {rig} from './little-friends.js?v=honey43';
import {eyes,socket} from './kin-faces.js?v=honey43';

const orange=C(0xe9541b),flame=C(0xff882b),copper=C(0xac2818),toffee=C(0x92371b);
const deep=C(0x281929),brown=C(0x491824),pad=C(0x9b464f),plum=C(0x241325);
const cream=C(0xffedd2),white=C(0xfff7e5),pink=C(0xffb79b),milk=C(0xffd893);
const bell=(x,w)=>Math.exp(-x*x/(w*w));
const down=V(0,-1,0);
function pile(){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.837});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 fibres;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      fibres=vec3(position.x*356.,position.y*143.,position.z*342.+position.y*73.);
    `);
    shader.fragmentShader='varying vec3 fibres;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 wisps=fract(floor(fibres)*vec3(.1373,.117,.12109));
      wisps+=dot(wisps,wisps.zyx+17.13);
      float streak=fract(wisps.x*(wisps.z+wisps.y));
      diffuseColor.rgb*=1.+(streak-.5)*.387*(1.-smoothstep(.36,2.76,length(fwidth(fibres))));
    `).replace('#include <opaque_fragment>',`
      float rim=1.-abs(dot(normalize(vViewPosition),normal));
      outgoingLight+=rim*rim*rim*(diffuseColor.rgb*.28+vec3(.086,.034,.017));
      #include <opaque_fragment>
    `);
  };
  return mat;
}

function ear(kin,head,d,low){
  const pivot=kin.joint('Ear '+d,head,.249*d,.191,-.044);
  const b=kin.shape(pivot);
  b.sheet(low?17:26,13,(u,v)=>{
    const a=TAU*u,w=.157*(.041+sin(PI*v)**.651)*(1.081-.46*v);
    const p=V(.142*d*v+w*cos(a),-.061+.361*v,.91*w*sin(a)-.016*v);
    const c=copper.clone().lerp(cream,s(v,-.02,.433));
    const inside=s(sin(a),.553,.94)*(1-s(v,.781,.931));
    c.lerp(brown,inside).lerp(pink,inside*.569*(1-abs(v-.61)));
    return [p,c];
  },true);
  for(let k=0;k<8;k++){
    const x=(k-3.5)*.026;
    b.tube(t=>V(.067*d+x+x*t*.451,.113+.083*t+.013*cos(8.6*k),.073+.056*t-.014*abs(k-3)),
      t=>.026-.024*t,milk,white,5,5);
  }
  return pivot;
}
function face(kin,neck,low){
  const head=kin.joint('Head',neck,0,.237,.073);
  const b=kin.shape(head);
  function skull(a,h){
    const x=sin(a)*cos(h),y=sin(h),z=cos(a)*cos(h);
    const mouth=bell(y+.256,.32)*s(z,.499,.961);
    const cheeks=bell(y+.27,.347);
    return V(x*(.391+.046*cheeks-.019*y),.326*y,
      .331*z+.076*mouth+.014*cheeks-.021*bell(abs(x)-.437,.238)*bell(y-.173,.291)*s(z,.31,.77));
  }
  b.sheet(low?52:84,low?37:56,(u,v)=>{
    const p=skull(TAU*u,(v-.5)*PI*.9998),x=abs(p.x),y=p.y,z=p.z;
    const front=s(z,-.033,.141);
    const c=orange.clone().lerp(flame,.631*s(y,-.116,.317)).lerp(toffee,1-s(y,-.326,-.087));
    const cheek=front*s(x,.154,.298)*(1-s(y,.017+.334*(x-.311),.121));
    c.lerp(cream,cheek);
    const bib=(1-s(y,-.197,-.041))*bell(x,.278)*s(z,.11,.317);
    c.lerp(white,min(1,bib*1.641));
    const streak=bell(x-.164+.426*(y-.029),.083)*front*(1-s(y,.049,.166));
    c.lerp(brown,.91*streak);
    const brow=bell(x-.174,.091)*bell(y-.169+.314*(x-.183),.044)*front;
    c.lerp(white,min(1,1.347*brow));
    const chin=bell(y+.089,.057)*bell(x,.149)*s(z,.267,.38);
    c.lerp(cream,chin).lerp(pink,.394*bell(x-.281,.043)*bell(y+.071,.033));
    return [p,c];
  },true,true);
  const lens=eyes(28),lids=[],ears=[];
  for(const d of [-1,1]){
    const lid=socket(kin,head,d,{eyeSpacing:.181,coat:toffee,cream:pink},lens,low);
    lid.axis.rotation.y=d*.431;
    lid.axis.position.z=.305;
    lids.push(lid);
    ears.push(ear(kin,head,d,low));
    for(let j=0;j<6;j++){
      const a=j/5,h=-.153+.154*a,reach=.453+.024*sin(4.17*j);
      const path=t=>V(d*(.307+(reach-.307)*t),h+(.131*a-.036)*t+.011*sin(t*PI),.103-.097*t);
      b.tube(path,t=>.062*(1-.989*t),cream,a>.8?milk:white,7,5);
    }
    const cheek=V(.067*d,-.104,.361);
    b.ellipse(cheek,V(.107,.081,.069),white,13,9);
    for(let j=0;j<3;j++){
      b.ellipse(cheek.clone().add(V(d*(.041+.023*j),.014-.024*j,.059-.013*j)),V(.007,.006,.007),brown,6,4);
      b.tube(t=>V(d*(.121+.163*t),-.086-.029*j+.041*t-.016*sin(PI*t),.411-.084*t),
        t=>.0027-.0022*t,pad,cream,4,6);
    }
    b.tube(t=>V(.121*d*t,-.147-.016*sin(PI*t)+.024*t*t,.433-.022*t*t),
      t=>.007-.003*t,plum,brown,5,10);
  }
  const jaw=kin.joint('Chin',head,0,-.144,.324),lips=kin.shape(jaw);
  lips.ellipse(V(0,-.014,.041),V(.114,.064,.061),cream,16,8);
  lips.ellipse(V(0,-.011,.078),V(.076,.039,.022),brown,14,8);
  lips.ellipse(V(0,-.034,.083),V(.053,.021,.026),pink,12,7);
  b.sheet(22,11,(u,v)=>{
    const a=TAU*u,h=PI*(v-.5)*.999,z=cos(a)*cos(h),x=sin(a)*cos(h),y=sin(h);
    const p=V(.08*x*(1+.387*y),-.063+.058*y+.018*x*x,.418+.044*z);
    return [p,plum.clone().lerp(toffee,.419*s(y,-.07,.81))];
  },true,true);
  b.ellipse(V(-.023,-.035,.454),V(.017,.006,.004),milk,8,4);
  b.tube(t=>V(0,-.091-.056*t,.436),.006,brown,plum,6,5);
  for(let j=-2;j<=2;j++){
    const x=.032*j;
    b.tube(t=>V(x+.041*t,.283+.116*t-.014*abs(j),.042-.173*t*t),t=>.041-.038*t,orange,flame,6,7);
  }
  return {head,move(t,{sleep,chew,pleased,tickle,tilt,nod}){
    const blink=max(s(cos(1.972*t+.273*cos(t*.637)),.976,.999),sleep,.861*pleased,.944*tickle);
    for(const [i,{lid,lower,axis}] of lids.entries()){
      axis.position.z=.305-.013*blink;
      lid.rotation.x=1.081*blink;lower.rotation.x=-.877*blink;
      lid.scale.setScalar(1+.016*blink);
      const d=i*2-1;
      ears[i].rotation.set(.137*cos(3.667*t+d)+.194*tickle,.048*sin(5.132*t+d),
        -d*(.097+.169*tickle+.413*sleep+.084*pleased));
    }
    jaw.rotation.x=.139*pleased+.238*chew;
    head.rotation.set(.071*sin(3.531*t)*(1-sleep)+.284*sleep+.187*nod-.117*tickle,
      .181*cos(1.766*t)*(1-sleep)+.451*tilt,-.081*tilt+.092*cos(t*2.14)+.174*sleep+.231*tickle,'YXZ');
  }};
}

function tail(kin,hip,low){
  const joints=[],n=11,L=.134;
  let parent=hip;
  for(let j=0;j<n;j++){
    const knot=kin.joint('Ring '+j,parent,0,j===0?-.066:0,j===0?-.217:-L);
    const tube=kin.shape(knot,(_,u,v)=>1-s(v,0,.873));
    const slices=low?14:21;
    tube.sheet(slices,9,(u,v)=>{
      const a=TAU*u,x=(j+v)/n,r=.017+.148*(.624+.529*sin(PI*x)**.733)*(1-.961*s(x,.921,1));
      const brush=(.022*cos(7*a+7.136*x)+.033*sin(17*a-14*x));
      const p=V((1+brush)*r*cos(a),.941*(1+brush)*r*sin(a),-L*v);
      const light=.817*bell(x-.973,.037)+.919*s(cos(TAU*6.13*x+.116*cos(5*a)),.016,.476);
      const c=toffee.clone().lerp(copper,.67*x).lerp(flame,min(1,light)).lerp(cream,s(x,.931,.977));
      return [p,c];
    },true);
    joints.push(knot);parent=knot;
  }
  return (t,sleep,play,hop)=>{
    for(const [i,q] of joints.entries()){
      const wiggle=.049*sin(t*4.114-i*.423)+.062*play*cos(6.833*t-i*.391);
      const x=[.421,.214,.073,-.149,-.119,-.063,.047,.046,-.023,-.071,-.083][i]+wiggle;
      const y=[.646,.405,.279,.011,-.148,-.168,-.141,.034,.082,.144,.137][i]+.086*cos(2.674*t-i*.613);
      const tuck=[.97,.657,.396,.421,.389,.38,.39,.353,.319,.367,.281][i];
      q.rotation.set(lerp(x+.051*hop,i===0?.061:i>1&&i<7?.121:.014,sleep),
        lerp(y,tuck,sleep),.033*cos(1.136*t+i));
    }
  };
}

function limb(kin,d){
  const joint=kin.joint('Shoulder '+d,kin.trunk,.204*d,.594,.012);
  const A=.254,B=.236;
  const bend=kin.joint('Elbow '+d,joint,0,-A,0),wrist=kin.joint('Paw '+d,bend,0,-B,0);
  const high=kin.shape(joint),low=kin.shape(bend,p=>1-s(-p.y,-.049,.064));
  high.tube(t=>V(.027*d*sin(PI*t),-A*t,0),t=>.088+.033*sin(PI*t),brown,deep,13,11);
  high.ellipse(V(0,-A,0),V(.096,.091,.097),deep,11,7);
  low.tube(t=>V(0,-B*t,0),t=>.083+.016*sin(PI*t),deep,brown,13,8);
  const paw=kin.shape(wrist);
  paw.ellipse(V(),V(.094,.091,.073),brown,14,9);
  for(let i=-1;i<=1;i++){
    paw.ellipse(V(.046*i,.031-.013*i*i,.036),V(.041,.066,.052),deep,9,6);
    paw.ellipse(V(.046*i,.061-.013*i*i,.073),V(.018,.023,.016),pad,8,5);
  }
  paw.ellipse(V(0,-.027,.067),V(.053,.041,.023),pad,12,7);
  const out=V(),toward=V(),elbow=V(),forward=V(),world=new T.Quaternion();
  const pawFace=new T.Euler();
  return (goal,height,lift,grasp)=>{
    joint.position.set(d*.204,.594-height-.071*(grasp-lift),.021+.091*lift+.061*(grasp-lift));
    toward.copy(goal).sub(joint.position);
    const distance=min(A+B-.0004,toward.length());
    toward.normalize();
    const hinge=(A*A-B*B+distance*distance)/(2*distance);
    const radius=sqrt(max(0,A*A-hinge*hinge));
    out.set(.451*d,-.374,-.457).addScaledVector(toward,-out.dot(toward)).normalize();
    elbow.copy(toward).multiplyScalar(hinge).addScaledVector(out,radius);
    joint.quaternion.setFromUnitVectors(down,forward.copy(elbow).normalize());
    forward.copy(toward).multiplyScalar(distance).sub(elbow).normalize();
    world.setFromUnitVectors(down,forward);
    bend.quaternion.copy(joint.quaternion).invert().multiply(world);
    wrist.quaternion.setFromEuler(pawFace.set(-.291*grasp,-d*(.383+.763*grasp),-.134*d));
    wrist.quaternion.premultiply(world.invert());
  };
}
export function panda(parent,low){
  const kin=rig('Pomelo',pile());
  const hip=kin.joint('Rump',kin.trunk,0,.364,.019);
  const skin=kin.shape(hip);
  skin.sheet(low?21:32,low?19:32,(u,v)=>{
    const a=TAU*u,h=PI*(v-.5)*.999,r=cos(h)*(.278-.044*sin(h));
    const z=.849*r*cos(a);
    const p=V(r*sin(a),.367*sin(h)+.071,z);
    const c=deep.clone().lerp(orange,s(-z,-.151,.13)).lerp(copper,.137*s(p.y,-.136,.352));
    return [p,c];
  },true,true);
  const throat=kin.joint('Neck',hip,0,.318,.023);
  kin.shape(throat).ellipse(V(),V(.189,.169,.214),copper,13,9);
  const faceRig=face(kin,throat,low);
  const legs=[],arms=[];
  for(const d of [-1,1]){
    const heel=kin.joint('Foot '+d,kin.trunk,d*.164,.104,.082);
    const foot=kin.shape(heel);
    foot.ellipse(V(0,.113,-.061),V(.139,.176,.174),brown,14,10);
    foot.ellipse(V(0,-.016,.074),V(.119,.088,.169),deep,12,7);
    for(let k=-1;k<=1;k++)foot.ellipse(V(.064*k,-.029,.203-.031*k*k),V(.047,.058,.056),brown,9,6);
    arms.push(limb(kin,d));legs.push(heel);
  }
  const moveTail=tail(kin,hip,low);
  const mesh=kin.finish(parent);
  mesh.boundingSphere=new T.Sphere(V(0,.566,0),2.126);mesh.frustumCulled=true;
  const nibble=V(),reach=V(),goal=V(),mouth=V();
  function move(t,{sleep,play,hop,dip,grasp,lift,chew,pleased,tickle,tilt,food}){
    const bob=.011*sin(t*3.144);
    const rest=.127*sleep+.097*dip+.034*grasp-bob;
    hip.position.y=.364-rest;
    throat.rotation.x=.137*grasp+.164*sleep+.043*sin(2.777*t);
    faceRig.move(t,{sleep,chew,pleased,tickle,tilt,nod:grasp});
    moveTail(t,sleep,play,hop);
    mouth.set(0,-.129,.441);
    faceRig.head.localToWorld(mouth);
    mesh.worldToLocal(mouth);
    nibble.copy(mouth);
    nibble.z+=.023;nibble.y-=.039;
    reach.copy(food).lerp(nibble,lift);
    reach.y+=.059*sin(lift*PI);
    for(const [i,arm] of arms.entries()){
      const d=i*2-1;
      legs[i].rotation.x=.518*hop;
      legs[i].position.y=.104+.117*hop;
      goal.set(d*(.189+.252*hop+.123*play),.316+.233*hop+.119*play+.037*cos(2.164*t+d),
        .276+.033*sin(t*2.781+d));
      if(i===0)goal.y+=.473*tickle;
      goal.y+=sleep*(.367-goal.y);goal.z+=sleep*(.371-goal.z);
      const dx=goal.x;
      goal.lerp(reach,grasp);
      goal.x=lerp(dx,reach.x+d*(.131-.018*chew),grasp);
      goal.z-=.041*grasp;
      goal.y-=.023*grasp;
      arm(goal,rest,lift,grasp);
    }
    return reach;
  }
  return {mesh,move,head:faceRig.head,mouth};
}
