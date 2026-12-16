// Dawn and Dusk, from a stationary Cloud Lookout. The marks are at the
// chest, not the ground pivot. A bank should turn around the spine.
import {Vector3,Euler,MathUtils} from 'three';

export const showLength=39.6;
const start=3.6,beat=2;
const {hypot,sin,cos,atan2,floor,min,max}=Math;
const {smoothstep:s}=MathUtils;

// One mark every two seconds. [east, height, metres north of the camera].
// The inner rainbow is 44 m north. Pass through the opening on each
// bank and put the two figures of eight on different planes in the sky.
const dawn=[
  [-30.8,10.6,64],[-19.7,8.4,50],[-12,7.25,34],[-4.55,5.22,21.38],[7.27,6.84,22.8],
  [12.66,9.5,36.24],[8.3,11.2,49.8],[-7.28,12.91,53.12],[-14.44,9.46,44.82],
  [-12.02,10.25,33.26],[-.6,12.7,29],[10,10.6,41],[6,11.4,54],[-7.05,13.45,56],
  [-12.72,10.25,46],[-4.66,11.2,36],[8.4,12.21,43],[10.12,10.97,62],[6.1,9.15,85]
];
const dusk=[
  [35,13.7,70],[20,11.7,59],[10.5,10.7,46],[-1.22,12.9,37],[-12.5,10.32,38],
  [-13.62,8.5,53],[-1.6,8.8,61.95],[11.8,9.2,51.6],[12.45,9.9,32],
  [3.47,6.8,21.42],[-7.29,5.61,23.92],[-12.95,7.8,37],[-10.75,8.9,48.6],
  [4,8.7,49.5],[12.74,8.9,39.5],[5.8,7.25,30.48],[-8.58,7.86,38],[-13.6,9.7,56],[-8.8,8.44,79]
];

// Interpolate the marks with a natural cubic. Solving all the tangents
// together makes the curvature (and therefore the bank) continuous.
function score(rows){
  const points=rows.map(([x,y,d])=>new Vector3(x,y,-333-d));
  const n=points.length-1,second=[new Vector3()],weight=[0];
  for(let i=1;i<n;i++){
    weight[i]=1/(4-weight[i-1]);
    second[i]=points[i-1].clone().add(points[i+1]).addScaledVector(points[i],-2)
      .multiplyScalar(6).sub(second[i-1]).multiplyScalar(weight[i]);
  }
  second[n]=new Vector3();
  for(let i=n-1;i>0;i--)second[i].addScaledVector(second[i+1],-weight[i]);
  return points.slice(0,n).map((a,i)=>{
    const c=second[i].clone().multiplyScalar(.5);
    const d=second[i+1].clone().sub(second[i]).multiplyScalar(1/6);
    const b=points[i+1].clone().sub(a).sub(c).sub(d);
    return {a,b,c,d};
  });
}
const left=score(dawn),right=score(dusk);
const holds=[
  [[7.38,8.98],[15.63,17.85],[19.3,21.8],[25.1,27.3],[31.04,33.88],[36.7,39.6]],
  [[6.1,8.8],[11.55,14.04],[18.1,20.45],[26.23,29.48],[32,34.26],[36.36,39.6]]
];

export function lookoutFlight(t,side){
  if(!(t>=start&&t<=showLength))return null;
  const dusk=side>0,rail=dusk?right:left;
  const u=(t-start)/beat,i=min(floor(u),rail.length-1),k=u-i;
  const {a,b,c,d}=rail[i];
  const pos=a.clone().addScaledVector(b,k).addScaledVector(c,k*k).addScaledVector(d,k*k*k);
  const v=b.clone().addScaledVector(c,2*k).addScaledVector(d,3*k*k).divideScalar(beat);
  // Average the acceleration over a little less than a second. The
  // resulting roll starts ahead of a turn and eases across each apex.
  const acc=c.clone().multiplyScalar(2).addScaledVector(d,6*k);
  const w=.23;
  if(k<w&&i>0){
    const a=1.5*(w-k)**2/w;
    acc.addScaledVector(d,a).addScaledVector(rail[i-1].d,-a);
  }
  if(k>1-w&&i<rail.length-1){
    const a=1.5*(k+w-1)**2/w;
    acc.addScaledVector(rail[i+1].d,a).addScaledVector(d,-a);
  }
  acc.divideScalar(beat*beat);
  const speed=hypot(v.x,v.z),yaw=atan2(v.x,v.z);
  const bend=(v.z*acc.x-v.x*acc.z)/speed;
  const bank=-.86*atan2(bend,max(7.8,9.81+acc.y));
  let glide=0;
  for(const [from,to] of holds[+dusk]){
    glide=max(glide,s(t,from-.58,from+.4)*(1-s(t,to-.4,to+.58)));
  }
  const phase=t*(dusk?4.18:4.37)+side*.89+.42*sin(.81*t+.47*side);
  const push=(1-.86*glide)*sin(phase-.72);
  const pitch=.039-.86*atan2(v.y,speed)+.016*push;
  const rotation=new Euler(pitch,yaw,bank,'YXZ');
  pos.y+=.081*push;
  pos.sub(new Vector3(0,dusk?1.48:1.47,0).applyEuler(rotation));
  const opacity=s(t,start,start+1.32)*(1-s(t,showLength-2.43,showLength));
  return {pos,rotation,phase,glide,spread:1,tuck:.95-.08*glide,turn:-.43*bank,opacity};
}
