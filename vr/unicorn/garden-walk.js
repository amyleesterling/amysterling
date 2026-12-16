// A guided walk in castle-local metres. One clock per leg, including the
// turn to go and the turn to greet. Pausing or scrubbing never advances it.
import {Vector3,MathUtils} from 'three';
import {gardenHeight,paths} from './estate-plan.js?v=vista25';

const {clamp,lerp,smoothstep:ease}=MathUtils;
const {hypot,cos,sin,atan2,PI,abs,max,min,sqrt}=Math;
const angle=(a,b)=>atan2(sin(b-a),cos(b-a));
const v=(...args)=>new Vector3(...args);

// Guide mark [x,z,yaw], visitor's eye [x,y,z], point of interest [x,y,z].
// The first and last poses mate with processional.js. Leave a window past
// her face for the lantern, fan, bells and other moving subjects.
const marks=[
  [[3.45,-47.12,.692],[3.29,1.73,-41.46],[1.98,1.49,-50.29]],
  [[-60.09,-88.12,2.48],[-58.98,1.65,-94.61],[-58.65,1.87,-84.9]],
  [[60.42,-91,-.69],[58.76,1.62,-84.4],[59,1.78,-94]],
  [[-87.19,-152.53,2.47],[-85.48,3.68,-159.83],[-84.72,.77,-153.25]],
  [[-1.48,-162.3,2.47],[.2,1.67,-168.89],[0,1.75,-159.05]],
  [[88.83,-161.28,-.69],[86.94,1.62,-154.5],[87.26,1.61,-164.79]],
  [[-84.48,-228.31,-.72],[-86.31,2.84,-221.74],[-85.82,1.72,-231.97]],
  [[1.52,-246.54,-2.51],[-.13,1.62,-253.49],[.18,1.75,-241.78]],
  [[85.22,-244.82,.72],[86.6,1.79,-238.76],[86.29,1.39,-248.42]],
  [[1.77,-339.69,-.72],[-.18,1.68,-332.98],[.4,2.36,-343.3]],
  [[101.33,-168.51,.72],[103.46,1.36,-162.72],[102.91,1.03,-171.54]]
];

// Round off the lip of the two wooden decks for fore and hind foot targets.
export function strollFloor(x,z){
  if(abs(x+87)<2.02)return .082*ease(20.25-abs(z+165),-.42,.42)+gardenHeight(x,z);
  if(abs(x-86)<2.31)return .082*ease(min(z+247,-230.92-z),-.42,.42)+gardenHeight(x,z);
  return gardenHeight(x,z);
}

const order=[0,2,5,10,8,9,7,6,3,4,1,0];
const fork=[[3.32,-55.21],[3.76,-58.86],[3.89,-62.17],[5.76,-64.11],[8,-64.52],
  [14,-64.35],[18,-63.62],[21.58,-61.65]];
const lane=(i,keep)=>paths[i].filter(keep);
const avenue=lane(1,([x,z])=>x>23&&z> -84);
const ways=[
  [[4.14,-50.54],...fork,...avenue,[59,-84],[59.86,-88.4]],
  [[59.42,-96.7],[59,-106],[58.71,-111.69],[61.81,-115.81],...lane(1,([,z])=>z< -117&&z> -154),[87.53,-157.66]],
  [[91.84,-162.15],[95.29,-162.89],[97.96,-163.69],[100.31,-165.13]],
  [[98.82,-164.19],[95.28,-162.89],[92.76,-162.42],[93.33,-166.98],[92.22,-169.73],
   [87.32,-173.78],...lane(1,([,z])=>z<= -177&&z> -228),[86,-230.47],[86,-240.3]],
  [[86,-232.11],[86.2,-222.5],[88.31,-220.02],
   ...lane(7,([x])=>x>90),[86,-273],
   ...lane(4,([x,z])=>x>2&&x<85&&z< -273).reverse(),[0,-313],[0,-324],[.22,-332.61]],
  [[0,-331.5],[0,-314],[0,-278],[0,-255]],
  [[-2.91,-245.72],[-6.19,-243.46],[-7.68,-240.11],[-9.51,-237.91],
   ...lane(7,([x])=>x< -10&&x> -60).reverse(),[-62.46,-235.41],[-65.63,-231.54],[-67.3,-229.37],[-71.38,-229.06],[-78.2,-229.23]],
  [[-86.29,-223.91],[-87,-201],[-87,-185],[-87,-162],[-87.4,-155.36]],
  [[-87,-145.5],[-87.54,-138.1],[-86.77,-134.15],...lane(12,([x])=>x> -86),
   ...lane(5,([x,z])=>x> -43&&x< -2&&z< -190),[0,-199],[0,-174],[0,-169.65],[-1.37,-164.65]],
  [[-.14,-156.4],[0,-145],[0,-113.31],[-1.19,-111.84],[-7.36,-112.46],[-10.85,-109.53],
   ...lane(3,([x])=>x< -11&&x> -50).reverse(),[-52.45,-98.02],[-56.42,-96.98],[-59.05,-96.61],[-59,-92]],
  [[-59.03,-83.42],...avenue.slice().reverse().map(([x,z])=>[-x,z]),...fork.slice().reverse().map(([x,z])=>[-x,z]),
   [-4.2,-51.76],[-3.84,-49.1],[-2.05,-47.34],[.21,-46.87],[1.88,-47.45]]
];

