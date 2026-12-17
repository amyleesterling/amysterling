import {Vector3} from 'three';
import {palmPose} from './hand-grab.js?v=nacre42';

// Use the headset's own horizontal axis, so left still means the
// visitor's left after turning, teleporting or swapping input slots.
// A grip on the sign, a pinch or an occluded hand cancels the sample.
export function handLevels(){
 const centre=new Vector3(),right=new Vector3(),v=new Vector3();
 return (game,controls,head,dt,t)=>{
   let leftY=null,rightY=null;
   right.set(1,0,0).applyQuaternion(head.quaternion).setY(0).normalize();
   for(const {c,h,handGrab,pinch,wait} of controls){
     if(handGrab.armed||handGrab.held()||pinch||wait)continue;
     if(h.visible&&h.joints.wrist?.visible){
       if(palmPose(h,centre)!=='open')continue;
       h.localToWorld(centre);head.parent.worldToLocal(centre);
     }else if(c.visible&&!h.visible)centre.copy(c.position);
     else continue;
     v.subVectors(centre,head.position);
     const side=v.dot(right);
     if(side<-.092)leftY=v.y;
     else if(side>.092)rightY=v.y;
   }
   return game.hands(leftY,rightY,dt,t);
 };
}
