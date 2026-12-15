import {course,passage,footwork} from './footwork.js?v=roar1';
import {pace} from './trails.js?v=lagoon1';
import {smooth} from '../cretaceous/field.js';

// Start behind the nest, catch the visitor's eye, then take a few steps
// along the path to the sea. A visitor who stays can see the look back again.
export function invitation(mom){
 const h=mom.skin.scale.y,feet=footwork(mom.skin);
 const path=fn=>passage(course(fn,h),.42*h);
 const meet=path(u=>({x:.48+1.76*(1-u),z:-1.46-1.74*(1-u),yaw:-.92+.36*u}));
 const lead=path(u=>({x:.48-2.34*u,z:-1.46+.42*u-.32*u*u,yaw:-.56-.98*smooth(u,0,.87)}));
 const wait=path(u=>({x:-1.86,z:-1.36,yaw:-1.54+.68*u}));
 const turn=path(u=>({x:-1.86,z:-1.36,yaw:-.86-.68*u}));
 return (t,age)=>{
   const at=age<5.1?meet(mom.root,pace((age-.59)/2.93)):
     age<9?lead(mom.root,pace((age-5.1)/3.36)):
     (age-9)%18<10?wait(mom.root,pace((age-9)%18/2.52)):
     turn(mom.root,pace(((age-9)%18-10)/2.52));
   const glance=smooth(age,1.05,3.2)-smooth(age,5.6,7.5);
   mom.pose(t,.46*glance+.15*Math.sin(.72*t),.14+.12*Math.sin(.89*t),.11*glance,at.phase,at.motion);
   feet(mom.root,at);
 };
}
