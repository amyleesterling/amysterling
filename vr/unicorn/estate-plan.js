// All coordinates use metres in the castle's local frame. North is -Z.
// Ground, foot travel, teleport tests and the illustrated map share this plan.
const {sin,cos,hypot,PI,abs,max,min,floor,imul}=Math;
export const estate={x:0,z:-200,rx:162,rz:157};
export const sites=[
  {id:'fountain',title:'Wishing Fountain',x:0,z:-51,reach:17,entry:[3.29,-41.46],action:'Make a wish'},
  {id:'roses',title:'Rose Walk',x:-59,z:-95,reach:19,entry:[-59,-82],action:'Shower of roses'},
  {id:'cherries',title:'Cherry Orchard',x:59,z:-95,reach:21,entry:[59,-84],action:'Shake the blossoms'},
  {id:'lilies',title:'Water Lily Lake',x:-87,z:-165,reach:33,entry:[-85.291,-149.17],aim:[-81.4,-153.17],action:'Call the koi'},
  {id:'glass',title:'Butterfly House',x:0,z:-162,reach:22,entry:[0,-152.97],action:'Wake the butterflies'},
  {id:'bells',title:'Bluebell Wood',x:87,z:-165,reach:20,entry:[87,-154],action:'Play the bells',pin:[75,-154]},
  {id:'maze',title:'Lavender Maze',x:-86,z:-249,reach:25,entry:[-86,-226],action:'Show a way through'},
  {id:'music',title:'The Music Lawn',x:0,z:-238,reach:20,entry:[0,-224],action:'Play the waltz'},
  {id:'stars',title:'Starlight Pool',x:86,z:-249,reach:31,entry:[86,-242.5],action:'Float a lantern'},
  {id:'clouds',title:'Cloud Lookout',x:0,z:-341,reach:20,entry:[0,-331.38],action:'Make a rainbow'},
  {id:'peacock',title:'Peacock Glade',x:103,z:-173,reach:8.4,entry:[103.5,-165.37],action:'Fan the feathers',pin:[128,-183]}
];
// Keep saved stop IDs intact. In walking order the little side path
// to the birds follows Bluebell Wood.
export const promenade=[0,1,2,3,4,5,10,6,7,8,9];
export function nextSite(i){return promenade[(promenade.indexOf(i)+1)%promenade.length]}
export const lakes=[[-87,-165,27.5,19.2],[86,-249,24,17.4]];
export const inEstate=(x,z,pad=0)=>((x-estate.x)/(estate.rx-pad))**2+((z-estate.z)/(estate.rz-pad))**2<1;
export function atSite(x,z){
  let best=Infinity,where=-1;
  for(let i=0;i<sites.length;i++){
    const a=sites[i],d=(x-a.x)**2+(z-a.z)**2;
    if(d<best&&d<a.reach*a.reach){where=i;best=d}
  }
  return where;
}
function ease(x,a,b){
  const u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u);
}
export function gardenHeight(x,z){
  // Keep the paths level under the rotundas, and ripple the meadows.
  if(z> -69)return 0;
  let w=ease(-z,69,90);
  for(const a of sites){
    const q=(x-a.x)**2+(z-a.z)**2,d=a.reach;
    if(q<d*d)return 0;
    if(q<(d+13)**2)w*=ease(Math.sqrt(q),d,d+13);
  }
  return w*(1.06+.73*sin(.089*x+.034*z)+.69*sin(.11*z-.027*x)+.18*cos(.19*z+.14*x));
}
export function waterline(x,z){
  let q=99;
  for(const [a,b,rx,rz] of lakes)q=min(q,((x-a)/rx)**2+((z-b)/rz)**2);
  return q;
}
export function bridgeAt(x,z){
  if(abs(x+87)<1.85&&abs(z+165)<20.14)return true;
  return abs(x-86)<2.06&&z> -247&&z< -230;
}
export function gardenSurface(x,z){
  const land=gardenHeight(x,z);
  return land-.038-1.1*(1-ease(waterline(x,z),.75,1.047));
}
const lines=[
 // Two paths skirt the fountain and meet again behind the middle arch.
 [[-8.7,-54.8],[-21,-61],[-35,-70],[-57,-75],[-59,-84],[-59,-106],[-62,-115],[-87,-134],[-87,-145],[-87,-185],[-87,-201],[-86,-229],[-86,-233]],
 [[8.7,-54.8],[21,-61],[35,-70],[57,-75],[59,-84],[59,-106],[62,-115],[87,-134],[87,-153],[87,-177],[91,-199],[86,-219],[86,-245]],
 [[0,-60],[0,-73],[0,-110],[0,-162],[0,-199],[0,-238],[0,-278],[0,-313],[0,-343]],
 [[-59,-96],[-39,-101],[-21,-108],[0,-110],[21,-108],[39,-101],[59,-96]],
 [[-86,-265],[-86,-273],[-52,-290],[-22,-304],[0,-313],[22,-304],[52,-290],[86,-273],[86,-268]],
 [[-87,-132],[-117,-135],[-124,-163],[-115,-192],[-87,-201],[-43,-194],[0,-199],[48,-210],[91,-199],[116,-183],[122,-162],[111,-146],[87,-135]],
 [[-59,-163],[-40,-157],[-20,-162],[0,-162],[29,-162],[58,-151],[87,-165],[111,-157]],
 [[-86,-229],[-55,-237],[-25,-238],[0,-238],[31,-243],[56,-248],[58,-241],[64,-228],[86,-220],[114,-228],[119,-250],[110,-266],[86,-273],[63,-265],[56,-248]],
 [[-123,-164],[-139,-193],[-127,-222],[-109,-258],[-86,-273]],
 [[121,-165],[139,-193],[135,-214],[116,-231]],
 [[-43,-194],[-47,-218],[-55,-237],[-43,-265],[-52,-290]],
 [[48,-210],[40,-224],[31,-243],[43,-265],[52,-290]],
 [[-87,-134],[-58,-134],[-41,-156],[-43,-194]],
 [[87,-134],[59,-151],[39,-166],[48,-210]],
 [[-39,-101],[-26,-126],[-41,-156]],
 [[39,-101],[26,-126],[39,-166]],
 [[-116,-190],[-108,-218],[-86,-229]],
 [[0,-278],[-21,-271],[-43,-265]],[[0,-278],[21,-271],[43,-265]],
 [[91,-164],[97,-164],[102,-166],[103,-168]]
];
function curve(points){
  const path=[points[0]];
  for(let i=1;i<points.length;i++){
    const a=points[max(0,i-2)],b=points[i-1],c=points[i],d=points[min(points.length-1,i+1)];
    const n=Math.ceil(hypot(c[0]-b[0],c[1]-b[1])/3);
    for(let j=1;j<=n;j++){
      const u=j/n;
      path.push(b.map((v,k)=>v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(-a[k]+3*v-3*c[k]+d[k])))));
    }
  }
  return path;
}
export const paths=lines.map(curve);

