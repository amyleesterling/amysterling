import * as T from 'three';
import {starcave,starSites,starFloor,starClear,starChimes} from './starcave.js?v=pearl7';
import {cavernY} from './starcave-layout.js?v=pearl7';
import {shower} from './shower.js?v=pearl7';
import {V} from '../cretaceous/field.js';

const tunes=[0,2,3,4,3,1,0,3,5,6,4,5];
export function constellations(parent,options){
 const {sound}=options,cave=starcave(parent,options),magic=shower(parent,options.low);
 parent.fog=new T.FogExp2(0x2a3271,.027);
 const light=new T.PointLight(0x96d3ff,0,14,1.41);
 const cool=new T.HemisphereLight(0xc7ddff,0x9183f3,.91);
 parent.add(light,cool);
 // Independent near and far endpoints leave the gaps between the
 // crystals playable as walk targets, even from a side view.
 const keys=starChimes.map(({x,y,z,height})=>[V(x,y,z),V(x,y+height,z)]);
 let music=[],flash=-15;
 const note=(i,t)=>{
   const {x,y,z,color,hz}=starChimes[i];
   light.color.set(color);light.position.set(x,y+1.5,z+1.5);
   cave.chime(i,t);flash=t;
   return {at:V(x,y+1.6,z),hz,notes:[1]};
 };
 function touch({ray},t){
   let n=-1,closest=28;
   for(const [i,[a,b]] of keys.entries()){
     const pointer=V();
     if(ray.distanceSqToSegment(a,b,pointer)>.96)continue;
     const d=pointer.distanceTo(ray.origin);
     if(d<closest){n=i;closest=d}
   }
   if(n===-1)return;
   music=[];return note(n,t);
 }
 let orrery=0,fast=-34,last=0;
 const effects={
   falls:['mist',-32,.35,34,494],
   bridge:['comet',0,.3,35,294],
   orrery:['orbit',42,4.1,21,392],
   grove:['spores',38,.54,-34,587]
 };
 function perform(id,t){
   if(id==='echo'){
     music=tunes.map((i,j)=>[t+j*.38,i]);
     return;
   }
   if(id==='orrery')fast=t;
   const [pattern,x,y,z,hz]=effects[id];
   magic.play(pattern,t,x,y,z);
   return {at:V(x,y,z),hz,notes:[1,1.5,2,1.5,1.25]};
 }
 function tick(t,eye,camera){
   while(music.length&&music[0][0]<=t){
     const key=note(music.shift()[1],t);
     sound.sing(key.at.lerp(eye,.73),key.hz,key.notes,.24);
   }
   light.intensity=4.5*Math.exp(-Math.max(0,t-flash)*2.8);
   orrery+=Math.max(0,t-last)*2.78*(1-T.MathUtils.smoothstep(t-fast,0,8));last=t;
   cave(t,eye,camera,orrery);magic(t);
 }
 const pitches=[.08,-.1,-.18,-.096,-.186,-.112];
 const sites=starSites.map((site,i)=>({...site,pitch:pitches[i]}));
 return {tick,touch,perform,note,sites,height:cavernY,floor:starFloor,clear:starClear,
   bounds:[-97,-101,97,91],colors:['#161036','#2358b9','#c7acfa']};
}
