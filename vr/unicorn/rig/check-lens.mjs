// Drag the camera over the real surfaces at maximum downward angle,
// including portrait widths, and try to lose the rider behind the hive.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
// The shared Cretaceous module creates one soft shadow at import time.
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const T=await import('three');
const {clearOrbit}=await import('../lens.js');
const {prairie}=await import('../cloudberry-plan.js');
const {starFloor}=await import('../starcave-layout.js');
const {coastFloor}=await import('../coast-plan.js');
const {reefFloor}=await import('../reef-layout.js');
const {islesFloor}=await import('../ribbon-layout.js');
const hollow=await import('../hollow-plan.js');
const {PI,hypot,cos,sin,min,max}=Math;
const plans={
 meadow:prairie,grove:await import('../wildrose-plan.js'),
 court:await import('../court-plan.js'),frost:await import('../frost-plan.js'),
 shore:{floor:coastFloor},inlet:{floor:coastFloor},grotto:{floor:starFloor},
 lagoon:{floor:reefFloor},sky:{floor:islesFloor},hollow
};
let n=0,below=0,minimum=Infinity,peak=0,nearest=Infinity;
for(const [key,plan]of Object.entries(plans)){
  const alone=['inlet','lagoon','sky'].includes(key);
  for(const aspect of [.389,.462,.53,.8,.83,1.52,2.2]){
    const half=aspect*Math.tan(PI*(aspect<.82?64:45)/360);
    const width=alone?3.18:['court','frost'].includes(key)&&aspect<.82?3.19:3.67;
    const radius=max(alone?6.5:7.3,width/half);
    const aim=new T.Vector3(key==='inlet'?26:0,key==='lagoon'?1.53:1.28,key==='inlet'?-9:-5);
    const eye=new T.Vector3(),p=new T.Vector3();
    for(const d of [radius,radius+1.85,5.33]){
      for(const pitch of [-.09,.07,.25])for(let j=0;j<96;j++){
        const h=j*PI/48;
        eye.set(-d*sin(h)*cos(pitch),.08+d*sin(pitch),d*cos(h)*cos(pitch)).add(aim);
        const previous=eye.y,terrain=plan.floor(eye.x,eye.z);
        if(terrain!==null&&previous<=terrain)below++;
        clearOrbit(plan,eye,aim);
        assert(Number.isFinite(eye.y),key);
        peak=max(peak,eye.y-previous);
        if(terrain!==null)minimum=min(minimum,eye.y-terrain);
        for(let k=1;k<34;k++){
          p.lerpVectors(aim,eye,k/34);
          const ground=plan.floor(p.x,p.z);
          if(ground===null)continue;
          const gap=p.y-ground;
          if(gap<nearest)nearest=gap;
          assert(gap>.081,key+' obstructed at '+[aspect,d,pitch,j,k,gap]);
        }
        n++;
      }
    }
  }
}
console.log({n,below,peak,minimum,nearest});
assert(minimum>.66);

const {hive}=await import('../hollow-hive.js');
const {trailRide}=await import('../gallop.js');
const {ways,views}=await import('../scenic-ways.js');
const root=new T.Group();
hive(root,{low:true},{clock:{value:0},pulses:[0,{value:1}]});
root.updateMatrixWorld(true);
const shell=root.getObjectByName('Braided skep');
assert(shell);
let count=0,hits=0,example;
for(const [id,height]of [['sakurabloom',2.22],['honeybee',2.05]]){
  const f={id,pony:{height,update(){}},yaw:.89,pivot:new T.Group()};
  if(id==='honeybee')f.pivot.position.set(1.48,0,-6.39);
  else f.pivot.position.set(-1.48,0,-3.61);
  const ride=trailRide(f,0,{...hollow,height:hollow.ground,ridePoints:ways.hollow,rideViews:views.hollow});
  const cam=new T.PerspectiveCamera(),aim=new T.Vector3(),test=new T.Vector3(),ray=new T.Raycaster();
  const at=ride.stops.find(v=>v.site.id==='hive').at;
  for(let j=-15;j<156;j++){
    ride(at+j*.10);
    const p=f.pivot.position;
    if(hypot(p.x-28,p.z+38)>18.6)continue;
    for(const radius of [5.65,6.81,7.05])for(const [yaw,pitch]of [[.7,.13],[0,.65],[-1.7,.06],[2.52,-.09],[0,.13]]){
      aim.copy(p);aim.y+=height*.64;
      ride.follow(cam,f.yaw+.08+yaw,pitch,radius,aim);
      test.copy(p);test.y+=height*.64;
      ray.far=test.distanceTo(cam.position)-.21;
      ray.set(cam.position,test.sub(cam.position).normalize());
      const hit=ray.intersectObject(shell,false)[0];
      if(hit){
        hits++;example??=[id,j*.10,yaw,pitch,p.toArray(),cam.position.toArray(),hit.distance];
      }
      count++;
    }
  }
}
console.log({count,hits,example});
assert(count>1000);assert.equal(hits,0);

const {familyView,familyWeight}=await import('../lens.js');
// Sample every possible direction of approach, including front-to-back
// pairs. Their separation must project across the frame, never down it.
let fastest=0;
for(let n=0;n<360;n++){
  const angle=n*PI/180;
  const axis=new T.Vector3(Math.sin(angle),0,Math.cos(angle));
  const pair={friends:[{origin:new T.Vector3()},{origin:axis}],meeting:{x:0,z:-5},since:0};
  const portrait=familyView(pair);
  assert.ok(Math.abs(portrait.angle)<=PI/2+1e-9);
  const forward=new T.Vector3(-Math.sin(portrait.angle),0,Math.cos(portrait.angle));
  assert.ok(Math.abs(forward.dot(axis))<1e-9);
  let last=0;
  for(let j=1;j<=480;j++){
    const weight=familyWeight(j/60);
    fastest=Math.max(fastest,Math.abs(weight-last)*60*Math.abs(portrait.angle)*180/PI);last=weight;
    if(j>=204&&j<=276)assert.equal(weight,1);
  }
  assert.equal(last,0);
  pair.friends[1].hidden=true;
  assert.equal(familyView(pair),null);
}
assert.ok(fastest<40);
console.log('All 360 approaches to a nuzzle are in profile, peak pan '+fastest.toFixed(2)+' deg/s.');