// Pedestrian routes through the two gaps between the three magic portals.
// They divide behind the blossom trees and join the three main avenues.
export const gardenWalks=[-1,1].flatMap(side=>[
  [[2.57,-55.02],[3.51,-57.54],[3.81,-60.85],[3.71,-63.84],[2.74,-67.2],[.31,-73.4]],
  [[3.6,-62.2],[5.47,-63.83],[8,-64.52],[14,-64.35],[18,-63.62],[21.58,-61.32]]
].map(p=>curve(p.map(([x,z])=>[side*x,z]))));
export function onGardenWalk(x,z,margin=0){
  if(z> -53||z< -76||abs(x)>24)return false;
  for(const path of gardenWalks)for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],dx=path[j][0]-a,dz=path[j][1]-b;
    const u=min(1,max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    if((x-a-u*dx)**2+(z-b-u*dz)**2<(1.018+margin)**2)return true;
  }
  return false;
}

// Metres from the dock, facing angle in radians, and three map destinations.
// Each face has its own directions. The backs point the way home.
export const wayposts=[
  [-5.53,-66.96, .4,[1,3,4],[1,0,2]],
  [ 5.53,-66.96,-.4,[2,5,4],[2,0,1]],
  [ 3.98,-105.48,-.34,[1,4,2],[2,0,1]],
  [-84.32,-126.1,.58,[3,6,1],[1,0,4]],
  [80.97,-133.55,-.41,[5,10,2],[2,0,4]],
  [-4.38,-146.44,.38,[3,4,5],[1,0,2]],
  [-4.27,-194.44,.44,[6,7,8],[5,4,3]],
  [-82.81,-196.47,.37,[6,7,9],[3,1,0]],
  [85.2,-197.32,.28,[8,7,9],[10,5,0]],
  [-4.55,-226.04,.49,[6,7,8],[3,4,5]],
  [ 4.04,-273.56,-.37,[7,9,8],[8,7,6]],
  [-4.27,-308.88,.39,[6,9,8],[7,4,0]]
];

