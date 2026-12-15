import * as T from 'three';
import {course,passage,turnAngle} from './footwork.js?v=roar1';
import {between} from './steps.js?v=browse1';
import {pace} from './trails.js?v=browse1';

// Plan the whole dash before placing the footprints. Turning the animal
// after a step was solved would drag the inside foot around the tree.
const {atan2,abs,sin,cos}=Math;
const cycle=24;
function run(a,b){
 const via=b[5];
 if(!via)return between(a,b);
 const points=[[a[1],a[2]],...via,[b[1],b[2]]].map(([x,z])=>new T.Vector3(x,0,z));
 const line=new T.CatmullRomCurve3(points);
 const at=f=>{
   const p=line.getPoint(f),v=line.getTangent(f);
   return {x:p.x,z:p.z,yaw:atan2(v.x,v.z)};
 };
 const from=at(0),to=at(1);
 const first=turnAngle(from.yaw-a[3]),last=turnAngle(b[3]-to.yaw);
 const t0=abs(first)>.004?.11:0,t1=abs(last)>.004?.89:1;
 return u=>{
   if(u<t0)return {x:from.x,z:from.z,yaw:a[3]+first*u/t0};
   if(u>t1)return {x:to.x,z:to.z,yaw:to.yaw+last*(u-t1)/(1-t1)};
   return at((u-t0)/(t1-t0));
 };
}

// The four chicks each have a refuge. The two nearest the tree leave
// first. A bolder chick peeks out, ducks back and leads the regrouping.
const paths=[
  [[0,1.10,-.52,-2.65,1.25],
   [4.84,-.83,-2.55,.45,1.31,[[.86,-1.6],[.27,-2.45],[-.5,-2.75]]],
   [8.22,.15,-2.19,1.2,1.36],
   [13.9,1.27,-.87,-.27,1.1,[[1.12,-1.95],[1.5,-1.39]]],
   [18.17,1.39,-.13,-.89,1.76],
   [21.98,1.39,-.13,-2.65,.31],[24,1.10,-.52,-2.65]],
  [[0,-.96,.75,-1.48,1.02],
   [4.29,-1.16,-1.32,1.39,1.45,[[-1.75,.54],[-2.03,-.17],[-1.84,-1.04]]],
   [7.44,-1.72,-1.17,-1.05,.88],
   [9.53,-1.31,-1.29,1.34,.48],
   [12.92,-1.15,.6,1.41,0,[[-1.97,-.91],[-2.06,-.21],[-1.86,.38]]]],
  [[0,-.13,1.07,-1.48,1.52],
   [5.36,-.87,-1.75,1.21,2.18,[[-1.55,.9],[-2.27,.12],[-2.17,-1.05],[-1.53,-1.67]]],
   [9.62,-1.78,-1.59,-.91,.85],
   [13.5,-1.65,1.01,1.02,0,[[-2.45,-.82],[-2.39,.33]]]],
  [[0,.43,.72,1.36,1.26],
   [4.5,-.51,-1.16,-1.39,2.25,[[1.12,.37],[1.08,-.45],[.61,-1.04]]],
   [8.41,.31,-1.13,.95,1.03],
   [12.8,.43,.65,-1.22,.32,[[.78,-.63],[.86,.24]]]],
  [[0,1.12,1.13,1.29,1.76],
   [5.26,-.17,-1.65,-1.3,2.92,[[1.69,.45],[1.49,-.69],[.86,-1.39]]],
   [10.26,.32,-1.5,1.19,.35],
   [14.11,1.04,1.02,-1.47,0,[[1.11,-.99],[1.52,.12],[1.46,.7]]]]
];

// Draw close around a moving centre, lagging just behind the neighbour
// ahead. Separate their lanes again as the little herd changes direction.
const offsets=[[-.47,-.19],[-.76,.25],[.24,-.18],[.66,.24]];
function flock(j){
 const marks=paths[j+1].map(p=>p.slice());
 const [dx,dz]=offsets[j];
 const targets=[[15.36,-.36,.97],[17.62,.63,1.01],[19.72,.25,.94],[21.86,-.38,.99]];
 for(const [k,[t,x,z]] of targets.entries()){
   const forward=k<2;
   const lane=dx*(k===0||k===2?.84:1.12);
   const delay=forward?(1-dx)*.27:(1+dx)*.23;
   const angle=(forward?1:-1)*(1.51+.22*sin(k*2.1+j*.37));
   marks.push([t+delay,x+lane,z+dz+.06*cos(k*3.3+j*.48),angle,k===1?.24:0]);
 }
 marks.push([cycle,...marks[0].slice(1,4)]);
 return marks;
}
export function hiding(j,height){
 const marks=j===0?paths[0]:flock(j-1);
 const legs=marks.slice(1).map((b,k)=>{
   const a=marks[k],from=a[0]+a[4],to=b[0];
   const route=course(run(a,b),height,156);
   const place=passage(route,height*(j?.467:.431));
   return {from,to,place};
 });
 return (actor,t)=>{
   const age=t%cycle;
   const {from,to,place}=legs.find(l=>l.to>age);
   return place(actor,pace((age-from)/(to-from)));
 };
}

export async function hideaway(root,load){
 const {scene}=await load('assets/buttress');
 scene.name='Refuge';
 scene.scale.set(1.72,2.07,.88);
 scene.position.set(-.52,.931*2.07-.31,-.31);
 scene.traverse(m=>{
   if(!m.isMesh)return;
   m.castShadow=m.receiveShadow=true;
   m.material.metalness=0;
   m.material.roughness=.87;
 });
 root.add(scene);
}

export function curiosity(t,j,turn){
 const opening=[8.2,7.45,9.64,8.42,10.2][j];
 const beat=t-opening;
 const peek=T.MathUtils.smoothstep(beat,-.54,.12)-T.MathUtils.smoothstep(beat,.59,1.12);
 const side=j===1||j===2?1:-1;
 turn('Neck',-.19*peek,.29*side*peek,0);
 turn('UpperNeck',-.08*peek,.24*side*peek,.08*side*peek);
 turn('Skull',.07*peek,.17*side*peek,.2*side*peek);
}
