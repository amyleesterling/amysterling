import * as T from 'three';
const {sin,cos,PI}=Math;
const s=T.MathUtils.smoothstep;

// Use a real knuckle on the near hand as a moving landing site. Skin just
// this vertex on the CPU so the six feet shadow the actual posed surface.
export function perch(parent,fly){
 const root=parent.parent,mesh=parent.getObjectByProperty('isSkinnedMesh',true);
 const {position,skinWeight,skinIndex}=mesh.geometry.attributes;
 const hand=mesh.skeleton.bones.indexOf(parent.getObjectByName('RHand'));
 const nail=new T.Vector3(.076,.38,.341),p=new T.Vector3();
 let vertex,nearest=Infinity;
 for(let i=0;i<position.count;i++){
   if(skinIndex.getX(i)!==hand||skinWeight.getX(i)<.92)continue;
   const d=p.fromBufferAttribute(position,i).distanceToSquared(nail);
   if(d<nearest){vertex=i;nearest=d}
 }
 const u=t=>(t+16)%16;
 function reach(age,turn,kid){
   const t=u(age-(kid?.85:0));
   const hand=s(t,1.52,3.23)-.54*s(t,5.16,6.95)-.46*s(t,9.54,10.93);
   const raise=kid?.36*hand:hand;
   const curl=s(t,1.8,3.56)-s(t,8.04,10.23);
   turn('RArm',-.56*raise,-.12*raise,.32*raise);
   turn('RElbow',-.54*raise,0,.17*raise);
   turn('RHand',-.39*raise-(kid?.08:.18)*curl,.065*curl,0);
   turn('LArm',-.09*raise,0,-.11*raise);
   return raise;
 }
 function land(time,age){
   const t=u(age);
   const amount=s(t,1.53,4.13)-s(t,8.54,10.81);
   if(!amount)return;
   parent.updateWorldMatrix(true,false);
   parent.updateMatrixWorld(true);
   mesh.getVertexPosition(vertex,p);
   root.worldToLocal(mesh.localToWorld(p));
   // Rise just before touchdown, settle, then lift off ahead of the chicks.
   const frame=fly.root;
   // Unwrap once per approach, so the nose never spins halfway through a turn.
   const approach=PI/2+1.65*(age-t+(t<6?3.76:9.38));
   const heading=1.17+.08*sin(t*5.1)+PI*2*Math.round((approach-1.17)/(2*PI));
   const yaw=frame.rotation.y+amount*(heading-frame.rotation.y);
   p.x-=.035*sin(yaw);p.z-=.035*cos(yaw);
   p.y+=.019+.59*sin(amount*PI);
   p.lerp(frame.position,1-amount);
   fly(time,p.x,p.y,p.z,yaw,s(t,3.92,4.29)-s(t,8.35,8.66));
 }
 return {reach,land};
}