// Evenly sample the path, then ease the corners with three short moving
// averages. Reflection at each end keeps the marks exactly on their spots.
function soften(points){
  const next=[];
  for(let i=0;i<points.length;i++){
    let x=0,z=0;
    for(let j=i-7;j<=i+7;j++){
      const end=j<0?0:points.length-1;
      const [a,b]=points[j]||points[end],p=points[2*end-j];
      x+=points[j]?a:2*a-p[0];z+=points[j]?b:2*b-p[1];
    }
    next.push([x/15,z/15]);
  }
  return next;
}

const span=([x,z],[a,b])=>hypot(x-a,z-b);
function road(source){
  let total=0;
  const ds=source.map((p,i)=>i?total+=span(p,source[i-1]):0);
  const n=Math.ceil(total/.2);
  let j=1,points=[];
  for(let i=0;i<=n;i++){
    const d=i/n*total;
    while(ds[j]<d)j++;
    const u=(d-ds[j-1])/(ds[j]-ds[j-1]);
    points.push([0,1].map(k=>lerp(source[j-1][k],source[j][k],u)));
  }
  for(let p=0;p<3;p++)points=soften(points);
  const track=[];
  let distance=0;
  for(let i=0;i<=n;i++){
    const [x,z]=points[i],a=points[max(0,i-1)],b=points[min(n,i+1)];
    distance+=span(a,points[i]);
    track.push({x,z,d:distance,h:atan2(b[0]-a[0],b[1]-a[1]),speed:0,t:0});
  }

  // Limit turning speed and propagate the braking distance backwards.
  // Integrating the resulting speed curve gives a clock indexed by metres.
  const pace=2.45,accel=1.17;
  const top=(a,b)=>sqrt(a.speed*a.speed+2*accel*abs(b.d-a.d));
  for(let i=1;i<n;i++){
    const a=track[i-1],b=track[i],c=track[i+1];
    const k=angle(a.h,c.h)/(c.d-a.d);
    const grade=(gardenHeight(c.x,c.z)-gardenHeight(a.x,a.z))/(c.d-a.d);
    b.speed=min(pace/hypot(1,k*pace/.87,grade*2.24),top(a,b));
  }
  for(let i=n-1;i>0;i--)track[i].speed=min(track[i].speed,top(track[i+1],track[i]));
  for(let i=1;i<=n;i++){
    const a=track[i-1],b=track[i];
    b.t=a.t+2*(b.d-a.d)/(a.speed+b.speed);
  }
  return track;
}

