// Three visiting friends. Each loop has its own bend speeds, halts and
// gestures. All positions, including planted soles, stay in palace metres.
import * as T from 'three';
import {group,halo,V} from '../cretaceous/field.js';
import {raspberry} from './raspberry.js?v=canter33';
import {friends} from './atlas.js?v=pearl7';
import {spell} from './magic.js?v=pearl7';
import {walkingSurface} from './garden-steps.js?v=silhouette28';

const {abs,min,max,hypot,sin,cos,sqrt,atan2,PI}=Math;
const {smoothstep:s,lerp,clamp}=T.MathUtils;
const turn=d=>atan2(sin(d),cos(d));
// Control points [x, z, optional seconds to linger]. The fountain walk
// keeps one quiet resting spot by the west lawn for Rose's return.
export const rambles=[
  {id:'cloudberry',pace:.76,wait:7,knots:[
    [-3.89,-48.93],[-2.19,-47.91],[.74,-47.22,4.93],[1.13,-45.94],
    [-.18,-44.58],[-2.64,-43.74],[-5.12,-43.19],[-6.94,-44.31,4.12],[-7.64,-46.95],
    [-7.12,-49.42],[-5.48,-50.71,2.46],[-4.46,-50.08]
  ]},
  {id:'sakurabloom',pace:1.08,knots:[
    [54.21,-98.43],[55.94,-99.05],[56.92,-98.49,3.84],[56.98,-97.65],
    [56.17,-97.42],[53.2,-97.84],[49.2,-98.14,2.78],[45.7,-98.67],
    [42.12,-99.73],[41.31,-100.95],[42.72,-101.39,3.25],
    [46.23,-100.11],[49.36,-99.34],[51.76,-98.72]
  ]},
  {id:'honeybee',pace:.92,knots:[
    [8.82,-231.5],[7.06,-230.7],[4.93,-229.48,4.74],[4.95,-227.62],
    [7.17,-225.61],[11.53,-227.25],[13.85,-228.26,2.71],
    [17.78,-228.34],[18.12,-231.64],[15.13,-233.23],[11.7,-233.06,4.28]
  ]}
];

// A periodic cubic B-spline has continuous curvature, including across
// the seam. Limit angular speed at the tight ends of the orchard path,
// then propagate acceleration and braking constraints in both directions.
export function ramble({knots,pace,wait}){
  const count=24,n=count*knots.length,path=[];
  for(let i=0;i<=n;i++){
    const k=Math.floor(i/count),u=i%count/count,v=1-u;
    const [a,b,c,d]=[-1,0,1,2].map(j=>knots[(k+j+knots.length)%knots.length]);
    const axis=j=>(v**3*a[j]+(4-6*u*u+3*u**3)*b[j]+(4-6*v*v+3*v**3)*c[j]+u**3*d[j])/6;
    const slope=j=>.5*(v*v*(b[j]-a[j])+(1+2*v*u)*(c[j]-b[j])+u*u*(d[j]-c[j]));
    const hold=u?0:b[2]||0;
    path.push({x:axis(0),z:axis(1),h:atan2(slope(0),slope(1)),hold,speed:hold?0:pace});
  }
  const span=(a,b)=>hypot(a.x-b.x,a.z-b.z);
  for(let i=0;i<=n;i++){
    const a=path[(i+n-1)%n],b=path[i],c=path[(i+1)%n];
    const k=turn(c.h-a.h)/(span(a,b)+span(b,c));
    b.speed=min(b.speed,pace/hypot(1,pace*k/.74));
  }
  for(const dir of [1,-1])for(let i=0;i<2*n;i++){
    const a=path[(n+dir*(i%n))%n],b=path[(n+dir*((i+1)%n))%n];
    b.speed=min(b.speed,sqrt(a.speed*a.speed+1.48*span(a,b)));
  }
  path[n].speed=path[0].speed;
  path[0].t=0;
  for(let i=1;i<=n;i++){
    const a=path[i-1],b=path[i];
    b.t=a.t+a.hold+2*span(a,b)/(a.speed+b.speed);
  }
  const seconds=path[n].t;
  function at(time){
    const t=time%seconds;
    let lo=0,hi=n;
    while(hi-lo>1){
      const i=(hi+lo)>>1;
      if(path[i].t>t)hi=i;else lo=i;
    }
    const a=path[lo],b=path[hi],delta=t-a.t;
    const u=max(0,delta-a.hold)/(b.t-a.t-a.hold);
    const speed=lerp(a.speed,b.speed,u);
    const f=u*(a.speed+speed)/(a.speed+b.speed);
    return {x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),heading:a.h+turn(b.h-a.h)*f,
      speed,rest:delta<a.hold?delta:0,park:delta<a.hold&&lo===wait*count};
  }
  function inLane(x,z,h){
    // Keep a small gap in the fern edge at Rose's meeting place.
    if((x-3.45)**2+(z+47.12)**2<(1.04+.32*h)**2)return true;
    if(x>-.7||z< -52.7||z> -41)return false;
    const r=1.06+.45*h;
    for(let i=0;i<n;i+=2){
      const p=path[i];
      if((p.x-x)**2+(p.z-z)**2<r*r)return true;
    }
    return false;
  }
  return {at,seconds,inLane};
}

