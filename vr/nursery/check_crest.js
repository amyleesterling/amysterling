// Exercise real rigs, the wetland choreography and the world-space sound cues.
import {Vector3} from 'three';
import {build} from './families.js?v=coast2';
import {roadZ,shoulder} from './route.js';

const assert=(ok,message)=>{if(!ok)throw Error(message)};
const scene=await build(7),eye=new Vector3(shoulder(7),1.93,roadZ(7));
const cast=scene.root.children.filter(a=>a.getObjectByName('Skull'));
const skin=cast.map(a=>a.getObjectByProperty('isSkinnedMesh',true));
const heads=cast.map(a=>a.getObjectByName('Skull'));
const linings=cast.map(actor=>actor.getObjectByProperty('name',actor.userData.young?'parakid throat':'para throat'));
const pads=[0,4].flatMap(i=>['HindLFoot','HindRFoot'].map(name=>cast[i].getObjectByName(name)));
const poses=[[0,6.68,'summon'],[2,10.17,'peep'],[4,12.23,'answer'],[1,15.72,'pip']];
const pt=new Vector3();
const sample=(t,dt=.04)=>{
 scene.tick(t,dt,Infinity,eye);
 scene.root.updateMatrixWorld(true);
 return scene.voices.filter(v=>v.crest);
};
try{
 for(const m of skin){
   const {position:p,skinWeight:w}=m.geometry.attributes;
   const keys=m.geometry.morphAttributes.position;
   assert(keys.length===2,'Expected two breathing controls');
   for(let k=0;k<p.count;k++){
     const total=w.getX(k)+w.getY(k)+w.getZ(k)+w.getW(k);
     assert(Math.abs(total-1)<.002,'Unbalanced skin weights');
     if(p.getY(k)>.85)for(const key of keys)assert(pt.fromBufferAttribute(key,k).length()===0,'Crest distortion');
   }
 }
 scene.arrive(0);
 let index=0,slip=0,spills=0;
 const last=pads.map(()=>new Vector3());
 const peak=new Array(poses.length).fill(0),rise=new Array(poses.length).fill(0),baseline=new Array(poses.length).fill(0);
 for(let frame=0;frame<2*24*25;frame++){
   const t=frame/25;
   const emitted=sample(t),phase=t%24;
   for(const cue of emitted){
     const [who,at,name]=poses[index%poses.length];
     assert(cue.crest===name&&Math.abs((phase-cue.offset)-at)<1e-6,'Call mistimed at '+t);
     assert(cue.pos.distanceTo(heads[who].getWorldPosition(pt))<.15,'Incorrect caller');
     assert(cue.pos.y>.1,'Submerged caller');
     index++;
   }
   spills+=scene.voices.filter(v=>v.sound==='spill').length;
   for(const [j,[who,at]] of poses.entries()){
     const u=phase-at,y=heads[who].localToWorld(pt.set(0,.209,-.04)).y;
     if(u<0)baseline[j]=y;
     if(u>=0&&u<.78){
       if(skin[who].morphTargetInfluences[1]>.33){
         assert(linings[who]?.visible,'No oral lining during the call by animal '+who);
         assert(linings[who].skeleton.bones.includes(heads[who]),'Wrong skeleton on palate');
       }
       peak[j]=Math.max(peak[j],skin[who].morphTargetInfluences[1]);
       rise[j]=Math.max(rise[j],y-baseline[j]);
     }
   }
   for(const [j,pad] of pads.entries()){
     pad.getWorldPosition(pt);
     if(phase>=6.2&&phase<=17.8)slip=Math.max(slip,last[j].distanceTo(pt));
     last[j].copy(pt);
   }
 }
 assert(index===poses.length*2,'Expected two pairs of adult and calf calls per cycle');
 assert(spills>=4,'Lost a feeding dip');
 assert(peak.every(p=>p>.61),'No throat motion');
 assert(rise.every(h=>h>.047),'Bill failed to lift');
 assert(slip<.003,'Planted foot slipped');
 scene.arrive(51);
 const echo=[];
 for(let j=0;j<70;j++){
   if(j===8)scene.chirp(51+j/25);
   echo.push(...sample(51+j/25).map(v=>v.crest));
 }
 assert(echo.join(' ')==='peep pip','Chirp failed to elicit two calves');
 scene.river(54);
 for(let j=0;j<290;j++)assert(!sample(54+j/25).length,'A pond call leaked to the river');
 console.log('Parasaurolophus',{index,spills,slip,peak,rise,echo});
}finally{scene.dispose?.()}
