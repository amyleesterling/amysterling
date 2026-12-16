import * as T from 'three';
import {hallPerformance,sightline} from './pearl-ballet.js?v=lilybells32';
import {shower} from './shower.js?v=pearl7';
import {reef,reefSites,reefFloor,reefClear,swimLane,circuitSeconds} from './reef.js?v=nacre30';

const {sin,cos,atan2,hypot}=Math,{smoothstep:s,lerp,clamp}=T.MathUtils;
const V=(...v)=>new T.Vector3(...v);
function curve(pts){
 const c=new T.CatmullRomCurve3(pts.map(p=>p.clone().setY(0)));
 c.arcLengthDivisions=96;
 return c;
}

// Join the palace circuit where it turns towards Nacre Hall. Leave at
// the previous bend, so the final swim home doesn't require a U-turn.
export function migration(friend,clock=0){
 const home=friend.pivot.position.clone(),heading=friend.yaw;
 const arrive=curve([home,V(4.2,0,-8.66),V(9.68,0,-12.7),swimLane(0)]);
 const exit=circuitSeconds-3.98;
 const leave=curve([swimLane(exit),V(12.65,0,-11.38),V(8.04,0,-12.12),V(4.15,0,-9.13),home]);
 const speed=swimLane(0).distanceTo(swimLane(.1))*10;
 const lead=arrive.getLength()/speed,lap=lead+exit,duration=lap+leave.getLength()/speed;
 function point(sec){
   const u=clamp(sec,0,duration);
   const p=u<lead?arrive.getPointAt(u/lead):u<lap?swimLane(u-lead):leave.getPointAt((u-lap)/(duration-lap));
   p.y=reefFloor(p.x,p.z);
   return p;
 }
 // Ease the first push and final glide without slowing the middle of the trip.
 const ramp=x=>x<4?x*x*.125:x-2;
 const end=duration+4;
 const wrap=a=>atan2(sin(a),cos(a));
 function reference(u){
   const q=point(u+.048).sub(point(u-.048));
   return wrap(atan2(q.x,q.z)-heading);
 }
 // Choose the side of each turn once. Small changes in the tangent on
 // either side of π otherwise make a half-turn reverse in a single frame.
 const startAngle=reference(0),finishAngle=reference(duration);
 function tick(t,f){
   const sec=t<end/2?ramp(t):duration-ramp(end-t);
   const p=point(sec),before=point(sec-.48),after=point(sec+.48),tangent=after.clone().sub(before).normalize();
   const turn=atan2(tangent.x,tangent.z)-heading;
   const cruising=s(t,0,4)*(1-s(t,end-4,end));
   const bob=.82+.21*sin(.83*t)+.13*sin(1.9*t);
   f.pivot.position.copy(p);
   f.pivot.position.y=lerp(home.y,p.y+bob,cruising);
   const referenceAngle=t<end*.5?startAngle:finishAngle;
   f.yaw=heading+(referenceAngle+wrap(turn-referenceAngle))*cruising;
   f.pivot.rotation.set(clamp(-tangent.y,-.21,.21)*cruising,f.yaw,
     .1*cruising*sin(.9*t),'YXZ');
   // Drive the flukes here too. The ordinary herd update deliberately skips
   // the swimming animal while the circuit owns her pose.
   const bend=wrap(atan2(after.x-p.x,after.z-p.z)-atan2(p.x-before.x,p.z-before.z));
   f.pony.update(clock+t,{swim:1,run:.83*cruising,turn:clamp(bend*1.4,-.46,.46)*cruising});
   f.shade.visible=false;
   tick.time=sec;tick.cruising=cruising;tick.travel=t;
   return t>=end;
 }
 tick.duration=end;
 tick.pointAt=t=>point(t<end/2?ramp(t):duration-ramp(end-t));
 tick.time=0;tick.cruising=0;tick.travel=0;
 tick.follow=(camera,angle,pitch,distance,aim)=>{
   // Place the camera along the path too. Tangent offsets alone cut
   // across rock on inside bends and can put the viewer in a column.
   const back=point(tick.time-distance/speed);
   const a=atan2(aim.x-back.x,aim.z-back.z),range=hypot(aim.x-back.x,aim.z-back.z);
   const drift=s(tick.travel,3.72,6.72);
   const yaw=angle+drift*atan2(sin(a-friend.yaw),cos(a-friend.yaw));
   let d=lerp(distance,Math.min(distance,Math.max(4.32,range)),drift);
   let x,z;
   do{
     x=aim.x-d*sin(yaw);z=aim.z-d*cos(yaw);
     if(reefClear(x,z,.47))break;
     d-=.12;
   }while(d>2.03);
   const floor=reefFloor(x,z)??0;
   const elevation=clamp(aim.y+.38+pitch*d,floor+1.31,floor+3.07);
   camera.position.set(x,elevation,z);
 };
 return tick;
}
export function lagoon(parent,{grass,low}){
 const fauna=reef(parent,{sand:grass,low}),magic=shower(parent,low);
 const spells={
   hall:['school',12,.89,-23,392,[1,1.5,1.25,1.5,2]],
   crown:['pearl',3,2.07,-59,415,[1,1.25,1.5,1.88,2,2.5]],
   pass:['bubbles',-33,.09,-31,659,[1,.89,1.5,1.25,2]],
   mantas:['mist',-28,.54,14,247,[1,1.25,1.5,2]],
   grotto:['bell',23,2.9,28,784,[1,1.25,1.5,2,1.5,1.25,1]]
 };
 const tick=(t,eye,camera)=>{fauna(t,eye,camera);magic(t)};
 function perform(id,t){
   const [kind,x,y,z,hz,notes]=spells[id];
   magic.play(kind,t,x,y,z);fauna.callSchool(id,t);
   return {at:V(x,y,z),hz,notes};
 }
 return {tick,perform,sites:reefSites,ride:migration,sightline,
   ballet:(f,sound,reduced,portrait)=>hallPerformance(parent,f,fauna,low,sound,reduced,portrait),
   floor:reefFloor,clear:reefClear,bounds:[-93,-91,93,81],colors:['#124980','#32d8cf','#e1ffea'],
   route:Array.from({length:161},(_,j)=>{const p=swimLane(j*circuitSeconds/160);return [p.x,p.z]})};
}
