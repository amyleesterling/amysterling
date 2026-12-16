// Only the vehicle changes when a guest swaps seats. The scenery,
// animals, animated sounds and time of day are shared with the finale.
import * as T from 'three';
import {V,group,smooth,mix} from '../cretaceous/field.js';
import {pad,frame,circuit,roadWorks,nearestMetre} from './meadow-path.js?v=flight1';
import {meadowResidents,lookouts} from './meadow-families.js?v=flight1';
import {helicopter} from './helicopter.js?v=flight1';

const {PI,sin,cos,hypot,atan2,max,min,abs,exp}=Math;
const clamp=T.MathUtils.clamp;
const toward=(v,g,k,dt)=>mix(v,g,1-exp(-k*dt));
const delta=a=>atan2(sin(a),cos(a));
const destination=(v,g,limit)=>v+clamp(g-v,-limit,limit);
const angle=(v,g,k,dt)=>v+delta(g-v)*(1-exp(-k*dt));
const parking=.116;
const homeYaw=.904;
const active=(v)=>abs(v)>.04;
const seatOffset=.43;
const etc=V();
const compass=(x,z)=>atan2(-x,-z);
// Aim across open grass or water. A few good sightlines are off to the
// side of the nearest point on the road (the pad lies in front of the herd).
const viewpoints={runner:[5.4,9.4],amber:[-12.4,9.4],cobalt:[6.9,9.4],
 patago:[-24,-66],argentino:[-26,-66]};
// A long neck can occupy most of the lens. Centre the view a little
// beyond the shoulder on the near side so the head stays in the frame.
const portraits={patago:V(-34,8.12,-52),argentino:V(-15.66,6.65,-54),
 runner:V(10.5,.91,-8.9)};
// Clear the tall tree crowns at the north edge of the creek. Lift early so
// manual descent never needs to snap to the height of an approaching tree.
export function flightFloor(x,z){
 const grove=hypot(x+36,z+55),pines=hypot(x-30,z+16);
 return 16+max(10*(1-smooth(grove,8,35)),7*(1-smooth(pines,7,27)),
   12*smooth(-z,40,68),12*smooth(-x,45,71),10*smooth(x,19,39),10*smooth(z,-12,16));
}
// Start looking through the bubble at the grazing families. On desktop a
// slow guided orbit is available until the guest takes the controls.
const itinerary=[[-5,-9,24],[-35,0,27],[-58,-6,26],[-61,-32,27],
 [-47,-44,29],[-24,-57,34],[-3,-60,30],[16,-52,28],
 [27,-32,24],[24,-10,23],[15,4,27]];
