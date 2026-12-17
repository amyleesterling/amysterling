import * as T from 'three';
import {group,shadow,smooth,mix,V} from '../cretaceous/field.js';
import {duplicate,meadowBounds} from './wildlife.js?v=ginkgo1';
import {ledges} from './ledges.js?v=canyon1';
import {roadZ} from './route.js?v=tidal1';

// This short, imagined assist takes the same 40 Hz jump clip over a drop.
// The school in the clearing is still playing. These are two other animals
// with their own skeletons, already watching from opposite sides of the cut.
export const passSeconds=10.2;
const {abs,PI,sin,cos,atan2,max,min}=Math;
const takeoff=4.775,flight=.75,touch=takeoff+flight;
const backwards=[.429,.181],forward=[.298,.585];

function leaper(root,source,index){
 const [a,b]=ledges[index],h=index?1.51:1.24;
 const forwardAxis=atan2(b.x-a.x,b.z-a.z);
 const {scene,animations}=duplicate(source);
 const bird=group(root);
 bird.name=index?'Sienna':'Flint';
 scene.scale.setScalar(h);bird.add(scene);
 const garments=[];
 scene.traverse(m=>{
   if(!m.isSkinnedMesh||m.userData.palate)return;
   m.material=m.material.clone();
   m.material.color.multiply(new T.Color(index?0xffe5c9:0xc2d9ff));
   garments.push(m.material);
 });
 const mixer=new T.AnimationMixer(scene),clip=animations[0];
 mixer.clipAction(clip).play();
 const offset=clip.tracks[0].times[0];
 mixer.setTime(offset);
 meadowBounds({actor:bird,model:scene,size:h});
 const smudge=shadow(root,a.x,a.y+.006,a.z,1.23,1.5,.68);
 smudge.rotation.order='YXZ';smudge.rotation.y=forwardAxis;
 const chest=scene.getObjectByName('Pelvis');
 const glance=['Neck','UpperNeck','Skull'].map((name,k)=>({
   bone:scene.getObjectByName(name),rest:new T.Quaternion(),weight:[.21,.32,.47][k]
 }));
 const axis=V(),rotation=new T.Quaternion(),basis=new T.Quaternion();
 let looking=false;
 function notice(turn,down){
   // Orient only the neck, in the parent's frame, keeping both feet
   // planted. Undo the glance before the next baked sample, even on a hold.
   for(const {bone,rest,weight} of glance){
     rest.copy(bone.quaternion);
     bone.parent.getWorldQuaternion(basis).invert();
     axis.set(0,1,0).applyQuaternion(basis);
     bone.quaternion.premultiply(rotation.setFromAxisAngle(axis,turn*weight));
     axis.set(1,0,0).applyQuaternion(bird.quaternion).applyQuaternion(basis);
     bone.quaternion.premultiply(rotation.setFromAxisAngle(axis,down*weight));
   }
   looking=true;
 }
 const airTime=index?1.52:1.32;
 const marks=[
   [-.246,'Stone-scrape',.48],[-.088,'Feather-flick',.54],
   [0,'Push-off',.74],[airTime-.151,index?'Brake-two':'Brake-one',.63],
   [airTime,'Baby-step',.76]
 ];
 const direction=b.clone().sub(a).setY(0).normalize();
 let prior,launch;
 function reset(){launch=prior=undefined}
 reset();
 function tick(t,u,returning,manual,speed,voices){
   const start=returning?roadZ(0):roadZ(4);
   const distance=abs(.5*(a.z+b.z)-start);
   const progress=u*abs(roadZ(4)-roadZ(0));
   if(manual){
     // Key release or a stop mid-leap must never suspend an animal in air.
     const first=returning?index===1:index===0;
     const trigger=distance-(first?3.56:.89)-min(speed,6.7)*(.64+airTime*.5);
     // Start the entire crouch, including its first planted frame.
     if(launch===undefined&&progress>=max(.7,trigger))launch=t+.64;
   }else launch=t+((returning?backwards:forward)[index]-u)*passSeconds-airTime*.5;
   const time=launch===undefined?-3:t-launch;
   const f=T.MathUtils.clamp(time/airTime,0,1);
   // A parked driver may watch indefinitely. Continue the same small
   // weight shift as the crouch starts instead of snapping to a fixed pose.
   const idle=manual?.123*(1-cos((t+index)*1.52))*(1-smooth(time,-.64,-.29)):
     1.05*(1-cos(max(0,-time-.64)*.98));
   const after=max(0,time-airTime-.83);
   const clipTime=time<0?takeoff-min(-time,.64)-idle:
     time>airTime?touch+min(.83,time-airTime)+.57*(1-cos(after*1.2)):takeoff+f*flight;
   // The clip already contains a small vertical jump. Remove just that
   // component before adding the full world-space trajectory. Keep the
   // forward push, toe flexion and planted compression in the actual rig.
   if(looking)for(const {bone,rest} of glance)bone.quaternion.copy(rest);
   looking=false;
   mixer.setTime(offset+clipTime);
   const arc=4*f*(1-f);
   const baked=4.905*flight*flight/(1.38*1.15)*f*(1-f)*h;
   const lift=arc*(index?1.69:1.31);
   bird.position.lerpVectors(a,b,f);
   bird.position.y+=lift-baked+.003;
   const lean=arc*(.285*(f-.22)+.089)-.27*smooth(f,.72,.956)*smooth(1-f,0,.07);
   const side=index?1:-1;
   const bank=side*arc*.154*sin(PI*f*1.3);
   const yaw=forwardAxis+side*.924*smooth(f,.595,1);
   bird.rotation.set(lean,yaw,bank,'YXZ');
   bird.position.addScaledVector(direction,-sin(lean)*h*.468);
   const watch=smooth(-time,0,.69);
   const look=smooth(time-airTime,-.069,.54);
   if(watch+look>0)notice(side*(look*.931-watch*(returning?.081:.458)),.214*look+.174*watch);
   smudge.position.copy(f<.5?a:b);smudge.position.y+=.007;
   smudge.rotation.y=yaw;
   smudge.material.opacity=.72*(1-smooth(arc,0,.44));
   smudge.visible=smudge.material.opacity>.01;
   if(prior!==undefined&&time>=prior&&time-prior<.52){
     for(const [cue,role,gain] of marks)if(prior<cue&&time>=cue){
       const rate=index?.89:1.04;
       voices.push({pos:chest.getWorldPosition(V()),anchor:chest,role,dryOnly:true,gain,rate,offset:(time-cue)*rate});
     }
   }
   prior=time;
 }
 function dispose(){
   mixer.stopAllAction();mixer.uncacheRoot(scene);
   const rigs=new Set();
   scene.traverse(m=>{if(m.skeleton)rigs.add(m.skeleton)});
   for(const rig of rigs)rig.dispose();
   for(const mat of garments)mat.dispose();
   smudge.material.dispose();
 }
 return {reset,tick,dispose};
}