// The camera has its own rail. For the u-turns take a wider path and
// let her pass on one side. Distances are measured from the nearer stop;
// a negative cue is in seconds from the stop during a stationary turn.
// Tuple [distance,eyeX,eyeZ,eyeHeight]. Heights are above ground.
const depart={
  0:[[2,3.8,-43.47],[6.3,4.41,-47.8],[10.6,3.75,-52.19]],
  5:[[1.6,86.88,-155.81],[4.5,87.62,-158.76],[8.4,91.37,-160.52],
     [11.6,95.39,-161.26],[14.6,99.4,-161.92]],
  10:[[2,104.4,-162.36],[5,103.42,-163.24],[8.66,99.19,-160.99],[11.4,95.43,-160.7],
      [13.9,93.43,-162.1],[17.6,93.26,-165],[21.2,92.01,-169.9]],
  8:[[-2.78,91.32,-241.48,2.68],[1.55,91.15,-245.32,2.85],[5.8,88.95,-246.26,2.53],[10,86.12,-240.73]],
  9:[[-2.78,-3.81,-335.92], [1.42,-4.29,-340.14],[5.47,-2.96,-341.08],[10,.4,-335.8]],
  7:[[2.5,1.79,-252.27],[6.5,.12,-247.97],[10.69,-4.38,-245.37],[14.39,-7.34,-242.08]],
  6:[[-2.66,-90.78,-224.25,2.31],[1.39,-91.19,-227.1,2.01],[5.6,-88.44,-229.14],[10.2,-86.54,-224.81]]
};
const arrive={
  6:[[18.2,-62.48,-234.6],[14.2,-65.12,-230.42],[10.52,-68.92,-227.82],
     [6.6,-73.55,-225.71,2.02],[3.32,-78.42,-224.31,2.32],[-1.86,-83.54,-222,2.72]],
  0:[[17,-6.69,-63.94],[13,-3.88,-61.28],[9,-4.91,-54.47],[6,-6.41,-51.49],
     [3.4,-5.85,-46.61],[1,-2.93,-43.72],[-1.24,.84,-41.71]]
};

function interval(rows,key,value){
  let lo=0,hi=rows.length-1;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(rows[mid][key]>value)hi=mid;
    else lo=mid;
  }
  return lo;
}

function place(track,t){
  const i=interval(track,'t',t),a=track[i],b=track[i+1];
  const speed=lerp(a.speed,b.speed,(t-a.t)/(b.t-a.t));
  const metres=a.d+(t-a.t)*(a.speed+speed)*.5;
  const u=(metres-a.d)/(b.d-a.d);
  const x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u);
  return {x,z,y:strollFloor(x,z),metres,speed,heading:a.h+angle(a.h,b.h)*u};
}
function along(track,d){
  const i=interval(track,'d',d),a=track[i],b=track[i+1],u=(d-a.d)/(b.d-a.d);
  const x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u);
  return {x,z,t:lerp(a.t,b.t,u)};
}

function rail({from,site,track,leave,arrival,seconds,metres}){
  const points=[];
  function mark(t,id){points.push({t,p:v(...marks[id][1])})}
  function cue(t,x,z,h=1.68){points.push({t,p:v(x,strollFloor(x,z)+h,z)})}
  const out=depart[from],back=arrive[site];
  mark(0,from);
  if(!out)mark(max(.1,leave-.36),from);
  if(out)for(const [d,x,z,h] of out)cue(d<0?-d:leave+along(track,d).t,x,z,h);
  if(from!==5){
    const start=out?out.at(-1)[0]+3:0,end=metres-(back?back[0][0]+3:0);
    const t0=leave+along(track,start).t,t1=leave+along(track,end).t;
    const count=Math.ceil((t1-t0)/.52);
    // Run about six metres behind on the same path, not on a rigid
    // boom which could sweep into the trees on the insides of bends.
    for(let i=0;i<=count;i++){
      const t=lerp(t0,t1,i/count),here=place(track,t-leave),d=here.metres;
      const a=along(track,d-5.93);
      const p=v(a.x,lerp(strollFloor(a.x,a.z),here.y,.24)+1.68,a.z);
      // Leave sight of her shoulder clear of the old cypress at
      // the turn from the centre avenue towards Rose Walk.
      if(from===4)p.z-=.84*(1-ease(hypot(a.x+4.5,a.z+112),0,5.5));
      if(!out&&d<9||!back&&metres-d<9){
        const offset=d<9?0:metres,base=along(track,offset-5.93);
        const correction=v(...marks[offset?site:from][1]).sub(v(base.x,strollFloor(base.x,base.z)+1.68,base.z));
        p.addScaledVector(correction,1-ease(abs(offset-d),0,9));
      }
      points.push({t,p});
    }
  }
  if(back)for(const [d,x,z,h] of back)cue(d<0?seconds+d:leave+along(track,metres-d).t,x,z,h);
  else if(from!==5)mark(min(seconds-.1,arrival+.36),site);
  mark(seconds,site);
  for(let i=0;i<points.length;i++){
    const a=points[i-1],b=points[i+1];
    points[i].m=a&&b&&a.p.distanceTo(points[i].p)>.001&&b.p.distanceTo(points[i].p)>.001?
      b.p.clone().sub(a.p).multiplyScalar(1/(b.t-a.t)):v();
  }
  return points;
}
function eyeAt(points,t){
  const i=interval(points,'t',t),a=points[i],b=points[i+1];
  const dt=b.t-a.t,u=(t-a.t)/dt;
  return a.p.clone().lerp(b.p,u*u*(3-2*u))
    .addScaledVector(a.m,dt*u*(1-u)**2).addScaledVector(b.m,-dt*u*u*(1-u));
}

