import * as T from 'three';
import {shadow} from '../cretaceous/field.js';
import {picked} from './little-friends.js?v=pomelo49';
import {V,TAU,PI,sin,cos,atan2,max,min,s,clamp,stop,score} from './coast-jewels.js?v=tide55';
import {coastSites} from './coast-plan.js?v=tide55';
import {keep,pierY} from './sand-moulds.js?v=tide55';
import {keeper} from './sand-keeper.js?v=tide55';
import {pressings,pennant} from './shell-print.js?v=tide55';
import {playLines} from './play-lines.js?v=tide55';

const line=id=>playLines['queenie-'+id];
const prints=['prints','stars','drops'];
const labels=[['Conch spires','Pearl domes','Watchtowers'],['Heart','Sea curl','Star'],
  ['Shells','Starfish','Pearls'],['Open gate','Next gem','Start over'],['Wave','Splash','Start over']];
function scatter(root,low,spray){
 const count=low?73:144;
 const g=new T.SphereGeometry(1,spray?10:5,spray?6:4);
 const mat=spray?new T.MeshPhysicalMaterial({color:0x99ffff,roughness:.15,iridescence:1,clearcoat:1,
   transparent:true,opacity:.616,depthWrite:false}):new T.MeshStandardMaterial({color:0xfdb75e,roughness:.739});
 const dust=new T.InstancedMesh(g,mat,count);
 dust.name=spray?'Tide bubbles':'Falling sand';dust.frustumCulled=false;root.add(dust);
 const pose=new T.Object3D();
 return dt=>{
   dust.visible=dt>=0&&dt<1.263;
   if(!dust.visible)return;
   let n=0;
   for(let i=0;i<count;i++){
     const h=(i*.7622)%1,u=dt-.523*h;
     if(u<0||u>.735)continue;
     const a=i*2.39996,v=u/.735,w=sin(PI*v);
     if(spray){
       const r=.153+.982*v;
       pose.position.set(cos(a)*r,.34+w*(.41+1.182*h),1.189+.711*r*sin(a));
     }else{
       const r=.491+.637*(1-h)+.739*u;
       pose.position.set(cos(a)*r,1.053+1.616*h+.637*w-u*u*3.174,sin(a)*r*.76);
     }
     pose.scale.setScalar(.001+w*(.008+(i*.532%1)*(spray?.036:.018)));
     pose.updateMatrix();dust.setMatrixAt(n++,pose.matrix);
   }
   dust.count=n;dust.instanceMatrix.needsUpdate=true;
 };
}
export function sandPalace(parent,options,mat){
 const {low,sound}=options;
 const {entry,aim}=coastSites.find(v=>v.id==='sails');
 const {root,local,near,blocks,yAt}=stop(parent,'sails',Math.hypot(entry[0]-aim[0],entry[1]-aim[1]));
 const castle=keep(root,options,mat,yAt),flag=pennant(root,mat);
 const queen=keeper(root,mat,low),gems=pressings(root,mat);
 const grains=scatter(root,low,false),foam=scatter(root,low,true);
 shadow(root,0,.435,0,4.143,2.219,.649);
 let stage=0,type=0,banner=0,stamp=0;
 let pour=-10,raise=-10,gate=-10,wave=-10,splash=-10;
 const prompt=()=>line(['towers','flag','shell','paint','gate'][stage]);
 const answer=(message,hz=494,notes)=>score(root,message,hz,notes);
 const notify=()=>answer(prompt(),392+stage*47,[1,1.25,1.5,2]);
 function choose(i,t){
   if(stage===0){type=i;pour=t;stage++;return notify()}
   if(stage===1){banner=i;raise=t;stage++;return notify()}
   if(stage===2){
     stamp=i;gems.dress(i);stage++;
     return answer(line(prints[i]),440,[1,1.33,1.5,2]);
   }
   if(i===2){
     stage=0;gems.clear();splash=-10;wave=-10;return notify();
   }
   if(stage===3){
     if(i===1){
       stamp=(stamp+1)%3;
       return answer(line(prints[stamp]));
     }
     stage++;gate=t;wave=t+2.06;
     return answer(prompt(),330,[1,1.25,1.5,1.75,2]);
   }
   if(!i){wave=max(t,gate+1.88);return answer(line('hello'),494,[1,1.5,1.33,1.5])}
   splash=max(t,gate+1.96);
   sound?.bubbles?.(root.localToWorld(V(0,.421,1.16)),8);
   return answer(line('splash'),392,[1,1.125,1.25,1.5,2]);
 }
 const gamePlay={
   title:'Sand palace',choose,
   get prompt(){return prompt()},
   get choices(){return labels[stage]},
   framing(t,aspect){
     const reveal=stage===4?s(t-gate,.42,2.34):0;
     return {turn:-(aspect>.84?.252:.206)*reveal,zoom:1+reveal*(aspect>.84?1.099:.374)};
   }
 };
 function tick(t,eye){
   if(!near(eye))return;
   const enter=stage===4?t-gate:-1,open=s(enter,0,1.12);
   const look=local(eye);
   castle.draw(open);
   castle.update(t,type,1.207+2.062*s(t-pour,0,.914));
   queen.pose(t,enter,t-wave,t-splash,clamp(atan2(look.x,look.z-1.22),-1.3,1.3));
   flag(banner,t,s(t-raise,0,.76));grains(t-pour);foam(t-splash);
 }
 const front=V(0,0,1);
 function touch(ray,t){
   if(!root.visible)return;
   const close=queen.stage.visible&&picked(ray.ray,[[queen.stage.localToWorld(V(0,.289,0)),.441]])===0;
   const gateHit=picked(ray.ray,[[root.localToWorld(V(0,pierY+.406,.613)),.438]])===0;
   const top=castle.tops[type];
   const hit=ray.intersectObjects([castle.walls,top.mesh,top.trim],false)[0];
   const fromFront=local(ray.ray.origin).z>.553;
   if(close&&fromFront)return choose(t-wave<1.6?1:0,t);
   if(gateHit&&stage===3&&fromFront)return choose(0,t);
   if(!hit&&!gateHit)return;
   if(stage<=2)return answer(prompt());
   if(!hit)return choose(0,t);
   if(hit.distance>16||t-pour<.887)return;
   // Normals from the triangle face point away from some double-sided
   // arches. Turn them toward the hand before pressing the little treasure.
   const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
   if(n.dot(ray.ray.direction)>0)n.negate();
   n.applyQuaternion(root.getWorldQuaternion(new T.Quaternion()).invert());
   if(!n.lengthSq())n.copy(front);
   gems.place(stamp,root.worldToLocal(hit.point),n,.926);
   return answer(line(prints[stamp]),[494,587,659][stamp],[1,1.5]);
 }
 return {root,gamePlay,tick,touch,blocked:(x,z,r)=>blocks(x,z,r,1.68,1.42,.031)};
}
