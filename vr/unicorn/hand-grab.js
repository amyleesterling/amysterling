import * as T from 'three';

// The thumb and index can touch during both a pinch and a fist. Use
// flexion of the other three fingers to distinguish the two gestures.
const fingers=['middle-finger','ring-finger','pinky-finger'];
export function palmPose(hand,centre){
  const j=hand.joints,wrist=j.wrist,base=j['middle-finger-phalanx-proximal'];
  if(!hand.visible||!wrist?.visible||!base?.visible)return 'lost';
  const scale=wrist.position.distanceTo(base.position);
  if(scale<.023)return 'lost';
  centre.lerpVectors(wrist.position,base.position,.48);
  let seen=0,open=0,closed=0;
  for(const finger of fingers){
    const knuckle=j[finger+'-phalanx-proximal'],tip=j[finger+'-tip'];
    if(!knuckle?.visible||!tip?.visible)continue;
    const reach=(tip.position.distanceTo(wrist.position)-knuckle.position.distanceTo(wrist.position))/scale;
    seen++;
    if(reach>.37)open++;
    if(reach<.08&&tip.position.distanceTo(centre)<.87*scale)closed++;
  }
  return seen<2?'lost':open>=2?'open':closed>=2?'closed':'curling';
}

// XR target rays often swing away as the fingers curl, and may disappear
// completely inside a fist. Keep the open hand's last hit, then move it
// by the displacement of the palm, in the visitor's tracking space.
export function handGrab(board,easel,{c,h},unlock){
 const parent=board.parent,centre=new T.Vector3(),start=new T.Vector3();
 const anchor=new T.Vector3(),offset=new T.Vector3(),v=new T.Vector3();
 const ray=new T.Ray(),target={point:new T.Vector3()},reachRay=new T.Raycaster();
 let armed=0,missing=0,dwell=0,reach=1,old=null;
 const held=()=>easel.grab?.mode==='fist'&&easel.grab.c===c;
 function clear(){
   armed=missing=dwell=0;old=null;
   easel.release(c,'fist');
 }
 function update(dt,hit,eye){ // eye and palm are in tracking space
   const state=palmPose(h,centre);
   const busy=easel.grab&&!held();
   if(busy){clear();return false}
   if(state==='lost'){
     missing+=dt;
     if(missing>.144)clear();
     return held();
   }
   missing=0;
   if(state==='open'){
     easel.release(c,'fist');
     // An open palm may cover the sign while the target ray points
     // above it. Extend the eye-to-palm line for grab and unfold only.
     if(!hit&&eye&&eye.distanceToSquared(centre)>.0361){
       const line=reachRay.ray;
       parent.localToWorld(line.origin.copy(eye));
       parent.localToWorld(line.direction.copy(centre));
       line.direction.sub(line.origin).normalize();
       hit=easel.hit(reachRay);
     }
     if(!hit){armed=Math.max(0,armed-dt*3);dwell=0;return false}
     dwell+=dt;
     if(easel.folded&&dwell>.56)easel.show();
     anchor.copy(hit.point);board.worldToLocal(anchor);
     old=hit.object;
     armed=.43;
     return false;
   }
   dwell=0;
   if(!held()){
     if(armed<=0)return false;
     armed-=dt;
     if(state==='curling')return true;
     target.object=old;board.localToWorld(target.point.copy(anchor));
     // A fist always moves the sign, even over a live action.
     if(!easel.press(c,'fist',target))return false;
     unlock();armed=0;
     start.copy(centre);
     parent.worldToLocal(offset.copy(target.point));
     reach=T.MathUtils.clamp(offset.distanceTo(eye)/Math.max(.3,start.distanceTo(eye)),1.5,4.4);
   }
   v.subVectors(centre,start).multiplyScalar(reach).add(offset);
   parent.localToWorld(ray.origin.copy(eye));parent.localToWorld(v);
   ray.direction.subVectors(v,ray.origin).normalize();
   easel.move(c,ray);
   return true;
 }
 return {clear,update,held,get armed(){return armed>0}};
}
