import {creek,bridgeZ} from './road.js?v=coast2';
// Positive depth goes under the water. The Jeep, the terrain, the
// skinned feet, the edge of the reeds and the waves share these metres.
import {roadZ,inletZ} from './route.js?v=tidal1';
import {smooth} from '../cretaceous/field.js';
const {abs,min,max,sin,cos,hypot}=Math;
export const line=-.085;
const ponds=[[15,roadZ(15),10.96],[7,roadZ(7),11.4],[14,roadZ(14),10.6],[5,roadZ(5),9.6]];
const left=sin(.64),ahead=cos(.64);
// A narrow, irregular sand spit between two water levels. The far river
// used to draw straight across the sheltered lagoon in the overhead shot.
const promontory=f=>13.24+.48*sin(.74*f)+.21*cos(1.53*f)+.094*sin(2.43*f);
export const shore=(u,id)=>4.18-.024*u*u+.33*sin(.8*u+.31*id)+.14*sin(1.87*u);
export function rim(x,z,id){
 const [,,distance]=ponds[id===15?0:id===7?1:id===14?2:3];
 const f=roadZ(id)-z;
 const a=x*ahead-f*left,b=distance-left*x-ahead*f;
 // A real lagoon below the road connects to the stone crossing.
 // A shallow sandbar supports the young pterosaur.
 if(id===15){
   const pool=min(x-1.37+.14*cos(z*1.49)+1.18*smooth(f,3.3,5.78),promontory(f)-x,.4+f+.19*cos(x),
     17.18-f+.67*cos(x*1.54),9.45-hypot(a-1.93,(b-1)*.85)+.25*sin(a*2));
   return max(pool,min(x-.026,creek(x,z)));
 }
 if(id===5)return min(1.86-abs(b-2.81+.21*sin(.88*a))+.16*sin(1.84*a),x-1.57,14.7-x);
 const side=1.3+.17*sin(1.77*z)+.14*sin(.73*z);
 return min(id===7?16.87-f+.51*sin(x*.72):32,shore(a,id)-b,10.6-hypot(a,.95*b)+.43*sin(a*.55+b),x-side,14.68-x);
}
export function depth(x,z,id){
 const m=rim(x,z,id);
 if(m<=0)return .14*m;

 if(id===5)return min(.119,.19*m);
 const f=roadZ(id)-z;
 const a=x*ahead-f*left,b=ponds[id===15?0:id===7?1:id===14?2:3][2]-left*x-ahead*f;
 if(id===15){
   const bar=1-smooth(hypot(a+2.18,b-2.64),.68,1.88);
   return (.339-.257*bar)*smooth(m,-.12,x<1.8?.46:.83);
 }
 // A sandy shelf just below the surface gives way to a deep channel.
 const deep=(id===7?1.83:.59)*smooth(m,1.82,4.05)*smooth(3.53-b,0,3.44);
 return min(.185,.142*m)+deep*(1+.056*sin(a*.55));
}
export function sea(x,z){
 const d=z-inletZ;
 const wind=cos(d*.81)+.46*sin(1.71*d+.16*x)+.17*cos(d*3.37);
 return min(x-3.42-.55*wind,10.55+.282*x-abs(d+.59*sin(x*.53))+.33*wind);
}
// The channel deepens away from its narrow, sloping surf zone.
export const oceanDepth=m=>.49*min(12,m)+1.81*smooth(m,.55,3.71);
export function shoreBed(x,z,h){
 if(x<.33)return h;
 const f=roadZ(15)-z;
 if(f>-1.2&&f<19.3&&x>12&&x<16.2){
   const along=smooth(f,-1.2,.53)*(1-smooth(f,16.73,19.3));
   const ridge=smooth(x-promontory(f),-.11,.89)*(1-smooth(x,14.45,16.2));
   h+=along*ridge*(.29+.115*sin(1.67*f+.23*x)+.041*sin(3.1*f+.6*x));
 }
 for(const [id,start] of ponds){
   if(x>15.6||z>start+3||z<start-21)continue;
   const m=rim(x,z,id);
   if(m<-.9)continue;
   const y=line-depth(x,z,id)+.007*cos(2.45*x+4*z);
   h+=(y-h)*smooth(m,-.90,-.18);
 }
 // A low, wooded spit of dry land separates the freshwater pool
 // from the beginning of the tidal channel.
 if(x>1&&z<roadZ(7)-15&&z>inletZ){
   const ridge=z-roadZ(7)+18.61-.41*cos(x*.9);
   h+=smooth(x,1.9,3.6)*(1-smooth(x,13.65,16.7))*
     (1-smooth(Math.abs(ridge),.14,2.36))*(.74+.41*cos(x*.81)+.14*sin(2.66*x));
 }
 if(abs(z-inletZ)<34){
   const m=sea(x,z);
   if(m>-.95)h+=(line-oceanDepth(m)-h)*smooth(m,-.95,.03);
 }
 return h;
}
export function waterClear(x,z,border=0){
 if(abs(z-bridgeZ)<6+border&&creek(x,z)>-.7-border)return true;
 if(x<.46-border)return false;
 if(abs(z-inletZ)<36+border&&sea(x,z)>-border-.7)return true;
 return x<16+border&&ponds.some(([id,start])=>z<start+3+border&&z>start-21-border&&rim(x,z,id)>-border-.6);
}
