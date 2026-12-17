// Tap any player in or out. One clock keeps every limb, tone, and
// bluebell response on the same eighth note, even after a tempo change.
import * as T from 'three';
import {V,TAU,PI,s,sin,cos,ground,conductor} from './hollow-plan.js?v=honey43';
import {pocketPal} from './pocket-pals.js?v=forest45';
import {velvet,picked} from './little-friends.js?v=forest45';
import {stage} from './buttercup-stage.js?v=forest45';
import {singer} from './flower-players.js?v=forest45';
import {shadow} from '../cretaceous/field.js';

const melody=[4,-1,5,4,2,-1,1,-1,0,1,2,-1,4,-1,-1,-1,2,-1,4,5,7,-1,5,-1,4,2,1,-1,0,-1,-1,-1];
const strings=[0,4,7,4,1,5,7,5,2,4,7,4,0,4,7,4,5,2,4,5,7,4,5,2,1,4,5,4,0,7,4,2];
const drum=[0,-1,4,7,0,3,4,-1,0,-1,5,3,0,-1,4,2];
const phrases=[drum,strings,melody],timbre=['drums','harp','hum'];
const beat=[.343,.246,.177],pitch=[0,4,4];
const buttons=['Drums','Harp','Song'];
const about=['Dot is playing the acorn drums.','Chirp is plucking the harp.','Sunny is humming the melody.'];
const quiet=['Dot takes a rest.','The harp goes quiet.','Sunny takes a breath.'];
const speed=['One slow sway at a time.','Back to a walking beat.','A very quick jig!'];
const intro='Tap a musician to join in. You can still play the bluebells!';
const ready='The whole band! Choose a tempo or tap a player to take a rest.';
const rests='All quiet. Who should play first?';

