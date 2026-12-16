// The gardener's stone thresholds and cedar ramps are small for a visitor,
// but taller than the sole of a hoof. Sample them at all four feet.
import {MathUtils} from 'three';
import {gardenSurface} from './estate-plan.js?v=vista25';
import {stride} from './gait.js?v=silhouette28';

const {sin,cos,hypot,atan2,abs,min,max,floor}=Math;
const {clamp,lerp,smoothstep:s}=MathUtils;
export const ramp=1.39,plinth=.61;
export const subdivisions=low=>low?27:37;
const risers=[[0,-162,10.742,.019],[0,-238,6.692,.019],[0,-341,8.8,.012]];
export function walkingSurface(low){
  // The visible turf is a triangulated grid. A continuous height function
  // alone would lose a few cm at a hollow between adjacent mesh samples.
  const pitch=48/subdivisions(low),width=subdivisions(low)*7+1;
  const samples=new Float32Array(width*width).fill(NaN);
  function corner(i,j){
    const k=j*width+i;
    if(!Number.isNaN(samples[k]))return samples[k];
    return samples[k]=gardenSurface(i*pitch-168,j*pitch-368);
  }
  function grass(x,z){
    const a=(x+168)/pitch,b=(z+368)/pitch;
    const i=floor(a),j=floor(b),u=a-i,v=b-j;
    const r=corner(i+1,j),t=corner(i,j+1);
    return u+v<1?(1-u-v)*corner(i,j)+u*r+v*t:
      (u+v-1)*corner(i+1,j+1)+(1-v)*r+(1-u)*t;
  }
  return (x,z)=>{
    if(z> -75&&abs(x)<24){
      const r=hypot(x,z+51);
      // The little lane over the join between the two islands.
      return lerp(lerp(.009,-.017,s(r,15.12,17.34)),grass(x,z),s(r,21.38,22.14));
    }
    for(const [a,b,r,y] of risers){
      if(abs(z-b)>r+plinth||abs(x-a)>r+plinth)continue;
      const d=hypot(x-a,z-b)-r;
      if(d<=plinth)return lerp(y,-.038,clamp(d/plinth,0,1));
    }
    const lip=abs(x+87)<2.02?abs(z+165)-20.25:
      abs(x-86)<2.31&&z>=-247?z+230.92:Infinity;
    if(lip<=ramp)return lerp(.10,-.038,clamp(lip/ramp,0,1));
    return grass(x,z);
  };
}

// The stride clock measures translation and travel around a planted hind
// foot. Turns can take a full step even while the middle of the back stays
// in one place. The same pose runs in the game and in the rig test.
export function maribelSteps(pony,pivot,origin,low){
  const ground=walkingSurface(low);
  const terrain=(x,z)=>origin.y+ground(x-origin.x,z-origin.z);
  let cycle=0,saved;
  const track=pivot.position,H=pony.height;
  function apply({x,z,heading,walk},dt){
    const X=x+origin.x,Z=z+origin.z;
    let yaw=heading-pivot.rotation.y;yaw=atan2(sin(yaw),cos(yaw));
    const distance=hypot(X-track.x,Z-track.z);
    if(saved&&!dt&&distance<1e-6&&abs(yaw)<1e-6)return saved;
    const arc=.51*H*abs(yaw);
    const step=dt>0&&distance<.89?min(distance+arc,3.2*dt):0;
    const speed=step/max(.001,dt);
    const run=s(speed,1.45,3.4);
    // From a standstill or a tight turn, take short steps until all four
    // feet have planted along the new tangent.
    const reach=.67+.33*s(speed,.77,1.57);
    cycle+=step/(H*stride(run)*reach);
    const u=sin(heading),v=cos(heading);
    const sample=(a,b)=>ground(x+a*v+b*u,z-a*u+b*v);
    const f=.435,b=.347,w=.152;
    const fl=sample(-w,f),fr=sample(w,f),hl=sample(-w,-b),hr=sample(w,-b);
    const slope=atan2(fl+fr-hl-hr,2*(f+b));
    const roll=atan2((fr-fl+hr-hl)*cos(slope),4*w);
    track.set(X,origin.y+((fl+fr)*b+(hl+hr)*f)/(2*(f+b)),Z);
    pivot.rotation.set(-slope,heading,roll,'YXZ');
    return saved={walk:max(walk,min(1,speed/.39)),cycle,run,terrain,track:pivot,trail:true};
  }
  return {apply,terrain};
}
