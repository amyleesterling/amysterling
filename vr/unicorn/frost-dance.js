// A rehearsal line across the near end of the rink. Free skating stays
// on the original figure eight and reaches the line without a camera cut.
import {PI,TAU,sin,cos,s,abs,min,max,lerp,atan2,hypot,ice} from './frost-plan.js?v=rooted57';
import {charms} from './frost-tokens.js?v=rooted57';

const front=atan2(7,11),a=sin(front),b=cos(front);
const lineup=3.92,count=3,measure=4.21,duration=count*measure+1.68;
const gestures=['Twirl','Star jump','Heart glide'],cheers=['Blue stars','Golden stars','Pink stars'];
const cue=[
  'Choose three steps for the puffins. Tap a brooch or pick a move!',
  'What shall they do next? You can use the same step twice.',
  'Pick one last step and watch the puffins dance!',
  'Here they go! Shower the dancers with stars.',
  'A bow for you! Watch it again or make another dance.'
];

function path(i,phase,out){
  const f=phase+i*PI*.5;
  out.x=7.311*sin(f);out.z=3.86*sin(f*2);
  out.yaw=atan2(7.311*cos(f),7.72*cos(f*2));
}
const at=(p,x,z)=>p.set(-44+b*x+a*z,ice+.001,-36-a*x+b*z);
export function dance(group,art,positions){
  const pieces=charms(group,art,front,at);
  const marks=positions.map(pos=>({pos})),order=[],track=[{},{}];
  let open=false,invited=false,expiry=-31,phase=5.824,blend=0,sign=1,last=0,ready=0,start=Infinity,curtain=-31,step=0;
  function focus(active,t){
    if(active===open)return;
    open=active;ready=t+lineup-blend;last=t;
    if(active&&!blend)sign=cos(phase)-sin(phase)>0?1:-1;
    // Finish the current arc as it blends out. Interrupting on the
    // downbeat must never teleport either dancer to the parked pose.
    if(!active&&step<3){order.length=0;step=0}
  }
  function choose(i,t,physical=false){
    if(!(i===0||i===1||i===2))return;
    focus(true,t);expiry=t+22;
    if(step===4&&!physical){
      if(i===0){step=3;start=max(ready,t+.327)}
      if(i===1)curtain=t;
      if(i===2){step=0;order.length=0;start=Infinity}
    }else if(step!==3){
      if(step===4){step=0;order.length=0;start=Infinity}
      order.push(i);step=order.length;
      if(step===3)start=max(ready,t+.327);
    }
    pieces.reward(i,t);
    return {game:true,text:cue[step],at:pieces.point(i),hz:[392,493.88,587.33][i],notes:step===3?[1,1.25,1.5,2]:[1,1.25,1.5]};
  }
  function frame(t,activity){
    if(open&&!invited&&t>expiry)focus(false,t);
    const dt=max(t-last,0);last=t;
    if(open)blend=min(lineup,blend+dt);else blend=max(0,blend-dt);
    // Freeze the phase early in a rendezvous, picking the nearest lane.
    // A straight blend cannot invert their ordering or pass through a
    // partner's centre. Release in reverse when the visitor leaves.
    const w=s(blend,0,lineup),free=1-s(blend,0,.64);
    phase+=min(.14,dt)*(.191+.449*activity)*free;
    if(!blend)sign=cos(phase)-sin(phase)>0?1:-1;
    for(let i=0;i<2;i++)path(i,phase,track[i]);
    const time=t-start;
    if((time>=duration||!open&&!blend)&&step===3)step=4;
    const playing=time>=0&&step===3;
    const beat=playing?time/measure:count,j=Math.floor(beat),u=beat-j;
    const active=playing&&j<count?order[j]:-1;
    const bow=playing&&j===count?sin(PI*s(time-count*measure,0,1.68)):sin(PI*s(t-curtain,0,1.46));
    // Keep a minimum distance through diagonal approaches. The original
    // two tangents can pass side by side or one behind the other.
    const dx=lerp(track[1].x-track[0].x,sign*2.28,w);
    const dz=(track[1].z-track[0].z)*(1-w);
    const push=max(0,2.29/hypot(dx,dz)-1)*.5;
    for(const [i,out] of marks.entries()){
      const lane=2*i-1,side=lane*sign,base=track[i];
      const theta=phase+i*PI*.5,shift=.51*i;
      const drift=.104*sin(.84*t+shift);
      const f=s(u,0,1),pulse=sin(PI*f);
      let x=1.14,z=5.81,turn=0,yaw=-.097,reach=0,leap=0,lean=0,wing=0,crouch=0;
      if(active===0){
        // A single foot spiral with a stationary spin over the blade.
        x+=.811*pulse*pulse;z-=.743*sin(TAU*f)+.821*pulse*pulse;
        yaw=-.097+.473*sin(TAU*f);turn=-TAU*s(f,.21,.79);
        reach=pulse;wing=.881*pulse;lean=-.127*pulse;
      }else if(active===1){
        // A compressed take-off, staggered airborne arcs and soft catch.
        const h=u-.057*i;
        leap=max(0,1-((h-.49)/.143)**2);
        crouch=s(h,.19,.32)*(1-s(h,.33,.41))+s(h,.56,.63)*(1-s(h,.63,.78));
        x+=.541*pulse;z-=.583*sin(TAU*f)+.217*pulse;
        yaw=-.097+.274*sin(TAU*f);wing=1.16*s(h,.23,.41)*(1-s(h,.56,.69));reach=.83*leap;
      }else if(active===2){
        // Mirror the two lobes of a heart. The ribbon follows the
        // actual blade rather than advancing independently on a timer.
        x+=1.43*pulse**3;
        z-=.157*(5-13*cos(TAU*f)+5*cos(2*TAU*f)+2*cos(3*TAU*f)+cos(4*TAU*f));
        yaw=-.097+.761*sin(TAU*f);lean=-.161*pulse;
        wing=.91*pulse;reach=pulse*pulse;
      }
      const px=lerp(base.x,x*side,w)+lane*push*dx;
      const pz=lerp(base.z,z+drift*(1-pulse),w)+lane*push*dz;
      at(out.pos,px,pz);
      const crossing=s(abs(sin(theta*2)),.871,.999);
      const shiftYaw=side*yaw-base.yaw;
      const delta=atan2(sin(shiftYaw),cos(shiftYaw));
      out.yaw=front+base.yaw+delta*w+turn*side*w+TAU*activity*(1-w)*s(sin(theta*2),.61,.997);
      out.lift=leap*.97*w+.397*crossing*activity*(1-w);
      out.wing=lerp(.743*activity,wing,w);
      out.reach=reach*w;out.crouch=crouch*w;
      out.lean=lerp(.097*sin(theta*3),lean*side,w);
      out.bow=bow*w;out.side=side;out.blend=w;
      out.ink=lerp(activity,active>=0?.947:.071,w);
    }
    pieces.tick(t,order,step,j,active,u,w);
    return marks;
  }
  return {
    gamePlay:{title:'Puffin duet',musical:true,focus(active,t){invited=active;focus(active,t)},choose,
      get choices(){return step===3?cheers:step===4?['Dance again','Take a bow','New dance']:gestures},
      get prompt(){return cue[step]}
    },
    touch(ray,t){
      const i=pieces.hit(ray);
      if(i>=0)return choose(i,t,true);
    },
    frame
  };
}
