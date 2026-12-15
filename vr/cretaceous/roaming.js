import * as T from 'three';
import {V,shadow,smooth,group,mix} from './field.js';

// An arc-length parameter lets the walk cycle set the pace even through bends.
const path=new T.CatmullRomCurve3([
  [1.03,-4.63],[-2.1,-3.99],[-4.57,-4.53],[-6.85,-6.68],[-7.08,-9.5],
  [-5.5,-11.92],[-2.61,-13.16],[1.02,-13.32],[4.7,-12.55],[7.08,-10.52],
  [7.31,-7.55],[5.29,-5.51]
].map(([x,z])=>V(x,0,z)),true);
path.arcLengthDivisions=800;
const length=path.getLength(),wrap=d=>T.MathUtils.euclideanModulo(d,length)/length;
const ahead=V(),behind=V();
function heading(d){
  path.getPointAt(wrap(d+.63),ahead);path.getPointAt(wrap(d-.63),behind);
  return Math.atan2(ahead.x-behind.x,ahead.z-behind.z)
}
const difference=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const yAxis=V(0,1,0),xAxis=V(1,0,0);
const axes=new T.Quaternion(),deltaQ=new T.Quaternion();
function turnBone(bone,axis,angle,animal){
  bone.parent.getWorldQuaternion(axes).invert().multiply(animal.quaternion);
  deltaQ.setFromAxisAngle(axis,angle);
  deltaQ.premultiply(axes).multiply(axes.invert());
  bone.quaternion.premultiply(deltaQ)
}
const clips={idle:'01_Idle',walk:'02_Walk',run:'03_Run',display:'04_Attack'};
// Metres per second of backward toe travel during stance, measured on the 12 m rig.
const stride={walk:1.34,run:5.21};
export function adult(scene,gltf){
  const m=gltf.scene;
  const size=new T.Box3().setFromObject(m).getSize(V());
  m.scale.setScalar(12/Math.max(size.x,size.z));m.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(m),c=box.getCenter(V());
  m.position.set(-c.x,-box.min.y,-c.z);
  const root=group(scene);root.name='Riverbank adult';root.add(m);
  m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}});
  shadow(root,0,.019,.3,3.6,7,.36);
  const mixer=new T.AnimationMixer(m),acts={};
  for(const [key,name] of Object.entries(clips)){
    const action=acts[key]=mixer.clipAction(gltf.animations.find(a=>a.name===name));
    action.setLoop(key==='display'?T.LoopOnce:T.LoopRepeat,key==='display'?1:Infinity);
    action.clampWhenFinished=key==='display'
  }
  const bone=name=>m.getObjectByName('DEF-'+name);
  const head=bone('head'),neck=bone('neck02');
  const tail=[1,2,3,4,5,6,7,8].map(k=>bone('tail0'+k));
  const feet=[bone('toeIII02L'),bone('toeIII02R')];
  const shadows=feet.map(()=>shadow(scene,0,-.003,0,1.5,2,.62));
  const rotators=[neck,head,...tail],source=rotators.map(b=>b.quaternion.clone());
  const body=V(),face=V(),nose=V(),tip=V(),target=V();
  const gait={body,face,nose,tip,target,step:0,pace:'idle',finished:false};
  let dist=0,current,clock=0,stop=3.8,nextStop=length*.48,lap=0,lastHalf=0,turn=0;
  const contact=V(),desired=V(),correction=V();
  return (dt,state)=>{
    const {time,mode}=state;
    const auto=mode==='roam';
    if(auto)stop=Math.max(0,stop-dt);
    const pace=auto?(stop>0?'idle':'walk'):mode;
    const moving=!!stride[pace];
    if(acts[pace]!==current){
      const old=current;
      current=acts[pace];current.reset().setEffectiveWeight(1).play();
      if(old){old.fadeOut(.39);current.fadeIn(.39)}
      clock=0;lastHalf=0
    }
    // Remove last frame's additive poses before the mixer samples the base rig.
    rotators.forEach((b,i)=>b.quaternion.copy(source[i]));
    clock+=dt;
    const drive=smooth(clock,0,.47);
    const brake=auto?mix(.43,1,smooth(nextStop-dist,0,1.04)):1;
    current.timeScale=moving?(pace==='run'?.82:1)*(.37+.63*drive)*brake:1;
    mixer.update(dt);
    rotators.forEach((b,i)=>source[i].copy(b.quaternion));
    let speed=0;
    if(moving){
      speed=stride[pace]*current.timeScale*drive;
      dist+=speed*dt;
      if(dist>=nextStop){
        if(auto)stop=lap%2?5.1:3.5;
        nextStop=length*(1+Math.floor(lap/2)+(lap%2?.48:0));lap++
      }
      const half=Math.floor((current.time+.014)*2/current.getClip().duration)%2;
      if(half!==lastHalf&&drive>.5)gait.step++;
      lastHalf=half
    }
    path.getPointAt(wrap(dist),root.position);root.position.y=-.026;
    const yaw=heading(dist);
    root.rotation.y=yaw;
    // While one leg is bearing weight, account for the longer path of the outside foot.
    if(moving){
      const cycle=current.time/current.getClip().duration,half=cycle*2%1;
      const leg=cycle<.5?0:1;
      const offset=(.5-half)*current.getClip().duration*.5*stride[pace];
      const mid=heading(dist+offset);
      feet[leg].getWorldPosition(contact);
      path.getPointAt(wrap(dist+offset),desired);
      const side=(leg? -1:1)*(pace==='run'?.92:.99),forward=pace==='run'?.4:.64;
      desired.x+=side*Math.cos(mid)+forward*Math.sin(mid);
      desired.z+=-side*Math.sin(mid)+forward*Math.cos(mid);
      correction.subVectors(desired,contact);correction.y=0;
      const weight=smooth(half,0,.15)*(1-smooth(half,.82,1));
      root.position.addScaledVector(correction.clampLength(0,.32),drive*weight)
    }
    const bend=difference(heading(dist+2.5),yaw);
    turn=T.MathUtils.damp(turn,moving?bend:0,3.5,dt);
    // Look into the next turn and let the distal tail follow the preceding arc.
    const rest=pace==='idle',display=pace==='display';
    const look=rest?.22*Math.sin(time*.91)+.10*Math.sin(time*.37):.038*Math.sin(1.35*time);
    const dip=rest?.12+.16*Math.sin(time*.84):.025*Math.sin(2*time);
    if(!display){
      turnBone(neck,yAxis,turn*.37+look*.76,root);
      turnBone(head,yAxis,turn*.16+look*.48,root);
      turnBone(neck,xAxis,dip,root);
      turnBone(head,xAxis,-dip*.38,root)
    }
    tail.forEach((b,i)=>turnBone(b,yAxis,-turn*(.109-i*.009),root));
    root.updateMatrixWorld(true);
    feet.forEach((foot,i)=>{
      const p=foot.getWorldPosition(contact);
      shadows[i].position.set(p.x,-.003,p.z);
      shadows[i].material.opacity=.62*(1-smooth(p.y,.22,.65));
      shadows[i].rotation.z=-yaw
    });
    head.getWorldPosition(face);
    body.copy(root.position);body.y=2.52;
    nose.copy(face).add(V(0,-.25,1.38).applyAxisAngle(yAxis,yaw+turn*.47+look));
    tail[6].getWorldPosition(tip);
    target.copy(body).lerp(face,.32);
    gait.pace=pace;gait.speed=speed;gait.distance=dist;
    gait.finished=display&&current.time>=current.getClip().duration-.01;
    return gait
  }
}
