// In a browser at /vr/nursery/ run await import('./check_gliders.js').
// Verify world-space skin contacts, including turns after both landings.
import * as T from 'three';
import {build} from './families.js?v=take1';
import {roadZ,eyeLine} from './route.js?v=tidal1';
import {ledges} from './roost.js?v=crest1';
import {impacts} from './impacts.js?v=crest1';
const scene=await build(17),{root}=scene;
const z=roadZ(17),eye=new T.Vector3(eyeLine(17),1.93,z),v=new T.Vector3();
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),surfaces=[];
const assert=(ok,text)=>{if(!ok)throw Error(text)};
const birds=['Glider adult','Glider chick'].map(name=>{
 const actor=root.getObjectByName(name),skin=actor.getObjectByProperty('isSkinnedMesh',true);
 const {skeleton,geometry:{attributes:{position,skinIndex}}}=skin;
 const feet=[[],[]];
 for(let k=0;k<position.count;k++){
   const joint=skeleton.bones[skinIndex.getX(k)].name;
   if(joint.endsWith('Foot'))feet[+(joint[0]==='R')].push(k);
 }
 assert(feet.every(a=>a.length>10),name+' has unweighted toes');
 return {actor,skin,feet};
});
root.traverse(m=>{if(['Glider bough','Launch rock'].includes(m.name))surfaces.push(m)});
let minHeight=Infinity,maxGap=0;
const sounds={wing:0,glide:0,perch:0},cues=new Map();
try{
 scene.arrive(0);
 for(let frame=0;frame<=480;frame++){
   const t=frame/30;
   scene.tick(t,1/30,Infinity,eye);
   root.updateMatrixWorld(true);
   for(const {sound,role,anchor,offset} of scene.voices){
     if(Object.hasOwn(sounds,sound))sounds[sound]++;
     if(!role)continue;
     if(!cues.has(role))cues.set(role,[]);
     cues.get(role).push(t-offset);
     if(role==='Branch-settle')assert(!anchor,'Branch followed a moving animal');
     if(role==='Glide-air')assert(anchor?.userData.gliding,'Wind without a glide');
     if(role.startsWith('Chirp-'))assert(anchor?.name==='Skull','Contact call detached');
   }
   for(const {skin} of birds){
     const total=skin.geometry.attributes.position.count;
     for(let k=frame%11;k<total;k+=11){
       skin.getVertexPosition(k,v).applyMatrix4(skin.matrixWorld);
       if(v.x> -5.83&&v.x< -1.29)minHeight=Math.min(minHeight,v.y);
     }
   }
   // Both birds planted. Exclude the brief airborne turns on each perch.
   const hold=[.5,2.2,5.8,6.9,7.5,8.7,9.5,13.1,14,15.9].includes(t);
   if(!hold)continue;
   for(const [j,{skin,actor,feet}] of birds.entries()){
     const perch=ledges[j][+(t>3&&t<10)];
     actor.getWorldPosition(v);
     assert(Math.hypot(v.x-perch.x,v.z-z-perch.z)<.01,actor.name+' left perch at '+t);
     for(const ids of feet){
       const tip=new T.Vector3(0,Infinity,0);
       for(const k of ids){
         skin.getVertexPosition(k,v).applyMatrix4(skin.matrixWorld);
         if(v.y<tip.y)tip.copy(v);
       }
       tip.y+=.45;
       ray.set(tip,down);
       const hit=ray.intersectObjects(surfaces,false)[0];
       assert(hit,'Missed perch under '+actor.name+' at '+t);
       const gap=Math.abs(hit.distance-.45);
       maxGap=Math.max(maxGap,gap);
       assert(gap<.032,actor.name+' toe clearance '+gap+' m at '+t);
     }
   }
 }
 assert(minHeight>2.55&&Number.isFinite(minHeight),'Unsafe wing height over road '+minHeight);
 console.log('Gliders',{minHeight,maxGap,...sounds});
 for(const kind in sounds)assert(sounds[kind]===4,'Missing '+kind);
 const time=(role,k)=>cues.get(role)?.[k]??NaN;
 const exact=(v,t)=>Math.abs(v-t)<.001;
 assert(exact(time('Push-off',1)-time('Push-off',0),1.38),'Launches overlapped');
 for(let k=0;k<4;k++){
   const launch=time('Push-off',k),grip=k<2?time('Bark-grip',k):time('Stone-scrape',k);
   const chirp=time(k===0||k===3?'Chirp-big':'Chirp-small',k<2?0:1);
   assert(exact(time('Feather-flick',k)-launch,.12),'Missing wing extension');
   assert(exact(time('Glide-air',k)-launch,.248),'Air pass out of sync');
   assert(exact(grip-time('Brake-one',k),.425)&&exact(grip-time('Brake-two',k),.178),'Missed a downstroke');
   assert(chirp>grip+.65&&chirp<grip+1.1,'Called away from the perch');
   if(k<2)assert(exact(time('Branch-settle',k)-grip,.107),'Incorrect contact order');
 }
 // Time the actual buffers on a short offline soundtrack.
 const ctx=new OfflineAudioContext(3,44100,44100),play=impacts(ctx);
 const mixer=ctx.createChannelMerger(3);mixer.connect(ctx.destination);
 for(const [j,kind] of Object.keys(sounds).entries()){
   const channel=ctx.createGain();channel.connect(mixer,0,j);
   play(kind,channel);
 }
 const wave=await ctx.startRendering();
 for(const [j,kind] of Object.keys(sounds).entries()){
   let peak=0;
   for(const a of wave.getChannelData(j))peak=Math.max(peak,Math.abs(a));
   assert(peak>.02&&peak<1,kind+' audio peak '+peak);
 }
}finally{scene.dispose()}
