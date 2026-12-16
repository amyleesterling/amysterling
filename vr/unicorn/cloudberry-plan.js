import {meadowHeight} from './trails.js?v=photo24';
import {buildPlan,s,radial,lerp} from './upland-plan.js?v=swan13';
const {sin,cos,hypot,abs,max}=Math;
const sites=[
 {id:'lawn',title:'Raspberry’s Lawn',entry:[0,1],aim:[0,-5]},
 {id:'berries',title:'Berry Bower',entry:[-41,-24],aim:[-49,-28],pitch:.134},
 {id:'village',title:'Jam Jar Village',entry:[-49,20],aim:[-54.51,23.37],pitch:-.065,lens:.948,portraitLens:.791,playZoom:[1.516,1.13]},
 {id:'swans',title:'Swan Lake',entry:[2,42],aim:[2,49.1],pitch:.179,portraitLens:.563},
 {id:'sheep',title:'Cotton Hills',entry:[46,22],aim:[53,25],pitch:.076,portraitLens:.551},
 {id:'paint',title:'Painter’s Peak',entry:[45,-28],aim:[47.2,-34.1],pitch:-.055},
 {id:'fair',title:'Balloon Fair',entry:[-3,-54],aim:[-3,-66],pitch:-.346}
];
export const pond=(x,z)=>hypot((x-2)/19.6,(z-58)/13.8);
const coast=(x,z)=>radial(x,z,96,98,1.17);
export const easel=[46.84,-33.15];
export const baskets=[[-3.83,-69.6,1.109,.06],[-12.98,-69.24,.773,2.17],[6.81,-70.41,.792,4.47],
  [-14.89,-84.51,.717,1.1],[4.72,-80.83,.661,-.93]];
// Fruit, world centre, radius, direction of the front door.
export const houses=[
 ['strawberry',-63.7,25.09,4.1,1.901],
 ['blueberry',-59.74,11.36,3.31,.76],
 ['apricot',-50.12,34.26,3.74,2.82],
 ['blackberry',-70.3,9.33,2.85,1.21],
 ['pear',-67.16,38.88,3.18,2.38],
 ['cherry',-39.16,41.38,2.88,3.28]
];
export const bushes=[[-45,-31],[-48.5,-30.6],[-52.3,-28],[-51.6,-25.13],[-49,-21.56],
 [-44.26,-35.7],[-48.8,-35.1],[-54.34,-33.26],[-56,-29.18],[-54.21,-22.43],[-51,-18.9]];
export const basket=[-45.73,-26.31],bakery=[-54.51,23.37];
export const fence=[[-72,30],[-68,31],[-64,32],[-60,33],[-57,36],[-53,40],[-47,43]];
const keep=[
 [-48,-26,13.6,2.11],[-56.5,24,18.4,1.87],[-68,36,10,1.87],[-69,10,9,1.87],[-41,39,8,1.87],
 [54,25,14,3.21],[48,-35,9.1,9.92],[-3,-63,16.5,4.32],[-16,-63,8,4.32],[12,-66,8,4.32]
];
export function height(x,z){
 const r=hypot(x,z+5);
 if(r<10.7)return meadowHeight(x,z)-.009;
 let y=1.68+1.14*cos(.092*z+.032*x)+.78*sin(.099*x-.077*z)+.57*cos(x*.23+sin(z*.107))
   +.34*sin(.27*z+.1*x)+1.44*s(r,46,84);
 y+=5.47*(1-s(hypot(x-43,z+31),10,42));
 for(const [a,b,w,h] of keep){
   const d=hypot(x-a,z-b);
   y=lerp(y,h,1-s(d,w,w+(h>8?20:12)));
 }
 y=lerp(meadowHeight(x,z)-.009,y,s(r,10.7,23.8));
 const q=pond(x,z);
 y=lerp(y,.13+.073*sin(.81*x+.32*z),1-s(q,1.06,1.71));
 y-=1.72*(1-s(q,.79,1.047));
 y-=s(coast(x,z),.964,1.085)*(max(4,y+2.4)+.19*sin(3*z+.7*x));
 return y;
}
const lines=[
 [[-6,-7],[-16,-6],[-31,-1],[-43,8],[-49,20],[-52.1,21.2]],
 [[-6,-3],[-12,6],[-14,17],[-6,31],[2,42]],
 [[3,0],[11,6],[23,11],[33,18],[46,22]],
 [[4,-9],[13,-15],[21,-20],[32,-19],[42,-23],[45,-28]],
 [[1,-10],[.4,-21],[-4,-31],[-9,-43],[-3,-54]],
 [[-41,-24],[-42,-18],[-51,-13],[-61,-9],[-63,0],[-53,9],[-51,15],[-49,20]],
 [[-3,-54],[-3,-63],[-10,-66],[-16,-67],[-27,-64],[-39,-55],[-47,-41],[-61,-32],[-61,-9]],
 [[-3,-54],[9,-57],[25,-57],[39,-47],[41,-37],[45,-28]],
 [[45,-28],[56,-30],[68,-21],[79,-4],[73,10],[69,20],[58,19],[46,22]],
 [[46,22],[45,38],[34,49],[25,67],[8,76],[-10,72],[-23,59],[-22,43],[-32,33],[-39,25]],
 [[12,41],[24,48],[34,49]],[[28,35],[25,41],[24,48]],
 [[-42,20],[-49,20],[-47,27],[-40,32],[-33,34],[-28,43],[-22,43]]
];
// The fast route stays inside each attraction. All six map entries lie
// on the route so that a rider can spot things to try on the way back.
const track=[[0,-5],[-15,-13],[-28,-18],[-41,-24],[-36,-36],[-20,-47],[-3,-54],
 [15,-48],[31,-42],[45,-28],[46,-10],[42,4],[46,22],[29,34],[16,39],[2,42],
 [-19,37],[-35,29],[-49,20],[-46,10],[-35,3],[-20,-3],[-9,-5],[0,-5]];
