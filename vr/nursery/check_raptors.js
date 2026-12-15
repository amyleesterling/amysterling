// Sample the same Blender keys and world transforms as the Jeep encounter.
import {Vector3} from 'three';
import {build} from './families.js?v=splash1';

const scene=await build(4),root=scene.root;
const plans={sorrel:[[191,30]],pip:[[48,12],[156,15],[260,13]],fern:[[98,9],[210,11],[262,12]]};
const test=(v,n)=>{if(!v)throw Error(n)};
const point=(actor,bone)=>actor.getObjectByName(bone).getWorldPosition(new Vector3());
try{
 scene.arrive(0);
 const actors=Object.keys(plans).map(n=>root.getObjectByName(n));
 const tracks=actors.map(()=>[]);
 for(let i=0;i<=640;i++){
   scene.tick(i/40,.025,i/40,new Vector3());
   root.updateMatrixWorld(true);
   actors.forEach((actor,k)=>{
     tracks[k].push({
       hip:point(actor,'Pelvis'),
       feet:['LFoot','RFoot'].map(n=>point(actor,n)),
       width:point(actor,'LFan').distanceTo(point(actor,'RFan'))
     });
   });
 }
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
}finally{scene.dispose?.()}
