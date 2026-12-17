// Sample the actual bent leading edges, heads and tail tips against the
// moving observation bubble, water surface and instanced outcrops.
import * as T from 'three';
import {load} from './families.js?v=herd1';
import {create} from './submarine.js?v=dive1';
import {bed} from './pelagic.js?v=horizon1';
const stage=await create({load});
const opts={car:{},aspect:16/9,xr:false};
const swimmers=stage.scene.children.filter(m=>/^(elasmo|mosa)/.test(m.name));
const p=new T.Vector3(),m=new T.Matrix4();
const outcrops=[];
for(const name of ['Reef','Sea stacks']){
 const reef=stage.scene.getObjectByName(name);
 reef.geometry.computeBoundingBox();
 for(let j=0;j<reef.count;j++){
   reef.getMatrixAt(j,m);
   const inverse=m.clone().invert();
   const box=reef.geometry.boundingBox.clone().applyMatrix4(m);
   const s=new T.Vector3().setFromMatrixScale(m);
   outcrops.push({box,inverse,s,center:new T.Vector3().setFromMatrixPosition(m)});
 }
}
const measured=new Map(),down=new T.Vector3(),track=new T.Box3(),first=new T.Vector3();
const passes=[],trails=[];
function check(ok,msg){if(!ok)throw Error(msg)}
for(let k=0;k<=stage.duration*10+1e-5;k++){
 const t=k*.1,shot=stage.tick(t,.1,opts);
 stage.scene.updateMatrixWorld(true);
 check(Number.isFinite(shot.pitch)&&Number.isFinite(shot.yaw)&&shot.fov>20&&shot.fov<100,'Invalid camera');
 check(shot.position.y<-2&&shot.position.y>-23,'Invalid depth');
 if(k)check(first.distanceTo(shot.position)<.59,'Fast descent at '+t);
 for(const v of shot.voices){
   if(v.role==='Bubble-trail')trails.push(t);
   else{
     check(v.role==='Swim-past'&&v.anchor?.visible,'Unknown swimmer');
     check(v.anchor.position.distanceTo(shot.position)<12,'Pass too far from cabin');
     passes.push(v.anchor.name);
   }
 }
 first.copy(shot.position);
 for(const actor of swimmers){
   if(!actor.visible)continue;
   const {name}=actor;
   if(!measured.has(name))measured.set(name,{cabin:Infinity,roof:Infinity,floor:Infinity,stone:Infinity,farthest:0,low:Infinity,high:-Infinity});
   const stats=measured.get(name);
   track.makeEmpty();
   actor.traverseVisible(o=>{
     if(!o.isSkinnedMesh)return;
     const count=o.geometry.attributes.position.count;
     const stride=Math.max(1,Math.floor(count/730));
     const adjacent=outcrops.filter(r=>r.box.distanceToPoint(actor.position)<(name.endsWith('kid')?4:10));
     for(let j=k%stride;j<count;j+=stride){
       o.getVertexPosition(j,p);p.applyMatrix4(o.matrixWorld);
       track.expandByPoint(p);
       stats.cabin=Math.min(stats.cabin,p.distanceTo(shot.position));
       stats.roof=Math.min(stats.roof,-p.y);
       const margin=p.y-bed(p.x,p.z);
       if(margin<stats.floor){stats.floor=margin;stats.at=t}
       for(const r of adjacent){
         if(r.box.distanceToPoint(p)>1.45)continue;
         down.copy(p).applyMatrix4(r.inverse);
         const d=(down.length()-1)*Math.min(r.s.x,r.s.y,r.s.z);
         if(d<stats.stone){stats.stone=d;stats.t=t;stats.origin=r.center.toArray().map(a=>a.toFixed(2))}
       }
     }
   });
   stats.farthest=Math.max(stats.farthest,track.getSize(p).length());
   const joint=actor.getObjectByName(name.startsWith('mosa')?'Tail5':'LFore');
   stats.high=Math.max(stats.high,joint.quaternion.w);stats.low=Math.min(stats.low,joint.quaternion.w);
 }
}
for(const [name,s] of measured)console.log(name,JSON.stringify(s,(_key,v)=>typeof v==='number'?Math.round(v*1000)/1000:v));
for(const [name,s] of measured){
 check(s.cabin>2.7&&s.roof>.85&&s.floor>.31&&s.stone>.48,name+' clearance');
 check(s.high-s.low>1e-4,name+' is static');
 const span=name.startsWith('mosa')?14:11;
 check(s.farthest>span*(name.endsWith('kid')?.37:.92)&&s.farthest<span*1.12,name+' dimensions');
}
check(measured.size===4,'Missing swimmers');
check(passes.join(',')==='elasmokid,mosa','Unexpected passes '+passes);
check(trails.length===4&&trails.every((t,i)=>!i||t-trails[i-1]>6),'Overlapping trails');
for(const t of stage.cues)check(!stage.tick(t,0,opts).voices.length,'Seek replayed a cue');
stage.dispose();
console.log('Passed submarine through both pools.');