const blocked=[
 ...fence.slice(1).flatMap(([x,z],i)=>Array.from({length:10},(_,j)=>{
   const [a,b]=fence[i];return [lerp(a,x,j/9),lerp(b,z,j/9),.135];
 })),...houses.map(([,x,z,w])=>[x,z,w]),...bushes.map(([x,z])=>[x,z,1.19]),
 [...easel,1.14],[...basket,1],[...bakery,1.44]
];
const walkable=(x,z)=>coast(x,z)<.97&&pond(x,z)>1.045;
export const prairie=buildPlan({
 height,walkable,sites,track,blocked,lines,reserves:[
  ...keep.map(([x,z,r])=>[x,z,r+1]),[2,50,16],[-3,-68,30],[0,-22,6],
  [7,-16,7],[-10,-3,6]
 ],seed:74163,treesAt({add,okay,random:r}){
   for(const [x,z,h,type,tone] of [[-9,-13,6.82,0,1],[-15.33,5,6.13,0,1],[12.6,1.26,5.4,0,2],
     [-18.2,-21,5.92,1,0],[15.9,-19.84,8.17,0,0],[13.7,-22.3,5.97,1,0]])add(x,z,h,type,tone);
   for(let i=0;i<1367;i++){
     const x=r(-98,98),z=r(-102,92);
     if(!okay(x,z)||x>31&&x<63&&z< -42)continue;
     const kind=sin(x*.14+.43*sin(.18*z))+cos(z*.135)+r(-.8,.8);
     if(kind<-.37&&coast(x,z)<.8)continue;
     add(x,z,r(3.4,7.87),kind>1||r()>.78?0:1,Math.floor(r(0,3)));
   }
 },shade:(k,t)=>k?'#386740':['#ff969a','#ffe3e1','#f89ed9'][t],
 bounds:[-106,-111,106,101],colors:['#304368','#45bfd1','#f0dea6']
});
// Leave a strip of short clover between a small guest and the loom.
prairie.clipFlowers=(x,z)=>{
 const along=((x-46)*7+(z-22)*3)/7.616;
 const across=((z-22)*7-(x-46)*3)/7.616;
 return along>.35&&along<11.12&&abs(across)<3.76?.217:1;
};
prairie.rideViews={fair:[61,4,22,1.14],paint:[74,5,22],sheep:[53,3,23],
     swans:[65,2,21],village:[49,3,18,.42]};
prairie.ridePoints=prairie.ring;
prairie.bases=[...houses.map(([,x,z,w])=>[x,z,w,w*1.61]),...bushes.map(([x,z])=>[x,z,1.24,1.6]),
  [...easel,1.31,2.51],[...basket,1,1.12],[...bakery,1.47,1.51]];
