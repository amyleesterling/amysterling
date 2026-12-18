// On the park origin, await import('./check_ringtail.js'). Uses the
// full and headset assets through the same model selector as the tour.
import {build} from './families.js?v=stride1';
import {Vector3} from 'three';

const scene=await build(16),{root}=scene;
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const span=a=>Math.max(...a)-Math.min(...a);
function correlation(a,b){
 const mean=x=>x.reduce((s,v)=>s+v,0)/x.length;
 const x=mean(a),y=mean(b);
 let ab=0,aa=0,bb=0;
 for(let i=0;i<a.length;i++){
   const u=a[i]-x,v=b[i]-y;
   aa+=u*u;bb+=v*v;ab+=u*v;
 }
 return ab/Math.sqrt(aa*bb);
}
try{
 const family=root.children.filter(a=>a.getObjectByName('LSwing'));
 assert(family.length===7,'Missing striped siblings');
 assert(new Set(family.map(a=>a.getObjectByName('RWrist'))).size===7,'Shared wrists');
 const hands=family.map((actor,index)=>{
   const model=actor.children[0],mesh=model.getObjectByProperty('isSkinnedMesh',true);
   const {position:p,skinIndex:j,skinWeight:w}=mesh.geometry.attributes;
   const {bones}=mesh.skeleton;
   const tips=[-1,-1],counts=[0,0];
   for(let i=0;i<p.count;i++){
     let sum=0;
     for(let k=0;k<4;k++){
       const weight=w.getComponent(i,k);sum+=weight;
       if(weight===0)continue;
       const name=bones[j.getComponent(i,k)].name;
       if(!/^[LR](Arm|Hand|Wrist|Elbow|Swing)$/.test(name))continue;
       const side=+(name[0]==='R');
       assert(p.getY(i)>.27&&p.getX(i)*(side?1:-1)>0,'Forearm leaked onto foot or opposite side');
       if(!name.endsWith('Wrist')||weight<.95)continue;
       counts[side]++;
       if(tips[side]<0||p.getY(i)<p.getY(tips[side]))tips[side]=i;
     }
     assert(Math.abs(sum-1)<1e-4,'Skin weights');
   }
   assert(counts.every(n=>n>6),'No rigid claws on '+index+' '+counts);
   const v=new Vector3();
   const rows=[];
   function sample(){
     const z=tips.map(i=>mesh.applyBoneTransform(i,v.fromBufferAttribute(p,i)).z);
     const ankle=model.worldToLocal(model.getObjectByName('HindRFoot').getWorldPosition(v));
     rows.push([...z,ankle.z,model.getObjectByName('LWrist').rotation.x,model.getObjectByName('LElbow').rotation.x]);
   }
   return {sample,rows,model};
 });
 const eye=new Vector3();
 const frame=t=>{scene.tick(t,1/48,-Infinity,eye);root.updateMatrixWorld(true)};
 scene.arrive(0);
 for(let i=0;i<=205;i++){
   frame(i/48);
   for(const h of hands)h.sample();
 }
 for(const [i,h] of hands.entries()){
   const cols=h.rows[0].map((_,k)=>h.rows.map(r=>r[k]));
   const travel=Math.min(...cols.slice(0,2).map(span));
   const arms=correlation(cols[0],cols[1]),stride=correlation(cols[1],cols[2]);
   console.log('Ringtail',i,travel.toFixed(3),arms.toFixed(3),stride.toFixed(3));
   assert(travel>(i?.115:.06)&&arms<-.76&&stride<-.45,'Arm cycle '+i);
   assert(span(cols[3])>.24&&span(cols[4])>.142,'Stiff elbow or wrist '+i);
   assert(Math.abs(cols[3].at(-1))<1e-6,'Did not settle '+i);
 }
 scene.river(5);
 const lead=hands[1],before=lead.rows.length;
 for(let i=0;i<=144;i++){frame(5+i/48);lead.sample()}
 assert(span(lead.rows.slice(before).map(row=>row[3]))>.31,'River walk');
 scene.arrive(9);
 frame(9);
 assert(lead.model.getObjectByName('RWrist').rotation.x===0,'Reset after detour');
 console.log('Ringtail clearing, river and replay passed');
}finally{scene.dispose()}
