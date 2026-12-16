// A metric trail for the land-bound mounts. Distances follow the
// hillside, so climbing a slope does not speed up the leg cycle.
import * as T from 'three';
import {stride} from './gait.js?v=silhouette28';

const {atan2,PI,hypot,min,max,sin,cos,abs,sqrt,ceil,floor}=Math;
const {lerp,smoothstep:s,clamp}=T.MathUtils;
const wrap=a=>atan2(sin(a),cos(a));
const v=(x=0,z=0)=>new T.Vector3(x,0,z);
function routeFor(region,origin){
 const path=new T.CatmullRomCurve3(region.ridePoints.map(([x,z])=>v(x,z)));
 path.arcLengthDivisions=max(640,28*path.points.length);
 const length=path.getLength(),steps=ceil(length/.208),gap=length/steps;
 const land=(x,z)=>region.floor(x,z)??region.height(x,z)+.012;
 const start=v(origin.x,origin.z).sub(path.points[0]),end=v(origin.x,origin.z).sub(path.points.at(-1));
 const points=[];
 for(let i=0;i<=steps;i++){
   const p=path.getPointAt(i/steps).addScaledVector(start,1-s(i*gap,0,9.46))
     .addScaledVector(end,1-s((steps-i)*gap,0,9.46));
   p.y=land(p.x,p.z);
   points.push(p);
 }
 const at=i=>points[clamp(i,0,steps)];
 const angle=(j,q)=>{
   const a=at(j-q),b=at(j+q);
   return atan2(b.x-a.x,b.z-a.z);
 };
 const headings=points.map((p,j)=>angle(j,5));
 // Unwrap once. An animal can complete an entire circuit of a lake
 // without interpolating from one side of the compass to the other.
 for(let j=1;j<=steps;j++)headings[j]=headings[j-1]+wrap(headings[j]-headings[j-1]);
 return {land,points,headings,at,gap,steps};
}
export function trailRide(f,clock,region){
 const {points,land,headings,steps,gap,at}=routeFor(region,f.pivot.position);
 const {height:H}=f.pony,limit=min(4.27,1.721*H);
 const heading=f.yaw,initial=f.cycle||0;
 const start=wrap(headings[0]-heading),finish=wrap(heading-headings[steps]);
 const inTime=.36+1.46*abs(start),outTime=.36+1.46*abs(finish);
 const q=i=>headings[clamp(i,0,steps)];
 const meter=[0],speed=[0],time=[0],beats=[initial+abs(start)*.64/stride(0)],acceleration=1.48;
 for(let j=1;j<=steps;j++){
   const delta=points[j].distanceTo(points[j-1]);
   meter[j]=meter[j-1]+delta;
   const curvature=max(.012,abs(q(j+1)-q(j-1))/(2*gap),.78*abs(q(j+5)-q(j-5))/(10*gap));
   const slope=abs(at(j+4).y-at(j-4).y)/(8*gap);
   const corner=.637/curvature,grade=limit*(1-.336*s(slope,.061,.462));
   speed[j]=min(grade,corner,sqrt(speed[j-1]**2+2*acceleration*delta));
 }
 speed[steps]=0;
 for(let j=steps-1;j>0;j--){
   speed[j]=min(speed[j],sqrt(speed[j+1]**2+2*acceleration*(meter[j+1]-meter[j])));
 }
 const runAt=n=>s(n,.39,2.61);
 for(let j=1;j<=steps;j++){
   const mean=(speed[j]+speed[j-1])*.5;
   const turn=abs(headings[j]-headings[j-1]),delta=meter[j]-meter[j-1];
   time[j]=time[j-1]+delta/mean;
   // Shorten the alternating steps as a walk becomes a canter.
   // The legs exchange their order here and need another beat before
   // a fully extended fetlock reaches the end of its stance.
   const run=runAt(mean),cadence=1+.315*sqrt(1-run);
   beats[j]=beats[j-1]+cadence*hypot(delta,H*.41*turn)/(H*stride(run));
 }
 const length=meter[steps],elapsed=time[steps],duration=inTime+elapsed+outTime;
 let index=0,u=0,linear=0,headingAt=f.yaw;
 const value=arr=>lerp(arr[index],arr[index+1],u);
 // Move toward a profile on selected open overlooks. Pin each cue
 // to a sight in the landscape, independent of the starting pose.
 const views=Object.entries(region.rideViews||{}).map(([id,[degrees,lead,reach,lift=0]])=>{
   const site=region.sites.find(m=>m.id===id);
   const [x,z]=site.entry;
   let distance=Infinity,center=0;
   for(const [i,p]of points.entries()){
     const r=(p.x-x)**2+(p.z-z)**2;
     if(r<distance){distance=r;center=meter[i]}
   }
   const station=clamp(center-lead,0,length);
   const j=meter.findIndex(m=>m>=station);
   return {site,at:inTime+time[j],center:station,turn:degrees*PI/180,reach,lift};
 });
 const behind=new T.Vector3(),sight=new T.Vector3();
 function ride(age){
   const t=clamp(age-inTime,0,elapsed);
   while(index<steps-1&&time[index+1]<t)index++;
   while(index>0&&time[index]>t)index--;
   const period=time[index+1]-time[index],dt=t-time[index];
   linear=lerp(speed[index],speed[index+1],dt/period);
   u=clamp(.5*dt*(speed[index]+linear)/(meter[index+1]-meter[index]),0,1);
   ride.distance=value(meter);
   const into=s(age,0,inTime),out=s(age-inTime-elapsed,0,outTime);
   const mount=age<inTime,away=age>inTime+elapsed;
   const p=f.pivot.position;
   p.lerpVectors(points[index],points[index+1],u);p.y=land(p.x,p.z);
   headingAt=value(headings);
   f.yaw=headingAt-start*(1-into)+finish*out;
   // Fit the load-bearing plane under the fore and hind hooves.
   // At a crest a tangent through the centre would leave all four up.
   const S=sin(f.yaw),C=cos(f.yaw),span=(f.id==='solstice'?.313:f.id==='sprinkles'?.163:.216)*H;
   const dx=.097*H;
   const foreL=land(p.x+span*S+dx*C,p.z+span*C-dx*S),foreR=land(p.x+span*S-dx*C,p.z+span*C+dx*S);
   const hindL=land(p.x-span*S+dx*C,p.z-span*C-dx*S),hindR=land(p.x-span*S-dx*C,p.z-span*C+dx*S);
   const slope=atan2(foreL+foreR-hindL-hindR,4*span),bank=atan2((foreL-foreR+hindL-hindR)*cos(slope),4*dx);
   const earth=p.y;
   p.y=.25*(foreL+foreR+hindL+hindR);
   f.pivot.rotation.set(-slope,f.yaw,bank,'YXZ');
   if(f.shade){
     f.shade.position.copy(p);f.shade.position.y=earth+.011;
     f.shade.rotation.copy(f.pivot.rotation);f.shade.rotateX(-PI/2);
     f.shade.visible=true;f.shade.material.opacity=.62;
   }
   const pivot=mount?start:away?finish:0;
   const pace=age<inTime?into:out;
   const effort=abs(pivot)*H*.64*6*sqrt(pace*(1-pace))/(mount?inTime:outTime);
   const cycle=value(beats)+.64/stride(0)*(abs(finish)*out-abs(start)*(1-into));
   const corner=clamp(.69*(q(index+7)-q(index-4))+.19*sin(PI*pace)*pivot,-.35,.35);
   const walk=min(1,(linear+effort)/.39);
   f.pony.update(clock+age,{cycle,walk,run:runAt(linear),turn:corner,tuck:0,
     terrain:region.floor,track:f.pivot,trail:true});
   return age>=duration;
 }
 ride.follow=(camera,angle,pitch,radius,aim)=>{
   // Follow the same path as the animal with a longer wheelbase.
   // The camera trails bends rather than swinging through the inside.
   const place=index+u,d=max(0,place-radius/gap),j=floor(d);
   behind.lerpVectors(at(j),at(j+1),d-j);
   const a=max(0,radius-place*gap);
   behind.x-=a*sin(q(0));behind.z-=a*cos(q(0));
   const delta=wrap(angle-f.yaw-.08),dir=atan2(aim.x-behind.x,aim.z-behind.z);
   const len=hypot(aim.x-behind.x,aim.z-behind.z);
   const freedom=region.ridePan?.(aim.x,aim.z)??1;
   let pan=dir+delta*freedom;
   pitch=lerp(.13,pitch,freedom);
   for(const view of views){
     const power=1-s(abs(ride.distance-view.center),.81,view.reach);
     pan+=power*view.turn;aim.y+=power*view.lift;
   }
   const x=aim.x-sin(pan)*len,z=aim.z-cos(pan)*len;
   const terrain=region.floor(x,z)??region.height(x,z);
   // Keep the silhouette out of the bottom controls, even on a climb.
   let y=max(aim.y+.811+len*pitch,terrain+1.72);
   for(let k=1;k<=4;k++){
     const d=.187*k;
     const h=region.floor(lerp(aim.x,x,d),lerp(aim.z,z,d));
     if(h!==null)y=max(y,aim.y+(h+.527-aim.y)/d);
   }
   camera.position.set(x,y,z);
   // Aim a little ahead, damping the animated body's change of heading.
   sight.set(sin(pan),0,cos(pan)).multiplyScalar(.572);
   aim.add(sight).sub(sight.set(.57*sin(angle),0,.57*cos(angle)));
 };
 ride.distance=0;ride.duration=duration;ride.lengthMeters=length;
 ride.stops=views.slice().sort((a,b)=>a.at-b.at);
 ride.start=inTime;
 // The grazing partner stays clear of the outgoing and returning lanes.
 // Include any mid-ride pass through the home clearing as well.
 const [x,z]=region.ridePoints[0];
 ride.lanes=points.filter((p,i)=>i%2===0&&hypot(x-p.x,z-p.z)<9.25);
 return ride;
}
