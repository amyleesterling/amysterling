// Routes are in world metres. Stops use the same entry points and
// activities as walking, the local maps and the headset sign.
import {ways,views} from './scenic-ways.js?v=canter14';
import {trailRide} from './gallop.js?v=silhouette28';

const {sin,cos,PI,hypot,min,max}=Math;
export function routesFor(region,key){
 if(ways[key]){
   region.ridePoints=ways[key];
   region.rideViews=views[key];
 }
 if(region.ridePoints){
   region.ride=(f,clock)=>trailRide(f,clock,key==='shore'&&f.id==='nereid'?
     {...region,ridePoints:ways.inlet,rideViews:views.inlet}:region);
 }
}

// Find the best view of each reef as the route passes it.
// A viewpoint sits a little before the closest point so it stays in
// front of the camera while the visitor decides where to land.
function overlooks(ride,sites){
 const stops=sites.slice(1).map(site=>({site,d:Infinity}));
 for(let t=5;t<ride.duration-5;t+=.25){
   const p=ride.pointAt(t);
   for(const v of stops){
     const [x,z]=v.site.entry,d=(x-p.x)**2+(z-p.z)**2;
     if(d<v.d){v.d=d;v.at=max(3,t-1.96)}
   }
 }
 return stops.sort((a,b)=>a.at-b.at);
}

function clearance(lanes,x,z){
 let gap=Infinity;
 for(const p of lanes)gap=min(gap,(x-p.x)**2+(z-p.z)**2);
 return Math.sqrt(gap);
}

// During a nuzzle either partner can be between its usual grazing patch
// and the path. Search outwards from the companion's real position and
// reject destinations which would lead it through the waiting rider.
export function stepAside(ride,rider,mate,region){
 const {x,z}=mate.pivot.position,p=rider.pivot.position;
 const initial=hypot(x-p.x,z-p.z);
 const check=(a,b)=>clearance(ride.lanes,a,b);
 if(check(x,z)>=2.49)return [x,z];
 const [cx,cz]=region.ridePoints[0];
 let best=-Infinity,chosen=[x,z];
 for(let j=1;j<=12;j++){
   const r=.37*j;
   for(let i=0;i<28;i++){
     const bearing=2*PI*i/28,dx=sin(bearing),dz=cos(bearing);
     const a=x+r*dx,b=z+r*dz;
     if(hypot(a-cx,b-cz)>4.91||!region.clear(a,b,.6)||Math.abs(region.floor(a,b)??1)>.045)continue;
     const u=min(r,max(0,(p.x-x)*dx+(p.z-z)*dz));
     if(hypot(x+u*dx-p.x,z+u*dz-p.z)<min(1.93,initial-.01))continue;
     const d=check(a,b);
     const turn=Math.acos(min(1,max(-1,cos(bearing-mate.yaw))));
     const score=7*min(2.62,d)-r-.52*turn;
     if(score>best){best=score;chosen=[a,b]}
   }
 }
 return chosen;
}

export function outing(region,f,mate,clock,reduced){
 const ride=region.ride(f,clock);
 if(ride.lanes&&mate&&!mate.hidden){
   ride.aside=stepAside(ride,f,mate,region);
   ride.waiting=()=>clearance(ride.lanes,mate.route.pos.x,mate.route.pos.z)<2.04
     &&hypot(mate.route.pos.x-ride.aside[0],mate.route.pos.z-ride.aside[1])>.095;
 }
 const stops=ride.stops??overlooks(ride,region.sites);
 ride.stops=stops;
 ride.held=reduced;
 ride.elapsed=reduced?stops[0].at:0;
 ride.next=()=>{
   const v=stops.find(v=>v.at>ride.elapsed+.38);
   ride.elapsed=(v||stops[0]).at;
 };
 ride.stopAt=()=>stops.reduce((a,b)=>Math.abs(a.at-ride.elapsed)<Math.abs(b.at-ride.elapsed)?a:b);
 ride.advance=dt=>{
   let time=ride.elapsed+dt;
   if(ride.waiting&&ride.elapsed<=ride.start&&time>ride.start&&ride.waiting())time=ride.start;
   ride.elapsed=min(ride.duration,time);
   return ride(ride.elapsed,f);
 };
 return ride;
}