// Spatial buckets keep the cost of foot placement independent of the
// number of trees, posts and pavilions elsewhere on the estate.
const cell=(x,z)=>floor(x/8)*128+floor(z/8);
function index(table,x,z,r,item){
  for(let i=floor((x-r)/8);i<=floor((x+r)/8);i++){
    for(let j=floor((z-r)/8);j<=floor((z+r)/8);j++){
      const key=i*128+j;
      if(!table.has(key))table.set(key,[]);
      table.get(key).push(item);
    }
  }
}
const pathsAt=new Map(),trunks=new Map();
function indexPaths(){
  pathsAt.clear();
  for(const path of paths)for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],dx=path[j][0]-x,dz=path[j][1]-z;
    index(pathsAt,x,z,9,[x,z,dx,dz,1/(dx*dx+dz*dz)]);
  }
}
indexPaths();
export function pathDistance(x,z){
  let best=64;
  const near=pathsAt.get(cell(x,z));if(!near)return 8;
  for(const [a,b,u,v,n] of near){
    const dx=x-a,dz=z-b,k=max(0,min(1,(dx*u+dz*v)*n));
    best=min(best,(dx-k*u)**2+(dz-k*v)**2);
  }
  return Math.sqrt(best);
}

export function gardenRandom(seed){
  return (lo=0,hi=1)=>lo+(hi-lo)*((seed=imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const rng=gardenRandom(16939);
export const plantings=[];
function plant(x,z,h,type,pink=1){
  const pose=[x,gardenHeight(x,z)-.11,z,h,rng(0,2*PI),type,pink];
  plantings.push(pose);
  index(trunks,x,z,4,pose);
}
function nearby(x,z,gap=0){
  const near=trunks.get(cell(x,z));if(!near)return false;
  for(const [a,,b,h] of near){
    const w=.105*h+.25+gap;if((x-a)**2+(z-b)**2<w*w)return true;
  }
  return false;
}
for(const side of [-1,1]){
  for(let j=0;j<7;j++){
    plant(59+side*(4.25+j%2),-76-6.4*j,rng(5.7,7.4),'cherry',j%3);
    plant(87+side*(6.7+rng(0,3)),-144-7*j,rng(5,8),'cypress');
    plant(-59+side*6.4,-78-6*j,rng(4.8,7.2),'cherry',2);
  }
  for(let j=0;j<8;j++)plant(side*6.4,-74-9*j,rng(5.8,8.3),j%2?'cherry':'cypress',j%3);
  for(let j=0;j<6;j++)plant(side*(6.5+.34*j),-276-10*j,rng(6.7,8.2),'cherry',j%3);
}
// Retain the avenues around the main lawns. Peacock Glade is a clearing
// in Bluebell Wood, so the wood itself sets the tree line there.
const lawns=sites.filter(a=>a.id!=='peacock');
for(let j=0;j<1920;j++){
  const x=rng(-163,163),z=rng(-350,-55);
  if(!inEstate(x,z,1)||lawns.some(a=>(x-a.x)**2+(z-a.z)**2<a.reach*a.reach)||waterline(x,z)<1.38||pathDistance(x,z)<4.2||nearby(x,z,3.27))continue;
  if(sin(x*.08+cos(z*.26))+cos(z*.114)+rng(-.72,.72)<.06&&inEstate(x,z,14))continue;
  const tree=rng()>.62?'cypress':'cherry';
  plant(x,z,rng(4.1,9.55),tree,Math.floor(rng(0,3)));
}
// Lift the crowns where the rolling land rises into the edge of a canopy.
// Finish the layout first to keep all the same tree positions and colours.
for(const tree of plantings){
  const [x,,z,h,,kind]=tree;
  if(kind==='cherry'&&h<6.9){
    const d=pathDistance(x,z);
    if(d<5.1)tree[3]=max(h,d<3.7?6.9:5.96);
    if(d<3.7)tree[4]+=.491; // Open the bend at the end of Rose Walk.
  }
}

// The planting axes set the spacing and seeded order of the established
// woodland. Fit the paving to that layout once, before laying the borders.
// Reindexing the finished curves keeps the map, paving and flowers in sync.
function bend(i,enter,leave,via){
  const route=paths[i],start=route.findIndex(([x,z])=>enter(x,z));
  const end=route.findIndex(([x,z],j)=>j>start&&leave(x,z));
  const fitted=curve([route[start],...via,route[end]]);
  route.splice(start+1,end-start-1,...fitted.slice(1,-1));
}
for(const side of [-1,1]){
  // Leave the southern portals in the direction of their arches, then
  // turn between the trees. Wrap the two northern forks around the cherries.
  bend(side<0?0:1,()=>true,x=>abs(x)>=21,[[10.97*side,-58.26],[14.5*side,-60.1],[17.75*side,-60.26]]);
  bend(side<0?17:18,()=>true,x=>abs(x)>=18,[[6.5*side,-280.1],[12*side,-276.2]]);
}
// Leave room for cherry trunks on the two bends out of the orchard.
bend(1,(x,z)=>z<=-108,(x,z)=>z<=-116,[[59.15,-111.9],[60.9,-115.36],[62.39,-116.13]]);
bend(3,()=>true,x=>x>=-52,[[-56.28,-97],[-53.39,-97.97]]);
bend(3,x=>x>=49,x=>x>=59,[[54.99,-97.91],[57.47,-96.98]]);
bend(3,x=>x>=-11,x=>x>=10, [[-6.6,-113.6],[0,-112.7],[6.6,-113.6]]);

// Keep the bell rack on the inside of the east bend. Share its open
// approach with the path to the family in Peacock Glade.
bend(1,(x,z)=>z< -155,(x,z)=>z<= -177,[[88.26,-159.15],[91.65,-161.92],
  [92.97,-162.9],[93.27,-164.19],[92.92,-166.68],[89.26,-169.8],[87.31,-172.44]]);
bend(6,x=>x>=76,x=>x>=99,[[80.37,-161.84],[82.3,-161.3],[87,-161.9],[91.65,-161.92],[96.2,-162.4]]);
paths[19][0]=[91.65,-161.92];
bend(19,()=>true,x=>x>=99,[[94.4,-162.39],[97.48,-163.54]]);
paths[6][0]=[-57.86,-163];

// Follow the two exterior corners of the maze, clear of the lavender.
bend(4,()=>true,(x,z)=>z<=-273,[[-86,-269]]);
bend(7,()=>true,x=>x>=-61.5,[[-78.2,-229.23],[-71.38,-229.06],[-67.3,-229.37],
  [-65.63,-231.54],[-62.46,-235.41]]);
bend(8,(x,z)=>z<=-258,x=>x>=-94,[[-106,-263.1],[-104.9,-268.1],[-102.3,-269.7]]);

// The rotunda's central harps stand on the axis of both avenues. Meet
// between the columns and walk round the instruments on the marble disk.
bend(2,(x,z)=>z< -231,(x,z)=>z< -245,[[.48,-233.23],[2.35,-234.04],
  [3.86,-235.39],[4.42,-237.46],[4.37,-239.25],[3.52,-240.92],[2.08,-242.02],
  [.51,-242.76],[0,-243.76]]);
bend(7,x=>x>=-9,x=>x>=11,[[-6.31,-236.34],[-5.12,-236.31],[-4.08,-236.05],[-2.35,-234.04],
  [0,-233.45],[2.35,-234.04],[4.08,-236.05],[5.12,-236.31],[6.31,-236.34],[8.72,-238.33]]);
indexPaths();

export const hedgerows=[];
function hedge(x,z,w,d){hedgerows.push([x-86,z-249,w,d])}
// Entrances face north and south. Incomplete concentric rooms connect
// through alternating openings, wide enough for the teleport ring.
for(let i=0;i<4;i++){
  const r=16.8-4.1*i,gap=i%2?1:0;
  for(const side of [-1,1]){
    if(gap)hedge(0,r*side,2*r+1.1,1.18);
    else for(const k of [-1,1])hedge(k*(r+1.97)/2,r*side,r-1.97,1.18);
    if(!gap)hedge(r*side,0,1.18,2*r);
    else for(const k of [-1,1])hedge(r*side,k*(r+1.97)/2,1.18,r-1.97);
  }
}
export const pillars=[];
for(let j=0;j<16;j++){
  const a=PI*(j+.5)/8;
  pillars.push([10.15*sin(a),-162+10.15*cos(a),.46]);
}
for(let j=0;j<10;j++){
  const a=2*PI*(j+.5)/10;
  pillars.push([6.1*sin(a),-238+6.1*cos(a),.48]);
}
for(let j=0;j<7;j++)for(const k of [-1,1])pillars.push([-59+2.72*k,-83-4*j,.48]);
for(const [x,z,r] of pillars)index(trunks,x,z,2,[x,0,z,(r-.25)/.105]);
for(const k of [-1,1]){
  // Bench seats, freestanding bluebells and the feet of the observatory rail.
  for(let i=-2;i<=2;i++){
    const x=59+3.37*k,z=-95+i*.51;
    index(trunks,x,z,1,[x,0,z,3.6]);
  }
}
for(let i=0;i<7;i++){
  const a=(i-3)*.491,x=87+4.7*sin(a),z=-165+1.43-4.81*cos(a);
  index(trunks,x,z,1,[x,0,z,3]);
}
const postsAt=new Map();
for(const item of wayposts)index(postsAt,item[0],item[1],2,item);
export function byWaypost(x,z,margin=0){
  const local=postsAt.get(cell(x,z));if(!local)return false;
  for(const [cx,cz,yaw] of local){
    const u=(x-cx)*cos(yaw)-(z-cz)*sin(yaw),v=(x-cx)*sin(yaw)+(z-cz)*cos(yaw);
    if(abs(u)<1.51+margin&&abs(v)<.398+margin)return true;
  }
  return false;
}
export function walkGarden(x,z){
  if(!inEstate(x,z,1.45)||nearby(x,z)||byWaypost(x,z))return null;
  const bridge=bridgeAt(x,z);
  if(!bridge&&waterline(x,z)<1.045)return null;
  if(abs(z+249)<18&&abs(x+86)<18){
    for(const [a,b,w,d] of hedgerows)if(abs(x-a)<w*.5+.31&&abs(z-b)<d*.5+.31)return null;
  }
  if(hypot(x-103,z+173)<3.54)return null;
  if(hypot(x+86,z+249)<1.32||hypot(x,z+238)<3.21)return null;
  if(abs(z+341)<9.14&&abs(hypot(x,z+341)-8.65)<.47&&z+341<abs(x)+.24)return null;
  return bridge?.082:gardenHeight(x,z);
}

export const gateZ=-18,exitZ=-36,fountainZ=-51;
export const arches=[[-9,-55,.64],[0,-61,0],[9,-55,-.64]];
export const hedges=[[-8.7,-39.7,4.6],[8.7,-39.7,4.7],[-12.1,-48.7,4.14],[12.1,-48.7,4.35],
  [-6.8,-59.8,5.36,4.025],[6.8,-59.8,5.36,3.043],[-12.8,-56.3,4.05],[12.8,-56.3,4.3]];
export const gardenPortal=(x,z)=>arches.findIndex(([a,b])=>hypot(x-a,z-b)<1.55);

// Metres relative to the carriage stop. The palace and fountain are level.
// Farther paths follow the land or cross a pond on a raised footbridge.
// The same exclusions are used when walking, ray landing or teleporting.
export function palaceFloor(x,z,doors=0){
  const d=abs(x);
  if(!Number.isFinite(x+z)||z>13.27||z< -358)return null;
  if(z>gateZ+.62){
    if(d>5.27&&(d>11.19||z> -7.94))return null;
    if(z> -2&&z<2&&d<1.78)return null;
    if(z< -3.34&&z> -6.79&&abs(d-1.04)<.84)return null;
    if(d>3.83&&z< -16)return null;
    for(const [a,b] of [[-16.19,1],[-12.27,.88],[-9.33,.78]]){
      if((d-3.835)**2+(z-a)**2<b*b)return null;
    }
    if(d>4.65&&z> -9.12)return null;
  }else if(z>=exitZ-.61){
    if(z>gateZ-.65&&(d>2.42||doors<.87))return null;
    if(z<exitZ+.63&&d>2.43)return null;
    if(d>4.13||z>gateZ-3.02&&d>2.43)return null;
  }else{
    // The straight apron bridges the gap to the circular garden.
    if(z> -40&&d<2.89)return 0;
    if(hypot(x,(z-fountainZ)*1.02)>14.14)return walkGarden(x,z);
    if(hypot(x,z-fountainZ)<2.98)return null;
    for(const [a,b,h] of hedges)if(hypot(x-a,z-b)<h*.25)return null;
    for(const [a,b,yaw] of arches){
      const side=(x-a)*cos(yaw)-(z-b)*sin(yaw);
      const along=(x-a)*sin(yaw)+(z-b)*cos(yaw);
      if(abs(abs(side)-1.91)<.63&&abs(along)<.76)return null;
    }
  }
  return 0;
}
