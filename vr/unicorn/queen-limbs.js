// Rock-crab appendages. Each lower leg reaches its own planted tip
// with a two-link solve. The paired nippers close on different beats.
import * as T from 'three';
import {V,U,PI,TAU,sin,cos,abs,min,max,s,lerp,sqrt,clamp,finish,sides,ruby,orange,peach,ivory,wine,rose} from './queen-form.js?v=queen60';

const {enamel}=finish;
// Curved, rolled cuffs at the end of each hard segment.
function sleeve(b,bone,a,d,r,curve,shade=0){
  const low=b.low;
  const at=t=>a.clone().lerp(d,t).addScaledVector(curve,sin(PI*t));
  const tint=(t,u)=>ruby.clone().lerp(orange,.148+(.638+.133*shade)*s(t,.3,1))
    .lerp(peach,.487*s(t,.688,.947)).multiplyScalar(.667+.412*sin(t*PI)**.58+.15*s(t,.762,.879));
  b.tube(bone,enamel,at,t=>r*(.504+.517*sin(PI*t)**.476+.287*s(t,.61,.893)-.231*s(t,.89,1)),
    tint,low?9:12,low?9:13,.94);
  b.oval(bone,enamel,d,V(.841*r,.876*r,.829*r),wine.clone().lerp(orange,.527),low?8:11,6);
}
function foot(b,side,i,data){
  const point=([x,y,z])=>V(x*side,y,z);
  const [a,d,p]=data.map(point);
  const label=['Right','Left'][side>0?1:0]+' '+(i+1);
  const thigh=b.joint(label+' hip',b.body,...a.toArray());
  const shin=b.joint(label+' knee',thigh,...d.toArray());
  const r=[53,57,57,42][i];
  const bend=V(24*side,1.67,-8);
  sleeve(b,thigh,a,d,r,V(1,11,4),.45);
  const ankle=d.clone().lerp(p,.417).addScaledVector(bend,.923);
  sleeve(b,shin,d,ankle,.916*r,V(3*side,4,-1),1);
  const curve=t=>ankle.clone().lerp(p,t).add(V(12*side*sin(PI*t),-.74*sin(PI*t),13*sin(PI*t)));
  b.tube(shin,enamel,curve,t=>r*(.017+(.676+.074*sin(PI*t))*(1-t**1.611)**.731),
    t=>rose.clone().lerp(ruby,s(t,.0,.46)).lerp(wine,.437*s(t,.61,1)),b.low?9:14,b.low?8:14);
  const root=d.clone().sub(a),lower=p.clone().sub(d);
  const long=root.length(),short=lower.length();
  root.normalize();lower.normalize();
  const pole=root.clone();
  const hip=root.clone(),axis=V(),knee=V(),goal=V(),bendRay=V(),rotate=new T.Quaternion();
  const contact=V();
  function reach(x,y,z,inv){
    // Transform the desired foot position back to the body's rest frame.
    goal.set(x,y,z).multiplyScalar(U).applyMatrix4(inv).multiplyScalar(1/U);
    axis.copy(goal).sub(a);
    const length=clamp(axis.length(),abs(long-short)+.01,long+short-.01);
    axis.normalize();
    const along=(long*long-short*short+length*length)/(2*length);
    bendRay.copy(pole).addScaledVector(axis,-pole.dot(axis)).normalize();
    hip.copy(axis).multiplyScalar(along).addScaledVector(bendRay,sqrt(max(0,long*long-along*along)));
    knee.copy(axis).multiplyScalar(length).sub(hip);
    thigh.quaternion.setFromUnitVectors(root,hip.normalize());
    rotate.setFromUnitVectors(lower,knee.normalize());
    shin.quaternion.copy(thigh.quaternion).invert().multiply(rotate);
  }
  return {p,i,side,reach,contact};
}

