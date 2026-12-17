// Tidal contours, meter by meter. Negative Z faces the rainbow.
const {min,max,cos,sin,hypot,abs,PI}=Math;
const smooth=(a,b,x)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
export function coastalRandom(seed){
 return (a=0,b=1)=>a+(b-a)*(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
}
export const coastSites=[
 {id:'sands',title:'Rainbow Sands',entry:[0,2],aim:[0,-5],friend:'sprout',note:'Pet Rainbow Sprout to paint the sky.'},
 {id:'inlet',title:'Nereid’s Inlet',entry:[26,-2],aim:[26,-9],friend:'nereid',note:'Nereid left a trail of pink shells to the sea.'},
 {id:'pools',title:'Starfish Pools',entry:[-26,-4],aim:[-27,-10],pitch:.141,lens:.979,portraitLens:.71,playZoom:[1.166,1.083],playHeight:.34,note:'Tap Pepper the crab to hear her click.'},
 {id:'beacon',title:'Sunrise Beacon',entry:[-56.3,10],aim:[-65,-10],pitch:-.357,note:'Tap the beacon to guide the boats home.'},
 {id:'dolphins',title:'Dolphin Sound',entry:[-49.5,-10.03],aim:[-49.5,-17.33],pitch:.149,lens:1.172,portraitLens:.689,playZoom:[1.241,1.123],note:'Listen for whistles beyond the lighthouse. Make up a dance for the dolphins.'},
 {id:'turtles',title:'Turtle Cove',entry:[41.5,-8.45],aim:[41.5,-12.01],pitch:.354,lens:1,portraitLens:.666,playZoom:[1.123,1.052],playHeight:-.236,note:'Follow three little trails down to the sea.'},
 {id:'sails',title:'Silk Sail Bay',entry:[69.05,1.41],aim:[67.5,-3.6],pitch:.144,lens:.913,portraitLens:.692,playZoom:[1.006,1.038],playHeight:.134,note:'Build a palace in the sand. Look for the little drawbridge.'},
 {id:'oasis',title:'Hibiscus Springs',entry:[39,40],aim:[47,57],pitch:-.06,note:'Follow the hibiscus flowers to the waterfall.'},
 {id:'mill',title:'Pinwheel Hill',entry:[-27,43],aim:[-38,60],pitch:-.343,note:'Give the windmill a spin.'}
];
export const tide=-.192;
// Sickle-shaped headlands at both ends, rockpools at the receding tide.
export function surf(x){
 const a=x/20;
 return -13.62-15.32*(1-smooth(2.4,13.8,abs(x+65)))+2.89*sin(2.75*a)-1.56*cos(a+.72)+1.27*sin(4.81*a+.4)
   +5.92*smooth(40,68,abs(x))-25*smooth(66,91,abs(x));
}
export const pools=[[-28,-10,2.72,2.11],[-23.7,-8,1.65,1.22],[-31.6,-8.3,1.76,1.45],[31,-12.3,1.65,1.62],[21,-12,1.74,1.48]];
export const cascade=[47,57];
const rise=(x,z,X,Z,sx,sz=0)=>hypot((x-X)/sx,(z-Z)/(sz||sx));
export function bay(x,z){
 const d=hypot(.94*x,(z-30)*1.29)+2.15*sin(z*.19)+1.66*cos(x*.21+z*.115)+.92*sin(z*.59+x*.12);
 return min(z-surf(x),102-d);
}
export function sand(x,z){
 const d=bay(x,z);
 const calm=min(hypot(x,z+5),hypot(x-26,z+9));
 const rumple=.062*sin(x*.65+cos(z*.46))+.027*sin(z*.93+x*.37)+.014*cos(1.51*x-1.13*z);
 const terrace=smooth(1,8,d)*smooth(8,17,calm)*smooth(1,24,z+6);
 const banks=.35+.31*cos(.2*x)+.28*sin(.4*z+x*.18)+.23*sin(x*.13-z*.24);
 let y=-.008+.088*min(d-2,0)+rumple*smooth(6.2,11,calm)+terrace*banks;
 y-=1.9*smooth(1,18,-d);
 // A deep tidal channel for the calves, beyond the shallow walking shelf.
 y-=3.421*smooth(2.817,4.119,-d)*(1-smooth(5.12,8.22,abs(x+49.5)))*(1-smooth(23,32,-z));
 y+=smooth(2,13,d)*smooth(6,17,calm)*(
   6.32*(1-smooth(.15,1.06,rise(x,z,-38,60,39,34)))+
   3.98*(1-smooth(.2,1,rise(x,z,-65,-10,23)))+
   3.5*(1-smooth(.1,1,rise(x,z,82,-3,18)))+
   2.71*(1-smooth(.12,1,rise(x,z,12,77,32,18)))+
   3.82*(1-smooth(.28,1,rise(x,z,-80,28,21,23))));
 for(const [cx,cz,r,h] of pools){
   if(abs(x-cx)>2*r||abs(z-cz)>2*h)continue;
   const q=rise(x,z,cx,cz,r,h)+rumple;
   y-=.67*(1-smooth(.55,1.28,q));
 }
 for(const [a,b,h] of [[-65,-10,3.97],[-38,60,6.72]]){
   y+=(h-y)*(1-smooth(4.8,10.9,hypot(x-a,z-b)));
 }
 const oasis=rise(x,z,47,57,11,9)+rumple*.68;
 y+=(-1.41-y)*(1-smooth(.52,1.24,oasis));
 // A broad apron of packed sand around both grazing areas.
 return -.003+(y+.003)*smooth(3.87,4.54,calm);
}
export function coastFloor(x,z){
 if(bay(x,z)<-2.8)return null;
 const y=sand(x,z);
 return y<tide-.325?null:y;
}
export function greenery(x,z){
 const d=bay(x,z);
 return smooth(1.6,6.2,z*.57+sin(x*.3)*.95+sin(z*.51+x*.1)+1.8*cos(x*.094))*
     smooth(1,7,d)*smooth(-.19,.19,sand(x,z));
}

export const paths=[
 [[0,-5],[10.8,-3],[19,-5],[26,-9],[42,-2],[65,4],[72,28],[68,47],[52,42],[39,40]],
 [[0,-5],[-11,-2],[-18,-4],[-26,-4],[-41,1],[-57,8],[-62,-2]],
 [[-57,8],[-61,23],[-47,35],[-29,47],[-35,57]],
 [[-29,47],[-15,52],[5,48],[21,37],[39,40]],
 [[0,-5],[1,6],[-7,16],[-8,31],[5,48]]
];
const line=[];
for(const path of paths)for(let i=1;i<path.length;i++){
 const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
 line.push([x,z,dx,dz,1/(dx*dx+dz*dz)]);
}
export function distance(x,z){
 let d=400;
 for(const [a,b,dx,dz,k] of line){
   const u=max(0,min(1,((x-a)*dx+(z-b)*dz)*k));
   d=min(d,(x-a-u*dx)**2+(z-b-u*dz)**2);
 }
 return Math.sqrt(d);
}
export const stones=[[-65,-10,3.29],[-38,60,3.25],[47,65.4,5.13],[40.8,63,3.6],[54.3,64,3.55]];
export const palms=[];
const r=coastalRandom(3561);
function palm(x,z,h,a,bend=.27){
 const y=sand(x,z);
 palms.push([x,y-.164,z,h,a,bend]);
 stones.push([x,z,h*.041]);
}
// Leave the skyline open in the two places the unicorns graze.
for(const p of [[-5.52,-7.4,4.63,.71,.47],[6.17,-9.2,5.88,-.9,.35],
  [6.87,-10.26,4.18,.59,.28],[-7,-8,5.86,-1.76,.27],[19.3,-12.7,5.25,.9,.33],
  [33.44,-10.8,6.72,-.67,.42],[32.68,-11.08,4.66,1.58,.33],[-32.2,-11.5,4.82,1.09],
  [-21.8,-11.69,5.48,-1.25],[-31,-3.4,6.67,1.4],[57.3,-1,6.19,1.32,.32],
  [72,-3,5.28,-1.67],[37.83,50.21,5.71,-.92],[50,43.37,6.84,.16],[55,50,7.52,-.48]])palm(...p);
for(let i=0;i<540;i++){
 const x=r(-104,104),z=r(-16,113),h=r(4.1,9.46),d=bay(x,z);
 if(d<4||sand(x,z)<-.05||distance(x,z)<2.9||hypot(x-47,z-57)<10.7)continue;
 if(z<4&&x>-50&&x<65||z<26&&abs(x)<4.3)continue;
 if(coastSites.some(({entry:[a,b]})=>hypot(x-a,z-b)<6.4))continue;
 if(stones.some(([a,b,r])=>hypot(x-a,z-b)<r+5.2))continue;
 palm(x,z,h,r(0,2*PI),r(.059,.4));
}
stones.push([67.5,-3.6,1.741]);
export function coastClear(x,z,r=.36){
 if(coastFloor(x,z)===null)return false;
 return !stones.some(([a,b,rad])=>(x-a)**2+(z-b)**2<(rad+r)**2);
}