// The entrance paving sits fifteen millimetres above the turf and the
// fountain ring a further five. Round the transitions over a hoof width.
export function fountainLawn(x,z){
  const disk=s(hypot(x,z+51),4.88,5.08);
  return lerp(.005,-.015*s(abs(x),2.96,3.14),disk);
}

function shadowPool(root){
  const m=new T.MeshBasicMaterial({color:0x281531,transparent:true,opacity:.53,
    map:halo([[0,1],[.44,.64],[1,0]]),depthWrite:false,polygonOffset:true,polygonOffsetUnits:-3});
  const batch=new T.InstancedMesh(new T.PlaneGeometry(),m,5*rambles.length);
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;
  batch.renderOrder=1;root.add(batch);
  const o=new T.Object3D(),point=V();
  function spot(frame,x,y,z,w,d){
    o.position.set(x,y,z);o.rotation.copy(frame.rotation);o.rotateX(-PI/2);
    o.scale.set(w,d,1);o.updateMatrix();batch.setMatrixAt(batch.count++,o.matrix);
  }
  return {
    clear(){batch.count=0},
    draw(pivot,feet,ground,h){
      const {x,z}=pivot.position;
      spot(pivot,x,ground(x,z)+.015,z,.71*h,1.39*h);
      for(const hoof of feet){
        hoof.getWorldPosition(point);root.worldToLocal(point);
        const y=ground(point.x,point.z),w=h*(1-s((point.y-y)/h,.047,.129));
        if(w>.01)spot(pivot,point.x,y+.01,point.z,.184*w,.21*w);
      }
    },
    finish(){batch.visible=!!batch.count;if(batch.visible)batch.instanceMatrix.needsUpdate=true}
  };
}