export function canyon(source){
 const root=new T.Group(),voices=[];
 root.name='Canyon crossing';root.visible=false;
 const pair=ledges.map((_,j)=>leaper(root,source,j));
 return {root,voices,
   begin(){for(const animal of pair)animal.reset();root.visible=true;voices.length=0},
   tick(t,u,returning,manual,speed){
     voices.length=0;
     for(const animal of pair)animal.tick(t,u,returning,manual,speed,voices);
   },
   end(){root.visible=false;voices.length=0},
   dispose(){root.removeFromParent();for(const animal of pair)animal.dispose()}
 };
}

// Frame a single continuous move from the first, more distant leap
// to the second much closer pass. Never animate the visitor's head in XR.
const out=[
 [.154,-.299,.285,48],[.224,-.214,.373,50],[.29,.122,.481,51],
 [.365,.679,.329,57],[.429,.696,.396,58],[.498,.784,.604,62],
 [.545,.547,.964,69],[.581,-.058,1.14,76],[.612,-.658,1.127,78],
 [.638,-1.058,.817,78],[.664,-1.267,.532,75],[.706,-1.365,.358,71],[.835,-.834,-.012,53]
];
const back=[
 [0,-.49,.245,57],[.098,-.56,.341,58],[.177,-.177,.621,61],
 [.233,.639,.593,69],[.269,1.052,.358,67],[.32,.692,.281,64],
 [.373,.443,.438,67],[.429,-.008,.725,68],[.484,-1.021,.504,75],
 [.519,-1.413,.369,72],[.591,-1.41,.128,64],[.739,-.34,.013,62],[.849,.867,-.07,52]
];
function angle(keys,j,u,k){
 const a=keys[j-1],b=keys[j],d=b[0]-a[0];
 const q=T.MathUtils.clamp((u-a[0])/d,0,1);
 const slope=i=>(keys[i][k]-keys[i-1][k])/(keys[i][0]-keys[i-1][0]);
 function tangent(i){
   if(i<=0||i>=keys.length-1)return 0;
   const m=slope(i),n=slope(i+1);
   return m*n<=0?0:2*m*n/(m+n);
 }
 return mix(a[k],b[k],smooth(q))+q*(1-q)*d*((1-q)*tangent(j-1)-q*tangent(j));
}
export function passView(u,returning,yaw,pitch,fov){
 const keys=returning?back:out;
 let j=1;
 while(j<keys.length-1&&u>keys[j][0])j++;
 const weight=returning?1-smooth(u,.773,.984):smooth(u,.01,.166)*(1-smooth(u,.73,.955));
 const look=(returning?-PI:0)+angle(keys,j,u,1);
 return [yaw+weight*atan2(sin(look-yaw),cos(look-yaw)),mix(pitch,angle(keys,j,u,2),weight),
         mix(fov,max(fov,angle(keys,j,u,3)),weight)];
}
