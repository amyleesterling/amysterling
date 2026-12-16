// Little unmarked discoveries on the sand. A nearby visitor makes the
// hermit peek out. Point at the shell to have it wave a claw.
import * as T from 'three';
import {V,C,group,shadow,TAU} from '../cretaceous/field.js';
import {picked,rig} from './little-friends.js?v=forest45';
import {sandHeight} from './reef-layout.js?v=pearl7';

const {sin,cos,PI,atan2,abs,max,min}=Math;
const {smoothstep:s}=T.MathUtils;
const orange=C(0xfe5113),amber=C(0xffb32d),blush=C(0xda2736),milk=C(0xffefc4);
const black=C(0x0d0827),iris=C(0x1c3663),white=C(0xffffff),ink=C(0x28224d);
const homes=[
  ['Pip',-26.525,15.11,-26,8,0xfb6587],
  ['Berry',-6.2,35.6,-8,38,0xfba239],
  ['Biscuit',20.116,-8.322,21,-9,0x5a74ea]
];
function crab(stage,mat,name,color,low){
  const {trunk,shape,joint,finish}=rig(name,mat);
  const shell=shape(),tone=C(color);
  const center=V(.117,.491,-.213);
  const axis=V(0,1,0),turning=-.881;
  // Helical whorls are built around the apex. The final turn dips down
  // behind a polished flaring lip, making a hollow for the hermit's body.
  function turn(t){
    const a=TAU*(t*2.474+.02),r=.031+.207*t;
    return V(.284-r*1.374+.012*sin(a*2),-r*cos(a),r*sin(a)).applyAxisAngle(axis,turning).add(center);
  }
  shell.tube(turn,t=>.054+.151*t,milk,tone,low?16:21,low?44:69);
  for(let j=0;j<5;j++){
    const a=j*TAU/5;
    const spiral=t=>{
      const v=TAU*(t*2.474+.02),r=.057+.152*t;
      const p=V(r*sin(a),-r*cos(a)*cos(v),r*cos(a)*sin(v));
      return turn(t).add(p.applyAxisAngle(axis,turning));
    };
    shell.tube(spiral,.011,milk,j%2?amber:milk,4,low?33:52);
  }
  for(let j=1;j<=7;j++){
    const v=(j/7)*.62+.311;
    const angle=TAU*(v*2.474+.02);
    const p=turn(v);
    const rib=t=>{
      const r=.059+.15*v;
      return p.clone().add(V(r*sin(TAU*t),-r*cos(TAU*t)*cos(angle),r*cos(TAU*t)*sin(angle)).applyAxisAngle(axis,turning));
    };
    shell.tube(rib,.014,milk,amber,4,14);
  }
  shell.ellipse(center,V(.254,.259,.231),tone,12,9);
  const rim=t=>V(.323*cos(TAU*t),.344+.227*sin(TAU*t),.066+.047*sin(TAU*t));
  shell.ellipse(V(0,.321,.031),V(.317,.224,.053),ink,14,7);
  shell.tube(rim,.041,tone,milk,8,28);
  const head=joint('Peek',trunk,0,.243,.059),b=shape(head);
  b.ellipse(V(0,0,.153),V(.306,.173,.259),(_,v)=>amber.clone().lerp(orange,v),low?12:16,8);
  b.tube(t=>V(.146*(t-.5),-.017-.041*sin(PI*t),.402+.009*sin(PI*t)),
    t=>.009+.006*sin(t*PI),ink,ink,6,11);
  const eyes=[],jaws=[],legs=[];
  for(const d of [-1,1]){
    b.ellipse(V(.161*d,.024,.366),V(.044,.021,.029),blush,7,4);
    b.tube(t=>V(d*(.091+.039*t),.084+.189*t,.214+.066*t),t=>.055-.023*t,orange,amber,8,5);
    const focus=joint('Eye '+d,head,.138*d,.248,.281),eye=shape(focus);
    eyes.push(focus);
    eye.ellipse(V(),V(.106,.115,.102),milk,12,8);
    eye.ellipse(V(0,.011,.039),V(.103,.11,.096),iris,12,8);
    eye.ellipse(V(-d*.005,.021,.074),V(.087,.092,.078),black,10,8);
    eye.ellipse(V(-.022,.067,.139),V(.022,.027,.018),white,7,5);
    eye.ellipse(V(.032,.011,.151),V(.011,.012,.011),white,5,4);
    b.tube(t=>V(d*(.174+t*.166),.117+.206*sin(t*PI*.576),.149+.167*t),
      t=>.013-.006*t,orange,milk,5,8);
    b.ellipse(V(.338*d,.317,.316),V(.023,.027,.026),amber,7,4);
    const lift=joint('Wave '+d,head,.194*d,-.006,.187),arm=shape(lift);
    const base=V(d*.281,.084,.161);
    arm.tube(t=>V(d*.286*t,.084*t-.064*sin(PI*t),.161*t),.058,blush,orange,7,7);
    arm.ellipse(base,V(.119,.116,.109),orange,11,8);
    const jaw=joint('Pincer '+d,lift,...base.toArray());
    for(const n of [-1,1]){
      const palm=n===1?shape(jaw):arm;
      const origin=n===1?V():base;
      palm.tube(t=>V(n*d*(.024+.064*sin(PI*t)),.021+.187*t,.031+.028*t)
        .add(origin),t=>.073-.063*t*t,orange,milk,7,8);
    }
    jaws.push({lift,jaw,d});
    for(let k=0;k<3;k++){
      const leg=joint('Leg '+d+' '+k,trunk,.183*d,.193,.176-.157*k);
      const fore=shape(leg),path=t=>V(d*(.196*t+.114*sin(PI*.68*t)),.144*sin(t*PI)-.187*t*t,.129*(1-k)*t);
      fore.tube(path,t=>.054-.044*t*t,blush,amber,7,8);
      fore.ellipse(path(.51),V(.052,.057,.056),orange,7,4);
      legs.push(leg);
    }
  }
  const mesh=finish(stage);
  function pose(t,move,wave,travel){
    head.position.z=.038+.083*move+.018*sin(2.77*t);
    head.position.y=.221+.041*move+.027*wave*sin(8.737*t);
    head.rotation.y=.181*sin(t*1.647)+.114*wave;
    head.rotation.z=.089*sin(2.019*t);
    const blink=s(sin(1.817*t),.981,1);
    for(const eye of eyes)eye.scale.y=1-.917*blink;
    for(const {lift,jaw,d} of jaws){
      const up=wave*(d===-1?.654:.135);
      lift.rotation.z=d*(.052*cos(t*3.774)+up*(1+.371*sin(10.341*t)));
      jaw.rotation.z=-d*(.107+(wave*.611+.084)*(.5+.5*cos(t*8.77)));
    }
    for(const [i,q] of legs.entries()){
      const a=t*16.141+PI*(i%2);
      q.rotation.z=travel*.196*max(0,sin(a))*(i<3?-1:1);
      q.rotation.y=travel*.161*cos(a);
    }
  }
  return {mesh,pose};
}
export function hermits(parent,low){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.387});
  const all=homes.map(([name,x,z,a,b,c],i)=>{
    const p=V(x,sandHeight(x,z),z),yaw=atan2(a-x,b-z);
    const spot=group(parent,...p.toArray());
    spot.name=name+' hideaway';spot.rotation.y=yaw;
    const rig=crab(spot,mat,name,c,low);
    if(i===0)rig.mesh.scale.setScalar(1.087);
    const mark=shadow(spot,0,.013,0,1.532,1.433,.47);
    return {i,yaw,p,name,spot,mark,rig,target:V(),hi:-100};
  });
  function tick(t,eye){
    for(const q of all){
      const {i,p,spot,rig,target,mark}=q;
      const near=p.distanceTo(eye);
      spot.visible=near<(low?9.91:14.71);
      if(!spot.visible)continue;
      const u=t-q.hi,wave=s(u,0,.436)*(1-s(u,2.876,3.491)),move=1-s(near,3.32,7.494);
      const stride=.541*(t+i*2.52);
      const direction=sin(stride),travel=s(abs(direction),.222,1);
      const lateral=.216*cos(stride);
      rig.mesh.position.x=lateral;mark.position.x=lateral;
      const look=atan2(eye.x-p.x,eye.z-p.z)-q.yaw;
      rig.mesh.rotation.y=.102*sin(1.138*t+i)+.277*move*sin(look);
      rig.mesh.rotation.z=.017*travel*sin(11.46*t);
      rig.pose(t+i*.241,move,wave,travel);
      target.set(0,.358,.076);rig.mesh.localToWorld(target);
    }
  }
  function touch({ray},t){
    const options=all.filter(q=>q.spot.visible);
    const i=picked(ray,options.map(q=>[q.target,.496]),8.116);
    if(i!==-1){
      const q=options[i];q.hi=t;
      return {at:q.target.clone(),text:q.name+' peeks out of a borrowed shell and waves!',hz:684,notes:[1,1.5,1.25,2]};
    }
  }
  return {tick,touch};
}
