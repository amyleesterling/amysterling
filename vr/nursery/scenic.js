// A guest can take the wheel or the flight controls without changing
// scenes. The same meadow, dinosaur families and audio keep playing.
import * as T from 'three';
import {V,group,smooth,mix} from '../cretaceous/field.js';
import {frame,circuit,roadWorks,nearestMetre,ground} from './meadow-path.js?v=roost1';
import {pad,bounds,banks} from './meadow-basin.js?v=roost1';
import {meadowResidents,lookouts} from './meadow-families.js?v=ginkgo1';
import {neighbours} from './island-families.js?v=canyon1';
import {flightFloor} from './meadow-air.js?v=ginkgo1';
import {destinations,nearHabitat,islandView,outer,shore} from './island.js?v=range1';
import {helicopter} from './helicopter.js?v=sprig1';
export {flightFloor};

const {PI,sin,cos,hypot,atan2,max,min,abs,exp}=Math;
const clamp=T.MathUtils.clamp;
const toward=(v,g,k,dt)=>mix(v,g,1-exp(-k*dt));
const delta=a=>atan2(sin(a),cos(a));
const destination=(v,g,limit)=>v+clamp(g-v,-limit,limit);
const angle=(v,g,k,dt)=>v+delta(g-v)*(1-exp(-k*dt));
const parking=.116,takeoff=8.4,homeYaw=1.19;
const active=v=>abs(v)>.04;
const seatOffset=.43;
const compass=(x,z)=>atan2(-x,-z);
const loop=s=>T.MathUtils.euclideanModulo(s,circuit);

