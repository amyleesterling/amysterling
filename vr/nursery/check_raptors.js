// Sample the same Blender keys and world transforms as the Jeep encounter.
import {Vector3} from 'three';
import {build} from './families.js?v=coast2';
import {passSeconds} from './canyon.js?v=coast2';
import {ledges} from './ledges.js?v=coast2';
import {lane} from './road.js?v=coast2';

const scene=await build(4),root=scene.root;
const plans={sorrel:[[191,30]],pip:[[48,12],[156,15],[260,13]],fern:[[98,9],[210,11],[262,12]]};
const test=(v,n)=>{if(!v)throw Error(n)};
const point=(actor,bone)=>actor.getObjectByName(bone).getWorldPosition(new Vector3());
try{
 scene.arrive(0);
 const actors=Object.keys(plans).map(n=>root.getObjectByName(n));
 const tracks=actors.map(()=>[]);
 const notes=[];
 for(let i=0;i<=640;i++){
   scene.tick(i/40,.025,i/40,new Vector3());
   for(const cue of scene.voices){
     if(!cue.role?.startsWith('Chirp-'))continue;
     test(cue.anchor.name==='Skull'&&cue.dryOnly,'Detached chirp');
     notes.push([i/40,cue.role]);
   }
   root.updateMatrixWorld(true);
   actors.forEach((actor,k)=>{
     tracks[k].push({
       hip:point(actor,'Pelvis'),
       feet:['LFoot','RFoot'].map(n=>point(actor,n)),
       width:point(actor,'LFan').distanceTo(point(actor,'RFan'))
     });
   });
 }
 test(notes.length===10&&notes.filter(n=>n[1]==='Chirp-big').length===2,'Raptor responses');
 test(notes.every(([t])=>t%8<4.775||t%8>=5.525),'Call during flight');
 for(const [k,actor] of actors.entries()){
   const track=tracks[k],name=actor.name;
   let drift=0,error=0;
   const widths=track.map(f=>f.width);
   const spread=Math.max(...widths)/widths[0];
   test(spread>(name==='fern'?1.15:2.5),name+' wing opening');
   for(const [start,frames] of plans[name]){
     const end=start+frames,hip=track[start].hip;
     const crouch=hip.y-Math.min(...track.slice(start-19,start).map(f=>f.hip.y));
     test(crouch>.035,name+' loading');
     for(let j=1;j<frames;j++){
       const expected=hip.clone().lerp(track[end].hip,j/frames);
       expected.y+=4.905*j*(frames-j)/1600;
       error=Math.max(error,track[start+j].hip.distanceTo(expected));
     }
     for(const anchor of [start,end]){
       const sign=anchor===start?-1:1;
       for(let j=1;j<9;j++)for(let side=0;side<2;side++){
         drift=Math.max(drift,track[anchor].feet[side].distanceTo(track[anchor+j*sign].feet[side]));
       }
     }
   }
   console.log(name,{spread,drift,error});
   test(drift<.002&&error<.002,name+' planted feet or gravity');
   test(track.at(-1).hip.distanceTo(track[0].hip)<.001,name+' loop');
   test(Math.abs(track.at(-1).width-widths[0])<.001,name+' folded wings');
 }
 // Each digit has skin weights in the exported model. Confirm the hooks
 // and the three grounded toes on each side actually change pose.
 const mother=actors[0],digits=[];
 // The flight feathers must wrap the wrist at rest in both GLBs. The
 // jump has a drive, a trailing tuck, a glide, and a reach for the ledge.
 const plumage=mother.getObjectByName('Wing_feathers');
 const fold=plumage.morphTargetDictionary?.Mantle;
 test(fold!=null&&plumage.morphTargetInfluences[fold]>.8,'Missing folded mantle');
 const phases=[4.575,4.775,4.875,5.15,5.43].map(t=>{
   scene.tick(t,.025,t,new Vector3());
   return ['Pelvis','LShin','RShin'].map(n=>mother.getObjectByName(n).quaternion.clone());
 });
 for(let k=0;k<3;k++){
   const change=phases.slice(1).map((q,j)=>q[k].angleTo(phases[j][k]));
   console.log('Canyon joint',k,change.map(n=>n.toFixed(3)).join(' '));
   test(Math.max(...change)>(k===0?.24:.75),'Static leap joint '+k);
 }
 scene.tick(0,.025,0,new Vector3());
 for(const s of ['L','R'])for(const d of ['Sickle','SickleTip','InnerToe','CentreToe','OuterToe']){
   const b=mother.getObjectByName(s+d);
   digits.push([b,b.quaternion.clone()]);
 }
 scene.tick(5.15,.025,5.15,new Vector3());
 test(plumage.morphTargetInfluences[fold]<.05,'Folded mantle left on open wing');
 for(const [b,q] of digits)test(b.quaternion.angleTo(q)>.041,'No flexion '+b.name);
 const pass=scene.crossing();
 const birds=['Flint','Sienna'].map(n=>pass.root.getObjectByName(n));
 test(birds.every(b=>b.getObjectByName('Neck')!==mother.getObjectByName('Neck')),'Shared bones');
 // A driver can linger on approach. Crossing the trigger at the same
 // instant should start the crouch from the perch, without a jump in pose.
 for(const reverse of [false,true])for(const t of [1.2,18.7,67.38]){
   pass.begin();
   pass.tick(t,0,reverse,true,0);
   const start=birds.map(b=>point(b,'Skull'));
   pass.tick(t,.72,reverse,true,4.5);
   for(const [k,b] of birds.entries()){
     test(start[k].distanceTo(point(b,'Skull'))<.012,'Crouch snapped from perch');
   }
   test(pass.voices.length===0,'Unexpected sound before launch');
   pass.end();
 }
 for(const reverse of [false,true])for(const manual of [false,true]){
   pass.begin();
   const calls=[],crossings=[0,0],prev=[0,0];
   let clearance=100,brake=manual;
   for(let n=0,moving=0;n<=660;n++){
     const t=n/40;
     const u=manual?Math.min(1,moving/272):Math.min(1,t/passSeconds);
     pass.tick(t,u,reverse,manual,manual?26/6.8:0);
     pass.root.updateMatrixWorld(true);
     // Hold the Jeep as soon as the first animal leaves its rock.
     if(brake&&pass.voices.some(v=>v.role==='Push-off'))brake=n;
     if(brake===true||n-brake>120)moving++;
     for(const v of pass.voices){
       test(v.anchor&&v.offset<.04&&v.dryOnly,'Late or unpositioned sound');
       calls.push(v.role);
     }
     for(const [k,bird] of birds.entries()){
       const {x,y,z}=bird.position;
       const side=x-lane(z);
       if(side*prev[k]<0)crossings[k]++;
       prev[k]=side;
       if(Math.abs(side)<1.85){
         for(const bone of ['LFoot','RFoot','LFan','RFan','Skull'])clearance=Math.min(clearance,point(bird,bone).y);
       }
       if(n===0||n===660){
         const target=ledges[k][n?1:0];
         test(bird.position.distanceTo(target)<.006,'Wrong shelf');
         for(const s of ['L','R']){
           const foot=point(bird,s+'Toes');
           test(foot.y-target.y<.05&&foot.y>target.y,'Perching feet');
         }
       }
     }
   }
   console.log('Canyon',{reverse,manual,crossings,clearance,cues:calls.length});
   test(crossings.every(n=>n===1)&&clearance>3.25,'Road clearance');
   test(calls.length===10&&calls.filter(c=>c==='Push-off').length===2,'Leap cue sequence');
   pass.end();
   test(!pass.root.visible&&!pass.voices.length,'Lingering leap on Jump');
 }
}finally{scene.releasePass?.();scene.dispose?.()}
