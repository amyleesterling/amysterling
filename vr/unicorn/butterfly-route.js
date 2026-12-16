// Seconds, castle-local metres, clockwise bearing from true north and
// angle below the horizon. Bearings are unwrapped all the way around.
import {sites} from './estate-plan.js?v=opal5';
const {PI,sin,cos,min,max,atan}=Math;
const track=[
  [0,3.29,1.73,-41.46,-8.44,1.54],
  [1.4,3.29,1.73,-41.46,-8.44,1.54],
  [3.25,2.28,5.45,-43.65,-16,10],
  [5.8,-4,11.2,-50.1,-49,13],
  [9,-26.5,18,-63.2,-50,18],
  [12.1,-48.9,15.5,-73.2,-24,26],
  [15.2,-59,9,-90,-1,24],
  [18.8,-59.1,10.9,-108,-12,11],
  [21.7,-70,12.5,-124,-30,14],
  [25,-84,8.8,-142,-7,17],
  [28.6,-87,3.9,-159,0,12],
  [32.3,-87,4.2,-181,0,7],
  [36,-86.5,14,-208,1,18],
  [39.6,-85.8,24.5,-228,1,42],
  [43.1,-86,29,-252,15,48],
  [47,-76,24,-278,44,19],
  [51,-46,21,-304,55,18],
  [55,-20,11,-325,48,17],
  [58,-4,6.4,-339,65,2],
  [61,12,8.6,-342,101,3],
  [64.9,36,15,-324,141,11],
  [69,64,20,-293,151,19],
  [72,81,13,-275,170,21],
  [75.2,86,5.6,-258,180,16],
  [78.5,86,6.1,-240,182,11],
  [82,85,12,-214,176,16],
  [85.1,87,11.1,-192,180,19],
  [89.1,88,5.7,-170,189,19],
  [92,85,9,-153,201,10],
  [96,71,16,-124,204,20],
  [100,59,11,-102,188,22],
  [103,52,12,-88,234,20],
  [106,33,16,-86,283,14],
  [109,15,17,-101,338,19],
  [113,1.3,16.9,-129,357,20],
  [117,0,23.1,-157,361,30],
  [120,3,18,-180,360,14],
  [124,5,12.6,-207,351,17],
  [127.8,1,16.1,-227,356,26],
  [130.5,-4,18.2,-244,328,25],
  [134,-20,22,-252,261,19],
  [138,-36,30,-234,200,27],
  [142,-32,38,-193,165,30],
  [146,-13,35,-145,168,27],
  [150,3,22,-100,183,22],
  [153,9,17,-73,200,23],
  [156,15,12,-55,247,31],
  [159,11,8.2,-44,304,22],
  [162.3,4.4,3.6,-41.53,344,7],
  [164.5,3.29,1.73,-41.46,351.56,1.54]
];
export const wingspan=track.at(-1)[0];
export const calls=[
 // Cue, arrival, landmark, site to land at.
 [0,0,'start',0],[7.4,13.5,'roses',1],[20.7,26.9,'lilies',3],
 [34.5,39.5,'maze',6],[48,56.5,'clouds',9],[66,73.5,'stars',8],
 [81,86,'bells',5],[93.2,99,'cherries',2],[106.4,114,'glass',4],
 [120.4,125,'music',7],[139.2,153,'home',0]
].map(([time,arrive,name,site])=>({time,arrive,line:'wing-'+name,site,title:sites[site].title}));
export function wingStop(t){return calls.findLastIndex(stop=>stop.time<=t)}

// Shape-preserving Hermite interpolation avoids a dive through a bridge,
// an overshoot into a tree or even a small backwards step before takeoff.
const rate=track.map((row,i)=>row.map((v,k)=>{
  if(!i||i===track.length-1)return 0;
  const a=track[i-1],b=track[i+1],l=row[0]-a[0],r=b[0]-row[0];
  const m=(v-a[k])/l,n=(b[k]-v)/r;
  return m*n>0?3*(l+r)/((2*r+l)/m+(2*l+r)/n):0;
}));
export function gardenFlight(t,aspect){
  const i=max(1,track.findIndex(row=>row[0]>=min(wingspan,t)));
  const a=track[i-1],b=track[i],span=b[0]-a[0];
  const u=min(1,max(0,(t-a[0])/span)),w=u*u*(3-2*u);
  const at=k=>a[k]+(b[k]-a[k])*w+span*u*(1-u)*((1-u)*rate[i-1][k]-u*rate[i][k]);
  const narrow=min(1,max(0,(1.54-aspect)/1.09));
  const q=min(1,max(0,min(t-1.4,wingspan-t)*.228)),v=q*q*(3-2*q);
  const x=at(1),y=at(2),z=at(3)+narrow*.92*(1-v);
  const heading=Math.atan2(-1.31+.32*narrow,8.83+.92*narrow);
  const yaw=at(4)*PI/180+(heading+8.44*PI/180)*(1-v);
  const pitch=at(5)*PI/180+(atan(.24/Math.hypot(1.31-.32*narrow,8.83+.92*narrow))-1.54*PI/180)*(1-v);
  const hfov=min(80,max(53,2*atan(.96/aspect)*180/PI));
  const fov=hfov+(58+24*narrow-hfov)*v;
  return {x,y,z,yaw,pitch,fov,aspect,dx:sin(yaw)*cos(pitch),dy:-sin(pitch),dz:-cos(yaw)*cos(pitch)};
}
