// Airborne neighbours beyond Giants’ Meadow. Fetch compact rigs only on
// approach and release them after leaving the habitat. Every group has
// a separate level clearing and a protected area above it.
import {group,smooth} from '../cretaceous/field.js';
import {stops} from './directory.js?v=canyon1';
import {wetEyes} from './eyes.js?v=crest1';
import {colonies} from './island.js?v=range1';
import {body,duplicate,retire} from './wildlife.js?v=ginkgo1';
import {cue} from './chorus.js?v=spit1';
import {economical} from './landscape.js?v=ginkgo1';

const {hypot,sin,cos}=Math;
const voices={frill:'frill',amber:'croon',runner:'flock',anky:'rumble',stego:'stego',brachio:'patago',para:'crestAdult'};
const calves={2:'coo',7:'crestCalf',11:'giantCalf'};
const chicks=['cinnamon','pepper','honey'];
function herd(site,groupNode,adult,baby){
 const {x,y,z,id,young,water}=site;
 const spec=stops[id],family=[];
 const h=spec.adult[0],w=spec.young[0];
 const small=id===16||id===4||id===0;
 const n=small?6:h>6?2:3;
 const leader=id===16?1.37:-1.14;
 // Clone before rigging. All siblings can share their skin and geometry.
 const cubs=Array.from({length:n},(_,i)=>i?duplicate(baby):baby);
 function add(source,key,size,u,v,yaw,index){
   const pl=body(groupNode,source,size,key);
   const a=x+u,b=z+v;
   const height=water?(index?-.4*size:y):y+.005;
   pl.actor.position.set(a,height,b);pl.actor.rotation.y=yaw;
   const still={sample:(_,o)=>Object.assign(o,{x:a,z:b,yaw}),phase:0,motion:0,loop:false,count:2};
   // Time each family once, with room for the longer calls of an adult
   // sauropod or a resonating crest before the calves take their turns.
   const babyCall=id===3?chicks[index-1]:calves[id];
   const call=index?(babyCall??'pip'):voices[key];
   const wait=id===11?5:id===7?3.49:2;
   const gap=id===11?2.16:id===7?2:1.41;
   const start=1.46+(index?wait+(index-1)*gap:0);
   pl.tick=(time,out)=>{
     const t=time+index*1.29;
     const vocal=call?cue(out,pl.bones.Skull,call,time%13-start,1,index?.66:.8):0;
     const dip=.24*smooth(cos(.58*t),-.27,1)-.09-vocal*.16;
     const glance=.29*sin(.69*t)+.12*sin(.3*t);
     if(water)pl.actor.position.y=height+.061*sin(2*t);
     pl.gait(t,still,dip,glance,.055*sin(t*1.26));
     if(vocal)pl.bones.Skull.getWorldPosition(out.at(-1).pos);
   };
   family.push(pl);
 }
 add(adult,site.adult,h,0,0,leader,0);
 for(let i=0;i<n;i++){
   const side=i%2?-1:1;
   const dx=side*(small?(.58+.53*Math.floor(i/2))*(.83+.58*h):2.2+.42*h+Math.floor(i/2)*1.7);
   const dz=small?.61+h*.46+.39*(i%3)+.26*side:(i+1)*.74+1.62+.36*h;
   add(cubs[i],young,w*(1-.06*i),dx,dz,-side*(.92+.15*i),i+1);
 }
 return family;
}
export function neighbours(parent,load){
 const sites=colonies.filter(s=>s.adult).map(site=>({site,dist:Infinity,task:null,actors:null,fail:0}));
 let closed=false;
 function release(slot){
   if(slot.actors)retire(slot.node,slot.actors);
   slot.actors=slot.node=null;
 }
 async function enter(slot){
   const {site}=slot;
   const models=await Promise.all([site.adult,site.young].map(async name=>{
     const src=await load('assets/mobile/'+name);
     wetEyes(src.scene,name);
     return src;
   }));
   const node=group(parent);
   node.name='Flyover • '+site.title;node.visible=false;
   slot.node=node;slot.actors=herd(site,node,...models);
   if(closed||slot.dist>710)release(slot);
 }
 const update=(eye,t,voices)=>{
   for(const slot of sites){
     const {site}=slot;
     const d=slot.dist=eye?hypot(site.x-eye.x,site.z-eye.z):Infinity;
     if(d>710){release(slot);continue}
     if(!slot.actors){
       if(!slot.task&&d<(economical?360:475)&&t>=slot.fail){
         slot.task=enter(slot).catch(error=>{
           slot.fail=t+18;
           slot.node?.removeFromParent();
           console.warn('Flight habitat',site.title,error);
         }).finally(()=>{slot.task=null});
       }
       continue;
     }
     slot.node.visible=d<(economical?268:385);
     if(!slot.node.visible)continue;
     for(const pl of slot.actors)pl.tick(t,voices);
   }
 };
 update.dispose=()=>{closed=true;update(null)};
 return update;
}
