// In-memory tour at phone and landscape aspect ratios. Check sightlines,
// not just the pivot. There is no DOM or GPU in this test.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){
  if(specifier==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(specifier,context);
}});
const {Vector3}=await import('three');
const {strolls,strollAt,strollFloor}=await import('../garden-walk.js');
const {palaceFloor,gardenPortal,byWaypost,sites,atSite,pillars,hedges,plantings,waterline}=await import('../estate-plan.js?v=paths20');
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
const {framing,guideAt,dockOrigin}=await import('../processional.js');
const {PI,hypot,cos,sin,max,min,abs,atan2}=Math;
const V=(...a)=>new Vector3(...a);
const turn=(a,b)=>abs(atan2(sin(a-b),cos(a-b)));
const props=[
  ...pillars,...hedges.map(([x,z,h])=>[x,z,h*.26]),
  ...plantings.map(([x,,z,h,,kind])=>[x,z,h*(kind==='cypress'?.188:.085)]),
  [0,-51,2.94],
  ...Array.from({length:7},(_,i)=>[87+4.7*sin((i-3)*.491),-163.57-4.81*cos((i-3)*.491),.39])
];

let metres=0,seconds=0,top=0,yaw=0,pan=0,lensSpeed=0,edge=0,slope=0;
assert.equal(strolls[0].from,0);
assert.equal(strolls.at(-1).site,0);
assert.deepEqual(strolls.map(r=>r.site).sort((a,b)=>a-b),sites.map((_,i)=>i));

for(const aspect of [.39,16/9]){
  const initial=guideAt('garden',0),{pos,aim,fov}=framing('garden',0,aspect);
  const first=strollAt(0,-1,aspect);
  assert(V(first.x,first.y,first.z).add(dockOrigin).distanceTo(initial.p)<1e-9);
  assert.equal(first.heading,initial.heading);
  assert(first.pos.clone().add(dockOrigin).distanceTo(pos)<1e-9);
  assert(first.aim.clone().add(dockOrigin).distanceTo(aim)<1e-9);
  assert.equal(first.fov,fov);
  for(const [i,leg] of strolls.entries()){
    const end=strollAt(i,leg.seconds+1,aspect),next=strollAt((i+1)%strolls.length,0,aspect);
    assert.equal(leg.site,strolls[(i+1)%strolls.length].from);
    assert.equal(atSite(end.x,end.z),leg.site);
    assert(end.pos.distanceTo(next.pos)<1e-9&&end.aim.distanceTo(next.aim)<1e-9);
    for(const k of ['x','y','z','heading','walk','speed','fov'])assert.equal(end[k],next[k]);
    assert.equal(end.walk+end.speed+next.metres,0);
    assert(abs(end.metres-leg.metres)<1e-7);
    if(aspect<1){metres+=leg.metres;seconds+=leg.seconds}
    const n=Math.ceil(leg.seconds*20),dt=leg.seconds/n;
    let old,dir;
    for(let j=0;j<=n;j++){
      const t=dt*j,p=strollAt(i,t,aspect);
      const {x,y,z,heading:h,speed,walk,pos:e,aim:a}=p;
      const label='leg '+i+' at '+t.toFixed(2);
      assert(speed>=-1e-7&&speed<=2.451&&walk>=0&&walk<=1,label);
      const forward=a.clone().sub(e).normalize(),side=V().crossVectors(forward,V(0,1,0)).normalize();
      const up=V().crossVectors(side,forward),scale=Math.tan(p.fov*PI/360);
      if(old){
        assert(p.metres>=old.metres-1e-9,label);
        assert(abs(speed-old.speed)/dt<1.2,label);
        const distance=hypot(x-old.x,z-old.z);
        slope=max(slope,abs(y-old.y)/max(.001,distance));
        top=max(top,hypot(distance,y-old.y)/dt);
        yaw=max(yaw,turn(h,old.heading)/dt*180/PI);
        pan=max(pan,dir.angleTo(forward)/dt*180/PI);
        lensSpeed=max(lensSpeed,old.pos.distanceTo(e)/dt);
      }
      old=p;dir=forward;
      const dx=x-e.x,dz=z-e.z,dd=dx*dx+dz*dz;
      assert(hypot(dx,dz)>3.6&&hypot(dx,dz)<8.2,label);
      const sh=sin(h),ch=cos(h);
      // Shoulders, ears, muzzle, feet and hindquarters must fit in shot.
      for(const [l,r,w] of [[-.98,0,1.26],[-.59,.32,1.44],[-.44,-.32,.08],[.49,-.32,.08],
        [.58,.32,1.92],[1.1,.22,1.55],[1.1,-.22,1.55],[.71,.22,2.22],[.71,-.22,2.22]]){
        const u=x+l*sh+r*ch,v=z+l*ch-r*sh;
        const q=V(u,y+w,v).sub(e),depth=q.dot(forward)*scale;
        assert(depth>0,label);
        edge=max(edge,abs(q.dot(side))/(aspect*depth),abs(q.dot(up))/depth);
        if(aspect<1){
          assert.notEqual(palaceFloor(u,v,1),null,label+' body '+[u,v]);
          assert.equal(gardenPortal(u,v),-1,label);
        }
      }
      if(aspect>=1)continue;
      assert.equal(strollFloor(x,z),y);
      assert(!byWaypost(e.x,e.z,.25)&&gardenPortal(e.x,e.z)<0,label);
      // An intentional orbit above water when coming back off the pier.
      if(palaceFloor(e.x,e.z,1)===null)assert(leg.from===8&&waterline(e.x,e.z)<1.045&&e.y>1.7,label);
      for(const [cx,cz,r] of props){
        if(abs(cx-x)>11||abs(cz-z)>11)continue;
        const k=max(0,min(1,((cx-e.x)*dx+(cz-e.z)*dz)/dd));
        assert(hypot(e.x+k*dx-cx,e.z+k*dz-cz)>r+.12,label+' view '+[cx,cz]);
      }
    }
  }
}
const report={metres,seconds,top,yaw,pan,lensSpeed,slope,edge};
console.log(Object.fromEntries(Object.entries(report).map(([k,v])=>[k,+v.toFixed(3)])));
assert(top<2.65&&yaw<55&&pan<55&&lensSpeed<4.9&&edge<.97&&slope<.33);