export function flowerBand(parent,{low,sound},garden){
 const root=new T.Group();
 parent.add(root);root.name='Posy’s band';
 const [x,z,yaw]=conductor;
 root.position.set(x,ground(x,z),z);root.rotation.y=yaw;
 stage(root,low);
 const posy=pocketPal(root,'dormouse',low);
 posy.mesh.position.set(0,.796,0);posy.mesh.scale.setScalar(1.02);
 const mat=velvet();
 const cast=[];
 for(const [i,[x,y,z,size]] of [[-1.557,.804,.129,.851],[1.551,.804,.128,.843],[0,2.529,-.587,.636]].entries()){
   const q=singer(root,i,low,mat);
   q.mesh.position.set(x,y,z);q.mesh.scale.setScalar(size);
   q.mesh.rotation.y=-.124*x;
   cast.push(q);
   if(i!==2)shadow(root,x,.811,z,.794,.588,.61);
 }
 shadow(root,0,.812,.013,1.181,.817,.612);
 for(let j=-1;j<=1;j++)shadow(root,j*1.549,.021,.06,j?1.79:2.43,1.717,.412);
 const music=new T.InstancedMesh(new T.SphereGeometry(1,9,7),
   new T.MeshBasicMaterial({color:0xffe590}),18);
 music.name='Bell sparks';music.frustumCulled=false;root.add(music);
 const active=[false,false,false],last=[-80,-80,-80],welcome=[-80,-80,-80],targets=[];
 let phase=0,tempo=1,now=-100,next=0,hint=intro,wave=-80,step=-80;
 const origin=V(),spot=new T.Matrix4(),seen=V(),accent=new T.Color();
 root.updateWorldMatrix(true,false);
 const all=()=>active.every(Boolean),any=()=>active.some(Boolean);
 function cue(t,i){
   for(let p=0;p<3;p++){
     if(!active[p])continue;
     const phrase=phrases[p],key=phrase[i%phrase.length];
     if(key<0)continue;
     last[p]=t;
     sound?.instrument?.(timbre[p],key,p===0?.474:p===2?.831:.748,pitch[p]);
   }
   if(all()&&i%4===0){
     const index=[0,2,4,3,2,4,1,0][i/4];
     const at=garden.note(index,t);
     sound?.sing?.(at.at.clone().lerp(seen,.81),at.hz*2,[1],.114);
     if(i===0)step=t;
   }
 }
 function tick(t,eye){
   const dist=eye.distanceToSquared(root.position);
   root.visible=dist<(low?18:27)**2;
   if(!root.visible||dist>14**2){
     active.fill(false);hint=intro;now=-100;next=phase=0;
     if(!root.visible)return;
   }
   if(t>now&&now>=0&&any()){
     phase+=(t-now)/beat[tempo];
     const current=Math.floor(phase);
     if(current>=next){
       seen.copy(eye);cue(t,current%32);next=current+1;
     }
   }
   if(any())now=t;
   const action=t-wave<2.3?'wave':t-step<1.327?'hop':'rest';
   posy.pose(t,action,t-(action==='hop'?step:wave),.188*sin(t*.8),any()?phase*PI:null);
   const bee=cast[2].mesh,beatAngle=any()?phase*PI:t*1.79;
   bee.position.set(.893*sin(t*.72),2.559+.121*sin(beatAngle*.5),-.566+.325*cos(t*.971));
   bee.rotation.y=.49*cos(t*.72);
   targets.length=0;
   let n=0;
   for(const [i,p] of cast.entries()){
     const age=t-welcome[i];
     p.pose(t,beatAngle,active[i],s(age,0,.14)*(1-s(age,.646,1.23)));
     p.head.getWorldPosition(origin);
     targets.push([origin.clone(),i===2?.421:.491]);
     const u=t-last[i];
     if(u>=.64)continue;
     const a=u/.64;
     for(let j=0;j<6;j++){
       const r=.035*(.13+.73*sin(PI*a))*(1+.201*cos(t*6.18+j)),q=TAU*j/6;
       spot.makeScale(r,r*(j%2?1:2),r).setPosition(
         p.mesh.position.x+(.295+.231*a)*cos(q),p.mesh.position.y+.634+.331*a+.28*sin(q),p.mesh.position.z+.066);
       music.setMatrixAt(n,spot);
       music.setColorAt(n++,accent.setHex(i===0?0xff7791:i===1?0x69fff4:0xffdfa7));
     }
   }
   music.count=n;music.instanceMatrix.needsUpdate=true;
   if(n)music.instanceColor.needsUpdate=true;
   targets.push([root.localToWorld(V(-1.558,1.044,.612)),.441],[root.localToWorld(V(1.548,1.041,.627)),.461],
     [posy.skull.getWorldPosition(V()),.563],[root.localToWorld(V(0,1.126,.124)),.426]);
 }
 function toggle(i,t){
   if(!Number.isInteger(i)||i<0||i>2)return;
   if(!any()){phase=next=0;now=t}
   active[i]=!active[i];
   hint=active[i]?all()?ready:about[i]:any()?quiet[i]:rests;
   welcome[i]=t;
   return {text:hint};
 }
 function choose(i,t){
   if(!Number.isInteger(i)||i<0||i>2)return;
   if(!all())return toggle(i,t);
   if(i===2){
     active.fill(false);tempo=1;now=-100;
     phase=next=0;hint=rests;
   }else{
     tempo=(tempo+(i===0?1:2))%3;hint=speed[tempo];wave=t;
   }
   return {text:hint};
 }
 function touch({ray},t){
   if(!root.visible)return;
   const n=picked(ray,targets);
   if(n<0)return;
   if(n<=4)return toggle(n<3?n:n-3,t);
   wave=t;
   if(!any())return toggle(0,t);
   if(all())return choose(0,t);
   return toggle(active.indexOf(false),t);
 }
 return {tick,touch,gamePlay:{
   title:'Posy’s band',musical:true,choose,get prompt(){return hint},
   get choices(){
     return all()?['Next tempo','Prev tempo','Quiet now']:
       buttons.map((name,i)=>active[i]?'Rest '+name.toLowerCase():name);
   }
 }};
}
