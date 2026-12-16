// Fly a free silk koi through real wind hoops. A wind charm lights up
// the next hoop. There is no countdown and a missed pass can be retried.
import * as T from 'three';
import {V,C,TAU,group} from '../cretaceous/field.js';
import {carp} from './ribbon-koi.js?v=forest45';
import {picked} from './little-friends.js?v=forest45';
import {Bed} from './hollow-botany.js?v=forest45';

const {sin,cos,PI,max,atan2}=Math,{smoothstep:s}=T.MathUtils;
const colors=[C(0xe13062),C(0x753fc2),C(0x007e97)],gilt=C(0xf8a938),silk=C(0xffedcd);
const labels=['Left','High','Right'],pitch=[440,554.37,659.25];
const flights=[[0,2,1],[1,0,1,2],[2,0,1,2,1]];
const gates=[V(-5.79,4.11,-9.217),V(-2.713,6.398,-9.417),V(.346,4.11,-9.217)];
const base=V(-1.603,2.648,-5.347);
const span=4.881,radius=1.267;

function course(q){
  const {x,y,z}=q;
  const points=[base.clone(),V(x,y-.176,z+2.067),q.clone(),V(x,y,z-1.367),V(x,y,z-2.397),
    V(x,y+.333,z-3.711),V(x,y+1.576,z-4.31),V(x,y+2.656,z-3.67),
    V(x,y+2.816,z-1.382),V(x,y+2.717,z+.113),V(x,y+2.103,z+2.143),
    V(x*.693+base.x*.307,y+.387,-5.632),base.clone()];
  const rail=new T.CatmullRomCurve3(points);
  rail.arcLengthDivisions=360;
  // Turn over the top without the yaw discontinuity that occurs
  // when looking straight up. Transport the wing axis along the loop.
  const actual=V(),axis=V(),up=V(),rot=new T.Matrix4(),roll=new T.Quaternion();
  const frames=[],turn=V(0,0,1);
  for(let j=0;j<=96;j++){
    const u=j/96,dir=rail.getPointAt(Math.min(1,u+.021));
    dir.sub(rail.getPointAt(max(0,u-.021),actual)).normalize();
    up.crossVectors(dir,axis.set(-1,0,0)).normalize();
    axis.crossVectors(up,dir);
    const frame=new T.Quaternion().setFromRotationMatrix(rot.makeBasis(axis,up,dir));
    frame.multiply(roll.setFromAxisAngle(turn,PI*s(u,.471,.761)));
    if(j&&frame.dot(frames[j-1])<0)frame.set(-frame.x,-frame.y,-frame.z,-frame.w);
    frames.push(frame);
  }
  rail.frames=frames;
  const rest=new T.Quaternion().setFromEuler(new T.Euler(0,-.598,0));
  rail.entrySign=Math.sign(rest.dot(frames[0]))||1;
  rail.exitSign=Math.sign(rest.dot(frames.at(-1)))||1;
  return rail;
}
function rings(root,low){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.341,metalness:.169});
  const halos=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  return gates.map((p,i)=>{
    const b=new Bed(),tone=colors[i];
    const rim=(a,r)=>V(sin(a)*r,cos(a)*r,0);
    b.tube(u=>rim(TAU*u,radius),.083,tone,tone,8,low?36:51);
    for(const side of [-1,1])b.tube(u=>{
      const a=u*TAU;
      const q=rim(a,radius+side*.083*cos(13*a));q.z=.079*side*sin(13*a);
      return q;
    },.024,gilt,silk,5,low?55:87);
    for(let j=0;j<22;j++){
      const a=j*TAU/22;
      b.ellipse(rim(a,1.33),V(.071,.071,.067),j%2?tone:silk,7,5);
    }
    const ring=b.build(root,labels[i]+' wind hoop',mat);ring.position.copy(p);
    const fire=new Bed();
    fire.tube(t=>rim(TAU*t,radius+.186),.029,gilt,silk,6,42);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      const pos=(u,v)=>{
        const w=(u-.5)*.179*sin(PI*v);
        return rim(a+w,radius+.231+.319*v);
      };
      fire.sheet(5,8,(u,v)=>[pos(u,v),gilt.clone().lerp(silk,sin(PI*u))]);
    }
    const active=fire.build(ring,labels[i]+' sunbeams',halos);
    const sun=new Bed();
    sun.ellipse(V(),V(.381,.389,.112),gilt,16,9);
    sun.ellipse(V(0,0,.021),V(.311,.315,.146),C(0xffde58),16,9);
    for(let j=0;j<10;j++){
      const a=TAU*j/10;
      sun.sheet(4,6,(u,v)=>{
        const w=(u-.5)*.479*sin(PI*v);
        return [rim(a+w,.441+.284*v),C(0xff7f31).lerp(C(0xffe752),v)];
      });
    }
    const goal=sun.build(ring,labels[i]+' sun',halos);
    const pennants=new Bed();
    for(const side of [-1,1]){
      pennants.sheet(5,16,(u,v)=>{
        const swing=.427*v;
        const a=2.91+.147*(u-.5)+side*.107;
        const q=rim(a,radius+v*(.76+.217*sin(PI*u)));
        q.x+=swing*side;q.z+=.196*sin(v*5.46);
        return [q,tone.clone().lerp(silk,s(v,.63,.98))];
      });
    }
    const fringe=pennants.build(ring,labels[i]+' windsock',mat);
    return {ring,active,goal,fringe,center:V(),curve:course(p)};
  });
}
export function regatta(parent,{low,sound}){
  const court=group(parent,50,11.4,-31);court.rotation.y=atan2(-17,7);
  court.name='Wind regatta';
  const hoops=rings(court,low);
  const {mesh,pose}=carp(court,low);
  const at=V(),idle=new T.Quaternion(),look=new T.Quaternion();
  mesh.scale.setScalar(.897);
  const trail=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial(),low?44:88);
  trail.name='A tail of sunshine';trail.frustumCulled=false;court.add(trail);
  const point=V(),m=new T.Matrix4();
  const courses=flights.map(seq=>seq.map(i=>hoops[i]));
  let level=0,tally=0,sent=-100,selected=0,celebrate=-30,ding=false,right=false;
  let hint='Steer the little koi through the hoop with a little sun.';
  const round=()=>courses[level];
  function tick(t,eye){
    court.visible=eye.distanceToSquared(court.position)<(low?28:39)**2;
    if(!court.visible)return;
    const age=t-sent;
    const active=age>=0&&age<span;
    const final=tally===round().length;
    for(const [i,q] of hoops.entries()){
      const passing=age<1.917;
      const glow=passing&&right?i===selected:final||q===round()[tally];
      q.goal.visible=!final&&glow&&(!passing||!right);
      q.goal.rotation.z=.937*t;
      q.goal.scale.setScalar(.951+.137*sin(3.617*t));
      q.active.visible=glow;
      q.active.rotation.z=t*(final?.647:.211);
      q.active.scale.setScalar(.994+.071*sin(t*4.41+i));
      q.fringe.rotation.x=.061*sin(2.571*t+i);
      q.ring.getWorldPosition(q.center);
    }
    const hoop=hoops[selected],curve=hoop.curve;
    if(ding&&age>=1.579){
      ding=false;
      if(age<2.031&&eye.distanceToSquared(hoop.center)<19**2){
        sound?.sing?.(hoop.center.clone().lerp(eye,.717),pitch[selected],right?[1,1.25,1.5,2]:[1,.889,1],.166);
      }
    }
    const progress=s(age,0,span),fly=sin(PI*progress);
    const u=s(age,0,.857)*(1-s(age,span-.939,span));
    const p=mesh.position;
    p.copy(base);p.y+=.177*sin(t*1.787)+.204*sin(t*4.784)*(1-s(t-celebrate,.21,2.733));
    p.x+=.249*cos(t*.77);
    mesh.rotation.set(.117*sin(1.79*t),-.598+.237*sin(.83*t),.137*cos(2.113*t),'YXZ');
    if(t-celebrate<2.47)mesh.rotation.z+=.331*sin((t-celebrate)*6.77)*sin(PI*s(t-celebrate,0,2.46));
    if(active){
      idle.copy(mesh.quaternion);
      curve.getPointAt(progress,point);
      p.lerp(point,u);
      const frame=progress*96,j=Math.min(95,Math.floor(frame));
      look.copy(curve.frames[j]).slerp(curve.frames[j+1],frame-j);
      // Keep the chosen turn even as the resting heading oscillates
      // across the antipode of a launch tangent.
      const v=(1-u)*(progress<.5?curve.entrySign:curve.exitSign);
      mesh.quaternion.set(idle.x*v+look.x*u,idle.y*v+look.y*u,
        idle.z*v+look.z*u,idle.w*v+look.w*u).normalize();
    }
    pose(t,active?u*(1-.817*s(progress,.161,.223)*(1-s(progress,.436,.521))):0);mesh.getWorldPosition(at);
    trail.visible=active;
    if(trail.visible){
      for(let i=0;i<trail.count;i++){
        const a=i*2.4,f=(i*.486+.761*t)%1;
        const h=.004+.091*sin(PI*f)*fly;
        curve.getPointAt(max(0,progress-f*.191),point);
        point.y+=.315*f*cos(a);point.x+=.391*f*sin(a);
        m.makeScale(h,h*1.19,h).setPosition(point);
        trail.setMatrixAt(i,m);trail.setColorAt(i,i%2?colors[i%3]:silk);
      }
      trail.instanceMatrix.needsUpdate=true;trail.instanceColor.needsUpdate=true;
    }
  }
  function event(text,i){
    return {text,at:hoops[i].center.clone(),hz:pitch[i],notes:[1,1.5]};
  }
  function choose(i,t){
    if(i<0||i>2)return;
    if(t-sent<span)return {text:'Watch the koi come back to you first.'};
    if(tally===round().length){
      if(i===2){
        level=(level+1)%flights.length;tally=0;
        hint='A fresh breeze! Find the sunbeams for '+round().length+' passes.';
        return event(hint,1);
      }
      if(i===0){
        celebrate=t;hint='Look how the little kite dances!';
        return event(hint,1);
      }
      level=0;tally=0;
      hint='The first course again! Follow the golden suns.';return event(hint,0);
    }
    sent=t;selected=i;ding=true;
    right=round()[tally]===hoops[i];
    if(right){
      tally++;
      hint=tally===round().length?'All the hoops are glowing! Ready for another flight?':
        tally+' of '+round().length+' passes. Find the next little sun.';
    }else hint='A practice loop! Try the hoop with the little sun.';
    return event(hint,i);
  }
  function touch({ray},t){
    if(!court.visible)return;
    const i=picked(ray,hoops.map(q=>[q.center,1.541]),21);
    if(i!==-1){
      if(tally===round().length&&t-sent>=span){level=(level+1)%flights.length;tally=0}
      return choose(i,t);
    }
    if(picked(ray,[[at,1.057]])===0){
      celebrate=t;return event('A lucky little silk carp!',1);
    }
  }
  const gamePlay={title:'Fly a koi',get prompt(){return hint},
    get choices(){return tally===round().length?['Wiggle','Start over','Next course']:labels},choose};
  return {tick,touch,gamePlay};
}