export class Pilot{
 constructor(mode,auto=true){
   this.mode=mode;this.manual=!auto;this.inside=false;
   this.location=V(pad[0],parking,pad[1]);
   this.heading=homeYaw;this.speed=0;this.sway=0;this.climb=0;this.power=0;
   this.course=0;this.pitch=0;this.roll=0;this.look=0;this.waypoint=0;
   this.distance=0;this.elapsed=0;
   this.phase=mode==='drive'?'road':auto?'lift':'pad';
   this.focus=null;this.arrived=false;this.offset=0;this.lens=59;this.tilt=-.073;
 }
 aim(name){
   this.focus=lookouts.find(a=>a.name===name);
   if(!this.focus)return;
   this.arrived=this.manual=false;
   const p=this.focus.where;
   if(this.onPad)this.phase='lift';
   this.stop=nearestMetre(...(viewpoints[name]??[p.x,p.z]));
   this.remaining=T.MathUtils.euclideanModulo(this.stop-this.distance,circuit);
   if(this.remaining>circuit-.8)this.remaining=0;
   this.vantage=V(clamp(p.x+10,-61,33),22,clamp(p.z+21,-58,8));
 }
 get automatic(){return !this.manual}
 get onPad(){return this.phase==='pad'}
 get returning(){return this.phase==='return'||this.phase==='lower'}
 get locked(){return this.phase==='lift'||this.returning}
 toggle(){
   this.focus=null;
   if(this.onPad){this.phase='lift';this.manual=false;return}
   if(this.locked){this.manual=!this.manual;return}
   this.manual=!this.manual;
   if(!this.manual&&this.mode==='flight'){
     let best=Infinity;
     itinerary.forEach(([x,z],i)=>{
       const d=hypot(this.location.x-x,this.location.z-z);
       if(d<best){best=d;this.waypoint=i}
     });
   }
 }
 land(){
   if(this.onPad||this.returning)return;
   if(this.phase==='lift'){this.manual=true;this.phase='lower';this.progress=0;this.origin=this.location.clone();this.begin=this.heading;return}
   this.focus=null;
   this.phase='return';this.manual=true;
 }
 drive(dt,{forward=0,turn=0},car){
   if(active(forward)){this.manual=true;this.focus=null}
   const speed=this.focus?min(8.08,Math.sqrt(this.remaining*7.1)):this.manual?forward*(forward<0?3.76:7.3):4.72;
   this.speed=destination(this.speed,speed,dt*5.14);
   let ds=dt*this.speed;
   if(this.focus){
     ds=min(this.remaining,ds);this.remaining-=ds;
     if(this.remaining<.01){this.arrived=this.manual=true;this.speed=0}
   }
   this.distance=T.MathUtils.euclideanModulo(this.distance+ds,circuit);
   const {p,yaw,pitch}=frame(this.distance,this.location);
   this.heading=yaw;
   car.position.copy(p);car.rotation.set(pitch,yaw,0,'YXZ');
   const eye=p.clone().add(V(seatOffset*cos(yaw),1.93,-seatOffset*sin(yaw)));
   this.look=toward(this.look,turn,3,dt);
   const ahead=frame(this.distance+3.1,etc).yaw;
   const view=yaw+delta(ahead-yaw)*.53;
   const backward=smooth(-this.speed,0,3.1);
   const target=portraits[this.focus?.name]??this.focus?.where;
   const lock=target?1-smooth(this.remaining,2,16):0;
   const base=view-.706-this.look*.81-backward*1.65;
   const pan=target?delta(compass(target.x-eye.x,target.z-eye.z)-base):0;
   this.offset=angle(this.offset,lock*pan,3.81,dt);
   const level=target?atan2(target.y-eye.y,hypot(target.x-eye.x,target.z-eye.z)):0;
   const lens=this.focus?.id===3?24:this.focus?.name==='runner'?29:target?.y>3?71:56;
   this.lens=toward(this.lens,mix(59,lens,lock),3.52,dt);
   this.tilt=toward(this.tilt,mix(-.073+.51*pitch,level,lock),4.73,dt);
   return {position:eye,yaw:base+this.offset,lens:this.lens,
     pitch:this.tilt,drive:abs(this.speed)/7.5,eyeLevel:eye.y,xrYaw:yaw};
 }
 fly(dt,{forward=0,turn=0,up=0},xr,craft,aspect=1.6){
   const p=this.location;
   if((active(turn)||active(forward)||active(up))&&!this.returning){
     this.manual=true;this.focus=null;
     if(this.onPad)this.phase='lift';
   }
   this.power=destination(this.power,this.onPad?0:1,dt*(this.onPad?.4:.82));
   let goalV=0,goalY=0,goalSpin=0;
   const pointTo=(x,z,h)=>{
     const d=hypot(x-p.x,z-p.z);
     const difference=delta(compass(x-p.x,z-p.z)-this.heading);
     goalSpin=clamp(difference*1.39,-.81,.81);
     goalV=smooth(d,1,11)*(.5+.5*cos(difference))*6.6;
     goalY=clamp((h-p.y)*.89,-3.2,4.1);
     return d;
   };
   if(this.phase==='lift'){
     goalY=smooth(this.power,.43,.98)*min(5.5,(23-p.y)*1.42);
     if(p.y>22.6)this.phase='cruise';
   }else if(this.phase==='return'){
     const d=pointTo(...pad,23.5);
     if(d<5.5&&this.speed<4){
       this.phase='lower';this.progress=0;this.origin=p.clone();
       this.begin=this.heading;
     }
   }else if(this.phase==='lower'){
     this.progress=min(1,this.progress+dt/7.15);
     const t=this.progress;
     this.heading=this.begin+delta(homeYaw-this.begin)*smooth(t,0,.56);
     p.x=mix(this.origin.x,pad[0],smooth(t,0,.51));
     p.z=mix(this.origin.z,pad[1],smooth(t,0,.51));
     p.y=mix(this.origin.y,parking,smooth(t,.03,1));
     this.speed=this.climb=this.sway=0;
     if(t===1)this.phase='pad';
   }else if(this.phase==='cruise'){
     if(this.focus){
       const v=this.vantage;
       if(!this.arrived&&pointTo(v.x,v.z,v.y)<4.2)this.arrived=this.manual=true;
       if(this.arrived){
         const a=this.focus.where;
         goalV=0;goalSpin=clamp(delta(compass(a.x-p.x,a.z-p.z)-this.heading)*2,-.92,.92);
       }
     }else if(!this.manual){
       const to=itinerary[this.waypoint];
       if(pointTo(...to)<8.2)this.waypoint=(this.waypoint+1)%itinerary.length;
     }else{
       goalV=forward*(forward>0?11.63:5.95);goalSpin=-turn*1.14;
       goalY=up*6.75;
     }
   }
   const before=this.speed;
   this.speed=toward(this.speed,goalV,2.27,dt);
   this.sway=toward(this.sway,goalSpin,3.9,dt);
   this.climb=toward(this.climb,goalY,3.6,dt);
   this.heading+=this.sway*dt;
   const x=p.x-sin(this.heading)*dt*this.speed,z=p.z-cos(this.heading)*dt*this.speed;
   p.x=clamp(x,-64,37);p.z=clamp(z,-62,9);p.y+=this.climb*dt;
   this.border=x!==p.x||z!==p.z;
   if(this.border)this.speed*=exp(-5.9*dt);
   if(this.phase==='cruise'||this.phase==='return'){
     const floor=flightFloor(p.x,p.z);
     if(p.y<floor||p.y>47){
       if((p.y<floor&&this.climb<0)||(p.y>47&&this.climb>0))this.climb=0;
       p.y=clamp(p.y,floor,47);
     }
   }
   const pitch=-.0074*this.speed-.006*clamp((this.speed-before)/max(dt,.001),-8,12);
   this.pitch=toward(this.pitch,pitch,4,dt);
   this.roll=toward(this.roll,this.sway*(.041+.012*abs(this.speed)),3.8,dt);
   const inside=this.inside||xr;
   craft.model.position.copy(p);
   craft.model.rotation.set(this.pitch,this.heading,this.roll,'YXZ');
   craft.animate(dt,this.power,this.speed,p.y,inside);
   // Guests can pan and zoom independently of steering. Hold a level
   // horizon in the cabin and reduce the chase offset near the pad.
   const lift=smooth(p.y,parking,17);
   this.offset=toward(this.offset,this.focus&&this.arrived?1:0,1.77,dt);
   const wide=smooth(aspect,.46,1.39),side=mix(.56,.69,lift)+.34*this.offset;
   const bearing=this.heading+side*(.63+.37*wide);
   const back=mix(11.35,12.6,lift)+3.6*(1-wide);
   const eye=inside?V(.38,2.17,-.792).applyQuaternion(craft.model.quaternion).add(p):
     V(p.x+sin(bearing)*back,p.y+4.34+9.03*lift,p.z+cos(bearing)*back);
   const trim=(.161+.151*this.offset)*(.46+.54*wide);
   return {position:eye,eyeLevel:eye.y,yaw:inside?this.heading-.047*lift:bearing-trim,
     xrYaw:this.heading,pitch:inside?-.127-.327*lift-.091*this.offset:-.161-.458*lift-.171*this.offset+.054*(1-wide),
     drive:0,rotor:this.power};
 }
}
export function range(scene,{time,bodies,wing,speak,roar,light,voices,groundShadow}){
 const base=group(scene),craft=helicopter(base);
 roadWorks(base);
 const residents=meadowResidents(bodies,wing,speak,roar);
 let age=0,driver,lookout;
 function set(mode,auto){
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
     car.position.set(14,.042,9.4);car.rotation.set(0,PI/2,0);
   }
   const shot=flight?driver.fly(dt,opts,xr,craft,aspect):driver.drive(dt,opts,car);
   groundShadow.position.copy(car.position);groundShadow.rotation.y=car.rotation.y;
   const eye=shot.position;
   light(eye,xr,renderer);residents(age,voices);
   // Give the field guide the nearest family in the direction of view.
   const last=lookout;let score=-Infinity;
   for(const a of lookouts){
     const dx=a.where.x-eye.x,dz=a.where.z-eye.z,d=max(1,hypot(dx,dz));
     const forward=cos(compass(dx,dz)-(shot.yaw+(opts.pan||0)));
     const priority=.86*forward-.038*d+(last===a?.15:0);
     if(priority>score){score=priority;lookout=a}
   }
   if(driver.arrived&&driver.focus)lookout=driver.focus;
   const narrow=smooth(1.45-aspect,0,.9);
   const fov=flight?(driver.inside?68+9*narrow:56+18*narrow):min(89,shot.lens+26*narrow);
   return {...shot,fov,id:lookout.id,title:lookout.title,hint:'',voices,fin:0,vehicle:driver};
 }
 return {set,update};
}
