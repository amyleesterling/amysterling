// Optional guided-stop lens. The eye remains planted on Cloud Lookout.
// Free exploration and XR keep their own lenses throughout the display.
import {Vector3,MathUtils} from 'three';
import {lookoutFlight} from './lookout-flight.js?v=duet23';

const {atan2,atan,tan,hypot,PI,exp,log,max,min}=Math;
const {lerp,clamp,smoothstep:s}=MathUtils;
const degrees=180/PI;
// Enter, first full frame, last full frame, release, featured side.
const shots=[
  [5.48,9.31,11.12,15.01,-1],
  [17.63,21.16,23.04,26.97,1],
  [30.56,34.14,34.47,37.55,0]
];

function centre(t,side){
  const {pos,rotation}=lookoutFlight(t,side);
  return pos.add(new Vector3(0,side<0?1.47:1.48,.14).applyEuler(rotation));
}
function follow(t,side){
  const p=centre(t,side);
  // Lead the flight just enough to leave room in front of the muzzle.
  p.multiplyScalar(2).add(centre(t-.41,side)).add(centre(t+.57,side)).multiplyScalar(.25);
  const x=p.x+.18,y=p.y-1.68,z=-332.98-p.z;
  return [-atan2(x,z),atan2(y,hypot(x,z))];
}
export function duetLens(t,aspect){
  for(const [enter,start,end,leave,side] of shots){
    if(t<=enter||t>=leave)continue;
    const w=s(t,enter,start)*(1-s(t,end,leave));
    let [yaw,pitch]=follow(t,side||-1);
    if(!side){
      const [y,p]=follow(t,1);
      yaw=(yaw+y)/2;pitch=(pitch+p)/2;
    }
    // Interpolating logarithmic focal length keeps the apparent speed
    // of magnification consistent across screen orientations.
    const wide=clamp(.56/aspect,tan(24/degrees),tan(52/degrees));
    const tight=side?max(.201,.216/aspect):max(.205,.283/aspect);
    const zoom=side?w:Math.pow(w,1+1.47*(1-s(aspect,.54,1.73)));
    const fov=2*atan(exp(lerp(log(wide),log(min(wide,tight)),zoom)))*degrees;
    return {yaw:yaw*.895*w,pitch:lerp(.153,pitch+(side?.016:.005),w),fov};
  }
  return null;
}
