import {mirror} from './manta-mirror.js?v=ripple52';
import {hermits} from './lagoon-hermits.js?v=ripple52';
import {concert,musicAt} from './lagoon-concert.js?v=ripple52';
import {nursery,nurseryAt} from './lagoon-nursery.js?v=forest45';
import {atelier,bench} from './lagoon-atelier.js?v=forest45';
import * as T from 'three';
import {hallPerformance,sightline} from './pearl-ballet.js?v=lilybells32';
import {shower} from './shower.js?v=pearl7';
import {reef,reefSites,reefFloor,reefClear,swimLane,circuitSeconds} from './reef.js?v=ripple52';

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
export function lagoon(parent,{grass,low,sound,scans}){
 const fauna=reef(parent,{sand:grass,low,scans}),magic=shower(parent,low);
 const spells={
   hall:['school',12,.89,-23,392,[1,1.5,1.25,1.5,2]],
   crown:['pearl',3,2.07,-59,415,[1,1.25,1.5,1.88,2,2.5]],
   pass:['bubbles',-33,.09,-31,659,[1,.89,1.5,1.25,2]],
   mantas:['mist',-28,.54,14,247,[1,1.25,1.5,2]],
   grotto:['bell',23,2.9,28,784,[1,1.25,1.5,2,1.5,1.25,1]]
 };
 const options={low,sound};
 const raySchool=mirror(parent,{...options,tide:fauna.tide});
 let swimming=false;
 function ride(f,t){
   const lap=migration(f,t);
   swimming=true;lap.stop=()=>{swimming=false};
   return lap;
 }
 const games={mantas:raySchool,grotto:concert(parent,options),pass:nursery(parent,options),crown:atelier(parent,options)};
 const activities=Object.fromEntries(Object.entries(games).map(([id,q])=>[id,q.gamePlay]));
 const features=Object.values(games);
 const crabs=hermits(parent,low);
 const tick=(t,eye,camera)=>{
   fauna(t,eye,camera);magic(t);crabs.tick(t,eye);
   for(const feature of features)feature.tick(t,eye,feature===raySchool&&swimming);
 };
 function touch(ray,t){
   for(const feature of features){
     const event=feature.touch(ray,t);
     if(event)return {...event,game:true};
   }
   return crabs.touch(ray,t);
 }
 // The frames are wide and shallow. Use capsules across the actual
 // frontage so a visitor can come close without entering a support.
 const exhibits=[
   [musicAt,16,28,-1.185,1.185,.658],
   [nurseryAt,-33,-37,-1.197,.819,1.073],
   [bench,6,-51,-1.128,1.128,.838]
 ].map(([base,x,z,left,right,radius])=>{
   const angle=atan2(x-base.x,z-base.z),u=cos(angle),v=-sin(angle);
   return {base,left,right,radius,u,v};
 });
 function clear(x,z,r=.38){
   if(!reefClear(x,z,r))return false;
   for(const {base,left,right,radius,u,v} of exhibits){
     const dx=x-base.x,dz=z-base.z;
     const along=clamp(dx*u+dz*v,left,right);
     if((dx-u*along)**2+(dz-v*along)**2<(radius+r)**2)return false;
   }
   return true;
 }
 const views={
   mantas:{pitch:-.068,lens:.834,portraitLens:.432,playZoom:[1.248,1.049]},
   grotto:{aim:[19.87,31.851],pitch:.029,lens:.576,portraitLens:.441},
   pass:{aim:[-29.618,-30.796],pitch:-.019,lens:.869,portraitLens:.591},
   crown:{aim:[7.148,-56.742],pitch:-.063,lens:.643,portraitLens:.467}
 };
 const sites=reefSites.map(q=>views[q.id]?{...q,...views[q.id]}:q);
 function perform(id,t){
   const [kind,x,y,z,hz,notes]=spells[id];
   magic.play(kind,t,x,y,z);fauna.callSchool(id,t);
   const at=V(x,y,z);
   if(id!=='grotto')sound?.bubbles?.(at,7);
   return {at,hz,notes};
 }
 return {tick,perform,touch,activities,sites,ride,sightline,
   ballet:(f,sound,reduced,portrait)=>hallPerformance(parent,f,fauna,low,sound,reduced,portrait),
   floor:reefFloor,clear,bounds:[-93,-91,93,81],colors:['#124980','#32d8cf','#e1ffea'],
   route:Array.from({length:161},(_,j)=>{const p=swimLane(j*circuitSeconds/160);return [p.x,p.z]})};
}
