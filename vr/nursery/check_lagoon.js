// Follow both real coastal rigs through entire landings, feeding dips,
// open-water turns and submerged strokes. Run from the ride console.
import {Vector3} from 'three';
import {build} from './families.js?v=tidal1';
import {line} from './basin.js?v=tidal1';
import {floor} from './riverbed.js?v=tidal1';

const check=(ok,message)=>{if(!ok)throw Error(message)};
const lagoon=await build(15),ocean=await build(18);
const v=new Vector3(),w=new Vector3();
const countSounds=(scene,sound)=>scene.voices.filter(note=>note.sound===sound).length;
try{
 const cast=lagoon.root.children.filter(a=>a.getObjectByName('Skull'));
 check(cast.length===2,'Unexpected lagoon residents');
 const flight=cast.map(actor=>{
   const bone=name=>actor.getObjectByName(name);
   const jaw=bone('Jaw'),model=actor.children[0];
   return {actor,bone,jaw,model,marks:new Map(),first:actor===lagoon.lead?7.43:5.82,
     tip:jaw.worldToLocal(model.localToWorld(new Vector3(0,-.105,4.789))),
     spread:0,tucked:0,depth:0,slip:0};
 });
 let adult=0,young=0,bed=Infinity;
 lagoon.arrive(0);
 for(let i=0;i<=1080;i++){
   const t=i/30;
   lagoon.tick(t,1/30);
   lagoon.root.updateMatrixWorld(true);
   adult+=countSounds(lagoon,'wade');
   young+=countSounds(lagoon,'patter');
   for(const f of flight){
     const {first,actor,bone,marks}=f;
     const width=bone('LFinger').getWorldPosition(v).distanceTo(bone('RFinger').getWorldPosition(w));
     if(t<first-1)f.spread=Math.max(f.spread,width);
     if(t>first+2.16)f.tucked=Math.max(f.tucked,width);
     if(t<first)continue;
     f.jaw.localToWorld(v.copy(f.tip));
     f.depth=Math.max(f.depth,line-v.y);
     bed=Math.min(bed,v.y-floor(v.x,v.z));
     for(const side of ['L','R'])for(const joint of ['Foot','Wrist']){
       if(joint==='Wrist'&&t<first+2.16)continue;
       const name=side+joint;
       bone(name).getWorldPosition(v);
       if(!marks.has(name))marks.set(name,v.clone());
       f.slip=Math.max(f.slip,marks.get(name).distanceTo(v));
       check(Math.abs(v.y-floor(v.x,v.z))<.089,'Landing off the sandbar '+actor.name+' '+name+' at '+t);
     }
   }
 }
 console.log('Estuary landing',flight.map(({spread,tucked,depth,slip})=>({spread,tucked,depth,slip})),{adult,young,bed});
 check(adult>=2&&young>=2,'Missing touchdown splashes');
 check(bed>.006,'Bill penetrating the mud');
 for(const f of flight){
   check(f.tucked<.33*f.spread,'Wing remained extended');
   check(f.slip<.002,'Unstable foot or hand contact');
   check(f.depth>.025&&f.depth<.26,'Feeding depth');
 }
 const pair=[ocean.root.getObjectByName('Adult swimmer'),ocean.lead];
 const frames=pair.map(frame=>{
   const skin=frame.getObjectByProperty('isSkinnedMesh',true);
   return {frame,skin,head:frame.getObjectByName('Skull'),last:null,highest:-Infinity,lowest:Infinity};
 });
 let nearest=Infinity,clear=Infinity,turn=0,step=0;
 ocean.arrive(0);
 for(let i=0;i<=1200;i++){
   const t=i/15;
   ocean.tick(t,1/15);ocean.root.updateMatrixWorld(true);
   nearest=Math.min(nearest,pair[0].position.distanceTo(pair[1].position));
   for(const f of frames){
     const {frame,skin,head}=f;
     head.getWorldPosition(v);
     f.highest=Math.max(f.highest,v.y);
     f.lowest=Math.min(f.lowest,v.y);
     if(f.last){
       step=Math.max(step,f.last.distanceTo(v));
       turn=Math.max(turn,frame.quaternion.angleTo(f.q));
     }else{f.last=new Vector3();f.q=frame.quaternion.clone()}
     f.last.copy(v);f.q.copy(frame.quaternion);
     const n=skin.geometry.attributes.position.count;
     for(let j=i%149;j<n;j+=Math.max(1,Math.round(n/244))){
       skin.getVertexPosition(j,w).applyMatrix4(skin.matrixWorld);
       if(w.y<0)clear=Math.min(clear,w.y-floor(w.x,w.z));
     }
   }
 }
 console.log('Open coast',{nearest,turn,step,clear},frames.map(({lowest,highest})=>({lowest,highest})));
 check(nearest>3.3&&step<.45&&turn<.13,'Discontinuous or converging swim paths');
 check(clear>.02,'Swimmer intersects the seabed');
 for(const f of frames)check(f.lowest<line&&f.highest>line+.29,'Missing surface interval');
}finally{lagoon.dispose();ocean.dispose()}