function makeLeg(i){
  const way=ways[i];
  const from=order[i],site=order[i+1],start=marks[from][0],end=marks[site][0];
  const track=road([start,...way,end]),last=track.at(-1);
  const turn=angle(start[2],track[0].h),greet=angle(last.h,end[2]);
  const leave=max(.22+1.66*abs(turn),[6,8,9].includes(from)?3.6:0);
  const arrival=leave+last.t,seconds=arrival+.22+1.66*abs(greet);
  const leg={from,site,seconds,metres:last.d,track,leave,turn,arrival,greet};
  leg.rail=rail(leg);
  return leg;
}
const legs=[];
const legAt=i=>legs[i]??=makeLeg(i);
export const strolls=ways.map((_,i)=>({
  from:order[i],site:order[i+1],
  get seconds(){return legAt(i).seconds},
  get metres(){return legAt(i).metres},
  get path(){return legAt(i).track},
  get turnTime(){return legAt(i).leave}
}));

export function strollAt(i,t,aspect=16/9){
  const {from,site,seconds,track,leave,turn,arrival,greet,rail}=legAt(i);
  t=clamp(t,0,seconds);
  const p=place(track,clamp(t-leave,0,arrival-leave));
  p.walk=clamp(p.speed/1.24,0,1);
  if(t<=leave||t>=arrival){
    const start=t<=leave,duration=start?leave:seconds-arrival;
    const [x,z,yaw]=marks[start?from:site][0];
    const u=(start?t:seconds-t)/duration,delta=start?turn:-greet;
    p.x=x;p.z=z;p.y=strollFloor(x,z);
    p.heading=yaw+delta*u*u*(3-2*u);
    p.walk=abs(delta)*6*u*(1-u)/duration*.55;
    p.speed=0;
  }

  const pos=eyeAt(rail,t);
  const narrow=clamp((1.54-aspect)/1.09,0,1);
  const fov=half=>2*Math.atan(half/aspect)*180/PI;
  const view={pos,aim:v(p.x,p.y+1.23,p.z),fov:clamp(fov(.55),49,94)};
  const stop=t<seconds/2?from:site;
  const w=1-ease(min(t,seconds-t),0,min(5.75,seconds/2));
  if(!stop)pos.z+=.92*narrow*w;
  const vx=p.x-pos.x,vz=p.z-pos.z;
  view.aim.x+=(1.171*cos(.067)-1)*vx+1.171*sin(.067)*vz;
  view.aim.z+=(1.171*cos(.067)-1)*vz-1.171*sin(.067)*vx;
  if(w){
    const aim=v(...marks[stop][2]);
    if(!stop)aim.x+=.32*narrow
    if(w===1)view.aim=aim;
    else {
      // Blend the framing error in camera space. During a reversal the
      // moving guide stays in view while the camera steps past her side.
      const [[x,z],eye]=marks[stop],a=v(...eye);
      if(!stop)a.z+=.92*narrow;
      const final=aim.sub(a),hd=angle(atan2(x-a.x,z-a.z),atan2(final.x,final.z));
      const facing=atan2(vx,vz)+lerp(.067,hd,w);
      const r=lerp(hypot(vx,vz)*1.171,hypot(final.x,final.z),w);
      view.aim.x=pos.x+r*sin(facing);
      view.aim.z=pos.z+r*cos(facing);
      view.aim.y=lerp(view.aim.y,a.y+final.y,w);
    }
    view.fov=lerp(view.fov,stop?clamp(fov(.61),52,stop===3?102:98):clamp(fov(.96),53,80),w);
  }
  return {...p,...view};
}
