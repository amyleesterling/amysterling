// The headset pose arrives in reference space. Test before and after
// the renderer has moved the camera in the previous frame's world.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(key,context,next){
  if(key==='three')return {url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(key,context);
}});
const T=await import('three');
const {trackedHead}=await import('../headset.js');

const observer=new T.Group(),read=trackedHead(observer),xr=new T.ArrayCamera();
const offset=new T.Vector3(.248,.129,-.091);
const frame=new T.Quaternion(),pos=new T.Vector3(),orientation=new T.Quaternion();
let n=0;
for(const x of [0,7.26,-87,103.5]){
  observer.position.set(x,35.45,-395.7);
  for(const yaw of [0,2.34,-2.34]){
    observer.rotation.y=yaw;
    for(const eyes of [0,1,2]){
      xr.cameras.length=0;
      for(let i=0;i<eyes;i++)xr.cameras.push(new T.PerspectiveCamera());
      for(const angle of [-3.124,.69,1.917,0,3.139]){
        const aim=new T.Quaternion().setFromEuler(new T.Euler(.15,angle,.174,'YXZ'));
        for(const [i,cam] of xr.cameras.entries()){
          cam.position.set(eyes===1?0:(i?1:-1)*.032,0,0).applyQuaternion(aim).add(offset);
          cam.quaternion.copy(aim);
          cam.matrixWorld.makeTranslation(154,241,132);
        }
        for(let step=0;step<2;step++){
          // Move the observer twice between tracking samples.
          observer.position.x+=step?7.82:-7.82;
          const head=read(xr);
          head.getWorldPosition(pos);head.getWorldQuaternion(orientation);
          const expect=observer.localToWorld(eyes?offset.clone():new T.Vector3());
          frame.copy(observer.quaternion);
          if(eyes)frame.multiply(aim);
          assert(pos.distanceTo(expect)<1e-6);
          assert(frame.angleTo(orientation)<1e-6);
          assert.equal(xr.parent,null);
          for(const cam of xr.cameras)assert.equal(cam.matrixWorld.elements[12],154);
          n++;
        }
      }
    }
  }
}
console.log(n+' head poses at rotated starting points, in flight and after consecutive teleports.');
