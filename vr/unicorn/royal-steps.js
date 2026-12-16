// Maribel knows the whole path to the garden. Lay each diagonal pair of
// hoofprints under the middle of its stance, including during a pivot.
// For free motion and the uneven garden paths gait.js uses live tracking.
import {sections,guideAt,greetingLength} from './processional.js?v=blossom35';

const {atan2,sin,cos,hypot,max,min,abs,ceil,floor}=Math;
const wrap=x=>atan2(sin(x),cos(x));
const smooth=x=>x*x*(3-2*x);
const mix=(a,b,f)=>a+(b-a)*f;
const limit=x=>max(0,min(1,x));

function plan(phase,height){
  const duration=phase==='welcome'?greetingLength:sections[phase].duration;
  const quiet=phase==='welcome'||phase==='entrance',contact=quiet?.59:.421;
  const stride=(quiet?.32:.465)*height,arc=quiet?.813:.956;
  const frames=ceil(duration*90),rate=frames/duration;
  const path=[],distance=new Float64Array(frames+1);
  for(let i=0;i<=frames;i++){
    const {p,heading}=guideAt(phase,i/rate);
    const last=path[i-1];
    if(last){
      const d=hypot(p.x-last.x,p.z-last.z)/stride;
      const a=abs(wrap(heading-last.yaw))/arc;
      distance[i]=distance[i-1]+d+a;
    }
    path.push({x:p.x,z:p.z,yaw:heading});
  }
  // End on a whole cycle so both diagonal pairs settle at their mark.
  const total=distance[frames],cycles=ceil(total);
  for(let i=0;i<=frames;i++)distance[i]*=cycles/total;
  const stamps=[];
  let end=1;
  for(let i=0;i<=cycles*2;i++){
    const target=.5*i;
    while(end<frames&&distance[end]<target)end++;
    const a=path[end-1],b=path[end];
    const span=distance[end]-distance[end-1];
    const u=span?limit((target-distance[end-1])/span):0;
    const yaw=a.yaw+wrap(b.yaw-a.yaw)*u;
    stamps.push({x:mix(a.x,b.x,u),z:mix(a.z,b.z,u),yaw,c:cos(yaw),s:sin(yaw)});
  }
  let cycle=0;
  const legs=[{},{},{},{}];
  function print(i,rest){
    const offset=(i===0||i===3) ? .5 : 0;
    const from=floor(cycle+contact*.5-offset)+offset;
    const to=from+1,lo=max(from+contact*.5,0),hi=min(to-contact*.5,cycles);
    const u=hi>lo?limit((cycle-lo)/(hi-lo)):0;
    const a=stamps[max(0,2*from)],b=stamps[min(cycles*2,2*to)];
    const weight=smooth(u),p=legs[i];
    const x=rest.x*height,z=rest.z*height;
    p.x=mix(a.x+x*a.c+z*a.s,b.x+x*b.c+z*b.s,weight);
    p.z=mix(a.z+z*a.c-x*a.s,b.z+z*b.c-x*b.s,weight);
    p.yaw=a.yaw+weight*wrap(b.yaw-a.yaw);
    p.phase=u>0?contact+(1-contact)*u:cycle-from+contact*.5;
    return p;
  }
  return time=>{
    const j=limit(time/duration)*frames,i=min(floor(j),frames-1);
    cycle=mix(distance[i],distance[i+1],j-i);
    const frequency=rate*(distance[i+1]-distance[i]);
    const walk=smooth(limit(frequency/1.32));
    return {print,cycle,contact,walk,run:quiet?.06:.69};
  };
}

export function royalSteps(height,pivot){
  const plans=new Map();
  let greeting=greetingLength;
  return (phase,time)=>{
    // Accepting the invitation mid-stride still lets the current pair of
    // feet land before she turns to introduce the team.
    if(phase==='welcome')greeting=time;
    else if(phase==='entrance'&&time+greeting<greetingLength){
      phase='welcome';time+=greeting;
    }else greeting=greetingLength;
    const {p,heading}=guideAt(phase,time);
    pivot.position.copy(p);
    pivot.rotation.set(0,heading,0,'YXZ');
    if(!['welcome','entrance','walk','enter','stroll'].includes(phase))return {walk:0,cycle:0};
    if(!plans.has(phase))plans.set(phase,plan(phase,height));
    return {...plans.get(phase)(time),track:pivot};
  };
}
