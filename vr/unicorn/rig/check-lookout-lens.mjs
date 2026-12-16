// Check the guided composition through the changes of focal length.
// The tracked horse must retain headroom and clear the control strip.
// During the last crossing both silhouettes need to fit simultaneously.
import assert from 'node:assert/strict';
import {mount} from './check-lookout-flight.mjs';
const {duetLens}=await import('../lookout-lens.js');
const {min,max,abs,hypot,cos,sin,tan,atan,log,PI}=Math;
const rad=PI/180;
const screens=[.375,.39,.45,.56,.77,1,1.2,1.5,16/9,2.25];
function baseline(aspect){
  return {yaw:0,pitch:.153,fov:max(48,min(104,2*atan(.56/aspect)/rad))};
}
let pan=0,accel=0,focus=0,peakFovRate=0;
for(const aspect of screens){
  const wide=baseline(aspect),fps=120;
  let old=wide,dy=0,dp=0,active=false,windows=0;
  for(let j=0;j<40*fps;j++){
    const lens=duetLens(j/fps,aspect);
    if(lens&&!active)windows++;
    active=!!lens;
    const p=lens||wide;
    const yaw=(p.yaw-old.yaw)*fps/rad,pitch=(p.pitch-old.pitch)*fps/rad;
    accel=max(accel,hypot(dy-yaw,dp-pitch)*fps);
    pan=max(pan,hypot(yaw,pitch));
    peakFovRate=max(peakFovRate,abs(p.fov-old.fov)*fps);
    const ratio=tan(p.fov*rad/2)/tan(old.fov*rad/2);
    focus=max(focus,abs(log(ratio))*fps);
    assert(p.fov>=20&&p.fov<=wide.fov+.000001);
    old=p;dy=yaw;dp=pitch;
  }
  assert.equal(windows,3);
}
assert(pan<17&&accel<21&&focus<.59&&peakFovRate<29);

const flights=await Promise.all([mount(-1),mount(1)]);
const detail=[0,0,0],width=[0,0,0];
let top=0,bottom=0,side=0,caption=0;
function projected(t,full=false){
  const lenses=screens.map(aspect=>duetLens(t,aspect));
  if(!lenses[0])return;
  const shot=t<16?0:t<29?1:2;
  for(const [i,run] of flights.entries()){
    if(shot!==i&&shot!==2)continue;
    const frame=lenses.map(({yaw,pitch,fov},i)=>({
      x:cos(yaw),u:sin(yaw),y:cos(pitch),v:sin(pitch),
      sy:tan(.5*rad*fov),sx:tan(.5*rad*fov)*screens[i],
      left:1,right:-1,up:-1,down:1
    }));
    run(t).vertices(p=>{
      const a=p.x+.18,b=p.y-1.68,z=-332.98-p.z;
      for(const f of frame){
        const k=z*f.x-a*f.u,depth=k*f.y+b*f.v;
        const x=(a*f.x+z*f.u)/(depth*f.sx),y=(b*f.y-k*f.v)/(depth*f.sy);
        f.left=min(f.left,x);f.right=max(f.right,x);
        f.up=max(f.up,y);f.down=min(f.down,y);
      }
    },full);
    for(const [j,{left,right,up,down}] of frame.entries()){
      top=max(top,up);bottom=max(bottom,-down);side=max(side,-left,right);
      if(t<7.4)caption=max(caption,-down);
      if(screens[j]>1.6)detail[shot]=max(detail[shot],(up-down)/2);
      if(screens[j]<.55)width[shot]=max(width[shot],(right-left)/2);
    }
  }
}
for(let j=0;j<=33*20;j++)projected(5+j/20);
for(const t of [8.9,9.95,10.61,22.1,22.77,24.74,32.74,34.3])projected(t,true);
const summary={pan,accel,focus,peakFovRate,top,bottom,side,caption};
console.log('Lens and projected bounds',Object.fromEntries(Object.entries(summary).map(([k,v])=>[k,+v.toFixed(3)])));
console.log('Desktop height (%)',detail.map(v=>Math.round(v*100)),'portrait width (%)',width.map(v=>Math.round(v*100)));
assert(top<.59&&bottom<.6&&side<.96&&caption<.43);
assert(detail[0]>.44&&detail[1]>.395&&detail[2]>.24);
assert(width[0]>.4&&width[1]>.39&&width[2]>.14);
