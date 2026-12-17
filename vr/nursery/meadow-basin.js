// World space is in metres. The farewell clearing is still at (0,0).
// Everything from the route illustration to the helicopter uses these banks.
import {smooth,mix} from '../cretaceous/field.js';
import {outer,islandHeight,sea} from './island.js?v=range1';
import {plunge,tributaryMargin} from './cascade-site.js?v=roost1';
const {abs,sin,cos,min,max,hypot}=Math;
export {bounds} from './island.js?v=range1';
export const pad=[22,1.2];
export const meadowRoad=x=>9.4*smooth(x,-48,-6);
export const waterY=sea;

// The two channels pinch together at the parade crossing before winding
// out to a lake in the north and a sheltered lagoon in the east. The
// bridges occupy straight reaches between the oxbows.
const bends=[
 // x, near channel centre and half-width, far channel centre and half-width
 [-990,-235,26,-398,22],[-731,-193,19,-321,26],[-611,-111,14,-262,15],
 [-544,-139,9,-303,12],[-454,-139,9,-303,12],[-394,-124,13,-272,25],
 [-327,-171,19,-324,44],[-259,-102,11,-294,68],[-202,-98,12,-223,42],
 [-158,-56,8,-151,20],[-124,-26,3,-46,4],[60,-18,3,-73,4],
 [112,-32,13,-158,18],[166,-53,8,-202,13],[220,-53,8,-245,19],
 [285,-88,19,-285,26],[359,-43,43,-257,18],[406,-52,48,-280,12],
 [467,-108,17,-313,12],[566,-96,13,-313,12],[650,-35,16,-251,21],
 [813,-108,25,-262,31],[990,-61,17,-319,13]
];
function bend(x,j){
 let i=1;
 while(i<bends.length-1&&x>bends[i][0])i++;
 const a=bends[i-1],b=bends[i],l=bends[max(0,i-2)],r=bends[min(i+1,bends.length-1)];
 const d=b[0]-a[0],u=min(1,max(0,(x-a[0])/d)),v=1-u;
 const start=(b[j]-l[j])/(b[0]-l[0]),end=(r[j]-a[j])/(r[0]-a[0]);
 return mix(a[j],b[j],u*u*(1+2*v))+d*u*v*(v*start-u*end);
}
const clearing=x=>smooth(x,-152,-121)*(1-smooth(x,54,89));
export function river(x,back){
 const f=clearing(x);
 const creek=-6.92*(1-smooth(x,-48,-26))+(back?
   -37.19-.52*max(x,0)-5.28*smooth(x,3,18)-1.54*sin(.16*x+2):
   -18.1+1.83*(1-smooth(abs(x+36),5,14))-.72*sin(.31*x-.62)-.4*cos(.53*x));
 if(f===1)return creek;
 const k=back?.83:4.1;
 return mix(bend(x,back?3:1)+2.85*sin(.062*x+k)+1.09*cos(.158*x+k)+.39*sin(.37*x-k),creek,f);
}
export function width(x,back){
 const f=clearing(x);
 const creek=back?2.6+.53*sin(.55*x+3)+4.14*plunge(x):2.18+.33*sin(.51*x+.4);
 if(f===1)return creek;
 const k=back?.1:2.9;
 return mix(bend(x,back?4:2)+.94*sin(x*.1+k)+.43*sin(x*.49+k),creek,f);
}
// Grid columns can share these four samples, including on the map.
export function banks(x){
 const a=river(x,true),b=river(x,false),r=width(x,true),w=width(x,false);
 return [a-r,a+r,b-w,b+w];
}
export function margin(z,[a,b,c,d]){
 return min(max(a-z,z-b),max(c-z,z-d));
}
export function streamMargin(x,z){
 const [,b,c]=banks(x);
 return min(z-b,c-z);
}
// Level feeding grounds with gentle transitions into the surrounding
// hills. The scripted runners have an uninterrupted stretch of flat turf.
const clearings=[
 [-301,37,30],[-489,-48,33],[-483,-455,43],[-217,-497,31],[30,-550,47],
 [346,-419,41],[424,-199,32],[237,-165,31],
 [-386,-427,33],[-415,-515,34],[112,-481,36],[-64,-476,39],[-98,52,34],
 [151,24,35]
];
export function glade(x,z){
 const home=max(abs(x+17)-110,abs(z+26)-57);
 if(home<=0)return 0;
 let d=home;
 for(const [a,b,r] of clearings){
   if(abs(x-a)>r+66||abs(z-b)>r+66)continue;
   d=min(d,hypot(x-a,z-b)-r);
 }
 return smooth(d,0,66);
}
function basin(x,z,d){
 if(d<1.12)return -.82*(1-smooth(d,-.2,1.12));
 if(d<11)return 0;
 const flat=glade(x,z);
 if(!flat)return 0;
 const hill=6.4+3.74*sin(.021*x+.008*z)*cos(.025*z-.011*x)+2.25*sin(.041*z-.015*x)+
   1.22*cos(.059*x+.034*z)+.48*cos(.087*x-.092*z);
 const bluff=15*smooth(-z,328,500)*(.5+.5*cos(.032*x+.013*z));
 const edge=max(abs(x)-541,abs(z+263)-351);
 const rim=smooth(edge,0,252)*(58+14*cos(.043*x-.014*z)+8*sin(.061*z-.016*x));
 return flat*(max(0,hill+bluff)*smooth(d,11,119)+rim*smooth(d,11,146));
}
export function level(x,z,d=margin(z,banks(x))){
 const blend=outer(x,z);
 if(blend===1)return islandHeight(x,z);
 const y=basin(x,z,min(d,tributaryMargin(x,z)));
 return blend?mix(y,islandHeight(x,z),blend):y;
}
// Clumps follow folds in the ground and concentrate at the valley sides.
// The same planting pattern appears on the visitor map.
export function woodland(x,z){
 const edge=max(abs(x)-564,abs(z+260)-353);
 const trees=sin(.036*x+.021*z)+.74*cos(.052*z+.011*x)+.51*cos(.071*x-.047*z);
 return max(smooth(edge,0,115),smooth(trees,.98,2.08)*.88)*smooth(glade(x,z),.06,.55);
}