function arm(b,side){
  const hand=side===1?'Left':'Right',o=b.body;
  const at=(x,y,z)=>V(side*x,y,z);
  const a=at(315,393,66),elbow=at(477,354,134),palm=at(595,403,183),thumb=at(588,502,187);
  const shoulder=b.joint(hand+' shoulder',o,...a.toArray());
  const fore=b.joint(hand+' elbow',shoulder,...elbow.toArray());
  const wrist=b.joint(hand+' wrist',fore,...palm.toArray());
  const pincer=b.joint(hand+' pincer',wrist,...thumb.toArray());
  sleeve(b,shoulder,a,elbow,49,V(0,-9,16),1);
  sleeve(b,fore,elbow,palm,71,at(16,-14,4));
  b.oval(wrist,enamel,palm,V(68,59,58),ruby,b.low?11:16,9);
  // Loft paired outside and cutting contours. The inner ridges belong
  // to the claw, so they follow each notch all the way to its tip.
  function claw(bone,data,thumb){
    const line=offset=>new T.CatmullRomCurve3(data.map(row=>at(row[offset],row[offset+1],row[4])));
    const outside=line(0),inside=line(2);
    const depth=new T.CatmullRomCurve3(data.map((r,i)=>V(r[5],41*i,0)));
    b.sheet(bone,enamel,b.low?16:24,b.low?19:31,(u,v)=>{
      const a=TAU*u,w=.5-.5*cos(a);
      const p=outside.getPoint(v).lerp(inside.getPoint(v),w);
      const z=depth.getPoint(v).x;
      p.z+=z*sin(a);
      const tooth=s(v,.36,.68)*(1-s(v,.889,.959))*w**9*(.5+.5*cos(42*v));
      p.y+=(thumb?7.6:-6.7)*tooth;
      p.x-=side*3.34*tooth;
      const c=ruby.clone().lerp(rose,.269+.177*sin(PI*v)).lerp(orange,s(w*.347+v*.704,.56,.93));
      c.lerp(orange,s(v,.571,.854)).lerp(ivory,.877*s(v+.12*w,.718,1));
      c.multiplyScalar(.729+.33*s(v,.039,.241));
      return [p,c,[u*2,v*2]];
    },true,side>0);
  }
  claw(wrist,[
    [615,366,608,367,185,7],[688,393,504,445,187,83],[735,460,514,510,197,111],
    [754,538,577,563,198,99],[744,616,607,608,199,79],[706,680,594,645,202,61],
    [645,725,560,671,205,46],[582,740,520,685,209,34],[519,726,494,690,211,21],
    [486,697,486,691,209,3]
  ],false);
  claw(pincer,[
    [627,430,622,436,162,10],[553,435,618,529,176,63],[513,478,582,559,187,62],
    [491,514,546,564,199,47],[474,567,524,583,206,36],[476,605,501,604,211,22],
    [489,624,494,624,213,3]
  ],true);
  return {side,shoulder,fore,wrist,pincer};
}

export function limbs(b){
  const arms=sides.map(side=>arm(b,side)),legs=[];
  for(const side of sides)for(const [i,data] of [
    [[127,224,111],[228,231,216],[258,0,258]],
    [[185,237,71],[351,245,136],[421,0,122]],
    [[236,258,-47],[483,253,-69],[563,0,-87]],
    [[181,244,-125],[308,243,-193],[341,0,-194]]
  ].entries())legs.push(foot(b,side,i,data));
  const inv=new T.Matrix4(),pivot=new T.Vector3();
  function solve(body,z,rise,yaw,door,bounce,skip,swing,ramp){
    body.updateMatrix();
    pivot.copy(body.base).multiplyScalar(U);
    inv.makeTranslation(pivot.x,pivot.y,pivot.z).multiply(invBody.copy(body.matrix).invert());
    for(const {p,i,side,reach,contact} of legs){
      const phase=.5*(i%2)+.25*side;
      const cycle=door*9+phase,f=cycle-Math.floor(cycle);
      const lift=sin(PI*s(f,.049,.546))**2;
      const drift=(s(f,.049,.546)-f-.203)*.117*skip;
      // Solve against world-space footfalls. Turning to look at
      // someone leaves all eight feet planted on the same planks.
      const a=p.x-.015*swing/U-23*bounce*side,c=p.z+drift/U;
      const x=a*cos(yaw)-c*sin(yaw),v=a*sin(yaw)+c*cos(yaw);
      const step=z+c*U;
      const strap=min(abs(step-.665),abs(step-.981));
      const floor=(ramp?deck(step)+.023*(1-s(strap,.007,.032)):0)-rise-.29*bounce;
      const y=floor+.043*skip*lift+.311*bounce+.000489;
      contact.set(x*U,floor+.003,v*U);
      reach(x,y/U,v,inv);
    }
  }
  const invBody=new T.Matrix4();
  return {solve,arms,legs};
}
// Top of the open slats. The sand inside the tunnel is lower.
export const deck=z=>lerp(-.046,.031-.033*(z-.55),s(z,.414,.533));