// Low passes beside, rather than directly over, the herds. In the forests
// the clearance field lifts the skids above the canopy before descending.
export const itinerary=[
 [-51,24,7.6],[-109,10,8],[-177,-14,9],[-248,10,8],[-313,16,6.8],
 [-388,19,10],[-457,-43,7],[-477,-94,8],[-492,-151,8],[-442,-242,13],
 [-413,-327,11],[-451,-395,10],[-450,-469,9],[-415,-566,11],
 [-335,-567,10],[-248,-468,8],[-176,-469,7],[-102,-524,11],
 [18,-517,9],[116,-535,11],[205,-460,10],[333,-397,7],
 [428,-398,8],[486,-362,11],[482,-278,9],[433,-226,8],[342,-221,10],
 [231,-189,7],[154,-151,9],[110,-91,9],[116,7,10],[92,56,9],[27,27,8.4]
];
// A hover point on the open side of each family. These are also safe
// from a standstill on the ground in reduced-motion mode.
const viewpoints={
 dread:[-51,23,8.6],stego:[-296,19,7],frill:[-468,-53,7],
 patago:[-449,-448,8.8],anky:[-218,-470,6.7],argentino:[23,-515,8.7],
 runner:[347,-400,6.8],cobalt:[419,-222,7.5],amber:[243,-188,7.5]
};
const stops=new Map(lookouts.map(a=>[a.name,nearestMetre(a.portrait.x,a.portrait.z)]));
function flightTarget(name){
 const point=Array.isArray(name);
 const zone=point?nearHabitat(...name):destinations.find(a=>a.name===name);
 if(!zone)return null;
 if(!point&&name==='meadow')return lookouts[0];
 const {x,y,z}=zone.where;
 if(point){
   const [a,b]=name;
   if(!Number.isFinite(a+b)||a<bounds.west||a>bounds.east||b<bounds.north||b>bounds.south)return null;
   const h=max(0,ground(a,b));
   return {name:'pin',id:zone.id,title:'Map point',portrait:V(a,h,b),stop:[a,b,h+19]};
 }
 const big=name==='valley',short=name==='grove'||name==='canyon';
 return {...zone,portrait:V(x,y+(big?6:short?.48:2.1),z+(short?1:0)),
   stop:[x+(big?10:4),z+(big?33:short?16:23),y+(big?9:6)]};
}
function nearest(p){
 let best,dist=Infinity;
 for(const a of lookouts){
   const d=hypot(a.portrait.x-p.x,a.portrait.z-p.z);
   if(d<dist){dist=d;best=a}
 }
 return {a:best,d:dist};
}
// Slow before a tight bend and roll past each family at walking pace.
const speedLimit=(()=>{
 const n=Math.ceil(circuit/3),step=circuit/n;
 const values=Array.from({length:n},(_,j)=>{
   const s=step*j;
   const curve=abs(delta(frame(s+5).yaw-frame(s-5).yaw))*.1;
   return min(22,Math.sqrt(4.7/max(.001,curve)));
 });
 for(let j=n-1;j>=0;j--)values[j]=min(values[j],Math.sqrt(values[(j+1)%n]**2+6*step));
 return s=>values[Math.floor(loop(s)/step)%n];
})();
export class Pilot{
 constructor(mode,auto=true){
   this.mode=mode;this.manual=!auto;this.inside=false;
   this.location=V(pad[0],parking,pad[1]);
   this.heading=homeYaw;this.speed=0;this.sway=0;this.climb=0;this.power=0;
   this.pitch=0;this.roll=0;this.look=0;this.waypoint=0;this.glance=0;
   this.distance=0;this.height=takeoff;this.thrust=0;
   this.phase=mode==='drive'?'road':auto?'lift':'pad';
   this.focus=null;this.arrived=false;this.offset=0;this.lens=59;this.tilt=-.073;
 }
 aim(name){
   const target=lookouts.find(a=>a.name===name)??(this.mode==='flight'&&flightTarget(name));
   if(!target||this.returning)return;
   this.focus=target;this.arrived=this.manual=false;
   if(this.onPad)this.phase='lift';
   if(this.mode==='flight')return;
   this.stop=stops.get(name);
   this.remaining=loop(this.stop-this.distance);
   if(this.remaining>circuit-.8)this.remaining=0;
 }
 get automatic(){return !this.manual}
 get clearance(){
   const {x,y,z}=this.location;
   return max(0,y-max(0,ground(x,z)));
 }
 get onPad(){return this.phase==='pad'}
 get returning(){return this.phase==='return'||this.phase==='lower'}
 get locked(){return this.phase==='lift'||this.returning}
 takeControl(){
   if(this.returning)return;
   if(!this.manual)this.height=this.locked?takeoff:this.location.y;
   this.manual=true;this.focus=null;this.arrived=false;
   if(this.onPad)this.phase='lift';
 }
 toggle(){
   if(this.onPad){this.phase='lift';this.manual=false;return}
   if(!this.manual){this.takeControl();return}
   if(this.returning)return;
   this.focus=null;this.arrived=this.manual=false;
   if(this.mode==='flight'){
     // Resume on the nearest forward segment, without snapping to it.
     let best=Infinity;
     itinerary.forEach(([x,z],i)=>{
       const dx=x-this.location.x,dz=z-this.location.z;
       const d=hypot(dx,dz)+42*(1-cos(compass(dx,dz)-this.heading));
       if(d<best){best=d;this.waypoint=i}
     });
   }
 }
 land(){
   if(this.onPad||this.returning)return;
   this.focus=null;this.manual=true;this.arrived=false;
   if(this.phase==='lift'){this.lower();return}
   this.phase='return';
 }
 lower(){
   this.phase='lower';this.progress=0;this.origin=this.location.clone();this.begin=this.heading;
 }
 drive(dt,{forward=0,turn=0},car){
   if(active(forward))this.takeControl();
   const n=nearest(this.location);
   const pace=mix(4.4,15.5,smooth(n.d,23,72));
   const request=this.focus?min(21,Math.sqrt(this.remaining*6.95)):this.manual?forward*(forward<0?6.2:17):pace;
   const speed=min(request,speedLimit(this.distance));
   this.speed=destination(this.speed,speed,dt*4.85);
   let ds=dt*this.speed;
   if(this.focus){
     ds=min(this.remaining,ds);this.remaining-=ds;
     if(this.remaining<.01){this.arrived=this.manual=true;this.speed=0}
   }
   this.distance=loop(this.distance+ds);
   const {p,yaw,pitch}=frame(this.distance,this.location);
   this.heading=yaw;
   car.position.copy(p);car.rotation.set(pitch,yaw,0,'YXZ');
   const eye=p.clone().add(V(seatOffset*cos(yaw),1.93,-seatOffset*sin(yaw)));
   this.look=toward(this.look,turn,3,dt);
   const ahead=frame(this.distance+min(8,3+.32*abs(this.speed))).yaw;
   const view=yaw+delta(ahead-yaw)*.53;
   const backward=smooth(-this.speed,0,3.1);
   const a=this.focus??n.a,target=a.portrait;
   const dx=target.x-eye.x,dz=target.z-eye.z,az=compass(dx,dz);
   const lock=this.focus?1-smooth(this.remaining,5,38):this.manual?0:
     (1-smooth(n.d,26,62))*(1-smooth(abs(delta(az-yaw)),1.94,2.63));
   const base=view-mix(.24,.59,1-smooth(n.d,31,93))-backward*1.65;
   this.offset=angle(this.offset,lock*delta(az-base),3.81,dt);
   const level=atan2(target.y-eye.y,hypot(dx,dz));
   const lens=a.big?56:a.id===3?40:a.id===1?34:43;
   this.lens=toward(this.lens,mix(59,lens,lock),3.52,dt);
   this.tilt=toward(this.tilt,mix(-.063+.59*pitch,level,lock),4.73,dt);
   return {position:eye,yaw:base+this.offset-this.look*.87,lens:this.lens,
     pitch:this.tilt,drive:min(1,abs(this.speed)/12),eyeLevel:eye.y,xrYaw:yaw};
 }
 fly(dt,{forward=0,turn=0,up=0},xr,craft,aspect=1.6){
   const p=this.location;
   if(active(turn)||active(forward)||active(up))this.takeControl();
   this.power=destination(this.power,this.onPad?0:1,dt*(this.onPad?.4:.82));
   let goalV=0,goalY=0,goalSpin=0,alt=this.height;
   const pointTo=(x,z,h,pace,stop)=>{
     const d=hypot(x-p.x,z-p.z);
     const difference=delta(compass(x-p.x,z-p.z)-this.heading);
     goalSpin=clamp(difference*1.95,-1,1);
     const approach=stop?min(pace,Math.sqrt(max(0,d-1.5)*8.5)):pace;
     goalV=max(0,cos(difference))*approach;
     // Give a long crossing some height. Keep the last part low and slow.
     alt=h+(stop?34*smooth(d,89,460):0);
     return d;
   };
   if(this.phase==='lift'){
     goalY=smooth(this.power,.43,.98)*min(4.35,(takeoff-p.y)*1.88);
     if(this.manual)goalSpin=-turn;
     if(p.y>takeoff-.36||this.manual&&p.y>4.5){
       this.phase='cruise';this.height=takeoff;
     }
   }else if(this.phase==='return'){
     const d=pointTo(...pad,takeoff,39,true);
     if(d<4.7){
       goalSpin=goalV=0;
       if(this.speed<3.5&&p.y<takeoff+1.4)this.lower();
     }
   }else if(this.phase==='lower'){
     this.progress=min(1,this.progress+dt/5.3);
     const t=this.progress;
     this.heading=this.begin+delta(homeYaw-this.begin)*smooth(t,0,.69);
     p.x=mix(this.origin.x,pad[0],smooth(t,0,.56));
     p.z=mix(this.origin.z,pad[1],smooth(t,0,.56));
     p.y=mix(this.origin.y,parking,smooth(t,.03,1));
     this.speed=this.climb=this.sway=0;
     if(t===1)this.phase='pad';
   }else if(this.phase==='cruise'){
     if(this.focus){
       const stop=this.focus.stop??viewpoints[this.focus.name];
       if(!this.arrived&&pointTo(...stop,39,true)<3.5)this.arrived=this.manual=true;
       if(this.arrived){
         const a=this.focus.portrait;
         goalV=0;goalSpin=this.focus.name==='pin'?0:clamp(delta(compass(a.x-p.x,a.z-p.z)-this.heading)*2,-.92,.92);
         alt=this.height=stop[2];
       }
     }else if(!this.manual){
       const {d}=nearest(p),pace=mix(6.32,24,smooth(d,28,106))+12*smooth(d,184,427);
       const to=itinerary[this.waypoint];
       if(pointTo(...to,pace,false)<max(10.5,pace*.92))this.waypoint=(this.waypoint+1)%itinerary.length;
     }else{
       // Short taps give fine control near the animals. Hold forward to
       // pick up speed across the valley, then release to hover in place.
       this.thrust=forward>.7?min(11,this.thrust+dt):0;
       goalV=forward*(forward>0?11.9+17*smooth(this.thrust,.71,4.8)+10*smooth(this.thrust,6,11):7.64);
       goalSpin=-turn*1.14;
       if(active(up))this.height=clamp((up>0?max(this.height,p.y):min(this.height,p.y))+up*dt*(up>0?10.5:9),4.2,bounds.ceiling);
       alt=this.height;
     }
   }
   const cruise=this.phase==='cruise'||this.phase==='return';
   if(cruise){
     const dx=-sin(this.heading)*this.speed,dz=-cos(this.heading)*this.speed;
     const path=t=>flightFloor(p.x+dx*t,p.z+dz*t);
     const here=path(0),ahead=path(1.44);
     const safe=max(alt,here+.3,path(.43)+.41,path(.88)-.38,ahead-3.25,path(2.17)-9.7);
     // At speed trade a little forward motion for climbing room. This
     // keeps the cabin from bouncing when following a steep ridge.
     const ascent=smooth(max(here,ahead)-p.y,3,12);
     goalV=min(goalV,mix(39,25.8,ascent));
     goalY=clamp((safe-p.y)*2.45,-11.4,15.5);
   }
   const before=this.speed;
   this.speed=toward(this.speed,goalV,this.manual&&!this.returning?2.26:1.77,dt);
   this.sway=toward(this.sway,goalSpin,4.1,dt);
   this.climb=toward(this.climb,goalY,5.4,dt);
   this.heading+=this.sway*dt;
   const x=p.x-sin(this.heading)*dt*this.speed,z=p.z-cos(this.heading)*dt*this.speed;
   p.x=clamp(x,bounds.west,bounds.east);p.z=clamp(z,bounds.north,bounds.south);p.y+=this.climb*dt;
   this.border=x!==p.x||z!==p.z;
   if(this.border)this.speed*=exp(-5.9*dt);
   if(cruise){
     const floor=flightFloor(p.x,p.z);
     if((p.y<floor&&this.climb<0)||(p.y>bounds.ceiling&&this.climb>0))this.climb=0;
     p.y=clamp(p.y,floor,bounds.ceiling);
   }
   const pitch=-.0046*this.speed-.0048*clamp((this.speed-before)/max(dt,.001),-8,12);
   this.pitch=toward(this.pitch,pitch,4,dt);
   this.roll=toward(this.roll,this.sway*(.041+.009*abs(this.speed)),3.8,dt);
   const inside=this.inside||xr;
   craft.model.position.copy(p);
   craft.model.rotation.set(this.pitch,this.heading,this.roll,'YXZ');
   craft.animate(dt,this.power,this.speed,this.clearance,inside,ground);
   // Keep the horizon level in the cockpit. The outside camera follows
   // just behind the tail and gently pans on a guided pass only.
   const {a,d}=nearest(p),target=this.focus?.portrait??a.portrait;
   const facing=delta(compass(target.x-p.x,target.z-p.z)-this.heading);
   const guide=this.automatic&&!this.focus&&this.phase==='cruise';
   const watching=guide?(1-smooth(d,42,92))*(1-smooth(abs(facing),1.82,2.51)):this.arrived&&this.focus?.name!=='pin'?1:0;
   this.look=toward(this.look,watching,2.3,dt);
   this.offset=toward(this.offset,watching*facing,2.3,dt);
   const wide=smooth(aspect,.46,1.39),lift=smooth(p.y,parking,8);
   const high=smooth(this.clearance,14,76);
   const side=(.53+.64*this.look)*(.5+.5*wide);
   const bearing=this.heading+side+this.offset;
   const back=13.62+4.8*(1-wide)+2.4*high;
   const eye=inside?V(.38,2.17,-.792).applyQuaternion(craft.model.quaternion).add(p):
     V(p.x+sin(bearing)*back,p.y+4.52+2.05*lift+6.8*high,p.z+cos(bearing)*back);
   const trim=(.185+.252*this.look)*(.52+.48*wide);
   const down=inside?-.102-.094*lift-.24*high:-.143-.107*lift-.32*high;
   const tilt=atan2(target.y-eye.y,hypot(target.x-eye.x,target.z-eye.z));
   // Once a named visit settles, the passenger gets a close look through
   // the windshield. Keep the wide view while flying and in a headset.
   const settled=this.arrived&&this.focus?.name!=='pin'&&abs(facing)<.19;
   const little=['grove','canyon','runner'].includes(this.focus?.name);
   const lens=little?23:this.focus?.big||this.focus?.name==='valley'?46:33;
   this.lens=toward(this.lens,settled&&inside&&!xr?lens:68,1.78,dt);
   const pitchView=mix(down,inside?tilt:.76*tilt+.24*down,this.look);
   this.tilt=toward(this.tilt,pitchView,3.82,dt);
   // Look out of the side window on guided passes, then look ahead
   // again for manual steering. In XR the visitor always turns to look.
   const outWindow=guide?.9*clamp(this.offset,-1.48,1.48):0;
   this.glance=destination(this.glance,toward(this.glance,outWindow,4.2,dt),dt*.93);
   return {position:eye,eyeLevel:eye.y,yaw:inside?this.heading+this.glance:bearing-trim,
     xrYaw:this.heading,pitch:this.tilt,drive:0,rotor:this.power};
 }
}
export function range(scene,{time,bodies,wing,speak,roar,light,voices,groundShadow,load,underfoot}){
 const base=group(scene),craft=helicopter(base);
 roadWorks(base);
 const residents=meadowResidents(base,bodies,wing,speak,roar);
 const island=neighbours(base,load);
 let age=0,driver,lookout;
 function set(mode,auto){
   if(mode==='flight')light.expand();
   else island(null);
   base.visible=!!mode;
   driver=mode?new Pilot(mode,auto):null;
   if(!driver)return;
   craft.model.position.set(pad[0],parking,pad[1]);craft.model.rotation.set(0,homeYaw,0);
   craft.animate(0,0,0,parking,false);lookout=null;
   return driver;
 }
 function update(dt,{renderer,aspect,xr,car,controls}){
   time.value=age+=dt;voices.length=0;
   car.visible=true;groundShadow.visible=true;
   const flight=driver.mode==='flight';
   const opts=controls??{};
   if(flight){
     car.position.set(14,.026,9.4);car.rotation.set(0,PI/2,0);
   }
   const shot=flight?driver.fly(dt,opts,xr,craft,aspect):driver.drive(dt,opts,car);
   groundShadow.position.copy(car.position);groundShadow.rotation.copy(car.rotation);
   const eye=shot.position;
   light(eye,xr,renderer);residents(age,voices,eye);
   underfoot?.(!renderer.shadowMap.enabled,eye);
   if(flight)island(eye,age,voices);
   // Give the field guide the nearest family in the direction of view.
   const last=lookout;let score=-Infinity;
   for(const a of lookouts){
     const dx=a.where.x-eye.x,dz=a.where.z-eye.z,d=max(1,hypot(dx,dz));
     const forward=cos(compass(dx,dz)-(shot.yaw+(opts.pan||0)));
     const priority=.86*forward-.038*d+(last===a?.15:0);
     if(priority>score){score=priority;lookout=a}
   }
   if(driver.arrived&&driver.focus&&driver.focus.name!=='pin')lookout=driver.focus;
   const outside=flight&&outer(eye.x,eye.z)>0;
   const coast=outside?shore(eye.x,eye.z):Infinity;
   if(outside){
     const {site,d}=islandView(eye.x,eye.z);
     const zone=nearHabitat(eye.x,eye.z);
     lookout=d<132?site:coast<0?{id:zone.id,title:'Open sea'}:zone;
   }
   const narrow=smooth(1.45-aspect,0,.9);
   const fov=flight?(driver.inside?driver.lens+12*narrow:56+18*narrow):min(89,shot.lens+26*narrow);
   const water=outside?{surf:(1-smooth(coast,0,52))*(1-smooth(eye.y,6,83))}:
     {channel:banks(eye.x).reduce((a,b)=>abs(b-eye.z)<abs(a-eye.z)?b:a)};
   return {...shot,fov,water,id:lookout.id,title:lookout.title,hint:'',voices,fin:0,vehicle:driver};
 }
 return {set,update,dispose:island.dispose};
}