export function gardenRoam(parent,{loader,low,dispose,sound}){
  const root=group(parent),shadows=shadowPool(root);
  root.name='Wandering unicorns';root.visible=false;
  const grass=walkingSurface(low);
  let stopped=false;
  function visitor(plan){
    const {id}=plan,spec=friends[id],path=ramble(plan),fountain=id==='cloudberry';
    const terrain=fountain?fountainLawn:grass;
    const pivot=group(root),mouth=V();
    pivot.name=spec.name;pivot.visible=false;
    let small,portrait,pony,feet,loading=false,retry=0,magic;
    let clock=0,cycle=0,turning=0,rate=1,rest=0,last,cast=-40,hello=-40,near=false,awake=false;
    function load(far,t){
      loading=true;
      raspberry(loader,id,far).then(model=>{
        if(stopped){dispose(model.root);return}
        if(far)small=model;else portrait=model;
        model.root.visible=false;pivot.add(model.root);
      }).catch(()=>{retry=t+14}).finally(()=>{loading=false});
    }
    function wear(model){
      if(model===pony)return;
      if(pony){
        model.resume(pony.footing());
        pony.root.visible=false;
      }
      pony=model;pony.root.visible=true;
      feet=pony.meshes[0].skeleton.bones.filter(b=>b.name.endsWith('_Hoof'));
    }
    function update(t,eye,home,moment){
      const dt=last===undefined?0:clamp(t-last,0,.15);
      last=t;
      const p=pivot.position;
      let pose=path.at(clock);
      const d=hypot(eye.x-pose.x,eye.y-1,eye.z-pose.z);
      const before=pivot.visible;
      pivot.visible=!!small&&d<(low?78:111);
      if(!loading&&t>=retry&&(!small&&d<120||d<(low?12:17)&&!portrait))load(!small,t);
      if(d>30&&portrait){
        if(pony===portrait)wear(small);
        dispose(portrait.root);portrait=null;
      }
      if(!pivot.visible){magic?.(-1);return}
      if(!pony||d>(low?13:19))wear(small);
      if(portrait&&d<(low?11:16))wear(portrait);
      const yaw=turn(atan2(eye.x-pose.x,eye.z-pose.z)-pose.heading);
      if(d<4.05&&!near){near=true;hello=t}
      if(d>5.82)near=false;
      const watch=1-s(d,3.9,9.8);
      const glance=clamp(yaw,-.44,.44)*s(cos(yaw),-.88,-.27)*watch;
      turning=before?turning+clamp((glance-turning)*(1-Math.exp(-4*dt)),-dt,dt):glance;
      // Rose returns along the west edge of the fountain. When she
      // sets out from Rose Walk there are 38 s until her path crosses
      // ours. Finish walking to the quiet patch of daisies in at most
      // 36 s from anywhere on the loop, then wait until she's passed.
      const returning=fountain&&home;
      const waiting=returning&&pose.park;
      if(returning||d<27&&(!fountain||eye.z< -36))awake=true;
      const age=t-cast;
      const cue=moment?.site===(id==='honeybee'?7:id==='sakurabloom'?2:0)?moment.age:99;
      const dance=id==='sakurabloom'&&cue<3.6;
      const greet=age<2.14||t-hello<1.62||dance;
      const yieldToVisitor=s(d,1.84,2.74);
      if(!awake||waiting)rate=0;
      else rate+=clamp((returning?1.27:greet?0:yieldToVisitor)-rate,-dt*2.2,dt*1.36);
      if(!waiting&&before&&dt){
        clock=(clock+dt*rate)%path.seconds;
        pose=path.at(clock);
      }
      const {x,z,heading,speed}=pose,h=pony.height;
      const arc=before?turn(heading-pivot.rotation.y):0;
      const step=before?hypot(x-p.x,z-p.z,.38*h*arc):0;
      const walk=s(speed*rate,0,.3);
      // Short gathering steps on deceleration, before the next planted
      // hoof has to absorb a complete stop or change of heading.
      cycle+=step/(pony.stride*(.69+.31*s(speed*rate,.23,.66)));
      rest=speed*rate>.03?0:rest+dt;
      // Resolve body pitch/roll from the four patches under the saddle.
      // The rig then fits each individual, planted hoof to the actual turf.
      const u=sin(heading),v=cos(heading),l=.213*h,w=.083*h;
      const foot=(side,end)=>terrain(x+side*v+end*u,z-side*u+end*v);
      const a=foot(-w,l),b=foot(w,l),c=foot(-w,-l),e=foot(w,-l);
      const pitch=-atan2(a+b-c-e,4*l),roll=atan2((b+e-a-c)*cos(pitch),4*w);
      p.set(x,.25*(a+b+c+e),z);
      pivot.rotation.set(pitch,heading,roll,'YXZ');
      const pat=s(age,0,.42)-s(age,1.05,1.83);
      const answer=t-hello;
      const waltz=id==='honeybee'?(.27+.21*cos(2*PI*cue/.93))*(s(cue,0,.8)-s(cue,6,7.5)):0;
      const bow=max(waltz,s(answer,0,.61)-s(answer,.81,1.58));
      pony.update(t,{walk,cycle,turn:turning,rest:dance?cue:rest,pet:pat,bow,
        terrain,track:pivot,trail:true});
      if(d<27)shadows.draw(pivot,feet,terrain,h);
      if(magic){
        pony.mouth.getWorldPosition(mouth);root.worldToLocal(mouth);
        magic(age,mouth,p,eye);
      }
    }
    function touch(ray,t,limit){
      if(!pivot.visible)return false;
      const hit=ray.intersectObject(pony.meshes[0],false)[0];
      if(!hit||hit.distance>min(13,limit))return false;
      if(t-cast>.86){
        cast=hello=t;
        magic??=spell(root,id,spec);
        sound.sing(hit.point,spec.pitch,[1,1.25,1.5],.084);
      }
      return true;
    }
    return {path,update,touch};
  }
  const company=rambles.map(visitor);
  return {
    inLane:company[0].path.inLane,
    update(t,eye,home,moment){
      if(stopped)return;
      root.visible=true;shadows.clear();
      for(const f of company)f.update(t,eye,home,moment);
      shadows.finish();
    },
    hide(){root.visible=false},
    touch(ray,t,limit=Infinity){return root.visible&&company.some(f=>f.touch(ray,t,limit))},
    stop(){stopped=true;root.visible=false}
  };
}
